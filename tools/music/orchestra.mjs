// A small orchestra synthesized from nothing: no samples, no dependencies, plain typed arrays.
// Sections are built from individual players (each with its own tuning, vibrato, timing and seat), who read band-limited
// wavetables whose brightness follows how hard they play. Struck and plucked things are sums of decaying partials.
// Everything is mixed dry, then sent to a convolved hall.
export const SR = 44100;
const TAU = Math.PI * 2, TS = 2048, CR = 32, LEVELS = 8;

export const rng = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name) {
  if (typeof name === 'number') return name;
  if (name[0] === 'm') return parseFloat(name.slice(1));
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  return STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

// ---------------------------------------------------------------- filters
function biquad(type, f, q, dB = 0) {
  const w = TAU * Math.min(f, SR * 0.47) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (dB / 40);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -(1 + c); a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else {
    const r = 2 * Math.sqrt(A) * al, k = type === 'hs' ? 1 : -1;
    b0 = A * ((A + 1) + k * (A - 1) * c + r); b1 = -2 * k * A * ((A - 1) + k * (A + 1) * c); b2 = A * ((A + 1) + k * (A - 1) * c - r);
    a0 = (A + 1) - k * (A - 1) * c + r; a1 = 2 * k * ((A - 1) - k * (A + 1) * c); a2 = (A + 1) - k * (A - 1) * c - r;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function filter(x, type, f, q = 0.707, dB = 0) {
  const [b0, b1, b2, a1, a2] = biquad(type, f, q, dB);
  let z1 = 0, z2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; }
  return x;
}
const noise = (n, r) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; };

// ---------------------------------------------------------------- wavetables
const SIN = new Float32Array(TS); for (let i = 0; i < TS; i++) SIN[i] = Math.sin(TAU * i / TS);
const PHASE = (() => { const r = rng(77); return Array.from({ length: 256 }, () => Math.floor(r() * TS)); })();
const tables = new Map();
function tableSet(key, spec, m, variant) {
  const band = Math.round(m / 2) * 2, id = `${key}|${band}|${variant}`;
  let set = tables.get(id);
  if (set) return set;
  const f0 = hz(band) * (spec.sub || 1), top = Math.min(180, Math.floor(15500 / f0)) || 1;
  set = [];
  for (let l = 0; l < LEVELS; l++) {
    const t = new Float32Array(TS), b = l / (LEVELS - 1);
    let power = 0;
    for (let n = 1; n <= top; n++) {
      const a = spec.amp(n, f0 * n, b, f0, variant);
      if (!(a > 1e-5)) continue;
      power += a * a / 2;
      for (let i = 0, p = PHASE[n & 255]; i < TS; i++) { t[i] += a * SIN[p]; p = (p + n) & (TS - 1); }
    }
    const k = 1 / Math.sqrt(power || 1);
    for (let i = 0; i < TS; i++) t[i] *= k;
    set.push(t);
  }
  tables.set(id, set);
  return set;
}
const roll = (f, fc, p) => 1 / (1 + (f / fc) ** p);
const bump = (f, c, w) => 1 / (1 + ((f - c) / w) ** 2);
const VOWELS = {
  // formant centres, widths and levels, for a middle voice
  ah: [[700, 130, 1], [1150, 140, 0.6], [2750, 220, 0.18], [3500, 300, 0.1]],
  oh: [[480, 110, 1], [860, 130, 0.5], [2650, 220, 0.09], [3300, 300, 0.05]],
  oo: [[340, 90, 1], [720, 120, 0.28], [2500, 220, 0.03], [3300, 300, 0.015]],
  eh: [[540, 110, 1], [1750, 170, 0.42], [2600, 230, 0.24], [3500, 300, 0.1]],
  mm: [[260, 90, 1], [1000, 200, 0.05], [2300, 260, 0.02]],
};
const voice = scale => vowel => (n, f, b, f0, v) => {
  const shift = scale * (1 + (v - 1) * 0.045);
  let a = 0;
  VOWELS[vowel].forEach(([c, w, g], i) => { const centre = i ? c * shift : Math.max(c * shift, f0 * 1.02); a += g * (i > 1 ? 0.4 + b : 1) * bump(f, centre, w * 1.25); });
  return (a + 0.012) * n ** (-0.75 + 0.35 * b) * roll(f, 3000 + 3500 * b, 3);
};
const bowed = (lo, hi) => (n, f, b) => n ** -0.95 * roll(f, lo + hi * b ** 1.3, 2) * roll(f, 7200, 3);
const brass = (lo, hi, p, tilt) => (n, f, b) => n ** -tilt * roll(f, lo + hi * b ** 1.7, p);

// Players, seats (pan), attack and release in seconds, vibrato [rate, cents, delay], body resonances [Hz, Q, dB].
const VIOLIN = [[290, 2.5, 3], [470, 3, 2.5], [1050, 1.6, -2], [2700, 1.4, 3], [6500, 1, -4]];
const SUSTAIN = {
  vln1: { n: 9, pan: -0.5, spread: 0.5, gain: 0.95, send: 0.42, atk: 0.09, rel: 0.13, vib: [5.7, 15, 0.12], det: 8, jit: 0.022, amp: bowed(1500, 4600), body: VIOLIN, air: [0.045, 3200] },
  vln2: { n: 8, pan: -0.22, spread: 0.45, gain: 0.85, send: 0.42, atk: 0.1, rel: 0.13, vib: [5.5, 14, 0.14], det: 8, jit: 0.022, amp: bowed(1350, 4200), body: VIOLIN, air: [0.045, 3000] },
  vla: { n: 7, pan: 0.18, spread: 0.4, gain: 0.85, send: 0.42, atk: 0.1, rel: 0.14, vib: [5.2, 13, 0.14], det: 8, jit: 0.022, amp: bowed(1100, 3600), body: [[230, 2.5, 3], [380, 3, 2], [1200, 1.6, 1], [5500, 1, -4]], air: [0.045, 2500] },
  vc: { n: 7, pan: 0.42, spread: 0.4, gain: 1.0, send: 0.38, atk: 0.1, rel: 0.15, vib: [5, 13, 0.16], det: 7, jit: 0.02, amp: bowed(800, 3000), body: [[110, 2, 2], [220, 2.5, 3], [600, 2, 1], [1500, 1.5, 1.5], [4800, 1, -4]], air: [0.04, 1900] },
  cb: { n: 5, pan: 0.6, spread: 0.3, gain: 1.05, send: 0.3, atk: 0.11, rel: 0.17, vib: [4.6, 8, 0.2], det: 6, jit: 0.018, amp: bowed(480, 1900), body: [[75, 2, 2.5], [160, 2, 2], [700, 1.5, 1]], air: [0.03, 1200] },
  soloVln: { n: 1, pan: -0.12, spread: 0, gain: 0.72, send: 0.5, atk: 0.07, rel: 0.12, vib: [5.8, 26, 0.18], det: 0, jit: 0, glide: 0.045, amp: bowed(1500, 4200), body: VIOLIN.concat([[620, 5, 3]]), air: [0.05, 3400] },
  soloVc: { n: 1, pan: 0.1, spread: 0, gain: 0.85, send: 0.45, atk: 0.08, rel: 0.14, vib: [5.2, 24, 0.2], det: 0, jit: 0, glide: 0.05, amp: bowed(850, 2900), body: [[105, 3, 3], [205, 3, 4], [420, 4, 2], [900, 3, -2], [1500, 2, 3]], air: [0.045, 1900] },
  hn: { n: 5, pan: -0.32, spread: 0.3, gain: 1.0, send: 0.6, atk: 0.055, rel: 0.12, vib: [5, 3, 0.4], det: 6, jit: 0.016, scoop: -0.35, amp: brass(430, 1750, 3.6, 0.12), body: [[450, 1.5, 3], [2600, 1, -2]], air: [0.012, 900] },
  tpt: { n: 3, pan: 0.12, spread: 0.24, gain: 0.8, send: 0.42, atk: 0.032, rel: 0.08, vib: [5.4, 7, 0.35], det: 5, jit: 0.012, scoop: -0.25, amp: brass(1000, 3900, 3.4, 0.02), body: [[1300, 1.4, 3], [3000, 1.2, 1]], air: [0.014, 2600] },
  tbn: { n: 4, pan: 0.32, spread: 0.24, gain: 0.95, send: 0.42, atk: 0.04, rel: 0.1, vib: [5, 3, 0.4], det: 5, jit: 0.014, scoop: -0.25, amp: brass(520, 3000, 3.3, 0.08), body: [[600, 1.3, 3]], air: [0.012, 1400] },
  tba: { n: 2, pan: 0.42, spread: 0.1, gain: 1.0, send: 0.36, atk: 0.05, rel: 0.12, vib: [4.8, 2, 0.4], det: 4, jit: 0.012, scoop: -0.2, amp: brass(300, 1100, 3.4, 0.15), body: [[230, 1.3, 2]], air: [0.01, 700] },
  fl: { n: 1, pan: -0.12, spread: 0, gain: 0.6, send: 0.55, atk: 0.06, rel: 0.1, vib: [5.1, 11, 0.2], trem: 0.16, det: 0, jit: 0, amp: (n, f, b) => [0, 1, 0.42 + 0.4 * b, 0.12 + 0.3 * b, 0.05 + 0.12 * b, 0.02 + 0.06 * b, 0.01 + 0.03 * b][n] || 0, body: [], air: [0.13, 2400] },
  fls: { n: 3, pan: -0.14, spread: 0.2, gain: 0.62, send: 0.52, atk: 0.05, rel: 0.09, vib: [5.2, 9, 0.2], trem: 0.12, det: 6, jit: 0.012, amp: (n, f, b) => [0, 1, 0.45 + 0.4 * b, 0.14 + 0.3 * b, 0.06 + 0.12 * b, 0.02 + 0.06 * b, 0.01 + 0.03 * b][n] || 0, body: [], air: [0.09, 2600] },
  ob: { n: 1, pan: 0.06, spread: 0, gain: 0.5, send: 0.5, atk: 0.04, rel: 0.08, vib: [5.3, 12, 0.2], trem: 0.08, det: 0, jit: 0, amp: (n, f, b) => (0.25 + bump(f, 1150, 420) + 0.55 * bump(f, 2900, 600)) * roll(f, 3300 + 2200 * b, 4), body: [], air: [0.012, 2600] },
  cl: { n: 1, pan: 0.14, spread: 0, gain: 0.62, send: 0.5, atk: 0.05, rel: 0.09, vib: [4.8, 3, 0.4], det: 0, jit: 0, amp: (n, f, b) => (n % 2 ? n ** -0.8 : 0.1 * Math.min(1, f / 1800)) * roll(f, 1100 + 2300 * b, 3), body: [], air: [0.016, 1800] },
  bn: { n: 2, pan: 0.2, spread: 0.1, gain: 0.7, send: 0.45, atk: 0.045, rel: 0.09, vib: [4.9, 5, 0.3], det: 4, jit: 0.008, amp: (n, f, b) => (0.16 + bump(f, 480, 190) + 0.3 * bump(f, 1180, 300)) * roll(f, 1700 + 1500 * b, 3), body: [], air: [0.012, 1300] },
  duduk: { n: 1, pan: -0.05, spread: 0, gain: 0.8, send: 0.6, atk: 0.09, rel: 0.14, vib: [4.7, 26, 0.35], trem: 0.12, det: 0, jit: 0, glide: 0.075, scoop: -0.7, amp: (n, f, b) => (n % 2 ? 1 : 0.42) * (0.3 + bump(f, 560, 230) + 0.4 * bump(f, 1250, 350)) * roll(f, 1500 + 1600 * b, 3), body: [], air: [0.06, 1500] },
  sop: { n: 9, pan: -0.32, spread: 0.6, gain: 0.8, send: 0.72, atk: 0.13, rel: 0.17, vib: [5.6, 22, 0.15], det: 12, jit: 0.03, glide: 0.05, voice: voice(1.14), air: [0.03, 4200] },
  alt: { n: 8, pan: -0.08, spread: 0.6, gain: 0.8, send: 0.72, atk: 0.13, rel: 0.17, vib: [5.4, 20, 0.15], det: 12, jit: 0.03, glide: 0.05, voice: voice(1.06), air: [0.03, 3800] },
  ten: { n: 8, pan: 0.12, spread: 0.6, gain: 0.85, send: 0.68, atk: 0.12, rel: 0.17, vib: [5.2, 17, 0.15], det: 11, jit: 0.03, glide: 0.05, voice: voice(0.97), air: [0.03, 3400] },
  bas: { n: 9, pan: 0.32, spread: 0.6, gain: 0.95, send: 0.64, atk: 0.12, rel: 0.17, vib: [5, 14, 0.15], det: 10, jit: 0.03, glide: 0.05, voice: voice(0.88), air: [0.025, 3000] },
  solSop: { n: 1, pan: 0, spread: 0, gain: 0.72, send: 0.85, atk: 0.12, rel: 0.2, vib: [5.5, 34, 0.3], trem: 0.1, det: 0, jit: 0, glide: 0.07, scoop: -0.4, voice: voice(1.16), air: [0.025, 4200] },
  organ: { n: 3, pan: 0, spread: 0.9, gain: 0.8, send: 0.8, atk: 0.03, rel: 0.07, vib: [0, 0, 0], det: 3, jit: 0.004, glide: 0.001, flat: 0.55, sub: 0.5, amp: (n, f, b) => ({ 1: 0.35, 2: 1, 4: 0.75, 6: 0.22, 8: 0.5, 12: 0.24, 16: 0.24, 24: 0.1, 32: 0.08 }[n] || 0.02 / n) * roll(f, 2500 + 5000 * b, 2), air: [0.02, 2600] },
  flutes: { n: 2, pan: 0, spread: 1.2, gain: 0.55, send: 0.85, atk: 0.018, rel: 0.05, vib: [0, 0, 0], det: 3, jit: 0.003, glide: 0.001, flat: 0.4, amp: (n) => ({ 1: 1, 2: 0.3, 3: 0.1, 4: 0.12 }[n] || 0), air: [0.03, 3000] },
  // Electronics.
  pad: { n: 7, pan: 0, spread: 1.7, gain: 0.7, send: 0.5, atk: 0.5, rel: 0.6, vib: [0.4, 5, 0], det: 13, jit: 0.02, glide: 0.02, amp: (n, f, b) => n ** -1 * roll(f, 350 + 3400 * b ** 1.5, 2.6), air: [0.01, 5000] },
  cs: { n: 4, pan: -0.05, spread: 0.7, gain: 0.72, send: 0.5, atk: 0.11, rel: 0.35, vib: [5.2, 14, 0.5], det: 10, jit: 0.005, glide: 0.06, amp: (n, f, b) => n ** -0.9 * roll(f, 380 + 3600 * b ** 1.8, 3.4) * (1 + 1.2 * bump(f, 380 + 3000 * b ** 1.8, 260)), air: [0.004, 4000] },
  sub: { n: 1, pan: 0, spread: 0, gain: 1.0, send: 0.04, atk: 0.03, rel: 0.09, vib: [0, 0, 0], det: 0, jit: 0, glide: 0.03, amp: (n, f, b) => [0, 1, 0.22 + 0.2 * b, 0.08 + 0.2 * b, 0.05 * b][n] || 0 },
  braam: { n: 8, pan: 0, spread: 1.3, gain: 0.9, send: 0.5, atk: 0.05, rel: 0.5, vib: [0, 0, 0], det: 15, jit: 0.02, scoop: -0.5, amp: (n, f, b) => n ** -0.45 * roll(f, 300 + 2900 * b ** 1.4, 2.8), body: [[180, 1, 3], [900, 1.2, 3]], drive: 1.6, air: [0.02, 1800] },
  glass: { n: 3, pan: 0.05, spread: 1.4, gain: 0.5, send: 0.9, atk: 0.35, rel: 0.7, vib: [4.4, 5, 0.3], trem: 0.12, det: 6, jit: 0.03, amp: (n) => ({ 1: 1, 2: 0.1, 3: 0.26, 5: 0.08 }[n] || 0), air: [0.012, 6000] },
};

const interp = (points, x) => {
  if (!points) return 1;
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (x < points[i][0]) { const [a, u] = points[i - 1], [b, v] = points[i]; return u + (v - u) * (x - a) / (b - a); }
  return points[points.length - 1][1];
};

// ---------------------------------------------------------------- struck and plucked
function modal(partials, seconds, r) {
  const n = Math.floor(seconds * SR), x = new Float32Array(n);
  for (const [f, a, d, rise = 0] of partials) {
    if (f > 18000) continue;
    const w = TAU * f / SR, c = Math.cos(w), s = Math.sin(w), k = Math.exp(-1 / (d * SR)), end = Math.min(n, Math.floor(d * SR * 7));
    let p = r() * TAU, u = Math.cos(p), v = Math.sin(p), e = a, up = rise ? 0 : 1; const ku = rise ? 1 / (rise * SR) : 0;
    for (let i = 0; i < end; i++) { x[i] += v * e * up; const t = u * c - v * s; v = u * s + v * c; u = t; e *= k; if (up < 1) up = Math.min(1, up + ku); }
  }
  for (let i = 0; i < 40; i++) x[i] *= i / 40;
  const fade = Math.min(n, 2000); for (let i = 0; i < fade; i++) x[n - 1 - i] *= i / fade;
  return x;
}
function burst(seconds, decay, r, chain) {
  const x = noise(Math.floor(seconds * SR), r);
  for (const [type, f, q, dB] of chain) filter(x, type, f, q, dB);
  for (let i = 0; i < x.length; i++) x[i] *= Math.exp(-i / (decay * SR)) * Math.min(1, i / 25);
  return x;
}
const add = (a, b, g = 1, at = 0) => { for (let i = 0; i < b.length && i + at < a.length; i++) a[i + at] += b[i] * g; return a; };
const peak = (x, to = 1) => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); if (p) for (let i = 0; i < x.length; i++) x[i] *= to / p; return x; };
function thud(f, drop, tau, decay, seconds) {
  const x = new Float32Array(Math.floor(seconds * SR)); let p = 0;
  for (let i = 0; i < x.length; i++) { const t = i / SR; p += TAU * f * (1 + drop * Math.exp(-t / tau)) / SR; x[i] = Math.sin(p) * Math.exp(-t / decay) * Math.min(1, i / 30); }
  return x;
}
function string(f, r, { t60, pick, soft, damp, seconds }) {
  // Karplus-Strong: a burst going round a tuned loop.
  const n = Math.floor(seconds * SR), x = new Float32Array(n), period = SR / f - 0.5, len = Math.floor(period), frac = period - len, line = new Float32Array(len + 2);
  const seed = noise(len + 2, r); let lp = 0;
  for (let i = 0; i < seed.length; i++) { lp += (seed[i] - lp) * soft; line[i] = lp; }
  const gap = Math.max(1, Math.floor(len * pick)), comb = line.slice(); for (let i = 0; i < len; i++) line[i] = comb[i] - comb[(i + gap) % len];
  let mean = 0; for (let i = 0; i < len; i++) mean += line[i] / len; for (let i = 0; i < len; i++) line[i] -= mean;
  const g = 10 ** (-3 / (t60 * f)); let p = 0, last = 0, held = 0;
  for (let i = 0; i < n; i++) {
    const next = (p + 1) % (len + 1), v = line[next] * (1 - frac) + line[p] * frac; void held;
    const y = (v * (1 - damp) + last * damp) * g; last = v; x[i] = v; line[p] = y; p = next;
  }
  const fade = Math.min(n, 3000); for (let i = 0; i < fade; i++) x[n - 1 - i] *= i / fade;
  return x;
}
const PLUCK = {
  harp: { pan: -0.55, gain: 0.5, send: 0.5, make: (f, v, r) => filter(peak(string(f, r, { t60: 4.5 * (220 / f) ** 0.35, pick: 0.42, soft: 0.18 + 0.4 * v, damp: 0.42, seconds: Math.min(4, 5 * (220 / f) ** 0.4) })), 'pk', 260, 1, 3) },
  guitar: { pan: 0.05, gain: 1.25, send: 0.22, make: (f, v, r) => {
    const x = string(f, r, { t60: 3.1 * (200 / f) ** 0.3, pick: 0.17, soft: 0.35 + 0.5 * v, damp: 0.32, seconds: 2.6 });
    add(x, burst(0.03, 0.006, r, [['bp', 2600, 1]]), 0.5 * v); filter(x, 'pk', 105, 3, 4); filter(x, 'pk', 215, 3, 4); filter(x, 'pk', 420, 2, 2); return peak(x);
  } },
  piano: { pan: 0, gain: 0.62, send: 0.36, wide: true, make: (f, v, r) => {
    const B = 0.00028 * (f / 220) ** 1.1, parts = [], life = 5.5 * (150 / f) ** 0.55;
    for (let n = 1; n < 40 && f * n < 12000; n++) {
      const fn = f * n * Math.sqrt(1 + B * n * n), a = n ** -1.05 * roll(f * n, 500 + 3600 * v ** 1.4, 2) * (0.25 + Math.abs(Math.sin(Math.PI * n / 7.6)));
      for (const d of [-0.00022, 0.00026]) { parts.push([fn * (1 + d * (0.6 + r())), a * 0.42, life * 0.28 / (1 + 0.05 * n)]); parts.push([fn * (1 + d * 1.3), a * 0.13, life / (1 + 0.09 * n)]); }
    }
    const x = modal(parts, Math.min(6, life * 1.6), r); return peak(add(x, burst(0.08, 0.012, r, [['bp', 380, 0.8]]), 0.35 * v * Math.max(...x.slice(0, 2000))));
  } },
  celesta: { pan: 0.25, gain: 0.36, send: 0.62, make: (f, v, r) => peak(modal([[f, 1, 1.2], [f * 2.0, 0.2, 0.7], [f * 4.02, 0.35 * v, 0.3], [f * 8.1, 0.1 * v, 0.09]], 3.4, r)) },
  glock: { pan: 0.35, gain: 0.26, send: 0.6, make: (f, v, r) => peak(modal([[f, 1, 1.5], [f * 2.756, 0.4 * v, 0.5], [f * 5.404, 0.2 * v, 0.16]], 4, r)) },
  tube: { pan: 0.45, gain: 0.5, send: 0.7, make: (f, v, r) => peak(modal([[f * 0.5, 0.18, 3], [f, 0.55, 3.6], [f * 1.003, 0.3, 3.2], [f * 1.5, 0.5, 2.6], [f * 2.09, 0.6, 2], [f * 2.72, 0.42 * v, 1.4], [f * 3.4, 0.3 * v, 1], [f * 4.2, 0.2 * v, 0.6], [f * 5.1, 0.12 * v, 0.3]], 7, r)) },
  marimba: { pan: 0.3, gain: 0.5, send: 0.4, make: (f, v, r) => peak(add(modal([[f, 1, 0.42], [f * 3.93, 0.28 * v, 0.1], [f * 9.2, 0.1 * v, 0.03]], 1.6, r), burst(0.02, 0.004, r, [['bp', 1500, 1]]), 0.4)) },
  pizz: { pan: 0, gain: 0.5, send: 0.4, wide: true, make: (f, v, r) => {
    const x = new Float32Array(SR); for (let k = 0; k < 5; k++) add(x, string(f * (1 + (r() - 0.5) * 0.006), r, { t60: 0.6 * (200 / f) ** 0.2, pick: 0.3, soft: 0.1 + 0.25 * v, damp: 0.45, seconds: 0.8 }), 1, Math.floor(r() * 0.018 * SR));
    filter(x, 'pk', 300, 1.5, 3); return peak(x);
  } },
  legno: { pan: -0.1, gain: 0.4, send: 0.45, wide: true, make: (f, v, r) => {
    const x = new Float32Array(SR / 2); for (let k = 0; k < 9; k++) { const at = Math.floor(r() * 0.05 * SR); add(x, burst(0.06, 0.007, r, [['bp', 1700 + r() * 1700, 3]]), 1.4, at); add(x, modal([[f * (1 + (r() - 0.5) * 0.01), 0.2, 0.06], [f * 2, 0.1, 0.04]], 0.3, r), 1, at); }
    return peak(x);
  } },
  moog: { pan: 0, gain: 0.5, send: 0.12, make: (f, v, r) => synth(f, 0.34, 220 + f * 1.5, 2600 * v + 500, 0.075, 3.2, r) },
  seq: { pan: 0.25, gain: 0.34, send: 0.3, make: (f, v, r) => synth(f, 0.42, 380 + f, 3400 * v + 600, 0.1, 2.4, r) },
};
function synth(f, seconds, base, sweep, decay, q, r) {
  const n = Math.floor(seconds * SR), x = new Float32Array(n), d = 1.004; let p = r(), o = r(), l1 = 0, b1 = 0, l2 = 0, b2 = 0;
  const saw = (t, dt) => { let y = 2 * t - 1; if (t < dt) { const k = t / dt; y -= k + k - k * k - 1; } else if (t > 1 - dt) { const k = (t - 1) / dt; y -= k * k + k + k + 1; } return y; };
  for (let i = 0; i < n; i++) {
    p += f / SR; if (p >= 1) p--; o += f * d / SR; if (o >= 1) o--;
    const v = 0.5 * (saw(p, f / SR) + saw(o, f * d / SR)), g = 2 * Math.sin(Math.PI * Math.min(9000, base + sweep * Math.exp(-i / (decay * SR))) / (SR * 2) );
    for (let k = 0; k < 2; k++) { l1 += g * b1; b1 += g * (v - l1 - b1 / q); l2 += g * b2; b2 += g * (l1 - l2 - b2); }
    x[i] = l2 * Math.min(1, i / 60) * Math.min(1, (n - i) / 2500);
  }
  return peak(x);
}
const inharmonic = (count, lo, hi, r, amp, decay, rise) => Array.from({ length: count }, () => { const f = lo * (hi / lo) ** r(); return [f, amp(f) * (0.4 + r()), decay(f) * (0.6 + 0.8 * r()), rise ? rise(f) : 0]; });
const crowd = (count, late, one, seconds, r) => { const x = new Float32Array(Math.floor(seconds * SR)); for (let k = 0; k < count; k++) add(x, one(k), 0.7 + 0.5 * r(), Math.floor(r() * late * SR)); return peak(x); };
const DRUM = {
  taiko: { pan: 0, gain: 0.85, send: 0.4, wide: true, make: (v, r) => crowd(4, 0.016, () => { const x = thud(58 + r() * 9, 0.9 + v * 0.5, 0.028, 0.3, 1.5); add(x, thud(104 + r() * 12, 0.5, 0.02, 0.13, 0.6), 0.45); add(x, burst(0.2, 0.028, r, [['lp', 700 + 2200 * v]]), 0.55 * v); return x; }, 1.6, r) },
  odaiko: { pan: 0, gain: 1.0, send: 0.5, wide: true, make: (v, r) => crowd(3, 0.012, () => { const x = thud(41 + r() * 4, 1.2, 0.04, 0.75, 3); add(x, thud(74, 0.6, 0.03, 0.3, 1), 0.5); add(x, burst(0.3, 0.05, r, [['lp', 500 + 1600 * v]]), 0.5 * v); return x; }, 3, r) },
  low: { pan: 0.1, gain: 0.75, send: 0.4, wide: true, make: (v, r) => crowd(3, 0.012, () => { const x = thud(98 + r() * 14, 0.5, 0.02, 0.17, 0.8); add(x, burst(0.12, 0.018, r, [['bp', 900 + 900 * v, 0.7]]), 0.6 * v); return x; }, 0.9, r) },
  gran: { pan: 0.25, gain: 0.95, send: 0.55, make: (v, r) => { const x = thud(38, 0.5, 0.05, 0.8, 3.2); add(x, thud(61, 0.3, 0.04, 0.45, 2), 0.5); add(x, burst(0.4, 0.06, r, [['lp', 260 + 700 * v]]), 0.6 * v); return peak(x); } },
  snare: { pan: 0.18, gain: 0.62, send: 0.42, wide: true, make: (v, r) => crowd(3, 0.009, () => { const x = burst(0.35, 0.05 + 0.05 * v, r, [['hp', 1300], ['pk', 4200, 0.8, 4], ['lp', 9500]]); add(x, thud(196 + r() * 12, 0.3, 0.01, 0.05, 0.3), 0.9); return x; }, 0.4, r) },
  ghost: { pan: 0.18, gain: 0.5, send: 0.42, wide: true, make: (v, r) => crowd(2, 0.01, () => burst(0.12, 0.022, r, [['hp', 1500], ['lp', 7500]]), 0.2, r) },
  crash: { pan: 0.2, gain: 0.62, send: 0.42, wide: true, make: (v, r) => {
    const x = modal(inharmonic(130, 320, 13000, r, f => (f / 3000) ** 0.1 * 0.05, f => 1.7 * (1500 / f) ** 0.45), 4.5, r);
    add(x, burst(4, 0.85, r, [['hp', 3000], ['lp', 11000]]), 0.5); add(x, burst(1, 0.14, r, [['hp', 5000]]), 0.5); return peak(x);
  } },
  tam: { pan: 0.4, gain: 0.7, send: 0.6, wide: true, make: (v, r) => peak(modal(inharmonic(120, 62, 3800, r, f => (120 / f) ** 0.45, f => 4.5 * (150 / f) ** 0.5, f => f > 350 ? 0.28 * v : 0.02), 9, r)) },
  anvil: { pan: -0.35, gain: 0.42, send: 0.5, make: (v, r) => peak(modal([[1130, 0.6, 0.5], [1874, 0.8, 0.42], [2960, 1, 0.3], [3710, 0.7, 0.24], [5230, 0.6, 0.15], [7400, 0.5, 0.08], [9100, 0.4, 0.05]], 1.8, r)) },
  tri: { pan: 0.35, gain: 0.12, send: 0.6, make: (v, r) => peak(modal([[1620, 0.2, 1.4], [4030, 0.6, 1.7], [5410, 1, 1.4], [6790, 0.6, 1], [8900, 0.6, 0.8], [11800, 0.3, 0.5]], 3.5, r)) },
  dum: { pan: -0.12, gain: 0.72, send: 0.3, make: (v, r) => peak(add(add(thud(76, 0.7, 0.02, 0.24, 1), thud(131, 0.2, 0.02, 0.1, 0.4), 0.35), burst(0.08, 0.012, r, [['lp', 1500]]), 0.5 * v)) },
  tek: { pan: -0.08, gain: 0.6, send: 0.3, make: (v, r) => peak(add(modal([[392, 0.5, 0.05], [741, 0.7, 0.045], [1180, 0.5, 0.03], [2210, 0.3, 0.02]], 0.35, r), burst(0.08, 0.012, r, [['bp', 3000, 0.7]]), 1.3)) },
  ka: { pan: 0.05, gain: 0.5, send: 0.3, make: (v, r) => peak(add(modal([[470, 0.4, 0.03], [905, 0.5, 0.028]], 0.2, r), burst(0.06, 0.008, r, [['bp', 3900, 0.8]]), 1.2)) },
  shaker: { pan: 0.4, gain: 0.3, send: 0.25, make: (v, r) => { const x = noise(Math.floor(0.09 * SR), r); filter(x, 'hp', 5200); filter(x, 'lp', 11500); for (let i = 0; i < x.length; i++) { const t = i / x.length; x[i] *= Math.sin(Math.PI * t ** 0.6) ** 2; } return peak(x); } },
  palma: { pan: -0.3, gain: 0.75, send: 0.3, wide: true, make: (v, r) => crowd(3, 0.012, () => burst(0.12, 0.011, r, [['bp', 1150 + r() * 900, 1.3], ['pk', 2600, 1, 4]]), 0.2, r) },
  castanet: { pan: 0.4, gain: 0.7, send: 0.4, make: (v, r) => peak(modal([[2150, 1, 0.018], [3320, 0.8, 0.014], [4900, 0.4, 0.008]], 0.12, r)) },
  cajon: { pan: -0.05, gain: 0.6, send: 0.25, make: (v, r) => peak(add(thud(84, 0.6, 0.015, 0.12, 0.6), burst(0.12, 0.02, r, [['lp', 2400]]), 0.4 * v)) },
  heart: { pan: 0, gain: 0.9, send: 0.25, make: (v, r) => filter(peak(thud(44, 0.6, 0.03, 0.16, 0.8)), 'lp', 180) },
  boom: { pan: 0, gain: 1.0, send: 0.45, make: (v, r) => { const x = thud(33, 1.4, 0.09, 1.3, 5); add(x, burst(1.2, 0.22, r, [['lp', 420]]), 0.8 * v); return peak(x); } },
  bowl: { pan: -0.3, gain: 0.3, send: 0.8, make: (v, r) => peak(modal([[311, 1, 4], [312.3, 0.8, 4], [846, 0.5, 2.5], [1590, 0.25, 1.4], [2480, 0.12, 0.8]], 9, r)) },
};

