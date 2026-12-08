# Desk engine API (tools/lib/desk.js)

All x / y / w / h are pixels inside the shot cell (0..W, 0..H). `r` = rotation in degrees (small: −6…+6 for papers, up to ±12 for stickers). `z` = stacking inside the cell.

## Setup
```js
Desk.init({
  shots: 8,              // number of shot cells (snake grid on the desk)
  w: 1080, h: 1920,      // frame size (use 1920x1080 for 16:9)
  pad: "green",          // "green" | "blue" | "orange" | {field, band, minor, major, tick, scratch}
  sfx: { pop: "ui/pop_01.wav", whoosh: "whooshes/swish_03.wav" },   // role -> file in your SFX library
  props: ["assets/props/mug.png", "pencil", "ruler"],              // optional: your cut-outs and/or built-ins
});
const { tl, ...helpers } = Desk;   // tl = the master GSAP timeline; position everything in seconds
```
Built-in procedural props: `pencil, sticky, clip, eraser, coin, taperoll, ruler, mug`. Real PNG cut-outs (alpha, top-down, soft light from top-right) look much better.

## Surfaces
| Call | Notes |
|---|---|
| `pad(cell, r=0)` | long shot: pad centred, desk visible around it |
| `darkPad(cell, r=1.2)` | short shot: pad fills the frame |
| `mat(cell, x, y, w, h, r, brand)` | custom pad size (still one per shot) |
| `prop(cell, kind_or_url, x, y, w, r, z)` | object on the desk, can be cut by the frame |

## Content
| Call | Notes |
|---|---|
| `txt(cell, html, x, y, cls, fontSize, r, z, extraCss)` | `cls`: `print`, `print print--y`, `ink`, `serif`, `hand`, `hand hand--ink`, `hand hand--red`, `mono`, `type` |
| `paper(cell, x, y, w, h, r, kind, innerHTML, z, padding)` | `kind`: `""` plain, `grid`, `lined`, `kraft` |
| `tag(cell, text, x, y, r, fontSize=70, yellow=false)` | red/yellow sticker |
| `tape(cell, text, x, y, r, fontSize=44)` | tape label |
| `bubble(cell, text, x, y, r)` | handwritten speech bubble |
| `stamp(cell, text, x, y, r, onPad=false)` | rubber stamp; `onPad` = solid, no multiply |
| `ticket(cell, {kicker, cta, fine, no}, x, y, w, h, r)` | ADMIT ONE ticket |
| `sel(label)` | HTML string: selection box with handles + file-name label; put it inside a paper's innerHTML |
| `rLine(cell, pts, o)`, `rArrow(cell, pts, o)`, `rCircle(cell, cx, cy, rx, ry, o)` | rough marks, return `{draw(tl, t, dur)}`. `o`: `{color, width, seed, screen, z}` |

## Motion (t = seconds on the timeline)
| Call | Default | Sound role |
|---|---|---|
| `drop(el, t, d=.5, o)` | from 40 px above, scale 1.22 → 1, rotation +7° settles, `back.out(1.5)` | pop |
| `slap(el, t, o)` | scale 2.4 → 1 in .32 s `expo.out`, then jelly | click |
| `rise(el, t, d=.55)` | yPercent 60 → 0, scaleY 1.3 → 1, `expo.out` | – |
| `stampIn(el, t)` | 3.2 → 1 in .22 s `power4.in` + camera shake | softClick |
| `wordBuild(el, t, per=.15)` | word by word; returns end time | – |
| `typeOn(el, t, cps=28)` | char by char; returns end time | type |
| `out(els, t, d=.3)` | fade out `power2.in` | – |
| `burst(cell, x, y, t, o)`, `ripple(cell, x, y, t, col)` | mo.js accents on a beat | – |
| `jelly(el)` | Bounce.js squash (falls back to GSAP elastic) | – |

## Camera
| Call | What |
|---|---|
| `camSet(t, cell, {s, dx, dy, r})` | jump (use on a cut) |
| `camTo(t, d, cell, {s, dx, dy, ease})` | move; default `power3.inOut` |
| `whip(t, cell, d=.42)` | whip pan to the next shot, motion blur, whoosh |
| `zoomCut(t, fromCell, fx, fy, toCell)` | push into point (fx, fy) of shot A, cut at t, pull out of shot B; flash + riser |
| `tornWipe(t, toCell, {s})` | kraft paper sweeps across the lens; cut hidden behind it |
| `drift(t, d, {s, x, y})` | slow hold drift (`sine.inOut`) — every hold needs one |
| `shake(t, k=12)` | impact shake |

## Review hooks
| Call | What |
|---|---|
| `cue(t, role_or_file, gain)` | adds to `window.__sfx` (mix.mjs input). Warns if `boom` > 2 |
| `check(t, cell)` | adds a settled pose for check-text.mjs |
| `end(t)` | total duration (`window.__dur`) |

## Layout tips
- Big print sizes for 1080 wide: hook words 180–240 px, lines 90–130 px, numbers up to ~520 px. `white-space: nowrap` lines wider than ~900 px will fail the check: split into two lines or shrink.
- Centre text in rotated papers by padding, not by guessing; let the check confirm.
- Put the key word where the camera ends, not where it starts.
