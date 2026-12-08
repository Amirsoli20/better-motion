# Motion catalog

Pull 8–12 different types per 60 s. Each entry: what it is → how to build it in the HTML/GSAP pipeline.

## Kinetic type
- **Word build**: sentence builds word by word (120–180 ms/word), re-centring as words arrive. `Desk.wordBuild` / GSAP SplitText.
- **Split rise**: chars/words/lines rise from a mask with `expo.out`, 0.4–0.55 s. Mask must overhang the glyph box by ≥ 12 %.
- **Scramble / decode**: GSAP ScrambleText on numbers or code words.
- **Word swap in place**: one word flips to another (y-swap inside a clip box) on the anchor word.
- **Highlight block wipe**: yellow block wipes behind a word, Multiply, rough edge.
- **Type-on with caret**: 28–45 ms per char ± 10 ms jitter, caret blinks 530 ms.
- **Scattered words assemble**: words float in space, then snap into the sentence.
- **Word wall**: a giant wall of text, one phrase highlighted, camera pushes onto it.
- **Rebus**: swap a word for an icon/image at cap height on the baseline.
- **Counting number**: tabular (monospaced) digits so the width never jitters; ease-out count.

## Paper / collage
- Torn-paper wipe across the lens · tape strips slapping on · kraft label titles · B&W cut-out people with a yellow halo
- Pins and red string · clipboard notes · magnifier over a detail · newspaper fly-ins · stamp hits with a camera shake
- Sticker slap: scale 2.4 → 1 in 0.32 s `expo.out`, then a jelly squash (Bounce.js)
- Drop onto a surface: from 40 px above, scale 1.22 → 1, rotation settles, `back.out(1.5)`, 0.5 s

## Data
- Bar / line / donut builds (line draws fast with whoosh + tick)
- Day / year counter stack · timeline scroll · map push with radio-wave rings · number with halftone fill

## Camera (2D)
- Push-in / pull-out with `expo.out` (0.7–1.2 s) · whip pan with directional motion blur (0.25–0.4 s, cut in the middle)
- Zoom-cut: push into a detail of shot A (`power3.in` 0.34 s, scale ~3.4), cut, pull out of shot B (`expo.out` 0.55 s from 1.8)
- Hold drift: never fully still; 1–3 %/s scale or 10–30 px/s pan, `sine.inOut`
- Shake on impacts (4 keyframes, ~0.2 s total, 12–14 px)

## 3D-ish (only in styles that allow depth; never in cinemotion)
- Picture frames swinging on a wall · spotlight cones and light sweeps · tilted UI screens · phone on a desk with window-light shadow
- Layered parallax rooms (cut a photo into fore/mid/background, fill the holes) · top-down object scenes · clapperboard / film props

## UI
- Notes app typing · chat bubbles stacking · search bar typing → results · list with a highlight bar · app icons tapped by a cursor
- Cursor: curved path 0.45–0.8 s `power3.inOut`; click = scale 1 → 0.85 → 1 in 0.18 s, target reacts on the same frame
- Build phones/browsers in CSS (bezel, island, screen as one element) so UI always fits; never paste UI onto a photographed phone

## Accents
- mo.js bursts on beats · ripples / radio waves · Bounce.js jelly pops · hand-drawn circles, arrows, asterisks (rough, boiling) · audio waveform

## Easing tokens (use these, don't invent new ones per shot)

| Token | GSAP | CSS | Use |
|---|---|---|---|
| snap | `CustomEase "0.7,0,0.2,1"` | `cubic-bezier(.7,0,.2,1)` | default move, cut-the-curve |
| enter | `expo.out` / `power4.out` | `cubic-bezier(.16,1,.3,1)` | entrances 0.3–0.6 s |
| cam | `power3.inOut` / `expo.inOut` | `cubic-bezier(.87,0,.13,1)` | camera between framed points 0.5–0.9 s |
| whip | `power4.in` → `power4.out` | | transitions cut at peak speed |
| pop | `back.out(1.6)` | `cubic-bezier(.34,1.56,.64,1)` | chips, badges, click release |
| spring | anime.js `outElastic(1,.7)` | | physical objects only |
| read | `none` | linear | highlighter at reading speed, hold drift |

Stepped 8–12 fps is an accent (collage / stop-motion moment), not a default: render at smooth 30 fps.
