{
const LIVE_URL = "https://claude.ai/artifact/LjH5tpH15SuGJNp1EJbGpq";
const $ = id => document.getElementById(id);
const CRAFTS = [
  { id: "drawing", name: "Drawing", kind: "svg", verb: "Draw it", part: "shapes",
    how: "Claude writes a list of shapes, with a position and colour for each. It never paints a pixel. Drag Build-up back to watch the picture arrive, shape by shape.",
    slip: "It draws from description, without seeing the page. Buildings and landscapes hold up. Hands, faces and anything seen from an odd angle often don't." },
  { id: "music", name: "Music", kind: "music", verb: "Compose it",
    how: "Claude writes notes as numbers: when each starts, how high it is and how long it lasts. This page plays them, so you can change the speed, key or mood of the same tune.",
    slip: "It can't hear what it wrote. Harmony is usually sound. A tune you'd still hum tomorrow is much rarer." },
  { id: "writing", name: "Writing", kind: "text", verb: "Write it", part: "words", opt: "Form", opts: [["haiku", "Haiku"], ["verse", "Rhyme"], ["story", "Story"], ["scene", "Film scene"]],
    how: "Claude writes from left to right, choosing each piece of text from everything before it. Drag Build-up to read it in that order.",
    slip: "It's fluent, so weak ideas can sound finished. Left alone, it leans on familiar images and neat endings. It can also miscount syllables." },
  { id: "poster", name: "Poster", kind: "svg", verb: "Design it", part: "shapes", opt: "Style", opts: [["swiss", "Swiss"], ["punk", "Punk"], ["quiet", "Quiet"]],
    how: "The same method as a drawing, with letters added. Naming a style changes everything: the grid, the type, the colours and even the words.",
    slip: "It guesses how wide letters are, so type can bump or run off the edge. It knows famous styles far better than new ones." },
  { id: "motion", name: "Motion", kind: "code", verb: "Animate it",
    how: "Claude writes a small program that redraws the whole picture many times a second. Nothing is filmed or stored, so it never has to end.",
    slip: "It can't watch the result. Water, rain and patterns come out well. A person walking, or good comic timing, is hard." },
  { id: "space", name: "3D", kind: "space", verb: "Build it", part: "solids",
    how: "Claude places simple solids in space: boxes, balls, cones and tubes. Drag the scene to turn it, or pull it apart to see what it's made of.",
    slip: "It works out positions in its head, so parts sometimes float or poke through each other. Soft, organic shapes are out of reach this way." },
  { id: "game", name: "Game", kind: "code", verb: "Make the game",
    how: "Claude writes the rules as well as the picture: what moves, what scores and when you lose. Play it here with a finger or the mouse.",
    slip: "It has never played it. The rules usually work, but whether it's fun or fair is a guess, so play it and ask for a change." },
  { id: "screen", name: "App screen", kind: "html", verb: "Design it",
    how: "Claude writes the code a website is made of, so this is a working screen and not a picture. Press things, then change the width.",
    slip: "It looks finished straight away, which hides weak thinking. It fills gaps with likely content, and knows nothing about your real users." },
];
const store = { get() { try { return JSON.parse(localStorage.getItem("creative-playground") || "[]"); } catch { return []; } }, set(v) { try { localStorage.setItem("creative-playground", JSON.stringify(v)); return true; } catch { return false; } } };
const mine = store.get().filter(i => i && typeof i.text === "string" && i.pieces);
const saved = IDEAS.map(i => ({ ...i, pieces: Object.fromEntries(Object.entries(i.pieces).map(([k, v]) => [k, [v]])) }));
for (const i of saved) for (const [k, v] of Object.entries(mine.find(m => m.id === i.id)?.pieces || {})) i.pieces[k] = [...(i.pieces[k] || []), ...v];
let ideas = [...saved, ...mine.filter(m => !saved.some(s => s.id === m.id))];
const keep = () => {
  const out = ideas.map(i => { const base = IDEAS.find(b => b.id === i.id); return { id: i.id, text: i.text, pieces: Object.fromEntries(Object.entries(i.pieces).map(([k, v]) => [k, base?.pieces[k] ? v.slice(1) : v]).filter(([, v]) => v.length)) }; }).filter(i => Object.keys(i.pieces).length);
  while (!store.set(out) && out.length > 1) out.shift();
};
let idea = ideas[0], craft = CRAFTS[0], live = false, now = null, raw = false, busy = null, at = {}, choice = { writing: "haiku", poster: "swiss" };
const key = () => craft.opts ? `${craft.id}:${choice[craft.id]}` : craft.id;
const list = () => idea.pieces[key()] || [];
const spot = () => `${idea.id}/${key()}`;
const piece = () => { const l = list(); return l[Math.min(at[spot()] ?? l.length - 1, l.length - 1)]; };
const btn = (text, fn, attrs = {}) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = fn; for (const k in attrs) b.setAttribute(k, attrs[k]); return b; };

