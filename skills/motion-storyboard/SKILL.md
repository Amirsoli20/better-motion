---
name: motion-storyboard
description: "Turn an approved script into a shot-by-shot storyboard for a motion video: one spec block per shot (type, duration, VO line, main technique, camera, cut in/out, callout, sfx), timed to the exact voiceover words, with Instagram pacing rules and a motion catalog to pull from. Use after the script and before writing any scene code, or when a video feels slow, repetitive or like slides with fades."
---

# Motion Storyboard

The storyboard is the contract between the script and the code. Write it as text, get it approved (or at least sanity-checked by stills), then build.

## 1. Time the words first

1. Get the voiceover (user recording, TTS, or a scratch TTS for timing).
2. Transcribe with word timestamps: `faster-whisper` (`uv run --python 3.12 --with faster-whisper python transcribe.py vo.wav` — feed it a 16 kHz mono numpy array if file input clashes with `av`), or whisper.cpp, or any STT connector that returns word times.
3. Save `words.json` = `[{w, start, end}]`. Every shot boundary, callout and stamp is anchored to a word's `start` ("callout lands on **3 seconds**" = `t = words[i].start`).
4. Tighten pauses before animating: cut dead air between lines to 0.25–0.4 s. Re-transcribe after any VO edit.

No voiceover? Set a beat grid instead (new beat every 0.8–1.0 s) and let kinetic type carry the script.

## 2. Pacing (short-form defaults)

- A new **visual beat** every 0.7–1.2 s (word, element, callout, camera move). A real **shot change** every 1.5–3 s; never more than 7 s.
- Never more than ~1 s with nothing moving. Every shot has at least 2 layers of motion (camera + element, or element + texture).
- **First 1.5 s = hook:** biggest motion, boldest type, a question or a number. No logo intro.
- Rhythm: 3 fast shots (1.5–2.5 s) → 1 breathing shot (4–6 s) → repeat; speed up toward the end of each section.
- Long shots get **bright / object** backgrounds (room to read); short punchy shots get **dark / close** backgrounds. The alternation is part of the rhythm.
- Aim for 8–12 different motion types per 60 s (catalog: `references/motion-catalog.md`). Same move three times in a row = boring.
- Too fast is also wrong: a beat with no idea ("seconds 4–6 were meaningless") feels cheap. Fewer, clearer beats beat many empty ones: ≈ 5 shots in 10 s, one idea each.

## 3. Spec block (one per shot, keep to this format)

```
S#: type (short|long) | t_in–t_out | VO line (anchor word in **bold**)
main: ONE technique (from the style skill / motion catalog)
camera: move + ease (e.g. drift in 1.08→1.0 sine.inOut; push 1→1.15 expo.out)
cut_in / cut_out: hard | cut-the-curve | whip | zoom-cut | torn wipe | J-cut
callout: none | type + target + word it lands on
sfx: main action only (whoosh on move, pop on drop, click on stamp…)
check: settled time for the text-fit check
```

Rules:
- **One main technique per shot** + the universal layer. Never stack every effect.
- **One focal point per moment.** A crowded frame gets a callout (contrast, circle, highlighter) timed to the word.
- **Cut the curve:** the outgoing move eases hard and the cut lands at its peak velocity; the next shot enters with the same direction and speed. Default between shots.
- Sound may lead the picture (J-cut): the next shot's whoosh starts ~0.25 s before the cut.
- Transitions are motion design, not cut-aways: whip pan with motion blur, match-cut zoom through a detail, torn-paper wipe, object across the lens, page turn, spotlight sweep, UI window open/close.

## 4. Review before code

Send the storyboard as a compact table (shot, time, line, technique, transition). For new styles or important videos, build the first 2–3 shots and send a contact sheet (`tools/snap.mjs … --sheet`) before building the rest.

## 5. Checklist

- [ ] Every shot anchored to a VO word; no shot > 7 s
- [ ] Hook shot is the strongest beat
- [ ] Beat every ~1 s; shot change every 1.5–3 s
- [ ] ≥ 8 motion types per minute; no three identical framings in a row
- [ ] Long = bright, short = dark (or the style's equivalent)
- [ ] Each shot: one technique, one focal point, one sfx on the main action
- [ ] Every text-holding shot has a `check` time
