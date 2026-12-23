// node tools/music/page.mjs writes dist/music/index.html, a page to listen to the rendered samples on.
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../dist/music');
const NOTES = [
  ['Forty Thousand', 'Main theme. A broad symphonic adventure: the tune in the horns, then trumpets and violins, then everyone with choir.', 'Title screen, Requiem departures', 'Horn-led theme, as in Starfield'],
  ['The Silence', 'Slow strings, a cello answering, one distant voice. Grief, held back.', 'Story screens, Trophy Field', 'The string adagio Homeworld is known for'],
  ['Eleven Tones', 'Eleven voices stack the Choir\'s chord one at a time, exactly in tune. Then it slides into a cluster.', 'Choir Spires, the first sight of the star', 'From your story: the chord of eleven tones'],
  ['Scramble', 'Fast battle music in seven: driving low strings, brass, big drums, a choir spitting the accents.', 'Launch Silos, Orbital Yards', 'Cinematic dogfight scoring'],
  ['Requiem, Under Way', 'A naval march. Low brass, side drums, and the men of the choir at the end.', 'Requiem scenes, High Station', 'Classic military space opera'],
  ['Caravan of Ash', 'A reed over a drone, hand drums, plucked strings and low chanting.', 'Dune Wells, Ash Mesas, Rift Lands', 'Homeworld\'s tribal drums and desert planet'],
  ['Glass Moon', 'Celesta, harp and flute in three, with cold high strings.', 'Glacier Moon, Crystal Canyon', 'Quiet exploration music'],
  ['Long Orbit', 'Analogue synths and a running sequence, then a full orchestra comes up underneath.', 'Signal Spire, Tether Anchor', 'Mass Effect\'s 80s synths with orchestra'],
  ['In the Walls', 'Horror. Sliding string clusters, tapped bows, a heartbeat, two very loud moments.', 'Hive Warrens, Abyss Shaft', 'Dead Space\'s chance-based orchestra'],
  ['Hive Queen', 'Boss fight. Chanting, giant drums and distorted low brass, with one quiet passage before the end.', 'Hive Queen, Omega Sentinel, Void Herald', 'Modern trailer-style hybrid'],
  ['Mirror Archive', 'Pipe organ and piano in patterns that read the same both ways, building to one enormous chord.', 'Mirror Archive, Suncatcher', 'Minimalist, organ-led science fiction'],
  ['Last Pilot', 'A duel. Spanish guitar and handclaps in a twelve-count, then the orchestra joins in.', 'A rival ace, or the last sector', 'Ace Combat Zero\'s flamenco finale'],
  ['Far Lantern', 'Piano, solo cello and clarinet. Small and warm: what is left of home.', 'Upgrade bay, briefings', 'Quiet between-missions music'],
  ['The Drowned Fleet', 'A long rolling swell in six: harp and cellos as waves, a horn call, then the wave breaks.', 'Storm Reef, Drowned Docks, Sunless Sea', 'Sea music, for the ocean moon'],
  ['The Song Stops', 'Victory. The main tune turns to the major, and the wrong note becomes the bright one.', 'Ending, credits', 'A full orchestral finale'],
  ['Relay, Rebuilt', 'The first level\'s old track: the same tune and chords, faster, with a full drum kit, guitars and a proper bass.', 'Relay Station', 'The game\'s own Relay', 'relay'],
  ['Press, Rebuilt', 'The old industrial stomp with its tune kept. Hydraulics, anvils, guitars and a much heavier bass.', 'Relay Station, foundry sectors', 'The game\'s own Press', 'press'],
  ['Red Alarm', 'A hull breach. Galloping bass, a two-note alarm, strings sawing behind, and the last chorus a tone higher.', 'Escapes, Launch Silos, timed objectives', 'Old foundry tracks, with strings'],
  ['Overrun', 'Outnumbered. Rolling bass, a screaming acid line and a tune in sixteenths that keeps climbing.', 'Hive sectors, the arena', 'Old Rivet and Hivemind'],
  ['Zero Margin', 'No way back. Fast breakbeats, a snarling bass, strings and brass on top. The fastest of the five.', 'Boss fights, the final run', 'Drum and bass, new to the game'],
  ['Rivet, Rebuilt', 'A hammer on every beat, a riveter on the off-beats, and the old riff from the first bar.', 'Launch Silos, Magma Gorge, Rift Lands', 'The game\'s own Rivet', 'rivet'],
  ['Anvil, Rebuilt', 'A machine that marches. Bass in octaves, a snare like a slammed door, and the tune in threes.', 'Tether Anchor, Refinery Terraces', 'The game\'s own Anvil', 'anvil'],
  ['Acidbath, Rebuilt', 'The squelching line never stops turning. In the break there are two, one in each ear.', 'Toxin Refinery', 'The game\'s own Acidbath', 'acidbath'],
  ['Nadir, Rebuilt', 'The wide, soaring one. Chopped chords, rolling bass and a tune that keeps reaching up.', 'Ore Belt, Sunless Sea', 'The game\'s own Nadir', 'nadir'],
  ['Void, Rebuilt', 'Guitars locked to a stumbling kick, and a choir that is not on your side.', 'Choir Spires, Heart of the Void', 'The game\'s own Void', 'void'],
  ['Gorge, Rebuilt', 'An avalanche. The tune starts at once, with toms and double kicks rolling under it.', 'Magma Gorge', 'The game\'s own Gorge', 'gorge'],
  ['Boss, Rebuilt', 'The boss theme with real weight: brass, sawing strings, and a break where it is hurt but not finished.', 'Boss fights', 'The game\'s own boss theme', 'boss'],
  ['Kill Switch', 'Flat out on guitars and fast rock drums. The least electronic of the lot.', 'Hangar fights, the arena', 'Industrial metal'],
  ['Burn Rate', 'Big broken beats and a filthy bass, with a tune in threes running across them.', 'Orbital Yards, salvage runs', 'Big beat'],
  ['Hornets', 'A cloud of small, fast, angry things. Four strokes to every note, circling from ear to ear.', 'Hive Warrens, drone swarms', 'Fast trance, very little mercy'],
  ['Iron Stride', 'A giant\'s walk in triplets. Slower feet than the others, and far more weight.', 'Core Breach, heavy enemies', 'Stomping industrial shuffle'],
  ['Countdown', 'A clock running out. Every eight bars the whole track goes up a semitone and gains a layer.', 'Timed escapes', 'One long climb'],
  ['Ghost Signal', 'Cold machinery on a broken beat, with a choir a long way behind it.', 'Signal Spire, Mirror Archive', 'Electro, with choir'],
  ['Redline', 'Past the limit. Two-step drums at full speed and a riff that bites in threes.', 'Chases, the final run', 'Drum and bass'],
  ['Last Light', 'Everything left, all at once. The most hopeful of them, and it lifts a tone for the last run.', 'The last sector, the ending', 'Racing synths, strings and brass'],
];
const files = readdirSync(dir).filter(f => f.endsWith('.mp3')).sort();
const tracks = files.map((file, i) => {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, file), '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 }), x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), bars = 120, peaks = [];
  for (let b = 0; b < bars; b++) { let e = 0; const a = Math.floor(b * x.length / bars), z = Math.floor((b + 1) * x.length / bars); for (let k = a; k < z; k++) e += x[k] * x[k]; peaks.push(Math.sqrt(e / (z - a))); }
  const top = Math.max(...peaks), [name, about, where, after, old] = NOTES[i];
  return { file, name, about, where, after, old, secs: Math.round(x.length / 8000), peaks: peaks.map(p => Math.max(4, Math.round(p / top * 100))).join(' ') };
});
const LINES = [
  ['Captain Halvorsen', 'Commands the Requiem. Dry, controlled, never raises her voice.', 'Before launch', '"Dissonance, this is Halvorsen. Fourteen months we\'ve kept our mouths shut to get here. I\'d like to keep it that way. That station is how they talk to each other, and right now, nobody on it knows you exist. Go in. Put the lights out. And don\'t stop at the first switch. Anything that hums, I want quiet. Then climb, and take its voice. They needed forty hours for Earth. Let\'s see what one pilot can do before breakfast."', 'When the relay control dies', '"Lights are out, and they\'re still talking. So it has a second heart. Somewhere cold. Go and find it."'],
  ['Dr. Reyes', 'Built the ship from one of theirs. Nervous, clever, hints rather than orders.', 'Before launch', '"Okay. It\'s Reyes. When you get close to that station, the ship\'s going to hum. That\'s normal. It used to belong to them. From a distance they\'ll think you\'re one of theirs, coming home. Up close... don\'t let anything get a good look at you. I\'ve had their machines in pieces on my bench, and they never build just one of anything that matters. So if you kill it and it keeps breathing, you haven\'t killed it. Follow the cold. Then go up. They always put the voice at the top."', 'At the uplink\'s shield', '"Huh. There\'s something turning around that dish. A shield, with a gap in it. Don\'t chase the gap. Hold still, and let it come to you."'],
  ['The deck chief', 'A new character. Gruff, joking, explains the job as if it were plumbing.', 'Before launch', '"Morning, sunshine. I just finished painting that ship, so do me a favor and bring it back. Now. You ever have neighbors who never shut up? Same job. First you cut the power. They\'ll have a generator, the loud ones always do, so you cut that too. Then you get up on the roof and you break the damn antenna. There\'s a door at the top when you\'re done. Don\'t wait around for a thank-you."', 'At the locked dish stair', '"Stairs are locked? Oh, no. If only somebody had bolted a cannon to your ship."'],
];
const VOICE = ['1-halvorsen-briefing', '2-halvorsen-relay-down', '3-reyes-briefing', '4-reyes-shield', '5-chief-briefing', '6-chief-locked-stair'];
const clips = (k, who) => `<div class="clips"><button data-clip="voice/${VOICE[k]}.mp3" data-name="Play" aria-label="Play ${who}, clean">Play</button><button data-clip="voice/${VOICE[k]}-radio.mp3" data-name="Play over radio" aria-label="Play ${who}, over radio">Play over radio</button></div>`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const rings = Array.from({ length: 11 }, (_, k) => { const r = 62 + k * 21; return k === 10 ? `<circle class="odd" cx="300" cy="300" r="${r}" stroke-dasharray="${r * 5.1} ${r * 1.18}" transform="rotate(-62 300 300)"/>` : `<circle cx="300" cy="300" r="${r}" stroke-opacity="${(0.9 - k * 0.055).toFixed(2)}"/>`; }).join('');
const row = (t, i) => `<li id="t${i + 1}"><div class="wrap row"><button class="play" aria-label="Play ${esc(t.name)}"><svg viewBox="0 0 20 20"><path d="M4 2l14 8-14 8z"/></svg></button><div><h3>${i + 1}. ${esc(t.name)}</h3><p>${esc(t.about)}</p><p class="meta"><b>Could go in:</b> ${esc(t.where)}<br><b>Style:</b> ${esc(t.after)}</p>${t.old ? `<div class="clips"><button data-clip="old/${t.old}.mp3" data-name="Hear the old version" aria-label="Play the old ${t.old} track">Hear the old version</button></div>` : ''}</div><div class="sound"><div class="wave"><svg viewBox="0 0 480 100" preserveAspectRatio="none" aria-hidden="true">${t.peaks.split(' ').map((p, k) => `<rect x="${k * 4}" y="${50 - p / 2}" width="2.6" height="${p}"/>`).join('')}</svg><svg class="past" viewBox="0 0 480 100" preserveAspectRatio="none" aria-hidden="true" style="clip-path:inset(0 100% 0 0)">${t.peaks.split(' ').map((p, k) => `<rect x="${k * 4}" y="${50 - p / 2}" width="2.6" height="${p}"/>`).join('')}</svg><input type="range" min="0" max="${t.secs}" step="0.1" value="0" id="seek${i + 1}" aria-label="Position in ${esc(t.name)}"></div><div class="time"><span>0:00</span><span>${clock(t.secs)}</span></div></div><div class="pick"><button data-v="keep" aria-pressed="false">Keep</button><button data-v="drop" aria-pressed="false">Drop</button></div></div></li>`;

writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Choirbreaker music samples</title>
<meta name="claude:search" content="A listening page with twenty one-minute driving electronic tracks and fifteen orchestral music samples for the space shooter Choirbreaker, each with a waveform player, notes on where it could go in the game, and keep or drop buttons. Below are level 1 briefings recorded in three voices, clean and over a radio. Dark red page with a ringed star. Also: soundtrack audition, music demo reel.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;600&display=swap">
<style>
:root{color-scheme:dark;--bg:#2b0710;--deep:#1c040a;--red:#c8102e;--bone:#f7e9dc;--dim:#d9b3a8;--hot:#ff7a4d}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--bone);font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Marcellus,Georgia,serif;font-weight:400;line-height:1.08;margin:0;text-wrap:balance}
h1{font-size:clamp(34px,6vw,52px)}h2{font-size:clamp(28px,4.4vw,40px)}h3{font-size:22px}p{margin:0;max-width:66ch}
.wrap{max-width:1160px;margin:auto;padding-inline:20px}
header{background:var(--red);overflow:clip}
header .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:24px}
header div div{padding-block:44px;display:grid;gap:18px;justify-items:start}
header svg{width:118%;margin:-34px 0 -34px;display:block}header circle{fill:none;stroke:var(--bone);stroke-width:2}header .star{fill:var(--bone);stroke:none}header .odd{stroke:var(--deep);stroke-width:7}
header text{fill:var(--deep);font:600 19px Figtree,sans-serif}
button{font:600 16px Figtree,sans-serif;color:inherit;background:none;border:1.5px solid currentColor;border-radius:99px;min-height:44px;padding:0 20px;cursor:pointer}
button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid var(--hot);outline-offset:3px}
header button{background:var(--bone);color:var(--deep);border-color:var(--bone)}
.list{list-style:none;margin:0;padding:0}
.list li{border-bottom:1px solid #5d1b27}
.list li.on{background:var(--deep)}
.row{display:grid;grid-template-columns:56px minmax(0,1.15fr) minmax(0,1fr) auto;gap:6px 22px;align-items:center;padding-block:20px}
.play{width:56px;height:56px;padding:0;display:grid;place-items:center}.play svg{width:20px;fill:currentColor}.on .play{background:var(--hot);border-color:var(--hot);color:var(--deep)}
.meta{color:var(--dim);font-size:15px}.meta b{color:var(--bone);font-weight:600}
.wave{position:relative;height:60px}.wave svg{position:absolute;inset:0;width:100%;height:100%}.wave rect{fill:#8f4550}.wave .past rect{fill:var(--hot)}
.wave input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.wave:focus-within{outline:3px solid var(--hot);outline-offset:4px}
.time{font-variant-numeric:tabular-nums;color:var(--dim);font-size:14px;display:flex;justify-content:space-between}
.pick{display:flex;gap:8px}.pick button{padding:0 15px;color:var(--dim)}.pick [aria-pressed=true]{background:var(--bone);border-color:var(--bone);color:var(--deep)}
#voices .clips{margin-bottom:26px}.row .clips{margin:12px 0 0}.set>.wrap{display:grid;gap:12px;padding-top:44px;padding-bottom:12px}
#picks{position:sticky;bottom:0;background:var(--red)}#picks .wrap{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between;padding-block:10px}
#voices{background:var(--bone);color:var(--deep);padding-block:56px}#voices .wrap{display:grid;gap:34px}#voices article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr);gap:8px 36px;border-top:2px solid var(--deep);padding-top:18px}
#voices blockquote{margin:2px 0 18px;font-size:18px;max-width:62ch}#voices blockquote{margin-bottom:10px}.clips{display:flex;flex-wrap:wrap;gap:10px}.clips .on{background:#9c0c24;border-color:#9c0c24;color:var(--bone)}#voices small{font-size:14px;font-weight:600;color:#9c0c24}
@media(max-width:860px){.row{grid-template-columns:56px minmax(0,1fr)}.sound,.pick{grid-column:1/-1}.pick button{flex:1}#voices article{grid-template-columns:minmax(0,1fr)}}
@media(max-width:620px){header .wrap{grid-template-columns:minmax(0,1fr);gap:0}header div div{padding-bottom:0}header svg{width:100%;margin:-10px auto -110px}}
</style></head><body>
<header><div class="wrap"><div><h1>Music samples for Choirbreaker</h1><p>Fifteen new driving tracks, then the first five, then the fifteen orchestral ones. About a minute each, and every note is synthesized in code.</p><button id="all">Play the new fifteen</button></div>
<svg viewBox="0 0 600 600" role="img" aria-label="A star with eleven rings; the eleventh is broken"><circle class="star" cx="300" cy="300" r="40"/>${rings}</svg></div></header>
<main><section class="set"><div class="wrap"><h2>Fifteen more driving tracks</h2><p>Seven of the game's old tracks rebuilt, each with a button to hear the original, then eight new ones. Each has a beat and a shape of its own.</p></div><ol class="list">${tracks.slice(20).map((t, k) => row(t, k + 20)).join('')}</ol></section>
<section class="set"><div class="wrap"><h2>The first five driving tracks</h2><p>In the spirit of the game's first music: a kick that rarely stops, sixteenth notes throughout, a tune within seconds. The first two rebuild old tracks, so you can compare them with the originals.</p></div><ol class="list">${tracks.slice(15, 20).map((t, k) => row(t, k + 15)).join('')}</ol></section>
<section class="set"><div class="wrap"><h2>Fifteen orchestral samples</h2><p>The first set. One four-note idea, with a single wrong note in it, comes back in most of them.</p></div><ol class="list">${tracks.slice(0, 15).map(row).join('')}</ol></section>
<div id="picks"><div class="wrap"><span id="sum">Nothing picked yet</span><button id="copy">Copy my picks</button></div></div></main>
<section id="voices"><div class="wrap"><h2>Level 1, briefed three ways</h2><p>Each voice gets a briefing before launch and one line over the radio during the flight. None of them reads out the objective. Every line comes clean and as it would sound in the cockpit. These are AI voices.</p>${LINES.map(([who, how, a, x, b, y], i) => `<article><div><h3>${esc(who)}</h3><p>${esc(how)}</p></div><div><small>${esc(a)}</small><blockquote>${esc(x)}</blockquote>${clips(i * 2, who)}<small>${esc(b)}</small><blockquote>${esc(y)}</blockquote>${clips(i * 2 + 1, who)}</div></article>`).join('')}</div></section>
<script>{
const files=${JSON.stringify(tracks.map(t => t.file))},names=${JSON.stringify(tracks.map(t => t.name))},rows=files.map((_,i)=>document.getElementById('t'+(i+1))),audio=new Audio(),KEY='choirbreaker-picks';
const PLAY='M4 2l14 8-14 8z',STOP='M3 2h5v16H3zM12 2h5v16h-5z',clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let now=-1,picks={};try{picks=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const seek=i=>rows[i].querySelector('input'),show=(i,t)=>{const r=seek(i),m=Number(r.max);r.value=t;rows[i].querySelector('.past').style.clipPath='inset(0 '+(100-100*Math.min(1,t/m))+'% 0 0)';rows[i].querySelector('.time span').textContent=clock(t)};
const paint=()=>rows.forEach((r,i)=>{const on=i===now&&!audio.paused;r.classList.toggle('on',i===now);r.querySelector('path').setAttribute('d',on?STOP:PLAY);r.querySelector('.play').setAttribute('aria-label',(on?'Pause ':'Play ')+names[i])});
const play=(i,from)=>{if(i!==now){now=i;audio.src=files[i];audio.currentTime=from??(Number(seek(i).value)>=Number(seek(i).max)-1?0:Number(seek(i).value))}else if(from!=null)audio.currentTime=from;audio.play().catch(()=>{}).finally(paint)};
const tally=()=>{const k=names.filter((_,i)=>picks[i]==='keep'),d=names.filter((_,i)=>picks[i]==='drop');rows.forEach((r,i)=>r.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',picks[i]===b.dataset.v)));document.getElementById('sum').textContent=k.length||d.length?k.length+' to keep, '+d.length+' to drop':'Nothing picked yet';return 'Keep: '+(k.join(', ')||'none')+'\\nDrop: '+(d.join(', ')||'none')};
rows.forEach((r,i)=>{r.querySelector('.play').onclick=()=>i===now&&!audio.paused?audio.pause():play(i);seek(i).oninput=e=>{const t=Number(e.target.value);show(i,t);if(i===now)audio.currentTime=t};seek(i).onchange=()=>{if(i!==now)play(i)};r.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{picks[i]=picks[i]===b.dataset.v?undefined:b.dataset.v;try{localStorage.setItem(KEY,JSON.stringify(picks))}catch{}tally()})});
audio.ontimeupdate=()=>{if(now>=0)show(now,audio.currentTime)};audio.onpause=audio.onplay=paint;audio.onended=()=>{show(now,0);if(now+1<files.length)play(now+1,0);else paint()};
const talk=new Audio(),clips=[...document.querySelectorAll('[data-clip]')];let said=null;const mark=()=>clips.forEach(b=>{const on=b===said&&!talk.paused;b.classList.toggle('on',on);b.textContent=on?'Stop':b.dataset.name});
clips.forEach(b=>b.onclick=()=>{if(b===said&&!talk.paused)return talk.pause();audio.pause();said=b;talk.src=b.dataset.clip;talk.play().catch(()=>{}).finally(mark)});talk.onpause=talk.onplay=talk.onended=mark;audio.addEventListener('playing',()=>talk.pause());
document.getElementById('all').onclick=()=>{play(20,0);rows[20].scrollIntoView({block:'start'})};
document.getElementById('copy').onclick=async e=>{try{await navigator.clipboard.writeText(tally());e.target.textContent='Copied'}catch{e.target.textContent='Could not copy'}setTimeout(()=>e.target.textContent='Copy my picks',1600)};tally();
}</script></body></html>`);
console.log(`${tracks.length} tracks, ${tracks.reduce((s, t) => s + t.secs, 0)} s`);
