#!/usr/bin/env node
// Frame-accurate renderer: HTML scene -> PNG/JPEG frames -> (optional) MP4.
//
//   node render.mjs <scene.html|url> --dur 12 [--fps 30] [--w 1080 --h 1920] [--out frames]
//                   [--fmt png|jpeg] [--mp4 out.mp4] [--audio mix.wav] [--preset trial|final|landscape]
//                   [--start K] [--end K]           # render a frame range (parallel workers / resume a crash)
//
// Presets (see skills/motion-render):
//   trial      JPEG frames, single-pass CRF 20, fast. Name the file *_trial.mp4. Default.
//   final      PNG frames, Instagram master: 1080x1920 30 fps H.264 High 4.2, two-pass 14 Mbps (max 20), BT.709, AAC 256k, +faststart.
//   landscape  16:9 master: H.264 High CRF 16, AAC 320k.
import puppeteer from "puppeteer";
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { openScene } from "./lib/clock.mjs";

const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith("--")) { console.log("usage: node render.mjs <scene.html> --dur <s> [--fps 30] [--preset trial|final|landscape] [--mp4 out.mp4] [--audio mix.wav]"); process.exit(1); }
const opt = (k, d) => { const i = args.indexOf("--" + k); return i > -1 ? args[i + 1] : d; };
const PRESET = opt("preset", "trial");
const DUR = +opt("dur", 3), FPS = +opt("fps", 30);
const W = +opt("w", PRESET === "landscape" ? 1920 : 1080), H = +opt("h", PRESET === "landscape" ? 1080 : 1920);
const FMT = opt("fmt", PRESET === "trial" ? "jpeg" : "png");
const OUT = path.resolve(opt("out", "frames")); const MP4 = opt("mp4", null); const AUDIO = opt("audio", null);
const N = Math.round(DUR * FPS); const START = +opt("start", 0); const END = +opt("end", N);
const EXT = FMT === "png" ? "png" : "jpg";
if (!args.includes("--start") && !args.includes("--keep")) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const { browser, page } = await openScene(puppeteer, args[0], { w: W, h: H });
const cdp = await page.createCDPSession();
// warm-up: libraries register their first tick, compositor paints the t=0 state
for (let k = 0; k < 3; k++) { await page.evaluate(() => window.__advance(1)); await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 10 }); }
const t0 = Date.now();
for (let i = 0; i < END; i++) {
  if (i < START) { await page.evaluate(ms => window.__advance(ms), 1000 / FPS); continue; }  // pre-roll: step, don't capture
  // frame i shows t = (i+1)/FPS (t = 0 is skipped: libraries apply from-states on their first tick)
  await page.evaluate(async ms => { window.__advance(ms); if (window.__sync) await window.__sync(); return window.__paint(); }, 1000 / FPS);
  const { data } = await cdp.send("Page.captureScreenshot", FMT === "png" ? { format: "png" } : { format: "jpeg", quality: 95, optimizeForSpeed: true });
  fs.writeFileSync(path.join(OUT, `f_${String(i).padStart(5, "0")}.${EXT}`), Buffer.from(data, "base64"));
  if (i % 30 === 0) process.stdout.write(`frame ${i}/${END}\r`);
}
await browser.close();
console.log(`\n${END - START} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${OUT}`);

if (MP4) {
  const ff = process.env.FFMPEG || "ffmpeg";
  const inp = ["-framerate", String(FPS), "-i", path.join(OUT, `f_%05d.${EXT}`)];
  const aud = AUDIO ? ["-i", AUDIO] : [];
  const color = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
  if (PRESET === "final") {
    const v = ["-vf", `scale=${W}:${H}:out_color_matrix=bt709:out_range=tv,format=yuv420p`, "-c:v", "libx264", "-preset", "veryslow", "-tune", "film",
      "-profile:v", "high", "-level", "4.2", "-b:v", "14M", "-maxrate", "20M", "-bufsize", "28M", "-g", String(FPS * 2), "-keyint_min", String(FPS), "-sc_threshold", "0",
      "-x264-params", "aq-mode=3:colorprim=bt709:transfer=bt709:colormatrix=bt709", ...color];
    const log = path.join(OUT, "x264pass");
    execFileSync(ff, ["-y", "-loglevel", "error", ...inp, ...v, "-pass", "1", "-passlogfile", log, "-an", "-f", "mp4", "/dev/null"], { stdio: "inherit" });
    execFileSync(ff, ["-y", "-loglevel", "error", ...inp, ...aud, ...v, "-pass", "2", "-passlogfile", log,
      ...(AUDIO ? ["-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-shortest"] : []), "-movflags", "+faststart", path.resolve(MP4)], { stdio: "inherit" });
  } else {
    const crf = PRESET === "landscape" ? "16" : "20";
    execFileSync(ff, ["-y", "-loglevel", "error", ...inp, ...aud, "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-c:v", "libx264",
      "-preset", PRESET === "landscape" ? "slow" : "veryfast", "-profile:v", "high", "-crf", crf, "-g", String(FPS * 2), ...color,
      ...(AUDIO ? ["-c:a", "aac", "-b:a", PRESET === "landscape" ? "320k" : "192k", "-ar", "48000", "-shortest"] : []), "-movflags", "+faststart", path.resolve(MP4)], { stdio: "inherit" });
  }
  console.log(`${PRESET} mp4 -> ${MP4}`);
}
