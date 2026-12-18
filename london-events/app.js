(() => {
  const $main = document.getElementById('main'), $sheet = document.getElementById('sheet');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^https:\/\//.test(u) ? esc(u) : '#';
  // facts may hold links written as [words](https://address)
  const rich = s => esc(s).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = 'target="_blank" rel="noopener"';

  // the place name inside a line of text, as a link to Google Maps
  const where = (s, e) => e.place ? esc(s).replace(esc(e.place), m => `<a class="place" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(e.map)}" title="Open in Google Maps" ${out}>${m}</a>`) : esc(s);

  // "now" in London, in the same form as the dates in events.json
  const now = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/London' }).replace(' ', 'T');
  const over = e => {
    const end = e.end || e.start;
    return end.length > 10 ? (e.end ? end <= now : end.slice(0, 10) < now.slice(0, 10)) : end < now.slice(0, 10);
  };
  const longDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(',', '');

  const pic = (e, lazy) => `<div class="pic"><img src="img/${esc(e.id)}.webp" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async"${e.pos ? ` style="object-position:${esc(e.pos)}"` : ''}></div>`;
  const facts = e => `<ul class="facts"><li>${where(e.when, e)}</li>${e.facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${rich(v)}</li>`).join('')}</ul>`;
  const label = { 'on sale': 'Book tickets', 'sold out': 'See waiting list', 'check': 'Check tickets' };
  const act = e => over(e) ? '' : `<div class="act"><a class="btn${e.status === 'on sale' ? '' : ' quiet'}" href="${safe(e.url)}" ${out}>${e.status === 'sold out' && !e.facts.some(f => /waiting list/i.test(f[1])) ? 'Open event page' : label[e.status] || 'Open event page'}</a></div>`;

  const tags = e => e.tags ? `<p class="tags">${e.tags.map(t => `<span>${esc(t)}</span>`).join(' · ')}</p>` : '';
  const big = (e, i) => `<article class="new${e.status === 'sold out' ? ' gone' : ''}" id="e-${esc(e.id)}">${pic(e, i > 1)}<div><h2><a href="${safe(e.url)}" ${out}>${esc(e.title)}</a></h2>${tags(e)}<p class="lede">${esc(e.lede)}</p>${facts(e)}${act(e)}</div></article>`;
  const short = e => {
    const w = e.when.split('. ')[0].replace(/\.$/, '');
    return e.status === 'sold out' ? `${w}. Sold out.` : w;
  };
  const card = e => `<article class="card${e.status === 'sold out' ? ' gone' : ''}">${pic(e, true)}<div><h4><a href="#${esc(e.id)}">${esc(e.title)}</a></h4>${tags(e)}<p>${where(short(e), e)}</p></div></article>`;
  const grid = l => `<div class="grid">${l.map(card).join('')}</div>`;
  // earlier finds, one block per day; a run that has already started sits under today
  const day = e => e.start.slice(0, 10) < now.slice(0, 10) ? now.slice(0, 10) : e.start.slice(0, 10);
  const part = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
  const row = e => card({ ...e, when: e.when.replace(/^\w{3} \d+ \w{3}, /, '') });
  const days = l => {
    const by = new Map();
    l.forEach(e => by.set(day(e), [...(by.get(day(e)) || []), e]));
    return `<div class="days">${[...by].map(([d, es]) => `<section class="day"><h3><time datetime="${d}">${part(d, { day: 'numeric', month: 'long' })}<span>${part(d, { weekday: 'long' })}</span></time></h3><div>${es.map(row).join('')}</div></section>`).join('')}</div>`;
  };
  const one = e => `<div class="one"><button class="close" type="button" aria-label="Close, back to all events" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${pic(e)}<p class="credit">Picture: ${esc(e.site)}</p><h2 id="sheet-title">${esc(e.title)}</h2>${tags(e)}<div class="body"><p class="lede">${esc(e.lede)}</p><div>${facts(e)}${act(e)}</div></div></div>`;

  fetch('events.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(({ updated, events }) => {
    const by = (a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0;
    const live = events.filter(e => !over(e)), past = events.filter(over).sort((a, b) => by(b, a));
    const newest = live.filter(e => e.found === updated).sort((a, b) => (a.order || 99) - (b.order || 99));
    const rest = live.filter(e => e.found !== updated).sort(by);
    document.getElementById('date').textContent = longDate(updated);

    let h = newest.map(big).join('');
    if (rest.length) h += `<h2 class="sec">Found earlier, still to come</h2>` + days(rest);
    if (past.length) h += `<details class="past"><summary>Already happened (${past.length})</summary>${grid(past)}</details>`;
    $main.innerHTML = h || '<p class="lede">Nothing to show yet.</p>';

    const show = () => {
      const e = events.find(x => x.id === location.hash.slice(1));
      if (e) { $sheet.innerHTML = one(e); $sheet.dataset.id = e.id; if (!$sheet.open) $sheet.showModal(); $sheet.scrollTop = 0; document.title = e.title; }
      else { if ($sheet.open) $sheet.close(); document.title = 'London Events Scout'; }
    };

    // opening and closing: the picture travels between its place in the list and the event, the rest fades
    const $html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
    let swiped = false, run = null;
    const seen = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
    const inList = id => { const a = [...$main.querySelectorAll('.card h4 a')].find(a => a.hash === '#' + id); return a && a.closest('.card').querySelector('.pic'); };
    const move = () => {
      const id = location.hash.slice(1), opening = events.some(x => x.id === id), skip = swiped;
      swiped = false;
      if (skip || opening === $sheet.open || !document.startViewTransition) return show();
      const from = inList(opening ? id : $sheet.dataset.id), inEvent = $sheet.querySelector('.pic');
      const travels = !calm.matches && seen(from) && (opening || seen(inEvent));
      const name = (el, on) => { if (el) el.style.viewTransitionName = on && travels ? 'event-pic' : ''; };
      $main.querySelectorAll('.pic[style]').forEach(el => name(el, false));
      name(opening ? from : inEvent, true);
      $html.dataset.motion = opening ? 'open' : 'close';
      const t = run = document.startViewTransition(async () => {
        name(opening ? from : inEvent, false);
        show();
        const to = opening ? $sheet.querySelector('.pic') : from;
        name(to, true);
        // wait for the picture so it never travels as an empty box, but not for long
        if (travels) await Promise.race([to.firstElementChild.decode().catch(() => {}), new Promise(r => setTimeout(r, 200))]);
      });
      t.ready.catch(() => {});
      t.finished.catch(() => {}).then(() => { if (run !== t) return; name(from, false); name($sheet.querySelector('.pic'), false); delete $html.dataset.motion; });
    };

    let opened = false;
    $main.addEventListener('click', ev => { if (ev.target.closest('.card h4 a')) opened = true; });
    const leave = () => { if (opened) { opened = false; history.back(); } else { history.replaceState(null, '', location.pathname); move(); } };
    $sheet.addEventListener('click', ev => { if (ev.target.closest('.close')) leave(); });
    $sheet.addEventListener('cancel', ev => { ev.preventDefault(); leave(); });
    // a swipe back already has its own animation, so don't add a second one
    addEventListener('popstate', ev => { swiped = !!ev.hasUAVisualTransition; });
    addEventListener('hashchange', move);
    show();
  }).catch(() => { $main.innerHTML = '<p class="lede">The events couldn’t be loaded. Refresh the page to try again.</p>'; });
})();
