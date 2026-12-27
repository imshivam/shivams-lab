{
const LIVE_URL = "https://claude.ai/artifact/GhVggJm5z8kwA37E8crFj3";   // the live version, in Claude
const $ = (s, r = document) => r.querySelector(s);
// Build elements with text, never markup: everything Claude returns goes through here.
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "value" || k === "checked" || k === "disabled" || k === "hidden") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
};
const str = (v, n = 400) => (v == null ? "" : String(v)).slice(0, n);
const list = v => (Array.isArray(v) ? v : []);
const num = (v, d) => (Number.isFinite(+v) && v !== "" && v != null ? +v : d);

/* ---------- state: plain JSON, so a new version of the page can put it back ---------- */
let S = {
  text: {},
  words: { at: { phone: SCREENS.splitPhone, web: SCREENS.splitWeb }, past: [], view: "phone", brief: BRIEF },
  sketch: { strokes: null, html: SCREENS.plant },
  critique: { notes: NOTES, html: SCREENS.ticket, open: 0, fixed: false },
  answers: { blocks: ANSWERS[0].blocks, off: [], q: ANSWERS[0].q },
  form: { fields: FORMS[0].fields },
  assistant: { mode: "all", plan: PLANS[0], done: {} },
  log: {},
};
let picture = null;             // an uploaded screenshot; not kept across versions
let sample = null, canSee = false, dict = null, off = !window.claude?.use;

/* ---------- asking Claude ---------- */
const WHY = {
  not_granted: "Claude wasn't allowed to answer on this page. The saved examples still work.",
  sampling_disabled: "Claude isn't available for this account.",
  rate_limited: "You've reached a usage limit for now. Try again later.",
  session_expired: "Sign in to Claude again, then retry.",
  refused: "Claude declined that one. Try describing it differently.",
  invalid_json: "The answer came back in a shape the page couldn't read. Try again.",
  image_rejected: "That picture couldn't be read. Try a PNG or JPEG.",
  images_unavailable: "This view can't send pictures to Claude.",
};
let ctl = null, said = null;     // said: the last status line, so a redraw keeps it
async function ask(id, prompt, { json, images, onText, wait = "Claude is thinking…", busy = "Claude is drawing…" } = {}) {
  ctl?.abort();
  const mine = ctl = new AbortController();
  const status = (t, bad) => { said = { id, t, bad }; $("#pill span").textContent = t; if (location.hash !== "#" + id) return; const s = $("#status"); if (s) { s.textContent = t; s.classList.toggle("bad", !!bad); } };
  const buttons = on => document.querySelectorAll("[data-live]").forEach(b => { b.disabled = on; });
  document.body.classList.add("busy"); if (innerWidth <= 820) $(".stage")?.scrollIntoView({ block: "start" });
  buttons(true); $("#stop") && ($("#stop").hidden = false); status(wait);
  S.log[id] = { sent: prompt + (images ? "\n\n[one picture attached]" : ""), got: "" };
  const opts = { signal: mine.signal, cache: false, images, onText: ({ text }) => { status(busy); onText?.(text); } };
  if (!images) delete opts.images;
  try {
    let out;
    if (json) { out = await sample.json(prompt, opts); S.log[id].got = JSON.stringify(out, null, 2); }
    else { const r = await sample(prompt, opts); out = r.text; S.log[id].got = out; if (r.truncated) { status("The answer was cut short. Ask for something simpler.", true); showLog(id); return null; } }
    status(""); showLog(id);
    return out;
  } catch (e) {
    if (e?.text) S.log[id].got = e.text;
    showLog(id);
    if (e?.code === "cancelled") { if (ctl === mine) status("Stopped."); }
    else status(WHY[e?.code] || "Something went wrong on the way to Claude. Try again.", true);
    return null;
  } finally {
    if (ctl === mine) { ctl = null; document.body.classList.remove("busy"); buttons(false); $("#stop") && ($("#stop").hidden = true); }
  }
}
const showLog = id => {
  if (location.hash !== "#" + id) return;
  const l = S.log[id];
  $("#sent").textContent = l?.sent || "Nothing yet. This is a saved example, so Claude hasn't been asked.";
  $("#got").textContent = l?.got || "Nothing yet.";
};

