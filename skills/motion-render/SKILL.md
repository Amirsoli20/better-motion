---
name: motion-render
description: "Render and export Better Motion videos: the HTML/GSAP scene contract, the virtual-clock renderer (tools/render.mjs), stills and contact sheets (snap.mjs), the text-fit check (check-text.mjs), trial vs final presets, the Instagram/Reels/Shorts master spec, 16:9 masters, parallel and resumable renders, and verification with ffprobe/ebur128. Use whenever a scene needs previewing, checking, rendering or exporting, or when a render is slow, blurry, pixelated, stuttering or has missing frames."
---

# Motion render

## 1. Setup (once per project)
```bash
cp -r <better-motion>/tools motion/tools && (cd motion/tools && npm install)   # gsap, anime.js, mo.js, bounce.js, scrollreveal, puppeteer
mkdir -p motion/scenes && cp -r <better-motion>/templates/desk motion/scenes/my_video   # or editorial / cinemotion
```
Needs Node 18+ and ffmpeg on PATH (or `FFMPEG=/path/to/ffmpeg`). Keep everything persistent inside the project, not in temp folders.

## 2. Scene contract
- One HTML file, fixed size (1080×1920 or 1920×1080), `overflow:hidden`.
- One GSAP master timeline starting at t = 0; `gsap.ticker.lagSmoothing(0)`. Position everything in seconds on the timeline.
- Timers, rAF, CSS animations, transitions and WAAPI all follow the virtual clock automatically. Don't read real wall time; don't `await` real-time sleeps inside `window.__ready`.
- Optional hooks: `window.__ready` (Promise: fonts/images/data loaded), `window.__sync()` (per-frame: e.g. set the footage frame), `window.__sfx` (cue list), `window.__checks` (settled poses `[t, rootSelector]`), `window.__dur` (seconds).
- Frame k shows t = (k+1)/fps (t = 0 is skipped so from-states apply).
- Libraries: GSAP for the master timeline, camera, text, draw-ons, Flip, MotionPath, CustomEase, ScrambleText; anime.js for springs, grid staggers, counters; mo.js for bursts / ripples; Bounce.js for jelly pops; ScrollReveal for feed-scroll UI mockups. All marks via `rough.js`.

## 3. Review loop (fast → slow)
```bash
node tools/snap.mjs scene.html snaps 0.5 1.8 3.2 5 7.5 --sheet      # stills + contact sheet, seconds
node tools/check-text.mjs scene.html check                           # must PASS before any render you show
node tools/render.mjs scene.html --dur 24 --out frames --mp4 out/name_trial.mp4 --audio mix.wav   # trial
```
Look at the sheet yourself before sending anything. Zoom-crop the biggest type at its settled pose (sliced glyph corners are invisible to the rect check).

## 4. Trial vs final
| | Trial / preview / draft | **Final / export / deliver** |
|---|---|---|
| Frames | JPEG q95 | **PNG (lossless)** |
| Encode | 1-pass CRF 20, veryfast | **2-pass VBR 14 Mbps, max 20, veryslow, `-tune film`, `aq-mode=3`** |
| Name | `<name>_trial.mp4` | `<name>_final_instagram.mp4` |
| Command | `--preset trial` (default) | `--preset final` |
The user's word decides. Never present a trial as the deliverable; never deliver a final that isn't the master. Details: `references/export.md`.

## 5. Speed
- A 50 s 1080×1920 scene renders in ~2–3 min as JPEG; PNG is slower. Long renders: run in the background and wait for the completion notification instead of a foreground timeout.
- Parallel: split frame ranges across processes (`--start 0 --end 450`, `--start 450 --end 900` into the same `--out` with `--keep`), then encode once. Launch workers a few seconds apart.
- Crash mid-render: resume with `--start <first missing frame> --keep`.
- Cull off-screen layers (`visibility:hidden`) in big worlds; avoid huge blurred layers; prefer transforms over layout changes.

## 6. Troubleshooting
| Symptom | Cause → fix |
|---|---|
| Washed / white haze in the first seconds | an overlay `fromTo` rendered its from-state at t = 0 → `immediateRender:false` |
| Animation runs at the wrong speed or skips | real-time code (`Date` diffs, `await sleep`) or `lagSmoothing` not 0 |
| Blurry zoomed text | rasterised layer scaled up (`will-change: transform` on content you zoom, or an image upscaled) → scale vectors/DOM, use bigger sources |
| Blocky / blank tiles on big zooms | GPU memory → add `--force-gpu-mem-available-mb=8192` style flags (cinemotion) or reduce layer size |
| Fonts wrong in frames | fonts not loaded before t = 0 → `display=block`, local `@font-face`, `window.__ready` awaits `document.fonts.ready` |
| Stutter after encode | VFR source footage or missing frames → check frame count = dur × fps; CFR encode |
| Colours shift after upload | missing BT.709 tags → use the presets (they tag the stream) |

## 7. Verify a final and report the numbers
```bash
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,bit_rate,pix_fmt,color_space -of compact out.mp4
ffmpeg -i out.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12      # I ≈ -14 LUFS, peak ≤ -1 dBFS
```
