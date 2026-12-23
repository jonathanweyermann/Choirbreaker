// An electronic studio to go with the orchestra: band-limited oscillators run at twice the sample rate through resonant
// filters and overdrive, a plucked-string guitar into a modelled amplifier, layered drums, and a mixer with ducking under
// the kick, echo, two reverbs and glue. Everything is written in sixteenth-note steps, like the game's own tracks.
import { SR, rng, midi, filter, noise, modal, impulse, convolve, master, Piece } from './orchestra.mjs';
const TAU = Math.PI * 2, OS = SR * 2, hz = m => 440 * 2 ** ((m - 69) / 12), clamp = (x, a, b) => x < a ? a : x > b ? b : x, buf = n => new Float32Array(Math.ceil(n));

// ---------------------------------------------------------------- twice the rate and back, so distortion does not fold down
const FIR = (() => { const n = 63, h = new Float32Array(n), c = 31; let s = 0; for (let i = 0; i < n; i++) { const x = i - c, w = 0.42 - 0.5 * Math.cos(TAU * i / 62) + 0.08 * Math.cos(2 * TAU * i / 62); h[i] = (x ? Math.sin(Math.PI * x * 0.47) / (Math.PI * x) : 0.47) * w; s += h[i]; } return h.map(v => v / s); })();
function down2(x) { const n = x.length >> 1, y = buf(n); for (let i = 0; i < n; i++) { let a = 0; for (let k = 0, j = 2 * i + 31; k < 63; k++, j--) if (j >= 0 && j < x.length) a += FIR[k] * x[j]; y[i] = a; } return y; }
function up2(x) { const n = x.length * 2, y = buf(n); for (let i = 0; i < n; i++) { let a = 0; for (let k = (i + 31) & 1; k < 63; k += 2) { const j = (i + 31 - k) >> 1; if (j >= 0 && j < x.length) a += FIR[k] * x[j]; } y[i] = a * 2; } return y; }
const shape = (x, f) => { const y = up2(x); for (let i = 0; i < y.length; i++) y[i] = f(y[i]); return down2(y); };

