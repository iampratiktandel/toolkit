# YOUR CHANNEL NAME

A YouTube channel (`@yourhandle`). One line on the promise: what every video does.

**Before making or editing a film, load the `channel-film` skill.** It carries the production contract.

## Layout

```
films/<slug>/   cues.json, film.src.js, film.html, sources.md, production.md, audio, captions, cover
final/          the uploads
brand/          brand.html and the rendered assets
ops/            pipeline.csv, topics.csv, calendar.md, weekly-review.md, upload.html (generated)
tools/          the pipeline
audio/          the Kokoro model and Python environment only
```

## Non-negotiables

- Frames = duration x fps exactly. `tools/render.js` probes the file.
- **Look at real frames before claiming a film looks right.**
- Every claim is verified and recorded in `sources.md`.
- Vary the subject and the layout family; never a template.
- Files stay pure ASCII.
- Never clean up intermediates unless asked. Keep `final/`, `sources.md`, `production.md`, `cues.json` and `film.src.js` always.
