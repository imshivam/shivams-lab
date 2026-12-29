/* One tune, arranged live between heartbroken and triumphant. Claude wrote the tune, both sets of chords and the rules for who plays when. */
window.Mood = function (cv, cue) {
  const P = cue.PLAYERS, G = cv.getContext('2d'), N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => { const q = /^([A-G])([b#]?)(\d)$/.exec(s); return N[q[1]] + (q[2] === 'b' ? -1 : q[2] === '#' ? 1 : 0) + 12 * (+q[3] + 1); };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const bars = t => t.split('|').map(b => { let at = 0; return b.trim().split(/\s+/).map(x => { const [n, l] = x.split(':'), o = { m: n === '-' ? 0 : midi(n), b: at, l: +l }; at += +l; return o; }).filter(o => o.m); });
  const chord = t => t.split('|').map(x => { const [r, ...k] = x.trim().split(' ').map(midi); return { r, k }; });
  const TUNE = [
    { mel: bars('-:1 A4:1 D5:1 E5:1 | F5:3 E5:.5 D5:.5 | C5:3 A4:1 | G4:2 C5:2 | -:1 A4:1 D5:1 E5:1 | F5:2 G5:1 F5:1 | D5:2 Bb4:2 | E5:2 C#5:2'), ch: chord('D3 A3 D4 F4 | Bb2 Bb3 D4 F4 | F3 A3 C4 F4 | C3 G3 C4 E4 | D3 A3 D4 F4 | Bb2 Bb3 D4 F4 | G2 Bb3 D4 G4 | A2 A3 C#4 E4') },
    { mel: bars('-:1 A4:1 D5:1 E5:1 | F#5:3 E5:.5 D5:.5 | C#5:3 A4:1 | G4:2 B4:2 | -:1 A4:1 D5:1 E5:1 | F#5:2 G5:1 F#5:1 | D5:2 B4:2 | E5:2 C#5:2'), ch: chord('D3 A3 D4 F#4 | B2 B3 D4 F#4 | A2 A3 C#4 E4 | G2 B3 D4 G4 | D3 A3 D4 F#4 | B2 B3 D4 F#4 | G2 B3 D4 G4 | A2 A3 C#4 E4') }];
  const m = { mood: .12, playing: false, running: false }; let ac, st, k = 0, tk = 0, timer, raf, past = [], live = [], shown = .12, pos = 0;
  const tempo = q => 56 + 74 * q;
  // every note in one bar, for a given mood
  const gen = (bar, q) => { const i = ((bar % 8) + 8) % 8, T = TUNE[q < .5 ? 0 : 1], { r, k: c } = T.ch[i], out = [], add = (p, n, b, l, v) => { if (v > .07) out.push({ p, m: n, b: bar * 4 + b, l, v: Math.min(1, v) }); };
    const lone = 1 - ss(.32, .58, q), full = ss(.68, .92, q), run = ss(.46, .70, q), warm = ss(.18, .42, q);
    for (const n of T.mel[i]) { const v = n.b === 0 ? 1.06 : .96; add('piano', n.m, n.b, n.l, .58 * lone * v); add('cello', n.m - 12, n.b, n.l * 1.02, .78 * ss(.08, .26, q) * (1 - .45 * full) * v); add('violins', n.m, n.b, n.l * 1.02, .70 * ss(.40, .60, q) * v); add('violins', n.m + 12, n.b, n.l * 1.02, .85 * full * v); add('horns', n.m - 12, n.b, n.l, .85 * ss(.60, .82, q) * v); }
    [[0, r], [.5, r + 7], [1, c[0]], [1.5, c[1]], [2, c[2] - 12], [2.5, c[1]], [3, c[0]], [3.5, r + 7]].forEach(([b, n]) => add('piano', n, b, 2, (b ? .30 : .42) * lone));
    [c[0], c[1], c[2], c[0] + 12, c[1] + 12, c[0] + 12, c[2], c[1]].forEach((n, j) => { add('harp', n, j / 2, 1.4, .52 * warm); add('strings', n > 72 ? n - 12 : n, j / 2, .5, (j % 4 ? .8 : 1) * .95 * run); });
    c.forEach(n => { add('strings', n, 0, 4.1, .30 * ss(.10, .3, q) * (1 - run)); add('choir', n, 0, 4.1, .74 * full); add('choir', n + 12, 0, 4.1, .4 * full); });
    if (q < .56) add('bass', r, 0, 4, .44 * warm); else [0, 1.5, 2, 3.5].forEach(b => add('bass', r, b, b === 3.5 ? .5 : 1, .5 + .34 * full));
    add('drums', r, 0, 2, .95 * ss(.55, .85, q)); add('drums', r, 2.5, 1, .6 * full); if (i === 7 && q > .78) for (let j = 0; j < 8; j++) add('drums', r, 2 + j * .25, .3, .3 + j * .07);
    if (full > .3) { add('piano', r - 12 < 43 ? r : r - 12, 0, 4, .6 * full); add('piano', r + 12, 0, 4, .45 * full); }
    return out; };
  const at = (list, step) => list.filter(n => Math.floor(n.b * 2 + 1e-6) === step);
  const pump = () => { while (tk < ac.currentTime + .22) { const beat = 60 / tempo(m.mood); for (const n of at(gen(Math.floor(k / 8), m.mood), k)) { const s = cue.engine().play(ac, st, { p: n.p, m: n.m, d: n.l * beat, v: n.v }, tk + (n.b * 2 - k) * beat / 2); if (s) live.push(s); past.push(n); } if (live.length > 300) live.splice(0, 100); if (past.length > 500) past.splice(0, 200); tk += beat / 2; k++; } };
  m.play = async () => { m.playing = true; await cue.load(); if (!m.playing) return; ({ ac, stems: st } = cue.engine()); await ac.resume(); tk = ac.currentTime + .1; pump(); timer = setInterval(pump, 60); };
  m.pause = () => { m.playing = false; clearInterval(timer); live.forEach(s => { try { s.stop(); } catch (e) {} }); live = []; if (ac) { const p = Math.floor(pos * 2); past = past.filter(n => n.b * 2 < p); k = Math.max(0, p); } };
  m.now = () => m.playing && ac && tk ? Math.max(0, (k - (tk - ac.currentTime) / (30 / tempo(m.mood))) / 2) : k / 2;
  m.gen = gen; m.tempo = tempo;
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
  m.draw = () => { const r = cv.getBoundingClientRect(), D = Math.min(devicePixelRatio || 1, 2), W = r.width, H = r.height; if (cv.width !== (W * D | 0) || cv.height !== (H * D | 0)) { cv.width = W * D | 0; cv.height = H * D | 0; } G.setTransform(D, 0, 0, D, 0, 0); shown += (m.mood - shown) * .08; const q = shown; pos = m.now();
    let g = G.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix([9, 13, 27], [58, 30, 68], q)); g.addColorStop(.62, mix([19, 30, 50], [214, 88, 52], q)); g.addColorStop(1, mix([8, 11, 20], [70, 22, 26], q)); G.fillStyle = g; G.fillRect(0, 0, W, H);
    const sx = W * .72, sy = H * (.98 - .62 * q), R = Math.min(W, H) * (.09 + .07 * q); for (const [f, a] of [[7, .30], [3, .34]]) { g = G.createRadialGradient(sx, sy, 0, sx, sy, R * f); g.addColorStop(0, `rgba(255,206,120,${a * (.1 + .9 * q)})`); g.addColorStop(1, 'rgba(255,160,80,0)'); G.fillStyle = g; G.fillRect(0, 0, W, H); } G.fillStyle = `rgba(255,232,186,${.08 + .8 * q})`; G.beginPath(); G.arc(sx, sy, R, 0, 7); G.fill();
    // rain when it's sad
    G.strokeStyle = `rgba(190,215,255,${.26 * (1 - ss(.1, .45, q))})`; G.lineWidth = 1; G.beginPath(); const t = performance.now() / 1000; for (let i = 0; i < 90; i++) { const x = (i * 97.3 % 1) * W + (i * 53 % W), y = ((i * 131 + t * (380 + i % 7 * 40)) % (H + 60)) - 30; G.moveTo(x, y); G.lineTo(x - 3, y + 18); } G.stroke();
    const px = W / (W < 700 ? 10 : 18), x0 = W * .32, top = H * .13, bot = H * .90, Y = n => bot - (n - 36) / 54 * (bot - top), h = (bot - top) / 54 * 1.05, first = Math.floor(pos / 4), step = m.playing ? k : Math.floor(pos * 2); const next = []; for (let b = first; b < first + (W - x0) / px / 4 + 1; b++) for (const n of gen(b, m.mood)) if (n.b * 2 >= step) next.push(n);
    for (const n of past.concat(next)) { const x = x0 + (n.b - pos) * px, w = Math.max(5, n.l * px - 3); if (x + w < -20 || x > W + 20) continue; const on = m.playing && pos >= n.b && pos < n.b + n.l, col = P[n.p][2], y = Y(n.m), hh = h * (.6 + n.v * .7); if (on) { const a = Math.exp(-(pos - n.b) * 1.4), z = h * (3 + 6 * n.v) * (.5 + a); g = G.createRadialGradient(x0, y, 0, x0, y, z); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); G.fillStyle = g; G.fillRect(x0 - z, y - z, z * 2, z * 2); } G.globalAlpha = on ? 1 : pos > n.b ? .3 : .4 + n.v * .45; G.fillStyle = col; G.beginPath(); G.roundRect(x, y - hh / 2, w, hh, hh / 2); G.fill(); G.globalAlpha = 1; }
    G.fillStyle = 'rgba(255,255,255,.6)'; G.fillRect(x0, top - 14, 1.5, bot - top + 28); };
  m.measure = async q => { await cue.load(); const e = cue.engine(), b = 60 / tempo(q), len = 32 * b, o = new OfflineAudioContext(2, (len + 1) * 44100 | 0, 44100), w = e.wire(o); for (let i = 0; i < 8; i++) for (const n of gen(i, q)) e.play(o, w.st, { p: n.p, m: n.m, d: n.l * b, v: n.v }, n.b * b); const d = (await o.startRendering()).getChannelData(0); let pk = 0, s = 0; for (const x of d) { pk = Math.max(pk, Math.abs(x)); s += x * x; } return { mood: q, peak: +pk.toFixed(2), rms: +Math.sqrt(s / d.length).toFixed(3) }; };
  const loop = () => { if (!m.running) return; m.draw(); raf = requestAnimationFrame(loop); }; m.start = () => { if (!m.running) { m.running = true; loop(); } }; m.stop = () => { m.running = false; cancelAnimationFrame(raf); if (m.playing) m.pause(); };
  return m;
};
