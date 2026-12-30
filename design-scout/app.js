(() => {
  const $main = document.getElementById('main'), $sheet = document.getElementById('sheet'), $nav = document.querySelector('nav');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^https:\/\//.test(u) ? esc(u) : '#';
  const out = 'target="_blank" rel="noopener"';
  // facts may hold links written as [words](https://address)
  const rich = s => esc(s).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, `<a href="$2" ${out}>$1</a>`);
  // the place name inside a line of text, as a link to Google Maps
  const where = (s, e) => e.place ? esc(s).replace(esc(e.place), m => `<a class="place" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(e.map)}" title="Open in Google Maps" ${out}>${m}</a>`) : esc(s);

  // "now" in London, in the same form as the dates in data.json
  const now = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/London' }).replace(' ', 'T'), today = now.slice(0, 10);
  const over = e => {
    const end = e.end || e.start;
    return end.length > 10 ? (e.end ? end <= now : end.slice(0, 10) < today) : end < today;
  };
  const part = (d, o) => new Date(d.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
  const dm = d => part(d, { day: 'numeric', month: 'long' });
  const plus = n => new Date(Date.parse(today + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const by = k => (a, b) => a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0;
  const stop = s => /[.!?]$/.test(s) ? s : s + '.';

  // what it costs now, until when, and what it costs after that
  const price = e => {
    if (e.deadline && e.deadline < today) return `The early price ended on ${dm(e.deadline)}.${e.then ? ` After that, ${stop(e.then)}` : ''}`;
    if (e.deadline) return `${e.price} until ${e.deadline === today ? 'the end of today' : dm(e.deadline)}.${e.then ? ` After that, ${stop(e.then)}` : ' It goes up after that.'}`;
    return e.then ? `${e.price} now, then ${stop(e.then)}` : stop(e.price);
  };

  // a picture that isn't there leaves the name in its place
  const pic = (e, lazy) => `<div class="pic" data-name="${esc(e.site)}"><img src="img/${esc(e.id)}.webp" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async"${e.pos ? ` style="object-position:${esc(e.pos)}"` : ''}></div>`;
  // "Free" is already said by the price
  const tags = e => `<p class="tags">${e.tags.filter(t => t !== 'Free' || !e.price).map(t => `<span>${esc(t)}</span>`).join(' · ')}</p>`;
  const facts = e => `<ul class="facts"><li>${where(e.when, e)}</li><li>${esc(price(e))}</li>${e.facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${rich(v)}</li>`).join('')}</ul>`;
  const label = e => ({ 'sold out': 'Open waiting list', check: 'Check tickets', soon: 'Open event page' })[e.status] || (/^free$/i.test(e.price) ? 'Get a free place' : 'Book tickets');
  const act = e => over(e) ? '' : `<div class="act"><a class="btn${e.status === 'on sale' ? '' : ' quiet'}" href="${safe(e.url)}" ${out}>${label(e)}</a></div>`;
  const cls = (c, e) => `${c}${e.status === 'sold out' ? ' gone' : ''}`;

  const big = (e, i) => `<article class="${cls('new', e)}">${pic(e, i > 1)}<div><h2><a href="${safe(e.url)}" ${out}>${esc(e.title)}</a></h2>${tags(e)}<p class="lede">${esc(e.lede)}</p>${facts(e)}${act(e)}</div></article>`;
  const card = (e, line) => `<article class="${cls('card', e)}">${pic(e, true)}<div><h4><a href="#${esc(e.id)}">${esc(e.title)}</a></h4>${tags(e)}${line}</div></article>`;
  const cost = e => e.status === 'sold out' ? 'Full.' : stop(e.price);
  const noDay = e => e.when.replace(/^\w{3} \d+ \w{3}, /, '');
  // one block per day, with the day beside it
  const days = (l, key, line) => {
    const m = new Map();
    l.forEach(e => { const d = key(e); m.set(d, [...(m.get(d) || []), e]); });
    return `<div class="days">${[...m].map(([d, es]) => `<section class="day"><h3><time datetime="${d}">${dm(d)}<span>${part(d, { weekday: 'long', ...(d.slice(0, 4) !== today.slice(0, 4) && d > plus(180) ? { year: 'numeric' } : {}) })}</span></time></h3><div>${es.map(e => card(e, line(e))).join('')}</div></section>`).join('')}</div>`;
  };
  const sec = (t, l, html) => l.length ? `<h2 class="sec">${t}</h2>${html(l)}` : '';
  const past = l => l.length ? `<details class="past"><summary>Already happened (${l.length})</summary><div class="grid">${l.sort(by('start')).reverse().map(e => card(e, `<p>${esc(e.when)}</p>`)).join('')}</div></details>` : '';
  const one = e => `<div class="one"><button class="close" type="button" aria-label="Close, back to the list" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${pic(e)}<p class="credit">Picture: ${esc(e.site)}</p><h2 id="sheet-title">${esc(e.title)}</h2>${tags(e)}<div class="body"><p class="lede">${esc(e.lede)}</p><div>${facts(e)}${act(e)}</div></div></div>`;

  fetch('data.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(({ updated, events, communities }) => {
    const find = id => events.find(x => x.id === id);
    const fresh = l => l.filter(e => e.found === updated && e.order).sort(by('order')).slice(0, 3);
    document.getElementById('date').textContent = `Events and groups for people who design, checked on ${part(updated, { weekday: 'long', day: 'numeric', month: 'long' })}`;

    const views = {
      london: () => {
        const all = events.filter(e => e.kind === 'london'), live = all.filter(e => !over(e)), top = fresh(live), rest = live.filter(e => !top.includes(e));
        const on = rest.filter(e => e.start.slice(0, 10) < today).sort(by('end')), next = rest.filter(e => !on.includes(e)).sort(by('start'));
        return top.map(big).join('')
          + sec('Coming up', next, l => days(l, e => e.start.slice(0, 10), e => `<p>${where(noDay(e), e)} ${esc(cost(e))}</p>`))
          + sec('Open now', on, l => `<div class="grid">${l.map(e => card(e, `<p>${where(e.when, e)} ${esc(cost(e))}</p>`)).join('')}</div>`)
          + past(all.filter(over));
      },
      big: () => {
        const all = events.filter(e => e.kind === 'world'), live = all.filter(e => !over(e));
        const soon = live.filter(e => e.deadline >= today && e.deadline <= plus(100) && e.status !== 'sold out').sort(by('deadline')), rest = live.filter(e => !soon.includes(e)).sort(by('start'));
        return sec('Buy before the price goes up', soon, l => days(l, e => e.deadline, e => `<p class="cost">${esc(e.price)}${e.then ? `, then ${esc(e.then)}` : ''}</p><p>${where(e.when, e)}</p>`))
          + sec('More big events', rest, l => days(l, e => e.start.slice(0, 10), e => `<p class="cost">${esc(price(e))}</p><p>${where(e.when, e)}</p>`))
          + past(all.filter(over));
      },
      groups: () => {
        const next = c => { const e = c.next && find(c.next); return e && !over(e) ? e : null; };
        const group = c => {
          const e = next(c);
          return `<article class="card group">${pic(c, true)}<div><h4><a href="${safe(c.url)}" ${out}>${esc(c.name)}</a></h4>${tags(c)}<p class="what">${esc(c.what)}</p>${e ? `<p>Next: <a class="next" href="#${esc(e.id)}">${esc(e.when.split(',')[0])}, ${esc(e.title)}</a></p>` : c.note ? `<p>${esc(c.note)}</p>` : c.last ? `<p>Last met in ${part(c.last, { month: 'long', year: 'numeric' })}.</p>` : ''}<p>${esc(c.join)}. ${esc(stop(c.cost))}</p></div></article>`;
        };
        const grid = l => `<div class="grid groups">${l.map(group).join('')}</div>`;
        const soon = communities.filter(next).sort((a, b) => next(a).start < next(b).start ? -1 : 1), quiet = communities.filter(c => c.state === 'quiet' && !soon.includes(c));
        return sec('Meeting soon', soon, grid) + sec('Worth joining', communities.filter(c => !soon.includes(c) && !quiet.includes(c)), grid) + sec('Quiet at the moment', quiet, grid);
      },
    };

    let view = '';
    const lost = ev => { if (ev.target.matches('.pic img')) ev.target.parentNode.classList.add('none'); };
    $main.addEventListener('error', lost, true); $sheet.addEventListener('error', lost, true);
    const paint = v => {
      if (v === view) return;
      const first = !view; view = v;
      $main.innerHTML = views[v]() || '<p class="lede">Nothing to show yet.</p>';
      $nav.querySelectorAll('a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (!first && scrollY > $main.offsetTop) scrollTo(0, $nav.offsetTop - 24);
    };
    const show = () => {
      const id = location.hash.slice(1), e = find(id);
      if (e) {
        if (!view) paint(e.kind === 'world' ? 'big' : 'london');
        $sheet.innerHTML = one(e); $sheet.dataset.id = e.id; if (!$sheet.open) $sheet.showModal(); $sheet.scrollTop = 0; document.title = e.title;
      } else {
        if ($sheet.open) $sheet.close();
        paint(views[id] ? id : view && !id ? view : 'london'); document.title = 'Design Scout';
      }
    };

    // opening and closing: the picture travels between its place in the list and the event, the rest fades
    const $html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
    let swiped = false, run = null;
    const seen = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
    const inList = id => { const a = [...$main.querySelectorAll('.card h4 a')].find(a => a.hash === '#' + id); return a && a.closest('.card').querySelector('.pic'); };
    const move = () => {
      const id = location.hash.slice(1), opening = !!find(id), skip = swiped;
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
    $main.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#"]'); if (a) opened = true; });
    const leave = () => { if (opened) { opened = false; history.back(); } else { history.replaceState(null, '', '#' + view); move(); } };
    $sheet.addEventListener('click', ev => { if (ev.target.closest('.close')) leave(); });
    $sheet.addEventListener('cancel', ev => { ev.preventDefault(); leave(); });
    // a swipe back already has its own animation, so don't add a second one
    addEventListener('popstate', ev => { swiped = !!ev.hasUAVisualTransition; });
    addEventListener('hashchange', move);
    show();
  }).catch(() => { $main.innerHTML = '<p class="lede">The events couldn’t be loaded. Refresh the page to try again.</p>'; });
})();
