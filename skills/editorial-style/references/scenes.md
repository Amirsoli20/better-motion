# Scene recipes (read only the section you need)

## ARTICLE / DOCUMENT
- Never static: always zooms / pans.
- Paper texture. Highlight or underline the exact phrase the VO says.
- Optional page turn: corner fold, soft radius, at 8 fps (accent).
- Build articles as HTML (real text, real layout) rather than screenshots, so text stays sharp at any zoom. Never fake a real publication's branding; use a neutral masthead.

## SCREEN / WEBSITE
- Screen treatment: thin horizontal scanlines on black, feathered; pixel grid = add vertical lines too.
- Chromatic aberration slightly stronger than global. Vignette. Refresh flicker (random exposure ~24×/s, amount ~0.08).
- Smooth camera travels the page following the VO ("discovering with the narrator").
- Cursor; varied clicks and keys.
- Devices (phone / laptop) are built in CSS so the UI always fits the screen; tilt with 3D rotation, don't paste UI onto a device photo.

## ARCHIVAL FOOTAGE / MIXED PHOTOS (homogenise)
- One shared treatment over all clips so cuts don't jar. Consistency > specific effects.
- Edge blur (~6 px) with a feathered centre mask; optional B&W.
- TV pixel grid, chromatic aberration strongest (~2× global), flicker ~0.05, heavier grain.

## HISTORICAL PHOTO (parallax)
- Needs clear foreground / midground / background. Cut it into layers (segmentation model or manual), fill the holes behind the cut-outs (inpainting), space them in depth.
- Slow dolly or pan; gate weave + flicker.

## COLLAGE / PAPER CUT-OUT
- Each piece is its own transparent layer. AI flow: generate the collage → ask the model to export each piece as a transparent PNG → animate.
- Pieces enter one by one; the camera pulls back to reveal the full collage.
- Imperfect on purpose: cut one photo into overlapping fragments, vary opacity, weave text and shapes between.
- Per-layer texture variance (grain, halftone, blur, noise). Scan crunch. 8–12 fps accent allowed.

## MAP
- Contrast callout or focal blur on the target area + label. Radio waves for points / radius.
- Push-in synced to the callout cut.
- Terrain look: public-domain shaded relief (Natural Earth, shadedrelief.com) under a vector country layer. See `motion-assets` for sources and licences.

## CHART
- Line / data moves fast: whoosh + small tick. Textured background, not flat.
- Numbers count up with tabular digits; bars grow from a baseline with `expo.out`.

## TITLE SEQUENCE
- Filmed-title text + light-streak background.

## SECTION BACKGROUND
- 2–3 subject images layered (e.g. politics: a building + newspaper scans), tinted to one colour, blacks lifted to dark gray, whites slightly lowered, low contrast, + texture.

## AUDIO VISUALISER (rare)
- 2–3 waveform layers in different styles / colours, slight offset; soft glow + grain.
