---
name: motion-assets
description: "Inventory, source, generate and organise the assets a motion video needs (textures, cut-out objects, photos, maps, fonts, icons, music, SFX) with licences recorded. Library first; if the user has none, pull from stock/public-domain sources through MCP connectors or APIs, or generate with an image model. Use before building any Better Motion scene, when a scene needs a photo/map/texture/sound that doesn't exist yet, or when the user asks where to get assets."
---

# Motion assets

Better Motion ships **code only**: procedural textures (`tools/lib/textures.css`), procedural desk props, free Google Fonts by name. That is enough to render a good video. **A real asset library makes it clearly better.** Tell the user this once, then work with what exists.

## 1. Inventory first (2 minutes)
Look in the user's project for an assets folder (or ask where their library lives). Report what exists per category, and what the storyboard needs that's missing:

| Category | What helps most | Fallback if missing |
|---|---|---|
| Textures | paper scans, halftone dots, grunge, kraft, film grain, light leaks | `textures.css` procedural |
| Cut-out objects | top-down desk objects as PNG with alpha (mug, pens, scissors, tape, notebooks, keyboard…) | built-in SVG props |
| Photos / footage | subject photos, archival, b-roll | stock MCP / public-domain APIs / image generation |
| Maps | shaded relief, country vectors | Natural Earth (public domain) |
| Fonts | 1 fat display, 1 italic serif, 1 mono, 1 handwriting, 1 stamp | Google Fonts defaults in `desk.css` |
| Icons / logos | the user's own brand files | open icon sets (Lucide, Tabler, Phosphor) |
| SFX | labelled whooshes, clicks, pops, paper, risers, impacts — several takes each | free libraries (below) |
| Music | licensed beds | royalty-free / user-licensed |

## 2. Sourcing, best first
1. **The user's own library** (always first; respect their naming).
2. **Connectors (MCP) the session already has.** Check with the tool search before claiming something is unavailable. Useful kinds:
   - stock photo / video search (e.g. Unsplash, Pexels, Pixabay, Freepik-style catalogs) — download only what the storyboard needs;
   - image / video generation (for cut-out objects, collage pieces, textures, backgrounds; ask the model for a transparent PNG or a plain background you can key);
   - archives with an API (Wikimedia Commons, Openverse, Library of Congress, Smithsonian Open Access) — public-domain and CC material; licence varies **per file**.
3. **Not connected but available:** tell the user how to add a connector (Claude: Settings → Connectors for remote ones; `claude mcp add <name> -e API_KEY=… -- <command>` for local servers). Review community MCP servers' code before installing. Never type the user's API keys yourself; they set them.
4. **Public APIs directly from a script** when no MCP exists (Openverse and Library of Congress need no key).
5. **Maps:** Natural Earth raster shaded relief + vector countries, shadedrelief.com (both public domain). Hosted map styles (e.g. vector tile services) usually need a commercial plan for video use — never screen-record or scrape someone else's tiles.
6. **SFX / music:** freesound.org (check each licence: CC0 vs CC-BY), Pixabay audio, YouTube Audio Library, or the user's licensed packs. Commercial songs = drafts only, never in a published file without a licence.
7. **Textures:** texturelabs.org (free, commercial use OK), or generate.

## 3. Rules
- **Licence line for every file**: source URL, author, licence, date. Keep `assets/manifest.txt` (one line per file) — the review step checks it.
- Never use a real person's face, a brand's logo or a publication's design as if it were theirs unless it's the user's own or clearly editorial / licensed. Never fake a real organisation's documents.
- People photos: the user picks faces. Offer options; don't commit to a stock face for a key role.
- Photos ≤ 2000 px on the long side (bigger only for macro zooms); cut-outs as PNG/WebP with alpha.

## 4. Organise for AI use
- `assets/<category>/<role>/<descriptive_snake_case>_<nn>.<ext>` — e.g. `textures/halftone/halftone_dots_fine_01.jpg`, `sfx/whooshes/swish_soft_03.wav`, `props/mug_topdown_01.png`.
- Names say what the file *is* and how it's used (`__global_overlay`, `__normalized_1080x1920`), never `IMG_2034.jpg`.
- One `manifest.txt` per folder: `file | what it is | source | licence`.
- Dedupe (hash) and keep an `_rename_map.json` (old → new) when you rename a user's files.
- Textures for Overlay use get a normalised copy (grayscale, mean at 50 % gray) next to the original.
- SFX: several takes per sound type so repeats never play the same file twice in a row.

## 5. Map assets into the scene
- Desk style: `Desk.init({ props: [...png paths], sfx: { role: file } })`, override `--tex-*` CSS variables with `url(...)`, fonts via `@font-face` + the `--font-*` variables.
- Editorial: reference files relative to the scene; keep one global overlay texture.
