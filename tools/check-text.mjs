#!/usr/bin/env node
// Text-fit check. Run it before every render you show to anyone. Two passes:
//  1. SETTLED POSES: for each [time_s, rootSelector] in window.__checks, every visible text node inside that root must
//     sit inside the safe zone AND inside its container (paper / ticket / tag / card / bubble).
//  2. EDGE SCAN: every --scan seconds over the whole video, any landed text (opacity >= .95, not moving) that is on screen
//     must stay --edge px clear of the frame edge (text cut by the frame is the #1 rejected mistake).
//
//   node check-text.mjs <scene.html> <outdir> [--dur 20] [--scan 0.2] [--edge 40] [--safe 60,250,380]  (sides,top,bottom)
//                                            [--w 1080 --h 1920]
// Exit code 1 on any failure. Saves a still per settled pose so you can eyeball glyph clipping the rect check can't see.
import puppeteer from "puppeteer"; import fs from "node:fs";
import { openScene, seekTo } from "./lib/clock.mjs";

const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf("--" + k); return i > -1 ? a[i + 1] : d; };
const [scene, out] = a; if (!scene || !out) { console.log("usage: node check-text.mjs <scene.html> <outdir> [--dur s]"); process.exit(1); }
const W = +opt("w", 1080), H = +opt("h", 1920); const [SIDE, TOP, BOT] = opt("safe", W > H ? "80,80,80" : "60,250,380").split(",").map(Number);
const SCAN = +opt("scan", 0.2), EDGE = +opt("edge", 40);
fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openScene(puppeteer, scene, { w: W, h: H }); const st = { now: 0 };
const DUR = +opt("dur", await page.evaluate(() => window.__dur || 0));
const checks = (await page.evaluate(() => window.__checks || [])).map(([t, sel]) => ({ t, sel, kind: "pose" }));
const scans = []; for (let t = SCAN; t <= DUR; t += SCAN) scans.push({ t: +t.toFixed(3), kind: "scan" });
const jobs = [...checks, ...scans].sort((x, y) => x.t - y.t);
let bad = 0;

const inspect = job => page.evaluate((job, zone) => {
  const { SIDE, TOP, BOT, EDGE, W, H } = zone; const errs = [];
  const IGNORE = window.__checkIgnore || ".mat,svg,.sel,[data-nocheck]";
  const BOXES = window.__checkContainers || ".paper,.ticket,.tag,.tape,.card,.bubble,.browser";
  const alpha = el => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e);
    if (cs.visibility === "hidden" || cs.display === "none") return 0; o *= +cs.opacity; } return o; };
  const root = job.sel ? document.querySelector(job.sel) : document.body; if (!root) return [`root ${job.sel} not found`];
  const els = [...root.querySelectorAll("*")].filter(e => !e.closest(IGNORE) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  for (const e of els) {
    const op = alpha(e); if (op < (job.kind === "scan" ? .95 : .3)) continue;
    const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); if (!q.width || !q.height) continue;
    const name = e.textContent.trim().replace(/\s+/g, " ").slice(0, 30);
    if (job.kind === "scan") {
      const onScreen = q.right > 0 && q.left < W && q.bottom > 0 && q.top < H; if (!onScreen) continue;
      const o = { l: EDGE - q.left, r: q.right - (W - EDGE), t: EDGE - q.top, b: q.bottom - (H - EDGE) };
      const over = Object.entries(o).filter(([, v]) => v > 1).map(([k, v]) => k + Math.round(v)); if (over.length) errs.push(`EDGE  "${name}" ${over.join(" ")}`);
      continue;
    }
    const o = { l: SIDE - q.left, r: q.right - (W - SIDE), t: TOP - q.top, b: q.bottom - (H - BOT) };
    const over = Object.entries(o).filter(([, v]) => v > 1).map(([k, v]) => k + Math.round(v)); if (over.length) errs.push(`SAFE  "${name}" ${over.join(" ")}`);
    const box = e.closest(BOXES);
    if (box && box !== e) { const c = box.getBoundingClientRect(); const ov = { l: c.left - q.left, r: q.right - c.right, t: c.top - q.top, b: q.bottom - c.bottom };
      const o2 = Object.entries(ov).filter(([, v]) => v > 2).map(([k, v]) => k + Math.round(v)); if (o2.length) errs.push(`BOX   "${name}" ${o2.join(" ")}`); }
  }
  return errs;
}, job, { SIDE, TOP, BOT, EDGE, W, H });

const seen = new Set();
for (const job of jobs) {
  await seekTo(page, st, job.t);
  let errs = await inspect(job);
  if (job.kind === "scan" && errs.length) {            // only text that has LANDED: still there, unmoved, one frame later (whips/drops in flight are fine)
    await seekTo(page, st, job.t + 1 / 30); const again = await inspect(job); errs = errs.filter(e => again.includes(e));
  }
  if (job.kind === "pose") await page.screenshot({ path: `${out}/pose_${job.t.toFixed(2).padStart(6, "0")}.jpg`, quality: 70 });
  const fresh = errs.filter(e => job.kind === "pose" || !seen.has(e)); fresh.forEach(e => seen.add(e));
  if (fresh.length) { bad += fresh.length; console.log(`${job.kind} @${job.t}s ${job.sel || ""}`); fresh.forEach(e => console.log("   " + e)); }
}
await browser.close();
console.log(bad ? `FAIL: ${bad} text issues (fix order: shorter line / 2 lines -> smaller font -> wider container)` : `PASS: ${checks.length} poses + ${scans.length} edge scans clean`);
process.exit(bad ? 1 : 0);
