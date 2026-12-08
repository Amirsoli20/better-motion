---
name: motion-review
description: "Quality-check a Better Motion video before anyone sees it, deliver it, and turn the user's review comments into lasting rules: automated text-fit and edge checks, contact-sheet review, style-specific checklists, export verification, and a FEEDBACK.md log where newer feedback overrides older rules. Use before sending any render, when the user gives feedback on a video, or when the same mistake shows up twice."
---

# Motion review

## 1. Before you show anything
1. `node tools/check-text.mjs scene.html check` → **PASS** (settled poses + edge scan every 0.2 s).
2. Contact sheet of the whole video (`tools/snap.mjs … --sheet` for the scene, or the ffmpeg sheet from a render). Look at it yourself, honestly, as a picky viewer.
3. Zoom-crop the biggest type at its settled pose (glyph corners, descenders, italic overhang).
4. Run the style's checklist (desk-style §7, editorial-style, cinemotion §7, talking-head §7) and the universal one below.
5. Final only: verify with ffprobe + ebur128 and put the numbers in your reply.

## 2. Universal checklist
- [ ] First 1.5 s is the strongest beat; nothing static for > 1 s; no shot > 7 s
- [ ] One focal point per moment; one main technique per shot
- [ ] Text never cut, never touching the frame edge, inside containers
- [ ] No leftover overlay (flash, wipe, haze) outside its moment; first seconds look like the rest
- [ ] Colour: no unintended yellow cast; whites near-neutral
- [ ] Textures (if the style has them) noticed after the content, never before
- [ ] Marks rough and boiling (desk / editorial)
- [ ] Sound: main actions only, no repeated file back to back, boom ≤ 2, −14 LUFS
- [ ] Every asset in the manifest with a licence; no third-party branding presented as the user's
- [ ] Trial named `_trial`; final = full master

## 3. Delivering
- Send the file (or a contact sheet + file) with a one-line shot list and, for finals, the verified specs.
- Say plainly what is a trial, what you could not check, and what you'd change next.

## 4. Turning feedback into rules
Keep `motion/FEEDBACK.md` in the user's project:
```markdown
# FEEDBACK (newest on top; newer rounds override older rules and skill defaults)

## Round 3 — 2026-05-14 (video: "pricing teaser")
- "Text gets cut at the edges again" → RULE: edge scan every 0.2 s, 40 px margin; root cause: old CSS in the copied scene.
- "Too many booms" → RULE: boom ≤ 2 per video; stamps/slaps get soft clicks.
- Liked: torn wipe, blue pad. Keep.
```
- Quote the comment, find the **root cause** (not the symptom), state the rule, fix it everywhere the cause exists (copied scenes carry old CSS).
- A comment repeated across rounds means the rule wasn't enforced by a tool: add an automated check.
- Record what the user *liked* too; it's as useful as what they hated.
- Don't rebuild a delivered video unless asked; apply rules to the next one.
- When a rule is general, propose adding it to the relevant Better Motion skill (or a PR to this repo).
