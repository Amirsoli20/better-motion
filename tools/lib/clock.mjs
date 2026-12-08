// Virtual clock injected into every scene before it loads.
// It replaces performance.now, Date.now, requestAnimationFrame, setTimeout/setInterval and steps every
// CSS animation / transition / WAAPI animation (document.getAnimations), so GSAP, anime.js, mo.js,
// Bounce.js, ScrollReveal and plain CSS all render deterministically, frame by frame.
//
// Page API (used by render.mjs, snap.mjs, check-text.mjs):
//   window.__advance(ms)  step the clock
//   window.__now()        current virtual time in ms
//   window.__paint()      resolves after two real animation frames (compositor caught up)
// Optional hooks a scene may define:
//   window.__ready        a Promise the renderer awaits before frame 0 (fonts, images, data)
//   window.__sync()       called after every step, before the screenshot (e.g. seek a <video>)
//   window.__sfx          [[time_s, file, gain], ...]  cue list read by mix.mjs
//   window.__checks       [[time_s, rootSelector], ...] settled poses read by check-text.mjs
export const CLOCK = `(() => {
  let now = 0, rid = 0, tid = 0; const rafs = new Map(); const timers = new Map();
  const T0 = 1767225600000; // fixed epoch so Date-based code is deterministic
  const __realRAF = window.requestAnimationFrame.bind(window);
  window.__paint = () => new Promise(r => __realRAF(() => __realRAF(r)));
  performance.now = () => now; Date.now = () => T0 + now;
  window.requestAnimationFrame = cb => (rafs.set(++rid, cb), rid);
  window.cancelAnimationFrame = id => rafs.delete(id);
  window.setTimeout = (cb, ms = 0, ...a) => (timers.set(++tid, { t: now + ms, cb, a, rep: 0 }), tid);
  window.setInterval = (cb, ms = 0, ...a) => (timers.set(++tid, { t: now + ms, cb, a, rep: Math.max(1, ms) }), tid);
  window.clearTimeout = window.clearInterval = id => timers.delete(id);
  window.__now = () => now;
  window.__advance = ms => {
    const target = now + ms;
    for (;;) { // fire due timers in time order
      let best = null, bid = 0;
      for (const [id, tm] of timers) if (tm.t <= target && (!best || tm.t < best.t)) { best = tm; bid = id; }
      if (!best) break;
      now = Math.max(now, best.t); if (best.rep) best.t += best.rep; else timers.delete(bid);
      try { best.cb(...best.a); } catch (e) { console.error(e); }
    }
    now = target;
    const cbs = [...rafs.values()]; rafs.clear();
    for (const cb of cbs) { try { cb(now); } catch (e) { console.error(e); } }
    for (const a of document.getAnimations()) {
      try { if (a.__born === undefined) { a.__born = now - (a.currentTime || 0); a.pause(); } a.currentTime = now - a.__born; } catch (e) {}
    }
  };
})();`;

export const CHROME_ARGS = ["--allow-file-access-from-files", "--disable-web-security", "--hide-scrollbars", "--force-color-profile=srgb"];

// open a scene on the virtual clock, wait for fonts and window.__ready
export async function openScene(puppeteer, scene, { w = 1080, h = 1920, args = [] } = {}) {
  const { pathToFileURL } = await import("node:url"); const path = await import("node:path");
  const launchOpts = { headless: true, protocolTimeout: 600000, args: [...CHROME_ARGS, ...args] };
  let browser;
  try { browser = await puppeteer.launch(launchOpts); }
  catch (e) {   // bundled Chrome missing or broken (interrupted download): fall back to the system Google Chrome
    console.log("bundled Chrome failed to launch, trying system Chrome (fix: npx puppeteer browsers install chrome)");
    browser = await puppeteer.launch({ ...launchOpts, channel: "chrome" });
  }
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  page.on("console", m => { if (m.type() === "error") console.log("[page]", m.text().slice(0, 300)); });
  page.on("pageerror", e => console.log("[pageerror]", e.message));
  await page.evaluateOnNewDocument(CLOCK);
  const url = /^https?:/.test(scene) ? scene : pathToFileURL(path.resolve(scene)).href;
  await page.goto(url, { waitUntil: "load", timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.__ready || null);
  return { browser, page };
}

// step the clock to an absolute time (seconds) in frame-sized steps, so timelines fire in order
export async function seekTo(page, state, tSec, fps = 30) {
  while (state.now < tSec * 1000 - 0.5) {
    const st = Math.min(1000 / fps, tSec * 1000 - state.now);
    await page.evaluate(ms => window.__advance(ms), st); state.now += st;
  }
  await page.evaluate(async () => { if (window.__sync) await window.__sync(); return window.__paint(); });
}
