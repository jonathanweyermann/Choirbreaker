// What happens when in a scouted flight, a line per goal: k = kill, * = blast in view, B = boss.   node when.mjs 19 [seed]
import { readFile } from 'node:fs/promises'; import { join } from 'node:path'; import { work } from './stage.mjs'; import { SHORTS } from './plan.mjs';
for (const n of process.argv[2].split(',')) {
  const { log, goals } = JSON.parse(await readFile(join(work, 'scout', `${n.padStart(2, '0')}-s${process.argv[3] || 1}.json`), 'utf8')), s = SHORTS[n]; let goal = -1, line = '';
  console.log(`\n${n} ${s.title} [${s.voice.join(', ')}] goals ${s.goals}`);
  for (let i = 0; i < log.length; i += 10) { const a = log[i], b = log[Math.min(i + 10, log.length - 1)]; if (a[1] !== goal) { if (line) console.log(line); goal = a[1]; line = `  g${goal + 1} ${JSON.stringify(goals[goal] ?? '')} from ${a[0].toFixed(0)} s: `; }
    const m = (b[2] > a[2] ? 'k' : '') + (log.slice(i, i + 10).some(r => r[3] > 1) ? '*' : '') + (a[5] ? 'B' : ''); if (m) line += `${a[0].toFixed(0)}${m} `; }
  console.log(line);
}
