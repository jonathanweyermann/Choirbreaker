// node tools/music/render.mjs [name ...] renders the samples to dist/music as MP3, several at once.
// --rate=128k sets the MP3 bitrate, --out=play/audio the folder, and --plain leaves the numbers off the names (the game's own copies).
// With --check it only prints semitone clashes between held notes.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { wav, loudness, SR } from './orchestra.mjs';
import { PIECES as ORCHESTRAL } from './pieces.mjs';
import { Rig } from './machine.mjs';
import { MACHINES } from './machine-pieces.mjs';
import { MORE } from './machine-more.mjs';

const PIECES = { ...ORCHESTRAL, ...MACHINES, ...MORE };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), given = isMainThread ? process.argv.slice(2) : workerData.args, flag = (name, fallback) => given.find(a => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const out = path.join(root, flag('out', 'dist/music'));
if (isMainThread) {
  const args = given, check = args.includes('--check'), names = args.filter(a => !a.startsWith('--')), all = Object.keys(PIECES), queue = names.length ? names : [...all];
  if (check) { Rig.dry = true; for (const n of queue) { const c = PIECES[n]().clashes(); console.log(n, c.length ? `\n  ${c.join('\n  ')}` : 'clean'); } process.exit(); }
  mkdirSync(out, { recursive: true });
  const next = () => { const name = queue.shift(); if (!name) return; const w = new Worker(fileURLToPath(import.meta.url), { workerData: { args, name, index: all.indexOf(name) + 1 } }); w.on('message', m => console.log(m)); w.on('error', e => console.error(name, e)); w.on('exit', next); };
  for (let i = 0; i < Math.min(8, Math.ceil(cpus().length / 2)); i++) next();
} else {
  const { name, index } = workerData, t = Date.now(), piece = PIECES[name](), ch = piece.render();
  const file = `${given.includes('--plain') ? '' : `${String(index).padStart(2, '0')}-`}${name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}`, temp = path.join(out, `${file}.wav`);
  let peak = 0; for (const x of ch) for (const v of x) peak = Math.max(peak, Math.abs(v));
  writeFileSync(temp, wav(ch)); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', temp, '-codec:a', 'libmp3lame', '-b:a', flag('rate', '160k'), path.join(out, `${file}.mp3`)]); rmSync(temp);
  parentPort.postMessage(`${file} ${(ch[0].length / SR).toFixed(1)}s ${loudness(ch).toFixed(1)} LUFS peak ${peak.toFixed(2)} in ${((Date.now() - t) / 1000).toFixed(1)}s\n   ${Object.entries(piece.stems).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
