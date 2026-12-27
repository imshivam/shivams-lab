// Plays { bpm, root, mood, beats, tracks:[{name, sound, oct, notes:[[beat, step, length, loudness]]}] }.
// Notes are steps of a scale, so key and mood can change without rewriting the tune.
{
const SCALES = { bright: [0, 2, 4, 5, 7, 9, 11], wistful: [0, 2, 3, 5, 7, 9, 10], dark: [0, 2, 3, 5, 7, 8, 10] };
const DRUMS = ["kick", "snare", "hat", "wave"];
const COLS = ["#8ec5ff", "#ffd23f", "#ff8a66", "#7fe0c3", "#ffb3c7", "#c9b6ff", "#b9e769", "#ffffff"];
let ac, noise;

function pitch(m, tr, step, key, mood) {
  const s = SCALES[mood] || SCALES.bright;
  return m.root + key + 12 * ((tr.oct || 0) + Math.floor(step / 7)) + s[((step % 7) + 7) % 7];
}
function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ac.resume();
  return ac;
}
function osc(type, f, at, end, out) {
  const o = ac.createOscillator();
  o.type = type; o.frequency.value = f; o.connect(out); o.start(at); o.stop(end);
  return o;
}
function hiss(kind, f, at, end, out) {
  const n = ac.createBufferSource(), q = ac.createBiquadFilter();
  n.buffer = noise; n.loop = true; q.type = kind; q.frequency.value = f;
  n.connect(q); q.connect(out); n.start(at); n.stop(end);
  return q;
}
function voice(sound, f, at, len, vol, bus) {
  const g = ac.createGain(), G = g.gain;
  g.connect(bus);
  const env = (peak, attack, rel) => {
    G.setValueAtTime(0.0001, at); G.linearRampToValueAtTime(peak * vol, at + attack);
    G.setTargetAtTime(0.0001, at + Math.max(attack, len), rel);
    return at + Math.max(attack, len) + rel * 6;
  };
  const drop = (peak, secs) => {
    G.setValueAtTime(peak * vol, at); G.exponentialRampToValueAtTime(0.0001, at + secs);
    return at + secs;
  };
  if (sound === "pad") {
    const e = env(.09, .35, .3), q = ac.createBiquadFilter(); q.frequency.value = 900; q.connect(g);
    osc("sawtooth", f, at, e, q).detune.value = -7; osc("sawtooth", f, at, e, q).detune.value = 7;
  } else if (sound === "bass") { const e = env(.34, .01, .06); osc("triangle", f, at, e, g); }
  else if (sound === "pluck") { const e = drop(.22, .5); osc("triangle", f, at, e, g); }
  else if (sound === "bell") { const e = drop(.2, 2.2); osc("sine", f, at, e, g); const h = ac.createGain(); h.gain.value = .25; h.connect(g); osc("sine", f * 2.76, at, e, h); }
  else if (sound === "kick") { const e = drop(.7, .35), o = osc("sine", 120, at, e, g); o.frequency.exponentialRampToValueAtTime(42, at + .12); }
  else if (sound === "snare") { hiss("bandpass", 1600, at, drop(.4, .16), g); }
  else if (sound === "hat") { hiss("highpass", 7000, at, drop(.16, .06), g); }
  else if (sound === "wave") {
    G.setValueAtTime(.0001, at); G.linearRampToValueAtTime(.16 * vol, at + len * .45); G.linearRampToValueAtTime(.0001, at + len);
    hiss("lowpass", 520, at, at + len, g);
  } else { const e = env(.1, .015, .08), q = ac.createBiquadFilter(); q.frequency.value = 1900; q.connect(g); osc("square", f, at, e, q); }
}