// ---------------------------------------------------------------- synthesizer voices
const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
// osc: [wave, semitones, level, unison, detune in cents, spread]; filter: cutoff, octaves of envelope, its decay, resonance, poles.
export const SYNTH = {
  grit: { osc: [['saw', 0, 1, 3, 9, 0.25], ['pulse', -12, 0.7, 1, 0, 0]], cut: 190, env: 3.6, dec: 0.11, q: 2.6, poles: 4, drive: 2.6, a: 0.002, d: 0.16, s: 0.62, r: 0.02, bus: 'bass', gain: 0.5 },
  stomp: { osc: [['saw', 0, 1, 2, 12, 0.3], ['pulse', 0, 0.8, 1, 0, 0], ['fm', 0, 0.9, 1, 0, 0, 2, 3.2]], cut: 260, env: 3.3, dec: 0.14, q: 3.4, poles: 4, drive: 4.5, a: 0.002, d: 0.2, s: 0.7, r: 0.02, bus: 'bass', gain: 0.46 },
  roll: { osc: [['saw', 0, 1, 1, 0, 0], ['pulse', 0, 0.4, 1, 0, 0]], cut: 170, env: 3.9, dec: 0.055, q: 2.2, poles: 4, drive: 2.2, a: 0.001, d: 0.09, s: 0.35, r: 0.012, bus: 'bass', gain: 0.62 },
  reese: { osc: [['saw', 0, 1, 4, 24, 0.75], ['saw', 12, 0.25, 2, 14, 0.8]], cut: 420, env: 1.2, dec: 0.3, q: 1.6, poles: 4, drive: 2.8, lfo: [1.45, 0.9], a: 0.004, d: 0.4, s: 0.9, r: 0.04, bus: 'bass', gain: 0.42 },
  sub: { osc: [['sine', 0, 1, 1, 0, 0]], cut: 4000, env: 0, dec: 1, q: 0.7, poles: 2, drive: 1.3, a: 0.003, d: 1, s: 0.95, r: 0.03, bus: 'sub', gain: 0.42 },
  acid: { osc: [['saw', 0, 1, 1, 0, 0]], cut: 250, env: 3.4, dec: 0.13, q: 9, poles: 4, drive: 3, a: 0.002, d: 0.2, s: 0.5, r: 0.02, glide: 0.03, bus: 'syn', gain: 0.24, echo: 0.22, room: 0.1 },
  lead: { osc: [['saw', 0, 1, 5, 15, 0.7], ['pulse', 0, 0.55, 2, 7, 0.4], ['saw', -12, 0.45, 2, 9, 0.3]], cut: 1500, env: 1.6, dec: 0.22, q: 1.3, poles: 4, drive: 2, a: 0.004, d: 0.25, s: 0.72, r: 0.07, vib: [5.3, 11], glide: 0.022, bus: 'syn', gain: 0.4, echo: 0.24, hall: 0.13 },
  razor: { osc: [['saw', 0, 1, 4, 19, 0.8], ['fm', 0, 0.8, 1, 0, 0, 1, 2.4], ['saw', 12, 0.3, 2, 11, 0.9]], cut: 1700, env: 1.8, dec: 0.12, q: 2, poles: 4, drive: 4, a: 0.002, d: 0.14, s: 0.6, r: 0.03, vib: [5.8, 9], glide: 0.014, bus: 'syn', gain: 0.33, echo: 0.18, hall: 0.1 },
  hoover: { osc: [['saw', 0, 1, 7, 28, 0.95], ['pulse', -12, 0.6, 2, 12, 0.3]], cut: 2400, env: 0.8, dec: 0.5, q: 1, poles: 2, drive: 1.8, a: 0.01, d: 0.5, s: 0.9, r: 0.12, glide: 0.09, bus: 'syn', gain: 0.24, echo: 0.1, hall: 0.2 },
  pluck: { osc: [['pulse', 0, 1, 2, 8, 0.4], ['saw', 0, 0.6, 2, 13, 0.7]], cut: 700, env: 3, dec: 0.07, q: 2.4, poles: 4, drive: 1.5, a: 0.001, d: 0.1, s: 0.12, r: 0.05, bus: 'syn', gain: 0.3, echo: 0.35, hall: 0.08 },
  stab: { osc: [['saw', 0, 1, 4, 17, 0.9]], cut: 1400, env: 2, dec: 0.1, q: 1.6, poles: 4, drive: 2.2, a: 0.001, d: 0.14, s: 0.25, r: 0.06, bus: 'syn', gain: 0.2, echo: 0.2, hall: 0.16 },
  pad: { osc: [['saw', 0, 1, 6, 18, 1]], cut: 700, env: 0, dec: 1, q: 0.9, poles: 4, drive: 1.2, lfo: [0.21, 0.6], a: 0.35, d: 1, s: 1, r: 0.6, bus: 'syn', gain: 0.17, hall: 0.35 },
  alarm: { osc: [['pulse', 0, 1, 2, 6, 0.5], ['fm', 0, 0.5, 1, 0, 0, 3, 1.2]], cut: 1900, env: 0, dec: 1, q: 1.4, poles: 2, drive: 2.5, a: 0.004, d: 1, s: 1, r: 0.03, bus: 'syn', gain: 0.2, echo: 0.2, hall: 0.3 },
};
function voice(p, m, secs, vel, r, { from = m, open = 0 } = {}) {
  const n = Math.ceil((secs + p.r * 5 + 0.01) * OS / 16) * 16, L = buf(n), R = buf(n), f0 = hz(m), glide = p.glide || 0.0001;
  const pitch = buf(n / 16), vp = r() * TAU, fixed = p.bus === 'bass' || p.bus === 'sub';
  for (let c = 0; c < pitch.length; c++) { const t = c * 16 / OS; pitch[c] = 2 ** (((from - m) * Math.exp(-t / glide) * (from !== m ? 1 : 0) + (p.vib ? p.vib[1] / 100 * Math.min(1, Math.max(0, t - 0.12) * 5) * Math.sin(TAU * p.vib[0] * t + vp) : 0)) / 12); }
  for (const [wave, semi, level, count, cents, spread, ratio = 1, index = 0] of p.osc) for (let u = 0; u < count; u++) {
    const pos = count > 1 ? 2 * u / (count - 1) - 1 : 0, f = f0 * 2 ** ((semi + pos * cents / 100) / 12) / OS, side = clamp(pos * spread * (u % 2 ? 1 : -1) * (count > 2 && u === 0 ? -1 : 1), -1, 1), g = level / Math.sqrt(count), gl = g * Math.cos((side + 1) * Math.PI / 4), gr = g * Math.sin((side + 1) * Math.PI / 4);
    let ph = fixed && count === 1 ? 0 : r(), mp = 0;
    for (let i = 0; i < n; i++) {
      const d = f * pitch[i >> 4]; ph += d; if (ph >= 1) ph -= 1; let v;
      if (wave === 'saw') v = 2 * ph - 1 - blep(ph, d);
      else if (wave === 'pulse') { const w = 0.42; let q = ph + 1 - w; if (q >= 1) q -= 1; v = 0.8 * ((ph < w ? 1 : -1) + blep(ph, d) - blep(q, d)); }
      else if (wave === 'fm') { mp += d * ratio; if (mp >= 1) mp -= 1; v = Math.sin(TAU * ph + index * (0.35 + 0.65 * Math.exp(-i / OS / 0.12)) * Math.sin(TAU * mp)); }
      else v = Math.sin(TAU * ph);
      L[i] += v * gl; R[i] += v * gr;
    }
  }
  const key = 2 ** ((m - 48) / 12 * 0.45), dn = Math.tanh(p.drive * 0.8), a = p.a * OS, end = secs * OS, lp = r() * TAU;
  for (const x of [L, R]) {
    let s1 = 0, s2 = 0, s3 = 0, s4 = 0, a1 = 0, a2 = 0, a3 = 0, b1 = 0, b2 = 0, b3 = 0, lev = 0; const k = 1 / p.q, k2 = 1 / Math.min(p.q, 1.1);
    for (let i = 0; i < n; i++) {
      if (!(i & 15)) {
        const t = i / OS, f = clamp(p.cut * key * 2 ** (p.env * (0.55 + 0.45 * vel) * Math.exp(-t / p.dec) + open + (p.lfo ? p.lfo[1] * Math.sin(TAU * p.lfo[0] * t + lp) : 0)), 40, 17000), g = Math.tan(Math.PI * f / OS);
        a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; b1 = 1 / (1 + g * (g + k2)); b2 = g * b1; b3 = g * b2;
      }
      let v = Math.tanh(x[i] * p.drive) / dn, v3 = v - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; v = v2;
      if (p.poles === 4) { v3 = v - s4; v1 = b1 * s3 + b2 * v3; v2 = s4 + b2 * s3 + b3 * v3; s3 = 2 * v1 - s3; s4 = 2 * v2 - s4; v = v2; }
      const t = i / OS; lev = i < a ? i / a : i < end ? p.s + (1 - p.s) * Math.exp(-(t - p.a) / p.d) : lev * Math.exp(-1 / (p.r * OS));
      x[i] = Math.tanh(v * 1.1) * lev * vel * p.gain;
    }
  }
  return [down2(L), down2(R)];
}

