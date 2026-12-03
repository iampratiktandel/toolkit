#!/usr/bin/env node
/**
 * Procedural score for one film, from its cue file.
 *
 *   node tools/score.js films/<slug>
 *
 * Reads  films/<slug>/cues.json  (duration, score: root, mode, bpm)
 * Writes films/<slug>/score.wav  (48 kHz stereo, exactly `duration` seconds)
 *
 * A calm, non-percussive music bed: pad, plucked-harp arpeggio and soft bass
 * over a slow chord progression, with a ping-pong echo. Synthesised sample by
 * sample, no samples and no library music, so there is nothing for Content ID
 * to claim and no music-licensing split of the Shorts revenue pool.
 *
 * The voice is ducked over this bed at the mux (tools/render.js), so the score
 * can be written full and left to step aside under narration.
 */
const fs = require("fs");
const path = require("path");

const SR = 48000;
let N = 0;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const inv = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

/* attack / hold / release window in seconds */
function win(t, a, b, c, d) {
  if (t <= a || t >= d) return 0;
  if (t < b) return smooth(inv(t, a, b));
  if (t <= c) return 1;
  return 1 - smooth(inv(t, c, d));
}

/* ---------- layers (shared with the original audio/score.js) ---------- */

/* Two sines a few cents apart beat slowly against each other, which keeps a
   long drone from sounding static and dead. */
function drone(L, R, freq, gain, envFn) {
  let p1 = 0, p2 = 0;
  const d1 = (2 * Math.PI * freq) / SR;
  const d2 = (2 * Math.PI * (freq * 1.0032)) / SR;
  for (let i = 0; i < N; i++) {
    const t = i / SR, e = envFn(t);
    if (e > 0.0001) {
      const s1 = Math.sin(p1), s2 = Math.sin(p2);
      /* a touch of second harmonic gives the sub some body on phone speakers,
         which cannot reproduce 40 Hz at all */
      const h = Math.sin(p1 * 2) * 0.16;
      L[i] += (s1 + h) * gain * e;
      R[i] += (s2 + h) * gain * e;
    }
    p1 += d1; p2 += d2;
  }
}

/* stacked sines, slightly detuned per channel for width */
function pad(L, R, freqs, gain, envFn) {
  const ph = freqs.map(() => [Math.random() * 0, 0]);
  for (let k = 0; k < freqs.length; k++) { ph[k][0] = k * 0.7; ph[k][1] = k * 0.7 + 0.35; }
  const dl = freqs.map(f => (2 * Math.PI * f) / SR);
  const dr = freqs.map(f => (2 * Math.PI * f * 1.0021) / SR);
  const g = gain / Math.sqrt(freqs.length);
  for (let i = 0; i < N; i++) {
    const t = i / SR, e = envFn(t);
    if (e > 0.0001) {
      let l = 0, r = 0;
      for (let k = 0; k < freqs.length; k++) {
        /* very slow amplitude drift per partial */
        const dft = 0.82 + 0.18 * Math.sin(t * (0.07 + k * 0.031) + k);
        l += Math.sin(ph[k][0]) * dft;
        r += Math.sin(ph[k][1]) * dft;
      }
      L[i] += l * g * e;
      R[i] += r * g * e;
    }
    for (let k = 0; k < freqs.length; k++) { ph[k][0] += dl[k]; ph[k][1] += dr[k]; }
  }
}

/* noise through a one-pole lowpass whose cutoff is driven by cutFn (0..1) */
function airNoise(L, R, gain, envFn, cutFn, seed) {
  const nr = rng(seed);
  let yl = 0, yr = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, e = envFn(t);
    const xl = nr(), xr = nr();
    const cut = clamp(cutFn(t), 0.0005, 0.45);
    yl += (xl - yl) * cut;
    yr += (xr - yr) * cut;
    if (e > 0.0001) {
      L[i] += yl * gain * e;
      R[i] += yr * gain * e;
    }
  }
}

/* a low sine dropping in pitch under a noise transient: the documentary thud */
function impact(L, R, at, gain, f0, f1, decay, seed) {
  const nr = rng(seed);
  const start = Math.floor(at * SR);
  const len = Math.floor(decay * 2.4 * SR);
  let p = 0, yn = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= N) continue;
    const t = i / SR;
    const e = Math.exp(-t / decay);
    const f = lerp(f0, f1, 1 - Math.exp(-t * 6));
    p += (2 * Math.PI * f) / SR;
    const body = Math.sin(p) * e;
    /* short filtered-noise crack on the leading edge only */
    const ne = Math.exp(-t / (decay * 0.17));
    yn += (nr() - yn) * 0.12;
    const s = (body + yn * ne * 0.5) * gain;
    L[idx] += s;
    R[idx] += s * 0.97;
  }
}

