---
name: talking-head
description: "Edit a talking-head / presenter clip into a motion-designed Reel: colour-grade the footage to a reference look, word-synced subtitles, motion B-roll tied to exact words, text behind the presenter (person cut-out), CSS-built phone and UI mockups, punch-ins, and multi-language versions re-timed by word anchors. Use when the user supplies presenter footage, a selfie video, a podcast clip or a dubbed version and wants it edited with motion graphics."
---

# Talking head + motion

The presenter carries the story; motion makes every claim visible on the exact word. Build it in the same HTML/GSAP pipeline: the footage becomes a frame sequence the scene shows per frame, graphics are layered above / behind.

## 1. Prepare the footage
1. **Probe first**: `ffprobe -show_streams in.mp4`. Watch for non-square pixels (SAR ≠ 1:1: a vertical clip stored as 1920×1080 with SAR 81:256 must be scaled to 1080×1920), rotation metadata, VFR.
2. **Extract frames** at the project fps: `ffmpeg -i in.mp4 -vf "scale=1080:1920:flags=lanczos,setsar=1,fps=30" frames/f_%05d.jpg` (q:v 2). In the scene, `window.__sync` sets the `<img>` src for the current frame so the virtual clock and footage never drift (a `<video>` element can't be frame-stepped reliably).
3. **Burned-in captions on the source?** Patch them with a clean plate (a caption-free frame of the static background) masked over the caption band, then add your own subtitles.
4. **Person cut-out** (text behind the head, presenter on a designed background): run a segmentation model per frame (rembg / RobustVideoMatting / Apple Vision `VNGeneratePersonSegmentationRequest` / any matting API) → PNG sequence with alpha. Keep footage + cut-out zooming together; overlay text layers stay unscaled (or punch-ins push text off-frame).

## 2. Colour: match a reference, don't guess sliders
- Flat, pale, desaturated footage reads as "colourless" and gets rejected; slider guesses overshoot (burned skin, neon clothes).
- What works: measure the reference still and transfer it as a **3D LUT** (CIELAB: smoothed lightness curve + mean/std colour transfer; per-channel histogram matching causes banding) — `tools/match_lut.py src_frame.jpg ref.jpg match.cube [strength]` — then apply with `ffmpeg -vf lut3d=match.cube`, + ~8 % contrast, ~+25 % saturation, light vignette. Show 2–3 strength options side by side as stills.
- A soft warm glow layer (screen blend, from the window side) adds life. Never rely on a mild CSS `saturate()`.

## 3. Subtitles
- No stroke. Soft shadow only. Each word rises in from below as it is spoken; the active word turns the accent colour (yellow). 2–5 words per line, inside the safe zone, above the bottom UI zone.
- Times come from word-level transcription (see `motion-storyboard`).

## 4. B-roll and graphics
- Visuals tied to exact words: when the presenter says "price", the price tag lands on that word.
- Phones / laptops / app screens are **built in CSS** (bezel, island, buttons and screen as one element) so the UI always fits; tilt with 3D rotation. Never paste UI onto a photographed phone.
- Text on objects sits on the object: measure the usable area (grid overlay on the cut-out), match its tilt; check marks computed from box geometry.
- People photos: use the faces the user supplies. One image playing two states: tight B&W crop for "before", zoom out to colour for "after".
- After the opening, mostly full-screen motion with the presenter returning for key lines works well; keep the presenter's real room behind them (pasting the cut-out onto a pad/background reads as fake).
- Desk or editorial components (papers, tags, rough marks) can be used over B-roll, following their skill's rules.

## 5. Multi-language versions
- Keep all on-screen strings in a per-language file (`lang_xx.js`), never inline.
- Re-time every shot to the new voice through **word anchors**: map each anchor word of the master to its time in the new transcription; shots follow their anchors.
- RTL scripts: `dir="rtl"`, the audience's digits (Arabic-Indic when expected), animate by word (char splits break cursive joining). Check fonts' licences (many script fonts are personal-use only).

## 6. Sound
Voice is king: music ducked to ~0.15–0.2 under it (loud commercial tracks master near -8 LUFS; duck them hard). Licensed music only for publishing. See `motion-sound`.

## 7. Checklist
- [ ] SAR / rotation fixed; frames extracted at project fps
- [ ] Grade matched to a reference, approved as stills
- [ ] Subtitles: word-synced, no stroke, active word accent, safe zone
- [ ] Every B-roll beat lands on its word; device UIs built in CSS
- [ ] Overlay text not inside the zoomed footage layer
- [ ] Each language: own strings file, shots re-timed by anchors, RTL checked
