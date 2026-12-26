// Films the shots chosen by pick.mjs: flies the level again exactly as it was scouted, and saves every frame of those moments
// with the sound effects that go with them (no music or voices).
//   node film.mjs <level>     -> out/shorts-levels/clips/01-a.mp4 and 01-a.wav, and b, c
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { open, takeOff, work } from './stage.mjs';
const sector = Number(process.argv[2]), FPS = 60, name = String(sector).padStart(2, '0');
const { seed, shots, long } = JSON.parse(await readFile(join(work, 'shots.json'), 'utf8'))[sector], began = Date.now();
await mkdir(join(work, 'clips'), { recursive: true });
const { page, close } = await open();
// The game makes its sounds when it first hears of a sound device; give it one, so they are ready by the first shot.
await page.evaluate(async () => { window.radix.recordAudio(1); await new Promise(r => setTimeout(r, 2500)); await window.radix.finishAudio(); });
await takeOff(page, sector, seed);
for (const [k, shot] of shots.entries()) {
  // Fly on to where the shot starts.
  for (;;) if (await page.evaluate(from => { const wall = performance.now(); while (performance.now() - wall < 3000) { if (window.autopilot.state().t >= from - 0.004) return true; if (window.tick().done) return true; } return false; }, shot.from)) break;
  await page.evaluate(s => window.radix.recordAudio(s), long + 0.5);
  const file = join(work, 'clips', `${name}-${'abc'[k]}`), frames = Math.ceil((long + 0.3) * FPS);
  const film = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', '-threads', '4', `${file}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  const finished = new Promise(r => film.on('close', r));
  for (let n = 0; n < frames; n++) {
    // The game's bars run where the hook is written.
    if (k === 0 && (n === 0 || n === 192)) await page.evaluate(on => { for (const bar of document.querySelectorAll('.boss, #warningText')) bar.style.visibility = on ? '' : 'hidden'; }, n > 0);
    await page.evaluate(() => { window.tick(); return new Promise(r => requestAnimationFrame(r)); }); // the game draws first in this same frame
    if (!film.stdin.write(await page.screenshot({ type: 'jpeg', quality: 93 }))) await new Promise(r => film.stdin.once('drain', r));
  }
  film.stdin.end(); await finished;
  await writeFile(`${file}.wav`, Buffer.from(await page.evaluate(() => window.radix.finishAudio()), 'base64'));
}
await close();
console.log(`${name} filmed: ${shots.length} shots of ${long.toFixed(1)} s in ${((Date.now() - began) / 1000).toFixed(0)} s`);