function slider(id, name, min, max, step, value, show, fn) {
  const l = document.createElement("label"), s = document.createElement("span"), o = document.createElement("output"), r = document.createElement("input");
  l.className = "knob"; Object.assign(r, { type: "range", id: "k-" + id, min, max, step }); r.value = value; s.append(name, o); l.append(s, r);
  const put = () => { o.textContent = show(+r.value); r.setAttribute("aria-valuetext", o.textContent); }; put();
  r.oninput = () => { put(); fn(+r.value); }; $("knobs").append(l);
}
function group(name, items, on, fn, many) {
  const d = document.createElement("div"), s = document.createElement("span"), o = document.createElement("div");
  d.className = "knob"; s.textContent = name; o.className = "opts"; o.setAttribute("role", "group"); o.setAttribute("aria-label", name);
  for (const [v, text] of items) o.append(btn(text, e => { fn(v, e.currentTarget); if (!many) for (const b of o.children) b.setAttribute("aria-pressed", b === e.currentTarget); }, { "aria-pressed": on(v) }));
  d.append(s, o); $("knobs").append(d);
}

function show() {
  now?.end(); now = null;
  const el = $("stage"), src = piece(); el.replaceChildren(); el.className = ""; $("knobs").replaceChildren();
  document.body.dataset.craft = craft.id;
  $("idea").textContent = idea.text; $("how").textContent = craft.how; $("slip").textContent = craft.slip;
  $("ideas").replaceChildren(...ideas.map(i => btn(i.text.length > 34 ? i.text.slice(0, 32) + "…" : i.text, () => { stopMaking(); idea = i; $("ideatext").value = i.text; status(""); go(); }, { "aria-pressed": i === idea })));
  $("crafts").replaceChildren(...CRAFTS.map(c => btn(c.name, () => { stopMaking(); craft = c; raw = false; status(""); go(); }, { "aria-current": c === craft })));
  for (const [box, on] of [["crafts", "[aria-current=true]"], ["ideas", "[aria-pressed=true]"]]) { const b = $(box), x = b.querySelector(on); if (x) b.scrollLeft = x.offsetLeft - b.offsetLeft - (b.clientWidth - x.offsetWidth) / 2; }
  if (craft.opts) group(craft.opt, craft.opts, v => v === choice[craft.id], v => { stopMaking(); choice[craft.id] = v; status(""); show(); });
  $("raw").hidden = !src; $("raw").setAttribute("aria-pressed", raw);
  controls();
  if (!src) { el.className = "plain blank"; const p = el.appendChild(document.createElement("p")); p.className = "empty"; p.textContent = live ? `Nothing here yet. Press ${craft.verb}.` : "This one was made in Claude. Open the page there to add to it."; return; }
  if (raw) { const p = el.appendChild(document.createElement("pre")); p.tabIndex = 0; p.textContent = typeof src === "string" ? src : JSON.stringify(src, null, 1).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (m, x) => `[${x.replace(/\s+/g, " ")}]`); return; }
  const set = { alt: `${craft.name}: ${idea.text}` }, up = k => now?.update(k);
  try {
    if (craft.part) {
      const n = set.build = Stage.parts(craft.kind, src);
      slider("build", "Build-up", 0, n, 1, n, v => `${v} of ${n} ${craft.part}`, v => { set.build = v; up(); });
    }
    if (craft.kind === "svg") el.className = "plain";
    if (craft.id === "motion" || craft.id === "game") {
      set.speed = craft.id === "motion" && matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1; set.amount = 1;
      slider("speed", "Speed", 0, 2, .1, set.speed, v => v ? `${v.toFixed(1)}×` : "Paused", v => { set.speed = v; up(); });
      if (craft.id === "motion") slider("amount", "How much", 0, 2, .1, 1, v => `${Math.round(v * 100)}%`, v => { set.amount = v; up(); });
    }
    if (craft.id === "screen") { el.className = "plain"; set.width = 390; slider("width", "Width", 320, 700, 10, 390, v => `${v} pixels`, v => { set.width = v; up(); }); }
    if (craft.id === "space") {
      set.apart = 0; set.light = .62;
      slider("apart", "Pull apart", 0, 1, .01, 0, v => `${Math.round(v * 100)}%`, v => set.apart = v);
      slider("light", "Time of day", 0, 1, .01, .62, v => { const m = Math.round((6 + v * 12) * 4) * 15; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }, v => set.light = v);
    }
    if (craft.id === "music") {
      Object.assign(set, { tempo: src.bpm, key: 0, mood: src.mood, mute: new Set() });
      slider("tempo", "Speed", 40, 200, 1, src.bpm, v => `${v} beats a minute`, v => now.play.tempo(v));
      slider("key", "Key", -7, 7, 1, 0, v => v ? `${Math.abs(v)} ${Math.abs(v) === 1 ? "step" : "steps"} ${v > 0 ? "higher" : "lower"}` : "As written", v => set.key = v);
      group("Mood", [["bright", "Bright"], ["wistful", "Wistful"], ["dark", "Dark"]], v => v === set.mood, v => set.mood = v);
      group("Instruments", src.tracks.map((t, i) => [i, t.name]), () => true, (i, b) => { set.mute.has(i) ? set.mute.delete(i) : set.mute.add(i); b.setAttribute("aria-pressed", !set.mute.has(i)); }, true);
      const play = Music.mount(el, src, set); now = { play, update() {}, end: play.end };
    } else now = Stage.mount(craft.kind, el, src, set, broke);
  } catch (e) { broke(e.message); }
}
function broke(m) { status(live ? `This one has a fault: ${m}. Ask for a change, such as “fix the fault”.` : `This one couldn't be shown: ${m}`); }
function status(t) { $("status").textContent = t; }

