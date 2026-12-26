// Chooses the shots for each Short from the scouting flights, and works out how long the Short runs from its voice lines.
//   node pick.mjs            -> out/shorts-levels/shots.json, and a line per level
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { SHORTS } from './plan.mjs';
import { root, work } from './stage.mjs';
const LEAD = 0.35, GAP = 0.35, CARD = 3.4; // seconds before the voice, between its lines, and of end card
const length = (clip) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(root, 'play', 'audio', `${clip}.mp3`)]).stdout.toString());
const files = await readdir(join(work, 'scout')), only = process.argv[2] ? process.argv[2].split(',').map(Number) : null, all = only ? JSON.parse(await readFile(join(work, 'shots.json'), 'utf8')) : {};
for (const [key, short] of Object.entries(SHORTS)) {
  const sector = Number(key); if (only && !only.includes(sector)) continue;
  const flights = files.filter(f => f.startsWith(String(sector).padStart(2, '0') + '-'));
  if (!flights.length) { console.log(sector, 'not scouted yet'); continue; }
  let at = LEAD; const voice = short.voice.map(clip => { const d = length(clip), line = { clip, at: +at.toFixed(2), length: d }; at += d + GAP; return line; });
  const total = +(at - GAP + 0.15 + CARD).toFixed(2), long = total / short.goals.length;
  let best = null;
  for (const file of flights) {
    const { log, seed, goals } = JSON.parse(await readFile(join(work, 'scout', file), 'utf8')), n = Math.ceil(long * 10), shots = []; let sum = 0;
    // What a tenth of a second is worth: things blowing up in view, kills, goals met, a boss in view, foes close ahead, speed.
    const worth = log.map((r, i) => { const p = log[i - 1] || r; return Math.min(r[3], 4) * 1.2 + (r[2] - p[2]) * 1.5 + (r[1] > p[1] ? 4 : 0) + r[5] * 0.45 + Math.min(r[4], 2) * 0.16 + Math.min(r[6], 4) * 0.05 + (r[12] ? 0.08 : 0) - r[8] * 0.5 - Math.max(0, r[7] - 0.12) * 1.5; });
    const run = [0]; for (const w of worth) run.push(run.at(-1) + w);
    for (const [k, goal] of short.goals.entries()) {
      // The end card covers the end of the last shot, so what happens there does not count.
      const seen = k === short.goals.length - 1 ? n - CARD * 10 : n;
      let top = null;
      for (let i = 5; i + n < log.length; i++) {
        const inside = log.slice(i, i + n).filter(r => r[1] === goal - 1).length / n;
        if (inside < 0.6 || shots.some(s => Math.abs(s.i - i) < n + 10)) continue;
        // Something should happen straight away, and more so in the shot that opens the Short.
        const score = run[i + seen] - run[i] + (run[i + 15] - run[i]) * (shots.length ? 0.6 : 1.6) + (log[i + seen][1] > goal - 1 ? 1 : 0);
        if (!top || score > top.score) top = { i, score };
      }
      if (top) { shots.push({ i: top.i, from: log[top.i][0], goal, score: +top.score.toFixed(1) }); sum += top.score; } else sum -= 20;
    }
    if (!best || sum > best.sum) best = { sum, seed, shots: shots.sort((a, b) => a.i - b.i).map(({ i, ...s }) => s), goals };
  }
  if (short.from) best = { seed: short.seed || 1, shots: short.from.map(from => ({ from, goal: '-', score: 0 })) }; // chosen by eye
  all[sector] = { seed: best.seed, total, long: +long.toFixed(3), voice, shots: best.shots };
  console.log(`${sector}: ${total.toFixed(1)} s, seed ${best.seed}, shots ${best.shots.map(s => `${s.from}s g${s.goal} (${s.score})`).join('  ')}${best.shots.length < short.goals.length ? '  MISSING ' + (short.goals.length - best.shots.length) : ''}`);
}
await writeFile(join(work, 'shots.json'), JSON.stringify(all, null, 1));