/* noise sweep whose cutoff and level climb into a hit */
function riser(L, R, from, to, gain, seed, curve) {
  const nr = rng(seed);
  const s0 = Math.floor(from * SR), s1 = Math.floor(to * SR);
  let yl = 0, yr = 0;
  for (let i = s0; i < s1; i++) {
    if (i < 0 || i >= N) continue;
    const p = (i - s0) / (s1 - s0);
    const shaped = curve ? Math.pow(p, curve) : p * p;
    const cut = lerp(0.002, 0.26, shaped);
    yl += (nr() - yl) * cut;
    yr += (nr() - yr) * cut;
    const e = shaped * (1 - Math.pow(p, 14));
    L[i] += yl * gain * e;
    R[i] += yr * gain * e;
  }
}

/* short sine ping, for telemetry punctuation */
function blip(L, R, at, freq, gain, decay) {
  const start = Math.floor(at * SR), len = Math.floor(decay * 5 * SR);
  let p = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= N) continue;
    const t = i / SR;
    const e = Math.exp(-t / decay) * (1 - Math.exp(-t * 900));
    p += (2 * Math.PI * freq) / SR;
    const s = Math.sin(p) * e * gain;
    L[idx] += s * 0.9;
    R[idx] += s;
  }
}

/* Pull the sustained bed down just before a cut so the impact lands in a
   hole instead of on top of a wall. Without this the drone fills every gap
   and the whole thing measures as one flat slab. */
function duck(t, holes) {
  let d = 1;
  for (let i = 0; i < holes.length; i++) {
    const a = holes[i][0], b = holes[i][1], rec = holes[i][2], depth = holes[i][3];
    if (t > a && t < b) d = Math.min(d, lerp(1, depth, smooth(inv(t, a, b))));
    else if (t >= b && t < b + rec) d = Math.min(d, lerp(depth, 1, smooth(inv(t, b, b + rec))));
  }
  return d;
}

/* ---------- master ---------- */
function master(L, R, peakTargetDb) {
  /* DC block */
  let xl = 0, yl = 0, xr = 0, yr = 0;
  for (let i = 0; i < N; i++) {
    const il = L[i], ir = R[i];
    yl = il - xl + 0.9985 * yl; xl = il; L[i] = yl;
    yr = ir - xr + 0.9985 * yr; xr = ir; R[i] = yr;
  }
  /* soft saturation instead of hard clipping */
  for (let i = 0; i < N; i++) {
    L[i] = Math.tanh(L[i] * 1.08);
    R[i] = Math.tanh(R[i] * 1.08);
  }
  /* 12 ms top and tail so there is no click at either end */
  const f = Math.floor(0.012 * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    L[i] *= g; R[i] *= g;
    L[N - 1 - i] *= g; R[N - 1 - i] *= g;
  }
  /* normalise to the requested peak, chosen per score so that integrated
     loudness lands near YouTube's -14 LUFS and the platform leaves it alone */
  let peak = 0;
  for (let i = 0; i < N; i++) {
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const target = Math.pow(10, (peakTargetDb === undefined ? -1.5 : peakTargetDb) / 20);
  const g = peak > 0 ? target / peak : 1;
  let sq = 0, clipped = 0;
  for (let i = 0; i < N; i++) {
    L[i] *= g; R[i] *= g;
    sq += L[i] * L[i] + R[i] * R[i];
    if (Math.abs(L[i]) >= 0.9999 || Math.abs(R[i]) >= 0.9999) clipped++;
  }
  const rms = Math.sqrt(sq / (N * 2));
  return {
    peakDb: 20 * Math.log10(peak * g),
    rmsDb: 20 * Math.log10(rms),
    clipped
  };
}

function writeWav(file, L, R) {
  const bytes = N * 2 * 2;
  const buf = Buffer.alloc(44 + bytes);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + bytes, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(bytes, 40);
  let o = 44;
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), o); o += 2;
    buf.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), o); o += 2;
  }
  fs.writeFileSync(file, buf);
  return buf.length;
}


/* ---------- music: no hits, no risers, no ticks ----------
   A calm bed in three layers over a slow chord progression:
     pad        sustained chord, slow attack, crossfades between chords
     harp       Karplus-Strong plucks arpeggiating the chord in eighth notes
     bass       a soft sine on the chord root
   plus a ping-pong echo for space. Tempo and progression come from cues.json
   (score.bpm, score.mode, score.root); cut times are no longer used. */

/* Karplus-Strong pluck: a noise burst in a delay line, averaged each pass.
   Pre-smoothing the burst gives a soft, harp-like attack instead of a twang. */