// ---------------------------------------------------------------- guitar: plucked strings, then a high-gain amplifier and cabinet
function pluckString(m, secs, mute, r) {
  const f = hz(m), n = Math.ceil(secs * SR), x = buf(n), damp = mute ? 0.42 : 0.16, P = SR / f - damp / (1 - damp), N = Math.floor(P), fr = P - N, line = noise(N + 2, r), loss = 10 ** (-3 / (f * (mute ? 0.32 : 3.4)));
  filter(line, 'lp', mute ? 2400 : 5200); const pick = Math.max(2, Math.floor(N * 0.13)), copy = Float32Array.from(line); for (let i = pick; i < line.length; i++) line[i] -= copy[i - pick] * 0.85;
  let w = 0, z = 0; const M = line.length;
  for (let i = 0; i < n; i++) { const p1 = (w - N + M * 2) % M, p0 = (p1 - 1 + M) % M, v = line[p1] * (1 - fr) + line[p0] * fr; z = v * (1 - damp) + z * damp; line[w] = z * loss; w = (w + 1) % M; x[i] = v; }
  const fade = Math.min(n, Math.floor(0.012 * SR)); for (let i = 0; i < fade; i++) x[n - 1 - i] *= i / fade; return x;
}
function amplifier(x) {
  filter(x, 'hp', 95); filter(x, 'pk', 720, 0.8, 7); filter(x, 'lp', 7000);
  x = shape(x, v => { v *= 9; v = v > 0 ? Math.tanh(v) : 0.92 * Math.tanh(v * 1.15); return v; }); filter(x, 'hp', 60); x = shape(x, v => Math.tanh(v * 3.2));
  filter(x, 'hp', 78); filter(x, 'pk', 115, 1, 3.5); filter(x, 'pk', 430, 0.9, -5); filter(x, 'pk', 2500, 0.9, 5); filter(x, 'lp', 4900, 0.9); filter(x, 'lp', 5600, 0.7); return x;
}

