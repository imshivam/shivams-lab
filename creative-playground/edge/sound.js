/* The sound of the live storm, made from filtered noise. No recordings. */
window.StormSound = function () {
  let c, out, wind, seaG, on = false;
  const noise = secs => { const b = c.createBuffer(2, c.sampleRate * secs, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 6; } } return b; };
  const loop = (buf, type, f, q, g) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), ga = c.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; ga.gain.value = g; s.connect(fl).connect(ga).connect(out); s.start(0, Math.random() * 5); return { fl, ga }; };
  const lfo = (p, rate, depth) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(p); o.start(); };
  const api = {
    get on() { return on; },
    async toggle(v, force) { on = v; if (on && !c) { c = new (window.AudioContext || window.webkitAudioContext)(); out = c.createGain(); out.gain.value = 0; const lim = c.createDynamicsCompressor(); out.connect(lim).connect(c.destination);
        const b = noise(9); seaG = loop(b, 'lowpass', 420, .4, .8); lfo(seaG.ga.gain, .13, .3); lfo(seaG.fl.frequency, .09, 160); wind = loop(noise(7), 'bandpass', 520, 3.2, .7); lfo(wind.fl.frequency, .07, 190); lfo(wind.ga.gain, .21, .25); api.rain = loop(noise(5), 'highpass', 2600, .3, .9); api.force(force); }
      if (c) { await c.resume(); out.gain.setTargetAtTime(on ? .55 : 0, c.currentTime, .25); } },
    force(f) { if (!c) return; const t = c.currentTime; seaG.ga.gain.setTargetAtTime(.25 + f * .75, t, .6); wind.ga.gain.setTargetAtTime(.08 + f * .85, t, .6); api.rain.ga.gain.setTargetAtTime(f * 1.1, t, .6); },
    thunder(delay) { if (!c || !on) return; const t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise(5); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(70, t + 3.2);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(3.4, t + .04); g.gain.exponentialRampToValueAtTime(.9, t + .5); g.gain.linearRampToValueAtTime(1.5, t + .9); g.gain.exponentialRampToValueAtTime(.01, t + 4.6); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 4.8); }
  };
  return api;
};
