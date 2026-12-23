// Fifteen more driving tracks. The first seven rebuild the game's own (their tunes and chords kept); the other eight are
// new. Each has a beat and a shape of its own. Bars are counted from 0.
import { Rig } from './machine.mjs';
const FOUR = '9...9...9...9...', BACK = '....9.......9...', ALL = '6354635463546354', OFF = '..7...7...7...7.', ROLL2 = '3.3.4.4.5.5.6.6. 4455556666777889';
const LOUD = -11.5, rig = (seed, bpm, bars, prog, o = {}) => new Rig({ seed, bpm, bars, prog, loud: LOUD, ...o });
// The same few drums hit once on each of some bars.
const at = (s, names, ...bars) => { for (const b of bars) for (const n of names.split(' ')) s.drum(n, '9', b, 1); return s; };
const FILLS = [['........9.7.96.4', '............6789'], ['........97.97.75', '..........567899'], ['9.79.79.97.75.43', '....9...5.5.6789'], ['............9.75', '........9.9.9999']];
const fill = (s, kind, ...bars) => { for (const b of bars) s.drum('tom', FILLS[kind][0], b, 1, { m: kind }).drum('snare', FILLS[kind][1], b, 1, { gain: 0.85 }); return s; };
// Out of the drums and up again: chords opening, a snare roll, a breath, and the hit is the next section's.
const climb = (s, b, n, o = {}) => { s.pads(b, n, { up: o.up ?? 0, open: [-0.5, 1.4] }); s.drum('boom', '9', b, 1).drum('snare', ROLL2, b + n - 2, 2, { gain: 0.82 }).rise(b, n, 1.1).suck(b + n, 6).gap(b + n - 1, 14, 2); return s; };
const stop = (s, b, root, kind, bass, up = 0, drum = 'kick') => { s.from(b, [[root, kind]]); at(s, `${drum} boom crash`, b); s.seq(bass, '0! _ _ _ . . . . . . . . . . . .', b, 1, { up, sub: 1 }); s.chug('0! _ _ _ _ _ . . . . . . . . . .', b, 1, { up }); s.stabs('stab', '9...............', b, 1, { up, len: 4 }); return s; };
const STAC = { art: 'stac', vel: 0.85, up: 12, accent: [0, 4, 8, 12] }, CHOIR = ['bas', 'ten', 'alt', 'sop'], SAW = [0, 1, 2, 1, 3, 1, 2, 1, 0, 1, 2, 1, 3, 2, 3, 2];
// Four quick strokes on each note.
const trem = (...bars) => bars.map(b => b.split(' ').map(n => Array(4).fill(`${n}.1`).join(' ')).join(' '));

