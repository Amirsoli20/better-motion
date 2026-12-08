---
name: cinemotion
description: "Turn a web platform's front-end (local files or live URLs) into a cinematic product motion film: the real UI, recorded frame-accurately, moved by a flat 2D camera (push-ins, pull-outs, pans, whips) with strong easing, scale contrast and live UI choreography (typing, hover-press, state swaps). Flat only: no 3D, no tilt, never shows the outside of the app, never pixelated, zero textures or glow. Outputs a 16:9 master, a 9:16 Reels master and every shot as a 5–7 s clip. Use when someone wants a launch film, product showcase, demo reel or cinematic video of a website or web app they built."
---

# Cinemotion — cinematic motion for web products

A **wow-first** product film. The film is about motion, camera and easing; the platform's own UI, recorded for real, is the cast. Features are shown, but the goal is that it *feels* expensive: fast, smooth, confident, **sharp**. Every frame is filled edge to edge with the real UI.

## 0. Hard rules

1. **No textures.** No grain, halftone, paper, noise, scanlines. Clean flat surfaces. (This style is the opposite of desk/editorial.)
2. **No glow.** No bloom, neon edges, light leaks, lens flares.
3. **No tool UIs.** Never show design tools, code editors, terminals, devtools or browser chrome. Only the finished platform.
4. **The real platform.** Real URLs, pages, components, copy, colours, fonts, interactions. New elements (title card, end card) only if they look native to the platform's design system.
5. **Desktop layout only** (1920×1080), even in 9:16: the vertical cut is a reframe of the desktop recording, never the mobile breakpoint.
6. **Fast cuts.** Every shot ≤ 7 s, most 1.5–3.5 s. Exported single clips 5–7 s.
7. **Minimal words.** On-screen text stays minimal; the motion carries it.
8. **Flat 2D camera only.** Zoom (scale) and pan (x/y), plus a horizontal whip. No perspective, rotateX/Y, tilt, roll, orbit, "card in space", depth parallax.
9. **Never show the outside of the app.** In every frame the viewport is 100 % covered by UI: no page edges, rounded card corners, shadows around a screen, margins, device frames, letterbox bars, gaps or void. Cropping *into* the UI is good; seeing where it *ends* is forbidden. Zoom-out stops at the full page; start holds at ≥ 1.05× so drifts have room.
10. **Sharp, never pixelated.** Crop window ≥ output size in source pixels at every frame. Never upscale a recording or CSS-scale a raster up; never put `will-change: transform` on scaled DOM you zoom into (freezes the raster). Capture at 2× (3× for macro shots beyond 2×). Lossless intermediates. Check one frame at 100 % before the full render.
11. **Fast process.** Target ≈ 15 min intake → delivery. If a step passes 5 min, change strategy. One short test render, then render everything in parallel.

## 1. Principles (what great SaaS launch films do, minus the 3D)

1. **The camera never stops.** Holds drift 1–3 %/s in scale or 10–30 px/s, always inside the page.
2. **Ease hard, settle long.** Moves start fast and spend most of their time decelerating.
3. **Scale contrast.** Alternate extreme macro (one button fills 40 % of the frame) with the full page. Never three medium shots in a row.
4. **Motion carries across cuts.** Same direction and similar speed in and out; cut at peak velocity, never between two rests.
5. **UI is choreographed.** Hover → press → result on the beat; cursor on curved paths; human typing rhythm.
6. **Energy without depth:** scale contrast, speed, whips, choreography.
7. **One idea per shot**, then get out.

## 2. Easing & timing

| Token | GSAP | CSS | Use |
|---|---|---|---|
| cam | `expo.out` | `cubic-bezier(.16,1,.3,1)` | push / pull / pan |
| cam-io | `expo.inOut` | `cubic-bezier(.87,0,.13,1)` | between two framed points |
| whip | `power4.in` → `power4.out` | | transition cut at peak speed |
| ui | `power3.out` | `cubic-bezier(.33,1,.68,1)` | UI entering |
| pop | `back.out(1.6)` | `cubic-bezier(.34,1.56,.64,1)` | chips, badges, click release |
| type | `power2.out` | | word / letter reveal |
| drift | `none` | linear | hold drift |

Push / pull 0.7–1.2 s · whip 0.25–0.4 s (cut in the middle) · pull-out to full page 1.5–2.5 s · UI enter 0.35–0.6 s, stagger 40–80 ms · word build 120–180 ms/word · typing 28–45 ms/char ± 10 ms, caret 530 ms · cursor 0.45–0.8 s curved `power3.inOut`, click 1 → 0.85 → 1 in 0.18 s · hold after a result 0.4–0.8 s.
Motion blur only on whips and the first 0.3 s of a fast push, only along the motion axis, max ≈ 12 px.

## 3. Shot vocabulary

Camera: `PUSH-IN` (ends on an over-crop) · `PULL-OUT` (from inside one element to the full page, never wider) · `MACRO` (one control at 40 % of frame, cursor click, state change) · `PAN/TRACK` (along a row of cards / a table) · `SCROLL-THROUGH` (real page scrolls with eased stops) · `RAPID CUTS` (3–5 pages, 0.8–1.5 s each, on the beat).
UI choreography: `TYPE` · `HOVER-PRESS` · `STATE-SWAP` · `STREAM` (rows / answer text line by line) · `SELECT` (selection sweep) · `DRAW` (charts, connectors, rings).
Type moments (platform font + background only): `WORD-BUILD` · `TITLE-TO-LOCKUP` (big product word scales into the logo, end card) · `TINY-CARD` (≤ 1.2 s).
Transitions: `MATCH-ZOOM` · `WHIP` · `ELEMENT-HANDOFF` (an element keeps moving across the cut) · `HARD CUT ON BEAT`. Avoid crossfades, slide-wipes, spins, glitch, light-leak or glow transitions.
**Banned:** tilt-drift, z-cascade, device/monitor stages, walls of pages with gaps, any rotated or perspective view.

