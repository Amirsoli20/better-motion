# Texture & material

## Strength
- Light and delicate: depth, not age. Start every texture low and only raise it if the surface reads as flat digital.
- Starting values: paper grain / fibres 5–12 %, halftone 8–15 % (global halftone overlay ≈ 28 %), film grain 5–8 %, dust / scratches 0–5 %, light leak 3–5 %, vignette ~10 %.
- Paper stays near-neutral white (not yellow, not aged). Kraft / cardboard only as a small accent.
- Fine high-frequency noise is the first thing a platform re-encode smears: keep texture low-frequency and light.

## Pick by real-world reference
Every texture imitates a real process (paper, print, screen, film). No reference = uncanny. Common: paper grain/fibres, halftone dots (newspaper), grunge, film grain, light leak, CRT / scanlines.
Free commercial-use source: texturelabs.org. Procedural stand-ins: `tools/lib/textures.css`.

## Blend mode by texture background
- White-background texture → darken group (Multiply, Darken).
- Black-background texture → lighten group (Add, Screen).
- Overlay / Soft Light / Linear Light → **normalise first**: desaturate, then levels so the histogram peak sits at 50 % gray. Prevents colour shift (this is how a yellow cast sneaks in). Stack a second levels to strengthen.
  ```python
  # normalise a texture for Overlay use: grayscale, mean moved to 50 % gray, optional contrast (Pillow + numpy)
  from PIL import Image; import numpy as np, sys
  a = np.asarray(Image.open(sys.argv[1]).convert("L"), dtype=np.float32)
  a = (a - a.mean()) * float(sys.argv[3] if len(sys.argv) > 3 else 1.0) + 128   # 3rd arg = contrast, 1.0 keeps it
  Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(sys.argv[2])
  ```

## Scale
- Web textures are too big: scale down and tile (CSS `background-size` + repeat). Seams are fine for overlays.
- Coin test: imagine a coin on the frame; the texture detail must feel real next to it.

## Paper
- Off-white, close to neutral, highlights about −5 %. Opacity ~95 % (real paper is slightly translucent).
- Two paper layers, top at ~90 % so the one below shows through; vary tint slightly between layers.
- Add fibres / noise. Add a paper sound when it moves.

## Print looks (one per piece, match the topic)
- **Halftone**: dot overlay (Overlay / Linear Light), strength via curves. Newspaper feel.
- **Moiré**: halftone overlay + slow camera move so the pattern shimmers.
- **Print decay** (vintage magazine): small-scale rough edges, low-brightness fine noise as pressed ink, tiny blur + soft shadow as ink bleed.
- **Risograph**: 2–3 ink colours only, each its own Multiply layer with halftone, slight misregistration offset, texture animated.
- **Scan crunch** (collage too clean): blur 2 px, then unsharp mask radius ~5. Reads as a physical scan.

## Film / old photo
- Gate weave: tiny random position jitter. Flicker: tiny random exposure change ~24×/s, amount ~0.05. Grain on top.
- Heavy dust/scratches only for a deliberate archival moment, and even then restrained.
