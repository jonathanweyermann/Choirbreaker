// Fifteen samples. Two ideas run through them: the DISSONANCE motif (root, fifth, sharp fourth, fifth: the one note that does not
// belong) and the CHOIR's chord (the first eleven harmonics of a low D, whose eleventh is that same sharp fourth).
import { Piece } from './orchestra.mjs';

const STR = ['cb', 'vc', 'vla', 'vln2', 'vln1'], BRASS = ['tba', 'tbn', 'tbn', 'hn', 'hn'], CHOIR = ['bas', 'ten', 'alt', 'sop'];
const shift = (list, times) => Array.from({ length: times }, () => list).flat();

export const PIECES = {
  // 1. Main theme: broad symphonic adventure.
  fortyThousand() {
    const s = new Piece({ bpm: 108, beats: 112, seed: 11, loud: -15 });
    const A = [['D3 A3 D4 F4', 4], ['Bb2 F3 D4 F4', 4], ['G2 D3 Bb3 D4', 4], ['A2 E3 A3 C#4', 4], ['D3 A3 D4 F4', 4], ['F2 C3 A3 C4', 4], ['Bb2 F3 Bb3 D4', 4], ['A2 E3 A3 C#4', 4]];
    const B = [['F3 A3 C4 F4', 4], ['C3 G3 C4 E4', 4], ['Bb2 F3 Bb3 D4', 4], ['F2 C3 A3 C4', 4], ['G2 D3 Bb3 D4', 4], ['Eb3 G3 Bb3 Eb4', 4], ['A2 E3 A3 D4', 4], ['A2 E3 A3 C#4', 4]];
    const tuneA = 'D4/1 A4/2 G#4/.5 A4/.5 | Bb4/1.5 A4/.5 F4/2 | G4/1 D5/2 C5/.5 Bb4/.5 | A4/1.5 G4/.5 E4/2 | D4/1 A4/2 G#4/.5 A4/.5 | C5/1.5 Bb4/.5 A4/1 G4/1 | F4/1 G4/.5 A4/.5 Bb4/1 D5/1 | C#5/3 A4/1';
    const tuneB = 'F5/2 E5/.5 F5/.5 A5/1 | G5/1.5 F5/.5 E5/1 C5/1 | D5/1.5 E5/.5 F5/1 Bb5/1 | A5/3 F5/1 | G5/1.5 F5/.5 D5/1 Bb4/1 | Bb4/1 Eb5/1 G5/1 Bb5/1 | A5/2 D5/1 E5/1 | E5/2 A5/2';
    // Opening: a pulse in the strings, the motif far off in one horn.
    s.figure(['vc', 'vla'], [['D3 A3', 16]], [0, 0, 1, 0, 0, 1, 0, 0], 0.5, 0, { art: 'stac', vel: 0.5, accent: [0, 2, 5], dyn: [[0, 0.5], [14, 1.1]] });
    s.line('hn', 'D4/1 A4/2 G#4/.5 A4/3.5 r/1 D4/1 A4/2 G#4/.5 A4/3.5', 1, { solo: true, vel: 0.5 });
    s.timp('D2/4 D2/4 D2/3 A2/1 D2/2', 0, { vel: 0.4 }); s.roll('timp', 14, 2, 0.15, 0.75, { note: 'A2' }); s.swell(12, 4, 0.7);
    // The theme in the horns over driving strings.
    s.figure('vln2', A.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]), [0, 1, 2, 1, 2, 1, 0, 1], 0.5, 16, { art: 'stac', vel: 0.55, up: 12, accent: [0, 3, 6] });
    s.figure('vla', A.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]), [2, 1, 0, 1, 0, 1, 2, 1], 0.5, 16, { art: 'stac', vel: 0.55, accent: [0, 3, 6] });
    s.figure(['vc'], A, [0, 0, 1, 0, 0, 1, 0, 1], 0.5, 16, { art: 'stac', vel: 0.65, accent: [0, 3, 6] });
    s.chords('cb', A.map(([c, d]) => [c.split(' ')[0], d]), 16, { up: -12, vel: 0.6, again: true });
    s.line('hn', tuneA, 16, { vel: 0.78, bright: 1.1, gain: 1.2 });
    s.hit('crash', 16, 0.6); for (let b = 0; b < 8; b++) s.timp(`${['D2', 'Bb2', 'G2', 'A2', 'D2', 'F2', 'Bb2', 'A2'][b]}/2.5! ${['D2', 'Bb2', 'G2', 'A2', 'D2', 'F2', 'Bb2', 'A2'][b]}/1.5`, 16 + b * 4, { vel: 0.55 });
    s.roll('ghost', 44, 4, 0.2, 0.9); s.swell(45, 3, 0.7);
    // Out into the relative major: violins and trumpets lead.
    s.line(['vln1', 'vln2'], tuneB, 48, { vel: 0.85, gain: 1.15 }); s.line('fls', tuneB, 48, { vel: 0.7, gain: 0.7 });
    s.line('tpt', tuneB, 48, { up: -12, vel: 0.62, gain: 0.8 });
    s.chords(['tbn', 'tbn', 'hn', 'hn'], B, 48, { vel: 0.6, again: true, dyn: [[0, 0.9], [20, 0.95], [31, 1.15]] });
    s.chords(['cb', 'vc'], B.map(([c, d]) => [`${c.split(' ')[0]} ${c.split(' ')[0]}`, d]), 48, { vel: 0.65, up: -12 });
    s.pluckFigure('harp', B, [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 2, 1], 0.25, 48, { vel: 0.5 });
    s.figure('vla', B, [1, 2, 3, 2], 0.25, 48, { art: 'stac', vel: 0.42 });
    s.hit('crash', 48, 0.85).hit('gran', 48, 0.8).hit('crash', 64, 0.6); s.beat('snare', '7..5 7.55', 0.5, 48, { times: 8, vel: 0.7 }); s.beat('gran', '6... 4...', 0.5, 48, { times: 8, vel: 0.7 });
    s.roll('timp', 76, 4, 0.3, 0.95, { note: 'A2' }); s.swell(76, 4, 0.9);
    // Full orchestra and choir on the theme, ending on the major.
    s.line(['tpt', 'hn'], tuneA, 80, { vel: 0.9, gain: 1.1 }); s.line(['vln1'], tuneA, 80, { up: 12, vel: 0.85 });
    s.chords(['tba', 'tbn', 'tbn', 'tbn'], A, 80, { vel: 0.72, again: true, art: 'marc' }); s.chords(['bas', 'ten', 'alt', 'sop'], A.map(([c, d]) => { const [a, b, x, y] = c.split(' '); return [`${a} ${b} ${x} ${y}`, d]; }), 80, { vel: 0.7, vowel: 'ah' });
    s.figure(['vln2', 'vla'], A, [1, 2, 3, 2, 3, 2, 1, 2], 0.25, 80, { art: 'stac', vel: 0.55, up: 12 }); s.chords('cb', A.map(([c, d]) => [c.split(' ')[0], d]), 80, { up: -12, vel: 0.75, again: true });
    s.hit('crash', 80, 1).hit('gran', 80, 1).hit('crash', 96, 0.8); s.beat('snare', '8.55 7.55', 0.5, 80, { times: 7, vel: 0.75 }); s.beat('taiko', '9..5 ..7.', 0.5, 80, { times: 7, vel: 0.8 });
    s.roll('snare', 108, 4, 0.3, 0.8); s.roll('timp', 108, 4, 0.4, 1, { note: 'A2' }); s.swell(108, 4, 1);
    const end = [['D2 A2 D3 F#3 A3 D4 F#4', 5]]; s.chords(['cb', 'vc', 'tbn', 'tbn', 'hn', 'hn', 'tpt'], end, 112, { vel: 0.9, up: 0 }); s.chords(['vla', 'vln2', 'vln1'], [['D4 A4 D5', 5]], 112, { vel: 0.85, art: 'trem' }); s.chords(['ten', 'alt', 'sop'], [['A3 D4 F#4', 5]], 112, { vel: 0.8 });
    s.hit('crash', 112, 1).hit('gran', 112, 1).hit('tam', 112, 0.5).timp('D2/1 D2/4!', 112, { vel: 0.8 });
    s.size += Math.round(44100 * 3); return s;
  },

  // 2. Slow strings, solo violin and a distant voice.
  theSilence() {
    const s = new Piece({ tempo: [[0, 56], [36, 60], [48, 54], [64, 46]], beats: 66, seed: 22, hall: 'cathedral', wet: 0.85, loud: -18.5, tail: 5 });
    const H = [['Bb1 F2 Db3 Bb3', 4], ['Gb1 Gb2 Db3 Bb3', 4], ['Eb2 Bb2 Gb3 Bb3', 4], ['F1 C3 F3 A3', 4], ['Db2 Ab2 F3 Db4', 4], ['Ab1 Ab2 Eb3 C4', 4], ['Bb1 F2 Db3 Bb3', 4], ['Gb1 Gb2 Db3 Bb3', 4], ['Eb2 Bb2 Gb3 Bb3', 4], ['F2 Ab2 Db3 Db4', 4], ['Gb1 Db3 Gb3 Bb3', 4], ['Eb2 Bb2 Gb3 Eb4', 4], ['F1 C3 F3 A3', 4], ['Bb1 F2 Db3 Bb3', 4], ['Gb1 Db3 Gb3 Bb3', 4], ['Bb1 F2 D3 Bb3', 6]];
    const tune = 'F4/3 Gb4/1 | Bb4/3 Ab4/1 | Gb4/2.5 F4/.5 Eb4/1 | F4/4 | Ab4/3 Bb4/1 | C5/3 Bb4/1 | Db5/2 C5/1 Bb4/1 | Bb4/3 Ab4/1 | Gb4/2 Bb4/2 | Db5/2 F5/2 | Gb5/3 F5/1 | Eb5/2 Db5/2 | C5/3 A4/1 | Bb4/3 F4/1 | Bb4/2 Db5/2 | D5/6';
    const arc = [[0, 0.55], [10, 0.75], [14, 0.6], [26, 0.95], [31, 0.75], [42, 1.35], [47, 1.2], [53, 0.75], [60, 0.55], [66, 0.35]];
    s.chords(['cb', 'vc', 'vla', 'vln2'], H, 0, { vel: 0.62, dyn: arc, atk: 0.35, rel: 0.3 }); s.line('vc', 'Bb2/4 Gb2/4', 0, { vel: 0.35, dyn: arc, atk: 0.4 });
    s.line('vln1', tune, 0, { vel: 0.66, dyn: arc, atk: 0.22, glide: 0.05 });
    // A cello answers under the held notes.
    s.line('soloVc', 'r/14 C3/1 F3/1 | Ab3/2 F3/2 | Eb3/1 F3/1 Ab3/2 | F3/4', 0, { vel: 0.6 });
    s.line('solSop', 'Bb4/3 Db5/1 | F5/3 Eb5/.5 Db5/.5 | Db5/3 Bb4/1 | Bb4/2 Gb4/2 | F4/3 r/1', 32, { vel: 0.55, vowel: 'oo', dyn: [[0, 0.6], [8, 1], [16, 0.7]] });
    s.chords(CHOIR, [['Eb3 Bb3 Gb4 Bb4', 4], ['F3 Ab3 Db4 F4', 4], ['Gb3 Db4 Gb4 Bb4', 4], ['Eb3 Bb3 Gb4 Bb4', 4], ['F3 C4 F4 A4', 4]], 32, { vowel: 'oo', vel: 0.42, dyn: [[0, 0.5], [10, 1.1], [20, 0.4]], atk: 0.4 });
    s.line('soloVln', 'r/1 F5/1.5 D5/.5 F5/1 Bb5/5', 58, { vel: 0.42, atk: 0.2, dyn: [[0, 1], [9, 0.4]] });
    s.pluck('harp', 'Bb2/1 F3/1 Bb3/1 D4/1 F4/1 Bb4/3', 60, { vel: 0.4 });
    return s;
  },

  // 3. The Choir itself: eleven voices stack the harmonic series, exactly in tune, then it curdles.
  elevenTones() {
    const s = new Piece({ bpm: 60, beats: 62, seed: 33, hall: 'void', wet: 0.8, loud: -18, tail: 5 });
    const root = 38, tone = n => root + 12 * Math.log2(n), who = ['bas', 'bas', 'ten', 'ten', 'alt', 'alt', 'alt', 'sop', 'sop', 'sop', 'sop'];
    s.line('sub', 'D1/50', 2, { vel: 0.6, dyn: [[0, 0], [12, 0.7], [36, 1], [50, 0.3]] }); s.hit('tam', 0, 0.35).hit('bowl', 0, 0.6).hit('bowl', 11, 0.4).hit('bowl', 24, 0.5);
    for (let k = 1; k <= 11; k++) {
      const at = [0, 1, 4, 7, 10, 13, 15.5, 18, 20.5, 23, 27][k - 1];
      s.line(who[k - 1], [{ m: tone(k), d: 40 - at }], at, { vowel: k < 5 ? 'oo' : k < 9 ? 'oh' : 'ah', vel: k === 11 ? 0.55 : 0.46, atk: 1.4, rel: 1.6, vib: k > 7 ? 0.35 : 0.15, dyn: [[0, 0.6], [28 - at, 1], [36 - at, 1.5], [40 - at, 1.6]], rub: true, gain: k > 6 ? 0.75 : 1 });
    }
    s.line('organ', 'D2/20', 20, { vel: 0.5, atk: 2, dyn: [[0, 0.1], [14, 0.8], [20, 1]], gain: 0.55 }); s.swell(32, 8, 1); s.roll('tam', 37, 3, 0.05, 0.35, { rate: 5 }); s.hit('odaiko', 40, 1).hit('tam', 40, 1).hit('boom', 40, 0.9);
    // It turns to look at you: the chord slides together into a cluster.
    for (let k = 1; k <= 11; k++) s.line(who[k - 1], [{ m: tone(k), d: 11 }], 40.3, { vowel: 'ah', vel: 0.6, dyn: [[0, 0.75], [6, 0.9], [11, 0.15]], bend: [[0, 0], [1.5, 0], [8, 57 + k * 1.05 - tone(k) > 9 ? 7 : Math.max(-9, 57 + k * 1.05 - tone(k))]], rub: true, vib: 0.5, gain: 0.8 });
    s.line('cb', 'D2/11', 41, { art: 'trem', vel: 0.55, dyn: [[0, 1], [11, 0.1]], rub: true });
    s.line('solSop', 'D4/2 A4/3 G#4/6', 51, { vowel: 'oo', vel: 0.5, dyn: [[0, 0.8], [8, 1], [11, 0.2]] }); s.hit('bowl', 51, 0.5).hit('bowl', 56, 0.4).hit('heart', 58, 0.5).hit('heart', 58.35, 0.35);
    return s;
  },

  // 4. Fast 7/8 battle music.
  scramble() {
    const bars = 40, s = new Piece({ bpm: 156, beats: bars * 3.5, seed: 44, loud: -14, tail: 2.5 });
    const C = [['C3 G3 C4 Eb4', 7], ['Ab2 Eb3 C4 Eb4', 7], ['F2 C3 Ab3 C4', 7], ['G2 D3 B3 D4', 7]], at = b => b * 3.5;
    const bass = C.map(([c, d]) => [c.split(' ').slice(0, 2).join(' '), d]), tune = 'C4/2 G4/1.5 | F#4/1 G4/2.5 | Ab4/2 G4/1.5 | Eb4/3.5 | F4/2 C5/1.5 | Bb4/1 Ab4/2.5 | G4/2 B4/1.5 | D5/3.5';
    const low = (b, v, o = {}) => { s.figure(['vc'], bass, [0, 0, 1, 0, 0, 1, 0], 0.5, at(b), { art: 'stac', vel: v, accent: [0, 2, 4], ...o }); s.figure('cb', bass, [0, null, 0, null, 0, null, null], 0.5, at(b), { art: 'stac', vel: v, len: 0.2 }); };
    const drums = (b, n, v) => { s.beat('taiko', '9.7.8.5', 0.5, at(b), { times: n, vel: v }); s.beat('low', '.4.44.6', 0.5, at(b), { times: n, vel: v }); };
    low(0, 0.62); s.beat('taiko', '9......', 0.5, 0, { times: 4, vel: 0.9 }); drums(4, 4, 0.7); s.line('hn', 'r/14 G4/3.5 F#4/3.5 | G4/7', 0, { art: 'cresc', vel: 0.75 }); s.swell(at(7), 3.5, 0.9);
    low(8, 0.7); drums(8, 8, 0.85); s.line('hn', tune, at(8), { vel: 0.85, gain: 1.2 }); s.line('tbn', tune, at(8), { up: -12, vel: 0.6, gain: 0.8 });
    s.figure('vln2', C, [1, 2, 3, 2, 1, 2, 3, 2, 3, 2, 1, 2, 3, 2], 0.25, at(8), { art: 'stac', vel: 0.55, up: 12, accent: [0, 4, 8] }); s.hit('crash', at(8), 0.8); s.roll('snare', at(15), 3.5, 0.2, 0.85);
    // Trumpets take it up; the choir spits the accents.
    low(16, 0.78); drums(16, 8, 1); s.line('tpt', tune, at(16), { up: 12, vel: 0.82 }); s.line(['hn', 'vln1'], tune, at(16), { vel: 0.8, up: 0 });
    s.figure(['vln2', 'vla'], C, [3, 2, 1, 2, 3, 2, 1, 2, 3, 2, 1, 2, 3, 2], 0.25, at(16), { art: 'stac', vel: 0.6, up: 12, accent: [0, 4, 8] }); s.beat('snare', '7.45.55', 0.5, at(16), { times: 8, vel: 0.8 });
    for (let b = 16; b < 24; b++) { const [c] = C[Math.floor((b - 16) / 2)]; s.chords(['bas', 'ten', 'alt', 'sop'], [[c, 0.5]], at(b), { art: 'stac', syl: 'k', vel: 0.95, len: 0.22 }); s.chords(['tba', 'tbn', 'tbn', 'tbn'], [[c, 0.5]], at(b), { art: 'stac', vel: 0.9, len: 0.2 }); s.chords(['bas', 'ten', 'alt', 'sop'], [[c, 0.5]], at(b) + 2, { art: 'stac', syl: 'k', vel: 0.8, len: 0.22 }); }
    s.hit('crash', at(16), 1).hit('gran', at(16), 1).hit('crash', at(20), 0.8);
    // A held breath: woodwinds and pizzicato, the drums gone.
    s.pluckFigure('pizz', [['C3 G3 C4 Eb4', 7], ['Db3 Ab3 Db4 F4', 7]], [0, 1, 2, 1, 3, 2, 1], 0.5, at(24), { vel: 0.6 }); s.line('ob', 'C5/2 G5/1.5 | F#5/1 G5/2.5 | Ab5/2 F5/1.5 | Db5/3.5', at(24), { vel: 0.6 }); s.line('cl', 'Eb4/7 F4/7', at(24), { vel: 0.5 });
    s.timp('C3/2 C3/1.5 C3/3.5 Db3/2 Db3/1.5 Db3/3.5', at(24), { vel: 0.5 }); s.line(['vln1', 'vln2'], 'G5/7 Ab5/7', at(24), { art: 'trem', vel: 0.4, dyn: [[0, 0.6], [14, 1.4]] }); s.riser(at(26), 7, 0.8); s.swell(at(26), 7, 1); s.roll('taiko', at(27), 3.5, 0.2, 0.9, { rate: 11 });
    // Everything.
    low(28, 0.85, { gain: 1.1 }); drums(28, 11, 1); s.beat('gran', '9...6..', 0.5, at(28), { times: 11, vel: 0.8 }); s.beat('snare', '8.55.66', 0.5, at(28), { times: 11, vel: 0.85 });
    s.line(['tpt', 'vln1'], tune, at(28), { up: 12, vel: 0.95 }); s.line('hn', tune, at(28), { vel: 0.95 }); s.chords(['tba', 'tbn', 'tbn', 'tbn'], C, at(28), { vel: 0.8, again: true, art: 'marc' }); s.chords(['bas', 'ten', 'alt', 'sop'], C, at(28), { vel: 0.8, vowel: 'ah' });
    s.figure(['vln2', 'vla'], C, [3, 2, 1, 2, 3, 2, 1, 2, 3, 2, 1, 2, 3, 2], 0.25, at(28), { art: 'stac', vel: 0.62, up: 12 }); s.hit('crash', at(28), 1).hit('crash', at(32), 1).hit('crash', at(34), 0.8);
    const tag = [['C3 G3 C4 Eb4', 3.5], ['Db3 Ab3 Db4 F4', 3.5], ['G2 D3 B3 D4', 3.5]]; s.chords(['tba', 'tbn', 'hn', 'tpt'], tag, at(36), { vel: 0.95, again: true, art: 'marc' }); s.chords(['vla', 'vla', 'vln2', 'vln1'], tag, at(36), { vel: 0.85, up: 12, art: 'trem' }); s.figure('vc', tag, [0, 0, 1, 0, 0, 1, 0], 0.5, at(36), { art: 'stac', vel: 0.85 }); s.hit('crash', at(36), 1); s.swell(at(38), 3.5, 1);
    s.chords(['cb', 'tba', 'tbn', 'hn', 'hn', 'tpt', 'vln1'], [['C2 C2 C3 G3 C4 C5 C5', 0.8]], at(39), { art: 'stac', vel: 1, len: 0.45 }); s.hit('gran', at(39), 1).hit('taiko', at(39), 1).hit('crash', at(39), 1).timp('C3/1!', at(39), { vel: 0.9 });
    return s;
  },

  // 5. A naval march: low brass, side drums, a flag going past.
  requiemUnderWay() {
    const s = new Piece({ tempo: [[0, 88], [80, 88], [88, 70]], beats: 90, seed: 55, loud: -15.5 });
    const H = [['G2 D3 G3 Bb3', 4], ['Eb2 Bb2 G3 Bb3', 4], ['C3 G3 C4 Eb4', 4], ['D2 A2 F#3 A3', 4], ['G2 D3 G3 Bb3', 4], ['Eb2 Bb2 G3 Bb3', 4], ['C3 Eb3 G3 C4', 4], ['D2 A2 F#3 A3', 4]], M = [['Bb2 F3 Bb3 D4', 4], ['F2 C3 A3 C4', 4], ['Eb3 G3 Bb3 Eb4', 4], ['Bb2 F3 Bb3 D4', 4], ['G2 D3 Bb3 D4', 4], ['C3 G3 C4 E4', 4], ['D3 G3 A3 D4', 4], ['D2 A2 F#3 A3', 4]];
    const t1 = 'G3/1.5 A3/.5 Bb3/1 D4/1 | Eb4/2 D4/1 Bb3/1 | C4/1.5 D4/.5 Eb4/1 G4/1 | F#4/3 D4/1 | G4/1.5 F4/.5 D4/1 Bb3/1 | Bb3/1.5 C4/.5 Eb4/2 | C4/1 Eb4/1 D4/1 C4/1 | D4/4', t2 = 'F4/1.5 F4/.5 Bb4/2 | A4/1.5 Bb4/.5 C5/2 | Bb4/1.5 G4/.5 Eb5/2 | D5/3 F4/1 | G4/1.5 A4/.5 Bb4/1 D5/1 | E5/1.5 D5/.5 C5/2 | D5/2 G4/1 A4/1 | A4/2 F#4/2';
    const side = (b, n, v) => { s.beat('snare', '8... 5.55 7... 5555', 0.25, b, { times: n, vel: v }); s.beat('ghost', '..33 .3.. ..33 ....', 0.25, b, { times: n, vel: v }); };
    side(0, 2, 0.5); s.beat('gran', '7... 5...', 0.5, 0, { times: 20, vel: 0.62 });
    side(8, 8, 0.6); s.line(['hn', 'tbn'], t1, 8, { vel: 0.72 }); s.chords(['cb', 'vc', 'vla', 'vla'], H, 8, { vel: 0.5, again: true }); s.line('tba', 'G2/2 D2/2 | Eb2/2 Bb2/2 | C3/2 G2/2 | D2/2 A2/2 | G2/2 D2/2 | Eb2/2 Bb2/2 | C3/2 G2/2 | D2/2 A2/2', 8, { art: 'marc', vel: 0.6 }); s.line('bn', t1, 8, { vel: 0.6 });
    s.swell(37, 3, 0.8); s.roll('snare', 38, 2, 0.3, 0.9);
    side(40, 8, 0.75); s.hit('crash', 40, 0.9).hit('crash', 56, 0.7); s.line('tpt', t2, 40, { vel: 0.8, gain: 1.1 }); s.line(['vln1', 'fls'], t2, 40, { up: 12, vel: 0.72 }); s.chords(['tbn', 'tbn', 'hn', 'hn'], M, 40, { vel: 0.62, again: true });
    s.line(['cb', 'vc', 'tba'], 'Bb2/2 F2/2 | F2/2 C3/2 | Eb2/2 Bb2/2 | Bb2/2 F2/2 | G2/2 D2/2 | C2/2 G2/2 | D2/2 A2/2 | D2/2 A2/2', 40, { art: 'marc', vel: 0.68 }); s.timp('Bb2/4 F2/4 Eb2/4 Bb2/4 G2/4 C3/4 D2/4 D2/4', 40, { vel: 0.6 });
    s.figure('vla', M, [2, 3, 2, 1], 0.5, 40, { art: 'stac', vel: 0.45 }); s.roll('timp', 70, 2, 0.3, 0.95, { note: 'D2' });
    // The first strain comes back with the men of the choir.
    side(72, 3, 0.85); s.line(['hn', 'tbn', 'ten', 'bas'], 'G3/1.5 A3/.5 Bb3/1 D4/1 | Eb4/2 D4/1 Bb3/1 | C4/1.5 D4/.5 Eb4/1 G4/1 | F#4/2 A4/2 | G4/6', 72, { vel: 0.88, vowel: 'oh' }); s.line('tpt', 'r/12 D4/2 F#4/2 | G4/6', 72, { vel: 0.8 }); s.chords(['cb', 'vc', 'vla', 'vln2'], [...H.slice(0, 4), ['G2 D3 G3 D4', 6]], 72, { vel: 0.7, again: true, up: 0 });
    s.line('vln1', 'G5/4 G5/4 G5/4 A5/4 G5/6', 72, { art: 'trem', vel: 0.5 }); s.hit('crash', 72, 0.9).hit('crash', 88, 1).hit('gran', 88, 1).hit('tam', 88, 0.6); s.roll('snare', 84, 4, 0.3, 1); s.roll('timp', 84, 4, 0.3, 1, { note: 'D2' }); s.timp('G2/2!', 88, { vel: 0.9 });
    return s;
  },

  // 6. Desert: a drone, a reed, frame drums and chanting.
  caravanOfAsh() {
    const s = new Piece({ bpm: 94, beats: 100, seed: 66, loud: -16, hall: 'cathedral', wet: 0.65 });
    s.line('cb', 'D2/96', 0, { vel: 0.42, atk: 1.5, dyn: [[0, 0.6], [30, 0.9], [96, 0.8]] }); s.line('vc', 'A2/96', 2, { vel: 0.36, atk: 1.5 }); s.line('pad', 'D3/96', 0, { vel: 0.3, atk: 2 });
    s.line('duduk', 'D4/2 Eb4/.5 F#4/.5 G4/1 | F#4/1.5 Eb4/.5 D4/2 | r/1 A4/2 Bb4/.5 A4/.5 | G4/.5 A4/.5 F#4/3 | F#4/1 G4/.5 F#4/.5 Eb4/.5 D4/1.5', 2, { vel: 0.72, gain: 1.15 });
    s.pluck('harp', 'D3/.5 A3/.5 D4/3', 0, { vel: 0.5 }); s.hit('bowl', 0, 0.5);
    const maqsum = (b, n, v) => { s.beat('dum', '9... .... 7... ....', 0.25, b, { times: n, vel: v }); s.beat('tek', '..7. ..6. .... 7...', 0.25, b, { times: n, vel: v }); s.beat('ka', '...3 3..2 .33. .233', 0.25, b, { times: n, vel: v }); };
    maqsum(20, 19, 0.8); s.beat('shaker', '5353', 0.25, 36, { times: 60, vel: 0.9 });
    s.pluck('guitar', 'D3/.75 D3/.25 A3/.5 Bb3/.5 A3/.5 G3/.5 F#3/.5 Eb3/.5 | D3/.75 D3/.25 F#3/.5 G3/.5 F#3/.5 Eb3/.5 D3/1', 20, { vel: 0.65 }); s.pluck('guitar', 'D3/.75 D3/.25 A3/.5 Bb3/.5 C4/.5 Bb3/.5 A3/.5 G3/.5 | F#3/.75 G3/.25 A3/.5 G3/.5 F#3/.5 Eb3/.5 D3/1', 28, { vel: 0.65 });
    // Strings in unison answer the reed, sliding like one instrument.
    const reply = 'D4/1 F#4/.5 G4/.5 A4/1.5 Bb4/.5 | A4/.5 G4/.5 F#4/.5 G4/.5 A4/2 | C5/1 Bb4/.5 A4/.5 Bb4/1 A4/.5 G4/.5 | F#4/.5 G4/.5 F#4/.5 Eb4/.5 D4/2';
    s.line(['vln1', 'vla'], reply, 36, { vel: 0.72, glide: 0.06, gain: 1.05 }); s.line('vln2', reply, 36, { up: 0, vel: 0.6, glide: 0.06 }); s.line('duduk', 'D5/3 C5/.5 Bb4/.5 | A4/2 G4/.5 A4/.5 Bb4/1 | A4/1.5 G4/.5 F#4/1 G4/.5 F#4/.5 | Eb4/1 D4/3', 52, { vel: 0.78, gain: 1.1 });
    s.beat('taiko', '8... ..5. 7... ....', 0.25, 52, { times: 11, vel: 0.62 });
    s.line(['bas', 'ten'], 'D3/3 Eb3/1 | D3/4 | D3/2 F#3/1 Eb3/1 | D3/4', 52, { vowel: 'oh', vel: 0.6, syl: 't' }); s.hit('crash', 52, 0.4);
    s.line(['vln1', 'vln2', 'vla'], reply, 68, { up: 12, vel: 0.8, glide: 0.06 }); s.line(['hn'], 'D4/3 F#4/1 | A4/4 | Bb4/2 A4/1 G4/1 | F#4/1 Eb4/1 D4/2', 68, { vel: 0.72 }); s.line(['bas', 'ten'], 'D3/3 Eb3/1 | D3/4 | G3/2 F#3/1 Eb3/1 | D3/4', 68, { vowel: 'ah', vel: 0.72, syl: 't' });
    s.pluck('guitar', 'D3/.75 D3/.25 A3/.5 Bb3/.5 A3/.5 G3/.5 F#3/.5 Eb3/.5 | D3/.75 D3/.25 F#3/.5 G3/.5 F#3/.5 Eb3/.5 D3/1 | D3/.75 D3/.25 A3/.5 Bb3/.5 C4/.5 Bb3/.5 A3/.5 G3/.5 | F#3/.75 G3/.25 A3/.5 G3/.5 F#3/.5 Eb3/.5 D3/1', 68, { vel: 0.7 });
    s.hit('crash', 68, 0.6).hit('odaiko', 68, 0.8).hit('odaiko', 84, 0.7);
    s.line('duduk', 'A4/2 Bb4/.5 A4/.5 G4/1 | F#4/2 Eb4/2 | D4/6', 84, { vel: 0.7, dyn: [[0, 1], [10, 0.8], [14, 0.3]] }); s.line(['bas'], 'D3/12', 84, { vowel: 'mm', vel: 0.55, dyn: [[0, 1], [12, 0.3]] });
    return s;
  },

  // 7. Ice: celesta, harp and flute in three.
  glassMoon() {
    const s = new Piece({ bpm: 104, beats: 102, seed: 77, loud: -18, hall: 'cathedral', wet: 0.75, tail: 5 });
    const H = [['E3 B3 D#4 G#4', 6], ['C#3 G#3 B3 E4', 6], ['A2 E3 C#4 G#4', 6], ['B2 F#3 B3 E4', 3], ['B2 F#3 A3 D#4', 3], ['E3 B3 D#4 G#4', 6], ['G3 B3 D4 F#4', 6], ['C3 G3 B3 E4', 6], ['B2 F#3 B3 E4', 3], ['B2 F#3 A3 D#4', 3]];
    s.pluckFigure('celesta', H, [0, 2, 3, 1, 3, 2], 0.5, 0, { up: 24, vel: 0.5, dyn: [[0, 0.5], [12, 1], [96, 1]] }); s.pluckFigure('harp', H, [0, 1, 2, 3, 4, 3], 0.5, 12, { vel: 0.5 });
    const top = H.map(([c, d]) => [c.split(' ').slice(2).join(' '), d]); s.chords(['glass'], top, 0, { vel: 0.35, atk: 0.9, up: 12, dyn: [[0, 0.5], [20, 1]] }); s.chords(['cb', 'vc', 'vla', 'vln2'], shift(H, 1), 48, { vel: 0.42, atk: 0.35, dyn: [[0, 0.6], [24, 1.1], [46, 0.8]] }); s.chords(['glass'], top, 48, { vel: 0.4, atk: 0.7, up: 12 });
    s.pluckFigure('celesta', H, [3, 2, 1, 0, 1, 2], 0.5, 48, { up: 24, vel: 0.5 }); s.pluckFigure('harp', H, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], 0.25, 48, { vel: 0.45 });
    s.line('fl', 'B4/2 D#5/1 | G#5/2.5 F#5/.5 | E5/2 G#5/1 | B5/3 | C#6/2 B5/1 | G#5/2 E5/1 | F#5/2 E5/1 | D#5/3 | B4/2 D#5/1 | G#5/2 B5/1 | A5/2 F#5/1 | D5/2 B4/1 | E5/2 G5/1 | B5/2 A5/1 | G#5/1.5 F#5/.5 E5/1 | F#5/3', 24 - 24 + 0, { vel: 0 });
    const tune = 'B4/2 D#5/1 | G#5/2.5 F#5/.5 | E5/2 G#5/1 | B5/3 | C#6/2 B5/1 | G#5/2 E5/1 | F#5/2 E5/1 | D#5/3 | B4/2 D#5/1 | G#5/2 B5/1 | A5/2 F#5/1 | D5/2 B4/1 | E5/2 G5/1 | B5/2 A5/1 | F#5/1.5 G#5/.5 E5/1 | F#5/3';
    s.line('fl', tune.split('|').slice(8).join('|'), 24, { vel: 0.6 }); s.line('vln1', tune, 48, { up: 0, vel: 0.52, atk: 0.16, dyn: [[0, 0.8], [30, 1.15], [48, 0.8]] }); s.line('fl', tune, 48, { up: 0, vel: 0.5 });
    s.line('hn', 'r/3 B3/3 | G#3/6 | E4/3 C#4/3 | B3/6 | r/3 B3/3 | D4/6 | E4/3 C4/3 | B3/6', 48, { vel: 0.42 }); s.pluck('glock', 'B6/6 G#6/6 E6/6 F#6/6 B6/6 F#6/6 G6/6 F#6/6', 48, { vel: 0.45 }); for (const b of [12, 24, 36, 48, 60, 72, 84]) s.hit('tri', b, 0.5);
    s.swell(42, 6, 0.45); s.pluck('celesta', 'G#6/.5 D#6/.5 B5/.5 G#5/.5 D#5/.5 B4/.5 E6/3', 96, { vel: 0.45 }); s.chords(['cb', 'vc', 'vla', 'vln2', 'vln1'], [['E2 B2 G#3 D#4 G#4', 6]], 96, { vel: 0.4, dyn: [[0, 1], [6, 0.2]], atk: 0.3 }); s.line('glass', 'B5/6', 96, { vel: 0.4 });
    s.phrases = s.phrases.filter(p => p.o.vel !== 0); return s;
  },

  // 8. Analogue synths carrying an orchestra.
  longOrbit() {
    const s = new Piece({ bpm: 112, beats: 116, seed: 88, loud: -15.5 });
    const H = [['A2 E3 G3 C4 E4', 8], ['F2 C3 A3 C4 E4', 8], ['D3 A3 C4 F4 A4', 8], ['E2 B2 G3 B3 E4', 8]], pat = [0, 2, 3, 1, 4, 3, 2, 3, 0, 3, 4, 2, 5, 4, 3, 1];
    for (let k = 0; k < 3; k++) s.pluckFigure('seq', H, pat, 0.25, k * 32, { up: 12, vel: 0.55, dyn: k ? [[0, 1]] : [[0, 0.35], [24, 1]] }); s.pluckFigure('seq', [['A2 E3 G3 C4 E4', 16]], pat, 0.25, 96, { up: 12, vel: 0.55, dyn: [[0, 1], [16, 0.25]] });
    for (let k = 0; k < 3; k++) s.chords('pad', H, k * 32, { vel: k ? 0.5 : 0.4, up: k === 1 ? 0 : 0, dyn: [[0, 0.7], [16, 1.1], [32, 0.8]] });
    for (let k = 1; k < 3; k++) { s.pluckFigure('moog', H.map(([c, d]) => [c.split(' ')[0], d]), [0, null, 0, 0, null, 0, 1, null], 0.5, k * 32, { up: -12, vel: 0.75, accent: [0, 5] }); s.chords('sub', H.map(([c, d]) => [c.split(' ')[0], d]), k * 32, { up: -12, vel: 0.5 }); }
    s.beat('heart', '9... .... 7... ....', 0.25, 16, { times: 4, vel: 0.8 }); s.beat('taiko', '9..... 6. 8... ..5.', 0.25, 32, { times: 16, vel: 0.62 }); s.beat('shaker', '4263', 0.25, 32, { times: 64, vel: 0.8 }); s.beat('snare', '.... 7... .... 7...', 0.25, 64, { times: 8, vel: 0.65 });
    s.line('cs', 'E4/3 G4/1 A4/4 | C5/3 B4/1 A4/2 G4/2 | A4/3 C5/1 F5/3 E5/1 | D5/2 B4/2 G4/4', 32, { vel: 0.68, dyn: [[0, 0.85], [18, 1.15], [32, 0.8]], gain: 1.1 });
    s.line('cs', 'A3/8 B3/8', 16, { vel: 0.4, art: 'cresc' });
    // The orchestra comes up under it.
    s.line(['vln1', 'vln2'], 'E5/3 G5/1 A5/4 | C6/3 B5/1 A5/2 G5/2 | A5/3 G5/1 F5/3 E5/1 | D5/2 E5/2 G5/2 B5/2', 64, { vel: 0.72, gain: 1.1 }); s.line('cs', 'A4/3 B4/1 C5/4 | A4/4 C5/4 | F4/4 A4/4 | G4/4 B4/4', 64, { vel: 0.5 });
    s.line('hn', 'A3/2 E4/4 D#4/1 E4/1 | C4/4 A3/4 | D4/3 E4/1 F4/4 | E4/4 G4/4', 64, { vel: 0.74 }); s.chords(['vc', 'vla', 'vla'], H.map(([c, d]) => [c.split(' ').slice(0, 3).join(' '), d]), 64, { vel: 0.6 }); s.chords(['tbn', 'tbn', 'tbn'], H.map(([c, d]) => [c.split(' ').slice(0, 3).join(' '), d]), 64, { vel: 0.45, art: 'cresc', again: true });
    s.swell(28, 4, 0.7); s.swell(58, 6, 1); s.riser(58, 6, 0.6); s.hit('crash', 32, 0.5).hit('crash', 64, 0.9).hit('boom', 64, 0.8).hit('boom', 32, 0.5).hit('crash', 80, 0.5).hit('boom', 96, 0.7);
    s.chords(['cb', 'vc', 'vla', 'vln2', 'vln1'], [['A1 A2 E3 C4 E4', 16]], 96, { vel: 0.55, dyn: [[0, 1], [16, 0.15]] }); s.line('hn', 'A3/2 E4/4 D#4/1 E4/7', 98, { solo: true, vel: 0.5 }); s.chords('pad', [['A2 E3 B3 C4 E4', 18]], 96, { vel: 0.45, dyn: [[0, 1], [18, 0.2]], rub: true });
    return s;
  },

  // 9. Horror: players told what to do, not what to play.
  inTheWalls() {
    const s = new Piece({ bpm: 60, beats: 60, seed: 99, loud: -18.5, hall: 'void', wet: 0.7, tail: 4 }), r = s.rand;
    const cluster = (name, count, at, d, lo, hi, to, o = {}) => { for (let k = 0; k < count; k++) { const m = lo + (hi - lo) * (k + r() * 0.6) / count, target = to ? to[0] + (to[1] - to[0]) * r() : m; s.line(name, [{ m, d }], at + r() * (o.stagger ?? 0.4), { solo: true, rub: true, vel: 0.5, atk: 0.5, rel: 0.5, bend: [[0, 0], [d * 0.25, (target - m) * 0.1], [d, target - m]], pan: (r() - 0.5) * 1.6, gain: 1.3 / Math.sqrt(count) * 1.6, ...o }); } };
    s.line('cb', 'E1/58', 0, { vel: 0.45, atk: 2, rub: true, dyn: [[0, 0.4], [12, 0.8], [22, 1], [26, 0.5], [44, 1.2], [50, 0.4], [58, 0.1]] }); s.line('sub', 'E1/50', 1, { vel: 0.45, dyn: [[0, 0.2], [20, 1], [50, 0.4]] }); s.hit('tam', 1, 0.4);
    for (let b = 3; b < 44; b += b < 25 ? 1.5 : 1.1) { const v = 0.35 + b / 90; s.hit('heart', b, v).hit('heart', b + 0.32, v * 0.65); }
    cluster('vln1', 10, 4, 11, 81, 88, [80, 90], { vel: 0.32, dyn: [[0, 0.2], [6, 1], [11, 0.2]] }); s.hit('bowl', 7, 0.5);
    for (let k = 0; k < 46; k++) { const b = 9 + 13 * r() ** 0.7; s.pluck('legno', [{ m: 60 + Math.floor(r() * 24), d: 0.2 }], b, { vel: 0.25 + 0.4 * r(), pan: (r() - 0.5) * 1.7 }); }
    s.line('soloVc', 'E3/2 F3/3 | Bb3/1 A3/3', 12, { vel: 0.5, rub: true }); s.line('bn', 'E2/3 F2/3', 17, { vel: 0.45, rub: true });
    cluster('vla', 9, 15, 7.6, 55, 62, [70, 86], { art: 'trem', vel: 0.55, dyn: [[0, 0.25], [7.4, 1.5]] }); cluster('vln2', 9, 16, 6.6, 64, 72, [84, 98], { art: 'trem', vel: 0.55, dyn: [[0, 0.2], [6.5, 1.6]] }); s.swell(18, 4.6, 0.9); s.riser(18, 4.6, 0.5);
    // It is behind you.
    const hit = (b, v) => { s.hit('odaiko', b, v).hit('tam', b, v).hit('gran', b, v).hit('anvil', b, v * 0.6); s.chords(['tba', 'tbn', 'tbn', 'hn', 'tpt'], [['E2 Bb2 F3 B3 C5', 2.2]], b, { art: 'sfz', vel: v, rub: true }); cluster('vln1', 8, b, 1.6, 88, 99, [70, 84], { vel: v * 0.8, atk: 0.03, stagger: 0.04 }); };
    hit(22.7, 0.95); s.line('glass', 'B6/8', 25, { vel: 0.3, rub: true, dyn: [[0, 0.3], [4, 1], [8, 0.2]] }); s.line('solSop', 'E5/3 F5/2 D#5/3', 26, { vowel: 'oo', vel: 0.36, rub: true });
    for (let k = 0; k < 26; k++) s.pluck('pizz', [{ m: 45 + Math.floor(r() * 36), d: 0.2 }], 29 + 10 * r(), { vel: 0.3 + 0.3 * r(), pan: (r() - 0.5) * 1.6 }); s.pluck('piano', 'E1/4 r/2 F1/4', 28, { vel: 0.6 }); s.pluck('celesta', 'B5/1 C6/1.5 F#5/1 F5/3', 31, { vel: 0.4 });
    cluster('alt', 8, 33, 12, 57, 64, [66, 73], { vowel: 'oo', vel: 0.5, dyn: [[0, 0.2], [11.5, 1.6]] }); cluster('sop', 8, 36, 9, 69, 74, [78, 86], { vowel: 'ah', vel: 0.45, dyn: [[0, 0.1], [8.8, 1.7]] }); cluster('vc', 8, 35, 9.7, 40, 47, [52, 66], { art: 'trem', vel: 0.6, dyn: [[0, 0.3], [9.6, 1.5]] });
    s.line('hn', [{ m: 52, d: 4.7 }], 40, { bend: [[0, 0], [4.7, 9]], rub: true, vel: 0.8, art: 'cresc' }); s.swell(38, 6.8, 1); s.roll('low', 39, 5.7, 0.1, 0.9, { rate: 12 }); hit(44.8, 1); hit(45.7, 0.7);
    cluster('vln2', 8, 47, 11, 84, 90, [76, 80], { vel: 0.3, dyn: [[0, 0.5], [3, 1], [11, 0.1]] }); s.hit('heart', 50, 0.6).hit('heart', 50.35, 0.4).hit('heart', 53, 0.5).hit('heart', 53.4, 0.3).hit('heart', 57, 0.4); s.pluck('celesta', 'D5/1 A5/2 G#5/4', 52, { vel: 0.4 });
    return s;
  },

  // 10. A boss: chanting, big drums, processed low brass.
  hiveQueen() {
    const s = new Piece({ bpm: 140, beats: 138, seed: 110, loud: -13.5, tail: 3 }), C = [['E2 B2 E3 G3 B3', 8], ['F2 C3 F3 A3 C4', 8], ['G2 D3 G3 B3 D4', 8], ['F2 C3 F3 A3 C4', 8]];
    const braam = (b, n, v = 0.9) => { s.chords('braam', [[n, 3.4]], b, { art: 'sfz', vel: v, again: true }); s.hit('boom', b, v).hit('odaiko', b, v); };
    braam(0, 'E1 E2 B2'); braam(4, 'F1 F2 C3', 0.8); braam(8, 'E1 E2 B2'); braam(12, 'Bb1 F2 Bb2', 0.95); s.line(['vln1', 'vln2'], 'E5/8 F5/8', 0, { art: 'trem', vel: 0.45, dyn: [[0, 0.4], [16, 1.4]] }); s.roll('taiko', 12, 4, 0.2, 1, { rate: 12 }); s.swell(12, 4, 1); s.riser(10, 6, 0.6);
    const drums = (b, n, v) => { s.beat('taiko', '9..6 ..8. ..5. 7.55', 0.25, b, { times: n, vel: v }); s.beat('low', '..4. 4..4 .4.4 .4..', 0.25, b, { times: n, vel: v }); s.beat('odaiko', '9... .... ..7. ....', 0.25, b, { times: n, vel: v * 0.75 }); };
    const drive = (b, v) => { s.figure(['vc', 'vla'], C, [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 2, 0, 1, 0, 2, 1], 0.25, b, { art: 'stac', vel: v, accent: [0, 3, 6, 10, 12] }); s.pluckFigure('moog', C.map(([c, d]) => [c.split(' ')[0], d]), [0, 0, null, 0, 0, null, 0, null], 0.5, b, { vel: v, gain: 0.9 }); };
    // Three, three, two: the chant.
    const chant = (b, v, up = 0) => { C.forEach(([c, d], k) => { const p = c.split(' ').slice(1), at = b + k * 8; const list = [[p.join(' '), 1.5], [p.join(' '), 1.5], [p.join(' '), 1], [p.join(' '), 0.5], [p.join(' '), 0.5], [p.join(' '), 3]]; s.chords(['bas', 'ten', 'alt', 'sop'], list, at, { art: 'marc', syl: k % 2 ? 't' : 'k', vel: v, again: true, vowel: k % 2 ? 'eh' : 'ah', up }); }); };
    drums(16, 8, 0.85); drive(16, 0.7); s.hit('crash', 16, 0.9); s.line(['hn', 'tbn'], 'E3/3 B3/3 A#3/1 B3/1 | C4/3 A3/3 F3/2 | G3/3 B3/3 D4/2 | C4/4 A3/2 F3/2', 16, { art: 'marc', vel: 0.8 }); s.line('hn', 'E4/3 B4/3 A#4/1 B4/1 | C5/3 A4/3 F4/2 | G4/3 B4/3 D5/2 | C5/4 A4/2 F4/2', 32 - 16, { vel: 0.7 }); s.swell(44, 4, 0.9);
    drums(48, 8, 1); drive(48, 0.78); chant(48, 0.85); s.hit('crash', 48, 1).hit('crash', 64, 0.8); s.figure('vln1', C, [4, 3, 2, 3], 0.25, 48, { art: 'stac', up: 24, vel: 0.5 }); s.beat('anvil', '7... ..5.', 0.5, 48, { times: 8, vel: 0.6 }); C.forEach(([c, d], k) => s.chords('braam', [[c.split(' ').slice(0, 2).join(' '), 7]], 48 + k * 8, { art: 'sfz', vel: 0.6 }));
    // The floor drops out: one voice, a heartbeat, something laying eggs in the dark.
    s.line('solSop', 'E5/3 F5/1 E5/2 B4/2 | A#4/3 B4/5', 80, { vowel: 'ah', vel: 0.62 }); s.line(['cb', 'vc'], 'E2/16', 80, { art: 'trem', vel: 0.5, dyn: [[0, 0.5], [16, 1.4]] }); s.line('bas', 'E2/8 F2/8', 80, { vowel: 'mm', vel: 0.55 }); s.beat('heart', '9.6.....', 0.5, 80, { times: 3, vel: 0.9 }); s.roll('low', 90, 6, 0.1, 1, { rate: 13 }); s.riser(88, 8, 0.9); s.swell(88, 8, 1); s.hit('boom', 80, 0.9);
    drums(96, 8, 1); drive(96, 0.85); chant(96, 0.95); s.line('tpt', 'E5/3 B5/3 A#5/1 B5/1 | C6/3 A5/3 F5/2 | G5/3 B5/3 D5/2 | C5/4 A5/2 F5/2', 96, { vel: 0.85, up: -12 }); s.line('hn', 'E4/3 B4/3 A#4/1 B4/1 | C5/3 A4/3 F4/2 | G4/3 B4/3 D5/2 | C5/4 A4/2 F4/2', 96, { vel: 0.9 }); s.line('vln1', 'E5/3 B5/3 A#5/1 B5/1 | C6/3 A5/3 F5/2 | G5/3 B5/3 D6/2 | C6/4 A5/2 F5/2', 96, { vel: 0.85 }); s.chords(['tba', 'tbn', 'tbn'], C.map(([c, d]) => [c.split(' ').slice(0, 3).join(' '), d]), 96, { vel: 0.8, art: 'marc', again: true });
    s.hit('crash', 96, 1).hit('crash', 104, 0.8).hit('crash', 112, 1).hit('crash', 120, 0.8); s.beat('snare', '..5. 8..5 ..5. 8.55', 0.25, 96, { times: 8, vel: 0.8 }); s.beat('anvil', '7... ..5.', 0.5, 96, { times: 8, vel: 0.7 });
    braam(128, 'E1 E2 B2', 1); s.hit('crash', 128, 1).hit('tam', 128, 0.9); s.chords(['bas', 'ten', 'alt', 'sop'], [['E2 B2 E3 B3', 4]], 128, { vel: 0.95, vowel: 'ah', syl: 'k' }); s.hit('taiko', 132, 1).hit('odaiko', 132, 1).hit('gran', 132, 1); s.chords(['tba', 'tbn', 'hn', 'cb'], [['E2 E3 E4 E2', 0.6]], 132, { art: 'stac', vel: 1, len: 0.3 });
    return s;
  },

  // 11. Pipe organ, patterns that read the same both ways.
  mirrorArchive() {
    const s = new Piece({ bpm: 92, beats: 93, seed: 121, loud: -16.5, hall: 'cathedral', wet: 0.85, tail: 5 });
    const H = [['C3 G3 C4 Eb4', 6], ['Bb2 G3 C4 Eb4', 6], ['Ab2 Ab3 C4 Eb4', 6], ['F2 Ab3 C4 F4', 6], ['Db3 Ab3 Db4 F4', 6], ['Ab2 Ab3 C4 Eb4', 6], ['Bb2 F3 Bb3 D4', 6], ['G2 G3 B3 D4', 6]], upper = H.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]);
    s.figure('flutes', upper, [0, 1, 2, 3, 2, 1], 0.5, 0, { up: 12, vel: 0.68, dyn: [[0, 0.75], [30, 1], [90, 1]] }); s.figure('flutes', upper, [2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3], 0.25, 24, { up: 12, vel: 0.42 });
    s.pluckFigure('piano', upper, [0, 1, 2, 3, 2, 1], 0.5, 12, { up: 0, vel: 0.4, dyn: [[0, 0.6], [36, 1.2]], keys: true });
    s.chords(['organ'], H.map(([c, d]) => [c.split(' ')[0], d]), 12 - 12, { vel: 0.62, atk: 0.2, gain: 0.8, dyn: [[0, 0.7], [40, 1]] });
    s.figure('flutes', upper, [0, 1, 2, 3, 2, 1], 0.5, 48, { up: 12, vel: 0.62 }); s.figure('flutes', upper, [5, 4, 3, 2, 3, 4], 0.25, 48, { up: 12, vel: 0.5 }); s.pluckFigure('piano', upper, [3, 2, 1, 0, 1, 2], 0.5, 48, { up: 12, vel: 0.55, keys: true });
    s.chords(['organ'], H.slice(0, 7), 48, { vel: 0.7, gain: 0.8, again: true, dyn: [[0, 0.6], [36, 1.15], [42, 1.2]] }); s.chords(['cb', 'vc', 'vla', 'vln2'], H.slice(0, 7), 48, { vel: 0.72, dyn: [[0, 0.5], [40, 1.2]], atk: 0.25 });
    s.line('vln1', 'G4/3 Eb4/3 | C5/3 G4/3 | Ab4/3 Eb5/3 | F5/3 C5/3 | F5/2 Ab5/4 | G5/2 Eb5/4 | D5/2 F5/2 Bb5/2', 48, { vel: 0.72, dyn: [[0, 0.6], [40, 1.25]], atk: 0.16 }); s.line('hn', 'C4/6 | C4/3 Bb3/3 | Ab3/3 C4/3 | F4/6 | F4/3 Ab4/3 | C5/3 Ab4/3 | Bb4/3 D4/3', 48, { vel: 0.62, dyn: [[0, 0.5], [40, 1.2]] });
    s.beat('gran', '6.....', 0.5, 60, { times: 10, vel: 0.7 }); s.hit('bowl', 0, 0.5); s.swell(66, 6, 0.6); s.swell(83, 7, 1); s.roll('timp', 86, 4, 0.2, 0.9, { note: 'G2' });
    // The answer: 312 worlds. Everything stops on one enormous major chord.
    s.line('organ', 'C2/6', 90, { vel: 0.9, gain: 1 }); s.chords(['organ', 'organ', 'organ', 'organ', 'organ'], [['C3 G3 C4 E4 G4', 6]], 90, { vel: 0.8, gain: 0.8 }); s.chords(['cb', 'vc', 'vla', 'vln2', 'vln1'], [['C2 G2 E4 C5 G5', 6]], 90, { vel: 0.8 }); s.chords(['tba', 'tbn', 'hn', 'hn'], [['C2 G3 C4 E4', 6]], 90, { vel: 0.75 }); s.hit('gran', 90, 0.9).hit('tam', 90, 0.5).hit('crash', 90, 0.6);
    s.size += 44100 * 2; return s;
  },

  // 12. A duel: Spanish guitar, handclaps and orchestra in a twelve-count.
  lastPilot() {
    const n = 18, s = new Piece({ bpm: 212, beats: n * 12, seed: 132, loud: -14.5, tail: 3 }), at = c => c * 12;
    const H = [['A2 E3 A3 C4 E4', 12], ['G2 D3 G3 B3 D4', 12], ['F2 C3 A3 C4 F4', 12], ['E2 B2 G#3 B3 E4', 12]];
    const strum = (c, b, v, slow = 0.02) => c.split(' ').forEach((p, k) => s.pluck('guitar', `${p}/1`, b + k * slow * 3.5, { vel: v * (0.85 + k * 0.05) }));
    // Accents on twelve, three, six, eight, ten: palms, heel and castanets.
    const compas = (c, v) => { s.beat('palma', '9..8..8.8.8.', 1, at(c), { vel: v }); s.beat('palma', '.44.4.4.4.44', 1, at(c), { vel: v * 0.8, pan: 0.45 }); s.beat('cajon', '9..5..8...6.', 1, at(c), { vel: v }); };
    const falseta = ['A3/1 C4/.5 B3/.5 A3/1 E4/1 D4/.5 C4/.5 B3/1 C4/1 A3/1 E3/1 A3/1 C4/1 E4/1', 'D4/1 F4/.5 E4/.5 D4/1 B3/1 C4/.5 B3/.5 A3/1 G3/1 B3/1 D4/1 G4/1 F4/1 D4/1', 'C4/1 A4/.5 G4/.5 F4/1 E4/1 F4/.5 E4/.5 C4/1 A3/1 C4/1 F4/1 A4/1 G4/1 F4/1', 'E4/1 F4/.5 E4/.5 D4/.5 C4/.5 B3/1 C4/.5 B3/.5 A3/.5 G#3/.5 B3/1 E4/1 G#4/1 B4/1 E4/2'];
    strum(H[0][0], 0, 0.8, 0.12); s.line('soloVln', 'E5/5 F5/1 E5/3 D5/1 C5/1 B4/1', 0, { vel: 0.5 }); falseta.forEach((f, k) => s.pluck('guitar', f, at(1 + k), { vel: 0.85 })); H.forEach(([c], k) => { s.pluck('guitar', `${c.split(' ')[0]}/6 ${c.split(' ')[1]}/6`, at(1 + k), { vel: 0.6 }); }); for (let c = 1; c < 5; c++) compas(c, 0.55 + 0.06 * c);
    const full = (c0, v) => H.forEach(([c], k) => { const b = at(c0 + k); compas(c0 + k, v); for (const [x, l] of [[0, 1], [3, 0.9], [6, 0.9], [8, 0.85], [10, 0.9]]) { strum(c, b + x, l * 0.75); } for (const x of [1, 2, 4, 5, 7, 9, 11]) strum(c.split(' ').slice(2).join(' '), b + x, 0.35, 0.01); });
    const tune = 'A4/3 E5/6 D#5/1.5 E5/1.5 | D5/3 B4/3 G4/2 A4/2 B4/2 | C5/3 A4/3 F5/6 | E5/3 F5/1.5 E5/1.5 D5/1 C5/1 B4/4';
    full(5, 0.8); s.line('vln1', tune, at(5), { vel: 0.7, gain: 1.1 }); s.line('vln2', tune, at(5), { up: -12, vel: 0.6 }); s.chords(['cb', 'vc', 'vla'], H.map(([c, d]) => [c.split(' ').slice(0, 3).join(' '), d]), at(5), { vel: 0.5 }); s.swell(at(8), 12, 0.8); s.roll('castanet', at(8) + 6, 6, 0.2, 0.8, { rate: 16 });
    full(9, 0.95); s.hit('crash', at(9), 0.9).hit('gran', at(9), 0.9); s.line('tpt', tune, at(9), { vel: 0.8 }); s.line('hn', tune, at(9), { up: -12, vel: 0.8 }); s.line('vln1', tune, at(9), { up: 12, vel: 0.75 }); s.chords(['bas', 'ten', 'alt', 'sop'], H.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]), at(9), { vel: 0.68, vowel: 'ah' }); s.chords(['cb', 'vc', 'vla'], H.map(([c, d]) => [c.split(' ').slice(0, 3).join(' '), d]), at(9), { vel: 0.6, again: true });
    H.forEach(([c], k) => [0, 3, 6, 8, 10].forEach(x => { s.chords(['tba', 'tbn', 'tbn'], [[c.split(' ').slice(0, 3).join(' '), 0.9]], at(9 + k) + x, { art: 'stac', vel: 0.75, len: 0.16 }); s.hit('taiko', at(9 + k) + x, 0.75); }));
    // Alone again for a moment, faster and faster, then the last pass.
    s.pluck('guitar', 'E4/.5 F4/.5 G#4/.5 A4/.5 B4/.5 A4/.5 G#4/.5 F4/.5 E4/.5 F4/.5 E4/.5 D4/.5 C4/.5 D4/.5 C4/.5 B3/.5 A3/.5 B3/.5 A3/.5 G#3/.5 F3/.5 G#3/.5 B3/.5 D4/.5', at(13), { vel: 0.95 }); s.beat('palma', '9..8..8.8.8.', 1, at(13), { vel: 0.8 }); s.roll('timp', at(13) + 6, 6, 0.2, 0.9, { note: 'E2' }); s.swell(at(13), 12, 1);
    const last = [['A2 E3 A3 C4 E4', 12], ['F2 C3 A3 C4 F4', 12], ['E2 B2 G#3 B3 E4', 12]]; last.forEach(([c], k) => { const b = at(14 + k); compas(14 + k, 1); [0, 3, 6, 8, 10].forEach(x => { strum(c, b + x, 0.85); s.hit('taiko', b + x, 0.85); s.chords(['tba', 'tbn', 'tbn'], [[c.split(' ').slice(0, 3).join(' '), 0.9]], b + x, { art: 'stac', vel: 0.85, len: 0.16 }); }); });
    const t2 = 'A4/3 E5/6 D#5/1.5 E5/1.5 | F5/3 A5/3 C6/3 A5/3 | B5/3 A5/1.5 G#5/1.5 F5/1 E5/1 D5/1 B4/3'; s.line(['tpt', 'vln1'], t2, at(14), { vel: 0.9 }); s.line(['hn', 'vln2'], t2, at(14), { up: -12, vel: 0.85 }); s.chords(['bas', 'ten', 'alt', 'sop'], last.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]), at(14), { vel: 0.8, vowel: 'ah' }); s.chords(['cb', 'vc'], last.map(([c, d]) => [c.split(' ').slice(0, 2).join(' '), d]), at(14), { vel: 0.7 }); s.hit('crash', at(14), 1).hit('crash', at(15), 0.8);
    strum('A2 E3 A3 C4 E4 A4', at(17), 1, 0.04); s.chords(['cb', 'tba', 'tbn', 'hn', 'tpt', 'vln1'], [['A1 A2 E3 A3 A4 A5', 1.5]], at(17), { art: 'stac', vel: 1, len: 0.3 }); s.hit('gran', at(17), 1).hit('taiko', at(17), 1).hit('crash', at(17), 0.9); return s;
  },

  // 13. Home: piano, cello and clarinet.
  farLantern() {
    const s = new Piece({ tempo: [[0, 68], [52, 70], [62, 54]], beats: 66, seed: 143, loud: -19, hall: 'chamber', wet: 0.9, tail: 5 });
    const H = [['D3 A3 D4 F#4', 4], ['B2 F#3 D4 F#4', 4], ['G2 D3 B3 D4', 4], ['A2 E3 C#4 E4', 4], ['D3 A3 D4 F#4', 4], ['F#2 C#3 A3 C#4', 4], ['G2 D3 B3 D4', 4], ['A2 E3 A3 D4', 2], ['A2 E3 A3 C#4', 2]];
    const roll = [0, 1, 2, 3, 4, 3, 2, 1]; s.pluckFigure('piano', H, roll, 0.5, 0, { vel: 0.42, accent: [0], keys: true }); s.pluckFigure('piano', H, roll, 0.5, 32, { vel: 0.5, accent: [0], keys: true });
    s.pluck('piano', 'F#5/1.5 E5/.5 D5/2 | F#5/1 D5/3 | B4/1.5 C#5/.5 D5/1 G5/1 | E5/4', 0, { vel: 0.52, keys: true });
    s.line('soloVc', 'D3/1 A3/2 G#3/.5 A3/.5 | C#4/1.5 B3/.5 A3/2 | B3/1 D4/2 C#4/.5 B3/.5 | A3/4', 16, { vel: 0.62, dyn: [[0, 0.8], [8, 1.1], [16, 0.7]] });
    s.line('soloVc', 'F#4/3 E4/1 | D4/2 F#4/1 E4/1 | D4/2 B3/2 | C#4/1.5 D4/.5 E4/2 | A3/1 D4/2 F#4/1 | C#4/3 A3/1 | B3/1 D4/1 G4/2 | F#4/1 D4/1 E4/2', 32, { vel: 0.66, dyn: [[0, 0.8], [16, 1.15], [32, 0.8]] });
    s.line('cl', 'r/2 A4/1 B4/1 | F#4/3 r/1 | r/2 G4/1 B4/1 | A4/3 r/1 | r/2 A4/1 D5/1 | C#5/2 A4/2 | B4/2 D5/2 | D5/2 C#5/2', 32, { vel: 0.48 }); s.chords(['vc', 'vla', 'vln2'], H.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]), 32, { vel: 0.34, atk: 0.4, dyn: [[0, 0.5], [18, 1.1], [32, 0.7]] });
    s.pluck('piano', 'D2/.25 A2/.25 D3/.25 A3/.25 D4/.25 F#4/.25 A4/.5 G#5/1 A5/3', 64, { vel: 0.42, keys: true }); s.line('soloVc', 'D4/5', 64, { vel: 0.45, dyn: [[0, 1], [5, 0.2]] });
    return s;
  },

  // 14. The sea on Tau-3: a long swell in six.
  drownedFleet() {
    const s = new Piece({ bpm: 178, beats: 174, seed: 154, loud: -16 }), B = 6;
    const H = [['F2 C3 Ab3 C4', 6], ['F2 C3 Ab3 C4', 6], ['Db3 Ab3 Db4 F4', 6], ['Db3 Ab3 Db4 F4', 6], ['Bb2 F3 Bb3 Db4', 6], ['Bb2 F3 Bb3 Db4', 6], ['C3 G3 C4 F4', 6], ['C3 G3 C4 E4', 6]], wave = [0, 1, 2, 3, 2, 1], swellDyn = Array.from({ length: 16 }, (_, k) => [k * 6, k % 2 ? 1.15 : 0.7]);
    s.figure('vc', H, wave, 1, 0, { vel: 0.5, dyn: swellDyn.map(([b, v]) => [b, v * (b < 24 ? 0.75 : 1)]) }); s.pluckFigure('harp', H, wave, 1, 0, { vel: 0.45 }); s.line('cb', 'F2/12 Db2/12 Bb1/12 C2/12', 0, { vel: 0.45, dyn: swellDyn }); for (const b of [6, 18, 30, 42]) s.swell(b, 6, 0.4);
    s.line('hn', 'r/12 | C4/5 Db4/1 | F4/6 | r/3 F4/2 Eb4/1 | Db4/6 | C4/3 F4/3 | E4/6', 0, { vel: 0.55, dyn: [[0, 1]] }); s.line('cl', 'Ab3/6 G3/3 Ab3/3 | r/36', 0, { vel: 0.4 });
    const tune = 'C5/5 Db5/1 | C5/2 Ab4/1 F4/3 | Ab4/5 Bb4/1 | Ab4/2 F4/1 Db5/3 | F5/5 Eb5/1 | Db5/3 Bb4/3 | C5/3 F5/3 | E5/3 C5/3';
    s.figure('vc', H, wave, 1, 48, { vel: 0.6, dyn: swellDyn }); s.pluckFigure('harp', H, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], 0.5, 48, { vel: 0.5 }); s.line('cb', 'F2/12 Db2/12 Bb1/12 C2/12', 48, { vel: 0.6 }); s.line(['vln1', 'vln2'], tune, 48, { vel: 0.68, dyn: [[0, 0.8], [28, 1.15], [48, 1]] }); s.line('ob', tune, 48, { vel: 0.5 }); s.chords(['vla', 'hn', 'hn'], H.map(([c, d]) => [c.split(' ').slice(1).join(' '), d]), 48, { vel: 0.42 }); for (const b of [54, 66, 78, 88]) s.swell(b, b === 88 ? 8 : 6, b === 88 ? 0.9 : 0.5); s.timp('F2/12 Db3/12 Bb2/12 C3/6 C3/6', 48, { vel: 0.5 });
    // The wave breaks.
    s.hit('crash', 96, 0.95).hit('gran', 96, 0.95).hit('crash', 120, 0.7); s.figure(['vc', 'vla'], H, wave, 1, 96, { vel: 0.72, dyn: swellDyn }); s.figure('vln2', H, [3, 2, 1, 2, 3, 2, 3, 2, 1, 2, 3, 2], 0.5, 96, { up: 12, vel: 0.5, art: 'stac' }); s.line(['hn', 'tpt'], tune, 96, { vel: 0.82, up: -12 }); s.line('vln1', tune, 96, { up: 12, vel: 0.8 }); s.line('hn', tune, 96, { vel: 0.7 }); s.chords(['tba', 'tbn', 'tbn', 'tbn'], H, 96, { vel: 0.62 }); s.chords(CHOIR, H, 96, { vel: 0.6, vowel: 'oh', up: 0 }); s.line('cb', 'F2/12 Db2/12 Bb1/12 C2/12', 96, { vel: 0.75 }); s.pluckFigure('harp', H, [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3], 0.5, 96, { vel: 0.6 });
    for (let k = 0; k < 8; k++) { s.hit('gran', 96 + k * B, 0.65).hit('taiko', 96 + k * B + 3, 0.4); if (k % 2) s.swell(96 + k * B, 6, 0.6); } s.roll('timp', 138, 6, 0.3, 0.8, { note: 'C3' });
    s.figure('vc', [['F2 C3 Ab3 C4', 24]], wave, 1, 144, { vel: 0.5, dyn: [[0, 1], [24, 0.4]] }); s.pluckFigure('harp', [['F2 C3 Ab3 C4', 24]], wave, 1, 144, { vel: 0.45, dyn: [[0, 1], [24, 0.5]] }); s.line('cb', 'F2/28', 144, { vel: 0.5, dyn: [[0, 1], [28, 0.2]] }); s.line('hn', 'F3/3 C4/6 B3/1.5 C4/13.5', 146, { solo: true, vel: 0.55, dyn: [[0, 1], [24, 0.3]] }); s.pluck('tube', 'F4/12 C4/12', 144, { vel: 0.4 }); s.line('alt', 'Ab4/12 C4/14', 146, { vowel: 'oo', vel: 0.35, dyn: [[0, 1], [26, 0.2]] });
    return s;
  },

  // 15. The song stops: the motif in the major, where the wrong note turns bright.
  theSongStops() {
    const s = new Piece({ tempo: [[0, 76], [15, 76], [16, 88], [76, 88], [80, 66], [90, 58]], beats: 90, seed: 165, loud: -15, hall: 'cathedral', wet: 0.6, tail: 6 });
    const H = [['D3 A3 D4 F#4', 4], ['B2 F#3 D4 F#4', 4], ['G2 D3 B3 D4', 4], ['A2 E3 A3 C#4', 4], ['D3 A3 D4 F#4', 4], ['F#2 C#3 A3 C#4', 4], ['G2 D3 B3 D4', 4], ['A2 E3 A3 C#4', 4]], tune = 'D4/1 A4/2 G#4/.5 A4/.5 | B4/1.5 A4/.5 F#4/2 | G4/1 D5/2 C#5/.5 B4/.5 | A4/1.5 B4/.5 C#5/2 | D4/1 A4/2 G#4/.5 A4/.5 | C#5/1.5 B4/.5 A4/2 | B4/1 D5/1 G5/1 F#5/1 | E5/3 A4/1';
    // One piano, then one flute, finding the tune.
    s.pluck('piano', 'D4/1 A4/2 G#4/.5 A4/2.5 r/2 B4/1.5 A4/.5 F#4/3', 0, { vel: 0.45, keys: true }); s.pluck('piano', 'D3/8 G2/3 A2/2', 0, { vel: 0.4, keys: true }); s.line('fl', 'r/1 F#5/1.5 E5/.5 D5/2', 8, { vel: 0.5 }); s.chords(['vc', 'vla', 'vln2'], [['D3 A3 F#4', 8], ['G3 B3 D4', 5], ['A3 C#4 E4', 3]], 0, { vel: 0.36, atk: 0.6, dyn: [[0, 0.3], [12, 1], [16, 1.6]] }); s.swell(12, 4, 0.7); s.roll('timp', 13, 3, 0.05, 0.6, { note: 'A2' });
    s.line(['hn'], tune, 16, { vel: 0.72, gain: 1.15 }); s.line('vla', tune, 16, { vel: 0.5 }); s.chords(['cb', 'vc', 'vln2', 'vln1'], H, 16, { vel: 0.52, dyn: [[0, 0.8], [32, 1.2]] }); s.pluckFigure('harp', H, [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 2, 1], 0.25, 16, { vel: 0.5 }); s.hit('tri', 16, 0.6).hit('tri', 32, 0.6).hit('crash', 16, 0.4); s.timp('D2/4 B2/4 G2/4 A2/4 D2/4 F#2/4 G2/4 A2/2 A2/2', 16, { vel: 0.45 });
    s.roll('timp', 45, 3, 0.2, 0.95, { note: 'A2' }); s.roll('snare', 46, 2, 0.2, 0.7); s.swell(44, 4, 1);
    // Everyone who is left.
    s.hit('crash', 48, 1).hit('gran', 48, 1).hit('crash', 64, 0.9); s.line(['tpt', 'vln1'], tune, 48, { up: 12, vel: 0.82, gain: 1 }); s.line(['hn', 'vln2'], tune, 48, { vel: 0.82, up: 0 }); s.chords(['tba', 'tbn', 'tbn', 'tbn'], H, 48, { vel: 0.68, again: true }); s.chords(CHOIR, H, 48, { vel: 0.74, vowel: 'ah' }); s.chords('cb', H.map(([c, d]) => [c.split(' ')[0], d]), 48, { up: -12, vel: 0.72 }); s.figure('vla', H, [1, 2, 3, 2], 0.25, 48, { up: 12, art: 'stac', vel: 0.5 }); s.pluckFigure('harp', H, [0, 1, 2, 3, 4, 5, 6, 7], 0.25, 48, { up: 0, vel: 0.55 }); s.pluck('tube', 'D5/4 F#5/4 G5/4 E5/4 D5/4 C#5/4 G5/4 E5/4', 48, { vel: 0.6 }); s.beat('gran', '8...5...', 0.5, 48, { times: 7, vel: 0.7 }); s.timp('D2/2 A2/2 B2/4 G2/2 D2/2 A2/4 D2/2 A2/2 F#2/4 G2/4 A2/4', 48, { vel: 0.65 }); s.pluck('glock', 'D6/1 A6/2 G#6/.5 A6/.5 | B6/1.5 A6/.5 F#6/2', 48, { vel: 0.5 });
    s.roll('snare', 76, 4, 0.2, 0.9); s.roll('timp', 76, 4, 0.3, 1, { note: 'A2' }); s.swell(76, 4, 1);
    // Bb, C, D: the long way home.
    const end = [['Bb2 F3 Bb3 D4', 3], ['C3 G3 C4 E4', 3], ['D3 A3 D4 F#4', 7]]; s.chords(['tbn', 'tbn', 'hn', 'hn'], end, 80, { vel: 0.85, again: true }); s.chords(CHOIR, end, 80, { vel: 0.85, vowel: 'ah' }); s.chords(['vla', 'vln2', 'vln1', 'vln1'], [['D4 F4 Bb4 D5', 3], ['E4 G4 C5 E5', 3], ['F#4 A4 D5 F#5', 7]], 80, { vel: 0.82 }); s.line(['cb', 'tba', 'vc'], 'Bb1/3 C2/3 D2/7', 80, { vel: 0.85 }); s.line('tpt', 'D5/3 E5/3 A4/1 D5/6', 80, { vel: 0.85 }); s.timp('Bb2/3! C3/3! D2/1! D2/3!', 80, { vel: 0.75 }); for (const b of [80, 83, 86]) s.hit('crash', b, 0.9).hit('gran', b, 0.9); s.pluck('tube', 'Bb4/3 C5/3 D5/3 A4/2 D5/3', 80, { vel: 0.7 }); s.hit('tam', 86, 0.45);
    s.size += 44100 * 2; return s;
  },
};
