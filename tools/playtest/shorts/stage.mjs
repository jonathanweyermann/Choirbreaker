// Opens the game for filming with every flight repeatable: the same level and seed always fly the same way, so one pass can
// look for the best moments (scout.mjs) and a second can film exactly those (film.mjs). The game on disk is not changed;
// the copy served here has a few lines swapped.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

export const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '..', '..', '..');
export const work = resolve(here, '..', 'out', 'shorts-levels');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg' };

function swap(source, from, to) {
  if (source.split(from).length !== 2) throw new Error(`play/index.html: expected this once: ${from}`);
  return source.replace(from, () => to);
}
function filmCopy(source) {
  // Things worked out a few milliseconds at a time take as long as the machine does: finish them in one go.
  source = swap(source, 'do step = side.search.next(); while (!step.done && performance.now() < until);', 'do step = side.search.next(); while (!step.done);');
  source = swap(source, '} while (waySearch && performance.now() < until);', '} while (waySearch);');
  // Sounds draw their own random numbers, so a flight goes the same with sound and without.
  const from = source.indexOf('function wireMusic()'), to = source.indexOf('function playScore()');
  source = source.slice(0, from) + source.slice(from, to).replaceAll('Math.random()', 'Math.loose()') + source.slice(to);
  // The voices and captions are put in afterwards.
  source = swap(source, 'function say(line, briefing = false) {', 'function say(line, briefing = false) { return;');
  return swap(source, 'window.radix = { TRACKS,', `window.radix = { setView(name) { setOption('view', name); showView(); settleRig(); }, setSound() { setOption('music', 0); }, get explosions() { return explosions; },
        basis, ENEMY_TYPES, TRACKS,`);
}

export async function open({ width = 540, height = 960, scale = 2 } = {}) {
  const server = createServer(async (req, res) => {
    const path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    try {
      let body = await readFile(path);
      if (path.endsWith('index.html')) body = filmCopy(body.toString());
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body);
    } catch (error) { if (path.endsWith('.html')) console.error(String(error)); res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = join(homedir(), 'AppData', 'Local', 'ms-playwright');
  const builds = (await readdir(base)).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]);
  const executablePath = process.env.CHROME || builds.flatMap(b => ['chrome-win64', 'chrome-win'].map(d => join(base, b, d, 'chrome.exe'))).find(existsSync);
  const browser = await chromium.launch({ executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on('pageerror', e => console.log('page error:', String(e)));
  // Two streams of random numbers: `sim` while the game is being stepped, `loose` for everything drawn or heard.
  await page.addInitScript(() => {
    const stream = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let sim = stream(1); Math.loose = stream(99); window.stepping = false;
    Math.random = () => window.stepping ? sim() : Math.loose();
    window.reseed = (seed) => { sim = stream(seed * 7919 + 13); };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/play/index.html?debug`);
  await page.waitForFunction(() => window.radix && window.radix.level, null, { timeout: 60000 });
  await page.waitForTimeout(3500); // the sculpted models unpack
  await page.addScriptTag({ content: await readFile(join(here, '..', 'autopilot.js'), 'utf8') });
  await page.addStyleTag({ content: '.boss { top: 172px !important; } .status { top: 39% !important; } .cockpit, .controls, .top, #captionBox, #powerBar, .corner {  display: none !important; }' });
  return { page, close: async () => { await browser.close(); server.close(); } };
}

// Starts a level's flight. `tick` then moves it on by exactly one step of a sixtieth of a second.
export async function takeOff(page, sector, seed, view = 'chase') {
  return page.evaluate(([sector, seed, view]) => {
    const R = window.radix;
    R.setSound(); R.setView(view); window.reseed(seed); window.stepping = true;
    const plan = window.autopilot.begin(sector - 1, 'combat', { smooth: true });
    R.debugFlags.god = true; R.weaponLevel = Math.max(R.weaponLevel, 3);
    window.stepping = false;
    window.tick = () => { window.stepping = true; const r = window.autopilot.run(1 / 121, 1e9, 1e9); window.stepping = false; return r; };
    return plan;
  }, [sector, seed, view]);
}
