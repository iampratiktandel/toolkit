#!/usr/bin/env node
/**
 * Embed the brand fonts into a film so it stays one self-contained file.
 *
 *   node tools/inline-fonts.js films/<slug>/film.html
 *
 * Replaces everything between the markers
 *     /*FONTS-BEGIN*\/ ... /*FONTS-END*\/
 * with a JS object of base64 font data (pure ASCII). The film registers them
 * with the FontFace API and waits for them before it reports ready(), so a
 * capture can never start on the fallback face. Safe to run repeatedly.
 *
 * Fonts (SIL Open Font License, see fonts/OFL-*.txt), subset to ASCII. To use other
 * faces, put their TTFs in fonts/ and change the two file names below:
 *   Archivo        variable width 62-125, weight 100-900  (display)
 *   JetBrains Mono variable weight 100-800                (numbers, labels)
 */
const fs = require("fs");
const path = require("path");

const FONTS = path.resolve(__dirname, "..", "fonts");
const file = process.argv[2];
if (!file) { console.error("usage: node tools/inline-fonts.js <film.html>"); process.exit(2); }

const DISPLAY_TTF = "Archivo-ascii.ttf", MONO_TTF = "JetBrainsMono-ascii.ttf";
const b64 = f => fs.readFileSync(path.join(FONTS, f)).toString("base64");
const block = "/*FONTS-BEGIN*/\nvar FONT_DATA = {\n" +
  `  display: "${b64(DISPLAY_TTF)}",\n` +
  `  mono: "${b64(MONO_TTF)}"\n` +
  "};\n/*FONTS-END*/";

const src = fs.readFileSync(file, "utf8");
const re = /\/\*FONTS-BEGIN\*\/[\s\S]*?\/\*FONTS-END\*\//;
if (!re.test(src)) { console.error("FAILED: no /*FONTS-BEGIN*/ ... /*FONTS-END*/ markers"); process.exit(1); }
const out = src.replace(re, () => block);
if (/[^\x00-\x7e]/.test(out)) { console.error("FAILED: result is not pure ASCII"); process.exit(1); }
fs.writeFileSync(file, out);
console.log(`fonts inlined into ${file} (${(out.length / 1024).toFixed(0)} KB)`);
