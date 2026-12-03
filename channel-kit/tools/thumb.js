#!/usr/bin/env node
/**
 * Render a long-form thumbnail page to a 1280x720 JPEG (under 2 MB).
 *
 *   node tools/thumb.js longform/<slug>/thumb.html longform/<slug>/thumb.jpg
 *
 * The page draws on a 1280x720 canvas#c and sets window.THUMB_READY once its
 * fonts are loaded (run tools/inline-fonts.js on it first).
 */
const puppeteer = require("puppeteer-core");
const { spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");
const FFMPEG = require("ffmpeg-static");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const [src, out] = process.argv.slice(2).map(p => p && path.resolve(p));
if (!src || !out) { console.error("usage: node tools/thumb.js <thumb.html> <out.jpg>"); process.exit(2); }

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files", "--force-device-scale-factor=1"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto("file:///" + src.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction("window.THUMB_READY === true", { timeout: 30000 });
  const png = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "thumb-")), "t.png");
  await (await page.$("#c")).screenshot({ path: png });
  await browser.close();
  const r = spawnSync(FFMPEG, ["-y", "-loglevel", "error", "-i", png, "-q:v", "2", out], { encoding: "utf8" });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  const kb = fs.statSync(out).size / 1024;
  console.log(`thumbnail ${path.relative(process.cwd(), out)}  1280x720  ${kb.toFixed(0)} KB${kb > 2048 ? "  TOO BIG (over 2 MB)" : ""}`);
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
