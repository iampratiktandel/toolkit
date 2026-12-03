#!/usr/bin/env node
/**
 * Assemble a film's film.html from the parts you write.
 *
 *   node tools/build.js films/<slug>
 *
 * Reads  films/<slug>/cues.json    slug, title, global, width, height, duration, fps
 *        films/<slug>/film.src.js  your drawing code: must define renderAt(t);
 *                                  may define setup() (runs once, after fonts load)
 *        films/<slug>/chapters.js  optional, prepended (long-form beat times)
 * Writes films/<slug>/film.html    one self-contained page, then inlines the fonts
 *
 * The page provides, before your code runs:
 *   W, H, DUR, FPS, NFRAMES, cv (the canvas), g (its 2D context), TAU,
 *   DISP and MONO (the two font family names), FONT_DATA.
 * and after it, the playback contract every tool relies on:
 *   window.<global> = { DURATION, FPS, TOTAL_FRAMES, ready(), isPlaying(),
 *                       renderFrame(i), seek(t), play(), pause() }
 *   - renderFrame() stops the clock itself (a live clock once captured 900
 *     frames of playback instead of the film)
 *   - pause() cancels the pending autoplay timer
 *   - ?t=12.5 opens paused on that frame and never arms autoplay
 *   - fonts are loaded before ready() is true, so no frame uses a fallback face
 * In the browser: space plays/pauses, arrows seek 1 s, comma/period step a frame.
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const FILM = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(FILM, "cues.json"))) {
  console.error("usage: node tools/build.js films/<slug>");
  process.exit(2);
}
const cues = JSON.parse(fs.readFileSync(path.join(FILM, "cues.json"), "utf8"));
const W = Number(cues.width || 1080), H = Number(cues.height || 1920);
const DUR = Number(cues.duration), FPS = Number(cues.fps || 30);
if (!cues.global || !/^[A-Z_][A-Z0-9_]*$/.test(cues.global)) throw new Error('cues.json needs "global": an upper-case JS name, e.g. "FILM"');
if (!(DUR > 0) || Math.abs(DUR * FPS - Math.round(DUR * FPS)) > 1e-9) throw new Error("duration x fps must be a whole number of frames");
const src = fs.readFileSync(path.join(FILM, "film.src.js"), "utf8");
const chFile = path.join(FILM, "chapters.js");
const chapters = fs.existsSync(chFile) ? fs.readFileSync(chFile, "utf8") : "";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const portrait = H > W;

const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(cues.title || cues.slug || "film")}</title>
<style>
  html,body{margin:0;height:100%;background:#000;overflow:hidden}
  body{display:flex;align-items:center;justify-content:center;font-family:Consolas,monospace;color:#eee}
  #c{display:block;${portrait ? `height:100vh;width:calc(100vh * ${W} / ${H})` : `width:100vw;height:calc(100vw * ${H} / ${W})`}}
  #ui{position:fixed;left:12px;bottom:10px;font-size:12px;letter-spacing:.12em;opacity:.7;user-select:none}
  #loader{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#08080a;font-size:12px;letter-spacing:.3em}
</style>
</head>
<body>
<canvas id="c" width="${W}" height="${H}"></canvas>
<div id="ui"><span id="time">00.00</span> &middot; space play/pause &middot; arrows seek &middot; , . step</div>
<div id="loader">LOADING</div>
<script>
(function(){
"use strict";
/*FONTS-BEGIN*/
var FONT_DATA = {};
/*FONTS-END*/

var W = ${W}, H = ${H}, DUR = ${DUR}, FPS = ${FPS}, NFRAMES = Math.round(DUR * FPS);
var cv = document.getElementById("c"), g = cv.getContext("2d");
var TAU = Math.PI*2, DISP = "Display", MONO = "Mono";
`;

const tail = `
/* ===================== PLAYBACK CONTRACT (from tools/build.js) ===================== */
var READY = false, playing = false, cur = 0, lastNow = 0, autoplayTimer = null;
var elTime = document.getElementById("time"), elLoader = document.getElementById("loader");
function _clamp(v,a,b){ return v<a?a:v>b?b:v; }
function show(){ elTime.textContent = cur.toFixed(2); }
function seek(x){ cur = _clamp(x,0,DUR); renderAt(cur); show(); }
function play(){ playing = true; lastNow = 0; }
function pause(){ if(autoplayTimer){ clearTimeout(autoplayTimer); autoplayTimer = null; } playing = false; }
function tick(now){
  requestAnimationFrame(tick);
  if(!READY || !playing) return;
  if(!lastNow) lastNow = now;
  cur += Math.min(0.1,(now-lastNow)/1000); lastNow = now;
  if(cur >= DUR) cur -= DUR;
  renderAt(cur); show();
}
document.addEventListener("keydown", function(e){
  if(e.code==="Space"){ e.preventDefault(); playing ? pause() : play(); }
  else if(e.key==="ArrowLeft"){ pause(); seek(cur-1); }
  else if(e.key==="ArrowRight"){ pause(); seek(cur+1); }
  else if(e.key===","){ pause(); seek(cur-1/FPS); }
  else if(e.key==="."){ pause(); seek(cur+1/FPS); }
});
cv.addEventListener("click", function(){ playing ? pause() : play(); });
function loadFonts(){
  if(!FONT_DATA.display || !FONT_DATA.mono) return Promise.reject(new Error("fonts not inlined: run tools/inline-fonts.js"));
  var a = new FontFace(DISP, "url(data:font/ttf;base64," + FONT_DATA.display + ")", { weight:"100 900", stretch:"62% 125%" });
  var m = new FontFace(MONO, "url(data:font/ttf;base64," + FONT_DATA.mono + ")", { weight:"100 800" });
  return Promise.all([a.load(), m.load()]).then(function(f){ f.forEach(function(x){ document.fonts.add(x); }); });
}
loadFonts().then(function(){
  if(typeof setup === "function") setup();
  READY = true;
  var mt = /[?&]t=([-\\d.]+)/.exec(location.search);
  elLoader.style.display = "none";
  if(mt && isFinite(parseFloat(mt[1]))){ seek(parseFloat(mt[1])); pause(); return; }
  seek(0);
  autoplayTimer = setTimeout(function(){ autoplayTimer = null; play(); }, 260);
}).catch(function(e){ elLoader.textContent = "ERROR: " + e.message; console.error(e); });
requestAnimationFrame(tick);
window.${cues.global} = {
  DURATION: DUR, FPS: FPS, TOTAL_FRAMES: NFRAMES,
  ready: function(){ return READY; },
  isPlaying: function(){ return playing; },
  renderFrame: function(i){ if(playing) pause(); renderAt(_clamp(i,0,NFRAMES-1)/FPS); },
  seek: seek, play: play, pause: pause
};
})();
</script>
</body>
</html>
`;

const out = head + chapters + "\n" + src + "\n" + tail;
if (!/function\s+renderAt\s*\(/.test(src)) throw new Error("film.src.js must define function renderAt(t)");
const bad = [...out].findIndex(ch => ch.charCodeAt(0) > 126 && ch !== "\n");
if (bad >= 0) throw new Error(`non-ASCII character at offset ${bad}: use \\u escapes in JS (the fonts are subset to ASCII)`);
const file = path.join(FILM, "film.html");
fs.writeFileSync(file, out, { encoding: "ascii" });
const r = spawnSync(process.execPath, [path.join(__dirname, "inline-fonts.js"), file], { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status);
console.log(`built ${path.relative(process.cwd(), file)}  ${W}x${H}  ${DUR}s @ ${FPS} fps  global ${cues.global}`);
