// Cuts the filmed shots into finished Shorts: the hook, captions in time with the voices, the itch link on screen from the first
// frame to the last, an end card, and the level's own music under it all.
//   node compose.mjs 1,2,3 | all        -> out/shorts-levels/final/01-relay-station.mp4
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { homedir } from 'node:os';
import { readdirSync } from 'node:fs';
import { SHORTS, LINK } from './plan.mjs';
import { root, work } from './stage.mjs';
const CARD = 3.4, HOOK = 3.2, shots = JSON.parse(await readFile(join(work, 'shots.json'), 'utf8')), levels = JSON.parse(await readFile(join(work, 'levels.json'), 'utf8'));
const wanted = process.argv[2] === 'all' ? Object.keys(SHORTS).map(Number) : process.argv[2].split(',').map(Number);
await mkdir(join(work, 'final'), { recursive: true }); await mkdir(join(work, 'art'), { recursive: true });
const base = join(homedir(), 'AppData', 'Local', 'ms-playwright');
const exe = readdirSync(base).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]).flatMap(b => ['chrome-win64', 'chrome-win'].map(d => join(base, b, d, 'chrome.exe'))).find(existsSync);
const browser = await chromium.launch({ executablePath: exe }), page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const [site, path] = LINK.split('/'), esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Kept clear of what YouTube lays over a Short: its bottom quarter, and the buttons down the right of the lower half.
await page.setContent(`<style>
  * { box-sizing: border-box; margin: 0; } html, body { background: transparent; } body { width: 1080px; height: 1920px; position: relative; font-family: Bahnschrift, 'Segoe UI', sans-serif; color: #fff; text-align: center; }
  .link { position: absolute; top: 150px; left: 50%; transform: translateX(-50%); width: 1020px; padding: 16px 10px 18px; border-radius: 26px; background: rgba(3, 12, 22, .86); border: 4px solid #5fe3ff; box-shadow: 0 0 34px rgba(60, 200, 255, .45); }
  .link small { display: block; font-size: 32px; letter-spacing: .16em; font-weight: 600; color: #ffce7a; } .link b { display: block; margin-top: 4px; font-size: 47px; font-weight: 700; letter-spacing: 0; white-space: nowrap; }
  .link b i { font-style: normal; color: #5fe3ff; } s { text-decoration: none; font-size: .72em; font-weight: 600; color: #a9c9d8; }
  .hook { position: absolute; top: 350px; left: 60px; right: 60px; } .hook span { display: inline; font-family: 'Arial Black', Impact, sans-serif; font-size: 82px; line-height: 1.2; text-transform: uppercase; -webkit-text-stroke: 14px #04101c; paint-order: stroke fill; text-shadow: 0 8px 30px #000; }
  .hook em { display: block; margin-top: 18px; font-style: normal; font-size: 36px; font-weight: 700; letter-spacing: .14em; color: #ffce7a; -webkit-text-stroke: 8px #04101c; paint-order: stroke fill; }
  .words { position: absolute; top: 1270px; left: 70px; right: 130px; } .words small { display: block; font-size: 32px; letter-spacing: .2em; font-weight: 700; color: #5fe3ff; -webkit-text-stroke: 7px #04101c; paint-order: stroke fill; margin-bottom: 6px; }
  .words span { font-size: 70px; font-weight: 700; line-height: 1.15; -webkit-text-stroke: 13px #04101c; paint-order: stroke fill; text-shadow: 0 5px 20px #000; }
  .card { position: absolute; inset: 0; background: linear-gradient(rgba(2, 8, 16, .82), rgba(2, 8, 16, .74) 65%, rgba(2, 8, 16, .5)); } .card > * { position: absolute; left: 0; right: 0; }
  .card h1 { top: 400px; font-family: Consolas, monospace; font-size: 118px; letter-spacing: .06em; color: #7feaff; text-shadow: 0 0 40px #2ab8ff; } .card h2 { top: 545px; font-size: 40px; letter-spacing: .2em; font-weight: 600; color: #ffce7a; }
  .card .go { top: 700px; font-size: 66px; font-weight: 700; } .card .url { top: 830px; left: 40px; right: 40px; padding: 34px 10px 40px; border-radius: 34px; border: 5px solid #5fe3ff; background: rgba(4, 20, 34, .92); box-shadow: 0 0 60px rgba(60, 200, 255, .5); font-size: 80px; line-height: 1.14; font-weight: 700; }
  .card .url i { font-style: normal; color: #5fe3ff; } .card .or { top: 1130px; font-size: 44px; line-height: 1.45; font-weight: 600; color: #cfe9f5; } .card .or b:first-child { color: #ffce7a; }
</style><body></body>`);
const art = async (name, html) => { await page.evaluate(h => { document.body.innerHTML = h; }, html); await page.evaluate(() => document.fonts.ready); const file = join(work, 'art', name + '.png'); await page.screenshot({ path: file, omitBackground: true }); return file; };

