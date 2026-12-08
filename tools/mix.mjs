#!/usr/bin/env node
// Build ONE audio mix from a voiceover, an optional music bed and the scene's SFX cue list.
//   node mix.mjs --sfx sfx.json --sfxdir ./sfx [--voice vo.wav] [--music bed.mp3 --music-gain 0.17] [--dur 24] --out mix.wav
// sfx.json = window.__sfx from the scene ([[time_s, "relative/file.wav", gain], ...]); snap.mjs writes it.
// Result: 48 kHz stereo, loudness-normalised to -14 LUFS, true peak <= -1 dBFS (Instagram / Reels / Shorts target).
// Rules baked in: near-duplicate hits (<60 ms, same file) are dropped; each SFX is trimmed to 1.6 s with a fade so tails never pile up;
// the music bed is ducked under the voice (sidechain) so it stays full between lines.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf("--" + k); return i > -1 ? a[i + 1] : d; };
const SFX = opt("sfx"), DIR = opt("sfxdir", "."), VOICE = opt("voice"), MUSIC = opt("music"), OUT = opt("out", "mix.wav");
const MG = +opt("music-gain", 0.17); const DUR = opt("dur");
if (!SFX && !VOICE && !MUSIC) { console.log("usage: node mix.mjs --sfx sfx.json --sfxdir sfx/ [--voice vo.wav] [--music bed.mp3] [--dur s] --out mix.wav"); process.exit(1); }
let cues = SFX ? JSON.parse(fs.readFileSync(SFX, "utf8")).sort((x, y) => x[0] - y[0]) : [];
const clean = []; for (const c of cues) { const p = clean[clean.length - 1]; if (p && p[1] === c[1] && c[0] - p[0] < .06) continue; clean.push(c); }
const missing = clean.filter(([, f]) => !fs.existsSync(path.join(DIR, f))); if (missing.length) { console.log("missing sfx files:", [...new Set(missing.map(m => m[1]))].join(", ")); process.exit(1); }

const ins = [], fc = []; let n = 0; const labels = [];
if (VOICE) { ins.push("-i", VOICE); fc.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][vkey]`); n++; labels.push("[v]"); }
if (MUSIC) { ins.push("-stream_loop", "-1", "-i", MUSIC); fc.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${MG}[mraw]`);
  if (VOICE) fc.push(`[mraw][vkey]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[m]`); else fc.push(`[mraw]anull[m]`); n++; labels.push("[m]"); }
else if (VOICE) fc.push(`[vkey]anullsink`);
clean.forEach(([t, f, g]) => { ins.push("-i", path.join(DIR, f)); const d = Math.max(0, Math.round(t * 1000));
  fc.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:1.6,afade=t=out:st=1.2:d=0.4,volume=${(g ?? .5).toFixed(3)},adelay=${d}|${d}[s${n}]`); labels.push(`[s${n}]`); n++; });
const end = DUR ? `,apad,atrim=0:${DUR}` : "";
fc.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=${VOICE ? "first" : "longest"}${end},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.89:level=false[out]`);
execFileSync(process.env.FFMPEG || "ffmpeg", ["-y", "-loglevel", "error", ...ins, "-filter_complex", fc.join(";"), "-map", "[out]", "-ac", "2", "-ar", "48000", OUT], { stdio: "inherit" });
console.log(`${clean.length} sfx${VOICE ? " + voice" : ""}${MUSIC ? " + music" : ""} -> ${OUT}`);