// ---------------------------------------------------------------- FFT and the hall
function fft(re, im, inverse) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const cs = new Float64Array(n / 2), sn = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i++) { cs[i] = Math.cos(TAU * i / n); sn[i] = (inverse ? 1 : -1) * Math.sin(TAU * i / n); }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) for (let k = 0, t = 0; k < half; k++, t += step) {
      const a = i + k, b = a + half, x = re[b] * cs[t] - im[b] * sn[t], y = re[b] * sn[t] + im[b] * cs[t];
      re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const HALLS = { hall: [2.7, 0.024, 1], cathedral: [5.2, 0.038, 0.8], chamber: [1.25, 0.012, 1.1], void: [7.5, 0.05, 0.55] };
function impulse(kind, r) {
  const [rt, pre, bright] = HALLS[kind], n = Math.floor((rt * 1.15 + pre) * SR), out = [];
  for (let ch = 0; ch < 2; ch++) {
    const x = new Float32Array(n);
    // Each band dies away at its own rate: the top goes first, as air takes it.
    for (const [lo, hi, share, g] of [[40, 220, 1.12, 0.85], [220, 900, 1.05, 1], [900, 2800, 0.88, 0.85], [2800, 6500, 0.55 * bright, 0.6], [6500, 12000, 0.3 * bright, 0.35]]) {
      const b = noise(n, r); filter(b, 'hp', lo); filter(b, 'lp', hi); const tau = rt * share / 6.91;
      for (let i = 0; i < n; i++) { const t = i / SR - pre; x[i] += t < 0 ? 0 : b[i] * g * Math.exp(-t / tau) * Math.min(1, 0.25 + t / 0.045); }
    }
    for (let k = 0; k < 14; k++) { const at = Math.floor((pre * 0.4 + 0.006 + 0.0062 * k ** 1.35 + r() * 0.004) * SR); if (at < n) x[at] += (r() < 0.5 ? -1 : 1) * 2.4 / (1 + k * 0.55); }
    let e = 0; for (const v of x) e += v * v; e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) x[i] *= e;
    out.push(x);
  }
  return out;
}
function convolve(L, R, ir) {
  let n = 1; while (n < L.length + ir[0].length) n <<= 1;
  const a = new Float64Array(n), b = new Float64Array(n), h = new Float64Array(n), g = new Float64Array(n);
  a.set(L); b.set(R); h.set(ir[0]); g.set(ir[1]); fft(a, b); fft(h, g);
  for (let i = 0; i <= n / 2; i++) {
    const j = (n - i) & (n - 1), split = (re, im) => [(re[i] + re[j]) / 2, (im[i] - im[j]) / 2, (im[i] + im[j]) / 2, (re[j] - re[i]) / 2];
    const [lr, li, rr, ri] = split(a, b), [hr, hi, gr, gi] = split(h, g);
    const xr = lr * hr - li * hi, xi = lr * hi + li * hr, yr = rr * gr - ri * gi, yi = rr * gi + ri * gr;
    a[i] = xr - yi; b[i] = xi + yr; a[j] = xr + yi; b[j] = yr - xi;
  }
  fft(a, b, true);
  return [a, b];
}