// ---------------------------------------------------------------- drums and machinery
const env = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= f(i / SR); return x; }, mix = (...parts) => { const n = Math.max(...parts.map(([x]) => x.length)), y = buf(n); for (const [x, g, at = 0] of parts) { const o = Math.floor(at * SR); for (let i = 0; i < x.length && i + o < n; i++) y[i + o] += x[i] * g; } return y; };
const top = (x, to = 1) => { let p = 1e-9; for (const v of x) p = Math.max(p, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] *= to / p; return x; }, drive = (x, g) => shape(x, v => Math.tanh(v * g));
const hiss = (secs, r, dec, ...chain) => { const x = noise(Math.floor(secs * SR), r); for (const c of chain) filter(x, ...c); return env(x, t => Math.exp(-t / dec) * Math.min(1, t / 0.0004)); };
const sweep = (secs, lo, parts, dec, hold = 0) => { const x = buf(secs * SR); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; let f = lo; for (const [a, tau] of parts) f += a * Math.exp(-t / tau); p += TAU * f / SR; x[i] = Math.sin(p) * Math.min(1, t / 0.0006) * Math.exp(-Math.max(0, t - hold) / dec) * Math.min(1, (secs - t) / 0.02); } return x; };
const metallic = (secs, base, r) => { const x = buf(secs * SR); for (const q of [1, 1.342, 1.561, 1.823, 2.213, 2.655]) { let p = r(); const d = base * q * (1 + 0.004 * r()) / SR; for (let i = 0; i < x.length; i++) { p += d; if (p >= 1) p -= 1; x[i] += (p < 0.5 ? 1 : -1) - blep(p, d) * 0 + blep(p, d) - blep((p + 0.5) % 1, d); } } return x; };
const iron = (lo, hi, count, dec, secs, r) => modal(Array.from({ length: count }, (_, k) => { const f = lo * (hi / lo) ** ((k + r() * 0.8) / count); return [f, (0.4 + r() * 0.6) / (1 + k * 0.05), dec * (0.4 + 0.6 * r()) * (lo / f) ** 0.35]; }), secs, r);
const both = f => (r) => [f(r), f(r)];
export const HIT = {
  kick: { gain: 0.66, bus: 'kick', make: r => { const x = mix([sweep(0.42, 47, [[95, 0.034], [420, 0.0065]], 0.13, 0.05), 1], [hiss(0.02, r, 0.0035, ['hp', 2600]), 0.4], [hiss(0.05, r, 0.012, ['bp', 1100, 0.9]), 0.22]); return top(filter(drive(x, 1.9), 'pk', 62, 1.1, 2.5)); } },
  hard: { gain: 0.62, bus: 'kick', make: r => { const x = mix([sweep(0.36, 50, [[150, 0.028], [600, 0.006]], 0.1, 0.07), 1], [hiss(0.03, r, 0.005, ['hp', 2000]), 0.55]); return top(filter(filter(drive(x, 4.2), 'pk', 180, 0.9, 2), 'lp', 7500)); } },
  snare: { gain: 0.62, bus: 'drum', room: 0.24, make: r => { const body = mix([sweep(0.24, 184, [[120, 0.012]], 0.075), 0.9], [sweep(0.2, 331, [[150, 0.01]], 0.05), 0.5]), rattle = hiss(0.4, r, 0.085, ['hp', 900], ['pk', 4200, 0.7, 5], ['lp', 11000]), snap = hiss(0.03, r, 0.004, ['hp', 3500]); return top(drive(mix([body, 1], [top(rattle), 0.8], [top(snap), 0.7]), 1.7)); } },
  clap: { gain: 0.55, bus: 'drum', room: 0.32, wide: 1, make: r => { const y = buf(0.4 * SR); for (const [at, g, d] of [[0, 0.7, 0.006], [0.0105, 0.75, 0.006], [0.021, 0.8, 0.007], [0.031, 1, 0.075]]) { const b = hiss(0.36, r, d, ['bp', 1450, 0.8], ['hp', 600]), o = Math.floor((at + r() * 0.002) * SR); for (let i = 0; i < b.length && i + o < y.length; i++) y[i + o] += b[i] * g; } return top(drive(top(y), 1.6)); } },
  hat: { gain: 0.36, bus: 'drum', wide: 0.35, make: r => top(env(filter(filter(mix([metallic(0.09, 410, r), 0.13], [noise(0.09 * SR, r), 0.6]), 'hp', 7600), 'hp', 6000), t => Math.exp(-t / 0.019) * Math.min(1, t / 0.0003))) },
  open: { gain: 0.36, bus: 'drum', wide: 0.5, make: r => top(env(filter(filter(mix([metallic(0.36, 425, r), 0.16], [noise(0.36 * SR, r), 0.5]), 'hp', 6800), 'pk', 9500, 1, 3), t => Math.exp(-t / 0.1) * Math.min(1, t / 0.0004) * Math.min(1, (0.36 - t) / 0.03))) },
  ride: { gain: 0.3, bus: 'drum', wide: 0.5, room: 0.1, make: r => top(filter(mix([iron(2100, 12500, 46, 0.5, 0.9, r), 1], [top(hiss(0.05, r, 0.01, ['hp', 6000])), 1.2]), 'hp', 2500)) },
  crash: { gain: 0.6, bus: 'fx', wide: 1, room: 0.2, make: r => top(filter(mix([hiss(2.4, r, 0.62, ['hp', 3200], ['pk', 7000, 0.6, 3]), 1], [top(iron(900, 11000, 70, 0.9, 2.4, r)), 0.35]), 'hp', 700)) },
  tom: { gain: 0.5, bus: 'drum', room: 0.25, make: (r, m = 0) => { const f = 92 * 2 ** (m / 12); return top(drive(mix([sweep(0.5, f, [[f * 0.9, 0.03]], 0.15, 0.02), 1], [hiss(0.06, r, 0.012, ['bp', 1800, 0.7]), 0.4]), 2.1)); } },
  shaker: { gain: 0.24, bus: 'drum', wide: 0.6, make: r => { const x = noise(0.08 * SR, r); filter(x, 'bp', 7200, 1); return top(env(x, t => Math.min(1, t / 0.018) * Math.exp(-Math.max(0, t - 0.018) / 0.014))); } },
  tick: { gain: 0.24, bus: 'drum', echo: 0.12, make: r => top(mix([modal([[2350, 1, 0.012], [3870, 0.7, 0.009], [6200, 0.4, 0.006]], 0.08, r), 1], [hiss(0.01, r, 0.002, ['hp', 5000]), 0.5])) },
  anvil: { gain: 0.36, bus: 'drum', room: 0.35, wide: 0.5, make: r => top(mix([top(iron(560, 9000, 22, 0.55, 1.5, r)), 1], [top(hiss(0.03, r, 0.005, ['hp', 2500])), 0.7])) },
  pipe: { gain: 0.3, bus: 'drum', room: 0.35, make: r => top(drive(mix([top(iron(190, 4200, 16, 0.2, 0.7, r)), 1], [top(hiss(0.05, r, 0.009, ['bp', 2600, 0.8])), 0.7]), 1.8)) },
  piston: { gain: 0.34, bus: 'drum', room: 0.22, wide: 0.4, make: r => { const n = Math.floor(0.26 * SR), x = noise(n, r); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 340 + 3400 * Math.exp(-t / 0.045), g = Math.tan(Math.PI * f / SR), k = 0.42, h = 1 / (1 + g * (g + k)), v3 = x[i] - b, v1 = h * a + g * h * v3, v2 = b + g * h * a + g * g * h * v3; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = v1 * Math.exp(-t / 0.075) * Math.min(1, t / 0.0008); } return top(drive(mix([top(x), 1], [sweep(0.2, 70, [[90, 0.02]], 0.06), 0.8]), 1.8)); } },
  steam: { gain: 0.13, bus: 'fx', wide: 1, room: 0.3, make: r => top(env(filter(noise(0.6 * SR, r), 'hp', 3600), t => Math.min(1, t / 0.12) * Math.exp(-Math.max(0, t - 0.12) / 0.13))) },
  boom: { gain: 0.6, bus: 'fx', room: 0.2, make: r => top(drive(mix([sweep(1.8, 34, [[60, 0.09], [200, 0.012]], 0.55), 1], [hiss(0.5, r, 0.12, ['lp', 700]), 1.2]), 1.8)) },
};

