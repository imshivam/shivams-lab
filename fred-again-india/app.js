(() => {
  const A = window.ARTISTS, T = window.TOUR;
  const $ = (s, r = document) => r.querySelector(s);
  const byId = Object.fromEntries(A.map(a => [a.id, a]));
  const G = A.filter(a => !a.headliner); // the eight opening acts
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/&(?!amp;|#)/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const plain = s => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
  const paint = (text, cls = "") => `<span class="paint ${cls}" data-text="${esc(plain(text))}">${text}</span>`;
  const fit = name => name.length > 13 ? "long" : ""; // e.g. "JOY (Anonymous)" paints smaller so it fits its column
  const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  // ---------- Tour status, in India time ----------
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const statusOf = stop => {
    if (stop.nights.includes(today)) return { key: "tonight", text: "Tonight" };
    if (stop.nights[stop.nights.length - 1] < today) return { key: "played", text: "Played" };
    return { key: "soon", text: "Coming up" };
  };

  // ---------- Board: rotating "again" ----------
  const words = [
    ["AGAIN", "en", "English"],
    ["फिर से", "hi", "Hindi"],
    ["पुन्हा", "mr", "Marathi"],
    ["ಮತ್ತೆ", "kn", "Kannada"],
  ];
  const word = $(".again-word"), lang = $(".again-lang");
  if (!reduce) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % words.length;
      const [w, l, name] = words[i];
      word.classList.remove("wipe");
      word.textContent = w;
      word.dataset.text = w;
      word.lang = l;
      lang.textContent = name;
      void word.offsetWidth;
      word.classList.add("wipe");
    }, 2600);
  }

  // ---------- Board names ----------
  // Rows of three, like the painted board, with stars between names in a row.
  $(".names").innerHTML = G.map((a, i) =>
    (i && i % 3 === 0 ? '<li class="row-break" aria-hidden="true"></li>' : "") +
    `<li>${i % 3 ? '<svg class="star" aria-hidden="true"><use href="#star"/></svg>' : ""}<a href="#/${a.id}">${a.name}</a></li>`
  ).join("");

  // ---------- Cards ----------
  $(".cards").innerHTML = A.map(a => {
    const p = a.photos[0];
    return `<li class="card${a.headliner ? " headliner" : ""}" style="--c1:${a.paint[0]};--c2:${a.paint[1]}">
      <a href="#/${a.id}" aria-label="${esc(a.name)}: open profile">
        <div class="frame"><img src="${p.src}" width="${p.w}" height="${p.h}" alt="" loading="lazy" data-hero="${a.id}"></div>
        <div class="card-text"><h3>${paint(a.name, fit(a.name))}</h3>
        <p>${a.card}</p></div>
      </a>
    </li>`;
  }).join("");

  // ---------- Tour ----------
  $(".nights").innerHTML = T.map((s, i) => {
    const st = statusOf(s);
    const c = [["#F2558A", "#E2262B"], ["#33B5E8", "#2F6FD6"], ["#F5C518", "#F58A1F"]][i];
    return `<li class="night is-${st.key}" style="--c1:${c[0]};--c2:${c[1]}">
      <div class="when"><span>${s.label}</span><span class="status">${st.text}</span></div>
      <h3>${paint(s.city)}</h3>
      <p class="place">${s.place}</p>
      <p class="who">${s.guests.map(g => `<a href="#/${g}">${byId[g].name}</a>`).join(" · ")}</p>
    </li>`;
  }).join("");

  // ---------- Sources ----------
  $(".sources").innerHTML = window.SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("");

  // ---------- Profile ----------
  const prof = $("#profile"), home = $("#home");
  let lastFocus = null, current = null;

  const tourFor = id => T.filter(s => byId[id].headliner || s.guests.includes(id)).map(s => {
    const st = statusOf(s);
    return `${s.city}, ${s.label}${st.key === "tonight" ? '<span class="tonight">Tonight</span>' : ""}`;
  }).join("<br>");

  function renderProfile(a) {
    const i = A.indexOf(a), prev = A[(i - 1 + A.length) % A.length], next = A[(i + 1) % A.length];
    const hero = a.photos[a.hero || 0];
    prof.style.setProperty("--c1", a.paint[0]);
    prof.style.setProperty("--c2", a.paint[1]);
    prof.innerHTML = `
      <div class="p-bar">
        <a href="#" class="p-close" aria-label="Back to all guests">← All guests</a>
        <div class="p-step">
          <a href="#/${prev.id}" aria-label="Previous: ${esc(prev.name)}">‹</a>
          <a href="#/${next.id}" aria-label="Next: ${esc(next.name)}">›</a>
        </div>
      </div>
      <div class="p-wrap">
        <div class="p-media">
          <div class="p-hero">
            <button type="button" data-photo="${hero.src}" data-w="${hero.w}" data-h="${hero.h}" data-caption="${esc(hero.alt)}" data-credit="${esc(hero.credit)}">
              <img src="${hero.src}" width="${hero.w}" height="${hero.h}" alt="${esc(hero.alt)}" data-hero="${a.id}">
            </button>
          </div>
          <p class="p-credit">Photo: ${hero.credit}</p>
        </div>
        <article>
          <h2 class="p-name" id="p-name">${paint(a.name, fit(a.name))}</h2>
          <p class="p-role">${a.role}</p>
          <p class="p-lead">${a.lead}</p>
          <dl class="p-facts">
            ${a.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
            <div><dt>On the tour</dt><dd>${tourFor(a.id)}</dd></div>
            <div><dt>Start with</dt><dd><button type="button" data-video="${a.start.id}" data-title="${esc(plain(a.name + ": " + a.start.label))}">${a.start.label}</button></dd></div>
          </dl>
          <div class="p-story">${a.story.map(p => `<p>${p}</p>`).join("")}</div>

          <h3 class="p-h">Watch</h3>
          <ul class="vids">
            ${a.videos.map(v => `<li><button type="button" class="vid" data-video="${v.id}" data-title="${esc(v.title)}">
              <span class="thumb"><img src="${thumb(v.id)}" alt="" loading="lazy"><svg class="play" aria-hidden="true"><use href="#play"/></svg><span class="len">${v.len}</span></span>
              <strong>${esc(v.title)}</strong><span class="by">${esc(v.by)}</span>
            </button></li>`).join("")}
          </ul>

          ${a.photos.length > 1 ? `<h3 class="p-h">Photos</h3>
          <ul class="p-photos">
            ${a.photos.map(p => `<li><button type="button" data-photo="${p.src}" data-w="${p.w}" data-h="${p.h}" data-caption="${esc(p.alt)}" data-credit="${esc(p.credit)}" aria-label="View photo: ${esc(p.alt)}">
              <img src="${p.src}" width="${p.w}" height="${p.h}" alt="" loading="lazy"></button></li>`).join("")}
          </ul>` : ""}

          <h3 class="p-h">Find ${a.find || (a.id === "baalti" ? "them" : a.id === "kampai" || a.id === "parimal-shais" ? "him" : "her")}</h3>
          <div class="p-links">${a.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join("")}</div>

          <a class="p-next" href="#/${next.id}" style="--n1:${next.paint[0]};--n2:${next.paint[1]}">
            <small>${next.headliner ? "The headliner" : "Next guest"}</small>${paint(next.name, fit(next.name))}
          </a>
        </article>
      </div>`;
  }

  // Run a view transition, but never let it hang: if the page can't paint (a background tab), skip the animation and swap anyway.
  function morph(swap) {
    const t = document.startViewTransition(swap), guard = setTimeout(() => t.skipTransition(), 700);
    t.updateCallbackDone.then(() => clearTimeout(guard), () => clearTimeout(guard));
    t.ready.catch(() => {});
    return t;
  }

  function setHeroName(img, on) { if (img) img.style.viewTransitionName = on ? "hero" : ""; }

  function open(id) {
    const a = byId[id];
    if (!a) return close();
    const first = prof.hidden;
    const swap = () => {
      setHeroName($(`.card img[data-hero="${id}"]`), false);
      renderProfile(a);
      prof.hidden = false;
      home.inert = true; // keep keyboard and screen readers inside the open profile
      document.body.classList.add("locked");
      prof.scrollTop = 0;
      if (first) setHeroName($(".p-hero img"), true);
      document.title = `${a.name}: Fred again.. in India`;
      $(".p-close", prof)?.focus({ preventScroll: true });
    };
    if (first) lastFocus = document.activeElement;
    if (first && !reduce && !document.hidden && document.startViewTransition) {
      setHeroName($(`.card img[data-hero="${id}"]`), true);
      const t = morph(swap), done = () => setHeroName($(".p-hero img"), false);
      t.finished.then(done, done);
    } else swap();
    current = id;
  }

  function close() {
    if (prof.hidden) return;
    const id = current;
    const swap = () => {
      setHeroName($(".p-hero img"), false);
      prof.hidden = true;
      prof.innerHTML = "";
      home.inert = false;
      document.body.classList.remove("locked");
      document.title = "Fred again.. in India: the special guests";
      const card = $(`.card img[data-hero="${id}"]`);
      if (card) { card.closest(".card").scrollIntoView({ block: "center" }); setHeroName(card, true); }
      // Focus goes back to the card that opened the profile, once the page behind is usable again.
      ($(`.card a[href="#/${id}"]`) || lastFocus)?.focus?.({ preventScroll: true });
    };
    if (!reduce && !document.hidden && document.startViewTransition) {
      setHeroName($(".p-hero img"), true);
      const t = morph(swap), done = () => setHeroName($(`.card img[data-hero="${id}"]`), false);
      t.finished.then(done, done);
    } else swap();
    current = null;
  }

  // How many profile steps since the home page, so "All guests" can go back instead of piling up history.
  let depth = 0;
  function route(e) {
    for (const d of document.querySelectorAll("dialog[open]")) d.close();
    const m = location.hash.match(/^#\/([\w-]+)/);
    const known = history.state && typeof history.state.d === "number";
    if (m) {
      // Back/forward lands on an entry that already knows its depth; a new link click adds one.
      depth = known ? history.state.d : (e ? depth + 1 : 0);
      if (!known) history.replaceState({ d: depth }, "", location.href);
      open(m[1]);
    } else { depth = 0; close(); }
  }
  function goHome() {
    if (depth > 0) history.go(-depth);
    else { history.replaceState("", "", location.pathname + location.search); close(); }
  }
  addEventListener("hashchange", route);
  route();

  // The "All guests" link clears the hash without jumping the page.
  prof.addEventListener("click", e => {
    if (e.target.closest(".p-close")) { e.preventDefault(); goHome(); }
  });

  // ---------- Video player ----------
  const player = $("#player"), frame = $(".player-frame", player);
  function playVideo(id, title) {
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    $(".player-title", player).textContent = title;
    $(".player-yt", player).href = `https://www.youtube.com/watch?v=${id}`;
    player.showModal();
  }
  player.addEventListener("close", () => { frame.innerHTML = ""; });
  $(".player-close").addEventListener("click", () => player.close());

  // ---------- Photo viewer ----------
  const viewer = $("#viewer");
  function viewPhoto(b) {
    const img = $("img", viewer);
    img.src = b.dataset.photo; img.width = b.dataset.w; img.height = b.dataset.h;
    img.alt = b.dataset.caption;
    $(".viewer-caption", viewer).innerHTML = `${esc(b.dataset.caption)}<small>Photo: ${esc(b.dataset.credit)}</small>`;
    viewer.showModal();
  }
  $(".viewer-close").addEventListener("click", () => viewer.close());
  for (const d of [player, viewer]) d.addEventListener("click", e => { if (e.target === d) d.close(); });

  document.addEventListener("click", e => {
    const v = e.target.closest("[data-video]");
    if (v) { e.preventDefault(); return playVideo(v.dataset.video, v.dataset.title); }
    const p = e.target.closest("[data-photo]");
    if (p) { e.preventDefault(); viewPhoto(p); }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !prof.hidden && !player.open && !viewer.open) goHome();
    if (!prof.hidden && !player.open && !viewer.open && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !e.target.closest("input,textarea")) {
      const i = A.findIndex(a => a.id === current);
      const n = A[(i + (e.key === "ArrowRight" ? 1 : -1) + A.length) % A.length];
      location.hash = `#/${n.id}`;
    }
  });
})();
