# Lessons behind the desk-style rules

These rules came from real review rounds on desk-style Reels. Each one cost a re-render. Keep the reason in mind when you're tempted to bend a rule.

| Rule | What went wrong |
|---|---|
| Exactly one pad per shot, shots far apart on the desk | v1 had pads peeking into corners and edges in five places; the desk read as cluttered and the "object on a desk" illusion broke |
| No pale secondary pad | a washed sage pad (meant only as a back layer under the main pad) read as dirty and low-contrast |
| Textures masked into components, overlay ≈ 28 % | a full-frame texture at 80 % made everything look old and noisy; the encoder also smeared it |
| No yellow cast, warm light ≤ 0.2 | a strong window-light layer tinted the whole frame yellow; rejected as "vintage" |
| Overlays at zero outside their moment, `immediateRender:false` | a zoom-cut flash layer sat at 55 % from frame 0 → the first 10 s looked washed out |
| Text never cut off; automated check | words lost their last letter mid-reveal, lines touched the frame edge, "That guy is you." ran off the right side — repeated across several videos until the check became mandatory |
| `.print` padding + negative margin | `background-clip:text` only paints inside the element box; `line-height:.92` + tight tracking made the box smaller than the glyphs, so the right/bottom of "0", "day", "q" were sliced flat. The rect-based check measures the line box, not the ink → it can't catch this; zoom-crop big type by eye |
| Tracking −0.025em (not −0.06em) | fat 900-weight type with −0.06em letters touched each other |
| Edge scan every 0.2 s | settled-pose checks missed text that touched the edge mid-move |
| Boom ≤ 2 per video | an impact on 13 hits (every slap, stamp, drop) was "annoying"; stamps/slaps/drops get soft clicks |
| Pad colour per video | a blue pad was requested for one video; on blue, red handwriting is unreadable (use cream) and multiplied red stamps vanish (use solid `stamp--pad`) |
| Build devices in CSS | UI pasted onto a photographed phone never lined up with the screen; a CSS phone (bezel, island, screen as one element) always fits |
| Text on objects is measured | a word on a price tag hung over the hole; check marks missed their boxes — compute from geometry, never eyeball |
| "Final" = master, always | a lower-quality file was delivered as final once; now the word decides and trials are named `_trial` |
| Many shots, many motion types | the reason to use AI is ambition: details and variety impossible by hand. "Slides with fades" is a failure |
