# Type & text

Pick fonts per project (brand fonts first). Rules below apply to any face.

## Text is never fully digital
- Titles / hero text = **filmed-title look**: halation (reddish inner + outer glow on bright edges, low), animated grain, very slight blur.
- Vintage / print topics: print decay on text (see texture.md).
- Fat display type filled with a texture via `background-clip:text` needs padding + an equal negative margin on the element (`padding:.16em .22em .24em .14em; margin:-.16em -.22em -.24em -.14em`), or glyph corners get sliced.

## Numbers
- Counting numbers use **tabular (monospaced) digits** (`font-variant-numeric: tabular-nums`) so the width never jitters.

## Rebus
- Swap a word in a line for an image or icon. Treat it as a glyph: cap height, on the baseline, letter spacing around it.

## Text callout (emphasise words in a paragraph)
1. Dim the full text to ~20 % opacity (fast ease) while the block pushes in ~10 %.
2. Right after the push, reveal the key words at full opacity with a soft feathered wipe.

## Highlighter
Body text only, never headlines. See callouts.md.

## Title backgrounds
- Moving light streaks behind titles: noise stretched thin horizontally, evolving constantly, contrast crushed, + texture.

## Fit
- Safe zone 1080×1920: 60 px sides, ~250 px top, ~380 px bottom (platform UI). 16:9: ~80 px all round.
- If a line doesn't fit: shorter line / two lines → smaller font → wider container. Never rely on the camera crop.
- Reveal masks overhang the glyph box by ≥ 12 % and finish fully open before the line is read.

## Non-Latin scripts
- RTL (Arabic, Persian, Hebrew): set `dir="rtl"`, use the script's digits when the audience expects them (Arabic-Indic), and check ligature-safe fonts. Persian zero "۰" reads as a dot at small sizes: write the word.
- Split-by-character animations break cursive joining in Arabic scripts: animate by word.
