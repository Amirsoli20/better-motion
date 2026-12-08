---
name: desk-style
description: "Build a desk-style motion video (a.k.a. System Paper / Sys.Paper style): one continuous tan desk, exactly one saturated cutting pad per shot, printed type, torn paper, tags, tape labels, ADMIT ONE tickets, stamps, rough boiling ink marks and a camera that whips, zoom-cuts and torn-wipes across the desk. Use when the user wants 'the desk video', a desk / paper / cutting-mat look, a tactile editorial Reel, or picks the desk style in motion-director."
---

# Desk style

Tactile, premium, fast. Everything looks *placed on a real desk*: paper has fibres, type is printed, ink is rough, light comes from a window. The camera is one continuous take over the desk, broken by whips, zoom-cuts and torn-paper wipes.

**Engine:** `tools/lib/desk.js` + `desk.css` + `textures.css` + `rough.js`. **Starter:** `templates/desk/scene.html` (4 shots, 12 s, runs with zero asset files). Copy `tools/` and the template into the user's project as `motion/tools/` and `motion/scenes/<name>/` (the template's relative paths expect that layout), `npm install` in `tools/`.

Load with this skill: `motion-storyboard` (pacing), `references/components.md` (every component + its API), `references/lessons.md` (why each rule exists). Marks follow `editorial-style/references/callouts.md`.

## 1. The world: a desk with ONE pad (fundamental)

