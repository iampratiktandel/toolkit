---
name: channel-film
description: Produce a film for this channel (a vertical Short or a 16:9 long-form video) from research through animated HTML, frame-perfect MP4 export, local narration, procedural score, captions and upload copy. Use whenever a new film is requested, or when editing an existing one.
---

# Making a film for this channel

Every film is a deterministic HTML canvas animation, rendered frame by frame to MP4. The rules below were learned by shipping something broken first. Treat them as the contract. The full method is in `PLAYBOOK.md`.

## The channel (fill this in)

- **Name / handle / tagline:** ...
- **Promise:** ... (what every video does, in one line)
- **Pillars:** ...
- **Series:** ...
- **Voice:** calm, plain, short sentences. No hype words. "About" for every estimate. At most one "you" moment per film. One narration voice for every format: `<kokoro voice or blend>`.
- **Will not make:** ...
- **Brand frame (fixed):** watermark, one signal colour reserved for the key number, the display and mono typefaces. **Everything else changes per film:** palette, scene, motion, layout family (never the same family twice in a row).

## 1. Verify before building

- Search every number that will appear on screen or in the voice; prefer primary sources. Compute what can be computed and record the working.
- Find the popular wrong version and the honest caveat. Both go in the pinned comment.
- Record everything in `films/<slug>/sources.md` before writing the script. An inventory figure is a lead, not a licence.

## 2. Architecture

- `films/<slug>/cues.json` holds the timing and script; `film.src.js` defines `renderAt(t)` and optionally `setup()`; `node tools/build.js films/<slug>` makes `film.html` with the playback contract and fonts.
- Every pixel is a pure function of t. Seed randomness once in `setup()`. Nothing random or stateful in `renderAt`.
- Files stay pure ASCII (the fonts are ASCII subsets).
- Long-form: `script.py` writes `cues.json` and `chapters.js`; tie every visual to those times.

## 3. Design

- Frame 0 fully composed, showing the question and never the answer; Shorts loop back to frame 0; something always moves.
- Shorts safe area: readable content above y = 1500 and out of x > 918 below y = 900. Long-form: out of the bottom 12% and the top-right corner.
- Type floor: Shorts 40 px readable, 120 px main number; long-form 36 px and 110 px.
- Two texts never share a spot at the same time, including mid-crossfade.
- Story: Hook, Anchor, Climb, Feel (silent), Turn. The hook opens a question; the answer is first spoken at about 40 to 75% of the runtime. A ladder opens on the question it answers.

## 4. Narration and score

```
audio/venv/Scripts/python tools/vo.py films/<slug>
node tools/score.js films/<slug>
```

- Spell numbers out in `text`, numerals in `caption`. About 70 words for 30 s. Never speed up the voice to fit; move the cue or cut words.
- Never speak powers of ten; speak years in full; respell awkward names in `text` only.
- Any timing change means rerunning `vo.py`. The render refuses stale narration.
- Music: the generated bed, or a licensed track named in `cues.json` (`"music"`), recorded in `sources.md`. Never partner or commercial music.

## 5. Render and verify

```
node tools/stills.js films/<slug> 0 3 8 13 19 25     # look while building
node tools/render.js films/<slug>                   # capture, encode, mix, check
node tools/render.js films/<slug> --mux-only        # after an audio-only change
node tools/patch.js films/<slug> a-b[,c-d]          # a local visual fix, no timing change
```

Then **look**: `contact.jpg` and frame 0 at full size, plus stills from every chapter for long-form. Never call a film done without having looked at real frames.

## 6. Deliverables

- Shorts: `cover.jpg` (frame 0, under 2 MB). Long-form: `thumb.jpg` from `thumb.html`.
- `production.md`: pillar and series, why the topic, three hooks and the pick (and when the answer is first spoken), script, shot list, title (under about 60 characters, true), description (the fact, sources in plain words, 3 hashtags; long-form adds chapter timestamps), pinned comment (caveat, wrong version, one question), and the upload checklist with the **exact** publish date and time from `ops/calendar.md`.
- Run `node tools/upload.js` to rebuild `ops/upload.html`, the page with a copy button for each Studio field. It is generated from every `production.md`, so fix the copy there and run it again. Never edit the page by hand.
- Update the film's row in `ops/pipeline.csv` (or `ops/longform-pipeline.csv`).
