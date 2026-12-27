(function () {
  const $ = s => document.querySelector(s), stage = $('#stage'), film = $('#film'), sound = $('#sound'), force = $('#force');
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CAPTION = {
    onego: 'Claude drawing with 31 flat shapes. Quick, tidy and basic.',
    pushed: 'Claude writing the light and water as maths, worked out live on your device. Drag to look around.',
    film: 'Claude directed and two free AI models did the rest. The sound was made along with the picture.',
  };
  let way = 'pushed', storm = null, seen = true, filmSound = false;
  try { storm = window.Storm($('#storm')); } catch (e) { console.warn(e); }
  const noise = window.StormSound();
  const run = () => { const on = way === 'pushed' && seen && !document.hidden; if (storm) { if (on && !still) storm.start(); else { storm.stop(); if (on) storm.draw(); } }
    noise.toggle(noise.wanted && on, storm ? storm.target : .8); if (way === 'film' && seen && !document.hidden) film.play().catch(() => {}); else film.pause(); };
  const label = () => { const on = way === 'film' ? filmSound : !!noise.wanted; sound.textContent = on ? 'Sound off' : 'Sound on'; sound.setAttribute('aria-pressed', on); };
  function show(w) { way = w; stage.dataset.way = w; $('#caption').textContent = CAPTION[w];
    document.querySelectorAll('.ways button').forEach(b => b.setAttribute('aria-pressed', b.dataset.way === w));
    document.querySelectorAll('[data-for]').forEach(e => e.hidden = !e.dataset.for.split(' ').includes(w)); label(); run(); }
  document.querySelectorAll('.ways button').forEach(b => b.onclick = () => show(b.dataset.way));
  if (storm) {
    const c = $('#storm'); let d = null;
    c.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, l: [...storm.lookT] }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!d) return; storm.lookT = [d.l[0] - (e.clientX - d.x) / innerWidth * 3.2, Math.max(-.25, Math.min(1.6, d.l[1] + (e.clientY - d.y) / innerHeight * 2.4))]; if (still) { storm.look = [...storm.lookT]; storm.draw(); } });
    ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => d = null));
    storm.onstrike = () => noise.thunder(.35 + Math.random() * .9);
    force.oninput = () => { storm.target = force.value / 100; noise.force(storm.target); if (still) { storm.storm = storm.target; storm.draw(); } };
    $('#strike').onclick = () => { storm.strike(.15 + Math.random() * .5, true); if (still) { storm.flash = .5; storm.draw(); } };
  } else { document.querySelector('.ways [data-way=pushed]').remove(); way = 'film'; }
  sound.onclick = () => { if (way === 'film') { filmSound = !filmSound; film.muted = !filmSound; film.play().catch(() => {}); } else { noise.wanted = !noise.wanted; run(); } label(); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }, { threshold: .15 }).observe(stage);
  document.addEventListener('visibilitychange', run);

  const HOW = {
    onego: ['Claude, quick', [['It wrote a list of shapes', 'Each shape has a place, a size and a colour. There’s no real light, depth or movement, which is why it looks like clip art.']]],
    pushed: ['Claude, pushed', [
      ['It wrote a formula, not a picture', 'For each dot on your screen, the code follows a line of sight out to sea and works out what it hits: water, rock, spray, cloud or light. That happens again for every frame.'],
      ['It looked, and fixed what was wrong', 'The first sea looked like mountains. The first rocks looked like bubbles. The first lightning bleached the whole scene. Each time Claude looked at a screenshot and changed the maths.'],
      ['Where it stops', 'It’s convincing as a game, not as a photo. No amount of pushing makes this look filmed.']]],
    film: ['With film AI', [
      ['Claude described a still, and Z-Image made it', 'It took six seconds.', 'A lone white stone lighthouse on a jagged black rock in a violent North Atlantic storm, a colossal wave exploding against its base and wrapping around the tower, spray backlit by the warm sweeping beam…', 'edge/still.jpg'],
      ['Claude described the shot, and LTX-2.5 filmed it', 'Four seconds of picture and sound came back ten seconds later. This was the first try.', 'Aerial drone shot slowly pushing in. A colossal wave slams into the rock and explodes upward around the tower, spray hanging in the wind. Audio: deep ocean roar, a heavy wave impact, howling wind, distant rolling thunder.'],
      ['The next shot is waiting', 'This keeper was made to follow it. The free daily allowance ran out before he could be filmed.', null, 'edge/keeper.jpg']]],
  };
  const sheet = $('#sheet');
  $('#how').onclick = () => { const [t, steps] = HOW[way]; $('#sheet-title').textContent = t;
    $('#sheet-body').replaceChildren(el('ol', {}, ...steps.map(([h, p, q, img]) => { const li = el('li', {}, el('strong', { textContent: h }), el('p', { textContent: p })); if (q) li.append(el('blockquote', { textContent: q })); if (img) li.append(el('img', { src: img, alt: '', loading: 'lazy' })); return li; })));
    if (way === 'pushed') $('#sheet-body').append(el('p', {}, el('a', { href: 'edge/storm.js', target: '_blank', rel: 'noopener', textContent: 'Read the code' }))); sheet.showModal(); };
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

  const nav = $('#fields'), F = window.FIELDS;
  function field(id, push) { const f = F.find(x => x.id === id) || F[0];
    nav.querySelectorAll('button').forEach(b => { const on = b.dataset.id === f.id; b.setAttribute('aria-pressed', on); if (on && push) nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' }); });
    $('#f-title').textContent = f.title; $('#f-what').textContent = f.what; $('#f-alone').textContent = f.alone; $('#f-help').textContent = f.help; $('#f-weak').textContent = f.weak;
    $('#f-links').replaceChildren(...f.links.map(([t, h]) => el('a', { href: h, target: '_blank', rel: 'noopener', textContent: t })));
    const play = el('button', { type: 'button', className: 'play', ariaLabel: `Play: ${f.title}, ${f.length}` }, el('span', { textContent: `Play, ${f.length}` }));
    const img = el('img', { src: `https://i.ytimg.com/vi/${f.yt}/maxresdefault.jpg`, alt: '' }); img.onload = () => { if (img.naturalWidth < 200) img.src = `https://i.ytimg.com/vi/${f.yt}/hqdefault.jpg`; }; img.onerror = () => { img.onerror = null; img.src = `https://i.ytimg.com/vi/${f.yt}/hqdefault.jpg`; };
    play.onclick = () => { if (noise.wanted) { noise.wanted = false; run(); label(); } $('#screen').replaceChildren(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${f.yt}?autoplay=1&rel=0`, title: f.title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' })); };
    $('#screen').replaceChildren(img, play); if (push) history.replaceState(null, '', '#' + f.id); }
  nav.append(...F.map(f => { const b = el('button', { type: 'button', textContent: f.name, onclick: () => field(f.id, true) }); b.dataset.id = f.id; return b; }));
  const start = location.hash.slice(1); field(start); if (F.some(f => f.id === start)) $('#edge').scrollIntoView();
  show(way); window.__storm = storm;
})();