- The background is a **desk** (warm tan tone, light grit and fibres).
- On it lies **one saturated cutting pad** per shot: field, darker border band, light grid, ruler ticks and numbers, 30/45/60° guides, corner squares, "SELF-HEALING MAT · A1 · 10mm" stamp. Drawn crisp by `Desk.drawMat`.
- **Exactly one pad per shot, centred.** Never a second pad, never a pad peeking into a corner, never pads stacked to cover the desk. The engine spaces shots far apart (pitch ≈ 2.22 W × 1.72 H) so a neighbour's pad never enters the frame, even mid-whip.
- **Long shot** → `Desk.pad(cell)`: pulled back, pad centred, desk + real objects around it, partly cut by the frame edge.
- **Short shot** → `Desk.darkPad(cell)`: camera close, the pad fills the frame (this is the "dark" punchy shot).
- No pale / washed-out second pad colour. One saturated pad colour per video: green (default) `#0d4c3d / #073529`, blue `#1a47b8 / #102f82`, orange `#c9512d / #a8401f`, or the brand's own (`Desk.init({ pad: {field, band, minor, major, tick, scratch} })`). The colour may change per video, never per shot.
- Content lives **on the pad**: white printed type, papers, tickets, stickers. Paper may overlap the pad edge (physical).
- Between shots, desk objects (pencil, mug, ruler, tape roll, sticky notes… or the user's cut-out PNGs) fly past during camera moves.

## 2. Components (full API in `references/components.md`)

| Component | Look | Call |
|---|---|---|
| Printed type on the pad | fat display face (900), tracking −0.025em, white with a soft halftone fill; key word yellow `#ffd21a`; soft words ("the", "is", "or") in italic serif | `txt(cell, text, x, y, "print", size)` / `"print print--y"` / `"serif"` |
| Torn paper | off-white paper texture, torn edge filter, soft light falloff; grid / lined / kraft variants | `paper(cell, x, y, w, h, r, kind, innerHTML)` |
| Tags / stickers | red with yellow text or yellow with red, slight rotation, flat shadow, jelly pop | `tag(...)` |
| Tape labels | translucent strip, zig-zag ends, marker font | `tape(...)` |
| ADMIT ONE ticket | yellow, perforated stub, mono kicker, big CTA, red handwritten fine print | `ticket(cell, {kicker, cta, fine, no}, ...)` |
| Handwriting | cream on the pad, blue or red on paper | `"hand"`, `"hand hand--ink"`, `"hand hand--red"` |
| Design-tool selection box | dashed yellow frame, 4 handles, mono file-name label | `sel("later.txt · v0.0.1")` inside a paper |
| Stamps | rubber-stamp font, rough ink, multiply on paper; solid `stamp--pad` on the pad | `stamp(...)` + `stampIn(...)` |
| Rough marks | wobbly, boiling 4×/s, tapered, multiplied | `rLine / rArrow / rCircle`; on the pad pass `{ color: "#fff6c8", screen: true }` |
| Light | window light from top-right, shadows fall down-left, subtle | `.light` layer (keep it ≤ 0.2 warm) |

Fonts are variables in `desk.css` (`--font-display`, `--font-serif`, `--font-hand`, `--font-stamp`, `--font-label`, `--font-mono`, `--font-type`). Defaults load free Google Fonts; swap in the brand's fonts when given.

## 3. Texture: light, and masked INTO components

- Textures live **inside** the thing they belong to: halftone inside big type (`background-clip:text`), grain inside yellow words, paper texture inside papers/tickets/tags. Don't blanket the frame.
- Global finishing layers stay low: desk grit ~0.16, fibres ~0.10, pad paper ~0.22, vignette light, grain ~0.06.
- Halftone dot overlay on top of everything: Overlay **~28 %**, grayscale, contrast ~0.75. No higher.
- No yellow cast anywhere: whites stay near-neutral; warm light ≤ 0.2. Yellow is an accent (key words, tickets, highlighter).
- Procedural textures work; a real scanned paper / halftone / grunge library is better (see `motion-assets`). Override `--tex-*` variables.

## 4. Motion

- Things are **placed** on the desk: `drop` (from above, 1.22 → 1, rotation settles, `back.out`), stickers `slap` (2.4 → 1, jelly), stamps `stampIn` (3.2 → 1 in 0.22 s + camera shake), type `rise` (masked, `expo.out`) or `wordBuild`.
- Camera = one desk world: `whip` (0.42 s, `power4.inOut`, motion blur, whoosh), `zoomCut` (push into a detail, cut, pull out of the next shot, flash 0.55 → 0), `tornWipe` (kraft sheet across the lens), `drift` on every hold, `shake` on impacts. The final shot can pull back below 1× to show the pad lying on the desk.
- Overlay layers at zero outside their moment. Every GSAP `fromTo` on a shared overlay needs `immediateRender:false` (otherwise the flash sits at 55 % from frame 0).
- Pacing per `motion-storyboard`: new beat every ~1 s, short/dark ↔ long/bright alternation.

## 5. Sound (details in `motion-sound`)

Drops → soft pop, slaps → click, stamps → soft click, whips → whoosh, zoom-cut → riser + flash, torn wipe → slide. **Boom/impact only on 1–2 hero moments per video** (`Desk.cue` warns past 2). Map roles to the user's library in `Desk.init({ sfx: { pop: "...", ... } })`.

## 6. Build steps

1. Storyboard (spec block per shot, short/long marked).
2. `Desk.init({ shots: N, pad, sfx })`; for each shot: `pad`/`darkPad`, content, motion, transition into it, `check(t, cell)` at its settled pose.
3. `end(totalSeconds)`.
4. `node tools/snap.mjs scene.html snaps 0.5 2 3.5 … --sheet` → look at the sheet.
5. `node tools/check-text.mjs scene.html check` → must PASS. Then zoom-crop the biggest type by eye (the rect check cannot see sliced glyph corners).
6. Trial render, review, then the final master (`motion-render`).

## 7. Checklist before showing anyone

1. One pad in every frame, centred; scrub the camera moves — no corner of another pad, ever.
2. No pale second pad, no white/washed haze (compare first seconds with later shots), no yellow cast.
3. Textures subtle, inside type/paper; halftone overlay ≈ 28 %.
4. Text inside the safe zone (60 px sides, ~250 px top, ~380 px bottom at 1080×1920) and never touching the frame edge; `check-text` PASS.
5. Big type: `.print`/`.ink` keep their padding + negative margin (sliced glyph fix); tracking −0.025em, not tighter.
6. Marks rough and boiling; on the pad cream/yellow normal blend, on paper red multiply.
7. Boom ≤ 2. Trial named `_trial`; final = full master.
