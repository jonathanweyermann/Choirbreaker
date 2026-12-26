// Stills from a seeded flight, to see what a shot will show before filming it.
//   node peek.mjs <level> <seed> <from>-<to>[,<from>-<to>…] [stills each]   -> out/shorts-levels/peek-02.jpg, a row for each stretch
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { open, takeOff, work } from './stage.mjs';
const sector = Number(process.argv[2]), seed = Number(process.argv[3]), each = Number(process.argv[5] || 7), rows = process.argv[4].split(',').map(r => r.split('-').map(Number)).sort((a, b) => a[0] - b[0]);
const { page, close } = await open({ width: 540, height: 960, scale: 0.5 }); await takeOff(page, sector, seed);
const times = rows.flatMap(([a, b]) => Array.from({ length: each }, (_, k) => a + (b - a) * k / (each - 1))), pics = []; let tick = 0;
for (const t of times) {
  const to = Math.round(t * 60); while (tick < to) { const n = Math.min(600, to - tick); await page.evaluate(n => { for (let i = 0; i < n; i++) window.tick(); }, n); tick += n; }
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); pics.push(await page.screenshot({ type: 'jpeg', quality: 88 }));
}
await close();
const out = join(work, `peek-${String(sector).padStart(2, '0')}.jpg`), p = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '1', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=230:-1,tile=${each}x${rows.length}`, '-frames:v', '1', out], { input: Buffer.concat(pics) });
if (p.status) console.log(String(p.stderr)); console.log(out);