function pluck(L, R, at, freq, gain, pan, seed) {
  const nr = rng(seed);
  const period = Math.max(2, Math.round(SR / freq));
  let buf = new Float64Array(period);
  for (let i = 0; i < period; i++) buf[i] = nr();
  for (let pass = 0; pass < 4; pass++) for (let i = 0; i < period; i++) buf[i] = (buf[i] + buf[(i + 1) % period]) * 0.5;
  const start = Math.floor(at * SR), len = Math.floor(2.8 * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  let idx = 0, lp = 0;
  for (let n = 0; n < len; n++) {
    const s = start + n;
    if (s >= N) break;
    const cur = buf[idx], nxt = buf[(idx + 1) % period];
    buf[idx] = (cur + nxt) * 0.5 * 0.9965;
    idx = (idx + 1) % period;
    lp += (cur - lp) * 0.35;                         /* gentle low-pass on the output */
    const env = Math.min(1, n / (0.004 * SR));        /* 4 ms soft attack */
    if (s >= 0) { L[s] += lp * env * gl; R[s] += lp * env * gr; }
  }
}

function bass(L, R, from, to, freq, gain) {
  const a = Math.floor(from * SR), b = Math.min(N, Math.floor(to * SR));
  let p = 0; const d = 2 * Math.PI * freq / SR;
  for (let i = a; i < b; i++) {
    const t = (i - a) / SR, rem = (b - i) / SR;
    const e = Math.min(1, t / 0.25) * Math.min(1, rem / 0.4);
    const s = (Math.sin(p) + 0.18 * Math.sin(2 * p)) * gain * e;
    L[i] += s; R[i] += s; p += d;
  }
}

function echo(L, R, delaySec, fb, mix) {
  const d = Math.floor(delaySec * SR);
  const dl = new Float64Array(N), dr = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const il = i >= d ? dr[i - d] : 0, ir = i >= d ? dl[i - d] : 0;   /* ping-pong */
    dl[i] = L[i] + il * fb; dr[i] = R[i] + ir * fb;
  }
  for (let i = 0; i < N; i++) { L[i] += (dl[i] - L[i]) * mix; R[i] += (dr[i] - R[i]) * mix; }
}

/* chords as semitone offsets from the root */
const PROGRESSIONS = {
  minor: [[0, 7, 12, 15], [-4, 3, 8, 12], [3, 10, 15, 19], [-2, 5, 10, 14]],   /* i  VI  III VII */
  major: [[0, 7, 12, 16], [-5, 2, 7, 11], [-3, 4, 9, 12], [-7, 0, 5, 9]]       /* I  V   vi  IV  */
};
const ARP = [0, 1, 2, 3, 2, 1, 2, 3];   /* eighth-note pattern through the chord tones */

function compose(spec, dur) {
  const L = new Float64Array(N), R = new Float64Array(N);
  const root = spec.root || 110, prog = PROGRESSIONS[spec.mode] || PROGRESSIONS.minor;
  const bpm = spec.bpm || 84, beat = 60 / bpm, bar = beat * 4, chordLen = bar * 2;
  const fq = s => root * Math.pow(2, s / 12);
  const fade = t => Math.min(1, t / 1.5) * Math.min(1, (dur - t) / 1.2);

  for (let c = 0, t0 = 0; t0 < dur; c++, t0 += chordLen) {
    const chord = prog[c % prog.length], t1 = Math.min(dur, t0 + chordLen);
    pad(L, R, chord.map(fq), 0.16, t => win(t, t0 - 0.6, t0 + 0.9, t1 - 0.3, t1 + 0.6) * fade(t));
    bass(L, R, t0, t1, fq(chord[0]) / 2, 0.10 * Math.min(1, t0 / 1.5 + 0.4));
    for (let k = 0; k < 16; k++) {
      const at = t0 + k * beat / 2;
      if (at >= dur - 0.8) break;
      const semis = chord[ARP[k % 8]] + 12;
      const accent = k % 4 === 0 ? 1 : 0.72;
      pluck(L, R, at, fq(semis), 0.30 * accent * fade(at), k % 2 ? 0.45 : -0.45, 1000 + c * 31 + k);
    }
  }
  airNoise(L, R, 0.025, t => fade(t), () => 0.006, 101);
  echo(L, R, beat * 0.75, 0.32, 0.28);
  const stats = master(L, R);
  return { L, R, stats };
}

/* ---------- run ---------- */
const film = path.resolve(process.argv[2] || "");
const cuesFile = path.join(film, "cues.json");
if (!process.argv[2] || !fs.existsSync(cuesFile)) {
  console.error("usage: node tools/score.js films/<slug>");
  process.exit(2);
}
const cues = JSON.parse(fs.readFileSync(cuesFile, "utf8"));
const dur = Number(cues.duration);
N = Math.round(dur * SR);
const { L, R, stats } = compose(cues.score || {}, dur);
const out = path.join(film, "score.wav");
const bytes = writeWav(out, L, R);
console.log(`score.wav  ${(N / SR).toFixed(3)}s  ${SR} Hz stereo  peak ${stats.peakDb.toFixed(2)} dBFS  ` +
  `rms ${stats.rmsDb.toFixed(1)} dBFS  clipped ${stats.clipped}  ${(bytes / 1048576).toFixed(2)} MB`);
if (Math.abs(N / SR - dur) > 1e-9) throw new Error(`score is ${N / SR}s, expected ${dur}`);
if (stats.clipped > 0) throw new Error("score clips");
if (stats.peakDb > -0.5) throw new Error("score peaks too hot");
console.log("SCORE OK");