function controls() {
  const l = list(), typed = $("ideatext").value.trim(), fresh = live && typed && typed !== idea.text;
  $("idea").hidden = live; $("typed").hidden = !live;
  $("make").hidden = !live; $("make").disabled = !busy && !typed;
  $("make").textContent = busy ? "Stop" : fresh || !l.length ? craft.verb : "Try another";
  $("change").hidden = !live || !l.length || fresh || !!busy;
  $("versions").hidden = l.length < 2 || !!busy;
  if (l.length > 1) { const i = Math.min(at[spot()] ?? l.length - 1, l.length - 1); $("vlabel").textContent = `Version ${i + 1} of ${l.length}`; $("older").disabled = i === 0; $("newer").disabled = i === l.length - 1; }
}
const step = d => { const n = list().length; at[spot()] = Math.max(0, Math.min(n - 1, (at[spot()] ?? n - 1) + d)); status(""); show(); };
$("older").onclick = () => step(-1); $("newer").onclick = () => step(1);
$("raw").onclick = () => { raw = !raw; show(); };

function stopMaking() { busy?.abort(); busy = null; }
async function make(change) {
  if (busy) { stopMaking(); status("Stopped."); return controls(); }
  const typed = $("ideatext").value.trim(); if (!typed) return;
  const target = typed === idea.text ? idea : { id: "own-" + Date.now().toString(36), text: typed, pieces: {} };
  const k = key(), ctl = busy = new AbortController(), before = change ? piece() : null, name = `${target.id}/${k}`;
  status("Thinking…"); controls();
  try {
    const got = await Live.make({ craft: craft.id, kind: craft.kind, opt: choice[craft.id], idea: typed, before, change, signal: ctl.signal, onText: n => { if (busy === ctl) status(`Writing… ${n.toLocaleString("en-GB")} characters so far`); } });
    if (!got || busy !== ctl) return;
    busy = null;
    if (!ideas.includes(target)) ideas.push(target);
    (target.pieces[k] ||= []).push(got); if (target.pieces[k].length > 12) target.pieces[k].splice(1, 1);
    delete at[name]; idea = target; raw = false; $("changetext").value = ""; keep(); status(""); go();
  } catch (e) { if (busy === ctl) { busy = null; status(e.message); controls(); } }
}
$("make").onclick = () => make();
$("changego").onclick = () => { const v = $("changetext").value.trim(); if (v) make(v); else $("changetext").focus(); };
$("changetext").onkeydown = e => { if (e.key === "Enter" && !e.isComposing) $("changego").click(); };
$("ideatext").oninput = controls;
$("ideatext").onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (!busy) make(); } };

const slug = () => `${idea.id}-${craft.id}`;
function go() { const h = "#" + slug(); if (location.hash !== h) history.replaceState(null, "", h); show(); }
function read() { const h = location.hash.slice(1), c = CRAFTS.find(x => h.endsWith("-" + x.id)), i = c && ideas.find(x => x.id === h.slice(0, -c.id.length - 1)); if (i) { idea = i; craft = c; } $("ideatext").value = idea.text; }
addEventListener("hashchange", () => { stopMaking(); read(); show(); });
read(); show();
const typedNow = () => ({ idea: $("ideatext").value, change: $("changetext").value });
window.claude?.hot?.snapshot?.(typedNow);
const back = window.claude?.hot?.data;
Live.ready.then(ok => {
  live = ok;
  if (ok && typeof back?.idea === "string") { $("ideatext").value = back.idea; $("changetext").value = back.change || ""; }
  if (!ok && LIVE_URL) { $("own").hidden = false; const a = document.createElement("a"); a.href = LIVE_URL; a.textContent = "Use your own idea in Claude"; $("own").append(a, ". That version is private to Shivam."); }
  if (ok) show();
});
}
