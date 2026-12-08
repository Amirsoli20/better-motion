# Better Motion

**Skills that teach AI agents to make motion videos the way a motion designer would.** Script, storyboard, build, sound, render, review: real code, real renders, with rules learned from real client review rounds.

Better Motion is a set of [Agent Skills](https://docs.claude.com/en/docs/agents-and-tools/agent-skills) (Claude Code / Claude apps, or any agent that reads `SKILL.md` files) plus a small open-source toolkit:

- an **HTML → video renderer** on a virtual clock (GSAP, anime.js, mo.js, Bounce.js, CSS animations all render frame-accurately in headless Chrome);
- a **desk-world engine** for the flagship *desk style* (one continuous desk, one saturated cutting pad per shot, torn paper, tags, tickets, stamps, rough ink, whip pans, zoom-cuts, torn-paper wipes);
- **rough.js**: hand-drawn marks that wobble, taper and *boil*, because a clean vector line is a bug;
- a **text-fit checker** that fails the build when text touches the frame edge or leaves its container;
- an **audio mixer** that turns the scene's cue list + voiceover + music into one −14 LUFS mix;
- **starter scenes** that render with zero asset files.

The output is an MP4 rendered from code, not a timeline-editor project: a 1080×1920 Reels/Shorts/TikTok master, a 16:9 master, or both.

## The skills

| Skill | What it teaches the agent |
|---|---|
| `motion-director` | **Start here.** Intake, picking a style, asset check, run order, trial vs final, feedback loop |
| `motion-script` | Hooks, structure, word budget by length, blunt/deadpan humor playbook, CTAs, voice pacing |
| `motion-storyboard` | Shot spec blocks timed to the voiceover's words, short-form pacing, motion catalog, easing tokens |
| `desk-style` | The flagship desk / "System Paper" look: world, components, camera, texture rules, lessons |
| `editorial-style` | Documentary explainer look: textures, type, callouts, scene recipes, backgrounds |
| `cinemotion` | Cinematic product films of a real web app: flat 2D camera, macro ↔ full page, never pixelated |
| `talking-head` | Presenter footage + motion: reference-matched grade, word-synced subtitles, CSS devices, multi-language |
| `motion-assets` | Inventory, sourcing (library → MCP connectors → public APIs → generation), licences, naming |
| `motion-sound` | VO, SFX on the main action only, ducked music, one mix |
| `motion-render` | Scene contract, renderer, previews, export presets, troubleshooting |
| `motion-review` | Automated checks, checklists, delivery, turning feedback into rules |

## Install

**As a Claude Code plugin**
```
/plugin marketplace add Amirsoli20/better-motion
/plugin install better-motion@better-motion
```

**As plain skills** (Claude Code, or any agent that loads `SKILL.md`)
```bash
git clone https://github.com/Amirsoli20/better-motion.git
cp -r better-motion/skills/* ~/.claude/skills/        # or your project's .claude/skills/
```

**Toolkit** (needed to render; Node 18+, ffmpeg)
```bash
cd better-motion/tools && npm install
node render.mjs ../templates/desk/scene.html --dur 12 --mp4 ../desk_trial.mp4     # smoke test
```

Then just ask: *"Make a 20-second desk-style Reel about why most landing pages fail."* The `motion-director` skill takes it from there.

## Assets: none included, on purpose

This repo ships **no images, font files, music or sound effects**: only code, procedural textures (SVG noise, halftone, grid paper), procedural desk props and free Google Fonts loaded by name. That's enough to render a good-looking video.

**It works clearly better with a real asset library**: scanned paper / halftone / grunge textures, top-down cut-out objects (PNG with alpha), photos, a few display + handwriting fonts, and a labelled SFX library (whooshes, clicks, pops, paper, risers, several takes each). If you don't have one, the agent can gather or generate assets through the connectors you have: stock photo/video MCP servers, image-generation tools, public-domain archives (Wikimedia Commons, Openverse, Library of Congress), Natural Earth for maps, free SFX libraries. `motion-assets` explains how, including licence tracking.

## How it works

```
script ──► storyboard (shots anchored to VO words) ──► scene.html (GSAP timeline)
                                                          │
      snap.mjs (stills + sheet) ◄─────────────────────────┤
      check-text.mjs (safe zone, containers, edge scan) ◄─┤
      render.mjs (virtual clock → PNG/JPEG → ffmpeg) ◄────┘
      mix.mjs (window.__sfx + VO + music → −14 LUFS) ──► final master (H.264 2-pass, BT.709, faststart)
```

The virtual clock replaces `performance.now`, `Date.now`, `requestAnimationFrame` and timers, and steps every CSS/WAAPI animation, so any library renders deterministically, frame by frame, at any speed your machine can manage.

## Repository layout

```
skills/                  the Agent Skills (SKILL.md + references/)
tools/                   renderer, snap, text check, mixer, LUT matcher, lib/ (clock, desk engine, rough marks, textures)
templates/desk/          desk-style starter (4 shots, 12 s)
templates/editorial/     editorial explainer starter (3 shots, 10 s)
templates/cinemotion/    live-reel skeleton for product films
.claude-plugin/          plugin + marketplace manifests
```

## Where the rules come from

Most rules in these skills came out of real review rounds on short-form videos: text clipped by the frame, textures too heavy, a yellow cast, an overlay left on, impact sounds on every hit, pixelated zooms, 3D tilts nobody wanted. Each skill keeps the *why* next to the rule (see `skills/desk-style/references/lessons.md`), and `motion-review` makes your agent keep the same kind of log for you.

## Contributing

PRs welcome, especially new styles (as new skills), new scene recipes, renderer speedups and rules learned from your own review rounds. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT for everything in this repo. Third-party libraries installed by `npm install` keep their own licences (GSAP is free under its own standard licence; check it for your use). Assets you add are your responsibility.
