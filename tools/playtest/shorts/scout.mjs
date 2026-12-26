// Flies whole levels without filming and writes down, ten times a second, how much is going on.
//   node scout.mjs 1-12 [seed] [seconds]      -> out/shorts-levels/scout/01-s1.json
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { open, takeOff, work } from './stage.mjs';
const [from, to = from] = process.argv[2].split('-').map(Number), seed = Number(process.argv[3] || 1), limit = Number(process.argv[4] || 540), view = process.argv[5] || 'chase';
await mkdir(join(work, 'scout'), { recursive: true });
const { page, close } = await open({ scale: 1 });
for (let sector = from; sector <= to; sector++) {
  const began = Date.now(), plan = await takeOff(page, sector, seed, view), log = [];
  for (;;) {
    const part = await page.evaluate(limit => {
      const R = window.radix, A = window.autopilot, out = [], seen = window.seenBlasts ||= new WeakSet(), wall = performance.now();
      while (performance.now() - wall < 3000) {
        let blast = 0, near = 0, done = null;
        const p0 = R.ship.position.slice(), y0 = R.ship.yaw, h0 = R.ship.pitch;
        for (let k = 0; k < 6 && !done; k++) {
          const r = window.tick(); done = r.done || null;
          const s = R.ship, f = R.basis(s.yaw, s.pitch, 0).forward;
          for (const e of R.explosions) if (!seen.has(e)) { seen.add(e); const d = e.position.map((v, i) => v - s.position[i]), l = Math.hypot(...d) || 1, front = (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / l; if (front > 0.9 && l < 90) blast += (e.scale || 1) * Math.min(1.5, 25 / l); }
        }
        const s = R.ship, f = R.basis(s.yaw, s.pitch, 0).forward;
        let boss = 0;
        for (const e of R.enemies) if (e.hp > 0) { const d = e.position.map((v, i) => v - s.position[i]), l = Math.hypot(...d) || 1, front = (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / l; if (front > 0.92 && l < 70) { near += Math.min(1, 22 / l); if (R.ENEMY_TYPES[e.type].boss && e.active) boss = Math.max(boss, Math.min(1, 40 / l)); } }
        const S = A.state(), turn = Math.abs(Math.atan2(Math.sin(s.yaw - y0), Math.cos(s.yaw - y0))) + Math.abs(s.pitch - h0);
        out.push([+S.t.toFixed(2), R.objective, R.kills, +blast.toFixed(2), +near.toFixed(2), +boss.toFixed(2), +Math.hypot(...s.position.map((v, i) => v - p0[i])).toFixed(2), +turn.toFixed(3), S.unstick ? 1 : 0, ...s.position.map(v => +v.toFixed(1)), R.firing ? 1 : 0]);
        if (done || S.t > limit) return { out, done: done || 'limit' };
      }
      return { out };
    }, limit);
    log.push(...part.out);
    if (part.done) { console.log(`${sector} ${plan.title}: ${part.done} at ${log.at(-1)[0]} s, goal ${log.at(-1)[1] + 1}/${plan.objectives.length}, kills ${log.at(-1)[2]} (${((Date.now() - began) / 1000).toFixed(0)} s)`);
      await writeFile(join(work, 'scout', `${String(sector).padStart(2, '0')}-s${seed}${view === 'chase' ? '' : '-' + view}.json`), JSON.stringify({ sector, seed, title: plan.title, goals: plan.objectives, done: part.done, log })); break; }
  }
}
await close();
