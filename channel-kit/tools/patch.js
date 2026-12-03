#!/usr/bin/env node
/**
 * Re-capture only some time ranges of a rendered film and splice them into its master.
 *
 *   node tools/patch.js <folder> <from_s>-<to_s>[,<from_s>-<to_s>...]
 *   e.g. node tools/patch.js longform/one-second 41.8-42.9,49.8-56.0
 *
 * Use it for a local visual fix (an overlap, a typo, one scene) when the timing
 * has not changed. If narration cues, durations or chapter lengths changed,
 * every later frame moves: run render.js in full instead.
 *
 * Steps: capture the ranges from the current film.html (same capture guards:
 * clock stopped, no page errors, no duplicates within a range), overlay them on
 * the existing master.mp4 by frame number, re-encode once with the render.js
 * settings, then run `render.js --mux-only`, which remixes the audio and runs
 * every check on the whole file. Then LOOK at the patched ranges.
 */
const puppeteer = require("puppeteer-core");
const { spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const FFMPEG = require("ffmpeg-static");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const FILM = path.resolve(process.argv[2] || "");
const spec = process.argv[3] || "";
if (!process.argv[2] || !fs.existsSync(path.join(FILM, "cues.json")) || !/^[\d.]+-[\d.]+(,[\d.]+-[\d.]+)*$/.test(spec)) {
  console.error("usage: node tools/patch.js <folder> <from_s>-<to_s>[,<from_s>-<to_s>...]");
  process.exit(2);
}
const cues = JSON.parse(fs.readFileSync(path.join(FILM, "cues.json"), "utf8"));
const GLOBAL = cues.global, FPS = cues.fps || 30, TOTAL = Math.round(Number(cues.duration) * FPS);
const VW = Number(cues.width || 1080), VH = Number(cues.height || 1920);
const MASTER = path.join(FILM, "master.mp4");
if (!fs.existsSync(MASTER)) { console.error("no master.mp4: run render.js in full first"); process.exit(2); }

/* frame ranges, merged */
let ranges = spec.split(",").map(r => r.split("-").map(Number))
  .map(([a, b]) => [Math.max(0, Math.floor(a * FPS)), Math.min(TOTAL - 1, Math.ceil(b * FPS))])
  .sort((p, q) => p[0] - q[0]);
const merged = [];
for (const r of ranges) { const l = merged[merged.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else merged.push(r.slice()); }
ranges = merged;
const count = ranges.reduce((s, r) => s + r[1] - r[0] + 1, 0);
console.log(`patching ${ranges.length} range(s), ${count} frames: ` + ranges.map(r => `${(r[0]/FPS).toFixed(2)}-${(r[1]/FPS).toFixed(2)}s`).join(", "));

const run = (bin, args) => {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${path.basename(bin)} failed:\n${(r.stderr || "").slice(-2000)}`);
  return r;
};
const hash = buf => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 12);

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "patch-"));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new",
    args: ["--allow-file-access-from-files", "--hide-scrollbars", "--force-device-scale-factor=1"] });
  const page = await browser.newPage();
  await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("file:///" + path.join(FILM, "film.html").replace(/\\/g, "/") + "?t=0", { waitUntil: "load" });
  await page.waitForFunction(`window.${GLOBAL} && window.${GLOBAL}.ready()`, { timeout: 120000 });
  await page.addStyleTag({ content: "#ui,#panel,#loader{display:none !important}" });
  const n = await page.evaluate(g => { window[g].pause(); return window[g].TOTAL_FRAMES; }, GLOBAL);
  if (n !== TOTAL) throw new Error(`film declares ${n} frames, cues.json says ${TOTAL}: timing changed, run render.js in full`);
  const el = await page.$("#c");
  await page.evaluate((g, k) => window[g].renderFrame(k), GLOBAL, ranges[0][0]);
  const a1 = await el.screenshot(); await new Promise(r => setTimeout(r, 900));
  if (hash(a1) !== hash(await el.screenshot())) throw new Error("page still animating between captures");

  const t0 = Date.now(); let done = 0;
  for (let ri = 0; ri < ranges.length; ri++) {
    const dir = path.join(tmp, "r" + ri); fs.mkdirSync(dir);
    const seen = new Set();
    for (let i = ranges[ri][0]; i <= ranges[ri][1]; i++) {
      await page.evaluate((g, k) => window[g].renderFrame(k), GLOBAL, i);
      const png = await el.screenshot(), h = hash(png);
      if (seen.has(h)) throw new Error(`duplicate frame at ${i}`); seen.add(h);
      fs.writeFileSync(path.join(dir, `f${String(i - ranges[ri][0]).padStart(6, "0")}.png`), png);
      if (++done % 150 === 0) console.log(`${done}/${count}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  await browser.close();
  if (errors.length) throw new Error("page errors: " + errors.join(" | "));

  /* overlay each range on the master at its own frame numbers, then encode once */
  const args = ["-y", "-loglevel", "error", "-i", MASTER];
  // Each patch stream is shifted to its start time; outside its own range it has no frames, so the
  // overlay passes the master through. (Do not use `enable` on overlay's `n`: it does not count
  // master frames, and only the first frame of each range lands.)
  ranges.forEach((r, ri) => args.push("-framerate", String(FPS), "-i", path.join(tmp, "r" + ri, "f%06d.png")));
  let chain = "[0:v]setpts=PTS-STARTPTS[b0];";
  ranges.forEach((r, ri) => {
    chain += `[${ri + 1}:v]setpts=PTS-STARTPTS+${(r[0] / FPS).toFixed(6)}/TB[p${ri}];[b${ri}][p${ri}]overlay=eof_action=pass:repeatlast=0[b${ri + 1}];`;
  });
  chain += `[b${ranges.length}]format=yuv420p[v]`;
  const out = path.join(tmp, "master.mp4");
  args.push("-filter_complex", chain, "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p",
    "-profile:v", "high", "-level", "4.2", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-movflags", "+faststart", "-an", "-r", String(FPS), "-frames:v", String(TOTAL), out);
  run(FFMPEG, args);
  fs.copyFileSync(out, MASTER);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`master rebuilt with ${count} patched frames`);

  const r = spawnSync(process.execPath, [path.join(__dirname, "render.js"), FILM, "--mux-only"], { stdio: "inherit" });
  process.exit(r.status);
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
