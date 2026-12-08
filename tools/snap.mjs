#!/usr/bin/env node
// Grab stills at given times (seconds) on the virtual clock, plus a contact sheet. Use it for review before any full render.
//   node snap.mjs <scene.html> <outdir> 0.5 1.2 3 4.8 ... [--w 1080 --h 1920] [--sheet]
// Also writes <outdir>/sfx.json from window.__sfx (input for mix.mjs).
import puppeteer from "puppeteer"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
import { openScene, seekTo } from "./lib/clock.mjs";

const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf("--" + k); return i > -1 ? a[i + 1] : d; };
const [scene, out] = a; const W = +opt("w", 1080), H = +opt("h", 1920);
const times = a.slice(2).filter((x, i, arr) => !x.startsWith("--") && !(arr[i - 1] || "").match(/^--(w|h)$/)).map(Number).sort((x, y) => x - y);
if (!scene || !out || !times.length) { console.log("usage: node snap.mjs <scene.html> <outdir> t1 t2 ... [--sheet]"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openScene(puppeteer, scene, { w: W, h: H }); const st = { now: 0 };
for (const t of times) { await seekTo(page, st, t); await page.screenshot({ path: `${out}/t_${t.toFixed(2).padStart(6, "0")}.jpg`, quality: 80 }); }
fs.writeFileSync(`${out}/sfx.json`, JSON.stringify(await page.evaluate(() => window.__sfx || []), null, 0));
await browser.close();
if (a.includes("--sheet")) {
  const cols = Math.min(6, times.length);
  try { execFileSync(process.env.FFMPEG || "ffmpeg", ["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", `${out}/t_*.jpg`,
      "-vf", `scale=${W > H ? 480 : 270}:-1,tile=${cols}x${Math.ceil(times.length / cols)}:padding=6:color=white`, "-frames:v", "1", `${out}/sheet.jpg`]);
    console.log(`sheet -> ${out}/sheet.jpg`); } catch (e) { console.log("sheet failed (ffmpeg missing?)"); }
}
console.log(`${times.length} stills -> ${out}`);