export { filter, noise, modal, impulse, convolve, master };
// ---------------------------------------------------------------- the score
export class Piece {
  constructor({ bpm, tempo, beats, seed = 1, hall = 'hall', wet = 1, tail = 4, loud = -16 }) {
    Object.assign(this, { beats, hall, wet, loud, rand: rng(seed), phrases: [], hits: [], cache: new Map() });
    const points = tempo || [[0, bpm]]; this.map = [0.15];
    for (let i = 0; i < (beats + 40) * 32; i++) this.map.push(this.map[i] + 60 / interp(points, i / 32) / 32);
    this.size = Math.ceil((this.t(beats) + tail) * SR);
  }
  t(beat) { const x = Math.max(0, beat) * 32, i = Math.min(this.map.length - 2, Math.floor(x)); return this.map[i] + (this.map[i + 1] - this.map[i]) * (x - i); }
  // "D4/1.5 r/1 A4/2!" : pitch/beats, r a rest, ! an accent.
  parse(text) { return text.trim().split(/\s+/).filter(w => w !== '|').map(w => { const [p, d] = w.replace('!', '').split('/'); return { m: p === 'r' ? null : midi(p), d: Number(d ?? 1), hard: w.endsWith('!') }; }); }
  // One melodic line on one instrument. vel is loudness 0 to 1; dyn is [[beat, factor]...] from the start of the line.
  line(names, text, at, o = {}) {
    for (const name of [].concat(names)) {
      const notes = []; let b = at;
      for (const { m, d, hard } of typeof text === 'string' ? this.parse(text) : text) {
        if (m !== null) notes.push({ b0: b, b1: b + d, m: m + (o.up || 0), v: (o.vel ?? 0.6) * (hard ? 1.3 : 1) });
        b += d;
      }
      if (notes.length) this.phrases.push({ name, notes, at, o });
    }
    return this;
  }
  // Chords as [["D3 A3 F4", beats]...]: each voice becomes a line of its own, low to high, given to names in turn.
  chords(names, list, at, o = {}) {
    const voices = Math.max(...list.map(([c]) => c.split(' ').length));
    for (let v = 0; v < voices; v++) {
      const text = [];
      for (const [c, d] of list) {
        const p = c.split(' ')[v], m = !p || p === '-' ? null : midi(p), last = text[text.length - 1];
        if (last && last.m === m && !o.again) last.d += d; else text.push({ m, d });
      }
      this.line(Array.isArray(names) ? names[Math.min(v, names.length - 1)] : names, text, at, o);
    }
    return this;
  }
  // A figure over chords: `figure` indexes the chord's notes (null rests), one every `step` beats.
  figure(names, list, figure, step, at, o = {}) {
    const text = []; let k = 0;
    for (const [c, d] of list) {
      const p = c.split(' ').map(midi), count = Math.round(d / step); if (o.restart) k = 0;
      for (let i = 0; i < count; i++, k++) { const f = figure[k % figure.length], q = f === null ? null : Math.floor(f / p.length); text.push({ m: f === null ? null : p[f - q * p.length] + 12 * q, d: step, hard: o.accent ? o.accent.includes(k % (o.bar || figure.length)) : false }); }
    }
    return this.line(names, text, at, o);
  }
  hit(name, beat, vel = 0.7, o = {}) { this.hits.push({ kind: 'drum', name, beat, vel, o }); return this; }
  // A pattern string, one character per step: 1-9 loudness, . silence.
  beat(name, pattern, step, at, o = {}) {
    const p = pattern.replace(/\s/g, ''), times = o.times || 1;
    for (let k = 0; k < times; k++) for (let i = 0; i < p.length; i++) if (p[i] !== '.') this.hit(name, at + (k * p.length + i) * step, Number(p[i]) / 9 * (o.vel ?? 1), o);
    return this;
  }
  pluck(name, text, at, o = {}) {
    let b = at; for (const { m, d, hard } of typeof text === 'string' ? this.parse(text) : text) { if (m !== null) this.hits.push({ kind: 'pluck', name, m: m + (o.up || 0), beat: b, vel: (o.vel ?? 0.6) * (hard ? 1.35 : 1) * interp(o.dyn, b - at), o }); b += d; } return this;
  }
  pluckFigure(name, list, figure, step, at, o = {}) { const keep = this.line; this.line = (n, text, a, q) => this.pluck(n, text, a, q); this.figure(name, list, figure, step, at, o); this.line = keep; return this; }
  timp(text, at, o = {}) { let b = at; for (const { m, d, hard } of this.parse(text)) { if (m !== null) this.hits.push({ kind: 'timp', name: 'timp', m, beat: b, vel: Math.min(1, (o.vel ?? 0.7) * (hard ? 1.3 : 1)), o }); b += d; } return this; }
  roll(kind, at, beats, from, to, o = {}) { const rate = o.rate || 15, t0 = this.t(at), t1 = this.t(at + beats), n = Math.max(2, Math.round((t1 - t0) * rate)); for (let i = 0; i < n; i++) { const x = i / n; this.hits.push({ kind: o.note ? 'timp' : 'drum', name: o.note ? 'timp' : kind, m: o.note && midi(o.note), time: t0 + (t1 - t0) * x, vel: (from + (to - from) * x * x) * (0.9 + 0.2 * this.rand()), o }); } return this; }
  swell(at, beats, vel = 0.6) { this.hits.push({ kind: 'swell', beat: at, end: at + beats, vel, o: {} }); return this; }
  riser(at, beats, vel = 0.5) { this.hits.push({ kind: 'riser', beat: at, end: at + beats, vel, o: {} }); return this; }

