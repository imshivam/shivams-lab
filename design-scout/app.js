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

  // the shortlist lives in this browser only: nothing about it goes online
  const KEY = 'design-scout-saved';
  const load = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return new Set(Array.isArray(l) ? l : []); } catch { return new Set(); } };
  let saved = load();
  const mark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h11v16L12 15.8 6.5 20z"/></svg>';
  const keep = (e, words) => `<button class="${words ? 'btn quiet ' : ''}save" type="button" data-save="${esc(e.id)}" aria-pressed="${saved.has(e.id)}" aria-label="Save ${esc(e.title || e.name)}">${mark}${words ? `<span>${saved.has(e.id) ? 'Saved' : 'Save'}</span>` : ''}</button>`;

  // a picture that isn't there leaves the name in its place
  const pic = (e, lazy) => `<div class="pic" data-name="${esc(e.site)}"><img src="img/${esc(e.id)}.webp" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async"${e.pos ? ` style="object-position:${esc(e.pos)}"` : ''}></div>`;
  // "Free" is already said by the price
  const tags = e => `<p class="tags">${e.tags.filter(t => t !== 'Free' || !e.price).map(t => `<span>${esc(t)}</span>`).join(' · ')}</p>`;
  const facts = e => `<ul class="facts"><li>${where(e.when, e)}</li><li>${esc(price(e))}</li>${e.facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${rich(v)}</li>`).join('')}</ul>`;
  const label = e => ({ 'sold out': 'Open waiting list', check: 'Check tickets', soon: 'Open event page' })[e.status] || (/^free$/i.test(e.price) ? 'Get a free place' : 'Book tickets');
  const act = e => `<div class="act">${over(e) ? '' : `<a class="btn${e.status === 'on sale' ? '' : ' quiet'}" href="${safe(e.url)}" ${out}>${label(e)}</a>`}${keep(e, true)}</div>`;
  const cls = (c, e) => `${c}${e.status === 'sold out' ? ' gone' : ''}`;

  const big = (e, i) => `<article class="${cls('new', e)}">${pic(e, i > 1)}<div><h2><a href="${safe(e.url)}" ${out}>${esc(e.title)}</a></h2>${tags(e)}<p class="lede">${esc(e.lede)}</p>${facts(e)}${act(e)}</div></article>`;
  const card = (e, line) => `<article class="${cls('card', e)}">${pic(e, true)}<div><h4><a href="#${esc(e.id)}">${esc(e.title)}</a></h4>${tags(e)}${line}</div>${keep(e)}</article>`;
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

    const dated = e => e.kind === 'world' ? `<p class="cost">${esc(price(e))}</p><p>${where(e.when, e)}</p>` : `<p>${where(noDay(e), e)} ${esc(cost(e))}</p>`;
    const rising = l => l.filter(e => e.deadline >= today && e.deadline <= plus(100) && e.status !== 'sold out').sort(by('deadline'));
    const buy = l => sec('Buy before the price goes up', l, l => days(l, e => e.deadline, e => `<p class="cost">${esc(e.price)}${e.then ? `, then ${esc(e.then)}` : ''}</p><p>${where(e.when, e)}</p>`));
    const running = l => l.filter(e => e.start.slice(0, 10) < today).sort(by('end'));
    const open = l => sec('Open now', l, l => `<div class="grid">${l.map(e => card(e, `<p>${where(e.when, e)} ${esc(cost(e))}</p>`)).join('')}</div>`);
    const coming = (t, l) => sec(t, l, l => days(l, e => e.start.slice(0, 10), dated));

    const next = c => { const e = c.next && find(c.next); return e && !over(e) ? e : null; };
    const group = c => {
      const e = next(c);
      return `<article class="card group">${pic(c, true)}<div><h4><a href="${safe(c.url)}" ${out}>${esc(c.name)}</a></h4>${tags(c)}<p class="what">${esc(c.what)}</p>${e ? `<p>Next: <a class="next" href="#${esc(e.id)}">${esc(e.when.split(',')[0])}, ${esc(e.title)}</a></p>` : c.note ? `<p>${esc(c.note)}</p>` : c.last ? `<p>Last met in ${part(c.last, { month: 'long', year: 'numeric' })}.</p>` : ''}<p>${esc(c.join)}. ${esc(stop(c.cost))}</p></div>${keep(c)}</article>`;
    };
    const grid = l => `<div class="grid groups">${l.map(group).join('')}</div>`;

    const views = {
      london: () => {
        const all = events.filter(e => e.kind === 'london'), live = all.filter(e => !over(e)), top = fresh(live), rest = live.filter(e => !top.includes(e));
        const on = running(rest);
        return top.map(big).join('') + coming('Coming up', rest.filter(e => !on.includes(e)).sort(by('start'))) + open(on)
          + past(all.filter(over));
      },
      big: () => {
        const all = events.filter(e => e.kind === 'world'), live = all.filter(e => !over(e));
        const soon = rising(live);
        return buy(soon) + coming('More big events', live.filter(e => !soon.includes(e)).sort(by('start')))
          + past(all.filter(over));
      },
      groups: () => {
        const soon = communities.filter(next).sort((a, b) => next(a).start < next(b).start ? -1 : 1), quiet = communities.filter(c => c.state === 'quiet' && !soon.includes(c));
        return sec('Meeting soon', soon, grid) + sec('Worth joining', communities.filter(c => !soon.includes(c) && !quiet.includes(c)), grid) + sec('Quiet at the moment', quiet, grid);
      },
      saved: () => {
        const all = events.filter(e => saved.has(e.id)), live = all.filter(e => !over(e)), soon = rising(live), on = running(live.filter(e => !soon.includes(e)));
        return buy(soon) + coming('Coming up', live.filter(e => !soon.includes(e) && !on.includes(e)).sort(by('start'))) + open(on)
          + sec('Communities', communities.filter(c => saved.has(c.id)), grid) + past(all.filter(over))
          || '<p class="lede empty">Nothing saved yet. Tap the bookmark on an event or a community to keep it here.</p>';
      },
    };

    let view = '';
    const lost = ev => { if (ev.target.matches('.pic img')) ev.target.parentNode.classList.add('none'); };
    $main.addEventListener('error', lost, true); $sheet.addEventListener('error', lost, true);
    const has = id => [...$main.querySelectorAll('[data-save]')].some(b => b.dataset.save === id);
    const paint = v => {
      // taking something out leaves it in the list until you come back, so a slip is easy to undo
      if (v === view && !(v === 'saved' && [...saved].some(id => !has(id) && (find(id) || communities.some(c => c.id === id))))) return;
      const first = !view, same = v === view; view = v;
      $main.innerHTML = views[v]() || '<p class="lede">Nothing to show yet.</p>';
      $nav.querySelectorAll('a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (!first && !same && scrollY > $main.offsetTop) scrollTo(0, $nav.offsetTop - 24);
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
      $html.dataset.motion = opening ? 'open' : $sheet.classList.contains('pulled') ? 'close pulled' : 'close';
      const t = run = document.startViewTransition(async () => {
        name(opening ? from : inEvent, false);
        show();
        const to = opening ? $sheet.querySelector('.pic') : inList($sheet.dataset.id) || from;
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
    const toggle = id => {
      saved = load();
      saved.has(id) ? saved.delete(id) : saved.add(id);
      try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch {}
      reflect();
    };
    const reflect = () => document.querySelectorAll('[data-save]').forEach(b => {
      const on = saved.has(b.dataset.save), t = b.querySelector('span');
      b.setAttribute('aria-pressed', on); if (t) t.textContent = on ? 'Saved' : 'Save';
    });
    document.addEventListener('click', ev => { const b = ev.target.closest('[data-save]'); if (b) toggle(b.dataset.save); });
    addEventListener('storage', ev => { if (ev.key === KEY || ev.key === null) { saved = load(); reflect(); } });

    // on a touch screen, pull the event down from its top to close it
    // (on the whole page, because Safari sends touches there while the opening animation plays)
    let pull = null;
    const place = y => { $sheet.style.transform = y ? `translateY(${y}px)` : ''; $sheet.style.setProperty('--veil', Math.max(0, 1 - y / innerHeight)); };
    const reset = () => { $sheet.classList.remove('pulled', 'let-go'); $sheet.removeAttribute('style'); };
    const glide = (y, then) => {
      let done = false; const end = () => { if (!done) { done = true; then(); } };
      if (calm.matches) return end();
      $sheet.classList.add('let-go'); $sheet.offsetHeight; place(y); setTimeout(end, 300);
    };
    document.addEventListener('touchstart', ev => {
      if (pull && pull.on) return;
      pull = $sheet.open && ev.touches.length === 1 && $sheet.scrollTop <= 0 && !$sheet.classList.contains('pulled') ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY, on: false, last: [] } : null;
    }, { passive: true });
    document.addEventListener('touchmove', ev => {
      if (!pull) return;
      const t = ev.touches[0], dx = t.clientX - pull.x, dy = t.clientY - pull.y;
      if (!pull.on) {
        if (!dx && !dy) return;
        if (dy <= Math.abs(dx) || ev.touches.length > 1 || !ev.cancelable) { pull = null; return; }
        pull.on = true; $sheet.classList.add('pulled');
        if ($html.dataset.motion && run) run.skipTransition();  // still opening
      }
      ev.preventDefault();
      pull.last = [...pull.last.filter(p => ev.timeStamp - p.t < 100), { t: ev.timeStamp, y: t.clientY }];
      pull.dy = Math.max(0, dy); place(pull.dy);
    }, { passive: false });
    const release = ev => {
      if (!pull || !pull.on) { pull = null; return; }
      const { dy, last } = pull, a = last[0], b = last[last.length - 1], speed = ev.timeStamp - b.t < 80 && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0;
      pull = null;
      if (ev.type === 'touchend' && speed > -.2 && (dy > innerHeight * .22 || (speed > .5 && dy > 24))) leave();  // closes from where the finger left it, the same way as the X
      else glide(0, reset);
    };
    document.addEventListener('touchend', release); document.addEventListener('touchcancel', release);
    $sheet.addEventListener('close', reset);

    // a swipe back already has its own animation, so don't add a second one
    addEventListener('popstate', ev => { swiped = !!ev.hasUAVisualTransition; });
    addEventListener('hashchange', move);
    show();
  }).catch(() => { $main.innerHTML = '<p class="lede">The events couldn’t be loaded. Refresh the page to try again.</p>'; });
})();