/* ---------- screens Claude writes: shown in a locked-down frame ---------- */
const shell = body => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}html{color-scheme:light}body{margin:0;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}button,input,select,textarea{font-family:inherit}</style></head><body><div id="r">${body}</div><script>addEventListener("click",function(e){if(e.target.closest("a"))e.preventDefault()});addEventListener("submit",function(e){e.preventDefault()});addEventListener("message",function(e){if(e.source===parent)document.getElementById("r").innerHTML=e.data})<\/script></body></html>`;
const clean = t => { const m = t.match(/```(?:html)?\s*([\s\S]*?)(?:```|$)/); t = m ? m[1] : t; const i = t.indexOf("<"); return i < 0 ? "" : t.slice(i); };
const observers = [];
function frame(html, kind, title) {
  const [w, h] = kind === "web" ? [1200, 800] : [390, 780];
  const f = el("iframe", { sandbox: "allow-scripts", title, width: w, height: h });
  f.srcdoc = shell(html);
  return { box: sized(f, w, h, kind), live: t => f.contentWindow?.postMessage(clean(t), "*"), set: t => { f.srcdoc = shell(t); } };
}
// Scale a fixed-size thing to the room it has.
function sized(inner, w, h, kind, halfWidth) {
  const box = el("div", { class: "box " + kind }, inner);
  const fit = () => {
    const room = $(".stage")?.clientWidth; if (!room) return;
    const wide = innerWidth > 820, pad = parseFloat(getComputedStyle($(".stage")).paddingLeft) * 2 + 16;
    let k = Math.min(1, (room - pad) / w);
    if (wide && kind === "phone") k = Math.min(k, Math.max(.6, (innerHeight - 170) / h));
    if (wide && box.closest(".pair") && room > 600) k = Math.min(k, (room - pad - 60) / 2 / w);
    box.style.width = w * k + "px"; box.style.height = h * k + "px";
    inner.style.transform = `scale(${k})`; box.dataset.k = k;
  };
  observers.push(fit); requestAnimationFrame(fit);
  return box;
}
addEventListener("resize", () => observers.forEach(f => f()));

const RULES = kind => `Reply with HTML only: one <style> block, then the markup, then at most one short <script>. No explanation.
- ${kind === "web" ? "It is a web page shown 1200 px wide and 800 px tall. Use the width: this is not a stretched phone screen." : "It is one phone screen, 390 px wide and 780 px tall. Leave 44 px clear at the top for the status bar."}
- Everything is inline. No external files, images, libraries or fonts. Draw pictures and icons as simple inline SVG, not emoji.
- Use real-sounding content, never placeholder text. The main controls must work when tapped.
- Text contrast is at least 4.5 to 1, tap areas are at least 44 px, and nothing scrolls sideways.
- Make one confident visual choice that comes from the subject, so it doesn't look like a template. One clear main action.
- Keep it under 160 lines.`;

/* ---------- small shared pieces ---------- */
const seg = (label, opts, cur, pick) => el("div", { class: "seg", role: "group", "aria-label": label }, opts.map(([v, t]) => el("button", { type: "button", "aria-pressed": String(v === cur), onclick: () => pick(v) }, t)));
function micFor(area) {
  if (!dict) return null;
  const b = el("button", { type: "button", class: "soft mic", "aria-pressed": "false" }, "Talk");
  let base = "", stopFns = [];
  const end = () => { b.setAttribute("aria-pressed", "false"); b.textContent = "Talk"; stopFns.forEach(f => typeof f === "function" && f()); stopFns = []; };
  const put = t => { area.value = (base + " " + t).trim(); area.dispatchEvent(new Event("input", { bubbles: true })); };
  b.onclick = () => {
    if (b.getAttribute("aria-pressed") === "true") { dict.stop(); return; }
    const p = dict.start();
    base = area.value = ""; b.setAttribute("aria-pressed", "true"); b.textContent = "Stop talking";
    stopFns = [dict.onPartial(({ text }) => put(text)), dict.onFinal(({ text }) => { put(text); base = area.value; }), dict.onState(({ state }) => { if (state === "idle") end(); })];
    p.catch(() => { end(); });
  };
  return b;
}
// The box you type or talk into, its button, and the saved examples under it.
function prompter(id, { label, button, rows = 3, value = "", run, examples = [], pick, current, extra }) {
  const area = el("textarea", { id: "t-" + id, rows, value: S.text[id] ?? value, oninput: e => { S.text[id] = e.target.value; } });
  const go = () => { if (!area.value.trim()) { area.focus(); return; } run(area.value.trim()); };
  const wrap = el("div", {}, el("label", { class: "q", for: "t-" + id }, label), area,
    off ? null : el("div", { class: "acts" }, el("button", { type: "button", class: "solid", "data-live": true, disabled: !sample || !!ctl, onclick: go }, button), micFor(area), extra));
  if (examples.length) wrap.append(el("div", { class: "try" }, el("p", {}, "Saved examples"), examples.map((q, i) => el("button", { type: "button", "aria-pressed": String(q === current), onclick: () => { ctl?.abort(); area.value = S.text[id] = q; delete S.log[id]; said = null; pick(i); } }, q))));
  return wrap;
}

/* ================= AI designs apps ================= */
const words = {
  id: "words", half: "a", name: "Words to a screen",
  line: "Describe an app and get a screen you can use.",
  short: "Describe an app, get a working screen",
  does: "It writes the code for the screen, so buttons and sums work. It isn't drawing a picture.",
  good: "Seeing an idea in a minute, and comparing directions before you open Figma.",
  bad: "You're vague. It fills every gap with its own guesses, and asking twice gives two different designs.",
  more: ["Nielsen Norman Group on AI prototyping", "https://www.nngroup.com/articles/ai-prototyping/"],
  draw(side, stage) {
    const s = S.words, again = () => show("words");
    let f = frame(s.at[s.view] || s.at.phone || s.at.web, s.view, "The screen Claude designed");
    const make = async (kind, prompt, brief, keep) => {
      const before = { ...s.at }, briefBefore = s.brief;
      if (s.view !== kind) { s.view = kind; f = frame("", kind, "The screen Claude designed"); $(".box", stage).replaceWith(f.box); }
      const out = await ask("words", prompt, { onText: t => f.live(t) });
      const html = out && clean(out);
      if (html) { s.past.push({ at: before, brief: briefBefore }); s.past = s.past.slice(-8); s.at = keep ? { ...before, [kind]: html } : { [kind]: html }; s.brief = brief; }
      else { s.view = before[kind] ? kind : Object.keys(before)[0]; }
      if (location.hash === "#words") again();
    };
    side.append(prompter("words", { label: "Describe an app", button: "Design it", value: BRIEF, run: v => make("phone", `Design one screen for this app: ${v}\n\n${RULES("phone")}`, v),
      examples: [BRIEF], current: s.brief === BRIEF && s.at.phone === SCREENS.splitPhone ? BRIEF : null, pick: () => { s.at = { phone: SCREENS.splitPhone, web: SCREENS.splitWeb }; s.brief = BRIEF; s.view = "phone"; again(); } }));
    if (!off) {
      const c = el("input", { class: "txt", id: "t-change", value: S.text.change || "", placeholder: "Make it feel like a paper receipt", oninput: e => { S.text.change = e.target.value; } });
      side.append(el("form", { class: "change", onsubmit: e => { e.preventDefault(); const v = c.value.trim(); if (!v || !sample || ctl) return; S.text.change = "";
        make(s.view, `Here is a screen you designed for this app: ${s.brief}\n\nChange it like this: ${v}\n\nKeep everything else the same.\n${RULES(s.view)}\n\nThe current screen:\n${s.at[s.view]}`, s.brief); } },
        el("label", { class: "q", for: "t-change" }, "Ask for a change"), c, el("div", { class: "acts" }, el("button", { class: "soft", "data-live": true, disabled: !sample || !!ctl }, "Change it"))));
    }
    stage.append(el("div", { class: "bar" },
      seg("Size", [["phone", "Phone"], ["web", "Web page"]], s.view, v => {
        if (v === s.view || ctl) return;
        if (s.at[v]) { s.view = v; again(); }
        else if (sample) { const from = s.view; make(v, `Here is a ${from === "phone" ? "phone screen" : "web page"} for this app: ${s.brief}\n\nRedesign it as a ${v === "phone" ? "phone screen" : "web page"}. Keep the same content, colours and character, and rethink the layout for the new size.\n${RULES(v)}\n\nThe current design:\n${s.at[from]}`, s.brief, true); }
      }),
      s.past.length ? el("button", { type: "button", onclick: () => { if (ctl) return; const p = s.past.pop(); s.at = p.at; s.brief = p.brief; if (!s.at[s.view]) s.view = Object.keys(s.at)[0]; again(); } }, "Undo") : null), f.box);
  },
};

/* a rough example sketch, in pen strokes */
const wob = (x, y) => [x + Math.sin(x * .13 + y * .07) * 3, y + Math.cos(x * .09 - y * .11) * 3];
const line = (...p) => { const o = []; for (let i = 0; i < p.length - 2; i += 2) for (let t = 0; t <= 1.001; t += .1) o.push(wob(p[i] + (p[i + 2] - p[i]) * t, p[i + 1] + (p[i + 3] - p[i + 1]) * t)); return o; };
const rect = (x, y, w, h) => line(x, y, x + w, y, x + w, y + h, x, y + h, x, y);
const ring = (x, y, r) => Array.from({ length: 26 }, (_, i) => wob(x + Math.cos(i / 4) * r, y + Math.sin(i / 4) * r));
const wave = (x, y, w, a = 5) => Array.from({ length: Math.round(w / 6) }, (_, i) => [x + i * 6, y + Math.sin(i * 1.5) * a]);
const SKETCH = [rect(22, 40, 346, 240), line(195, 250, 195, 150), ring(168, 130, 30), ring(224, 118, 34), line(160, 215, 230, 215, 218, 262, 172, 262, 160, 215), wave(24, 325, 220, 9),
  ring(80, 410, 36), ring(195, 410, 36), ring(310, 410, 36), wave(56, 470, 50), wave(171, 470, 50), wave(286, 470, 50), line(20, 515, 370, 515), wave(24, 545, 130), wave(290, 545, 70), line(20, 575, 370, 575), wave(24, 605, 160), wave(290, 605, 70), rect(24, 680, 342, 62), wave(140, 712, 110, 7)];

const sketch = {
  id: "sketch", half: "a", name: "Sketch to a screen",
  line: "Draw boxes and squiggles, and see them turned into a design.",
  short: "Draw boxes, get a design",
  does: "It looks at your drawing as a picture, works out what each shape is meant to be, then writes the screen.",
  good: "Controlling the layout. A drawing says where things go far better than a sentence does.",
  bad: "Shapes are ambiguous. A box could be a photo, a button or a field, so write a word inside it.",
  more: ["Nielsen Norman Group on giving AI tools clearer direction", "https://www.nngroup.com/articles/vague-prototyping/"],
  draw(side, stage) {
    const s = S.sketch; s.strokes ||= SKETCH.map(k => k.map(p => p.map(Math.round)));
    const c = el("canvas", { width: 780, height: 1560, role: "img", "aria-label": "Your sketch. Draw with a mouse, pen or finger." });
    c.style.width = "390px"; c.style.height = "780px";
    const g = c.getContext("2d");
    const paint = () => { g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, 390, 780); g.strokeStyle = "#111318"; g.lineWidth = 3; g.lineCap = g.lineJoin = "round";
      for (const k of s.strokes) { g.beginPath(); k.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); if (k.length === 1) g.lineTo(k[0][0] + .1, k[0][1]); g.stroke(); } };
    paint();
    const box = sized(c, 390, 780, "phone");
    const at = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 390), Math.round((e.clientY - r.top) / r.height * 780)]; };
    let cur = null;
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); cur = [at(e)]; s.strokes.push(cur); paint(); };
    c.onpointermove = e => { if (cur) { cur.push(at(e)); paint(); } };
    c.onpointerup = c.onpointercancel = () => { cur = null; };
    const f = frame(s.html || "", "phone", "The screen Claude made from the sketch");
    const run = async v => {
      if (!canSee) { $("#status").textContent = WHY.images_unavailable; return; }
      if (!s.strokes.length) { $("#status").textContent = "Draw something first."; return; }
      const blob = await new Promise(r => c.toBlob(r, "image/png"));
      const out = await ask("sketch", `The picture is a hand-drawn sketch of one phone screen${v ? ` for this: ${v}` : ". Work out what the app is from the drawing"}. Turn it into a finished design.\n- Keep the layout: every shape stays in the same place and at the same relative size.\n- Read any handwriting and use those words. Squiggles are text you should write.\n${RULES("phone")}`, { images: [blob], onText: t => f.live(t), wait: "Claude is looking at your sketch…" });
      if (out && clean(out)) s.html = clean(out);
      if (location.hash === "#sketch") f.set(s.html || "");
    };
    const area = prompter("sketch", { label: "What is it for?", button: "Turn it into a design", rows: 2, value: "A plant care app", run });
    side.append(area, off ? el("p", { class: "status" }, "You can draw here, but turning it into a design needs the live version.") : "");
    stage.append(el("div", { class: "pair" },
      el("figure", {}, el("figcaption", {}, "Your sketch"), box, el("div", { class: "bar" },
        el("button", { type: "button", onclick: () => { s.strokes.pop(); paint(); } }, "Undo"), el("button", { type: "button", onclick: () => { s.strokes = []; paint(); } }, "Clear"),
        el("button", { type: "button", onclick: () => { ctl?.abort(); s.strokes = null; s.html = SCREENS.plant; delete S.log.sketch; S.text.sketch = "A plant care app"; show("sketch"); } }, "Example"))),
      el("figure", {}, el("figcaption", {}, "Claude's design"), f.box)));
  },
};

const svgURL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(BAD);
const toBlob = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = el("canvas", { width: Math.round(i.naturalWidth * k), height: Math.round(i.naturalHeight * k) }), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); c.toBlob(b => b ? ok(b) : no(Error("blank")), "image/png"); }; i.onerror = no; i.src = src; });
const critique = {
  id: "critique", half: "a", name: "Critique a screen",
  line: "It points at what's wrong with a screen, then shows it fixed.",
  short: "Get a screen critiqued, then fixed",
  does: "It looks at a picture of the screen, pins its notes to the spots it means, and then redesigns the screen from those notes.",
  good: "Catching the basics early: contrast, unclear buttons, missing messages.",
  bad: "It can't see your users or your data. It can sound sure about small things, miss the big one, or drop a pin slightly off.",
  more: ["Nielsen Norman Group on the state of AI design tools", "https://www.nngroup.com/articles/ai-design-tools-update-2/"],
  draw(side, stage) {
    const s = S.critique, again = () => show("critique");
    const src = picture?.url || svgURL, w = picture?.w || 390, h = picture?.h || 780, kind = w > h ? "web" : "phone";
    const pick = i => { s.open = s.open === i ? -1 : i; again(); };
    if (!off) {
      const file = el("input", { type: "file", id: "file", accept: "image/png,image/jpeg,image/webp", hidden: true, onchange: e => {
        const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f), i = new Image();
        i.onload = () => { const k = (i.naturalWidth > i.naturalHeight ? 1200 : 390) / i.naturalWidth; picture = { url, w: i.naturalWidth * k, h: i.naturalHeight * k }; s.notes = []; s.html = ""; s.fixed = false; delete S.log.critique; again(); };
        i.onerror = () => { const n = $("#status"); n.textContent = WHY.image_rejected; n.classList.add("bad"); }; i.src = url; } });
      const run = async () => {
        if (!canSee) { $("#status").textContent = WHY.images_unavailable; return; }
        s.fixed = false;
        const out = await ask("critique", `The picture is a screen from an app or website. You are a senior product designer giving a kind, direct critique.\nReply with only a JSON array of the 3 to 5 most important problems, worst first. Each is {"x": number, "y": number, "title": string, "why": string, "fix": string}.\n- x and y are the centre of the problem, as percentages of the picture's width and height.\n- title is under 9 words and says what's wrong. why is one sentence about the effect on the person using it. fix is one sentence.\n- Only mention what you can see in the picture. Don't guess at things such as speed or behaviour.`, { json: true, images: [await toBlob(src)], wait: "Claude is looking at the screen…", busy: "Claude is writing notes…" });
        if (out) { s.notes = list(out).slice(0, 5).map(n => ({ x: Math.min(97, Math.max(3, num(n?.x, 50))), y: Math.min(98, Math.max(2, num(n?.y, 50))), title: str(n?.title, 120), why: str(n?.why), fix: str(n?.fix) })); s.html = ""; s.open = 0; if (location.hash === "#critique") again(); }
      };
      side.append(file, el("div", { class: "acts" }, el("button", { type: "button", class: "solid", onclick: () => file.click() }, "Use my screenshot"), el("button", { type: "button", class: "soft", "data-live": true, disabled: !sample || !!ctl, onclick: run }, "Critique it")));
      if (picture || s.notes !== NOTES) side.append(el("div", { class: "acts" }, el("button", { type: "button", class: "soft", onclick: () => { ctl?.abort(); picture = null; Object.assign(s, { notes: NOTES, html: SCREENS.ticket, open: 0, fixed: false }); delete S.log.critique; again(); } }, "Back to the example")));
    }
    side.append(el("div", { class: "notes" }, s.notes.map((n, i) => el("button", { type: "button", "aria-expanded": String(s.open === i), onclick: () => pick(i) }, el("i", {}, String(i + 1)), el("span", {}, el("b", {}, n.title), s.open === i ? [el("span", {}, n.why), el("span", {}, "Fix: " + n.fix)] : null)))));
    let box;
    if (s.fixed && s.html) box = frame(s.html, kind, "The fixed screen").box;
    else {
      const img = el("img", { src, alt: picture ? "Your screenshot" : "A train booking screen with several design problems", width: w, height: h }); img.style.maxWidth = "none";
      box = sized(img, w, h, kind);
      box.style.overflow = "visible"; img.style.borderRadius = "inherit";
      s.notes.forEach((n, i) => { const p = el("button", { type: "button", class: "pin", "aria-label": `Note ${i + 1}: ${n.title}`, "aria-pressed": String(s.open === i), onclick: () => pick(i) }, String(i + 1)); p.style.left = n.x + "%"; p.style.top = n.y + "%"; box.append(p); });
    }
    const fix = async v => {
      if (ctl || (v === "fixed") === s.fixed) return;
      if (v !== "fixed") { s.fixed = false; again(); return; }
      if (s.html) { s.fixed = true; again(); return; }
      if (!sample || !canSee) return;
      const f = frame("", kind, "The fixed screen"); box.replaceWith(f.box);
      const out = await ask("critique", `The picture is a screen from an app or website. Redesign it so these problems are fixed:\n${s.notes.map((n, i) => `${i + 1}. ${n.title}. ${n.fix}`).join("\n")}\n\nKeep its content, purpose and brand colours recognisable, and change nothing that isn't a problem.\n${RULES(kind)}`, { images: [await toBlob(src)], onText: t => f.live(t) });
      if (out && clean(out)) { s.html = clean(out); s.fixed = true; }
      if (location.hash === "#critique") again();
    };
    stage.append(s.notes.length ? seg("Version", [["before", "Before"], ["fixed", "Fixed"]], s.fixed ? "fixed" : "before", fix) : "", box);
  },
};

