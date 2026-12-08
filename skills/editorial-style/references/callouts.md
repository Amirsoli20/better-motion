# Callouts & marks

**FUNDAMENTAL: every drawn mark is rough, wobbly and boiling. A clean vector line is a bug.** Use `tools/lib/rough.js` for every underline, circle, arrow, asterisk and highlighter — never a plain `<line>`, `<rect>` or CSS border.

Purpose: an invisible teacher's hand. Use when the frame has no focal point or the narrator names a detail. Time it to the VO word. One callout at a time.

## Hand-drawn lines (underline, circle, arrow)
Required on every mark:
1. **Wobbly path** — rough points, not straight end to end (`RoughInk.wobble`).
2. **Rough edges + small displacement** (fine edge + broad hand wobble filters).
3. **Edge boil** — re-randomise ~4×/s so the line shimmers like hand-drawn frames. Keeps running while the mark is on screen, even after it finished drawing. Stepped 4 Hz on a smooth 30 fps render is intended.
4. **Pen-lift taper** at the end.
5. **Multiply** into the surface; one ink colour for all marks in a video.
- Draw-on with a slight ease (0.35–0.5 s); optional draw-off.
- Stroke ~5–7 px. Pencil = rough graphite edges; pen = photocopy edge; chalk = two stacked rough layers.
- The `rough.js` defaults (ink wobble 9 / fine edge 4.5, highlighter 12 / 6, boil 4 Hz) are a tested level. Don't make marks cleaner.

```js
RoughInk.init();
RoughInk.line(stage, [[120,900],[520,910],[900,895]], { color:"#dc4a30", width:6 }).draw(tl, 2.1, .4);
RoughInk.circle(stage, 540, 960, 220, 80, { color:"#dc4a30" }).draw(tl, 3.0, .45);
RoughInk.arrow(stage, [[200,1300],[380,1180],[520,1120]]).draw(tl, 4.2, .45);
RoughInk.highlightText(stage, document.querySelector("#quote")).wipe(tl, 5.0, 1500);   // px per second
```
On a dark surface: cream / yellow mark with normal blend (Multiply disappears on dark).

## Highlighter
- Yellow, Multiply, about text height thick. **Body text only**, never big headings.
- Near-linear speed (reads along with the viewer), staggered line by line.
- Two light displacements: fine rough edge + broad low-amount wobble.

## Contrast callout (default for maps and crowded frames)
- Whole frame lowered in contrast (blacks lifted, faded); the target area masked back to full with a feathered edge.
- Appears as a **hard cut**, not animated. Sound: click or circuit breaker.
- Pair it with a push-in whose velocity peak hits the cut. Label next to the target.
- CSS: a full-frame layer with `backdrop-filter: contrast(.6) brightness(1.15)` and a `mask-image: radial-gradient(...)` hole over the target.

## Focal blur callout
- Sharp spot, rest blurred via a radial mask; compress the gradient for tighter focus.
- Move the focus between areas as the narrator moves; long, extreme ease.

## Radio waves
- Rings from a point (location, broadcast, radius). White, thick start → thin end.
- Over a map / 3D: tilt the rings to the ground plane, track them to the point, combine with focal blur.

## Cursor (screen scenes only)
- Animated cursor, switching styles (arrow, hand, text) by action. Curved travel, click squash.