## 4. Structure (30–45 s master; product Reels ≤ 25 s)

1. **Hook 0–3 s** — the most striking moment: a macro with a click, or a pull-out from one element to the hero. No logo intro.
2. **Hero 3–8 s** — push-in on the real hero, over-cropped headline, CTA hover.
3. **Feature run** — one shot per feature, alternating macro ↔ full page; each = one live interaction.
4. **Breadth** — rapid cuts or a fast scroll-through over many real pages.
5. **Close 3–5 s** — title-to-lockup on the platform background; slow drift to the last frame.
Rhythm: 3 fast shots → 1 breathing shot → repeat. ~5 clear shots per 10 s; no flying past sections (whip instead).

## 5. Pipeline: one "live reel" page → frame-stepped render

Template: `templates/cinemotion/reel.html`.

**Idea.** Don't rebuild screens or composite videos. Write ONE page that loads the REAL pages in same-origin iframes (1920×1080), puts them on a stage, and drives everything as a pure function of time `t`: 2D camera (CSS transform on the stage), page state (scroll, routes, typing, `el.click()`), a drawn cursor, word builds. Capture it frame by frame. Don't screen-record live playback: heavy pages re-raster on every zoom step and drop frames; frame-stepped capture can't.

1. **Intake (≤ 3 min).** Serve the front-end (`python3 -m http.server 5173`, or the dev server). List real routes; pick 4–6 shots. Read every target rect in ONE probe (a temp page with the real pages in 1920×1080 iframes → `getBoundingClientRect()` of headings, buttons, inputs at each state). Delete the probe.
2. **Write `reel.html`.** Tables at the top: camera keys `[t, cx, cy, z, ease]`, cursor segments, click / type times, whip cut times, page-state functions. Camera = `translate(W/2,H/2) scale(S·z) translate(-cx,-cy)` with `S = max(W/1920, H/1080)` and cx/cy clamped to the half-extent → always full-bleed (rule 9). State must be idempotent in `t` (seekable). Whip = camera slide + horizontal SVG `feGaussianBlur stdDeviation="σ 0"` on the untransformed wrapper. Expose `window.REEL = { seek(t) }`.
   - Don't globally override the site's `will-change` (dropped playback to 12 fps and mis-painted blocks). Inject a small style into iframes only to hide the real cursor and scroll hints.
   - Synthetic `pointermove` into the active iframe makes the site's own hover / parallax react to the drawn cursor.
3. **Check 6–8 moments** (`tools/snap.mjs reel.html snaps 0.5 2 4 … --w 1920 --h 1080 --sheet`), fix framing once.
4. **Render.** `tools/render.mjs reel.html --w 1920 --h 1080 --fps 60 --preset landscape` works for light sites (the virtual clock steps every animation). For heavy sites: puppeteer per frame `REEL.seek(t)` → step every `document.getAnimations()` in the page and all iframes → 2 rAF → screenshot with `clip:{x:0,y:0,width:1920,height:1080,scale:2}` (deviceScaleFactor is ignored by `captureScreenshot` in new headless). GPU flags: `--enable-gpu-rasterization --force-gpu-mem-available-mb=8192` (without them, big zoomed layers checkerboard). 4–6 workers on contiguous frame ranges (`--start/--end`), launched ~25 s apart, each pre-rolling from 0 so clicks happen in order.
5. **Fallback** (site can't run in iframes): record each shot frame-stepped at 2×, crop the camera in post per frame (Pillow `resize(box=float rect, LANCZOS)`, never upscale).
6. **Audio** (`motion-sound`): whoosh ~0.25 s before each whip cut, click on presses, typing bed under TYPE, pops on word builds, riser into zoom-throughs; one mix exactly DUR long at -14 LUFS.

Speed log: real-time slowed capture → uneven frames; always frame-step. Parallel heavy recorders before the page is proven → load timeouts. Long renders run in the background with a completion notification.

## 6. Deliverables

```
output/<project>/
  <project>_master_16x9.mp4      1920x1080 (or 3840x2160), H.264 High, CRF 16, 30/60 fps, AAC 320k, +faststart
  <project>_master_9x16.mp4      1080x1920 crop of the desktop recording, 30 fps, motion-render "final" spec
  clips_16x9/<nn>_<shot>.mp4     each 5–7 s (re-encoded by range, not stream-copied)
  clips_9x16/<nn>_<shot>.mp4
```
9:16 Reels safe zone for UI and type: top ~220 px, bottom ~420 px, right ~120 px.

## 7. Quality bar

- [ ] First second already moving and striking; no shot > 7 s; clips 5–7 s
- [ ] Camera moving in every frame; easing from the table; cuts mid-motion; directions carry
- [ ] Scale contrast; no three similar framings in a row
- [ ] Flat (no tilt/rotation/perspective/device); full-bleed every frame
- [ ] Sharp at 100 %; crop ≥ output size
- [ ] Real platform only, desktop layout; zero textures, glows, tool UIs
- [ ] 9:16 framed on purpose, safe zones respected
- [ ] Total time ≈ 15 min; if not, say what to cut next time

## 8. Lessons
- A 12 s film with meaningless fast beats felt low-effort → fewer shots (~5 in 10 s), one clear idea each, word-by-word headline builds, cursor moves, zooms, object motion.
- Tilted / angled views showing the outside of the screen, any 3D, and a pixelated first render were all rejected → rules 8–10.
- A 30+ minute process was "far too slow" → the single live-reel page + parallel frame-stepped render.
