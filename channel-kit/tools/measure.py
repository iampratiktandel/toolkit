"""Turn a vo.py run into measured take lengths, so a long-form script.py can time cues exactly.

    audio/venv/Scripts/python.exe tools/vo.py films/<slug> > films/<slug>/vo.log
    python tools/measure.py films/<slug>
    python films/<slug>/script.py          (now uses the real take lengths)
    audio/venv/Scripts/python.exe tools/vo.py films/<slug>   (rebuild the narration on the new cues)

Reads  films/<slug>/vo.log          Writes films/<slug>/durations.json  (text prefix -> seconds)
"""
import json, os, re, sys

if len(sys.argv) < 2:
    raise SystemExit(__doc__)
film = os.path.abspath(sys.argv[1])
out = {}
for line in open(os.path.join(film, "vo.log"), encoding="utf8", errors="replace"):
    m = re.match(r"\s+[\d.]+ ->\s+[\d.]+\s+\(([\d.]+)s\)\s+gap\s+\S+\s+\S+\s+(.+?)\s*$", line)
    if m:
        out[m.group(2)] = float(m.group(1))
json.dump(out, open(os.path.join(film, "durations.json"), "w"), indent=1)
print(len(out), "durations ->", os.path.join(film, "durations.json"))
