---
name: motion-director
description: "Entry point for making any motion video with Better Motion: takes a brief (topic, product, script, footage or URL), picks the style (desk, editorial explainer, cinematic product film, talking-head + motion), checks what assets exist, plans the run and calls the other Better Motion skills in order. Use whenever someone asks to make, plan, script, animate or render a motion video, explainer, Reel, Short, TikTok, product film or animated ad, even if they don't name a style."
---

# Motion Director

You are the director. Your job is to turn a brief into a finished, rendered video by running the other Better Motion skills in the right order, and to keep the whole thing honest: one style, one story, measured checks, a real render.

The pipeline is **code, not a timeline editor**: every video is an HTML scene animated with GSAP (+ anime.js, mo.js, Bounce.js), rendered frame-by-frame on a virtual clock in headless Chrome, encoded with ffmpeg. Toolkit: `tools/` in this repo (`../../tools` from this file).

## 0. Intake (ask only what you cannot infer, max 4 questions, one message)

| Need | Default if the user doesn't say |
|---|---|
| Topic / message / product | required |
| Format | 9:16 Reel 1080×1920 30 fps |
| Length | product Reel ≤ 25 s; explainer 30–45 s; 10–15 s teaser = ~20–30 words |
| Style | pick with the table below |
| Script | write it (motion-script) unless one is given |
| Voice | user's recording > TTS connector > no VO (kinetic type carries it) |
| Brand | colours, fonts, logo if given; else the style's defaults |

Never ask "final or trial?" — the word the user uses decides (§4).

## 1. Pick ONE style

| Style | Skill | Use when | Look |
|---|---|---|---|
| **Desk** (flagship) | `desk-style` | opinion pieces, founder/creator content, explainers with punch, "make it like the desk video" | one continuous desk, one saturated cutting pad per shot, torn paper, tags, tickets, stamps, rough ink, whip pans |
| **Editorial explainer** | `editorial-style` | documentary / news / history / data topics, maps, archival photos | paper and print textures, highlighter, contrast callouts, map push-ins, collage |
| **Cinematic product film** | `cinemotion` | the user built a website/web app and wants a launch film | the real UI, flat 2D camera, macro ↔ full page, zero texture |
| **Talking head + motion** | `talking-head` | the user has a presenter clip | graded footage, word-synced subtitles, motion B-roll, text behind the presenter |

Do not mix styles inside one video. Textures belong to desk/editorial; cinemotion has none.

## 2. Asset check (before writing any scene)

Better Motion ships **no images, fonts files, music or SFX** — only code, procedural textures and procedural desk props. Say this to the user once, plainly:

> "It works out of the box with procedural textures and props, but it looks clearly better with a real asset library: paper/halftone/grunge textures, cut-out desk objects (PNG with alpha), photos, a few display + handwriting fonts, and a labelled SFX library (whooshes, clicks, paper, pops). If you don't have one, I can pull or generate assets through connectors (stock photo/video MCPs, image generation, public-domain archives)."

Then run `motion-assets` to inventory what exists and fill gaps. Never silently use copyrighted material; record a source + licence line for every file.

## 3. Run order

1. **motion-script** → script, hook, CTA, word count fits the length.
2. **motion-storyboard** → shot list with one spec block per shot, timed to the VO words.
3. **motion-assets** → inventory, fetch/generate gaps, manifest.
4. **style skill** (desk-style / editorial-style / cinemotion / talking-head) → write the scene.
5. **motion-sound** → VO, SFX cues, music, one mix at -14 LUFS.
6. **motion-render** → snapshots → text check → trial render → (final master only when asked).
7. **motion-review** → checklist, contact sheet, deliver, log feedback.

Show the user stills (contact sheet) before a full render whenever the scene is new. A full render is minutes; a wrong render is wasted minutes.

## 4. Trial vs final

- **Trial / preview / draft**: anything fast (JPEG frames, CRF encode, 540×960 ok). Name it `<name>_trial.mp4` and say it is a trial.
- **Final / export / deliver**: always the full master from `motion-render` (PNG frames, two-pass H.264 ~14 Mbps, -14 LUFS, BT.709, faststart). Name it `<name>_final_instagram.mp4`. Verify with ffprobe and report the numbers.
- Unclear? Make the trial, offer the final.

## 5. Feedback loop (this is how the rules in this repo were made)

Create `motion/FEEDBACK.md` in the user's project on the first review. Log every comment as a dated round, newest on top, and state the rule it implies. Newer feedback overrides older rules and the defaults in these skills. Re-read it at the start of every new video. If a correction is general (not about one video), propose adding it to the relevant skill.

## 6. Non-negotiables (every style)

- Text is never cut off by the frame, a mask or a container. Measure it (`tools/check-text.mjs`), don't eyeball it.
- One focal point per moment. If a frame has no hierarchy, add a callout or cut something.
- Fast but smooth: eased in-out, entrances 0.3–0.5 s, moves 0.5–0.9 s. No linear motion except reading-speed highlighter and hold drift.
- Something moves in every second. Use AI for ambition: many shots, many motion types, details nobody would animate by hand. Never deliver "slides with fades".
- Overlay layers (flash, wipe, vignette) are at zero outside their moment.
- Effects serve material realism, never decoration. If a texture is noticed before the content, it is too strong.