  clashes() {
    // Semitone rubs between held notes, for checking a score that nobody has heard yet.
    const held = this.phrases.filter(p => !p.o.rub && !['stac', 'trem'].includes(p.o.art)).flatMap(p => p.notes.filter(n => n.b1 - n.b0 >= 0.75).map(n => ({ ...n, name: p.name })));
    const out = new Set();
    for (const a of held) for (const b of held) { const gap = Math.abs(a.m - b.m), over = Math.min(a.b1, b.b1) - Math.max(a.b0, b.b0); if (a.m < b.m && (gap === 1 || gap === 13) && over >= 0.75) out.add(`beat ${Math.max(a.b0, b.b0)}: ${a.name} ${a.m} / ${b.name} ${b.m} (${over})`); }
    return [...out];
  }

  render() {
    const n = this.size, dry = [new Float32Array(n), new Float32Array(n)], wet = [new Float32Array(n), new Float32Array(n)], stems = {};
    const place = (buf, right, start, gain, pan, send, name) => {
      const l = Math.cos((clamp(pan, -1, 1) + 1) * Math.PI / 4) * gain, r = Math.sin((clamp(pan, -1, 1) + 1) * Math.PI / 4) * gain; let e = 0, w = 0, top = 0;
      for (let i = Math.max(0, -start); i < buf.length && i + start < n; i++) { const a = buf[i] * l, b = (right || buf)[i] * r, j = i + start; dry[0][j] += a; dry[1][j] += b; wet[0][j] += a * send; wet[1][j] += b * send; e += a * a + b * b; w += (a * a + b * b - w) / 2200; if (w > top) top = w; }
      const was = stems[name] || [0, 0]; stems[name] = [was[0] + e, Math.max(was[1], top)];
    };
    for (const p of this.phrases) this.play(p, place);
    for (const h of this.hits) this.strike(h, place);
    const [wl, wr] = convolve(wet[0], wet[1], impulse(this.hall, rng(4242)));
    for (let i = 0; i < n; i++) { dry[0][i] += wl[i] * this.wet * 1.15; dry[1][i] += wr[i] * this.wet * 1.15; }
    for (const x of dry) { filter(x, 'hp', 28); filter(x, 'ls', 130, 0.7, -1); filter(x, 'hs', 5500, 0.7, 1.5); }
    const dB = x => Math.round(10 * Math.log10(x + 1e-12)); this.stems = Object.fromEntries(Object.entries(stems).sort((a, b) => b[1][1] - a[1][1]).map(([k, [sum, top]]) => [k, `${dB(top)}(${dB(sum / n)})`]));
    return master(dry, this.loud);
  }

