#!/usr/bin/env node
/**
 * Render the channel's brand assets from brand/brand.html.
 *
 *   node tools/brand.js
 *
 * Writes brand/avatar.png     800 x 800   (YouTube: at least 98 x 98, under 4 MB)
 *        brand/banner.jpg     2560 x 1440 (YouTube: at least 2048 x 1152, under 6 MB)
 *        brand/watermark.png  150 x 150   (YouTube: 150 x 150, under 1 MB)
 * Size limits are enforced here rather than discovered at upload time.
 */
const puppeteer = require("puppeteer-core");
const { spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const ROOT = path.resolve(__dirname, "..");
const PAGE = path.join(ROOT, "brand", "brand.html").replace(/\\/g, "/");
const FFMPEG = require("ffmpeg-static");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const JOBS = [
  { asset: "avatar", w: 800, h: 800, out: "avatar.png", max: 4 },
  { asset: "banner", w: 2560, h: 1440, out: "banner.jpg", max: 6 },
  { asset: "watermark", w: 150, h: 150, out: "watermark.png", max: 1, transparent: true },
];

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new",
    args: ["--allow-file-access-from-files", "--force-device-scale-factor=1"] });
  for (const j of JOBS) {
    const page = await browser.newPage();
    await page.setViewport({ width: j.w, height: j.h, deviceScaleFactor: 1 });
    await page.goto(`file:///${PAGE}?asset=${j.asset}`, { waitUntil: "load" });
    await page.waitForFunction("window.BRAND_READY === true", { timeout: 30000 });
    const el = await page.$("#c");
    const out = path.join(ROOT, "brand", j.out);
    if (j.out.endsWith(".jpg")) {
      const tmp = out.replace(/\.jpg$/, ".tmp.png");
      await el.screenshot({ path: tmp });
      const r = spawnSync(FFMPEG, ["-y", "-loglevel", "error", "-i", tmp, "-q:v", "2", out]);
      fs.unlinkSync(tmp);
      if (r.status !== 0) throw new Error("jpeg encode failed");
    } else {
      await el.screenshot({ path: out, omitBackground: !!j.transparent });
    }
    const mb = fs.statSync(out).size / 1048576;
    console.log(`${j.out.padEnd(14)} ${j.w}x${j.h}  ${mb.toFixed(2)} MB`);
    if (mb > j.max) throw new Error(`${j.out} is over YouTube's ${j.max} MB limit`);
    await page.close();
  }
  await browser.close();
  console.log("BRAND OK");
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