// ---------------------------------------------------------------- the desk
export class Rig {
  // Dry, it reads the score and makes no sound: enough to check the tunes against the chords.
  static dry = false;
  constructor({ bpm, bars, seed = 1, swing = 0, loud = -12, prog, duck = 1, tail = 2.6 }) {
    Object.assign(this, { bpm, bars, swing, loud, prog, home: prog, duck, r: rng(seed), step: 15 / bpm, origin: 0, fits: [], kicks: [], sweeps: [], gaps: [], cache: new Map(), stems: {}, layers: [] });
    this.n = Math.ceil((bars * 16 * this.step + tail) * SR); const two = () => [buf(this.n), buf(this.n)];
    this.bus = { kick: two(), drum: two(), bass: two(), sub: two(), syn: two(), fx: two(), di: two(), orch: two() }; this.send = { room: two(), hall: two(), echo: two() };
  }
  t(step) { return (step + (step % 2 ? this.swing : 0)) * this.step; }
  put([L, R], at, bus, gain, name, { room = 0, hall = 0, echo = 0, pan = 0 } = {}) {
    const s = Math.round(at * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4) * 1.414, gr = gain * Math.sin((pan + 1) * Math.PI / 4) * 1.414, B = this.bus[bus], S = this.send; let e = 0, w = 0, hi = 0;
    for (let i = Math.max(0, -s); i < L.length && i + s < this.n; i++) {
      const a = L[i] * gl, b = R[i] * gr, j = i + s; B[0][j] += a; B[1][j] += b; e += a * a + b * b; w += (a * a + b * b - w) / 2200; if (w > hi) hi = w;
      if (room) { S.room[0][j] += a * room; S.room[1][j] += b * room; } if (hall) { S.hall[0][j] += a * hall; S.hall[1][j] += b * hall; } if (echo) { S.echo[0][j] += a * echo; S.echo[1][j] += b * echo; }
    }
    const was = this.stems[name] || [0, 0]; this.stems[name] = [was[0] + e, Math.max(was[1], hi)];
  }
  // One drum, on a pattern of sixteenths: 1 to 9 is how hard, x is 9, anything else a rest. A pattern of one step is a single hit.
  drum(name, pattern, bar, bars = 1, { gain = 1, pan = 0, m = 0 } = {}) {
    if (!HIT[name]) throw new Error(`no drum called ${name}`); if (Rig.dry) return this;
    const h = HIT[name], p = pattern.replace(/[ |]/g, '');
    for (let k = 0; k < (p.length === 1 ? 1 : bars * 16); k++) {
      const c = p[k % p.length], v = c === 'x' ? 1 : c >= '1' && c <= '9' ? c / 9 : 0; if (!v) continue;
      const id = `${name}${m}${Math.floor(this.r() * 4)}`; if (!this.cache.has(id)) { const L = h.make(this.r, m), R = h.wide ? h.make(this.r, m) : L, w = h.wide || 0; this.cache.set(id, h.wide ? [L.map((x, i) => x * (1 - w / 2) + R[i] * w / 2), R.map((x, i) => x * (1 - w / 2) + L[i] * w / 2 * (1 - w))] : [L, L]); }
      const at = this.t(bar * 16 + k); if (h.bus === 'kick') this.kicks.push([at, v]);
      this.put(this.cache.get(id), at + (h.bus === 'drum' && name !== 'snare' ? (this.r() - 0.5) * 0.002 : 0), h.bus, h.gain * gain * v ** 1.35, name, { ...h, pan });
    }
    return this;
  }
  // The chords go round from this bar on (until the next call), the track's own unless others are given.
  from(bar, prog = this.home) { this.origin = bar; this.prog = prog; return this; }
  chord(bar) { let b = Math.max(0, bar - this.origin) % this.prog.reduce((s, c) => s + (c[2] || 1), 0); for (const c of this.prog) { b -= c[2] || 1; if (b < 0) { const third = c[1] === 'm' ? 3 : 4; return { root: c[0], pad: [c[0] + 12, c[0] + 19, c[0] + 24, c[0] + 24 + third], arp: [c[0] + 24, c[0] + 24 + third, c[0] + 31, c[0] + 36, c[0] + 36 + third, c[0] + 43] }; } } }
  note(name, m, step, len, vel, o = {}) {
    if (!SYNTH[name]) throw new Error(`no synth called ${name}`); if (Number.isNaN(m)) throw new Error(`${name} at step ${step}: not a note`); if (Rig.dry) return this;
    const p = o.tweak ? { ...SYNTH[name], ...o.tweak } : SYNTH[name], id = `${name}|${o.id || ''}|${m}|${len.toFixed(2)}|${vel.toFixed(2)}|${(o.from ?? m)}|${(o.open || 0).toFixed(2)}|${p.bus === 'bass' ? 0 : Math.floor(this.r() * 3)}`;
    if (!this.cache.has(id)) this.cache.set(id, voice(p, m, len * this.step, vel, this.r, o)); this.put(this.cache.get(id), this.t(step), p.bus, o.gain ?? 1, o.id || name, { room: p.room, hall: p.hall, echo: p.echo, pan: o.pan || 0 }); return this;
  }
  // Tokens a sixteenth each, in semitones above the chord's root: a number plays, ! accents it, _ holds, . rests.
  walk(tokens, bar, bars, play) { const T = tokens.trim().split(/\s+/).filter(x => x !== '|'); for (let k = 0; k < bars * 16; k++) { const w = T[k % T.length]; if (w === '.' || w === '_') continue; let len = 1; while (k + len < bars * 16 && T[(k + len) % T.length] === '_') len++; play(parseInt(w, 10), k, len, w.endsWith('!')); } return this; }
  ramp(o, k, total) { const [a, b] = Array.isArray(o) ? o : [o || 0, o || 0]; return Math.round((a + (b - a) * k / total) * 8) / 8; }
  seq(name, tokens, bar, bars, o = {}) { return this.walk(tokens, bar, bars, (n, k, len, hard) => { const c = this.chord(bar + Math.floor(k / 16)), step = bar * 16 + k; this.note(name, c.root + (o.up || 0) + n, step, len * 0.92, (hard ? 1 : 0.76) * (o.vel ?? 1), { ...o, open: this.ramp(o.open, k, bars * 16) }); if (o.sub) this.note('sub', c.root + n % 12, step, len * 0.94, o.sub); }); }
  arp(name, order, bar, bars, o = {}) { const T = order.trim().split(/\s+/); for (let k = 0; k < bars * 16; k++) { const w = T[k % T.length]; if (w === '.') continue; const c = this.chord(bar + Math.floor(k / 16)); this.note(name, c.arp[+w] + (o.up || 0), bar * 16 + k, o.len || 0.8, (k % 4 ? 0.7 : 0.95) * (o.vel ?? 1), { ...o, open: this.ramp(o.open, k, bars * 16), pan: (k % 2 ? 1 : -1) * (o.width ?? 0.55) }); } return this; }
  // A tune in the game's own notation, a string to a bar, each note its name and its length in sixteenths.
  tune(name, bars, bar, o = {}) {
    let last = null, inside = 0, all = 0; bars.forEach((text, b) => { let at = 0; for (const w of text.trim().split(/\s+/)) { const [n, l] = w.split('.'), len = +l; if (n === 'r') last = null; else { const m = midi(n) + (o.up || 0); all += len; if (this.chord(bar + b).pad.some(p => (p - m) % 12 === 0)) inside += len; this.note(name, m, (bar + b) * 16 + at, Math.max(0.6, len - 0.18), (at % 8 ? 0.82 : 0.95) * (o.vel ?? 1), { ...o, open: this.ramp(o.open, b * 16 + at, bars.length * 16), from: SYNTH[name].glide && last !== null ? last : m }); last = m; } at += len; } if (at !== 16) throw new Error(`${name} bar ${b}: ${at} steps in "${text}"`); });
    if (name !== 'alarm') this.fits.push(`${name} at bar ${bar}: ${Math.round(100 * inside / all)}% of the time on a note of the chord`); return this;
  }
  stabs(name, pattern, bar, bars, o = {}) { const p = pattern.replace(/[ |]/g, ''); for (let k = 0; k < bars * 16; k++) { const v = +p[k % p.length] || 0; if (v) for (const m of this.chord(bar + Math.floor(k / 16)).pad.slice(o.from3 || 0)) this.note(name, m + (o.up || 0), bar * 16 + k, o.len || 1.2, v / 9 * (o.vel ?? 1), { ...o, from: m + (o.up || 0), open: this.ramp(o.open, k, bars * 16) }); } return this; }
  pads(bar, bars, o = {}) { for (let b = 0; b < bars;) { const c = this.chord(bar + b); let len = 1; while (b + len < bars && this.chord(bar + b + len).root === c.root) len++; for (const m of c.pad) this.note('pad', m + (o.up || 0), (bar + b) * 16, len * 16, o.vel ?? 0.8, { open: this.ramp(o.open, b, bars) }); b += len; } return this; }
  // Guitars, one take for each side. A plain number is a palm mute, an accented one rings.
  chug(tokens, bar, bars, o = {}) {
    if (Rig.dry) return this;
    return this.walk(tokens, bar, bars, (n, k, len, hard) => { const root = this.chord(bar + Math.floor(k / 16)).root + n + (o.up || 0); for (const side of [0, 1]) { const parts = [[root, 1], [root + 7, 0.8], [root + 12, 0.55]].map(([m, g]) => [pluckString(m, len * this.step * 0.96 + 0.01, !hard, this.r), g * (hard ? 0.5 : 0.62) * (o.vel ?? 1)]), x = mix(...parts), s = Math.round((this.t(bar * 16 + k) + this.r() * 0.004) * SR), D = this.bus.di[side]; for (let i = 0; i < x.length && s + i < this.n; i++) D[s + i] += x[i]; } });
  }
  rise(bar, bars, vel = 1, tone = true) {
    if (Rig.dry) return this;
    const T = bars * 16 * this.step, n = Math.floor(T * SR); const make = () => { const x = noise(n, this.r); let a = 0, b = 0, p = 0; for (let i = 0; i < n; i++) { const q = i / n, f = 260 * 32 ** q, g = Math.tan(Math.PI * f / SR), k = 0.35, h = 1 / (1 + g * (g + k)), v3 = x[i] - b, v1 = h * a + g * h * v3, v2 = b + g * h * a + g * g * h * v3; a = 2 * v1 - a; b = 2 * v2 - b; p += (180 * 8 ** (q * q)) / SR; x[i] = (v1 * 0.5 + (tone ? 0.16 * (2 * (p % 1) - 1) * q : 0)) * q ** 1.7; } return x; };
    this.put([make(), make()], this.t(bar * 16), 'fx', 0.42 * vel, 'rise', { hall: 0.25 }); return this;
  }
  suck(bar, beats = 4, vel = 1) { if (Rig.dry) return this; const x = HIT.crash.make(this.r).reverse(), y = HIT.crash.make(this.r).reverse(), n = Math.floor(beats * 4 * this.step * SR), cut = z => { z = z.slice(Math.max(0, z.length - n)); for (let i = 0; i < 500 && i < z.length; i++) z[i] *= i / 500; return z; }, L = cut(x); this.put([L, cut(y)], this.t(bar * 16) - L.length / SR, 'fx', 0.42 * vel, 'suck', {}); return this; }
  // Filter the whole mix from one frequency to another; or drop everything but the tails for a moment before a hit.
  sweep(type, bar, bars, f0, f1) { this.sweeps.push({ type, a: this.t(bar * 16) * SR, b: this.t((bar + bars) * 16) * SR, f0, f1 }); return this; }
  gap(bar, step, steps) { this.gaps.push([this.t(bar * 16 + step) * SR, this.t(bar * 16 + step + steps) * SR]); return this; }
  // Players from the orchestra, on the same clock (in beats).
  orchestra(gain, write, hall = 'chamber') { const p = new Piece({ bpm: this.bpm, beats: this.bars * 4, seed: 9, hall, tail: 2.5, loud: -18 }); write(p); this.layers.push([p, gain]); return this; }