  play({ name, notes, at, o }, place) {
    const spec = SUSTAIN[name]; if (!spec) throw new Error(`no instrument ${name}`);
    const r = this.rand, art = o.art || 'leg', vowel = o.vowel || 'ah', count = o.solo ? 1 : spec.n, key = spec.voice ? `${name}:${vowel}` : name;
    if (spec.voice && !spec[vowel]) spec[vowel] = { amp: spec.voice(vowel) };
    const tone = spec.voice ? spec[vowel] : spec, short = art === 'stac', hard = art === 'marc' || short;
    const ev = notes.map(q => ({ t0: this.t(q.b0), t1: this.t(q.b1), b0: q.b0, b1: q.b1, m: q.m, v: q.v }));
    const start = ev[0].t0 - 0.08, atk = (o.atk ?? spec.atk) * (hard ? 0.35 : 1), rel = (o.rel ?? spec.rel) * (short ? 0.55 : 1), size = Math.ceil((ev[ev.length - 1].t1 - start + rel * 7 + 0.1) * SR), blocks = Math.ceil(size / CR);
    const L = new Float32Array(blocks * CR + 1), R = new Float32Array(blocks * CR + 1), env = new Float32Array(blocks + 1), dt = CR / SR;
    const ka = 1 - Math.exp(-dt / (atk * 0.5)), kr = 1 - Math.exp(-dt / rel), glide = o.glide ?? spec.glide ?? 0.02, kg = 1 - Math.exp(-dt / glide);
    // The line's own shape, by beat, worked out once for all the players.
    const shape = new Float32Array(blocks + 1), bend = o.bend ? new Float32Array(blocks + 1) : null;
    { let b = 0; for (let c = 0; c <= blocks; c++) { const t = start + c * dt; while (b < this.map.length - 2 && this.map[b + 1] < t) b++; const beat = b / 32 - at; shape[c] = interp(o.dyn, beat); if (bend) bend[c] = interp(o.bend, beat); } }
    for (let p = 0; p < count; p++) {
      const late = (r() + r() - 1) * spec.jit * 1.4, cents = (r() + r() - 1) * spec.det * 1.3, seat = count > 1 ? spec.spread * (p / (count - 1) - 0.5) : 0, pl = Math.cos((clamp(seat, -1, 1) + 1) * Math.PI / 4) * 1.414, pr = Math.sin((clamp(seat, -1, 1) + 1) * Math.PI / 4) * 1.414;
      const rate = spec.vib[0] * (0.92 + 0.16 * r()), depth = spec.vib[1] * (0.75 + 0.5 * r()) * (o.vib ?? 1), bow = 10.5 + 3.5 * r();
      let idx = 0, lev = 0, pit = ev[0].m + (spec.scoop || 0), ph = r() * TS, vp = r() * TAU, drift = 0, wob = 0, stroke = r(), a0 = 0, b0 = 0, i0 = 0;
      for (let c = 0; c < blocks; c++) {
        const t = start + c * dt - late;
        while (idx + 1 < ev.length && t >= ev[idx + 1].t0) { idx++; if (ev[idx].t0 - ev[idx - 1].t1 > 0.03 || hard) pit = ev[idx].m + (spec.scoop || 0) * (ev[idx].v > 0.5 ? 1 : 0.5); }
        const e = ev[idx], tt = t - e.t0, dur = e.t1 - e.t0; let goal = 0;
        const long = short ? Math.min(dur * 0.7, o.len || 0.13) : art === 'marc' ? dur * 0.88 : dur;
        if (tt >= 0 && tt < long) {
          goal = e.v * shape[c];
          if (short) goal *= 1.25 * Math.exp(-tt / 0.16);
          else if (art === 'marc') goal *= 0.72 + 0.5 * Math.exp(-tt / 0.16);
          else if (art === 'sfz') goal *= 0.35 + 0.75 * Math.exp(-tt / 0.12) + 0.75 * (tt / dur) ** 2;
          else if (art === 'cresc') goal *= 0.12 + 0.88 * (tt / dur) ** 1.6;
          else if (idx && tt < 0.05 && ev[idx].t0 - ev[idx - 1].t1 < 0.03) goal *= 0.55;
          else goal *= 0.93 + 0.1 * Math.sin(Math.PI * Math.min(1, tt / dur));
          if (art === 'trem') { stroke += dt * bow; if (stroke > 1) stroke -= 1; goal *= 0.35 + 0.95 * Math.abs(1 - 2 * stroke); }
        }
        lev += (goal - lev) * (goal > lev ? ka : kr); pit += (e.m - pit) * kg;
        vp += TAU * rate * dt; drift += (r() - 0.5) * 1.1 - drift * 0.012; wob += (r() - 0.5) * 0.05 - wob * 0.03;
        const swing = Math.sin(vp), v = depth * clamp((tt - spec.vib[2]) / 0.35, 0, 1) * swing, m = pit + (v + cents + drift) / 100 + (bend ? bend[c] : 0);
        const inc = hz(m) * (spec.sub || 1) * TS / SR, bright = clamp(spec.flat ?? lev * (o.bright ?? 1), 0, 0.999) * (LEVELS - 1), amp = lev ** 1.25 * (1 + wob) * (1 + (spec.trem || 0) * swing * clamp((tt - 0.2) * 3, 0, 1));
        if (!c) { i0 = inc; b0 = bright; }
        if (!p) env[c] = lev;
        if (amp > 1e-5 || a0 > 1e-5) {
          const set = tableSet(key, spec.sub ? { amp: tone.amp, sub: spec.sub } : tone, m, spec.voice ? p % 3 : 0), l = Math.min(LEVELS - 2, Math.floor(b0)), A = set[l], B = set[l + 1];
          let w = b0 - l, a = a0, q = i0; const dw = (bright - b0) / CR, da = (amp - a0) / CR, dq = (inc - i0) / CR;
          for (let i = c * CR, end = i + CR; i < end; i++) {
            const k = ph | 0, f = ph - k, k1 = (k + 1) & (TS - 1), x = A[k] + (A[k1] - A[k]) * f, y = B[k] + (B[k1] - B[k]) * f, s = (x + (y - x) * w) * a;
            L[i] += s * pl; R[i] += s * pr; ph += q; if (ph >= TS) ph -= TS; w += dw; a += da; q += dq;
          }
        }
        a0 = amp; b0 = bright; i0 = inc;
      }
    }
    const k = 1 / Math.sqrt(count); for (let i = 0; i < L.length; i++) { L[i] *= k; R[i] *= k; }
    if (spec.air) for (const x of [L, R]) {
      const h = noise(x.length, r); filter(h, 'bp', spec.air[1], 0.6);
      for (let i = 0; i < x.length - 1; i++) x[i] += h[i] * env[(i / CR) | 0] * spec.air[0] * 3 * (o.air ?? 1);
    }
    if (o.syl) for (const e of ev) { const s = burst(0.09, o.syl === 's' ? 0.035 : 0.012, r, o.syl === 's' ? [['hp', 4200], ['lp', 9000]] : [['bp', o.syl === 'k' ? 1900 : 3300, 0.8]]), j = Math.floor((e.t0 - start - (o.syl === 's' ? 0.05 : 0.008)) * SR); add(L, s, 0.5 * e.v, Math.max(0, j)); add(R, s, 0.5 * e.v, Math.max(0, j + 90)); }
    for (const [f, q, dB] of spec.body || []) { filter(L, 'pk', f, q, dB); filter(R, 'pk', f, q, dB); }
    if (spec.drive) for (const x of [L, R]) { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * spec.drive) / Math.sqrt(spec.drive); filter(x, 'lp', 5200); }
    place(L, R, Math.round(start * SR), 0.16 * spec.gain * (o.gain ?? 1), o.pan ?? spec.pan, spec.send * (o.send ?? 1), name);
  }

  strike({ kind, name, m, beat, end, time, vel, o }, place) {
    const r = this.rand, at = time ?? this.t(beat); vel = clamp(vel, 0.02, 1);
    if (kind === 'swell' || kind === 'riser') {
      const secs = this.t(end) - at, n = Math.floor((secs + (kind === 'swell' ? 2.2 : 0.05)) * SR), a = noise(n, r), b = noise(n, r);
      for (const x of [a, b]) {
        if (kind === 'swell') { const low = x.slice(); filter(low, 'bp', 1500, 0.5); filter(x, 'hp', 3500); filter(x, 'lp', 10500); add(x, low, 0.35); for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= t < secs ? (t / secs) ** 2.6 : Math.exp(-(t - secs) / 0.7); } }
        else { let y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const t = Math.min(1, i / SR / secs), g = 2 * Math.sin(Math.PI * (200 + 5200 * t * t) / SR / 1); y1 += g * y2; y2 += g * (x[i] - y1 - y2 * 0.55); x[i] = y2 * t * t * 0.6 * Math.min(1, (n - i) / 1500); } }
      }
      return place(a, b, Math.round(at * SR), 0.24 * vel, 0, 0.4, kind);
    }
    const spec = kind === 'pluck' ? PLUCK[name] : kind === 'timp' ? { pan: 0.12, gain: 0.8, send: 0.55 } : DRUM[name]; if (!spec) throw new Error(`no ${kind} ${name}`);
    const layer = Math.ceil(vel * 4) / 4, take = Math.floor(r() * 3), key = `${kind}${name}${m}|${layer}|${take}`; let x = this.cache.get(key);
    if (!x) {
      if (kind === 'pluck') x = spec.make(hz(m), layer, r);
      else if (kind === 'timp') { const f = hz(m); x = peak(add(add(modal([[f * 1.504, 0.6, 0.75], [f * 1.99, 0.42, 0.55], [f * 2.44, 0.26 * layer, 0.35], [f * 2.9, 0.18 * layer, 0.24]], 3, r), thud(f, 0.05, 0.05, 1.05, 3), 1.1), burst(0.12, 0.018, r, [['lp', 500 + 1500 * layer]]), 0.9 * layer)); }
      else x = spec.make(layer, r);
      this.cache.set(key, x);
    }
    let y = x, right = null;
    if (o.len) { const n = Math.min(x.length, Math.floor(o.len * SR)); y = x.slice(0, n); const f = Math.min(n, 2600); for (let i = 0; i < f; i++) y[n - 1 - i] *= i / f; }
    if (spec.wide) { const d = 170 + Math.floor(r() * 60); right = new Float32Array(y.length); right.set(y.subarray(0, y.length - d), d); for (let i = 0; i < d; i++) right[i] = y[i] * 0.5; }
    let pan = o.pan ?? spec.pan; if (o.keys) pan = clamp((m - 62) / 45, -0.6, 0.6);
    place(y, right, Math.round((at + (o.tight ? 0 : (r() - 0.5) * 0.009)) * SR), (kind === 'pluck' ? 0.48 : 0.5) * spec.gain * vel ** 1.3 * (o.gain ?? 1), pan, spec.send * (o.send ?? 1), name);
  }
}

