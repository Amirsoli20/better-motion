---
name: editorial-style
description: "Build an editorial / documentary explainer motion video: analog, tactile, premium-editorial look where paper feels like paper and screens like screens — light textures, printed and filmed-title type, rough hand-drawn callouts, highlighter, contrast and focal-blur callouts, map push-ins with radio waves, collage and archival treatments, layered backgrounds. Use for news, history, data, geography or 'explain why X' videos, when the user asks for an explainer / documentary / editorial / newspaper / collage look, or picks this style in motion-director."
---

# Editorial explainer style

Goal: editorial explainer motion that feels analog, tactile, documentary, and **elegant** — effects add depth and meaning, never a vintage or worn look. Every element has a material.

**Starter:** `templates/editorial/scene.html` (no asset files needed). Engine: GSAP timeline + `tools/lib/rough.js` + `tools/lib/textures.css`, rendered by `tools/render.mjs`.

## Load map (token rule: never load everything)

Always: this file + `motion-storyboard` + `motion-render`. Then only what the shot needs:

| Shot has | Read |
|---|---|
| paper, photo, collage, background, print look | `references/texture.md` |
| title, big text, numbers, a word inside a sentence | `references/type.md` |
| must point at something; ANY underline / circle / arrow / highlighter | `references/callouts.md` |
| a specific scene type (article, screen, archival, historical photo, collage, map, chart, title) | that section of `references/scenes.md` |
| choosing / building a background | `references/backgrounds.md` |
| photos from libraries, maps / terrain | `motion-assets` |

A shot uses **one main technique** + the universal layer below. Never stack every effect.

## Universal layer (every shot)

**Look**
- No pure white (clean paper white, at most a hint of warm gray) and no pure black (dark gray). **No global yellow / sepia / warm grade**; yellow is an accent only (highlighter, highlight blocks).
- No flat solid fills: every surface maps to a texture, at low opacity. Lines never perfectly clean.
- Final stack, top, barely visible (if you notice it before the content, it's too strong):
  1. chromatic aberration, barely (too much looks amateur);
  2. vignette, very light (corners ≈ −10 %);
  3. optional light leak (black-background texture, Screen) at 3–5 %, not every shot;
  4. grain, fine and low (5–8 % visible);
  5. halftone-dot overlay on top of everything, Overlay ≈ 28 %, grayscale, low contrast.
- Smooth 30 fps. Stepped 8–12 fps only as a deliberate accent (collage, page turn, stop-motion moment).

**Motion**
- Eased in and out, super smooth but fast: 0.3–0.7 s per move, entrances 0.25–0.4 s. Many shots, many motion types. No long drifting moves; no linear except reading-speed highlighter.
- Tight pacing: shots cut as soon as the line lands.
- The camera is never fully still on stills, documents, maps: slow push, pan or dolly.
- Drive whole-shot moves from one parent (a camera wrapper) so all layers move together.

**Cuts**
- Cut the curve (default): outgoing move eases hard, the next shot inherits speed and direction, hard cut at peak velocity.
- When a move ends on a callout, put the move's velocity peak on the callout's appearance.
- Sound may lead the picture (J-cut).

**Restraint**
- One focal point per moment; no hierarchy → add a callout.
- Effects serve material realism, not decoration. Fewer, subtler. Elegance > texture.
- Background brightness by shot length: long shots bright / white / objects; short punchy shots dark.

## Build steps

1. Storyboard with one spec block per shot (`motion-storyboard`).
2. One HTML scene, 1080×1920 (or 1920×1080), one GSAP master timeline (`gsap.ticker.lagSmoothing(0)`), shots as absolutely-positioned layers or a camera world like the desk engine.
3. Marks only through `rough.js` (`RoughInk.line/arrow/circle/highlightText`).
4. Expose `window.__sfx`, `window.__checks`, `window.__dur` (see the template).
5. Snap sheet → `check-text` PASS → trial → final (`motion-render`).

## Checklist
- [ ] One technique per shot; one focal point per moment
- [ ] Textures light (premium editorial, not archive); no yellow cast; no pure white/black
- [ ] Every mark rough, wobbly, boiling 4×/s, tapered, Multiply
- [ ] Camera moving on every still; cuts on the curve
- [ ] Highlighter only on body text, never headlines
- [ ] Text check PASS; numbers tabular