  render() {
    const n = this.n, B = this.bus, S = this.send, all = (x, f) => x.map(f);
    for (const [p, gain] of this.layers) { const x = p.render(); this.put(x, 0, 'orch', gain, 'orchestra', {}); }
    let playing = 0; for (const v of B.di[0]) if (v) { playing = 1; break; }
    if (playing) { const g = all(B.di, amplifier); this.put([g[0], g[1].map((v, i) => v * 0.22 + g[0][i] * 0)], 0, 'syn', 0.001, 'guitar'); this.gtr = g; let hi = 0, e = 0, w = 0; for (let i = 0; i < n; i++) { const v = (g[0][i] ** 2 + g[1][i] ** 2) * 0.05; e += v; w += (v - w) / 2200; if (w > hi) hi = w; } this.stems.guitar = [e, hi]; }
    // The bass keeps a clean, centred bottom; only what is above it is roughened and spread.
    { const low = B.bass[0].map((v, i) => (v + B.bass[1][i]) / 2); filter(low, 'lp', 130); filter(low, 'lp', 130); for (const x of B.bass) { filter(x, 'hp', 130); filter(x, 'hp', 130); const y = shape(x, v => Math.tanh(v * 2.2) * 0.62); for (let i = 0; i < n; i++) x[i] = y[i] + low[i]; } }
    // Drums: a crushed copy underneath thickens the tails.
    for (const x of B.drum) { const y = shape(x, v => Math.tanh(v * 5) * 0.16); for (let i = 0; i < n; i++) x[i] += y[i]; }
    // Echo: three sixteenths, side to side, a little darker each time.
    { const d = Math.round(3 * this.step * SR), [l, r] = S.echo, y = [buf(n), buf(n)]; let a = 0, b = 0; for (let i = d; i < n; i++) { a += ((l[i - d] + r[i - d]) * 0.6 + y[1][i - d] * 0.46 - a) * 0.42; b += (y[0][i - d] * 0.92 - b) * 0.42; y[0][i] = a; y[1][i] = b; } for (const c of [0, 1]) { filter(y[c], 'hp', 320); for (let i = 0; i < n; i++) { B.syn[c][i] += y[c][i]; S.hall[c][i] += y[c][i] * 0.2; } } }
    const room = convolve(S.room[0], S.room[1], impulse('chamber', rng(71))), hall = convolve(S.hall[0], S.hall[1], impulse('hall', rng(72)));
    // Everything ducks under the kick.
    const duck = buf(n).fill(1), len = Math.floor(3.4 * this.step * SR); for (const [at, v] of this.kicks) { const s = Math.round(at * SR); for (let i = 0; i < len && s + i < n; i++) { const q = i / len, g = 1 - v * (q < 0.02 ? q / 0.02 : (1 - (q - 0.02) / 0.98) ** 1.7); if (g < duck[s + i]) duck[s + i] = g; } }
    const D = this.duck, out = [buf(n), buf(n)], stay = [buf(n), buf(n)];
    for (const c of [0, 1]) { const g = this.gtr?.[c], o = this.gtr?.[1 - c]; filter(B.syn[c], 'hp', 110); for (let i = 0; i < n; i++) { const k = 1 - duck[i], soft = 1 - 0.5 * D * k; out[c][i] = B.kick[c][i] + B.drum[c][i] * (1 - 0.12 * k) + (B.bass[c][i] + B.sub[c][i]) * (1 - 0.8 * D * k) + (B.syn[c][i] + B.orch[c][i]) * soft + (g ? (g[i] * 0.94 + o[i] * 0.12) * 0.22 * (1 - 0.4 * D * k) : 0); stay[c][i] = B.fx[c][i] + room[c][i] * 0.9 + hall[c][i] * (1 - 0.45 * D * k); } }
    for (const s of this.sweeps) for (const x of out) { let a = 0, b = 0; const from = Math.floor(s.a), to = Math.min(n, Math.floor(s.b)); let g = 0, h = 0; for (let i = from; i < to; i++) { if (!((i - from) & 31)) { g = Math.tan(Math.PI * Math.min(18000, s.f0 * (s.f1 / s.f0) ** ((i - from) / (to - from))) / SR); h = 1 / (1 + g * (g + 1)); } const v3 = x[i] - b, v1 = h * a + g * h * v3, v2 = b + g * h * a + g * g * h * v3; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = s.type === 'lp' ? v2 : x[i] - v1 - v2; } }
    for (const [a, b] of this.gaps) for (const x of out) for (let i = Math.floor(a); i < b && i < n; i++) x[i] *= Math.max(0, 1 - (i - a) / 250, 1 - (b - i) / 90);
    for (const c of [0, 1]) { for (let i = 0; i < n; i++) out[c][i] += stay[c][i]; filter(out[c], 'hp', 27); filter(out[c], 'pk', 320, 0.8, -1.5); filter(out[c], 'hs', 7000, 0.7, 1.2); }
    // Glue: a slow, gentle squeeze over everything, then a soft edge on the peaks.
    { let e = 0, g = 1; const ref = 0.035; for (let i = 0; i < n; i++) { const p = (out[0][i] ** 2 + out[1][i] ** 2) / 2; e += (p - e) * 0.0006; const want = e > ref ? (ref / e) ** 0.2 : 1; g += (want - g) * (want < g ? 0.002 : 0.0002); out[0][i] *= g; out[1][i] *= g; } }
    const done = out.map(x => shape(x, v => { const a = Math.abs(v); return a < 0.6 ? v : Math.sign(v) * (0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4)); }));
    const dB = x => Math.round(10 * Math.log10(x + 1e-12)); this.stems = Object.fromEntries(Object.entries(this.stems).sort((a, b) => b[1][1] - a[1][1]).map(([k, [sum, hi]]) => [k, `${dB(hi)}(${dB(sum / n)})`]));
    return master(done, this.loud);
  }
  clashes() { return this.fits; }
}
