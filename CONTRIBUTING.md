# Contributing to Better Motion

## What helps most
- **New styles** as new skills (`skills/<style>/SKILL.md` + `references/`), with a starter in `templates/<style>/` that renders with zero asset files.
- **Rules learned from real reviews.** Add the rule *and* the reason (what went wrong) — see `skills/desk-style/references/lessons.md`.
- **Tooling:** faster renders, better checks (anything a reviewer keeps catching by eye should become an automated check).

## Rules for this repo
- No binary assets (images, fonts, audio, video). Code, procedural textures and docs only. Point to sources instead.
- No third-party branding, people's likenesses or copyrighted text in templates or examples.
- Skills stay lean: `SKILL.md` holds the workflow and the hard rules; long tables and recipes go in `references/` and are loaded only when needed.
- Every template must pass: `node tools/check-text.mjs templates/<style>/scene.html .out/check`.
- Frontmatter `description` says what the skill does **and when to use it** — that's how agents pick it.

## Test a change
```bash
cd tools && npm install
node snap.mjs ../templates/desk/scene.html ../.out/snaps 0.5 3 6.7 11 --sheet
node check-text.mjs ../templates/desk/scene.html ../.out/check
node render.mjs ../templates/desk/scene.html --dur 12 --out ../.out/frames --mp4 ../.out/desk_trial.mp4
```
