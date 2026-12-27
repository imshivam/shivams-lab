/* "The Long Way Home", a film cue written by Claude: every note, who plays it and how loudly. */
(function (root) {
  const BPM = 76, BAR = 240 / BPM, B = 60 / BPM, N = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const midi = n => { const m = /^([A-G])([b#]?)(\d)$/.exec(n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + 12 * (+m[3] + 1); };
  const name = m => N[m % 12] + (Math.floor(m / 12) - 1);
  const PLAYERS = { piano: ['Piano', 'acoustic_grand_piano', '#f4e9d8', 1.75, -.12], cello: ['Cello', 'cello', '#ff8a5b', 1.15, .25], harp: ['Harp', 'orchestral_harp', '#ffd66e', .55, -.4], strings: ['Strings', 'string_ensemble_1', '#6fb7ff', .62, -.2], violins: ['Violins', 'violin', '#9fe0ff', .42, -.35], horns: ['Horns', 'french_horn', '#ffb02e', .60, .15], choir: ['Choir', 'choir_aahs', '#c9a2ff', .55, 0], bass: ['Basses', 'contrabass', '#4f7dd8', .95, .35], drums: ['Timpani', 'timpani', '#ff5c6c', 1.2, .05] };
  const notes = [], add = (p, n, bar, beat, len, vel) => notes.push({ p, m: typeof n === 'number' ? n : midi(n), t: bar * BAR + beat * B, d: len * B, v: vel });
  // root, then the chord's notes in a comfortable middle position
  const CH = { Dm: ['D2', 'A3 D4 F4'], Bb: ['Bb1', 'Bb3 D4 F4'], F: ['F2', 'A3 C4 F4'], C: ['C2', 'G3 C4 E4'], Gm: ['G1', 'Bb3 D4 G4'], A: ['A1', 'A3 C#4 E4'], D: ['D2', 'A3 D4 F#4'] };
  const BARS = 'Dm Bb F C Dm Bb Gm A  Dm Bb F C Gm Dm Bb A  Dm C F Bb Gm Dm Bb A  Dm Bb F C Dm Bb Gm A  D D'.split(/\s+/);
  const tune = (p, bar, text, shift, vel) => { let t = 0; for (const x of text.split(/\s+/)) { if (x === '|') continue; const [n, l] = x.split(':'); const d = +l; if (n !== '-') add(p, midi(n) + shift, bar + Math.floor(t / 4), t % 4, d * 1.02, vel * (t % 4 === 0 ? 1.06 : .96)); t += d; } };
  const THEME = '-:1 A4:1 D5:1 E5:1 | F5:3 E5:.5 D5:.5 | C5:3 A4:1 | G4:2 C5:2 | -:1 A4:1 D5:1 E5:1 | F5:2 G5:1 F5:1 | D5:2 Bb4:2 | E5:2 C#5:2';
  // one: piano alone
  tune('piano', 0, THEME, 0, .62);
  for (let b = 0; b < 8; b++) { const [r, c] = CH[BARS[b]], k = c.split(' ').map(midi), lo = midi(r) + 12; [[0, lo], [.5, lo + 7], [1, k[0]], [1.5, k[1]], [2, k[2] - 12], [2.5, k[1]], [3, k[0]], [3.5, lo + 7]].forEach(([t, m]) => add('piano', m, b, t, 2.2, .34 + (t === 0) * .1)); }
  // two: the cello takes the tune, harp underneath
  tune('cello', 8, '-:1 A3:1 D4:1 E4:1 | F4:3 E4:.5 D4:.5 | C4:3 A3:1 | G3:2 C4:2 | Bb3:2 D4:1 G4:1 | F4:3 E4:1 | D4:2 F4:2 | E4:3 C#4:1', 0, .82);
  for (let b = 8; b < 16; b++) { const [r, c] = CH[BARS[b]], k = c.split(' ').map(midi); [k[0], k[1], k[2], k[0] + 12, k[1] + 12, k[0] + 12, k[2], k[1]].forEach((m, i) => add('harp', m, b, i / 2, 1.6, .5 + (i === 0) * .15)); add('bass', midi(r) + 12, b, 0, 4, .42 + (b - 8) * .02); k.forEach(m => add('strings', m, b, 0, 4.1, .22 + (b - 8) * .025)); }
  // three: the strings start running
  const HORN = 'A3 C4 C4 D4 D4 F4 F4 E4'.split(' ');
  for (let b = 16; b < 24; b++) { const [r, c] = CH[BARS[b]], k = c.split(' ').map(midi), g = (b - 16) / 7; [k[1], k[2], k[0] + 12, k[2], k[1], k[2], k[0] + 12, k[2]].forEach((m, i) => add('strings', m, b, i / 2, .55, .78 + g * .3 + (i % 4 === 0) * .16)); [0, 1.5, 2, 3.5].forEach(t => add('bass', midi(r) + 12, b, t, t === 3.5 ? .5 : 1, .55 + g * .25)); add('horns', HORN[b - 16], b, 0, 4, .4 + g * .4); if (b >= 20) add('horns', midi(HORN[b - 16]) + (BARS[b] === 'Gm' ? 5 : BARS[b] === 'Dm' ? 4 : BARS[b] === 'Bb' ? 5 : 5), b, 0, 4, .4 + g * .3); add('drums', midi(r) + 12, b, 0, 2, .3 + g * .4); }
  tune('violins', 20, 'D5:4 | D5:2 A5:2 | F5:2 D5:2 | E5:2 A5:2', 0, .6);
  for (let i = 0; i < 8; i++) add('drums', 'A2', 23, 2 + i * .25, .3, .3 + i * .07);
  // four: everyone
  tune('violins', 24, THEME, 12, .85); tune('strings', 24, THEME, 0, .95); tune('cello', 24, THEME, -12, .7);
  for (let b = 24; b < 32; b++) { const [r, c] = CH[BARS[b]], k = c.split(' ').map(midi); k.forEach(m => { add('choir', m, b, 0, 4.1, .72); add('choir', m + 12, b, 0, 4.1, .4); }); add('horns', k[0], b, 0, 2, .85); add('horns', k[2], b, 2, 2, .8); [0, 1.5, 2, 3.5].forEach(t => add('bass', midi(r) + 12, b, t, 1, .82)); add('drums', midi(r) + 12, b, 0, 2, .95); add('drums', midi(r) + 12, b, 2.5, 1, .55); [k[0], k[1], k[2], k[0] + 12, k[1] + 12, k[0] + 12, k[2], k[1]].forEach((m, i) => add('harp', m + 12, b, i / 2, 1.2, .6)); add('piano', midi(r) + 12, b, 0, 4, .6); add('piano', midi(r) + 24, b, 0, 4, .45); }
  // five: home, in the major
  tune('piano', 32, '-:1 A4:1 D5:1 E5:1 | F#5:4', 0, .5); add('piano', 'D3', 32, 0, 4, .42); add('piano', 'A3', 32, 0, 4, .36); add('piano', 'D3', 33, 0, 5, .4); add('piano', 'A3', 33, .5, 5, .34); add('piano', 'D4', 33, 1, 5, .32); ['D3', 'A3', 'F#4'].forEach(n => add('strings', n, 32, 0, 8, .26)); add('bass', 'D3', 32, 0, 7, .4);
  // lift the pedal at each change of chord
  for (const n of notes) { const end = (Math.floor(n.t / BAR + 1e-6) + 1) * BAR; if (n.t < 32 * BAR) n.d = Math.min(n.d, end - n.t); }
  notes.sort((a, b) => a.t - b.t);
  root.SCORE = { notes, PLAYERS, name, length: 34 * BAR + 3, BAR, parts: [['Alone', 0], ['Company', 8], ['Running', 16], ['Everyone', 24], ['Home', 32]].map(([n, b]) => [n, b * BAR]) };
})(typeof window === 'undefined' ? globalThis : window);
