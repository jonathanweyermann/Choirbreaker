// node tools/music/bands.mjs: energy by octave for each rendered sample (dB, relative to the loudest band), and loudness over time.
import { execFileSync } from 'node:child_process'; import { readdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../dist/music'), SR = 44100;
console.log('octave centres:       ', [31, 63, 125, 250, 500, '1k', '2k', '4k', '8k'].map(s => String(s).padStart(5)).join(''));
for (const f of readdirSync(dir).filter(f => f.endsWith('.mp3'))) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, f), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }), x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), N = 4096, e = new Array(9).fill(0);
  for (let s = 0; s + N < x.length; s += N * 6) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) { let j = 0; for (let b = 0, q = i; b < 12; b++, q >>= 1) j = j << 1 | q & 1; re[j] = x[s + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); }
    for (let L = 2; L <= N; L <<= 1) for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) { const w = -2 * Math.PI * k / L, c = Math.cos(w), d = Math.sin(w), a = i + k, b = a + L / 2, u = re[b] * c - im[b] * d, v = re[b] * d + im[b] * c; re[b] = re[a] - u; im[b] = im[a] - v; re[a] += u; im[a] += v; }
    for (let i = 2; i < N / 2; i++) { const o = Math.round(Math.log2(i * SR / N / 31.25)); if (o >= 0 && o < 9) e[o] += re[i] ** 2 + im[i] ** 2; } }
  const top = Math.max(...e), secs = []; for (let s = 0; s + SR * 4 <= x.length; s += SR * 4) { let p = 0; for (let i = s; i < s + SR * 4; i++) p += x[i] ** 2; secs.push(Math.round(10 * Math.log10(p / SR / 4 + 1e-9))); }
  console.log(f.slice(0, 21).padEnd(22), e.map(v => (10 * Math.log10(v / top)).toFixed(0).padStart(5)).join(''), '  |', secs.join(' '));
}
