# Background recipes

Rotate backgrounds shot to shot. Use a recipe when it fits the shot, never as a default for the whole video. Bright for long shots, dark for short ones.

## The 5-layer pattern (use it to invent new backgrounds too)
1. **Base colour** — never pure white or black: `#f7fafc` cool bright, off-white paper, `#262626` dark.
2. **Structure layer** — grid lines, grid paper, lined paper, dots; sometimes slightly blurred for depth.
3. **Radial vignette** — a large soft ellipse that pulls the eye to the centre (darkens edges on dark, brightens edges on bright).
4. **Glass layer** (dark only) — semi-transparent fill + small backdrop blur to soften the structure.
5. **One texture on top**, rotated 90°, huge scale, Overlay (dot pattern ~80 % *as a background material*, grunge ~30 %). Large scale so grain reads as material, not noise.

## BG-A · Dark grid (short, punchy shots)
```css
.bg-dark-grid{position:absolute;inset:0;background:#262626;overflow:hidden}
.bg-dark-grid .vig{position:absolute;inset:0;opacity:.8;background:radial-gradient(ellipse 1585px 1206px at 480px 860px,rgba(38,38,38,.16) 17%,#131212 70%)}
.bg-dark-grid .grid{position:absolute;inset:-60px;background-image:linear-gradient(#323232 3px,transparent 3px),linear-gradient(90deg,#323232 3px,transparent 3px);background-size:72px 71px}
.bg-dark-grid .glass{position:absolute;inset:0;background:rgba(39,39,39,.27);backdrop-filter:blur(2.3px)}
.bg-dark-grid .tex{position:absolute;inset:0;mix-blend-mode:overlay;opacity:.3;background:var(--tex-grit) 0 0/900px}
```
Grid spacing deliberately unequal (72 × 71) so it isn't a perfect square grid.

## BG-B · Bright dot paper (long, calm shots)
```css
.bg-dot-paper{position:absolute;inset:0;background:#f7fafc;overflow:hidden}
.bg-dot-paper .wash{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.02),rgba(0,0,0,.02)),radial-gradient(ellipse 708px 1260px at 540px 960px,transparent 59.7%,rgba(255,255,255,.7) 100%)}
.bg-dot-paper .tex{position:absolute;inset:0;mix-blend-mode:overlay;opacity:.8;background:var(--tex-halftone-big)}
```
Edges brighten, the centre stays a touch grayer.

## BG-C · Crumpled grid paper (long, calm shots)
1. White base. 2. Grid / crumpled-paper image, rotated 90°, oversized, blurred ~5 px (soft grid and creases = depth). 3. The BG-B white edge vignette. 4. Dot texture, Overlay.

## Vary
Swap the structure layer (lined notebook, kraft, plain paper, blueprint), keep the 5-step thinking. Elements (text, cut-outs, marks) always sit above all background layers; rough marks multiply into the background.