/* ================= AI inside apps ================= */
const PARTS = {
  steps: ["Steps", `{"type":"steps","title":string,"items":[{"title":string,"detail":string}]} for things done in order, 3 to 6 items`],
  checklist: ["Checklist", `{"type":"checklist","title":string,"items":[string]} for things to gather or tick off, 3 to 6 items`],
  compare: ["Comparison", `{"type":"compare","title":string,"a":string,"b":string,"rows":[[label,valueForA,valueForB]]} for weighing two options, 3 to 5 rows, values under 8 words`],
  choice: ["Choice", `{"type":"choice","title":string,"options":[{"label":string,"result":string}]} when the answer depends on one thing about the person, 2 to 4 options. The title is the question, result is what you'd tell them`],
  estimate: ["Calculator", `{"type":"estimate","title":string,"op":"add"|"multiply","base":number,"factor":number,"prefix":string,"suffix":string,"inputs":[{"label":string,"min":number,"max":number,"step":number,"value":number,"each":number}]} when the answer is a number that depends on amounts. With add, the result is base plus each value times its each. With multiply, it is factor times all the values. 1 to 4 inputs`],
  note: ["Short text", `{"type":"note","text":string} for one or two plain sentences`],
};
const PART = {
  steps: b => [el("ol", {}, list(b.items).slice(0, 8).map(i => el("li", {}, el("b", {}, str(i?.title ?? i)), i?.detail ? el("span", {}, str(i.detail)) : null)))],
  checklist: b => [el("ul", {}, list(b.items).slice(0, 10).map(i => el("li", {}, el("label", {}, el("input", { type: "checkbox" }), el("span", {}, str(i?.title ?? i))))))],
  compare: b => [el("table", {}, el("thead", {}, el("tr", {}, el("td", {}), el("th", { scope: "col" }, str(b.a, 40)), el("th", { scope: "col" }, str(b.b, 40)))), el("tbody", {}, list(b.rows).slice(0, 7).map(r => el("tr", {}, el("th", { scope: "row" }, str(list(r)[0], 60)), el("td", {}, str(list(r)[1], 160)), el("td", {}, str(list(r)[2], 160))))))],
  choice: b => { const out = el("p", { role: "status" }); const bs = list(b.options).slice(0, 5).map(o => el("button", { type: "button", "aria-pressed": "false", onclick: e => { bs.forEach(x => x.setAttribute("aria-pressed", String(x === e.currentTarget))); out.textContent = str(o?.result); } }, str(o?.label, 60))); return [el("div", { class: "opts" }, bs), out]; },
  estimate: b => {
    const ins = list(b.inputs).slice(0, 5).map(i => ({ min: num(i?.min, 0), max: num(i?.max, 100), step: Math.abs(num(i?.step, 1)) || 1, v: num(i?.value, num(i?.min, 0)), each: num(i?.each, 1), label: str(i?.label, 60) }));
    const out = el("output", {}), sum = () => { const r = b.op === "multiply" ? ins.reduce((t, i) => t * i.v, num(b.factor, 1)) : ins.reduce((t, i) => t + i.v * i.each, num(b.base, 0)); out.textContent = str(b.prefix, 6) + r.toLocaleString("en-GB", { maximumFractionDigits: Math.abs(r) < 100 ? 1 : 0 }) + str(b.suffix, 20); };
    const rows = ins.map((i, n) => { const v = el("b", {}, String(i.v)), id = "e" + n + Math.random().toString(36).slice(2, 7); return [el("label", { for: id }, el("span", {}, i.label), v), el("input", { id, type: "range", min: i.min, max: i.max, step: i.step, value: i.v, oninput: e => { i.v = +e.target.value; v.textContent = e.target.value; sum(); } })]; });
    rows.forEach(r => { const inp = r[1]; inp.value = ins[rows.indexOf(r)].v; });
    sum(); return [out, ...rows.flat()];
  },
  note: b => [el("p", {}, str(b.text, 600))],
};
const answers = {
  id: "answers", half: "b", name: "Answers you can use",
  line: "Ask a question. Instead of a wall of text, the app picks the right parts.",
  short: "Answers made of interface, not text",
  does: "You design the parts once. For each question, it chooses which to use and fills them in. It never draws the interface itself.",
  good: "Search, help and planning, where every question needs a different kind of answer.",
  bad: "The right part is missing. Turn some off below the phone and ask again to see it force the wrong one.",
  more: ["Nielsen Norman Group on generative UI", "https://www.nngroup.com/articles/generative-ui/"],
  draw(side, stage) {
    const s = S.answers, again = () => show("answers");
    const run = async q => {
      const on = Object.keys(PARTS).filter(k => !s.off.includes(k));
      if (!on.length) { $("#status").textContent = "Turn on at least one part first."; return; }
      const out = await ask("answers", `Someone using a phone app asked: ${q}\n\nAnswer using 1 to 3 interface parts. Reply with only a JSON array of parts, in the order they should appear. Pick the parts that suit the question best, and don't use a part just because it's there.\n\nThe parts you may use:\n${on.map(k => "- " + PARTS[k][1]).join("\n")}\n\nKeep every string short enough for a phone. Don't invent prices, opening times or other facts you can't be sure of.`, { json: true, busy: "Claude is choosing parts…" });
      if (out) { s.blocks = list(Array.isArray(out) ? out : out.parts || [out]).filter(b => b && on.includes(b.type)).slice(0, 4); s.q = q; if (location.hash === "#answers") again(); }
    };
    side.append(prompter("answers", { label: "Ask anything practical", button: "Ask", rows: 2, value: s.q, run, examples: ANSWERS.map(a => a.q), current: ANSWERS.find(a => a.blocks === s.blocks)?.q, pick: i => { s.blocks = ANSWERS[i].blocks; s.q = ANSWERS[i].q; again(); } }));
    const used = s.blocks.map(b => b.type);
    stage.append(el("div", { class: "app" }, el("h2", {}, s.q), s.blocks.length ? s.blocks.map(b => el("section", { class: "part " + b.type }, b.title ? el("h3", {}, str(b.title, 120)) : null, PART[b.type](b))) : el("p", { class: "empty" }, "None of the parts came back in a usable shape. Ask again.")),
      el("div", { class: "tray" }, el("p", {}, off ? "Parts it can use. Yellow ones are in this answer." : "Parts it can use. Yellow ones are in this answer. Tap one to turn it off, then ask again."), el("div", {}, Object.entries(PARTS).map(([k, [t]]) => el("button", { type: "button", class: used.includes(k) ? "used" : "", disabled: false, "aria-pressed": String(!s.off.includes(k)), onclick: e => { if (off) return; s.off = s.off.includes(k) ? s.off.filter(x => x !== k) : [...s.off, k]; e.currentTarget.setAttribute("aria-pressed", String(!s.off.includes(k))); } }, t)))));
  },
};

