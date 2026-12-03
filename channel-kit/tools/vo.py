"""Narration for one film, from its cue file.

    audio/venv/Scripts/python.exe tools/vo.py films/<slug>
    audio/venv/Scripts/python.exe tools/vo.py films/<slug> --voice bm_george
    audio/venv/Scripts/python.exe tools/vo.py --audition "Line to test" out-dir

Reads  films/<slug>/cues.json   (duration, voice, speed, lines[{t, text, caption?}])
       `text` is what Kokoro speaks (numbers spelled out); optional `caption`
       is what the SRT shows (numerals).
Writes films/<slug>/vo.wav       (mono, exactly `duration` seconds)
       films/<slug>/captions.srt (one caption per line, timed to the take)

Every line is synthesised separately and dropped at its cue so the voice
lands on the picture's beats. The build FAILS if any line overruns the next
cue or the end of the film: without it, early films shipped with lines
colliding and closing lines chopped mid-word.

Kokoro-82M runs locally and offline. A voice may be a single Kokoro voice
("af_heart") or a blend ("af_heart:0.7,bf_emma:0.3"), which gives the
channel a voice nobody else is using without leaving the free local model.
"""
import json, os, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.environ.get("KOKORO_DIR") or os.path.join(ROOT, "audio")
MIN_GAP = 0.12

kok = Kokoro(os.path.join(AUDIO, "kokoro-v1.0.onnx"), os.path.join(AUDIO, "voices-v1.0.bin"))


def style(voice):
    """A voice name, or a weighted blend "a:0.7,b:0.3" of style vectors."""
    if ":" not in voice:
        return voice
    parts = [p.split(":") for p in voice.split(",")]
    total = sum(float(w) for _, w in parts)
    return sum(kok.get_voice_style(n.strip()) * (float(w) / total) for n, w in parts)


LANG = "en-us"   # set from cues.json "lang" (Kokoro also has en-gb, es, fr-fr, hi, it, ja, pt-br, zh)


def synth(text, voice, speed):
    samples, sr = kok.create(text, voice=style(voice), speed=speed, lang=LANG)
    return np.asarray(samples, dtype=np.float64), sr


def write_wav(path, y, sr):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())


def srt_time(x):
    ms = int(round(x * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def audition(text, out_dir):
    voices = ["af_heart", "af_bella", "af_nicole", "bf_emma", "am_michael", "bm_george",
              "af_heart:0.6,bf_emma:0.4", "af_heart:0.7,af_nicole:0.3"]
    os.makedirs(out_dir, exist_ok=True)
    for v in voices:
        y, sr = synth(text, v, 1.0)
        name = v.replace(":", "").replace(",", "+").replace(".", "")
        write_wav(os.path.join(out_dir, f"voice-{name}.wav"), y / (np.max(np.abs(y)) or 1) * 0.85, sr)
        print(f"  {v:32s} {len(y) / sr:5.2f}s")
    print(f"wrote {len(voices)} auditions to {out_dir}")


def main():
    args = sys.argv[1:]
    if args and args[0] == "--audition":
        return audition(args[1], args[2])
    if not args:
        raise SystemExit(__doc__)
    film = os.path.abspath(args[0])
    cues = json.load(open(os.path.join(film, "cues.json")))
    global LANG
    LANG = cues.get("lang", LANG)
    voice = args[args.index("--voice") + 1] if "--voice" in args else cues["voice"]
    speed, dur, lines = cues.get("speed", 1.0), float(cues["duration"]), cues["lines"]

    clips, sr = [], None
    for ln in lines:
        y, s = synth(ln["text"], voice, speed)
        sr = s if sr is None else sr
        assert s == sr
        clips.append((float(ln["t"]), y, ln["text"]))

    n = int(round(dur * sr))
    bed = np.zeros(n)
    print(f"=== {os.path.basename(film)}  ({voice}, speed {speed}, {dur:.2f}s)")
    bad, srt = [], []
    for i, (t0, clip, text) in enumerate(clips):
        end = t0 + len(clip) / sr
        nxt = clips[i + 1][0] if i + 1 < len(clips) else dur
        gap = nxt - end
        flag = "ok" if gap >= MIN_GAP else ("OVERRUN" if gap < 0 else "TIGHT")
        if gap < 0:
            bad.append((i, text, round(gap, 2)))
        print(f"  {t0:6.2f} -> {end:6.2f}  ({len(clip) / sr:4.2f}s)  gap {gap:+5.2f}  {flag:7s} {text[:56]}")
        f = int(0.008 * sr)
        if len(clip) > 2 * f:
            clip[:f] *= np.linspace(0, 1, f)
            clip[-f:] *= np.linspace(1, 0, f)
        a = int(t0 * sr); b = min(a + len(clip), n)
        if b > a:
            bed[a:b] += clip[:b - a]
        # captions may differ from the spoken text: numerals read better than words
        srt.append(f"{i + 1}\n{srt_time(t0)} --> {srt_time(min(end, dur))}\n{lines[i].get('caption', text)}\n")

    # DC-blocking high-pass, then a fixed peak; loudness is set at the mux
    y, px, py, a = np.empty_like(bed), 0.0, 0.0, 0.9965
    for i, x in enumerate(bed):
        py = a * (py + x - px); px = x; y[i] = py
    y = y / (float(np.max(np.abs(y))) or 1.0) * 0.85

    if bad:
        for i, text, g in bad:
            print(f"  OVERRUN line {i}: {g}s  {text}")
        raise SystemExit("lines overrun their next cue; shorten them or move the cue")
    write_wav(os.path.join(film, "vo.wav"), y, sr)
    with open(os.path.join(film, "captions.srt"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(srt))
    if abs(len(y) / sr - dur) > 0.001:
        raise SystemExit(f"track is {len(y) / sr}s, expected {dur}")
    print(f"  wrote vo.wav ({len(y) / sr:.3f}s, {sr} Hz) and captions.srt")
    print("VO OK")


if __name__ == "__main__":
    main()