export const MORE = {
  // 21. Rivet: a hammer on every beat and the riff from the first bar.
  rivetRebuilt() {
    const s = rig(21, 150, 42, [[29, 'm', 4], [25, '', 2], [27, '', 2]], { duck: 1.1 });
    const hook = ['F5.1 r.1 F5.1 r.1 Ab5.2 F5.2 C6.2 Ab5.2 G5.4', 'F5.4 Eb5.4 C5.8', 'F5.1 r.1 F5.1 r.1 Ab5.2 F5.2 C6.2 Ab5.2 G5.4', 'Ab5.4 G5.4 F5.8', 'Db5.1 r.1 Db5.1 r.1 F5.2 Db5.2 Ab5.2 F5.2 Eb5.4', 'Db5.4 C5.4 Ab4.8', 'Eb5.1 r.1 Eb5.1 r.1 G5.2 Eb5.2 Bb5.2 G5.2 F5.4', 'Eb5.4 D5.4 Bb4.8'];
    const low = (b, n, o = {}) => s.seq('stomp', '0! . 0 0 0! . 0 0 0! . 0 0 12! . 0 12', b, n, { up: 12, sub: 0.8, ...o }), rivets = (b, n) => s.drum('anvil', '..7..7....7..7..', b, n, { gain: 0.7 }).drum('piston', '....8.......8...', b, n);
    s.tune('razor', hook.slice(0, 4), 0, { open: [-1.2, 0.2], up: -12 }); s.drum('hard', FOUR, 0, 4).drum('hat', '..6...6...6...6.', 0, 4); rivets(2, 2); low(2, 2, { open: [-1, 0] }); s.suck(4);
    s.from(4); low(4, 8, { open: 0.2 }); s.drum('hard', FOUR, 4, 8).drum('clap', BACK, 4, 8).drum('hat', ALL, 4, 8).drum('open', OFF, 4, 8); rivets(4, 8); at(s, 'crash boom', 4); s.stabs('stab', '9..7..7...9..7..', 8, 4, { up: 12, open: [-0.6, 0.6] }); s.chug('0! . 0 0 0! . 0 0 0! . 0 0 0! . 0 0', 8, 4, { up: 12, vel: 0.8 }); fill(s, 0, 11);
    s.from(12); low(12, 8, { open: 0.5 }); s.tune('razor', hook, 12, { open: 0.3 }).tune('lead', hook, 12, { up: -12, vel: 0.6 }); s.drum('hard', FOUR, 12, 8).drum('snare', BACK, 12, 8).drum('hat', ALL, 12, 8, { gain: 1.1 }).drum('open', OFF, 12, 8).drum('ride', '7.5.', 16, 4); rivets(12, 8); at(s, 'crash', 12, 16); at(s, 'boom', 12); s.chug('0! _ 0 0 0 . 0 0 0! _ 0 0 0 . 12 0', 12, 8, { up: 12 }); fill(s, 1, 19);
    // Two bars of nothing but the riveter, twice; then the climb.
    s.from(20); s.drum('hard', '9.......9.......', 20, 4).drum('anvil', '9.79.79.9.79.7.7', 20, 4).drum('piston', '....9.......9.9.', 20, 4); low(20, 6, { open: [-1.6, 0.8], vel: 0.85 }); climb(s, 22, 4, { up: 12 }); s.drum('hard', FOUR, 24, 1);
    const last = [...hook, ...hook.slice(0, 6), 'Eb5.1 r.1 Eb5.1 r.1 G5.2 Eb5.2 Bb5.2 G5.2 Eb6.4']; s.from(26); low(26, 15, { open: 0.7 }); s.tune('razor', last, 26, { open: 0.6 }).tune('lead', last, 26, { up: -12, vel: 0.8 }).tune('lead', last.slice(8), 34, { id: 'high', up: 12, vel: 0.36 });
    s.drum('hard', '9...9...9...9.7.', 26, 15).drum('snare', BACK, 26, 15).drum('clap', BACK, 26, 15).drum('hat', ALL, 26, 15, { gain: 1.2 }).drum('open', OFF, 26, 15).drum('ride', '8.6.', 26, 15); rivets(26, 15); at(s, 'crash boom', 26, 30, 34, 38); fill(s, 1, 29, 33, 37, 40); s.chug('0! 0 0 0 0! 0 0 0 0! 0 0 0 0! _ 12 0', 26, 15, { up: 12, vel: 1.05 }); s.stabs('stab', '...7..7....7..7.', 34, 7, { up: 12, open: 0.4 });
    return stop(s, 41, 29, 'm', 'stomp', 12, 'hard');
  },

  // 22. Anvil: a machine that marches. Octave bass in sixteenths, a snare like a door, and a tune in threes.
  anvilRebuilt() {
    const s = rig(22, 142, 40, [[36, 'm', 2], [32, '', 2], [39, '', 2], [34, '', 2]]);
    const hook = ['C5.3 C5.3 Eb5.2 G5.4 F5.4', 'Eb5.4 D5.4 C5.8', 'Ab4.3 Ab4.3 C5.2 Eb5.4 D5.4', 'C5.4 Bb4.4 Ab4.8', 'Eb5.3 Eb5.3 G5.2 Bb5.4 Ab5.4', 'G5.4 F5.4 Eb5.8', 'Bb4.3 Bb4.3 D5.2 F5.4 Eb5.4', 'D5.4 C5.4 Bb4.8'];
    const low = (b, n, o = {}) => s.seq('grit', '0! 0 12 12 0 0 12 0 0! 0 12 12 0 12 0 12', b, n, { sub: 0.8, ...o }), march = (b, n) => s.drum('kick', FOUR, b, n).drum('snare', '....9.......9..3', b, n).drum('hat', '8.5.8.5.8.5.8.55', b, n).drum('anvil', '9.....7...8.....', b, n);
    // The march comes in a layer at a time, a bar apart.
    low(0, 4, { open: [-1, 0.2] }); s.drum('kick', FOUR, 1, 3).drum('anvil', '9.....7...8.....', 2, 2).drum('snare', '....9.......9.99', 3, 1); s.from(4); low(4, 8, { open: [0, 0.5] }); march(4, 8); at(s, 'crash boom', 4); s.tune('alarm', ['C5.3 C5.3 Eb5.2 G5.8', 'r.16', 'C5.3 C5.3 Eb5.2 Ab5.8', 'r.16'], 4, { vel: 0.6 }); s.arp('pluck', '0 0 2 0 0 3 0 0 2 0 0 3 0 0 2 1', 8, 4, { vel: 0.9, open: [-0.5, 0.7] }); fill(s, 3, 7, 11);
    s.from(12); low(12, 8, { open: 0.4 }); march(12, 8); s.tune('lead', hook, 12, { open: 0.4 }).tune('razor', hook, 12, { up: -12, vel: 0.55 }); s.drum('clap', BACK, 12, 8).drum('open', '......7.......7.', 12, 8).drum('shaker', '3534', 12, 8); at(s, 'crash', 12, 16); s.chug('0! _ _ 0! _ _ 0 0 0! _ _ _ 0 . 0 0', 12, 8, { vel: 0.95 }); fill(s, 0, 15, 19);
    // Marching on the spot: toms and iron, the tune on the alarm.
    s.from(20); s.drum('tom', '9..7..7.9..7.77.', 20, 4, { m: -3 }).drum('tom', '......9.......97', 20, 4, { m: 4 }).drum('kick', '9.......9.......', 20, 4).drum('pipe', '....9.......9...', 20, 4).drum('anvil', '9.....7...8.....', 20, 4); s.tune('alarm', hook.slice(0, 4), 20, { vel: 0.7 }); low(20, 8, { open: [-1.5, 0.9], vel: 0.85 }); s.from(24); climb(s, 24, 4); s.drum('kick', FOUR, 24, 2);
    s.from(28); const last = [...hook.slice(0, 7), 'D5.4 F5.4 Bb5.8', ...hook.slice(0, 2), 'Eb6.8 G6.8']; s.tune('lead', last, 28, { open: 0.7 }).tune('razor', last, 28, { up: -12, vel: 0.85 }).tune('hoover', last, 28, { vel: 0.45 }); low(28, 11, { open: 0.7 }); march(28, 11); s.drum('clap', BACK, 28, 11).drum('open', OFF, 28, 11).drum('ride', '8.6.', 28, 11).drum('hat', ALL, 28, 11, { gain: 0.7 }); at(s, 'crash boom', 28, 32, 36); fill(s, 1, 31, 35, 38); s.chug('0! _ 0 0! _ 0 0 0 0! _ 0 0 0! _ 0 0', 28, 11, { vel: 1.05 }); s.arp('pluck', '0 0 2 0 0 3 0 0 2 0 0 3 0 0 2 1', 28, 11, { vel: 0.5, up: 12, open: 0.6 });
    return stop(s, 39, 36, 'm', 'grit');
  },

  // 23. Acidbath: the squelching line is the whole point. It never stops turning.
  acidbathRebuilt() {
    const s = rig(23, 138, 39, [[28, 'm', 4], [31, '', 2], [26, '', 2]], { duck: 1.1 });
    const hook = ['r.4 B5.2 r.2 E6.2 r.2 D6.2 B5.2', 'G5.4 A5.4 B5.8', 'r.4 B5.2 r.2 G6.2 r.2 E6.2 D6.2', 'B5.4 G5.4 E5.8', 'r.4 D6.2 r.2 G6.2 r.2 F#6.2 D6.2', 'B5.4 D6.4 G5.8', 'r.4 A5.2 r.2 D6.2 r.2 F#6.2 E6.2', 'D6.4 A5.4 F#5.8'];
    const one = '0! 0 12 0 . 0! 7 0 12! . 0 10 0! 0 15 12', two = '0! . 12 0 0 15! 12 0 . 0! 0 12 19! 12 0 10', acid = (t, b, n, o = {}) => s.seq('acid', t, b, n, { up: 24, ...o }), low = (b, n, o = {}) => s.seq('roll', '. . 0! 0 . . 0! 0 . . 0! 0 . . 0! 12', b, n, { up: 12, sub: 0.8, ...o });
    acid(one, 0, 4, { open: [-1.8, 0.2] }); s.drum('kick', FOUR, 0, 4).drum('hat', '..7...7.', 1, 3).drum('clap', '....9.......9..5', 3, 1); s.suck(4);
    s.from(4); acid(one, 4, 8, { open: [0, 1] }); low(4, 8, { open: 0.2 }); s.drum('hard', FOUR, 4, 8).drum('clap', BACK, 4, 8).drum('open', OFF, 4, 8).drum('hat', ALL, 4, 8).drum('shaker', '3534', 8, 4).drum('tick', '...6..6....6..6.', 4, 8); at(s, 'crash boom', 4); s.stabs('stab', '......7.........', 8, 4, { up: 12, open: 0.4 }); s.drum('snare', '........4.5.6789', 11, 1);
    // The tune answers the acid, bar about.
    s.from(12); acid(two, 12, 8, { open: 0.6, vel: 0.85 }); low(12, 8, { open: 0.4 }); s.tune('razor', hook, 12, { open: 0.3 }).tune('lead', hook, 12, { up: -12, vel: 0.65 }); s.drum('hard', FOUR, 12, 8).drum('clap', BACK, 12, 8).drum('snare', BACK, 12, 8, { gain: 0.6 }).drum('open', OFF, 12, 8).drum('hat', ALL, 12, 8, { gain: 1.1 }).drum('ride', '7.5.', 16, 4); at(s, 'crash', 12, 16); fill(s, 0, 19);
    // Two acid lines, one each side, over a bare kick.
    s.from(20); acid(one, 20, 6, { open: [-1.6, 1.8], pan: -0.6 }); s.seq('acid', two, 20, 6, { up: 36, open: [-2, 1.4], pan: 0.6, vel: 0.6, id: 'acid2' }); s.drum('kick', FOUR, 20, 4).drum('tick', '9.6.8.6.', 20, 6).drum('clap', '............9...', 20, 4); climb(s, 22, 4, { up: 12 });
    s.from(26); const last = [...hook, ...hook.slice(0, 3), 'B5.4 D6.4 G6.8']; acid(two, 26, 12, { open: [0.7, 1.6], vel: 0.9 }); low(26, 12, { open: 0.6 }); s.tune('razor', last, 26, { open: 0.5 }).tune('lead', last, 26, { up: -12, vel: 0.85 }); s.drum('hard', '9...9...9...9.6.', 26, 12).drum('clap', BACK, 26, 12).drum('snare', BACK, 26, 12, { gain: 0.8 }).drum('open', OFF, 26, 12, { gain: 1.1 }).drum('hat', ALL, 26, 12, { gain: 1.2 }).drum('ride', '8.6.', 26, 12).drum('pipe', '...8..6....8..6.', 26, 12); at(s, 'crash boom', 26, 30, 34); fill(s, 1, 29, 33, 37); s.chug('. . 0! _ . . 0! _ . . 0! _ . 0 0! _', 26, 12, { up: 12, vel: 0.95 }); s.stabs('stab', '9..7..7...9..7..', 30, 8, { up: 12, open: 0.2, vel: 0.8 });
    return stop(s, 38, 28, 'm', 'roll', 12, 'hard');
  },

  // 24. Nadir: the wide one. Chopped chords, a rolling bass and a tune that keeps reaching up.
  nadirRebuilt() {
    const s = rig(24, 140, 40, [[31, 'm', 2], [27, '', 2], [34, '', 2], [29, '', 2]], { duck: 1.15 });
    const hook = ['G5.3 Bb5.3 D6.2 C6.3 Bb5.3 A5.2', 'G5.6 A5.2 Bb5.8', 'Eb5.3 G5.3 Bb5.2 D6.3 C6.3 Bb5.2', 'G5.6 Bb5.2 Eb6.8', 'D6.3 F6.3 Bb6.2 A6.3 F6.3 D6.2', 'F6.6 Eb6.2 D6.8', 'C6.3 F6.3 A6.2 G6.3 F6.3 C6.2', 'F6.6 G6.2 A6.8'];
    const low = (b, n, o = {}) => s.seq('roll', '. 0! 0 0 . 0! 0 0 . 0! 0 0 . 0! 0 12', b, n, { up: 12, sub: 0.85, ...o }), gate = (b, n, o = {}) => s.stabs('stab', '9.79.79.9.79.797', b, n, { up: 12, len: 0.9, vel: 0.75, ...o }), run = '0 2 3 4 3 2 4 5 3 2 4 3 5 4 3 2';
    gate(0, 4, { open: [-1.4, 0.4] }); s.drum('kick', FOUR, 0, 4).drum('shaker', '5354', 2, 2); s.rise(1, 3, 0.7).suck(4);
    s.from(4); low(4, 8, { open: 0.2 }); gate(4, 8, { open: [0, 0.6] }); s.drum('hard', FOUR, 4, 8).drum('clap', BACK, 4, 8).drum('open', OFF, 4, 8).drum('hat', ALL, 4, 8); at(s, 'crash boom', 4); s.arp('pluck', run, 8, 4, { open: [0, 0.9] }); s.drum('snare', '3.3.4.4.5.6.7789', 11, 1).gap(11, 14, 2).suck(12);
    s.from(12); low(12, 8, { open: 0.4 }); gate(12, 8, { vel: 0.55 }); s.tune('lead', hook, 12, { open: 0.5 }).tune('hoover', hook, 12, { up: -12, vel: 0.5 }); s.drum('hard', FOUR, 12, 8).drum('clap', BACK, 12, 8).drum('snare', BACK, 12, 8, { gain: 0.6 }).drum('open', OFF, 12, 8).drum('hat', ALL, 12, 8, { gain: 1.1 }).drum('ride', '7.6.', 16, 4); at(s, 'crash', 12, 16); s.arp('pluck', run, 12, 8, { vel: 0.5, open: 0.5 }); fill(s, 0, 19);
    // The tune over a pulse and nothing else, with the kick creeping back under it.
    s.from(20); s.tune('hoover', hook.slice(0, 4), 20, { up: -12, vel: 0.6, open: [-0.8, 0.4] }); s.arp('pluck', run, 20, 8, { open: [-1, 1.6] }); low(20, 8, { open: [-1.6, 0.3], vel: 0.8 }); s.drum('kick', '9.......9.......', 20, 4).drum('tick', '9.6.8.6.', 20, 8); climb(s, 24, 4, { up: 12 }); s.drum('kick', FOUR, 24, 2);
    s.from(28); const last = [...hook, 'G6.6 A6.2 Bb6.8', 'G6.4 F6.4 D6.8', 'Eb6.6 F6.2 G6.8']; low(28, 11, { open: 0.6 }); gate(28, 11, { open: 0.5 }); s.tune('lead', last, 28, { open: 0.8 }).tune('razor', last, 28, { up: -12, vel: 0.7 }).tune('hoover', last, 28, { up: -12, vel: 0.5 }); s.drum('hard', '9...9...9...9.6.', 28, 11).drum('clap', BACK, 28, 11).drum('snare', BACK, 28, 11, { gain: 0.8 }).drum('open', OFF, 28, 11, { gain: 1.1 }).drum('hat', ALL, 28, 11, { gain: 1.2 }).drum('ride', '8.6.', 28, 11); at(s, 'crash boom', 28, 32, 36); fill(s, 1, 31, 35, 38); s.arp('pluck', run, 28, 11, { vel: 0.5, open: 0.9 });
    return stop(s, 39, 31, 'm', 'roll', 12, 'hard');
  },

  // 25. Void: the last sectors' track, with guitars, and a choir that is not on your side.
  voidRebuilt() {
    const s = rig(25, 146, 41, [[29, 'm', 2], [25, '', 2], [34, 'm', 2], [24, '', 2]]);
    const hook = ['F5.2 Ab5.2 C6.2 F6.2 Eb6.2 C6.2 Ab5.2 C6.2', 'Db6.4 C6.4 F5.8', 'F5.2 Ab5.2 Db6.2 F6.2 Eb6.2 Db6.2 Ab5.2 Db6.2', 'C6.4 Bb5.4 Ab5.8', 'F5.2 Bb5.2 Db6.2 F6.2 Gb6.2 F6.2 Db6.2 Bb5.2', 'C6.4 Db6.4 Bb5.8', 'E5.2 G5.2 C6.2 E6.2 G6.4 F6.2 E6.2', 'C6.4 Bb5.4 G5.4 E5.4'];
    const low = (b, n, o = {}) => s.seq('stomp', '0! 0 . 0 0 . 0 0 0! 0 . 0 0 12 1 0', b, n, { up: 12, sub: 0.8, ...o }), beat = (b, n) => s.drum('kick', '9..9..9.9...9..7', b, n).drum('snare', BACK, b, n).drum('hat', ALL, b, n).drum('pipe', '......8.......8.', b, n);
    low(0, 4, { open: [-1.3, 0.2] }); s.drum('boom', '9.......', 0, 2).drum('kick', '9..9..9.9...9..7', 2, 2).drum('tick', '9.6.8.6.', 0, 4); s.suck(4);
    s.from(4); low(4, 8, { open: 0.3 }); beat(4, 8); at(s, 'crash boom', 4); s.chug('0! . . 0! . . 0! . 0! . . . 0 0 1! _', 4, 8, { up: 12, vel: 0.95 }); s.arp('pluck', '0 1 2 3 4 3 2 1 0 1 2 3 5 4 3 2', 8, 4, { open: [-0.4, 0.8] }); fill(s, 2, 11);
    s.from(12); low(12, 8, { open: 0.5 }); beat(12, 8); s.drum('ride', '7.5.', 12, 8); at(s, 'crash', 12, 16); at(s, 'boom', 12); s.tune('razor', hook, 12, { open: 0.3 }).tune('lead', hook, 12, { up: -12, vel: 0.7 }); s.chug('0! _ 0 0 0! . 0 0 0! _ 0 0 0 0 1! _', 12, 8, { up: 12 }); fill(s, 1, 19);
    s.from(20, [[29, 'm', 2], [30, '', 2], [31, '', 1], [24, '', 1]]); s.seq('stomp', '0! . . 0 . . 0! . . 0 . . 0! . 0 .', 20, 6, { up: 12, sub: 0.9, open: [-1.4, 0.8] }); s.drum('kick', '9..9..9.........', 20, 4).drum('tick', '9.6.8.6.', 20, 6); climb(s, 22, 4, { up: 12 });
    s.from(26); const last = [...hook, ...hook.slice(0, 4), 'F6.4 Gb6.4 F6.4 Db6.4', 'C6.4 Db6.4 F6.8']; low(26, 14, { open: 0.7 }); beat(26, 14); s.tune('lead', last, 26, { open: 0.7 }).tune('razor', last, 26, { up: -12, vel: 0.85 }); s.drum('clap', BACK, 26, 14).drum('open', OFF, 26, 14).drum('ride', '8.5.', 26, 14); at(s, 'crash boom', 26, 30, 34, 38); fill(s, 1, 29, 33, 37, 39); s.chug('0! 0 0 0! 0 0 0! 0 0! 0 0 0 0! 0 1! _', 26, 14, { up: 12, vel: 1.05 }); stop(s, 40, 29, 'm', 'stomp', 12);
    const P = [['F2 C3 Ab3 C4', 8], ['Db3 Ab3 Db4 F4', 8], ['Bb2 F3 Db4 F4', 8], ['C3 G3 C4 E4', 8]], again = [...P, P[0], P[1], P[2]], bark = (b, n) => { for (let k = 0; k < n; k++) p0.chords(CHOIR, [[P[Math.floor(k / 2) % 4][0], 0.5]], b + k * 4, { art: 'stac', syl: 'k', vel: 0.95, len: 0.25 }); }; let p0;
    s.orchestra(1, p => { p0 = p; bark(16, 8); p.chords(CHOIR, [['F2 C3 Ab3 C4', 8], ['Gb2 Db3 Bb3 Db4', 8], ['G2 D3 B3 D4', 4], ['C3 G3 C4 E4', 3]], 80, { vel: 0.8, vowel: 'oh' }); p.chords(CHOIR, again, 104, { vel: 0.85, vowel: 'ah' }); p.figure(['vla', 'vln2'], again, SAW, 0.25, 104, STAC); p.chords(['tba', 'tbn', 'hn', 'hn'], again, 104, { vel: 0.75, art: 'marc', again: true }); });
    return s;
  },

  // 26. Gorge: an avalanche. Double kicks, toms everywhere, and it does not wait for you.
  gorgeRebuilt() {
    const s = rig(26, 144, 40, [[29, 'm', 2], [25, '', 2], [27, '', 2], [24, '', 2]]);
    const hook = ['F5.2 F5.2 G#5.2 C6.2 A#5.4 G#5.4', 'G5.4 F5.4 C5.8', 'C#5.2 F5.2 G#5.2 C#6.2 C6.4 G#5.4', 'A#5.8 G#5.8', 'D#5.2 G5.2 A#5.2 D#6.2 C#6.4 A#5.4', 'C6.4 A#5.4 G5.8', 'C5.2 E5.2 G5.2 C6.2 A#5.4 G5.4', 'G#5.4 G5.4 E5.8'];
    const low = (b, n, o = {}) => s.seq('grit', '0! . 0 0 12 . 0 0 0! . 0 0 12 0 7 0', b, n, { up: 12, sub: 0.8, ...o }), rocks = (b, n) => s.drum('tom', '9..7..9...7.9...', b, n, { m: -4, gain: 0.55 }).drum('tom', '..5..5...8...7.5', b, n, { m: 3, pan: 0.4, gain: 0.6 }), feet = '9.549.549.549.54';
    // The tune at once, no introduction.
    s.tune('razor', hook.slice(0, 4), 0, { up: -12, open: [-0.4, 0.4] }); rocks(0, 4); s.drum('kick', FOUR, 0, 4); low(0, 4, { open: [-0.8, 0.2] }); at(s, 'boom crash', 0); s.suck(4);
    s.from(4); s.tune('lead', hook, 4, { open: 0.4 }).tune('razor', hook, 4, { up: -12, vel: 0.6 }); low(4, 8, { open: 0.4 }); rocks(4, 8); s.drum('kick', '9..59...9..59...', 4, 8, { gain: 0.85 }).drum('snare', BACK, 4, 8).drum('hat', ALL, 4, 8).drum('open', '......7.......7.', 4, 8); at(s, 'crash boom', 4, 8); s.chug('0! . 0 0 0 . 0 0 0! . 0 0 0 0 0 0', 4, 8, { up: 12 }); fill(s, 1, 7, 11);
    // Riff against drums, trading bars.
    s.from(12, [[29, 'm', 4], [30, '', 4]]); s.chug('0! _ 0 0 . 0! _ 0 0! _ 1! _ 0 0 0 0', 12, 8, { up: 12, vel: 1.05 }); s.seq('grit', '0! _ 0 0 . 0! _ 0 0! _ 1! _ 0 0 0 0', 12, 8, { up: 12, sub: 0.9, open: [0, 0.8] }); s.drum('kick', '9.65.9.65.9.5555', 12, 8, { gain: 0.85 }).drum('snare', '........9.......', 12, 8).drum('hat', '8...8...8...8...', 12, 8).drum('pipe', '....9.......9...', 12, 8); at(s, 'crash', 12, 14, 16, 18); rocks(16, 4); fill(s, 2, 15, 19);
    s.from(20); rocks(20, 6); low(20, 6, { open: [-1.6, 0.9], vel: 0.85 }); s.drum('kick', '9.......9.......', 20, 4); s.tune('alarm', ['C6.8 Db6.8', 'C6.8 Db6.8', 'C6.4 Db6.4 C6.4 Db6.4', 'C6.4 Db6.4 C6.4 Db6.4'], 20, { vel: 0.6 }); climb(s, 22, 4, { up: 12 });
    s.from(26); const last = [...hook, ...hook.slice(0, 2), 'C#6.2 F6.2 G#6.4 F6.4 C#6.4', 'C6.4 C#6.4 F6.8', 'D#6.4 C#6.4 A#5.8']; s.tune('lead', last, 26, { open: 0.7 }).tune('razor', last, 26, { up: -12, vel: 0.85 }).tune('hoover', last.slice(8), 34, { vel: 0.45 }); low(26, 13, { open: 0.7 }); rocks(26, 13); s.drum('kick', feet, 26, 13, { gain: 0.8 }).drum('snare', BACK, 26, 13).drum('clap', BACK, 26, 13).drum('hat', ALL, 26, 13, { gain: 1.2 }).drum('open', OFF, 26, 13).drum('ride', '8.6.', 26, 13); at(s, 'crash boom', 26, 30, 34); at(s, 'crash', 38); fill(s, 1, 29, 33, 37); s.chug('0! 0 0 0 0! 0 0 0 0! 0 0 0 0! 0 0 0', 26, 13, { up: 12, vel: 1.05 });
    return stop(s, 39, 29, 'm', 'grit', 12);
  },

  // 27. The boss theme, with the brass it always wanted.
  bossRebuilt() {
    const s = rig(27, 154, 43, [[38, 'm', 2], [34, '', 2], [36, '', 2], [33, '', 2]]);
    const hook = ['D6.1 r.1 D6.1 r.1 A5.2 F5.2 D6.2 E6.2 F6.2 E6.2', 'D6.2 C6.2 A5.4 D5.8', 'D6.1 r.1 D6.1 r.1 Bb5.2 F5.2 D6.2 E6.2 F6.2 G6.2', 'F6.2 E6.2 D6.4 Bb5.8', 'E6.1 r.1 E6.1 r.1 C6.2 G5.2 E6.2 F6.2 G6.2 F6.2', 'E6.2 D6.2 C6.4 G5.8', 'C#6.2 E6.2 A6.4 G6.2 F6.2 E6.4', 'D6.2 C#6.2 A5.4 E5.4 C#5.4'];
    const low = (b, n, o = {}) => s.seq('grit', '0! 0 . 0 0! 0 . 0 0! 0 . 0 12! 0 7 0', b, n, { sub: 0.85, ...o }), beat = (b, n) => s.drum('kick', '9.7.9..79.7.9...', b, n).drum('snare', BACK, b, n).drum('hat', ALL, b, n);
    at(s, 'boom crash', 0, 2); low(0, 4, { open: [-0.6, 0.4] }); s.drum('kick', FOUR, 0, 4).drum('snare', '3.3.4.4.5.6.7789', 3, 1); s.stabs('stab', '9.9...9.........', 0, 4, { len: 1.6 }); s.suck(4);
    s.from(4); low(4, 8, { open: 0.3 }); beat(4, 8); s.drum('open', OFF, 4, 8).drum('pipe', '...8.......8....', 4, 8); at(s, 'crash boom', 4); s.chug('0! 0 . 0 0! 0 . 0 0! 0 . 0 0! _ 0 0', 4, 8, { vel: 0.95 }); s.arp('pluck', SAW.join(' '), 8, 4, { open: [0, 0.8] }); fill(s, 1, 11);
    s.from(12); low(12, 8, { open: 0.5 }); beat(12, 8); s.drum('ride', '7.5.', 12, 8); at(s, 'crash', 12, 16); at(s, 'boom', 12); s.tune('razor', hook, 12, { open: 0.2, vel: 0.9 }).tune('lead', hook, 12, { up: -12, vel: 0.85 }); s.chug('0! _ 0 0 0 . 0 0 0! _ 0 0 0 . 0 0', 12, 8); fill(s, 2, 19);
    // It is hurt. It is not finished.
    s.from(20, [[38, 'm', 2], [39, '', 2], [40, '', 1], [41, '', 1], [33, '', 1]]); s.seq('grit', '0! . . . 0 . . . 0! . . . 0 . 0 .', 20, 7, { sub: 0.95, open: [-1.6, 0.9] }); s.drum('kick', '9.......7.......', 20, 5).drum('tick', '9.6.8.6.', 20, 7).drum('tom', '....7.7.....7.77', 20, 5, { m: -3 }); climb(s, 23, 4);
    s.from(27); const last = [...hook, ...hook.slice(0, 6), 'C#6.2 E6.2 A6.4 G6.4 E6.4']; low(27, 15, { open: 0.8 }); beat(27, 15); s.drum('clap', BACK, 27, 15).drum('open', OFF, 27, 15).drum('ride', '8.6.', 27, 15); at(s, 'crash boom', 27, 31, 35, 39); fill(s, 1, 30, 34, 38, 41); s.tune('lead', last, 27, { open: 0.6 }).tune('razor', last, 27, { up: -12, vel: 0.85 }); s.chug('0! 0 0 0 0! 0 0 0 0! 0 0 0 0! _ 0 0', 27, 15, { vel: 1.05 }); stop(s, 42, 38, 'm', 'grit');
    const P = [['D3 A3 D4 F4', 8], ['Bb2 F3 D4 F4', 8], ['C3 G3 C4 E4', 8], ['A2 E3 C#4 E4', 8]], L = [...P, P[0], P[1], P[2], ['A2 E3 C#4 E4', 4]];
    s.orchestra(1, p => { p.figure(['vla', 'vln2'], P, SAW, 0.25, 48, { ...STAC, vel: 0.75 }); p.line(['hn', 'tbn'], 'D4/6 A3/2 F4/6 E4/2 D4/6 Bb3/2 F4/6 G4/2 E4/6 C4/2 G4/6 F4/2 E4/4 C#4/4 A3/7', 108, { vel: 0.9, art: 'marc' }); p.line(['hn', 'tpt'], 'D4/6 A3/2 F4/6 E4/2 D4/6 Bb3/2 F4/6 G4/2 E4/6 C4/2 G4/6 F4/2 E4/2 A4/2', 140, { vel: 0.9, art: 'marc' }); p.figure(['vla', 'vln2', 'vln1'], L, SAW, 0.25, 108, STAC); p.figure('vc', L, SAW, 0.25, 108, { ...STAC, up: 0 }); p.chords(['cb', 'vc', 'vla', 'vln2'], [['D2 D3 A3 F4', 8], ['Eb2 Eb3 Bb3 G4', 8], ['E2 E3 B3 G#4', 4], ['F2 F3 C4 A4', 4], ['A2 A3 E4 C#5', 3]], 80, { art: 'trem', vel: 0.75 }); });
    return s;
  },

  // 28. New: flat out on guitars and real-sounding drums. Hit the switch and run.
  killSwitch() {
    const s = rig(28, 164, 46, [[28, 'm', 2], [31, '', 2], [26, '', 2], [24, '', 1], [26, '', 1]], { duck: 0.7 });
    const hook = ['E5.2 G5.2 B5.3 A5.1 B5.4 E5.4', 'D5.2 E5.2 G5.4 E5.8', 'G5.2 B5.2 D6.3 C6.1 D6.4 B5.4', 'A5.2 B5.2 D6.4 G5.8', 'F#5.2 A5.2 D6.3 C6.1 D6.4 A5.4', 'E6.2 D6.2 A5.4 F#5.8', 'E6.3 D6.1 C6.4 G5.4 E5.4', 'F#5.2 A5.2 D6.4 F#6.8'];
    const dbeat = (b, n) => s.drum('kick', '9..69.6.9..69.6.', b, n, { gain: 0.8 }).drum('snare', '..9...9...9...9.', b, n, { gain: 0.9 }).drum('ride', '8.8.', b, n), rock = (b, n) => s.drum('kick', '9..9..9.9..9....', b, n).drum('snare', BACK, b, n).drum('hat', '8.7.', b, n, { gain: 1.2 }).drum('open', '..............8.', b, n), low = (t, b, n, o = {}) => s.seq('grit', t, b, n, { up: 12, sub: 0.75, ...o });
    const riff = '0! 0 0 3! _ 0 0 5! _ 0 0 3! _ 0 -2! _';
    // Guitars alone for two bars, then everyone.
    s.from(0, [[28, 'm']]); s.chug(riff, 0, 6, { up: 12, vel: 1.1 }); low(riff, 2, 4, { open: 0.2 }); s.drum('hat', '8...', 0, 2); fill(s, 3, 1); rock(2, 4); at(s, 'crash boom', 2); fill(s, 1, 5);
    s.from(6); dbeat(6, 8); at(s, 'crash', 6, 10); at(s, 'boom', 6); s.tune('lead', hook, 6, { open: 0.5 }).tune('razor', hook, 6, { up: -12, vel: 0.6 }); s.chug('0! _ 0 0 0! _ 0 0 0! _ 0 0 0! _ 0 0', 6, 8, { up: 12 }); low('0! . 0 0 0 . 0 0', 6, 8, { open: 0.4 }); fill(s, 1, 9, 13);
    s.from(14, [[28, 'm']]); s.chug(riff, 14, 4, { up: 12, vel: 1.1 }); low(riff, 14, 4, { open: 0.4 }); rock(14, 4); at(s, 'crash', 14, 16); fill(s, 2, 17);
    s.from(18); dbeat(18, 8); at(s, 'crash boom', 18, 22); s.tune('razor', hook, 18, { open: 0.5 }).tune('lead', hook, 18, { up: -12, vel: 0.8 }); s.chug('0! 0 0 0 0! 0 0 0 0! 0 0 0 0! 0 0 0', 18, 8, { up: 12 }); low('0! 0 0 0 0! 0 0 12', 18, 8, { open: 0.5 }); fill(s, 1, 21, 25);
    // Half time, for exactly as long as it takes to reload.
    s.from(26, [[24, '', 2], [26, '', 2], [28, 'm', 2]]); s.chug('0! _ _ _ _ _ 0 0 0! _ _ _ 0 0 0 0', 26, 6, { up: 12, vel: 1.1 }); low('0! _ _ _ _ _ 0 0 0! _ _ _ 0 0 0 0', 26, 6, { open: [-0.5, 0.8] }); s.drum('kick', '9.....9.........', 26, 4).drum('snare', '........9.......', 26, 4).drum('hat', '8...', 26, 4); at(s, 'crash', 26, 28); climb(s, 28, 4, { up: 12 });
    s.from(32); const last = [...hook, ...hook.slice(0, 5)]; dbeat(32, 13); s.drum('clap', '..7...7...7...7.', 32, 13).drum('hat', ALL, 32, 13, { gain: 1.1 }); at(s, 'crash boom', 32, 36, 40); at(s, 'crash', 44); s.tune('lead', last, 32, { open: 0.7 }).tune('razor', last, 32, { up: -12, vel: 0.85 }).tune('hoover', last.slice(8), 40, { vel: 0.45 }); s.chug('0! 0 0 0 0! 0 0 0 0! 0 0 0 0! _ 0 0', 32, 13, { up: 12, vel: 1.1 }); low('0! 0 0 0 0! 0 0 12', 32, 13, { open: 0.7 }); fill(s, 1, 35, 39, 43, 44);
    return stop(s, 45, 28, 'm', 'grit', 12);
  },

  // 29. New: big broken beats, a filthy bass and a tune in threes across them.
  burnRate() {
    const s = rig(29, 140, 40, [[33, 'm', 2], [29, '', 2], [33, 'm', 2], [28, '', 2]], { swing: 0.08, duck: 0.85 });
    const hook = ['A5.3 A5.3 C6.2 B5.3 G5.3 A5.2', 'E5.6 G5.2 A5.8', 'A5.3 A5.3 C6.2 F6.3 E6.3 C6.2', 'A5.6 C6.2 F5.8', 'A5.3 A5.3 C6.2 E6.3 D6.3 C6.2', 'E6.6 D6.2 C6.4 A5.4', 'B5.3 B5.3 E6.2 D6.3 B5.3 G#5.2', 'E5.4 G#5.4 B5.4 E6.4'];
    const low = (b, n, o = {}) => s.seq('reese', '0! _ . 0 . . 0! _ . 0 0! _ 12! . 10 0', b, n, { up: 12, sub: 0.9, ...o }), breaks = (b, n, g = 1) => s.drum('kick', '9..7..9...9..7..9.7...9.9.....7.', b, n, { gain: g }).drum('snare', '....9..4.4..9..5....9..4.4..9.66', b, n, { gain: g }).drum('hat', '8.6.8.6685668.66', b, n, { gain: 1.15 * g }).drum('shaker', '3534', b, n);
    s.drum('kick', '9..7..9...9..7..', 0, 4).drum('hat', '8.6.8.6.', 0, 4).drum('tick', '...8..8....8..8.', 0, 4); low(1, 3, { open: [-1.2, 0.2] }); fill(s, 3, 3); s.suck(4, 2);
    s.from(4); breaks(4, 8); low(4, 8, { open: 0.3 }); at(s, 'crash boom', 4); s.stabs('stab', '9.....7.........', 4, 8, { open: 0.3 }); s.seq('acid', '0! 0 12 0 . 0 10! 0 0 12! . 0 15 12 0! 0', 8, 4, { up: 24, vel: 0.65, open: [-1, 0.8] }); fill(s, 1, 11);
    s.from(12); breaks(12, 8); low(12, 8, { open: 0.5 }); at(s, 'crash', 12, 16); s.tune('razor', hook, 12, { open: 0.3 }).tune('lead', hook, 12, { up: -12, vel: 0.65 }); s.chug('0! _ . 0 . . 0! _ . 0 0! _ 0 . 0 0', 12, 8, { up: 0, vel: 0.95 }); s.drum('ride', '7.5.', 16, 4); fill(s, 0, 19);
    // Straight four for the first time: it feels like the floor speeding up.
    s.from(20); s.seq('roll', '. 0! 0 0', 20, 6, { up: 12, sub: 0.7, open: [-1.4, 1] }); s.drum('kick', FOUR, 20, 5).drum('open', OFF, 20, 4).drum('clap', BACK, 20, 4); s.seq('acid', '0! 0 12 0 . 0 10! 0 0 12! . 0 15 12 0! 0', 20, 6, { up: 24, vel: 0.8, open: [-0.6, 1.8] }); climb(s, 22, 4);
    s.from(26); const last = [...hook, ...hook.slice(0, 5)]; breaks(26, 13, 1.05); low(26, 13, { open: 0.8 }); at(s, 'crash boom', 26, 30, 34); at(s, 'crash', 38); s.tune('razor', last, 26, { open: 0.6 }).tune('lead', last, 26, { up: -12, vel: 0.85 }).tune('hoover', last.slice(8), 34, { vel: 0.5 }); s.chug('0! _ 0 0 0 0 0! _ 0 0 0! _ 0 0 0 0', 26, 13, { vel: 1.05 }); s.drum('ride', '8.6.', 26, 13).drum('clap', BACK, 26, 13).drum('open', OFF, 26, 13); s.stabs('stab', '9.....7...7..7..', 30, 9, { open: 0.4, vel: 0.8 }); fill(s, 1, 29, 33, 37);
    return stop(s, 39, 33, 'm', 'reese', 12);
  },

  // 30. New: a cloud of small, fast, angry things. The tune is four strokes to every note.
  hornets() {
    const s = rig(30, 156, 44, [[35, 'm', 4], [36, '', 2], [31, '', 2]], { duck: 1.1 });
    const hook = trem('B5 D6 C6 B5', 'F#5 F#5 D5 F#5', 'B5 D6 F#6 D6', 'C6 B5 F#5 B5', 'C6 E6 G6 E6', 'C6 G5 C6 E6', 'B5 D6 G6 F#6', 'D6 B5 G5 A5');
    const low = (b, n, o = {}) => s.seq('roll', '. 0! 0 0 . 0! 0 1 . 0! 0 0 . 0! 12 1', b, n, { sub: 0.8, ...o }), buzz = (b, n, o = {}) => s.seq('acid', '0! 1 0 0 12! 0 1 0 0! 0 13 12 0! 1 0 7', b, n, { up: 24, vel: 0.7, ...o });
    buzz(0, 6, { open: [-2.2, 0.6] }); s.drum('hat', ALL, 0, 6, { gain: 0.8 }).drum('kick', FOUR, 2, 4).drum('snare', '3.3.4.4.5.6.7789', 5, 1); s.rise(2, 4, 0.9).suck(6).gap(5, 14, 2);
    s.from(6); low(6, 8, { open: 0.2 }); buzz(6, 8, { open: [0, 1] }); s.drum('hard', FOUR, 6, 8).drum('clap', BACK, 6, 8).drum('open', OFF, 6, 8).drum('hat', ALL, 6, 8); at(s, 'crash boom', 6); s.stabs('stab', '..7..7....7..7..', 10, 4, { open: 0.3 }); fill(s, 0, 13);
    s.from(14); low(14, 8, { open: 0.5 }); s.tune('razor', hook, 14, { open: 0.3 }); s.drum('hard', FOUR, 14, 8).drum('clap', BACK, 14, 8).drum('snare', BACK, 14, 8, { gain: 0.7 }).drum('open', OFF, 14, 8).drum('hat', ALL, 14, 8, { gain: 1.1 }).drum('ride', '7.6.', 18, 4); at(s, 'crash', 14, 18); at(s, 'boom', 14); s.chug('. . 0! _ . . 0! _ . . 0! _ . . 0! 0', 14, 8, { vel: 0.9 }); fill(s, 1, 21);
    // They circle: the swarm pans from side to side over toms.
    s.from(22); for (let k = 0; k < 6; k++) s.seq('acid', '0! 1 0 0 12! 0 1 0 0! 0 13 12 0! 1 0 7', 22 + k, 1, { up: 24, vel: 0.8, open: -1 + k * 0.45, pan: k % 2 ? 0.8 : -0.8, id: `swarm${k}` }); s.drum('tom', '9..7..7.9..7.77.', 22, 4, { m: -2 }).drum('kick', '9.......9.......', 22, 4); low(22, 6, { open: [-1.6, 0.4], vel: 0.85 }); climb(s, 24, 4);
    s.from(28); const last = [...hook, ...hook.slice(0, 7)]; low(28, 15, { open: 0.6 }); s.tune('razor', last, 28, { open: 0.5 }).tune('lead', last, 28, { up: -12, vel: 0.65 }); s.tune('hoover', ['B5.16', 'F#5.8 D6.8', 'B5.16', 'C6.8 B5.8', 'G5.16', 'C6.8 E6.8', 'D6.16', 'B5.8 A5.8', 'D6.16', 'F#6.8 D6.8', 'F#6.16', 'D6.8 B5.8', 'E6.16', 'G6.8 E6.8', 'G6.16'], 28, { vel: 0.6, open: 0.3 });
    s.drum('hard', '9...9...9...9.7.', 28, 15).drum('clap', BACK, 28, 15).drum('snare', BACK, 28, 15, { gain: 0.8 }).drum('open', OFF, 28, 15, { gain: 1.1 }).drum('hat', ALL, 28, 15, { gain: 1.2 }).drum('ride', '8.6.', 28, 15).drum('pipe', '...8..6....8..6.', 28, 15); at(s, 'crash boom', 28, 32, 36, 40); fill(s, 1, 31, 35, 39, 42); s.chug('0 0 0! _ 0 0 0! _ 0 0 0! _ 0 0 0! _', 28, 15);
    return stop(s, 43, 35, 'm', 'roll', 0, 'hard');
  },

  // 31. New: a giant's walk in triplets. Slower feet, far more weight. (Eight beats to a bar here, each a long and a short.)
  ironStride() {
    const s = rig(31, 67, 19, [[31, 'm', 1], [34, '', 1], [29, '', 1], [26, '', 1]], { swing: 0.33, duck: 0.7 });
    const hook = ['G5.2 G5.1 A5.1 Bb5.2 G5.2 D6.3 C6.1 Bb5.4', 'F5.2 F5.1 G5.1 Bb5.2 F5.2 D6.3 C6.1 Bb5.4', 'A5.2 A5.1 Bb5.1 C6.2 A5.2 F6.3 Eb6.1 C6.4', 'D6.2 C6.1 A5.1 F#5.2 A5.2 D6.4 F#6.4'];
    const feet = '9.9.9.9.9.9.9.9.', clap = '..9...9...9...9.', low = (b, n, o = {}) => s.seq('stomp', '0! 0 0! 12 0! 0 0! 0 0! 0 0! 12 3! 0 5! 0', b, n, { up: 12, sub: 0.85, ...o }), walk = (b, n) => s.drum('hard', feet, b, n).drum('clap', clap, b, n).drum('hat', '7575757575757575', b, n, { gain: 1.1 }).drum('piston', '9...7...9...7...', b, n);
    s.drum('hard', feet, 0, 2).drum('piston', '9...7...9...7...', 0, 2).drum('anvil', '......8.......8.', 0, 2); s.seq('stomp', '0! 0 0! 12 0! 0 0! 0 0! 0 0! 12 3! 0 5! 0', 1, 1, { up: 12, sub: 0.85, open: [-0.8, 0.2] }); s.suck(2, 2);
    s.from(2); walk(2, 4); low(2, 4, { open: 0.3 }); at(s, 'crash boom', 2); s.chug('0! _ 0! 0 0! _ 0! 0 0! _ 0! 0 3! _ 5! _', 2, 4, { up: 12, vel: 1.05 }); s.drum('anvil', '......8.......8.', 2, 4).drum('snare', '........5.7.7899', 5, 1);
    s.from(6); walk(6, 4); low(6, 4, { open: 0.5 }); at(s, 'crash', 6, 8); s.tune('razor', hook, 6, { open: 0.3 }).tune('lead', hook, 6, { up: -12, vel: 0.8 }); s.chug('0! _ 0 0 0! _ 0 0 0! _ 0 0 0! _ 0 0', 6, 4, { up: 12 }); s.drum('ride', '7.', 8, 2).drum('snare', clap, 6, 4, { gain: 0.6 }); fill(s, 1, 9);
    s.from(10); s.drum('hard', '9...9...9...9...', 10, 1).drum('hard', '9.9.9.9.9.9.....', 11, 1).drum('tom', '9.7.7797', 10, 2, { m: -3 }).drum('anvil', '......8.......8.', 10, 2).drum('snare', '44556677', 11, 1, { gain: 0.7 }); low(10, 2, { open: [-1.4, 0.8] }); s.pads(10, 2, { up: 12, open: [-0.4, 1.2] }); s.rise(10, 2, 1.1).suck(12, 3).gap(11, 14, 2);
    s.from(12); const last = [...hook, 'G6.4 F6.3 D6.1 Bb5.4 D6.4', 'F6.4 D6.3 Bb5.1 F5.4 Bb5.4']; walk(12, 6); low(12, 6, { open: 0.8 }); at(s, 'crash boom', 12, 14, 16); s.tune('lead', last, 12, { open: 0.7 }).tune('razor', last, 12, { up: -12, vel: 0.9 }).tune('hoover', last, 12, { vel: 0.45 }); s.chug('0! _ 0! 0 0! _ 0! 0 0! _ 0! 0 0! _ 0! _', 12, 6, { up: 12, vel: 1.1 }); s.drum('snare', clap, 12, 6).drum('ride', '8.', 12, 6).drum('anvil', '......8.......8.', 12, 6).drum('open', '.6.6.6.6.6.6.6.6', 12, 6, { gain: 0.7 }); fill(s, 1, 13, 15, 17);
    return stop(s, 18, 31, 'm', 'stomp', 12, 'hard');
  },

  // 32. New: a clock running out. Every eight bars the whole thing goes up a semitone.
  countdown() {
    const s = rig(32, 146, 41, [[26, 'm', 4], [34, '', 2], [33, '', 2]]), prog = up => [[26 + up, 'm', 4], [34 + up, '', 2], [33 + up, '', 2]];
    const hook = ['D5.2 D5.1 E5.1 F5.2 D5.2 A5.4 F5.4', 'D5.2 D5.1 E5.1 F5.2 A5.2 D6.8', 'D5.2 D5.1 E5.1 F5.2 D5.2 A5.4 D6.4', 'E6.2 D6.2 C6.2 A5.2 F5.4 D5.4', 'Bb5.2 Bb5.1 C6.1 D6.2 Bb5.2 F6.4 D6.4', 'D6.4 C6.4 Bb5.4 F5.4', 'A5.2 A5.1 B5.1 C#6.2 A5.2 E6.4 C#6.4', 'E6.4 C#6.4 A5.4 E5.4'];
    const low = (b, n, o = {}) => s.seq('grit', '0! 0 0 0 0! 0 0 0 0! 0 0 0 0! 0 12 0', b, n, { up: 12, sub: 0.8, ...o });
    for (let k = 0; k < 5; k++) {
      const b = k * 8; s.from(b, prog(k)); low(b, 8, { open: [k ? k * 0.2 - 0.1 : -1.2, k * 0.2 + 0.2] }); s.drum('tick', '9.6.8.6.', b, 8, { gain: 1.3 }).drum(k > 1 ? 'hard' : 'kick', FOUR, b, 8); at(s, 'crash boom', b);
      if (k) { s.drum('snare', BACK, b, 8).drum('hat', ALL, b, 8, { gain: 0.9 + k * 0.08 }); s.tune(k % 2 ? 'lead' : 'razor', hook, b, { up: k, open: 0.2 + k * 0.1 }); s.chug(k < 3 ? '0! . 0 0 0 . 0 0 0! . 0 0 0 . 0 0' : '0! 0 0 0 0! 0 0 0 0! 0 0 0 0! _ 0 0', b, 8, { up: 12, vel: 0.8 + k * 0.07 }); }
      if (k > 1) s.drum('open', OFF, b, 8).drum('clap', BACK, b, 8).tune(k % 2 ? 'razor' : 'lead', hook, b, { up: k - 12, vel: 0.75 }); if (k > 2) s.drum('ride', '8.6.', b, 8).drum('pipe', '...8.......8....', b, 8).arp('pluck', '0 1 2 3 2 1 2 3 4 3 2 1 2 3 4 5', b, 8, { vel: 0.55, open: 0.6 }); if (k > 3) s.tune('hoover', hook, b, { up: k, vel: 0.5 });
      // The last bar of every eight is a count: four, three, two, one.
      if (k < 4) s.drum('snare', '4.4.5.5.66778899', b + 7, 1).drum('anvil', FOUR, b + 7, 1, { gain: 1.2 }).suck(b + 8, 4).rise(b + 6, 2, 0.7); if (k > 1) fill(s, 1, b + 3);
    }
    s.drum('hat', '..5...5.', 4, 4); s.tune('alarm', ['D6.4 D6.4 D6.4 D6.4', 'D6.4 D6.4 D6.4 D6.4'], 2, { vel: 0.45 }).tune('alarm', ['A5.2 D6.2 A5.2 D6.2 A5.2 D6.2 A5.2 D6.2', 'A5.2 D6.2 A5.2 D6.2 A5.2 D6.2 A5.2 D6.2'], 6, { vel: 0.5 });
    return stop(s, 40, 30, 'm', 'grit', 12, 'hard');
  },

  // 33. New: cold machinery and a choir a long way behind it. Broken electro beat.
  ghostSignal() {
    const s = rig(33, 134, 37, [[37, 'm', 2], [33, '', 2], [28, '', 2], [35, '', 2]]);
    const hook = ['G#5.2 C#6.2 E6.4 D#6.2 C#6.2 G#5.4', 'C#6.4 B5.2 G#5.2 E5.8', 'A5.2 C#6.2 E6.4 F#6.2 E6.2 C#6.4', 'E6.4 C#6.4 A5.8', 'G#5.2 B5.2 E6.4 F#6.2 E6.2 B5.4', 'G#6.4 F#6.2 E6.2 B5.8', 'F#5.2 B5.2 D#6.4 E6.2 D#6.2 B5.4', 'F#6.4 D#6.4 B5.8'];
    const low = (b, n, o = {}) => s.seq('stomp', '0! 0 . 0! . 0 12 0 . 0 0! . 0 12 . 0', b, n, { sub: 0.85, ...o }), beat = (b, n) => s.drum('kick', '9..9..9...9.9...', b, n).drum('snare', BACK, b, n).drum('clap', BACK, b, n, { gain: 0.7 }).drum('hat', '8566856685668566', b, n).drum('tick', '..7..7....7..7..', b, n), code = '0 3 0 4 0 3 5 0 2 0 4 0 3 0 2 1';
    s.arp('pluck', code, 0, 4, { open: [-1, 0.5] }); s.drum('kick', '9..9..9...9.9...', 0, 4).drum('tick', '..7..7....7..7..', 0, 4); low(2, 2, { open: [-1, 0] }); s.suck(4);
    s.from(4); beat(4, 8); low(4, 8, { open: 0.3 }); at(s, 'crash boom', 4); s.arp('pluck', code, 4, 8, { open: [0.2, 0.9], vel: 0.9 }); s.stabs('stab', '......8.......8.', 8, 4, { open: 0.4 }); fill(s, 3, 7, 11);
    s.from(12); beat(12, 8); low(12, 8, { open: 0.5 }); at(s, 'crash', 12, 16); s.tune('lead', hook, 12, { open: 0.3 }).tune('razor', hook, 12, { up: -12, vel: 0.5 }); s.arp('pluck', code, 12, 8, { open: 0.5, vel: 0.6 }); s.drum('open', '......7.......7.', 12, 8); fill(s, 1, 19);
    s.from(20); s.arp('pluck', code, 20, 4, { open: [-0.6, 1.6] }); low(20, 4, { open: [-1.5, 0.8], vel: 0.9 }); s.drum('kick', '9..9..9.........', 20, 3).drum('tick', '9.6.8.6.', 20, 4); climb(s, 20, 4);
    s.from(24); const last = [...hook, ...hook.slice(0, 2), 'A5.2 C#6.2 E6.4 F#6.2 G#6.2 A6.4', 'G#6.4 E6.4 C#6.8']; beat(24, 12); low(24, 12, { open: 0.8 }); s.drum('kick', FOUR, 28, 8).drum('open', OFF, 24, 12).drum('ride', '8.6.', 24, 12); at(s, 'crash boom', 24, 28, 32); s.tune('lead', last, 24, { open: 0.6 }).tune('razor', last, 24, { up: -12, vel: 0.8 }); s.arp('pluck', code, 24, 12, { open: 0.9, vel: 0.6 }); s.chug('0! _ . 0! _ . 0 0 0 . 0! _ 0! _ 0 0', 24, 12, { vel: 1 }); fill(s, 1, 27, 31, 35); stop(s, 36, 37, 'm', 'stomp');
    const P = [['C#3 G#3 C#4 E4', 8], ['A2 E3 C#4 E4', 8], ['E3 B3 E4 G#4', 8], ['B2 F#3 D#4 F#4', 8]], L = [...P, P[0], P[1]];
    s.orchestra(1.1, p => { p.chords(CHOIR, P, 16, { vel: 0.5, vowel: 'oo' }); p.chords(CHOIR, P, 48, { vel: 0.65, vowel: 'oh' }); p.chords(CHOIR, [P[0], ['A2 E3 C#4 E4', 7]], 80, { vel: 0.85, vowel: 'ah' }); p.chords(CHOIR, L, 96, { vel: 0.9, vowel: 'ah' }); p.line('sop', 'G#5/8 E5/8 G#5/8 F#5/8 G#5/8 A5/8', 96, { vel: 0.75, vowel: 'ah' }); p.figure(['vla', 'vln2'], L, SAW, 0.25, 96, { ...STAC, vel: 0.7 }); });
    return s;
  },

  // 34. New: past the red line. Two-step drums at full speed and a riff that bites in threes.
  redline() {
    const s = rig(34, 174, 49, [[29, 'm', 4], [32, '', 2], [27, '', 2]], { duck: 0.8 });
    const hook = ['F5.3 Ab5.3 C6.2 F5.3 Ab5.3 Eb6.2', 'C6.4 Bb5.2 Ab5.2 F5.8', 'F5.3 Ab5.3 C6.2 F6.3 Eb6.3 C6.2', 'Ab5.4 C6.4 F5.8', 'Ab5.3 C6.3 Eb6.2 Ab6.3 G6.3 Eb6.2', 'C6.4 Eb6.4 Ab5.8', 'G5.3 Bb5.3 Eb6.2 G6.3 F6.3 Eb6.2', 'Bb5.4 G5.4 Eb5.8'];
    const bite = '0! . 0! . . 3! . 0! . . 0! 12 . 10! . 7', low = (b, n, o = {}) => s.seq('stomp', bite, b, n, { up: 12, sub: 0.9, ...o }), step = (b, n, g = 1) => s.drum('kick', '9.........9.....', b, n, { gain: g }).drum('snare', '....9.......9..3', b, n, { gain: g }).drum('hat', '8565856585658565', b, n, { gain: 1.1 }).drum('shaker', '3534', b, n);
    s.seq('reese', '0! _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', 0, 8, { up: 12, sub: 0.7, open: [-1.4, 0.8] }); s.drum('hat', '8565', 0, 8).drum('kick', '9.........9.....', 2, 5).drum('clap', BACK, 4, 3).drum('snare', '3.3.4.4.5.6.7789', 7, 1); s.arp('pluck', '0 . . 2 . . 3 . 0 . . 2 . . 4 .', 0, 8, { open: [-1, 0.8] }); s.rise(4, 4, 1).suck(8, 6).gap(7, 13, 3);
    s.from(8); step(8, 8); low(8, 8, { open: 0.4 }); at(s, 'crash boom', 8, 12); s.stabs('stab', '9...............', 8, 8, { up: 12, len: 3 }); fill(s, 3, 11); fill(s, 1, 15);
    s.from(16); step(16, 8); low(16, 8, { open: 0.5, vel: 0.9 }); at(s, 'crash', 16, 20); s.tune('razor', hook, 16, { open: 0.4 }).tune('lead', hook, 16, { up: -12, vel: 0.7 }); s.drum('ride', '7.5.', 16, 8); s.chug('0! _ _ _ . . 0! _ . . 0! _ _ _ 0 0', 16, 8, { up: 12, vel: 0.9 }); fill(s, 1, 19, 23);
    s.from(24, [[29, 'm', 2], [30, '', 2], [32, '', 1], [24, '', 1]]); s.seq('reese', '0! _ _ _ _ _ _ _ 0! _ _ _ _ _ _ _', 24, 6, { up: 12, sub: 0.9, open: [-0.8, 1.2] }); s.drum('kick', '9.......9.......', 24, 5).drum('tick', '9.6.8.6.', 24, 6); climb(s, 26, 4, { up: 12 });
    s.from(30); const last = [...hook, ...hook.slice(0, 7), 'F6.3 Eb6.3 C6.2 Ab5.4 C6.4', 'F6.4 Ab6.4 F6.8', 'C6.4 Bb5.2 Ab5.2 F5.8'].slice(0, 18); step(30, 18, 1.05); low(30, 18, { open: 0.7 }); at(s, 'crash boom', 30, 34, 38, 42, 46); s.tune('lead', last, 30, { open: 0.7 }).tune('razor', last, 30, { up: -12, vel: 0.85 }).tune('hoover', last.slice(8), 38, { vel: 0.45 }); s.chug('0! _ 0 0 0! _ 0 0 0 0 0! _ 0 0 0! _', 30, 18, { up: 12 }); s.drum('ride', '8.6.', 30, 18).drum('open', OFF, 30, 18).drum('clap', BACK, 38, 10).drum('kick', '..7...........7.', 38, 10); fill(s, 1, 33, 37, 41, 45, 47);
    return stop(s, 48, 29, 'm', 'stomp', 12);
  },

  // 35. New: everything left, all at once. The most hopeful of them, and it lifts a tone for the last run.
  lastLight() {
    const A = [[33, 'm', 2], [29, '', 2], [36, '', 2], [31, '', 2]], s = rig(35, 150, 43, A);
    const hook = ['A5.6 E5.2 A5.4 C6.4', 'B5.4 A5.4 E6.8', 'F6.6 C6.2 A5.4 F5.4', 'A5.4 C6.4 F6.8', 'E6.6 G6.2 E6.4 C6.4', 'G5.4 C6.4 E6.8', 'D6.6 B5.2 G5.4 B5.4', 'D6.4 E6.4 D6.4 B5.4'];
    const low = (b, n, o = {}) => s.seq('grit', '0! 0 12 0 0 12 0 0 0! 0 12 0 0 12 7 12', b, n, { sub: 0.8, ...o }), run = '0 1 2 3 4 3 2 1 2 3 4 5 4 3 2 1', beat = (b, n) => s.drum('kick', FOUR, b, n).drum('snare', BACK, b, n).drum('hat', ALL, b, n).drum('open', OFF, b, n);
    s.arp('pluck', run, 0, 4, { open: [-0.8, 0.6] }); low(0, 4, { open: [-1.4, 0.2] }); s.drum('kick', FOUR, 0, 4).drum('snare', '3.3.4.4.5.6.7789', 3, 1); s.rise(1, 3, 0.8).suck(4);
    s.from(4); beat(4, 8); low(4, 8, { open: 0.3 }); at(s, 'crash boom', 4); at(s, 'crash', 8); s.arp('pluck', run, 4, 8, { open: 0.6, vel: 0.9 }); s.pads(4, 8, { vel: 0.7, open: [-0.4, 0.6] }); s.chug('0! _ _ _ 0 0 0 0 0! _ _ _ 0 0 0 0', 8, 4, { vel: 0.9 }); fill(s, 0, 11);
    s.from(12); beat(12, 8); low(12, 8, { open: 0.5 }); at(s, 'crash', 12, 16); at(s, 'boom', 12); s.tune('lead', hook, 12, { open: 0.5 }); s.arp('pluck', run, 12, 8, { open: 0.6, vel: 0.6 }); s.chug('0! _ _ _ 0 0 0! _ _ _ 0 0 0! _ 0 0', 12, 8); s.drum('ride', '7.5.', 12, 8); fill(s, 1, 19);
    s.from(20, [[29, '', 2], [31, '', 2], [33, '', 2]]); s.arp('pluck', run, 20, 6, { open: [-0.6, 1.6] }); low(20, 6, { open: [-1.5, 0.9], vel: 0.85 }); s.drum('kick', '9.......9.......', 20, 4).drum('tick', '9.6.8.6.', 20, 6); climb(s, 22, 4); s.drum('kick', FOUR, 24, 1);
    s.from(26, A.map(([r, k, n]) => [r + 2, k, n])); const last = [...hook, ...hook.slice(0, 7), 'D6.4 E6.4 G6.8']; beat(26, 16); low(26, 16, { open: 0.8 }); at(s, 'crash boom', 26, 30, 34, 38); s.tune('lead', last, 26, { up: 2, open: 0.8 }).tune('razor', last, 26, { up: -10, vel: 0.8 }).tune('hoover', last.slice(8), 34, { up: 2, vel: 0.4 }); s.arp('pluck', run, 26, 16, { open: 0.9, vel: 0.6 }); s.chug('0! _ 0 0 0! _ 0 0 0! _ 0 0 0! _ 0 0', 26, 16, { vel: 1.05 }); s.drum('clap', BACK, 26, 16).drum('ride', '8.6.', 26, 16).drum('kick', '..............7.', 26, 16); fill(s, 1, 29, 33, 37, 41); stop(s, 42, 35, 'm', 'grit');
    const L = [['B2 F#3 D4 F#4', 8], ['G2 D3 B3 D4', 8], ['D3 A3 D4 F#4', 8], ['A2 E3 C#4 E4', 8]], M = [['A2 E3 C4 E4', 8], ['F2 C3 A3 C4', 8], ['C3 G3 C4 E4', 8], ['G2 D3 B3 D4', 8]];
    s.orchestra(1.05, p => { p.figure(['vla', 'vln2'], M, SAW, 0.25, 48, { ...STAC, vel: 0.7 }); p.line('hn', 'A3/8 C4/8 G4/8 D4/8', 48, { vel: 0.75 }); p.chords(['vc', 'vla', 'vln2', 'vln1'], [['F2 C4 F4 A4', 8], ['G2 D4 G4 B4', 8], ['A2 E4 A4 C#5', 7]], 80, { art: 'trem', vel: 0.75, dyn: [[0, 0.6], [23, 1.4]] }); for (const b of [104, 136]) { p.figure(['vla', 'vln2', 'vln1'], L, SAW, 0.25, b, STAC); p.chords(['tba', 'tbn', 'hn', 'hn'], L, b, { vel: 0.8, art: 'marc', again: true }); } p.chords(CHOIR, L, 136, { vel: 0.8, vowel: 'ah' }); p.line(['tpt', 'hn'], 'B4/4 F#5/4 D5/4 B4/4 G4/4 B4/4 D5/8 F#5/4 A5/4 D5/8 E5/4 C#5/4 E5/8', 136, { vel: 0.85, art: 'marc' }); });
    return s;
  },
};