const FIELDS = [["problem", "What's wrong?"], ["room", "Where is it?"], ["since", "Since when?"], ["urgency", "How urgent is it?", ["Not urgent", "Soon", "Emergency"]], ["visit", "When can someone visit?"], ["access", "How do they get in?"]];
const form = {
  id: "form", half: "b", name: "Talk, don't fill in",
  line: "Say it in your own words and the form fills itself in.",
  short: "Say it messily, get a filled-in form",
  does: "It sorts what you said into the fields, and marks each one as said, guessed or missing.",
  good: "Long forms, and anyone who finds it easier to talk than to type.",
  bad: "It hides its guesses. If every field looked equally certain, you'd send a wrong one without noticing.",
  more: ["Google's guidebook on showing how sure AI is", "https://pair.withgoogle.com/chapter/explainability-trust/"],
  draw(side, stage) {
    const s = S.form, again = () => show("form");
    const run = async q => {
      const out = await ask("form", `Someone is reporting a repair to their landlord. This is what they said:\n"${q}"\n\nFill in the form. Reply with only a JSON object with these keys: ${FIELDS.map(f => f[0]).join(", ")}. Each value is {"value": string, "state": "said" | "guessed" | "missing", "why": string}.\n- problem: what is wrong, in a few words. room: where it is. since: when it started. urgency: exactly "Not urgent", "Soon" or "Emergency". visit: when someone can come. access: how a repair person gets in.\n- "said" means they stated it clearly. "guessed" means you worked it out, or they were unsure. "missing" means there is nothing to go on: leave value empty.\n- why: for said and guessed, the few words of theirs you based it on. For missing, one short question to ask them.\n- Never fill a gap with something they didn't say or imply.`, { json: true, busy: "Claude is filling in the form…" });
      if (out && typeof out === "object") { s.fields = Object.fromEntries(FIELDS.map(([k, , opts]) => { const f = out[k] || {}; let v = str(f.value, 160); if (opts && !opts.includes(v)) v = ""; return [k, { value: v, state: !v ? "missing" : f.state === "said" ? "said" : "guessed", why: str(f.why, 200) }]; })); if (location.hash === "#form") again(); }
    };
    side.append(prompter("form", { label: "What needs fixing at home?", button: "Fill in the form", rows: 5, value: FORMS[0].q, run, examples: FORMS.map(f => f.q), current: FORMS.find(f => f.fields === s.fields)?.q, pick: i => { s.fields = FORMS[i].fields; again(); } }));
    const own = () => { if (FORMS.some(f => f.fields === s.fields)) s.fields = structuredClone(s.fields); return s.fields; };
    const rows = FIELDS.map(([k, label, opts]) => {
      const row = el("div", {});
      const paint = () => {
        const f = s.fields[k], id = "f-" + k; row.className = "f " + f.state;
        const set = v => { const o = own()[k]; o.value = v; o.state = v ? "said" : "missing"; o.why = o.state === "said" ? "" : "This one is still empty."; paint(); };
        const input = opts ? el("select", { id, onchange: e => set(e.target.value) }, ["", ...opts].map(o => el("option", { value: o }, o || "Choose one"))) : el("input", { id, type: "text", onchange: e => set(e.target.value.trim()) });
        input.value = f.value;
        row.replaceChildren(el("label", { for: id }, label), input, f.state === "guessed" ? el("p", {}, `Guessed from “${f.why}”.`, el("button", { type: "button", onclick: () => set(f.value) }, "That's right")) : f.state === "missing" ? el("p", {}, f.why || "Still needed.") : "");
      };
      paint(); return row;
    });
    const said = el("p", { role: "status", class: "status" });
    stage.append(el("div", { class: "app" }, el("h2", {}, "Report a repair"), rows, el("button", { type: "button", class: "send", onclick: () => { const g = Object.values(s.fields).filter(f => f.state === "guessed").length, m = Object.values(s.fields).filter(f => f.state === "missing").length; const bits = [g && `${g} ${g === 1 ? "guess" : "guesses"} to check`, m && `${m} still empty`].filter(Boolean); said.textContent = bits.length ? "Not yet: " + bits.join(" and ") + "." : "Everything is checked. A real app would send it now."; } }, "Send report"), said));
  },
};

