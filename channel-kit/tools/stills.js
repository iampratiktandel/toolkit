#!/usr/bin/env node
/**
 * Render chosen moments of a film to a contact sheet, without exporting.
 * This is the "look at it" step while a film is being built.
 *
 *   node tools/stills.js films/<slug> 0 3.5 9 15 20 26 [--out sheet.jpg] [--full]
 *
 * Default output: films/<slug>/stills.jpg (a row of 270x480 thumbnails).
 * --full also writes each moment at 1080x1920 as films/<slug>/still-<t>.png.
 */
const puppeteer = require("puppeteer-core");
const { spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

const FFMPEG = require("ffmpeg-static");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const args = process.argv.slice(2);
const FILM = path.resolve(args[0] || "");
if (!args[0] || !fs.existsSync(path.join(FILM, "cues.json"))) {
  console.error("usage: node tools/stills.js films/<slug> <t> [<t> ...] [--out file.jpg] [--full]");
  process.exit(2);
}
const outIdx = args.indexOf("--out");
const OUT = outIdx > 0 ? path.resolve(args[outIdx + 1]) : path.join(FILM, "stills.jpg");
const FULL = args.includes("--full");
const times = args.slice(1).filter((a, i, arr) => !a.startsWith("--") && arr[i - 1] !== "--out").map(Number);
const { global: GLOBAL, fps = 30, width: VW = 1080, height: VH = 1920 } = JSON.parse(fs.readFileSync(path.join(FILM, "cues.json"), "utf8"));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new",
    args: ["--allow-file-access-from-files", "--hide-scrollbars", "--force-device-scale-factor=1"] });
  const page = await browser.newPage();
  await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("file:///" + path.join(FILM, "film.html").replace(/\\/g, "/") + "?t=0", { waitUntil: "load" });
  await page.waitForFunction(`window.${GLOBAL} && window.${GLOBAL}.ready()`, { timeout: 60000 });
  await page.addStyleTag({ content: "#ui,#panel,#loader{display:none !important}" });
  const el = await page.$("#c");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "stills-"));
  for (const [i, t] of times.entries()) {
    await page.evaluate((g, n) => window[g].renderFrame(n), GLOBAL, Math.round(t * fps));
    const file = path.join(tmp, `s${String(i).padStart(2, "0")}.png`);
    await el.screenshot({ path: file });
    if (FULL) fs.copyFileSync(file, path.join(FILM, `still-${t.toFixed(2)}.png`));
  }
  await browser.close();
  const cols = Math.min(times.length, 6), rows = Math.ceil(times.length / cols);
  const r = spawnSync(FFMPEG, ["-y", "-loglevel", "error", "-framerate", "1", "-i", path.join(tmp, "s%02d.png"),
    "-vf", `scale=${Math.round(VW / 4)}:${Math.round(VH / 4)},tile=${cols}x${rows}`, "-frames:v", "1", OUT], { encoding: "utf8" });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  console.log(`${times.length} stills -> ${OUT}${errors.length ? "\nPAGE ERRORS: " + errors.join(" | ") : ""}`);
  if (errors.length) process.exit(1);
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
