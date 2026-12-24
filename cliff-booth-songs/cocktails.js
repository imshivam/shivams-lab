(() => {
  const MOODS = [["", "Anything"], ["rum", "Rum"], ["tequila", "Tequila"], ["gin", "Gin"], ["banana", "Banana"], ["coconut", "Coconut"], ["pineapple", "Pineapple"]];
  const $ = (s) => document.querySelector(s);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const drinks = BARS.flatMap((b) => b.drinks);

  const recipe = (d) => d.make ? `<div class="make"><table><caption>${d.src ? "How to make it" : "A way to make it"}</caption><tbody>${d.make.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table>
      <p>${esc(d.how)}</p><p class="note">${d.src
        ? `Recipe: <a href="${d.src[1]}">${esc(d.src[0])}</a>${d.srcNote ? ", " + esc(d.srcNote) : ""}.`
        : "The film gives no amounts. These are our own starting point and haven’t been tested."}</p></div>` : "";
  const row = (d) => `<li class="drink${d.big ? " big-drink" : ""}${d.card ? ` card c${d.card}` : ""}" id="${d.id}">
    <figure><img src="img/drinks/${d.id}.webp" width="${PHOTOS[d.id].w}" height="${PHOTOS[d.id].h}" alt="${esc(d.shot[0].toUpperCase() + d.shot.slice(1))}" loading="lazy"><figcaption>Pictured: ${esc(d.shot)}</figcaption></figure>
    <div class="body"><h3>${esc(d.name)}</h3><p class="scene">${esc(d.scene)}</p>
      ${d.in ? `<p class="scene"><b>In the film:</b> ${esc(d.in)}</p>` : ""}${recipe(d)}
      ${d.song ? `<a class="more" href="./#${d.song[0]}">Playing: ${esc(d.song[1])}</a>` : ""}</div></li>`;

  $("#bars").innerHTML = BARS.map((b) => `<section class="chapter">
    ${b.img ? `<figure><img src="img/${b.img}.webp" width="1200" height="500" alt="${esc(b.alt)}" loading="lazy"><figcaption>${esc(b.cap)}</figcaption></figure>` : ""}
    <h2>${esc(b.title)}</h2><p class="lede">${esc(b.lede)}</p><ol class="shelf">${b.drinks.map(row).join("")}</ol>${b.after ? `<p class="lede after">${esc(b.after)}</p>` : ""}</section>`).join("");
  $("#credits").innerHTML = drinks.map((d) => { const p = PHOTOS[d.id]; return `<li>${esc(d.name)}: <a href="${esc(p.page)}">${esc(p.by)}</a>, <a href="${esc(p.licurl)}">${esc(p.lic)}</a></li>`; }).join("");

  const rows = drinks.map((d) => document.getElementById(d.id)), moods = $("#moods"), title = $("#now-title"), by = $("#now-by");
  moods.innerHTML = MOODS.map(([k, n]) => `<button type="button" data-mood="${k}" aria-pressed="${!k}">${n}</button>`).join("");
  let mood = "", last = -1, held = 0;
  const show = (i) => {
    title.textContent = i < 0 ? "What are you in the mood for?" : drinks[i].name;
    title.classList.toggle("ask", i < 0);
    by.textContent = i < 0 ? "" : BARS.find((b) => b.drinks.includes(drinks[i])).title;
  };
  const find = () => {
    if (Date.now() < held) return;
    let best = -1;
    rows.forEach((r, i) => { if (!r.hidden && r.getBoundingClientRect().top <= innerHeight * 0.55) best = i; });
    show(best);
  };
  const filter = (m) => {
    mood = m;
    drinks.forEach((d, i) => { rows[i].hidden = !!m && !d.tags.includes(m); });
    document.querySelectorAll("#bars .chapter").forEach((s) => { s.hidden = !s.querySelector(".drink:not([hidden])"); });
    moods.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mood === m));
    document.body.classList.toggle("filtered", !!m);
  };
  moods.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    filter(b.dataset.mood);
    b.scrollIntoView({ block: "nearest", inline: "center" });
    $("main").scrollIntoView({ block: "start" });
    find();
  });
  $("#pick").addEventListener("click", (e) => {
    const from = drinks.map((d, i) => i).filter((i) => !rows[i].hidden && i !== last);
    last = from[Math.floor(Math.random() * from.length)];
    const b = e.currentTarget;
    b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
    held = Date.now() + 1200;
    show(last);
    rows[last].scrollIntoView({ block: "center" });
    rows.forEach((r, i) => r.classList.toggle("picked", i === last));
  });
  let queued = false;
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; find(); }); } }, { passive: true });
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "center", behavior: "instant" });
  find();
})();