const mins = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : NaN; };
const assistant = {
  id: "assistant", half: "b", name: "An assistant that asks",
  line: "Tell it what you need. You decide how much it may do alone.",
  short: "Choose how much it may do on its own",
  does: "It suggests changes as a list. Ordinary code, not the AI, decides which ones need your yes.",
  good: "Any app where AI acts for you: calendars, email, settings, money.",
  bad: "It acts on something you can't take back. That's why changes that affect other people always deserve a question.",
  more: ["Microsoft's patterns for undoing and correcting AI", "https://www.microsoft.com/en-us/haxtoolkit/library/pattern/"],
  draw(side, stage) {
    const s = S.assistant, again = () => show("assistant");
    const byId = Object.fromEntries(DAY.map(e => [e.id, e]));
    const run = async q => {
      const out = await ask("assistant", `You help someone run their day. They said: ${q}\n\nTheir calendar today, as JSON ("others" is how many other people are in it):\n${JSON.stringify(DAY)}\n\nReply with only a JSON object {"reply": string, "changes": [...]}. Each change is one of:\n{"op":"cancel","id":string}\n{"op":"move","id":string,"start":"HH:MM","end":"HH:MM"}\n{"op":"add","title":string,"start":"HH:MM","end":"HH:MM"}\n- Stay between 09:00 and 18:00 and don't let events overlap.\n- Make the fewest changes that do what they asked. Use an empty list if nothing should change.\n- reply is one or two short sentences saying what you suggest and anything you deliberately left alone. Don't say it is already done.`, { json: true, busy: "Claude is planning…" });
      if (out && typeof out === "object") {
        const ok = list(out.changes).filter(c => c && (c.op === "add" || byId[c.id]) && ["add", "move", "cancel"].includes(c.op) && (c.op === "cancel" || (mins(c.start) >= 540 && mins(c.end) <= 1080 && mins(c.end) > mins(c.start)))).slice(0, 8);
        s.plan = { q, reply: str(out.reply, 400), changes: ok }; s.done = {}; if (location.hash === "#assistant") again();
      }
    };
    side.append(prompter("assistant", { label: "What do you need today?", button: "Ask", rows: 2, value: PLANS[0].q, run, examples: PLANS.map(p => p.q), current: PLANS.find(p => p === s.plan)?.q, pick: i => { s.plan = PLANS[i]; s.done = {}; again(); } }));
    const others = c => (c.op === "add" ? 0 : byId[c.id].others);
    const state = (c, i) => s.done[i] || (s.mode === "none" || (s.mode === "others" && !others(c)) ? "yes" : "ask");
    const set = (i, v) => { s.done[i] = v; again(); };
    const evs = DAY.map(e => ({ ...e }));
    s.plan.changes.forEach((c, i) => {
      const st = state(c, i); if (st === "no") return;
      const e = c.op === "add" ? null : evs.find(x => x.id === c.id);
      if (c.op === "add") evs.push({ title: c.title, start: c.start, end: c.end, cls: st === "ask" ? "ghost" : "" });
      else if (c.op === "cancel") { if (st === "yes") evs.splice(evs.indexOf(e), 1); else e.cls = "gone"; }
      else if (st === "yes") Object.assign(e, { start: c.start, end: c.end });
      else { e.cls = "was"; evs.push({ title: e.title, start: c.start, end: c.end, cls: "ghost" }); }
    });
    const px = m => (m - 540) * .86;
    const what = c => c.op === "add" ? `Add ${str(c.title, 60)}, ${c.start}` : c.op === "cancel" ? `Cancel ${byId[c.id].title}` : `Move ${byId[c.id].title} to ${c.start}–${c.end}`;
    const props = s.plan.changes.map((c, i) => { const st = state(c, i), n = others(c);
      return el("div", { class: "prop" }, el("span", {}, st === "yes" ? "Done: " + what(c) : st === "no" ? "Left alone: " + (c.op === "add" ? str(c.title, 60) : byId[c.id].title) : what(c) + "?", n ? el("small", {}, `Affects ${n} other ${n === 1 ? "person" : "people"}`) : null),
        st === "ask" ? [el("button", { type: "button", onclick: () => set(i, "no"), "aria-label": "No: " + what(c) }, "No"), el("button", { type: "button", class: "yes", onclick: () => set(i, "yes"), "aria-label": "Yes: " + what(c) }, "Yes")] : el("button", { type: "button", onclick: () => set(i, st === "yes" ? "no" : "ask"), "aria-label": "Undo: " + what(c) }, "Undo")); });
    stage.append(seg("How much it may do alone", [["all", "Ask me first"], ["others", "Ask if it affects others"], ["none", "Just do it"]], s.mode, v => { s.mode = v; s.done = {}; again(); }),
      el("div", { class: "app" }, el("h2", {}, "Today"), el("p", { class: "say" }, s.plan.reply), el("div", { class: "props" }, props),
        el("div", { class: "cal" }, Array.from({ length: 10 }, (_, i) => { const r = el("div", { class: "hr" }, el("span", {}, String(9 + i).padStart(2, "0") + ":00")); r.style.top = px(540 + i * 60) + "px"; return r; }),
          evs.map(e => { const d = el("div", { class: "ev " + (e.cls || "") }, str(e.title, 60), el("small", {}, `${e.start}–${e.end}`)); d.style.top = px(mins(e.start)) + 1 + "px"; d.style.height = px(mins(e.end)) - px(mins(e.start)) - 2 + "px"; return d; }))));
  },
};

