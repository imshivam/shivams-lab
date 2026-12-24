(() => {
  const HOW = { radio: "On the radio.", room: "On speakers.", scene: "Over the scene.", screen: "On screen.", score: "Score." };
  const ICON = {
    screen: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M9 2l3 4 3-4"/>',
    score: '<path d="M2 12h13M15 12c3 0 5-2 6-5v10c-1-3-3-5-6-5M6 12v3a3 3 0 0 0 6 0v-3M7 9v3M9.5 9v3M12 9v3"/>',
    room: '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="15" r="3.6"/><circle cx="12" cy="7" r="1.4"/>',
    scene: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    radio: '<rect x="2" y="8" width="20" height="12" rx="2"/><path d="M6 8l11-5"/><circle cx="8" cy="14" r="2.6"/><path d="M14 12h5M14 16h5"/>'
  };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5.2v13.6L19 12z"/><path class="i-pause" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
  const END = 143 * 60;
  const $ = (s) => document.querySelector(s);
  const secs = (t) => t.split(":").reduce((a, b) => a * 60 + +b, 0);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // Pieces without a published time sit evenly between their timed neighbours on the dial.
  const cues = CHAPTERS.flatMap((c) => c.cues);
  cues.forEach((c, i) => {
    if (c.t) { c.at = secs(c.t); return; }
    let a = i, b = i;
    while (a >= 0 && !cues[a].t) a--;
    while (b < cues.length && !cues[b].t) b++;
    const from = secs(cues[a].t), to = b < cues.length ? secs(cues[b].t) : END;
    c.at = from + ((to - from) * (i - a)) / (b - a);
  });

  const isSong = (c) => c.how !== "score" && !/unnamed|jingles/i.test(c.by || "");

  // Songs get their own link (#sexything). A song that plays twice keeps it for the first time.
  const first = (c, i) => (c.id && cues.findIndex((x) => x.id === c.id) === i ? c.id : `cue-${i}`);

  const row = (c, i) => {
    const m = c.id && MUSIC[c.id], score = c.how === "score" && !c.id;
    const pic = m
      ? `<button type="button" class="art" data-i="${i}" aria-label="Play a preview of ${esc(c.title)}"><img src="${m.art}" alt="" width="400" height="400" loading="lazy">${PLAY}</button>`
      : `<div class="plain"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[c.how]}</svg></div>`;
    const by = c.by ? `<p class="by">${esc(c.by)}${c.year ? ", " + c.year : ""}</p>` : "";
    return `<li class="cue${c.big ? " big" : ""}${score ? " score-row" : ""}${isSong(c) ? "" : " is-score"}" id="${first(c, i)}" style="--c:var(--${c.how})">
      <div class="time">${c.t || ""}</div>${pic}
      <div class="body"><h3>${esc(c.title)}</h3>${by}
        <p class="scene"><span class="how">${HOW[c.how]}</span> ${esc(c.scene)}</p>
        ${c.extra ? `<p class="extra">${esc(c.extra)}</p>` : ""}${c.note ? `<p class="note">${esc(c.note)}</p>` : ""}
        ${m ? `<a class="more" href="${m.link}" target="_blank" rel="noopener">Hear it all on Apple Music</a>` : ""}</div></li>`;
  };
  let n = 0;
  $("#film").innerHTML = CHAPTERS.map((ch, k) => `<section class="chapter">
    <figure><img src="img/${ch.img}.webp" width="1200" height="499" alt="${esc(ch.alt)}" ${k ? 'loading="lazy"' : ""}><figcaption>${esc(ch.cap)}</figcaption></figure>
    <h2>${esc(ch.title)}</h2>${ch.drinks ? `<p class="lede"><a href="cocktails.html#${ch.drinks[0]}">${esc(ch.drinks[1])}</a></p>` : ""}<ol>${ch.cues.map((c) => row(c, n++)).join("")}</ol></section>`).join("");

  // The dial
  const seek = $("#seek"), needle = $("#needle"), play = $("#play"), rows = [...document.querySelectorAll(".cue")];
  seek.max = END;
  $("#ticks").innerHTML = cues.map((c) => `<i class="${c.big ? "b" : c.id ? "" : "s"}${isSong(c) ? "" : " is-score"}" style="left:${(c.at / END) * 100}%"></i>`).join("");
  const audio = new Audio();
  audio.preload = "none";
  let here = -1, playing = -1, dragging = false;

  const showNow = () => {
    const c = cues[playing >= 0 ? playing : here];
    $("#now-title").textContent = c.title;
    $("#now-by").textContent = c.by || "Film score";
    play.disabled = !(c.id && MUSIC[c.id]);
    play.classList.toggle("playing", playing >= 0);
    play.setAttribute("aria-label", `${playing >= 0 ? "Pause" : "Play a preview of"} ${c.title}`);
    document.querySelectorAll(".art").forEach((b) => b.classList.toggle("playing", +b.dataset.i === playing));
  };
  const tune = (i) => {
    if (i === here) return;
    here = i;
    const c = cues[i];
    needle.style.left = (c.at / END) * 100 + "%";
    if (!dragging) seek.value = c.at;
    $("#clock").textContent = c.t || "";
    seek.setAttribute("aria-valuetext", c.t ? `${c.title}, ${c.t}` : c.title);
    showNow();
  };
  const find = () => {
    if (dragging) return;
    const line = innerHeight * 0.42;
    let best = 0;
    for (let i = 0; i < rows.length; i++) {
      if (!rows[i].offsetParent) continue;
      if (rows[i].getBoundingClientRect().top <= line) best = i; else break;
    }
    tune(best);
  };
  let queued = false;
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; find(); }); } }, { passive: true });
  addEventListener("resize", find);

  let settle;
  seek.addEventListener("input", () => {
    dragging = true;
    let best = 0;
    cues.forEach((c, i) => { if (rows[i].offsetParent && Math.abs(c.at - seek.value) < Math.abs(cues[best].at - seek.value)) best = i; });
    tune(best);
    rows[best].scrollIntoView({ block: "start", behavior: "instant" });
    clearTimeout(settle);
    settle = setTimeout(() => { dragging = false; }, 250);
  });

  const stop = () => { audio.pause(); playing = -1; showNow(); };
  const toggle = (i) => {
    if (playing === i) return stop();
    playing = i;
    audio.src = MUSIC[cues[i].id].preview;
    audio.play().catch((e) => { if (e.name !== "AbortError") stop(); });
    showNow();
  };
  audio.addEventListener("ended", stop);
  play.addEventListener("click", () => toggle(playing >= 0 ? playing : here));
  $("#film").addEventListener("click", (e) => { const b = e.target.closest(".art"); if (b) toggle(+b.dataset.i); });
  document.querySelectorAll("[data-show]").forEach((b) => b.addEventListener("click", () => {
    document.body.classList.toggle("songs-only", b.dataset.show === "songs");
    document.querySelectorAll("[data-show]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    find();
  }));
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start", behavior: "instant" });
  find();
})();
