---
name: motion-sound
description: "Sound design and mix for motion videos: voiceover (recorded or TTS), SFX placed on the main action only, music bed ducked under the voice, J-cuts, and one final mix at -14 LUFS / -1 dBTP built from the scene's cue list with tools/mix.mjs. Use when adding voiceover, sound effects or music to a Better Motion video, or when a mix sounds busy, repetitive, too quiet or too loud."
---

# Motion sound

Sound is half the motion. The picture tells the brain *what* it is; the sound tells it *what it's made of*.

## 1. Voiceover
- Best: the user's own recording. Next: a TTS connector / local TTS the user already uses (voice cloning only with the voice owner's consent). No VO is fine for kinetic-type pieces.
- Pace: natural conversational ≈ 150–160 wpm, tempo 1.0, 0.25–0.4 s between sentences. Sped-up voices sound wrong; slow, drawn-out ones kill retention. Energy comes from delivery, not speed.
- Generate line by line, check every line (re-transcribe; redo lines with garbled words), then join. Keep TTS expressiveness moderate: extreme settings garble words.
- Transcribe the final VO with word timestamps; the storyboard anchors to it.

## 2. Levels (before loudness normalisation)
VO ≈ −6 dB · music ≈ −20 dB (gain ~0.15–0.2) · SFX −10 to −20 dB · ambience lower still. Duck music under the voice (sidechain) so it stays full between lines.

## 3. Rules
- **Sound only the main action.** Skip the small arrow when a big element moves.
- Every camera move / entrance → soft low whoosh. Layer whoosh + material (paper, cloth, plastic).
- Match the material, not the literal object.
- **Vary repeats**: never the same file twice in a row (rotate takes, or pitch / time-stretch slightly).
- J-cut: the next shot's sound starts ~0.25 s before the picture.
- A low ambience bed that fits the theme (room tone, projector hum, desk ambience), very quiet.
- **Impact / boom: 1–2 hero moments per video, max.** Everything else gets soft clicks and pops. Overused booms are the fastest way to annoy a viewer.
- Sync may drift a frame or two on stepped accents; that's fine.

## 4. Action → sound
| Action | Sound |
|---|---|
| element enters / push-in | low whoosh (+ paper) |
| whip pan | swish whoosh, starting ~0.25 s before the cut |
| zoom-cut | short reverse riser into a shutter / flash click |
| torn-paper wipe | slide whoosh + paper tear |
| drop onto desk | soft pop |
| sticker slap | click |
| stamp | soft mechanical click (+ tiny shake) |
| line draws on | marker / pencil scratch |
| highlighter | marker |
| UI click / typing | mouse click, keyboard (heavier click for buttons) |
| contrast callout | circuit-breaker / mechanical click |
| chart line fast | whoosh + tick |
| flash to white | camera shutter |
| number counts | soft ticks |
| hero word / big number | the one boom |

## 5. Build the mix
1. Scenes push cues while animating: `Desk.cue(t, "pop")` or `window.__sfx.push([t, "ui/pop_02.wav", .3])`.
2. Export the cue list: `node tools/snap.mjs scene.html snaps 0.1` writes `snaps/sfx.json`.
3. Mix:
   ```bash
   node tools/mix.mjs --sfx snaps/sfx.json --sfxdir assets/sfx --voice vo.wav --music bed.mp3 --music-gain 0.17 --dur 24 --out mix.wav
   ```
   48 kHz stereo, −14 LUFS integrated, true peak ≤ −1.5 dBTP, duplicate hits < 60 ms dropped, tails trimmed to 1.6 s.
4. Re-time the picture → rebuild the mix (it's one command). Never nudge audio by hand in an editor.

## 6. Music
- Documentary pull-forward feel for explainers; product films follow the brand. Licensed or royalty-free only for anything published; flag any commercial track as draft-only.
- Loud modern masters sit near −8 LUFS: duck them hard (0.15–0.2 gain).

## 7. Checklist
- [ ] VO natural pace, every line checked
- [ ] SFX only on main actions; no file twice in a row; boom ≤ 2
- [ ] Music ducked under VO; licence known
- [ ] Mix −14 LUFS, peak ≤ −1 dBTP (`ffmpeg -i mix.wav -af ebur128=peak=true -f null -`)
