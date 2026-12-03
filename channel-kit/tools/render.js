#!/usr/bin/env node
/**
 * Render one film end to end: frames -> master -> mixed upload -> checks.
 *
 *   node tools/render.js films/<slug>            capture, encode, mux, verify
 *   node tools/render.js films/<slug> --mux-only re-mix audio onto the master
 *
 * Reads  films/<slug>/film.html, cues.json, vo.wav, score.wav
 * Writes films/<slug>/master.mp4   silent master
 *        final/<slug>.mp4          THE UPLOAD
 *        films/<slug>/contact.jpg  12 frames decoded from the upload
 *        films/<slug>/frames/      12 full-size sample frames, for looking at
 *
 * Capture guards (each exists because something shipped broken without it):
 *   1. two captures a beat apart must be identical: the clock is stopped
 *   2. a different frame must differ: captures are not stale
 *   3. every frame distinct (hashed in memory): the film never freezes
 *   4. no page errors
 * Frames are streamed to ffmpeg rather than written as 900 PNGs (13 GB of
 * leftovers in build/ is how the old pipeline ended up).
 */
const puppeteer = require("puppeteer-core");
const { spawn, spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const FFMPEG = require("ffmpeg-static");
const FFPROBE = require("ffprobe-static").path;
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const FILM = path.resolve(process.argv[2] || "");
const MUX_ONLY = process.argv.includes("--mux-only");
if (!process.argv[2] || !fs.existsSync(path.join(FILM, "cues.json"))) {
  console.error("usage: node tools/render.js films/<slug> [--mux-only]");
  process.exit(2);
}
const cues = JSON.parse(fs.readFileSync(path.join(FILM, "cues.json"), "utf8"));
const SLUG = cues.slug, GLOBAL = cues.global, FPS = cues.fps || 30;
const DUR = Number(cues.duration), TOTAL = Math.round(DUR * FPS);
// frame size: vertical Shorts by default; long-form sets "width": 1920, "height": 1080 in cues.json
const VW = Number(cues.width || 1080), VH = Number(cues.height || 1920);
const MASTER = path.join(FILM, "master.mp4");
const FINAL = cues.output ? path.join(ROOT, cues.output) : path.join(ROOT, "final", SLUG + ".mp4");

const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = buf => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 12);
const run = (bin, args) => {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${path.basename(bin)} failed:\n${(r.stderr || "").slice(-2000)}`);
  return r;
};

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--allow-file-access-from-files", "--hide-scrollbars", "--force-device-scale-factor=1"]
  });
  const page = await browser.newPage();
  await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });

  const url = "file:///" + path.join(FILM, "film.html").replace(/\\/g, "/") + "?t=0";
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(`window.${GLOBAL} && window.${GLOBAL}.ready()`, { timeout: 120000 });
  await page.addStyleTag({ content: "#ui,#panel,#loader{display:none !important}" });
  const meta = await page.evaluate(g => { window[g].pause(); return { d: window[g].DURATION, n: window[g].TOTAL_FRAMES }; }, GLOBAL);
  if (meta.n !== TOTAL || Math.abs(meta.d - DUR) > 1e-9) {
    throw new Error(`film declares ${meta.d}s / ${meta.n} frames, cues.json says ${DUR}s / ${TOTAL}`);
  }
  const el = await page.$("#c");
  const box = await el.boundingBox();
  if (Math.round(box.width) !== VW || Math.round(box.height) !== VH) throw new Error(`canvas is ${box.width}x${box.height}`);

  // GUARD 1 and 2
  const mid = Math.floor(TOTAL / 3), late = Math.floor(TOTAL * 0.75);
  await page.evaluate((g, n) => window[g].renderFrame(n), GLOBAL, mid);
  const a1 = await el.screenshot(); await sleep(900); const a2 = await el.screenshot();
  if (hash(a1) !== hash(a2)) throw new Error("page still animating between captures");
  if (await page.evaluate(g => window[g].isPlaying(), GLOBAL)) throw new Error("playback resumed after pause()");
  await page.evaluate((g, n) => window[g].renderFrame(n), GLOBAL, late);
  if (hash(await el.screenshot()) === hash(a1)) throw new Error("captures are stale");
  console.log(`canvas ${VW}x${VH}, ${TOTAL} frames at ${FPS} fps, clock confirmed stopped`);

  const ff = spawn(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.2",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-movflags", "+faststart", "-an", "-r", String(FPS), MASTER], { stdio: ["pipe", "inherit", "inherit"] });
  const ffDone = new Promise((res, rej) => ff.on("close", c => c === 0 ? res() : rej(new Error("ffmpeg encode failed"))));

  const sampleDir = path.join(FILM, "frames");
  fs.mkdirSync(sampleDir, { recursive: true });
  for (const f of fs.readdirSync(sampleDir)) fs.unlinkSync(path.join(sampleDir, f));
  const samples = new Set(Array.from({ length: 12 }, (_, k) => Math.round(k * (TOTAL - 1) / 11)));
  const seen = new Set(); let dupes = 0; const t0 = Date.now();
  for (let i = 0; i < TOTAL; i++) {
    await page.evaluate((g, n) => window[g].renderFrame(n), GLOBAL, i);
    const png = await el.screenshot();
    const h = hash(png);
    if (seen.has(h)) dupes++; else seen.add(h);
    if (samples.has(i)) fs.writeFileSync(path.join(sampleDir, `f${String(i).padStart(4, "0")}.png`), png);
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once("drain", r));
    if (i % 150 === 0 || i === TOTAL - 1) {
      const s = (Date.now() - t0) / 1000;
      console.log(`${i + 1}/${TOTAL}  ${s.toFixed(0)}s  ${((i + 1) / s).toFixed(1)} fps`);
    }
  }
  ff.stdin.end();
  if (await page.evaluate(g => window[g].isPlaying(), GLOBAL)) throw new Error("playback resumed during capture");
  await browser.close();
  await ffDone;
  console.log(`distinct frames ${seen.size}/${TOTAL}  duplicates ${dupes}  page errors ${errors.length ? errors.join(" | ") : "none"}`);
  if (errors.length) throw new Error("page reported errors during capture");
  if (dupes > 0) throw new Error(`${dupes} duplicate frames: the film freezes somewhere`);
}

function mux() {
  const vo = path.join(FILM, "vo.wav");
  // Music: the generated score.wav, or a track named in cues.json ("music": "music.mp3"),
  // e.g. one downloaded from the YouTube Audio Library. A track is looped if short,
  // trimmed to the film, and faded out over the last 1.5 s.
  const external = cues.music ? path.join(FILM, cues.music) : null;
  const score = external || path.join(FILM, "score.wav");
  const musicIn = external ? ["-stream_loop", "-1", "-i", score] : ["-i", score];
  const musicGain = cues.musicGain || (external ? 0.12 : 0.15);   // about 10 dB under the voice
  for (const f of [vo, score]) if (!fs.existsSync(f)) throw new Error(`missing ${path.relative(ROOT, f)}`);
  // vo.py writes vo.wav exactly `duration` long. A different length means the narration was built
  // from older cues (timing changed but vo.wav was not rebuilt, so the voice drifts ahead of the
  // picture). Rebuild it with tools/vo.py.
  const voDur = Number(run(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo]).stdout);
  if (Math.abs(voDur - DUR) > 0.05) throw new Error(`vo.wav is ${voDur.toFixed(2)} s but cues.json says ${DUR} s: narration is stale, rerun tools/vo.py`);
  fs.mkdirSync(path.dirname(FINAL), { recursive: true });
  // Voice up front, score ducked under it by a sidechain, then loudness to -14 LUFS.
  // Two-pass loudnorm: single-pass undershoots by a decibel or so on short, dynamic mixes.
  const mix =
    "[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,asplit=2[v1][v2];" +
    `[2:a]aresample=48000,atrim=0:${DUR},asetpts=N/SR/TB,volume=${musicGain}` + (external ? `,afade=t=out:st=${DUR - 1.5}:d=1.5` : "") + "[s];" +
    "[s][v2]sidechaincompress=threshold=0.02:ratio=5:attack=20:release=320:makeup=1[sd];" +
    "[v1][sd]amix=inputs=2:normalize=0:duration=first," +
    // A gentle peak limiter before loudnorm: without it, voice peaks stop the linear gain from
    // reaching -14 LUFS (loudnorm falls back and lands near -15), or the AAC encode overshoots -1 dBTP.
    "alimiter=limit=0.5:attack=5:release=60:level=disabled";
  // cues.truePeak lowers the loudnorm ceiling for a film whose AAC encode overshoots (default -1.5).
  const target = `I=-14:TP=${cues.truePeak || -1.5}:LRA=11`;
  const m1 = run(FFMPEG, ["-hide_banner", "-i", MASTER, "-i", vo, ...musicIn, "-filter_complex",
    `${mix},loudnorm=${target}:print_format=json[a]`, "-map", "[a]", "-f", "null", "-"]).stderr;
  const j = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
  const graph = `${mix},loudnorm=${target}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:` +
    `measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000[a]`;
  run(FFMPEG, ["-y", "-loglevel", "error", "-i", MASTER, "-i", vo, ...musicIn, "-filter_complex", graph,
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
    "-t", String(DUR), "-movflags", "+faststart", FINAL]);
}

function verify() {
  const p = JSON.parse(run(FFPROBE, ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", FINAL]).stdout);
  const v = p.streams.find(s => s.codec_type === "video"), a = p.streams.find(s => s.codec_type === "audio");
  const problems = [];
  if (!v || v.width !== VW || v.height !== VH) problems.push(`video is not ${VW}x${VH}`);
  if (v.codec_name !== "h264" || v.profile !== "High") problems.push(`video is ${v.codec_name} ${v.profile}`);
  if (v.r_frame_rate !== `${FPS}/1`) problems.push(`frame rate ${v.r_frame_rate}`);
  if (Number(v.nb_read_frames) !== TOTAL) problems.push(`${v.nb_read_frames} frames, expected ${TOTAL}`);
  if (Math.abs(Number(v.duration) - DUR) > 0.0005) problems.push(`video duration ${v.duration}`);
  if (!a || a.sample_rate !== "48000" || a.channels !== 2) problems.push("audio is not 48 kHz stereo");

  const ln = run(FFMPEG, ["-hide_banner", "-i", FINAL, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr;
  const lj = JSON.parse(ln.slice(ln.lastIndexOf("{"), ln.lastIndexOf("}") + 1));
  const lufs = Number(lj.input_i), tp = Number(lj.input_tp);
  if (Math.abs(lufs + 14) > 1.0) problems.push(`loudness ${lufs} LUFS`);
  if (tp > -1.0) problems.push(`true peak ${tp} dBTP`);

  const sd = run(FFMPEG, ["-hide_banner", "-i", FINAL, "-af", "silencedetect=n=-45dB:d=0.4", "-f", "null", "-"]).stderr;
  const gaps = (sd.match(/silence_duration: [\d.]+/g) || []).length;
  if (gaps) problems.push(`${gaps} silent gap(s) longer than 0.4 s`);

  run(FFMPEG, ["-y", "-loglevel", "error", "-i", FINAL, "-vf",
    `select='not(mod(n\\,${Math.floor(TOTAL / 12)}))',scale=${Math.round(VW / 4)}:${Math.round(VH / 4)},tile=6x2`, "-frames:v", "1", path.join(FILM, "contact.jpg")]);

  console.log(`\n${path.relative(ROOT, FINAL).split(path.sep).join("/")}  ${v.width}x${v.height} ${v.codec_name} ${v.profile} L${v.level / 10}  ${v.r_frame_rate} fps  ` +
    `${v.nb_read_frames} frames  ${Number(v.duration).toFixed(6)} s  |  audio ${a.codec_name} ${a.sample_rate} Hz ${a.channels}ch  ` +
    `${lufs.toFixed(1)} LUFS  TP ${tp.toFixed(1)} dBTP  silent gaps ${gaps}  |  ${(fs.statSync(FINAL).size / 1048576).toFixed(1)} MB`);
  console.log(`contact sheet: ${path.relative(ROOT, path.join(FILM, "contact.jpg")).split(path.sep).join("/")}   sample frames: ${path.relative(ROOT, path.join(FILM, "frames")).split(path.sep).join("/")}/`);
  if (problems.length) throw new Error("VERIFY FAILED: " + problems.join("; "));
  console.log("RENDER OK  (now LOOK at the frames before calling it done)");
}

(async () => {
  if (!MUX_ONLY) await capture();
  mux();
  verify();
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