// The loudest stretch of a tune, so the music is already going when the Short begins.
function bestStart(file, seconds) {
  const raw = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-ac', '1', '-ar', '2000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }).stdout, x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), sum = [0];
  for (let i = 0; i + 200 <= x.length; i += 200) { let s = 0; for (let k = 0; k < 200; k++) s += x[i + k] ** 2; sum.push(sum.at(-1) + s); }
  const n = Math.ceil(seconds * 10); let best = 0, most = -1;
  for (let i = 0; i + n < sum.length; i++) { const v = (sum[i + n] - sum[i]) / n + 0.4 * (sum[Math.min(i + 10, sum.length - 1)] - sum[i]) / 10; if (v > most) { most = v; best = i; } }
  return best / 10;
}
const run = (args) => new Promise((done, fail) => { const p = spawn('ffmpeg', args, { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('close', c => c ? fail(new Error('ffmpeg ' + c)) : done()); });

for (const sector of wanted) {
  const id = String(sector).padStart(2, '0'), cut = shots[sector], level = levels[sector - 1], slug = `${id}-${level.title.toLowerCase().replace(/\W+/g, '-')}`, short = SHORTS[sector];
  const link = await art(`${id}-link`, `<div class="link"><small>FREE DEMO IN YOUR BROWSER</small><b><s>https://</s>${site}<i>/${path}</i></b></div>`);
  const total = cut.total, cardAt = total - CARD, layers = [[link, 0, cardAt + 0.2, 0, 0]];
  layers.push([await art(`${id}-hook`, `<div class="hook"><span>${esc(short.hook)}</span><em>LEVEL ${sector} OF 36 // ${esc(level.title)}</em></div>`), 0, HOOK, 0, 0.3]);
  for (const line of cut.voice) {
    const { who, words } = JSON.parse(await readFile(join(work, 'words', `${line.clip}.json`), 'utf8')), phrases = [[]];
    for (const w of words) { phrases.at(-1).push(w); if (/[.,?!:;]$/.test(w[0])) phrases.push([]); }
    // Each phrase in even pieces, so that no short word is left on its own.
    const text = (ws) => ws.map(w => w[0]).join(' '), groups = phrases.filter(p => p.length).reduce((all, p) => { const last = all.at(-1); if (last && /[,:;]$/.test(text(last)) && text([...last, ...p]).length <= 25) last.push(...p); else all.push([...p]); return all; }, []).flatMap(p => {
      const pieces = Math.ceil(text(p).length / 25), out = [[]];
      for (const w of p) { const left = text(p).length / pieces; if (out.length < pieces && out.at(-1).length && text([...out.at(-1), w]).length - w[0].length / 2 > left) out.push([]); out.at(-1).push(w); }
      return out;
    }).map(ws => ({ text: text(ws), from: ws[0][1], to: ws.at(-1)[2] }));
    for (const [k, g] of groups.entries()) layers.push([await art(`${id}-${line.clip}-${k}`, `<div class="words"><small>${esc(who)}</small><span>${esc(g.text)}</span></div>`), line.at + g.from, Math.min(cardAt + 0.1, line.at + (groups[k + 1] ? Math.min(groups[k + 1].from, g.to + 0.6) : g.to + 0.3)), 0, 0]);
  }
  layers.push([await art(`${id}-card`, `<div class="card"><h1>CHOIRBREAKER</h1><h2>LEVEL ${sector} OF 36</h2><div class="go">PLAY THE FREE DEMO</div><div class="url"><s>https://</s>${site.replace('.itch.io', '')}<br><i>.itch.io/${path}</i></div><div class="or"><b>First 4 levels free</b><br>or search <b>Choirbreaker</b> on itch.io</div></div>`), cardAt, total + 1, 0.25, 0]);
  const clips = cut.shots.map((_, k) => join(work, 'clips', `${id}-${'abc'[k]}`)), tune = join(root, 'play', 'audio', `${level.score[0]}.mp3`), args = ['-y', '-loglevel', 'error'];
  for (const c of clips) args.push('-i', `${c}.mp4`); for (const c of clips) args.push('-i', `${c}.wav`);
  args.push('-ss', String(bestStart(tune, total)), '-i', tune); for (const v of cut.voice) args.push('-i', join(root, 'play', 'audio', `${v.clip}.mp3`));
  const n = clips.length, first = 2 * n + 1 + cut.voice.length; // A picture that does not fade is read once and held.
  for (const [file, from, to, fadeIn, fadeOut] of layers) args.push(...(fadeIn || fadeOut ? ['-loop', '1', '-framerate', '60', '-t', String(Math.min(to, total) - from)] : []), '-i', file);
  const L = cut.long, f = [];
  clips.forEach((_, k) => { f.push(`[${k}:v]trim=0:${L},setpts=PTS-STARTPTS,fps=60,format=yuv420p[v${k}]`, `[${n + k}:a]atrim=0:${L},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${L - 0.08}:d=0.08[s${k}]`); });
  f.push(`${clips.map((_, k) => `[v${k}][s${k}]`).join('')}concat=n=${n}:v=1:a=1[game][fx]`);
  let last = 'game';
  layers.forEach(([, from, to, fadeIn, fadeOut], k) => {
    const fades = [fadeIn && `fade=t=in:st=0:d=${fadeIn}:alpha=1`, fadeOut && `fade=t=out:st=${(to - from - fadeOut).toFixed(2)}:d=${fadeOut}:alpha=1`, (fadeIn || fadeOut) && `setpts=PTS+${from.toFixed(3)}/TB`].filter(Boolean).join(',');
    f.push(`[${first + k}:v]format=rgba${fades ? ',' + fades : ''}[o${k}]`, `[${last}][o${k}]overlay=0:0:eof_action=repeat:enable='between(t,${from.toFixed(3)},${(to - 0.001).toFixed(3)})'[g${k}]`); last = `g${k}`;
  });
  const voices = cut.voice.map((v, k) => { f.push(`[${2 * n + 1 + k}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-2,aresample=48000,adelay=${Math.round(v.at * 1000)}|${Math.round(v.at * 1000)}[t${k}]`); return `[t${k}]`; });
  f.push(`${voices.join('')}amix=inputs=${voices.length}:normalize=0:duration=longest,apad=whole_dur=${total},asplit=3[say][duck1][duck2]`);
  f.push(`[${2 * n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${total},loudnorm=I=-18:TP=-3,aresample=48000[tune]`, `[tune][duck1]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=350[low]`);
  f.push(`[fx]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-19:TP=-3,aresample=48000[bang]`, `[bang][duck2]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=250[thud]`);
  f.push(`[low][thud][say]amix=inputs=3:normalize=0:duration=longest,atrim=0:${total},loudnorm=I=-14:TP=-1.2,aresample=48000,afade=t=out:st=${(total - 0.5).toFixed(2)}:d=0.5[out]`);
  const file = join(work, 'final', `${slug}.mp4`), script = join(work, 'art', `${id}-filter.txt`); await writeFile(script, f.join(';\n'));
  await run([...args, '-/filter_complex', script, '-map', `[${last}]`, '-map', '[out]', '-t', String(total), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '24M', '-bufsize', '48M', '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', `${file}.part.mp4`]); await rename(`${file}.part.mp4`, file); // whole or not there
  console.log(`${slug}.mp4  ${total.toFixed(1)} s`);
}
await browser.close();
// For tools/youtube/schedule_shorts.py: what each finished file is called on YouTube.
await writeFile(join(work, 'uploads.json'), JSON.stringify(Object.fromEntries(Object.entries(SHORTS).map(([n, s]) => [`${n.padStart(2, '0')}-${levels[n - 1].title.toLowerCase().replace(/\W+/g, '-')}`, s.title])), null, 1));