// ---------------------------------------------------------------- mastering: K-weighted loudness, then a look-ahead limiter
export function loudness(ch) {
  const w = ch.map(x => { const y = Float32Array.from(x); filter(y, 'hs', 1680, 0.71, 4); filter(y, 'hp', 38, 0.5); return y; }), win = Math.floor(0.4 * SR), hop = Math.floor(0.1 * SR), p = [];
  for (let i = 0; i + win < w[0].length; i += hop) { let e = 0; for (const y of w) for (let k = i; k < i + win; k += 2) e += y[k] * y[k]; p.push(e / (win / 2)); }
  const L = x => -0.691 + 10 * Math.log10(x + 1e-12), mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
  const loud = p.filter(x => L(x) > -70), gate = L(mean(loud)) - 10; return L(mean(loud.filter(x => L(x) > gate)));
}
function master(ch, target) {
  const top = 0.86, look = Math.floor(0.004 * SR);
  for (let pass = 0; pass < 3; pass++) {
    const g = 10 ** ((target - loudness(ch)) / 20), n = ch[0].length, need = new Float32Array(n); for (const x of ch) for (let i = 0; i < n; i++) x[i] *= g;
    for (let i = 0; i < n; i++) { const a = Math.max(Math.abs(ch[0][i]), Math.abs(ch[1][i])); need[i] = a > top ? top / a : 1; }
    // Hold the least gain needed over the look-ahead, ease back over a tenth of a second.
    let hold = 1; const back = 1 - Math.exp(-1 / (0.1 * SR)), down = 1 - Math.exp(-1 / (0.0009 * SR)), q = []; let gain = 1;
    for (let i = 0; i < n; i++) {
      const j = i + look; if (j < n) { while (q.length && need[q[q.length - 1]] >= need[j]) q.pop(); q.push(j); } while (q.length && q[0] < i) q.shift(); hold = q.length ? need[q[0]] : 1;
      gain += (hold - gain) * (hold < gain ? down : back); ch[0][i] = clamp(ch[0][i] * gain, -0.89, 0.89); ch[1][i] = clamp(ch[1][i] * gain, -0.89, 0.89);
    }
  }
  const n = ch[0].length, fade = Math.floor(1.5 * SR); for (const x of ch) for (let i = 0; i < fade; i++) x[n - 1 - i] *= (i / fade) ** 1.5;
  return ch;
}
export function wav(ch) {
  const n = ch[0].length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) b.writeInt16LE(Math.round(clamp(ch[c][i] + (Math.random() - Math.random()) / 65536, -1, 1) * 32767), 44 + i * 4 + c * 2);
  return b;
}
