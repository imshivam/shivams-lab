(() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const E = window.EFFECTS, P = window.PALETTES;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- sample page ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const out = 'target="_blank" rel="noopener"';
  const rich = s => esc(s).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, `<a href="$2" ${out}>$1</a>`);
  const where = (s, e) => esc(s).replace(esc(e.place), m => `<a class="place" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(e.map)}" ${out}>${m}</a>`);
  const pic = e => `<div class="pic"><img src="img/${e.id}.webp" alt="" loading="lazy"${e.pos ? ` style="object-position:${e.pos}"` : ''}></div>`;
  const tags = e => `<p class="tags">${e.tags.map(esc).join(' · ')}</p>`;
  const part = (d, o) => new Date(d.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
  const days = new Map();
  SAMPLE.rest.forEach(e => { const d = e.start.slice(0, 10); days.set(d, [...(days.get(d) || []), e]); });
  $('main').innerHTML = SAMPLE.big.map(e => `<article class="new">${pic(e)}<div><h2>${esc(e.title)}</h2>${tags(e)}<p class="lede">${esc(e.lede)}</p><ul class="facts"><li>${where(e.when, e)}</li>${e.facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${rich(v)}</li>`).join('')}</ul><a class="btn" href="${esc(e.url)}" ${out}>Book tickets</a></div></article>`).join('')
    + '<h2 class="sec">Found earlier, still to come</h2>'
    + [...days].map(([d, l]) => `<section class="day"><h3><time>${part(d, { day: 'numeric', month: 'long' })}<span>${part(d, { weekday: 'long' })}</span></time></h3><div>${l.map(e => `<article class="card">${pic(e)}<div><h4>${esc(e.title)}</h4>${tags(e)}<p>${where(e.when.split('. ')[0].replace(/\.$/, '').replace(/^\w{3} \d+ \w{3}, /, ''), e)}</p></div></article>`).join('')}</div></section>`).join('');

  /* ---------- settings: kept in the address, so a link brings back the exact look ---------- */
  const KEYS = ['a', 'b', 'energy', 'strength'];
  const KINDS = ['push', 'pull', 'swirl', 'own'];
  const ROLLS = ['drift', 'stretch', 'rush', 'mix'];
  const base = e => ({ a: e.a[1], b: e.b[1], energy: e.energy, strength: e.strength, kind: e.kind, sens: .5, roll: 'mix', pace: .5 });
  const own = Object.fromEntries(E.map(e => [e.id, base(e)]));   // every effect remembers its own sliders
  const st = { fx: E[0], pal: P[0], dark: matchMedia('(prefers-color-scheme: dark)').matches, cursor: true, scroll: true };
  // the address after the sliders: cursor style and sensitivity, then scroll style and sensitivity; 'off' stands alone.
  // Links made before 1.1 have neither, links made before 1.2 have no scroll part: those get the usual mix
  const ends = h => {
    const r = h.slice(7), take = l => { const k = r.shift(); if (k === 'off') return { off: true }; const v = parseInt(r.shift(), 10); return l.includes(k) ? { k, v: v >= 0 && v <= 100 ? v : 50 } : null; };
    return { cur: take(KINDS), scr: take(ROLLS) || { k: 'mix', v: 50 } };
  };
  const read = () => {
    const h = location.hash.slice(1).split('.');
    const f = E.find(e => e.id === h[0]); if (!f) return;
    st.fx = f; st.pal = P.find(p => p.id === h[1]) || st.pal; st.dark = h[2] === 'dark';
    KEYS.forEach((k, i) => { const v = parseInt(h[3 + i], 10); if (v >= 0 && v <= 100) own[f.id][k] = v / 100; });
    const { cur, scr } = ends(h);
    if (cur) { st.cursor = !cur.off; if (cur.k) { own[f.id].kind = cur.k; own[f.id].sens = cur.v / 100; } }
    st.scroll = !scr.off; if (scr.k) { own[f.id].roll = scr.k; own[f.id].pace = scr.v / 100; }
  };
  const link = () => {
    const s = own[st.fx.id], n = x => Math.round(x * 100);
    return [st.fx.id, st.pal.id, st.dark ? 'dark' : 'light', ...KEYS.map(k => n(s[k])), ...(st.cursor ? [s.kind, n(s.sens)] : ['off']), ...(st.scroll ? [s.roll, n(s.pace)] : ['off'])].join('.');
  };
  const save = () => { history.replaceState(null, '', '#' + link()); drawSaved(); };
  read();

  /* ---------- drawing ---------- */
  const canvas = $('bg'), gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  const note = t => { $('note').textContent = t; };
  let progs = {}, scale = 1, W = 0, H = 0, dpr = 1;
  const NAMES = ['uRes', 'uDpr', 'uT', 'uS', 'uV', 'uP', 'uA', 'uB', 'uK', 'uDark', 'uFlat', 'uCalm', 'uKind', 'uSens', 'uRaw', 'uX', 'uY', 'uM', 'uW', 'uC', 'uTap'];
  const prog = e => {
    if (progs[e.id]) return progs[e.id];
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(e.id, gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 v = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(v*2.-1.,0,1); }'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + e.code + TAIL));
    gl.linkProgram(p);
    return progs[e.id] = { p, u: Object.fromEntries(NAMES.map(n => [n, gl.getUniformLocation(p, n)])) };
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const colours = () => new Float32Array([st.dark ? '#101010' : '#ffffff', ...st.pal.c].flatMap(rgb));

  // what the visitor is doing, smoothed
  const now = () => performance.now() / 1000;
  const me = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, on: 0, want: 0, v: 0, last: scrollY, t: 20, wind: 0 };
  let taps = [];
  const unit = () => .9 * Math.sqrt(W * H);

  const paint = (e, o) => {
    const { p, u } = prog(e), s = o.set;
    gl.useProgram(p);
    gl.viewport(0, 0, o.w, o.h);
    gl.uniform2f(u.uRes, o.w, o.h); gl.uniform1f(u.uDpr, o.dpr); gl.uniform1f(u.uT, o.t);
    gl.uniform1f(u.uS, o.s); gl.uniform1f(u.uV, o.v); gl.uniform1f(u.uP, o.on);
    gl.uniform1f(u.uA, s.a); gl.uniform1f(u.uB, s.b); gl.uniform1f(u.uK, o.k);
    gl.uniform1f(u.uDark, st.dark ? 1 : 0); gl.uniform1f(u.uFlat, o.flat); gl.uniform1f(u.uCalm, e.calm);
    gl.uniform1f(u.uKind, KINDS.indexOf(s.kind)); gl.uniform1f(u.uSens, s.sens); gl.uniform1f(u.uRaw, e.raw);
    gl.uniform1f(u.uX, o.x || 0); gl.uniform1f(u.uY, o.y || 0);
    gl.uniform2f(u.uM, o.mx, o.my); gl.uniform2f(u.uW, o.wx, o.wy);
    gl.uniform3fv(u.uC, colours()); gl.uniform3fv(u.uTap, o.taps);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const NOTAPS = new Float32Array(12).fill(9);

  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, st.fx.res) * scale;
    const w = Math.max(1, Math.round(W * dpr)), h = Math.max(1, Math.round(H * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  };
  const draw = () => {
    size();
    const s = own[st.fx.id], U = unit(), n = now(), tp = new Float32Array(12).fill(9);
    taps.slice(-4).forEach((q, i) => tp.set([q.x / U, q.y / U, n - q.t], i * 3));
    const g = st.scroll ? s.pace * 2 : 0, is = (...l) => l.includes(s.roll) ? g : 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    paint(st.fx, { w: canvas.width, h: canvas.height, dpr, t: me.t, s: scrollY / H * is('drift', 'mix'), v: me.v * is('mix'), x: me.v * is('stretch') * 1.3, y: scrollY / H, on: st.cursor ? me.on : 0, mx: me.x / U, my: me.y / U,
      wx: me.vx / U, wy: me.vy / U, k: s.strength * 1.25, flat: 0, taps: st.cursor ? tp : NOTAPS, set: s });
  };

  // small still picture of each effect for its button
  let fbo, tex; const TW = 156, TH = 104;
  const thumb = e => {
    if (!fbo) {
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const d = .52, U = .9 * Math.sqrt(TW * TH) / d;
    paint(e, { w: TW, h: TH, dpr: d, t: 23, s: 0, v: 0, on: 1, mx: TW / d / U * .6, my: TH / d / U * .5, wx: 0, wy: 0, k: 1, flat: 1, taps: NOTAPS, set: { a: e.a[1] * .5, b: e.b[1], kind: e.kind, sens: .5 } });
    const px = new Uint8Array(TW * TH * 4); gl.readPixels(0, 0, TW, TH, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const im = new ImageData(TW, TH);
    for (let y = 0; y < TH; y++) im.data.set(px.subarray((TH - 1 - y) * TW * 4, (TH - y) * TW * 4), y * TW * 4);
    $('tiles').querySelector(`[data-id=${e.id}] canvas`).getContext('2d').putImageData(im, 0, 0);
  };
  let job = 0;
  const thumbs = () => { const j = ++job; let i = 0; const next = () => { if (j !== job || i >= E.length || gl.isContextLost()) return; thumb(E[i++]); setTimeout(next, 16); }; next(); };

  /* ---------- movement ---------- */
  let calm = matchMedia('(prefers-reduced-motion: reduce)').matches, prev = 0, slow = 0;
  const step = ms => {
    requestAnimationFrame(step);
    const dt = clamp((ms - prev) / 1000 || .016, .001, .05); const raw = ms - prev; prev = ms;
    const s = own[st.fx.id], f = 1 - Math.exp(-dt * 7);
    if (calm) { me.last = scrollY; me.v = 0; me.on = 0; draw(); return; }
    const sv = clamp((scrollY - me.last) / H / dt, -6, 6); me.last = scrollY;
    me.v += (sv * .5 - me.v) * (1 - Math.exp(-dt * (Math.abs(sv * .5) > Math.abs(me.v) ? 12 : 2.6)));
    const ox = me.x, oy = me.y;
    me.x += (me.tx - me.x) * f; me.y += (me.ty - me.y) * f;
    me.vx += ((me.x - ox) / dt * .25 - me.vx) * f; me.vy += ((me.y - oy) / dt * .25 - me.vy) * f;
    me.on += (me.want - me.on) * (1 - Math.exp(-dt * (me.want ? 6 : 2)));
    me.wind *= Math.exp(-dt * 1.8);
    const rush = !st.scroll ? 0 : s.roll === 'rush' ? 4.5 : s.roll === 'mix' ? 1.6 : 0;
    me.t += dt * (s.energy * 2 + Math.abs(me.v) * rush * s.pace * 2) + me.wind * dt;
    // if the device can't keep up, draw fewer pixels rather than stutter
    if (raw > 40 && raw < 200) slow++; else slow = Math.max(0, slow - .5);
    if (slow > 30 && scale > .5) { scale *= .8; slow = 0; }
    draw();
  };

  const to = (x, y) => { if (!me.want && me.on < .05) { me.x = x; me.y = y; } me.tx = x; me.ty = y; me.want = 1; };
  const inPanel = t => t.closest && t.closest('#panel,#show');
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (inPanel(e.target)) me.want = 0; else to(e.clientX, e.clientY); } }, { passive: true });
  root.addEventListener('pointerleave', () => { me.want = 0; });
  // touch events keep coming while the page scrolls; pointer events don't
  const touch = e => { if (!inPanel(e.target)) to(e.touches[0].clientX, e.touches[0].clientY); };
  addEventListener('touchstart', touch, { passive: true });
  addEventListener('touchmove', touch, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { me.want = 0; }, { passive: true }));
  addEventListener('click', e => { if (!inPanel(e.target) && !e.target.closest('a')) taps = [...taps.slice(-3), { x: e.clientX, y: e.clientY, t: now() }]; });
  addEventListener('keydown', e => {
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !inPanel(e.target)) { const d = e.key === 'ArrowRight' ? 1 : -1; me.wind = clamp(me.wind + d * 2.5, -9, 9); to(clamp(me.tx + d * W * .08, 0, W), me.ty || H / 2); }
  });

  /* ---------- controls ---------- */
  $('tiles').innerHTML = E.map(e => `<button type="button" class="tile" data-id="${e.id}"><canvas width="${TW}" height="${TH}" aria-hidden="true"></canvas>${e.name}</button>`).join('');
  $('swatches').innerHTML = P.map(p => `<button type="button" class="sw" data-id="${p.id}" aria-label="${p.name}" title="${p.name}"><i style="background:conic-gradient(from 45deg,${p.c.map((c, i) => `${c} ${i * 25}% ${i * 25 + 25}%`).join(',')})"></i></button>`).join('');
  const hand = matchMedia('(hover: none)').matches ? 'finger' : 'cursor';
  if (hand === 'finger') document.querySelector('[data-tab=cursor]').textContent = 'Touch';
  $('cursorlabel').textContent = hand === 'finger' ? 'React to touch' : 'React to the cursor';
  const OWN = { silk: 'the colours get stronger around it', stage: 'the lights turn to face it', dots: 'the dots get bigger around it', waves: 'the lines rise up around it', contours: 'a hill grows under it', glass: 'a patch of colour follows it', pixels: 'the squares fill in around it', water: 'the colours get stronger around it', city: 'the lights get stronger around it' };
  const tip = (text, name) => `<button type="button" class="i" aria-label="About ${esc(name)}" data-tip="${esc(text)}"><span aria-hidden="true">i</span></button>`;
  const slide = (k, n, info) => { const v = Math.round(own[st.fx.id][k] * 100); return `<div class="slide"><span class="name"><label for="s-${k}">${n}</label>${tip(info, n)}</span><input id="s-${k}" type="range" min="0" max="100" value="${v}" data-k="${k}" style="--v:${v}%"><output for="s-${k}">${v}</output></div>`; };

  /* shortlist: kept in this browser */
  let saved = []; try { saved = JSON.parse(localStorage.getItem('playground-saved')) || []; } catch {}
  saved = saved.map(h => h.split('.').length < (h.split('.')[7] === 'off' ? 9 : 10) ? h + '.mix.50' : h);   // saved before scroll settings existed
  const words = h => {   // a saved look in plain words
    const p = h.split('.'), f = E.find(e => e.id === p[0]), c = P.find(x => x.id === p[1]);
    const { cur, scr } = ends(p), say = (x, l) => !x || x.off ? 'off' : `${l || x.k[0].toUpperCase() + x.k.slice(1)} ${x.v}`;
    return `${f.name}, ${c.name} colours, ${p[2]} page. ${f.a[0]} ${p[3]}, ${f.b[0]} ${p[4]}, Energy ${p[5]}, Opacity ${p[6]}. Cursor ${say(cur, cur && cur.k === 'own' ? f.own : '')}. Scroll ${say(scr)}.`;
  };
  const drawSaved = () => {
    $('saved').hidden = !saved.length;
    $('savedlist').innerHTML = saved.map((h, i) => `<li><button type="button" class="text go" data-i="${i}"${h === link() ? ' aria-current="true"' : ''}>${i + 1}. ${E.find(e => e.id === h.split('.')[0]).name}</button><button type="button" class="text x" data-x="${i}" aria-label="Remove ${i + 1}">×</button></li>`).join('');
  };
  const keep = () => { try { localStorage.setItem('playground-saved', JSON.stringify(saved)); } catch {} drawSaved(); };
  const said = (b, t) => { const was = b.dataset.was ||= b.textContent; b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 1800); };
  const copy = async (b, t) => { try { await navigator.clipboard.writeText(t); said(b, 'Copied'); } catch { said(b, 'Couldn’t copy'); } };

  const tab = t => ['look', 'cursor', 'scroll'].forEach(n => { $('pane-' + n).hidden = n !== t; document.querySelector(`[data-tab=${n}]`).setAttribute('aria-pressed', n === t); });
  const sync = () => {
    const s = own[st.fx.id];
    document.querySelectorAll('.tile').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === st.fx.id));
    document.querySelectorAll('.sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === st.pal.id));
    root.classList.toggle('dark', st.dark);
    $('mode').textContent = st.dark ? 'Light page' : 'Dark page';
    $('fxname').innerHTML = st.fx.name + tip(st.fx.info, st.fx.name);
    $('sliders').innerHTML = slide('a', st.fx.a[0], st.fx.a[2]) + slide('b', st.fx.b[0], st.fx.b[2])
      + slide('energy', 'Energy', `How fast it moves by itself. At 0 it stands still until you scroll or move your ${hand}.`)
      + slide('strength', 'Opacity', 'How visible the background is. At 0 you only see the plain page. It is always a little fainter behind small text, so the page stays readable.');
    $('cursor').setAttribute('aria-checked', st.cursor);
    $('cursorset').hidden = !st.cursor;
    $('senswrap').innerHTML = slide('sens', 'Sensitivity', `How strongly it answers your ${hand}, and how far around it the effect spreads. At 0 nothing happens.`);
    document.querySelectorAll('#kinds button').forEach(x => { x.setAttribute('aria-pressed', x.dataset.kind === s.kind); if (x.dataset.kind === 'own') x.textContent = st.fx.own; });
    $('kindsay').textContent = { push: `Pushes the picture away from your ${hand}.`, pull: `Draws the picture in towards your ${hand}.`, swirl: `Twists the picture around your ${hand}.`, own: `Special to ${st.fx.name}: ${OWN[st.fx.id]}.` }[s.kind];
    $('scroll').setAttribute('aria-checked', st.scroll);
    $('scrollset').hidden = !st.scroll;
    $('pacewrap').innerHTML = slide('pace', 'Sensitivity', 'How strongly the background answers when you scroll. At 0 scrolling does nothing.');
    document.querySelectorAll('#rolls button').forEach(x => x.setAttribute('aria-pressed', x.dataset.roll === s.roll));
    $('rollsay').textContent = { drift: 'Slides along as you scroll, slower than the page, so it feels further away. Designers call this parallax.', stretch: 'Pulls like elastic while you scroll, then springs back when you stop.', rush: 'Speeds up while you scroll, then settles when you stop.', mix: `Drift and a little Rush together, and ${st.fx.stir}.` }[s.roll];
    drawSaved();
  };
  const centre = behavior => {
    const t = $('tiles'), b = t.querySelector(`[data-id=${st.fx.id}]`);
    if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: b.offsetLeft - t.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior });
  };
  const pick = id => {
    st.fx = E.find(e => e.id === id); scale = 1; slow = 0; sync(); save();
    if (gl) draw();
    centre(calm ? 'auto' : 'smooth');
  };
  $('tiles').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) pick(b.dataset.id); });
  $('swatches').addEventListener('click', e => { const b = e.target.closest('.sw'); if (b) { st.pal = P.find(p => p.id === b.dataset.id); sync(); save(); thumbs(); } });
  $('more').addEventListener('input', e => { const i = e.target; if (!i.dataset.k) return; own[st.fx.id][i.dataset.k] = i.value / 100; i.style.setProperty('--v', i.value + '%'); i.nextElementSibling.value = i.value; });
  $('more').addEventListener('change', e => { if (e.target.dataset.k) save(); });
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) tab(b.dataset.tab); });
  $('scroll').onclick = () => { st.scroll = !st.scroll; sync(); save(); };
  $('rolls').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { own[st.fx.id].roll = b.dataset.roll; sync(); save(); } });
  $('cursor').onclick = () => { st.cursor = !st.cursor; sync(); save(); };
  $('kinds').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { own[st.fx.id].kind = b.dataset.kind; sync(); save(); } });
  $('save').onclick = () => { const h = link(); if (saved.includes(h)) return said($('save'), 'Already saved'); saved.push(h); keep(); said($('save'), 'Saved'); };
  $('savedlist').addEventListener('click', e => {
    const g = e.target.closest('[data-i]'), x = e.target.closest('[data-x]');
    if (x) { saved.splice(+x.dataset.x, 1); keep(); }
    if (g) { location.hash = saved[+g.dataset.i]; }
  });
  $('copyall').onclick = () => copy($('copyall'), saved.map((h, i) => `${i + 1}. ${words(h)}\n${location.href.split('#')[0]}#${h}`).join('\n\n'));
  $('mode').onclick = () => { st.dark = !st.dark; sync(); save(); thumbs(); };
  $('surprise').onclick = () => {
    const any = (l, not) => { const r = l.filter(x => x !== not); return r[Math.floor(Math.random() * r.length)]; };
    const f = any(E, st.fx); st.pal = any(P, st.pal);
    own[f.id] = { ...own[f.id], a: Math.random(), b: Math.random(), energy: .3 + Math.random() * .5, strength: .45 + Math.random() * .25 };
    pick(f.id); thumbs();
  };
  $('reset').onclick = () => { own[st.fx.id] = base(st.fx); sync(); save(); };
  $('copy').onclick = () => { save(); copy($('copy'), location.href); };

  /* info icons: hover, keyboard focus or tap */
  const T = $('tip'); let tipFor = null;
  const hideTip = () => { T.hidden = true; if (tipFor) tipFor.removeAttribute('aria-describedby'); tipFor = null; };
  const showTip = b => {
    tipFor = b; T.textContent = b.dataset.tip; T.hidden = false; b.setAttribute('aria-describedby', 'tip');
    const r = b.getBoundingClientRect(), p = $('panel').getBoundingClientRect(), w = T.offsetWidth, h = T.offsetHeight;
    const side = p.left - w - 12 >= 8;
    T.style.left = (side ? p.left - w - 12 : clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12)) + 'px';
    T.style.top = (side ? clamp(r.top + r.height / 2 - h / 2, 12, innerHeight - h - 12) : r.top - h - 6 > 8 ? r.top - h - 6 : r.bottom + 6) + 'px';
  };
  const info = e => e.target.closest && e.target.closest('.i');
  addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = info(e); if (b) showTip(b); else if (tipFor) hideTip(); });
  addEventListener('focusin', e => { const b = info(e); if (b && b.matches(':focus-visible')) showTip(b); else if (!b) hideTip(); });
  addEventListener('click', e => { const b = info(e); if (b) { if (tipFor !== b || T.hidden) showTip(b); else if (e.pointerType && e.pointerType !== 'mouse') hideTip(); } else hideTip(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  $('panel').addEventListener('scroll', hideTip, { passive: true });
  $('adjust').onclick = () => { const o = $('panel').classList.toggle('open'); $('adjust').textContent = o ? 'Done' : 'Adjust'; $('adjust').setAttribute('aria-expanded', o); };
  $('hide').onclick = () => { $('panel').hidden = true; $('show').hidden = false; $('show').focus({ preventScroll: true }); };
  $('show').onclick = () => { $('panel').hidden = false; $('show').hidden = true; $('hide').focus({ preventScroll: true }); };
  addEventListener('hashchange', () => { read(); sync(); centre('smooth'); if (gl) { draw(); thumbs(); } });
  sync(); centre('auto');

  if (!gl) { note('This browser can’t draw the animated backgrounds. Try a recent Safari or Chrome.'); $('panel').classList.add('open'); return; }
  if (calm) {
    $('note').innerHTML = 'Your device is set to reduce motion, so the background stays still. <button type="button" class="text" id="play">Play anyway</button>';
    $('play').onclick = () => { calm = false; note(''); };
  }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { progs = {}; fbo = null; thumbs(); });
  size(); draw(); thumbs(); requestAnimationFrame(step);
  window.playground = { me, st, own, draw, pick, gl, canvas, get scale() { return scale; } };
})();