/* ================= pages ================= */
const DEMOS = [words, sketch, critique, answers, form, assistant];
const P = 'fill="#fff" stroke="#111318" stroke-width="3"', art = (c, s) => `<svg viewBox="0 0 160 120" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const ART = {
  words: `<path d="M14 50h38M14 62h28M14 74h34" stroke="#111318" stroke-width="5"/><path d="M62 62h16m-6-6 6 6-6 6" stroke="#111318" stroke-width="3"/><rect x="90" y="12" width="54" height="96" rx="10" ${P}/><rect x="98" y="22" width="38" height="32" rx="5" fill="#2344e0"/><path d="M99 64h30M99 74h20" stroke="#111318" stroke-width="4"/><rect x="98" y="86" width="38" height="13" rx="6.5" fill="#ff5a3c"/>`,
  sketch: `<path d="M17 15c18-3 34 1 49-1 3 30-2 62 1 91-17 3-33-2-50 1-3-30 3-61 0-91z" ${P}/><path d="M25 25c12-2 22 1 33 0 1 10-1 20 0 30-11 1-22-1-33 0-1-10 1-20 0-30zM26 54l31-28M26 68c4-5 6 5 10 0s6 5 10 0 5 4 9 0M26 90c10-3 22 1 31-1" stroke="#111318" stroke-width="2.5"/><rect x="92" y="13" width="52" height="94" rx="10" ${P}/><rect x="100" y="23" width="36" height="32" rx="5" fill="#ff5a3c"/><path d="M101 67h28" stroke="#111318" stroke-width="4"/><rect x="100" y="84" width="36" height="13" rx="6.5" fill="#111318"/><path d="m58 100 22-26 7 6-22 26-9 3z" fill="#2344e0"/>`,
  critique: `<rect x="50" y="10" width="60" height="100" rx="11" ${P}/><path d="M60 26h26M60 36h38" stroke="#b9bcc4" stroke-width="4"/><rect x="60" y="48" width="40" height="22" rx="4" stroke="#b9bcc4" stroke-width="3"/><rect x="59" y="84" width="19" height="13" rx="3" fill="#2344e0"/><rect x="82" y="84" width="19" height="13" rx="3" fill="#2344e0"/><g fill="#ff5a3c" stroke="#fff" stroke-width="3"><circle cx="44" cy="31" r="12"/><circle cx="116" cy="60" r="12"/><circle cx="46" cy="92" r="12"/></g><g stroke="#fff" stroke-width="3"><path d="M44 26v6M44 36.5v.1M116 55v6M116 65.5v.1M46 87v6M46 97.5v.1"/></g>`,
  answers: `<rect x="50" y="8" width="60" height="104" rx="11" ${P}/><rect x="58" y="18" width="44" height="22" rx="5" fill="#ffd43b"/><path d="m63 29 4 4 7-8M80 29h16" stroke="#111318" stroke-width="3"/><path d="M61 52h38M61 62h26" stroke="#111318" stroke-width="4"/><rect x="58" y="74" width="44" height="28" rx="5" fill="#2344e0"/><path d="M65 88h30" stroke="#fff" stroke-width="3"/><circle cx="84" cy="88" r="5.5" fill="#fff"/><rect x="10" y="30" width="28" height="20" rx="5" ${P}/><rect x="122" y="62" width="28" height="20" rx="5" ${P}/>`,
  form: `<path d="M10 26h56a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8H36L22 84V70H10z" fill="#ffd43b" stroke="#111318" stroke-width="3"/><path d="M22 48v2M31 40v18M40 34v28M49 42v14M58 46v6" stroke="#111318" stroke-width="4"/><rect x="88" y="12" width="60" height="96" rx="11" ${P}/><rect x="97" y="24" width="42" height="15" rx="4" fill="#2344e0"/><rect x="97" y="47" width="42" height="15" rx="4" stroke="#b06a00" stroke-width="2.5" stroke-dasharray="5 4"/><rect x="97" y="70" width="42" height="15" rx="4" fill="#2344e0"/><path d="M104 97h28" stroke="#111318" stroke-width="4"/>`,
  assistant: `<rect x="14" y="12" width="78" height="96" rx="11" ${P}/><rect x="24" y="24" width="58" height="16" rx="4" fill="#2344e0"/><rect x="24" y="48" width="58" height="20" rx="4" stroke="#2344e0" stroke-width="3" stroke-dasharray="6 5"/><rect x="24" y="76" width="58" height="20" rx="4" fill="#ffd43b"/><circle cx="118" cy="40" r="19" fill="#111318"/><path d="m109 41 6 6 12-13" stroke="#fff" stroke-width="4"/><circle cx="118" cy="84" r="19" ${P}/><path d="m111 77 14 14M125 77l-14 14" stroke="#111318" stroke-width="4"/>`,
};
for (const d of DEMOS) { const a = el("a", { href: "#" + d.id }, el("span", {}, el("b", {}, d.name), el("span", {}, d.short))); a.insertAdjacentHTML("afterbegin", art(0, ART[d.id])); $(d.half === "a" ? "#listA" : "#listB").append(a); }

function show(id) {
  const d = DEMOS.find(x => x.id === id), demo = $("#demo"), home = $("#home");
  home.hidden = !!d; demo.hidden = !d; observers.length = 0;
  document.title = d ? d.name + " · AI design playground" : "AI design playground";
  if (!d) { demo.replaceChildren(); return; }
  const keep = [...demo.querySelectorAll("details")].map(x => x.open), focus = document.activeElement?.id;
  const next = DEMOS[(DEMOS.indexOf(d) + 1) % DEMOS.length];
  const side = el("div", { class: "side" }, el("a", { class: "back", href: "#home" }, "‹ All six"), el("h1", {}, d.name), el("p", { class: "line" }, d.line));
  const stage = el("section", { class: "stage " + d.half, "aria-label": "Result" });
  const low = el("div", { class: "side low" }, el("div", { class: "why" },
    el("dl", {}, [["What the AI does", d.does], ["Good for", d.good], ["Goes wrong when", d.bad]].map(([t, v]) => el("div", {}, el("dt", {}, t), el("dd", {}, v)))),
    el("p", {}, el("a", { href: d.more[1], target: "_blank", rel: "noopener" }, d.more[0])),
    off ? null : [el("details", { open: !!keep[0] }, el("summary", {}, "What Claude was told"), el("pre", { id: "sent" })), el("details", { open: !!keep[1] }, el("summary", {}, "What Claude sent back"), el("pre", { id: "got" }))]),
    el("a", { class: "next", href: "#" + next.id }, `Next: ${next.name} ›`));
  demo.replaceChildren(side, stage, low);
  const old = S.text[id];
  d.draw(side, stage);
  const status = el("p", { class: "status", id: "status", role: "status" });
  const stop = el("button", { type: "button", id: "stop", class: "soft", hidden: true, onclick: () => ctl?.abort() }, "Stop");
  const spot = $(".acts", side);
  if (spot) { spot.append(stop); spot.after(status); } else side.append(status);
  if (off) status.replaceChildren(...(LIVE_URL ? ["This page plays saved examples. ", el("a", { href: LIVE_URL, target: "_blank", rel: "noopener" }, "Open it in Claude"), " to try your own."] : ["This page plays saved examples."]));
  else { showLog(id); if (!sample) status.textContent = "Connecting to Claude…"; }
  if (said?.id === id && said.t && !off) { status.textContent = said.t; status.classList.toggle("bad", !!said.bad); }
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
}
$("#pill button").onclick = () => ctl?.abort();
let last = null;
const route = () => { const id = location.hash.slice(1); if (id !== last) { ctl?.abort(); said = null; scrollTo(0, 0); } last = id; show(id); };
addEventListener("hashchange", route);

function start(saved) {
  if (saved?.words) S = { ...S, ...saved };
  route();
  if (off) return;
  $("#introline").textContent = "Six things to try. Each opens with a saved example, then you change it. Live answers use your Claude plan.";
  claude.use("sample").then(async s => { sample = s; if (!s) off = true; else canSee = !!(await s.limits().catch(() => null))?.images; if (last && !ctl) show(last); });
  claude.use("dictation").then(d => { dict = d; if (d && last && !ctl) show(last); });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);
}
