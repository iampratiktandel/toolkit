# Channel Kit

Everything needed to plan and run a YouTube channel of animated Shorts and long-form videos, for free, on your own computer.

**Start with `PLAYBOOK.md`.** It covers the strategy (choosing and defining the channel, the 90-day plan, long-form), the production workflow, every tool, and the lessons behind each rule.

## Quick start

```bash
npm install
python -m venv audio/venv
audio/venv/Scripts/python -m pip install -r requirements.txt     # macOS/Linux: audio/venv/bin/python
# put kokoro-v1.0.onnx and voices-v1.0.bin in audio/ (kokoro-onnx "model-files-v1.0" release)

mkdir -p films/starter && cp templates/short/* films/starter/
node tools/build.js films/starter
node tools/stills.js films/starter 0 6 12 16 20 25.9
audio/venv/Scripts/python tools/vo.py films/starter
node tools/score.js films/starter
node tools/render.js films/starter
```

Needs Node.js 24, Google Chrome (set `CHROME_PATH` if it is not in the default Windows location) and Python 3.11 or later. Built and run on Node 24.11 and Python 3.14.

## What is in the kit

| Path | What |
|---|---|
| `PLAYBOOK.md` | The full strategy and workflow |
| `tools/` | build, stills, vo, score, render, patch, measure, thumb, brand, topics, upload, inline-fonts |
| `templates/short/` | A complete starter Short: script, drawing code, sources and production notes |
| `templates/longform/` | A long-form timing script, a chapter skeleton and a thumbnail page |
| `templates/ops/` | Dashboard CSVs, topic scoring sheet, calendar, weekly review, channel setup checklist |
| `tools/upload.js` | Builds `ops/upload.html`: a copy button for every YouTube Studio field, from your production notes |
| `brand/brand.html` | Avatar, banner and watermark generator (edit the name, colours and mark) |
| `fonts/` | Archivo and JetBrains Mono, ASCII subsets, SIL Open Font License |
| `skill/SKILL.md`, `CLAUDE.template.md` | Optional: use the kit with Claude Code |

## Licences

The fonts are under the SIL Open Font License 1.1 (`fonts/OFL-*.txt`). The Kokoro model and the npm packages carry their own licences; check them before commercial use.