window.Music = {
  SCALES,
  mount(el, m, set) {
    const cv = el.appendChild(document.createElement("canvas")), c = cv.getContext("2d");
    const play = el.appendChild(document.createElement("button"));
    play.type = "button"; play.className = "play"; play.textContent = "Play";
    let on = false, timer, raf, bus, beat = 0, last = 0, from = 0;
    const events = m.tracks.flatMap((tr, i) => tr.notes.map(n => ({ i, tr, n }))).sort((a, b) => a.n[0] - b.n[0]);
    const spb = () => 60 / set.tempo;
    // "last" is the beat scheduled up to; "from" is the clock time of beat zero.
    const now = () => on ? Math.max(0, (ac.currentTime - from) / spb()) : beat;
    function tick() {
      const to = (ac.currentTime + .15 - from) / spb();
      for (let loop = Math.floor(last / m.beats); loop <= Math.floor(to / m.beats); loop++)
        for (const e of events) {
          const b = loop * m.beats + e.n[0];
          if (b >= last && b < to && !set.mute.has(e.i))
            voice(e.tr.sound, 440 * 2 ** ((pitch(m, e.tr, e.n[1], set.key, set.mood) - 69) / 12), Math.max(ac.currentTime, from + b * spb()), e.n[2] * spb(), e.n[3], bus);
        }
      last = Math.max(last, to);
    }
    function stop() { if (!on) return; beat = now() % m.beats; on = false; clearInterval(timer); bus.gain.setTargetAtTime(0, ac.currentTime, .04); play.textContent = "Play"; }
    play.onclick = () => {
      if (on) return stop();
      audio(); bus = ac.createGain(); bus.gain.value = .8;
      const lim = ac.createDynamicsCompressor(); bus.connect(lim); lim.connect(ac.destination);
      from = ac.currentTime + .08 - beat * spb(); last = beat; on = true; play.textContent = "Stop"; timer = setInterval(tick, 30);
    };
    function draw() {
      const w = cv.clientWidth, h = cv.clientHeight, r = devicePixelRatio || 1;
      if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = "#101a2b"; c.fillRect(0, 0, w, h);
      const tuned = events.filter(e => !DRUMS.includes(e.tr.sound)).map(e => pitch(m, e.tr, e.n[1], 0, set.mood));
      const lo = Math.min(...tuned, 60) - 2, hi = Math.max(...tuned, 60) + 2;
      const drums = m.tracks.map((x, i) => i).filter(i => DRUMS.includes(m.tracks[i].sound));
      const base = h - 90 - drums.length * 24, top = 24, row = (base - top) / (hi - lo), x = b => 20 + b / m.beats * (w - 40);
      for (let b = 0; b <= m.beats; b++) { c.fillStyle = b % 4 ? "#ffffff0d" : "#ffffff2b"; c.fillRect(x(b), top, 1, h - 90 - top); }
      const at = now() % m.beats;
      for (const e of events) {
        const drum = drums.indexOf(e.i), [b, s, len] = e.n, live = on && at >= b && at < b + len;
        const y = drum >= 0 ? base + 8 + drum * 24 : base - (pitch(m, e.tr, s, 0, set.mood) - lo) * row;
        const H = drum >= 0 ? 14 : Math.max(7, Math.min(18, row * .9));
        c.globalAlpha = set.mute.has(e.i) ? .15 : live ? 1 : .72; c.fillStyle = live ? "#fff" : COLS[e.i % COLS.length];
        c.beginPath(); c.roundRect(x(b), y - (drum >= 0 ? 0 : H), Math.max(6, x(b + len) - x(b) - 3), H, H / 2); c.fill();
      }
      c.globalAlpha = 1; c.fillStyle = "#fff"; c.fillRect(x(at), top, 2, h - 90 - top);
      raf = requestAnimationFrame(draw);
    }
    draw();
    return {
      // Keep the playhead where it is when the tempo changes.
      tempo(v) { const b = on ? now() : 0; set.tempo = v; if (on) { from = ac.currentTime - b * spb(); last = Math.max(b, last); if (last - b > 1) last = b; } },
      end() { stop(); cancelAnimationFrame(raf); },
    };
  },
  COLS,
};
}
