# Export specs

## Vertical master (Instagram Reels / TikTok / YouTube Shorts)
Platforms re-encode every upload. Quality is decided by (a) a clean master at the exact target size and (b) enough bitrate headroom that the platform's transcoder starts from detail, not artefacts.

- **Frames:** lossless PNG, never JPEG intermediates.
- **Size:** exactly 1080 × 1920, 9:16, square pixels. Not 4K: Reels are served at 1080; larger uploads only add a second downscale.
- **Frame rate:** 30 fps constant.
- **Codec:** H.264 High, level 4.2, yuv420p, progressive, BT.709 tagged (matrix, primaries, transfer), TV range. H.264 is ingested most reliably.
- **Bitrate:** two-pass VBR, target 14 Mbps, max 20 Mbps (under ~5 Mbps looks soft after re-encode; 8–16 is the sweet spot). 2 s closed GOP, `-tune film` keeps fine paper texture, `aq-mode=3` against banding in dark gradients.
- **Audio:** AAC-LC 48 kHz stereo 256 kbps, ≈ −14 LUFS integrated, true peak ≤ −1 dBFS.
- **Container:** MP4 with `+faststart`.
- **Content:** keep texture low-frequency and light (fine noise is what encoders smear first); text inside the safe zone (≈ 250 px top, ≈ 380 px bottom, 60 px sides; for UI-heavy cinemotion use top 220 / bottom 420 / right 120).
- **Upload:** from the phone app with "upload at highest quality" on, the file itself (not re-sent through a messenger), on Wi-Fi.

```bash
# what `render.mjs --preset final` runs (two pass)
ffmpeg -framerate 30 -i f_%05d.png -vf "scale=1080:1920:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset veryslow -tune film -profile:v high -level 4.2 -b:v 14M -maxrate 20M -bufsize 28M -g 60 -keyint_min 30 -sc_threshold 0 \
  -x264-params "aq-mode=3:colorprim=bt709:transfer=bt709:colormatrix=bt709" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -pass 1 -an -f mp4 /dev/null
# pass 2: same video args + -i mix.wav -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart out_final_instagram.mp4
```

## 16:9 master
1920×1080 (3840×2160 if asked), H.264 High, yuv420p, CRF 16, preset slow, 30 or 60 fps, AAC 320 kbps, `+faststart` → `--preset landscape`.

## Clips
Cut by range and **re-encode** (don't stream-copy) so every clip is exactly its length and starts on a keyframe:
```bash
ffmpeg -ss 12.0 -i master.mp4 -t 6.0 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart clip_03_pricing.mp4
```

## Contact sheet from a video
```bash
ffmpeg -i out.mp4 -vf "fps=2,scale=270:-1,tile=8x6:padding=4" -frames:v 1 sheet.jpg
```
