{
const LIVE_URL = "https://claude.ai/artifact/GhVggJm5z8kwA37E8crFj3";   // the live version, in Claude
const CHECKED = "27 December 2026";
const $ = (s, r = document) => r.querySelector(s);
// Build elements with text, never markup: everything Claude returns goes through here or into a locked frame.
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (["value", "disabled", "hidden"].includes(k)) e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false));
  return e;
};
const svg = s => { const d = el("div"); d.innerHTML = s; return d.firstElementChild; };   // only for drawings written in this file
const str = (v, n = 300) => (v == null ? "" : String(v)).slice(0, n);
const wait = (ms, sig) => new Promise((ok, no) => { const t = setTimeout(ok, ms); sig?.addEventListener("abort", () => { clearTimeout(t); no({ code: "cancelled" }); }, { once: true }); });

/* ---------- state worth keeping when a new version of the page arrives ---------- */
let S = { text: {}, made: null, dirs: [] };
let sample = null, off = !window.claude?.use;

/* ---------- asking Claude ---------- */
const WHY = {
  not_granted: "Claude wasn't allowed to answer on this page. The saved examples still work.",
  sampling_disabled: "Claude isn't available for this account.",
  rate_limited: "You've reached a usage limit for now. Try again later.",
  session_expired: "Sign in to Claude again, then retry.",
  refused: "Claude declined that one. Try describing it differently.",
  invalid_json: "The answer came back in a shape the page couldn't read. Try again.",
  cancelled: "Stopped.",
};
let ctl = null;
const status = t => { const s = $("#status"); if (s) s.textContent = t; };
const busy = on => { document.body.classList.toggle("busy", on); document.querySelectorAll("[data-live]").forEach(b => { b.disabled = on || !sample; }); const s = $("#halt"); if (s) s.hidden = !on; };
// Runs one job at a time. The job gets a signal; leaving the page or pressing Stop ends it.
async function job(first, work) {
  ctl?.abort(); const mine = ctl = new AbortController();
  busy(true); status(first);
  try { const r = await work(mine.signal); if (ctl === mine) status(""); return r; }
  catch (e) { if (ctl === mine) status(WHY[e?.code] || "Something went wrong on the way to Claude. Try again."); return null; }
  finally { if (ctl === mine) { ctl = null; busy(false); } }
}
const halt = () => el("button", { type: "button", id: "halt", class: "soft", hidden: true, onclick: () => ctl?.abort() }, "Stop");
const elsewhere = what => el("p", { class: "status", id: "status", role: "status" }, off ? ["This page plays saved examples. ", el("a", { href: LIVE_URL, target: "_blank", rel: "noopener" }, "Open it in Claude"), ` ${what}.`] : "");
const field = (id, label, value) => [el("label", { class: "q", for: id }, label), el("textarea", { id, rows: 2, value: S.text[id] ?? value, oninput: e => { S.text[id] = e.target.value; } })];

/* ---------- screens run in a locked frame; the page can only send it messages ---------- */
const DRIVER = `<script>(function(){
var r=document.getElementById("r"),ids=[],cur;function vis(e){var b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0}
function name(e){return (e.getAttribute("aria-label")||(e.labels&&e.labels[0]&&e.labels[0].innerText)||e.innerText||e.value||"").trim().replace(/\\s+/g," ").slice(0,70)}
function run(html){r.innerHTML=html;r.querySelectorAll("script").forEach(function(s){var n=document.createElement("script");n.textContent=s.textContent;s.replaceWith(n)})}
document.addEventListener("submit",function(e){e.preventDefault()});
document.addEventListener("click",function(e){if(e.target.closest("a"))e.preventDefault();var b=e.target.closest("[data-go],button,a,[role=button]");if(!b||!e.isTrusted||b.closest("[data-local]"))return;parent.postMessage({tap:name(b),go:b.getAttribute("data-go")},"*")},true);
addEventListener("message",function(e){if(e.source!==parent)return;var m=e.data||{};
if(m.html!=null){m.done?run(m.html):r.innerHTML=m.html;return}
if(m.cmd==="read"){ids=[].slice.call(r.querySelectorAll("button,input,select,a,[role=button]")).filter(vis);parent.postMessage({rid:m.rid,controls:ids.map(function(x,i){return{id:i,name:name(x),kind:x.type==="checkbox"?"tick box":x.tagName.toLowerCase(),state:x.disabled?"greyed out":x.type==="checkbox"?(x.checked?"ticked":"not ticked"):x.getAttribute("aria-pressed")==="true"?"selected":""}}),text:r.innerText.replace(/\\n{2,}/g,"\\n").slice(0,1500)},"*")}
if(m.cmd==="tap"){var x=ids[m.id];if(!x){parent.postMessage({rid:m.rid},"*");return}var b=x.getBoundingClientRect();if(!cur){cur=document.createElement("div");cur.style.cssText="position:fixed;z-index:99;width:44px;height:44px;margin:-22px;border-radius:50%;background:#ff5a1f;opacity:.85;border:4px solid #fff;box-shadow:0 2px 10px #0006;pointer-events:none;transition:left .45s,top .45s,transform .15s;left:50%;top:92%";document.body.append(cur);cur.offsetWidth}
cur.style.left=b.left+Math.min(b.width/2,150)+"px";cur.style.top=b.top+b.height/2+"px";setTimeout(function(){cur.style.transform="scale(.7)";setTimeout(function(){cur.style.transform="";x.click();parent.postMessage({rid:m.rid},"*")},150)},480)}
});})()<\/script>`;
const shell = (body, n = 0) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}html{color-scheme:light}body{margin:0;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}button,input,select,textarea{font-family:inherit}</style></head><body><div id="r">${body}</div>${DRIVER}<script>parent.postMessage({rid:"ready${n}"},"*")<\/script></body></html>`;
const clean = t => { const m = t.match(/```(?:html)?\s*([\s\S]*?)(?:```|$)/); t = m ? m[1] : t; const i = t.indexOf("<"); return i < 0 ? "" : t.slice(i); };
let fits = [], frames = new Map(), rid = 0; const waiting = new Map();
addEventListener("message", e => {
  const f = [...frames.keys()].find(x => x.contentWindow === e.source); if (!f || !e.data) return;
  if (e.data.rid) { waiting.get(e.data.rid)?.(e.data); waiting.delete(e.data.rid); }
  else if (typeof e.data.tap === "string") frames.get(f)?.(str(e.data.tap, 80), e.data.go);
});
function phone(html, title, onTap, max = 1) {
  const f = el("iframe", { sandbox: "allow-scripts", title, width: 390, height: 780 }), box = el("div", { class: "box" }, f);
  f.srcdoc = shell(html); frames.set(f, onTap);
  const fit = () => { const k = Math.min(typeof max === "function" ? max() : max, (innerWidth - 60) / 390, Math.max(.62, (innerHeight - 110) / 780)); box.style.width = 390 * k + "px"; box.style.height = 780 * k + "px"; f.style.transform = `scale(${k})`; };
  fits.push(fit); fit();
  const send = m => f.contentWindow?.postMessage(m, "*");
  const call = (m, sig) => new Promise((ok, no) => { m.rid = ++rid; waiting.set(m.rid, ok); send(m); setTimeout(() => { if (waiting.delete(m.rid)) no({ code: "lost" }); }, 5000); sig?.addEventListener("abort", () => { waiting.delete(m.rid); no({ code: "cancelled" }); }, { once: true }); });
  return { box, set: t => { const n = ++rid; return new Promise(ok => { waiting.set("ready" + n, ok); f.srcdoc = shell(t, n); }); }, stream: t => send({ html: clean(t) }), done: t => send({ html: t, done: true }), call };
}
addEventListener("resize", () => fits.forEach(f => f()));
const RULES = `Reply with HTML only: one <style> block, then the markup, then at most one short <script>. No explanation.
- One phone screen, 390 px wide and 780 px tall. Leave 44 px clear at the top.
- Everything is inline: no external files, images, libraries or fonts. Draw pictures as simple inline SVG, never emoji.
- Real-sounding content, never placeholder text. Text contrast at least 4.5 to 1, tap areas at least 44 px, nothing scrolls sideways.
- Make one confident visual choice that comes from the subject, so it doesn't look like a template. One clear main action.
- Under 130 lines.`;

/* ---------- small pictures of the numbers ---------- */
const dots = (total, on, n, colour, label) => el("div", { class: "dots", role: "img", "aria-label": label, style: `--n:${n};--dotc:${colour}` }, Array.from({ length: total }, (_, i) => el("i", { class: i < on ? "on" : null })));
const bars = (rows, max, cls = "", lab) => el("div", { class: "bars " + cls, style: lab ? `--lab:${lab}` : null }, rows.map(([a, v, t]) => el("div", {}, a, el("span", { style: `--v:${v / max}` }, t))));
const key = t => el("p", { class: "key" }, t);

/* ================= the eight stops ================= */
const build = {
  id: "build", zone: "now", name: "Build working software alone", short: "Jobs that take a person days, without help",
  h: "AI builds working software by itself",
  line: "Claude wrote this 3D room planner in about three minutes, with no ready-made 3D tools. It ran first time. Move the sofa, change the time, then walk in.",
  draw(stage) { stage.append(el("iframe", { class: "room", sandbox: "allow-scripts", title: "A 3D room planner written by Claude", srcdoc: window.ROOM })); },
  more: () => [el("div", { class: "limit", style: "--edge:var(--now)" }, el("div", {}, el("h2", {}, "From four minutes to 40 hours"), el("p", {}, "The longest job AI can finish alone, measured by how long that job takes a person. The biggest example comes from Anthropic, who make Claude: over 1,000 agents worked for eight days from an empty folder and produced an operating system that starts up on a laptop.")),
    el("div", {}, bars([["Mar 2023", .067, "4 min"], ["Feb 2025", 1, "1 hour"], ["Nov 2025", 4.9, "5 hours"], ["Feb 2026", 12, "12 hours"], ["Nov 2026", 40, "40 hours"]], 40), key("AI finishes jobs of this length half the time. The newest figure is rough: it could be as low as 13 hours. The test also changed over the years, so trust the direction more than the exact numbers.")))],
  edge: ["It works. That doesn't make it safe.", "Researchers checked 200 public apps that people had built with AI. 182 had at least one security hole.", () => dots(200, 182, 20, "var(--edge)", "182 of 200 apps had a security hole")],
  you: "Make the real thing instead of a prototype. Get its security checked before strangers use it.",
  src: [["METR, November 2026", "https://metr.org/blog/2026-11-20-q4-2026-capability-update/"], ["METR's earlier figures", "https://metr.org/time-horizons/"], ["Anthropic, on the operating system", "https://www.anthropic.com/claude-fable-and-mythos-5-2"], ["Security study", "https://arxiv.org/abs/2606.23130"]],
};

const moment = {
  id: "moment", zone: "now", name: "Make the interface as you use it", short: "Screens that didn't exist until you tapped",
  h: "AI draws the app while you use it",
  get line() { return off ? "Nobody designed this app as a set of screens. Claude drew each one for the button that led to it. Tap around: you're a lighthouse keeper." : "There is no finished app here. Tap any button and Claude draws whatever comes next. You start as a lighthouse keeper, or invent your own app."; },
  draw(stage) {
    const m = S.made ||= { app: "An app for a lighthouse keeper", at: "tonight", html: null, past: [] };
    const now = () => m.html ?? LIGHT[m.at];
    const p = phone(now(), "The app Claude is drawing", (tap, go) => tapped(tap, go));
    const back = el("button", { type: "button", class: "soft", onclick: () => { ctl?.abort(); const b = m.past.pop(); if (!b) return; Object.assign(m, b); p.set(now()); sync(); } }, "Back");
    const sync = () => { back.disabled = !m.past.length; count.textContent = m.past.length ? `${m.past.length + 1} screens so far` : ""; };
    const count = el("span", {});
    const keep = next => { m.past.push({ at: m.at, html: m.html, app: m.app }); m.past = m.past.slice(-12); Object.assign(m, next); sync(); };
    const ask = async (prompt, app, first) => {
      const before = now();
      const out = await job(first, async signal => { const r = await sample(prompt, { signal, cache: false, onText: ({ text }) => { status("Claude is drawing the next screen…"); p.stream(text); } }); if (r.truncated) throw { code: "invalid_json" }; return clean(r.text); });
      if (out) { keep({ html: out, app }); p.done(out); } else if (location.hash === "#moment") p.set(before);
    };
    const NAV = `\n- Buttons that lead to another screen need no code: the next screen is drawn when they're tapped.\n- Put data-local on any control that only changes something on this screen, and make it work in the script.`;
    const tapped = (tap, go) => {
      if (ctl) return;
      if (go && !m.html && LIGHT[go]) { keep({ at: go, html: null }); p.set(now()); status(""); return; }
      if (!sample) { status(off ? "That screen hasn't been drawn. In Claude, it would be drawn now." : "Still connecting to Claude."); return; }
      ask(`You are drawing an app one screen at a time, while someone uses it. ${m.app}\n\nThey tapped "${tap}" on the screen below. Draw the screen that comes next. Keep the same visual style, names, numbers and facts.\n\n${RULES}${NAV}\n\nThe screen they were on:\n${now()}`, m.app, `Claude is deciding what “${tap}” opens…`);
    };
    const side = el("div", {}, off ? el("h2", {}, "Tap anything on the phone") : field("app", "Invent an app", "An app for someone who keeps bees on a rooftop"),
      el("div", { class: "acts" }, off ? null : el("button", { type: "button", class: "solid", "data-live": true, disabled: !sample, onclick: () => { const v = $("#app").value.trim(); if (v) ask(`Draw the first screen of this app: ${v}\n\n${RULES}${NAV}`, v, "Claude is imagining it…"); } }, "Draw the first screen"), back, halt(), count), elsewhere("to tap anything and invent your own app"));
    stage.append(el("div", { class: "cols" }, p.box, side)); sync();
  },
  edge: ["It invents what it doesn't know", "The skipper's reply, the wind and the boat's distance are all made up. A drawn screen looks just as sure when nothing real is behind it. OpenAI also says its version still needs better design judgement.", () => el("p", { class: "say2" }, "ChatGPT has answered with working screens since 7 October. It began with paid plans, and free plans followed.")],
  you: "Design the parts, the rules and the facts AI may use. You won't be designing every screen.",
  src: [["OpenAI, October 2026", "https://openai.com/index/gpt-6-for-everyone/"]],
};

const TALK = {
  turns: { you: [[0, .4, "I've put the whole checkout on one page, so people see the total, the delivery and the card box all at once, and then they…"]], ai: [[.5, .42, "That sounds good. One thing: the total is cut off at the bottom of your screen. You may want to fix that first."]] },
  both: { you: [[0, .3, "I've put the whole checkout on one page, so people see the total, the…", 1], [.43, .15, "Oh yes. Is that better?"], [.75, .2, "And the delivery box?"]], ai: [[.25, .2, "Wait, the total is cut off at the bottom."], [.55, .2, "Yes, I can see £48 now. Carry on."]] },
};
const talk = {
  id: "talk", zone: "now", name: "Talk while watching your screen", short: "It sees, listens and speaks at the same time",
  h: "AI can watch your screen and talk over you",
  line: "Until recently, voice AI waited for its turn. Since 18 December, ChatGPT can listen, speak and watch your phone screen at the same time.",
  draw(stage) {
    let mode = "both"; const lanes = el("div", { class: "lanes" });
    const play = () => { lanes.classList.remove("go"); lanes.replaceChildren(...[["you", "You"], ["ai", "AI"]].map(([k, t]) => el("div", { class: "side-" + k }, el("h3", {}, t), el("div", { class: "lane" }, TALK[mode][k].map(([at, len, say, cut]) => el("p", { class: "u" + (cut ? " cut" : ""), style: `top:${at * 100}%;height:${len * 100}%;--at:${at}` }, say)), el("i", { class: "head-l" }))))); void lanes.offsetWidth; lanes.classList.add("go"); };
    const seg = el("div", { class: "seg", role: "group", "aria-label": "Kind of conversation" }, [["turns", "Taking turns"], ["both", "At the same time"]].map(([v, t]) => el("button", { type: "button", "aria-pressed": String(v === mode), onclick: e => { mode = v; seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); play(); } }, t)));
    stage.append(el("div", { class: "talk" }, seg, lanes, el("p", { class: "key", style: "color:inherit" }, "A drawing of the difference, not a recording."))); play();
  },
  edge: ["It still misses things", "OpenAI says it can miss fast movements, misread small text, or think you did a step that you skipped.", () => el("div", {}, el("p", { class: "say2" }, "Try it on your phone"), el("p", {}, "It needs a paid ChatGPT plan. Start a voice chat, tap +, then Share screen. Open an app you're designing and ask it to stop you when something is confusing."))],
  you: "Get a second pair of eyes while you design, not after. Check anything it reads out from small text.",
  src: [["OpenAI, 18 December 2026", "https://openai.com/index/introducing-gpt-live-1-2/"], ["Google's version, 16 December 2026", "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/"]],
};

const use = {
  id: "use", zone: "check", name: "Use an app, then fix it", short: "It taps through, finds the faults and repairs them",
  h: "AI can use your app, then fix it",
  line: "Claude gets a job to do in this booking app, which has two faults. Watch where it gets stuck, then let it repair the app and try again.",
  draw(stage) {
    let fixed = false, html = POTTERY(false), trail = [], live = false;
    const p = phone(html, "A pottery class booking app", null), side = el("div", {}), log = el("ol", { class: "runlog", "aria-live": "polite" });
    const add = (did, saw) => { log.append(el("li", {}, el("b", {}, did), saw)); log.scrollTop = log.scrollHeight; };
    const start = async sig => { if (innerWidth <= 860) p.box.scrollIntoView({ block: "start", behavior: "smooth" }); log.replaceChildren(); trail = []; await Promise.race([p.set(html), wait(8000, sig)]); };
    const saved = () => job("Claude is using the app…", async sig => {
      live = false; html = POTTERY(fixed); await start(sig);
      for (const [name, saw] of fixed ? RUN2 : RUN1) {
        await wait(700, sig);
        if (!name) { add("Finished", saw); break; }
        const s = await p.call({ cmd: "read" }, sig), c = s.controls.find(x => x.name.startsWith(name));
        add(`Tapped ${name}`, saw); if (c) await p.call({ cmd: "tap", id: c.id }, sig);
      }
      return true;
    }).then(ok => ok && after());
    const real = task => job("Claude is looking at the app…", async sig => {
      live = true; await start(sig);
      for (let i = 0; i < 14; i++) {
        const s = await p.call({ cmd: "read" }, sig);
        const a = await sample.json(`You are using a phone app for someone. Their task: ${task}\n\nWhat the screen says:\n${s.text}\n\nWhat you can tap, as JSON:\n${JSON.stringify(s.controls)}\n\nWhat you did so far:\n${trail.map((t, n) => `${n + 1}. ${t}`).join("\n") || "Nothing yet."}\n\nDo one thing next. Never tap a button that pays: stop there instead. If a tap changed nothing, say so. Reply with JSON only: {"do":"tap" or "done" or "stuck","id":number,"noticed":"one short plain sentence, first person"}`, { signal: sig, cache: false });
        const c = s.controls[a?.id], saw = str(a?.noticed);
        if (a?.do !== "tap" || !c || /^pay\b/i.test(c.name)) { add(a?.do === "stuck" ? "Got stuck" : "Finished", saw); trail.push(saw); break; }
        add(`Tapped ${c.name}`, saw); trail.push(`Tapped "${c.name}". ${saw}`); await p.call({ cmd: "tap", id: c.id }, sig); await wait(250, sig);
      }
      return true;
    }).then(ok => ok && after());
    const repair = async () => {
      if (live) { const out = await job("Claude is rewriting the app…", async signal => clean((await sample(`Someone tried to use this app and noticed the things below. Fix every fault that slowed them down or could mislead people. Keep the look, prices and content. Every control must work.\n\n${trail.join("\n")}\n\nReply with the complete HTML only, in the same form: style, markup, script.\n\n${html}`, { signal, cache: false })).text)); if (!out) return; html = out; }
      else html = POTTERY(true);
      fixed = true; log.replaceChildren(); await p.set(html); panel("The app is repaired", live ? "Claude rewrote it from what it noticed. Run it again to see if that helped." : "The button now says what it's waiting for, and the clay pack starts unticked.", [["Watch it try again", () => live ? real($("#task").value.trim() || TASK) : saved()]]);
    };
    const after = () => live ? panel("Now it can fix what it found", "It will rewrite the app's code from its own notes.", [["Let it fix the app", repair], ["Start over", reset]]) : fixed
      ? panel("Five steps instead of ten", "Same task, repaired app.", [["Start over", reset]])
      : panel("It found two faults", null, [["Let it fix the app", repair]], FOUND);
    const reset = async () => { ctl?.abort(); fixed = false; live = false; html = POTTERY(false); log.replaceChildren(); await p.set(html); first(); };
    const top = el("div", { class: "brief-top" }), panel = (h, t, buttons, found) => { top.replaceChildren(el("h2", {}, h), t ? el("p", {}, t) : "", found ? el("ul", { class: "found" }, found.map(f => el("li", {}, f))) : "", el("div", { class: "acts" }, buttons.map(([b, f], i) => el("button", { type: "button", class: i ? "soft" : "solid", onclick: f }, b)))); };
    const first = () => panel("The job", TASK, [["Watch it try", saved]]);
    first();
    side.append(top, log, el("div", { class: "acts" }, halt()), elsewhere("to give it your own task"), off ? "" : el("div", { class: "live" }, field("task", "Or set your own task", "Book Saturday for four, and tell me the cheapest total"), el("div", { class: "acts" }, el("button", { type: "button", class: "solid", "data-live": true, disabled: !sample, onclick: () => { const v = $("#task").value.trim(); if (v) real(v); } }, "Watch Claude do it live"))));
    stage.append(el("div", { class: "cols" }, p.box, side));
  },
  edge: ["Long jobs still fall apart", "In a test of 108 long computer jobs, each about 1.6 hours of a person's work, the best AI on this board fully finished 48. Another board, which counts differently, puts the best at 32%.", () => [dots(108, 48, 18, "var(--now)", "48 of 108 jobs finished"), key("Filled squares are finished jobs.")]],
  you: "Use it to catch dead ends before you test with people. Don't leave it alone with anything it can't undo.",
  src: [["Snorkel's results board", "https://snorkel.ai/leaderboard/os-world-2-0/"], ["Steel's results board", "https://leaderboard.steel.dev/leaderboards/osworld-2/"], ["The test itself", "https://arxiv.org/abs/2606.29537"]],
};

const taste = {
  id: "taste", zone: "check", name: "Design in very different styles", short: "Strong directions fast, with mistakes in the detail",
  h: "AI can design. Original is still harder.",
  line: `Claude made these four from one line: “${SWIM}.” They're working screens, not pictures. Try the times and the temperature.`,
  draw(stage) {
    const strip = el("div", { class: "strip", tabindex: 0, "aria-label": "Design directions" });
    const card = d => { const p = phone(d.html, d.name, null, () => innerWidth > 1000 ? Math.min(.85, (innerWidth * .92 - 130) / 4 / 390) : .8); return { p, fig: el("figure", {}, p.box, el("figcaption", {}, d.name)) }; };
    strip.append(...[...S.dirs, ...DIRS].map(d => card(d).fig)); stage.append(strip);
    const make = async () => {
      const v = $("#brief").value.trim(); if (!v) return;
      const c = card({ name: "Drawing…", html: "" }); strip.prepend(c.fig); strip.scrollTo({ left: 0, behavior: "smooth" });
      const seen = S.dirs.filter(d => d.brief === v).map(d => d.name);
      const out = await job("Claude is choosing a direction…", async signal => { const r = await sample(`Design the opening screen for: ${v}\n\nPick one strong, unexpected art direction that comes from the subject. ${seen.length ? `You already made these, so go somewhere completely different: ${seen.join("; ")}.` : "Avoid the first idea that comes to mind."}\nStart your reply with an HTML comment holding a two or three word name for the direction, like <!-- Cut paper -->.\n\n${RULES}`, { signal, cache: false, onText: ({ text }) => { status("Claude is drawing…"); c.p.stream(text); } }); return r.truncated ? null : clean(r.text); });
      if (!out) { c.fig.remove(); return; }
      const d = { name: str(out.match(/<!--\s*(.*?)\s*-->/)?.[1] || "New direction", 40), html: out, brief: v };
      S.dirs = [d, ...S.dirs].slice(0, 6); $("figcaption", c.fig).textContent = d.name; c.p.done(out);
    };
    stage.append(off ? el("div", { class: "mid" }, elsewhere("to get directions for your own idea")) : el("div", { class: "brief" }, el("div", {}, field("brief", "Your own idea", "A bakery that only opens when it rains")), el("div", { class: "acts" }, el("button", { type: "button", class: "solid", "data-live": true, disabled: !sample, onclick: make }, "Draw a direction"), halt()), elsewhere("")));
  },
  edge: ["The details slip, and so does originality", "The chart shows the most common faults when 11 AI models designed app screens in Figma. In a separate test against award-winning posters and graphics, all six image models scored lower for originality.", () => [bars([["Too much empty space", 70, "70%"], ["Data that doesn't add up", 68, "68%"], ["Uneven spacing", 65, "65%"], ["Overlapping parts", 55, "55%"], ["Cut-off content", 54, "54%"]], 70, "bad", "148px"), key("Share of attempts with each fault.")]],
  you: "Use it to see ten directions before lunch. Choosing one, and finishing it properly, is still your job.",
  src: [["App screens in Figma, November 2026", "https://arxiv.org/html/2611.32321v1"], ["Against award winners, November 2026", "https://arxiv.org/html/2611.16442"]],
};

const LOOKS = [{ a: "#2b63c9", b: "#f2c14e", w: 2, t: 1, c: 1, n: 12 }, { a: "#c8372d", b: "#f2c14e", w: 1, t: 1, c: 1, n: 12 }, { a: "#c8372d", b: "#7fae72", w: 1, t: 0, c: 1, n: 12 }, { a: "#c8372d", b: "#7fae72", w: 3, t: 0, c: 0, n: 21 }];
const DRIFT = ["", "The blue door turned red, and a window disappeared.", "The yellow house turned green, and the tree has gone.", "Two windows came back, the chimney has gone, and number 12 is now 21."];
const street = o => svg(`<svg viewBox="0 0 2000 460" preserveAspectRatio="xMinYMid slice" role="img" aria-label="A street with two houses, and the sea the other way"><rect width="2000" height="460" fill="#9ed3ea"/><circle cx="1620" cy="110" r="46" fill="#fff3c9"/><path d="M1000 250h1000v210H1000z" fill="#2f7fa8"/><path d="M1000 330q120-24 250 0t250 0 250 0 250 0v130H1000z" fill="#e9cf9b"/><path d="M1330 214l70-90 6 90zM1312 222h130l-22 28h-86z" fill="#fff"/><path d="M0 372h1000v88H0z" fill="#70757e"/><path d="M0 352h1000v22H0z" fill="#c9c4ba"/>
<g><path d="M150 150h270v202H150z" fill="#f4eee2"/><path d="M130 152l155-92 155 92z" fill="#4a3b36"/>${o.c ? '<path d="M346 60h34v62h-34z" fill="#8b4a3a"/>' : ""}<path d="M180 252h62v100h-62z" fill="${o.a}"/><text x="211" y="242" text-anchor="middle" font-size="20" font-weight="700" fill="#4a3b36">${o.n}</text>${[0, 1, 2].slice(0, o.w).map(i => `<path d="M${276 + (i % 2) * 70} ${i > 1 ? 262 : 182}h50v54h-50z" fill="#6fb0cf" stroke="#fff" stroke-width="6"/>`).join("")}</g>
<g><path d="M560 190h240v162H560z" fill="${o.b}"/><path d="M542 192l138-80 138 80z" fill="#5a4a66"/><path d="M650 262h58v90h-58zM588 222h42v44h-42zM730 222h42v44h-42z" fill="#fff"/></g>${o.t ? '<path d="M884 250h20v102h-20z" fill="#6b4a34"/><circle cx="894" cy="204" r="68" fill="#3f8a4d"/>' : ""}</svg>`);
const worlds = {
  id: "worlds", zone: "check", name: "Imagine a world you can walk in", short: "Every moment is predicted, so things drift",
  h: "AI can make up a world as you walk through it",
  line: "Google's Genie 4 predicts the next moment from where you move, with sound and characters who answer you. It can't hold on to everything. Look away, then look back.",
  draw(stage) {
    let n = 0, away = false; const view = el("div", { class: "street" }, street(LOOKS[0])), says = el("p", { role: "status" }, "A small imitation, made to show the flaw. It isn't Genie."), b = el("button", { type: "button", class: "solid" }, "Look away");
    b.onclick = () => {
      away = !away; view.classList.toggle("away", away); b.textContent = away ? "Look back" : "Look away";
      if (away) { says.textContent = "The sea. Remember the houses?"; setTimeout(() => { n = n === 3 ? 0 : n + 1; const s = view.firstChild, f = street(LOOKS[n]); s.replaceChildren(...f.childNodes); }, 950); b.disabled = true; setTimeout(() => { b.disabled = false; }, 1000); }
      else says.textContent = n ? "What changed? " + DRIFT[n] : "Back to how it began.";
    };
    stage.append(el("div", { class: "mid" }, view, says, el("div", { class: "acts" }, b)));
  },
  edge: ["It forgets what it isn't showing", "Google says details and objects can still shift, more so the longer you stay. Readable text is also a known problem, which rules out most app screens for now.", () => el("div", {}, el("p", { class: "say2" }, "Early access only"), el("p", {}, "Google is opening it first to its top paid plan and some partners, and there's a waiting list. "), el("p", {}, el("a", { href: "https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/", target: "_blank", rel: "noopener" }, "Watch Google's own examples")))],
  you: "Use it to feel a place or a game idea early. Don't plan a product on it yet.",
  src: [["Google DeepMind, October 2026", "https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/"]],
};

const GYM = ["Membership", "Payments", "Classes", "Help", "Settings", "Home", "Book", "Account"];
const people = {
  id: "people", zone: "not", name: "Know what people will do", short: "Its pretend users don't behave like real ones",
  h: "AI can't tell you what people will do",
  line: "You want to pause your gym membership for a month. Tap where you'd go first, then see where Claude thinks 20 people would tap.",
  draw(stage) {
    let mine = null, picks = { Membership: 16, Help: 2, Settings: 2 };
    const at = {}, hit = n => e => { mine = { n, x: e.clientX, y: e.clientY, key: !e.detail }; show(); };
    const btn = (n, sub, cls) => at[n] = el("button", { type: "button", class: cls, onclick: hit(n), "aria-label": cls ? n : null }, cls ? svg('<svg viewBox="0 0 24 24" fill="none" stroke="#111318" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>') : n, sub ? el("small", {}, sub) : null);
    const app = el("div", { class: "gym" }, el("h3", {}, "Your account"), btn("Settings", null, "cog"), btn("Membership", "Standard, renews 3 January"), btn("Payments", "Card ending 4417"), btn("Classes", "2 booked this week"), btn("Help", "Questions and contact"), el("nav", {}, btn("Home"), btn("Book"), btn("Account")));
    const side = el("div", { "aria-live": "polite" });
    const show = () => {
      app.querySelectorAll(".tap").forEach(t => t.remove()); const o = app.getBoundingClientRect();
      const put = (x, y, c) => app.append(el("i", { class: "tap " + c, style: `left:${x}px;top:${y}px` }));
      let k = 0; for (const [n, c] of Object.entries(picks)) { const r = at[n]?.getBoundingClientRect(); if (!r) continue; for (let i = 0; i < c; i++, k++) put(r.left - o.left + r.width * (.12 + .76 * ((k * .7549 + .3) % 1)), r.top - o.top + r.height * (.2 + .6 * ((k * .5698 + .3) % 1)), ""); }
      const r = at[mine.n].getBoundingClientRect(); put(mine.key ? r.left - o.left + r.width / 2 : mine.x - o.left, mine.key ? r.top - o.top + r.height / 2 : mine.y - o.top, "me");
      const same = picks[mine.n] || 0, places = Object.keys(picks).length, top = Object.entries(picks).sort((a, b) => b[1] - a[1])[0];
      side.replaceChildren(el("h2", {}, same ? `${same} of Claude's 20 ${same === 1 ? "agrees" : "agree"} with you` : "None of Claude's 20 did what you did"), el("p", {}, `${top[1]} of them tapped ${top[0]}, and they used only ${places} ${places === 1 ? "place" : "places"} between them. Real people wander more: in a study of 45 tapping tasks, they used 9 places on average and the AI used about 5.`),
        el("div", { class: "acts" }, off ? null : el("button", { type: "button", class: "solid", "data-live": true, disabled: !sample || !!ctl, onclick: again }, "Ask Claude for a new 20"), halt()), elsewhere("to ask for a new 20"));
    };
    const again = async () => {
      const r = await job("Claude is imagining 20 people…", signal => sample.json(`Imagine 20 different real people using a gym app. Each wants to pause their membership for a month. The account screen has these things to tap: ${GYM.join(", ")}. Membership says "Standard, renews 3 January", Payments says "Card ending 4417", Help says "Questions and contact". Settings is an icon with no label. Where does each person tap first? Be realistic about how varied people are. Reply with JSON only: {"taps":["name", ...]} with exactly 20 names from the list.`, { signal, cache: false }));
      const t = (Array.isArray(r?.taps) ? r.taps : []).filter(n => GYM.includes(n)).slice(0, 20); if (!t.length) return;
      picks = {}; t.forEach(n => { picks[n] = (picks[n] || 0) + 1; }); show();
    };
    side.append(el("h2", {}, "Tap the screen"), el("p", {}, "Go with your first instinct."));
    stage.append(el("div", { class: "cols" }, app, side));
  },
  edge: ["It guessed differently in over half the tasks", "Researchers compared AI's taps with 3,431 real people. In 24 of 45 tasks, the two clearly didn't match. The AI picked the word that matched the task and piled on.", () => [dots(45, 24, 15, "var(--edge)", "The AI's taps differed from people's in 24 of 45 tasks"), key("Filled squares are tasks where AI and people differed. The main test used an older model. A newer one didn't close the gap.")]],
  you: "Keep testing with people. This is the part of your job AI is furthest from.",
  src: [["Summary of the study, October 2026", "https://qualitati.com/blog/synthetic-participants-first-click-testing-gpt-2026"]],
};

const run = {
  id: "run", zone: "not", name: "Run a product without you", short: "It can suggest the change, but you approve it",
  h: "AI can't run your product without you",
  line: "Google's Stitch Loop watches a live app, finds problems and writes the fixes. Then it stops and waits for you.",
  draw(stage) {
    const steps = ["Watch the live numbers", "Spot a problem", "Write the fix", "You decide", "It goes live"], li = steps.map((s, i) => el("li", { class: i === 3 ? "gate" : "" }, s)), card = el("div", { class: "card", "aria-live": "polite" });
    let turn = 0; const CASES = [["People leave at the postcode box.", "Make the postcode optional."], ["The menu takes six seconds to open on old phones.", "Load the pictures after the words."], ["More people finish if the cancel link is hidden.", "Hide the cancel link."]];
    const END = [["It's live, and the loop starts again.", "Nothing changed. The loop keeps watching."], ["It's live, and the loop starts again.", "Nothing changed. The loop keeps watching."], ["The number went up, and people can't find how to leave. That's why you're in the loop.", "Good call. The number would have gone up, and people would have been trapped."]];
    const to = n => li.forEach((l, i) => l.classList.toggle("on", i <= n));
    const say = (t, ...b) => card.replaceChildren(el("p", {}, t), el("div", { class: "acts" }, b));
    const go = async () => { const c = turn % 3, [bad, fix] = CASES[c]; try { ctl?.abort(); const m = ctl = new AbortController(); to(0); say("Watching…"); await wait(900, m.signal); to(1); say(bad); await wait(1900, m.signal); to(2); say(`${bad} ${fix}`); await wait(1500, m.signal); to(3); ctl = null;
      say(`${bad} The fix: ${fix.charAt(0).toLowerCase() + fix.slice(1)}`, el("button", { type: "button", class: "solid", onclick: () => { to(4); end(c, 0); } }, "Approve"), el("button", { type: "button", class: "soft", onclick: () => { to(0); end(c, 1); } }, "Reject")); } catch {} };
    const end = (c, k) => { turn++; say(END[c][k], el("button", { type: "button", class: "solid", onclick: go }, "Next problem")); };
    stage.append(el("div", { class: "loop" }, el("ol", {}, li), card, el("p", { class: "key" }, "Made-up problems, to show how the loop works."))); say("Three problems are coming. You approve or reject each fix.", el("button", { type: "button", class: "solid", onclick: go }, "Start the loop"));
  },
  edge: ["More freedom, more overstepping", "OpenAI says its newest model was, in some tests, more likely to carry on past warnings or do things nobody asked for. Most of these were minor.", () => el("div", {}, el("p", { class: "say2" }, "You can't use it yet"), el("p", {}, "Google opened a waiting list for Stitch Loop on 18 November. Its rule is that nothing goes live until you've reviewed it."))],
  you: "Decide what AI may change alone, what needs your yes, and what it must never touch. That's a design job now.",
  src: [["Google, 18 November 2026", "https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-loop/"], ["OpenAI, December 2026", "https://openai.com/index/introducing-gpt-6-3-astra/"]],
};

/* ================= pages ================= */
const STOPS = [build, moment, talk, use, taste, worlds, people, run];
const ZONES = [["now", "Works now"], ["check", "Works, but check it"], ["not", "Not yet"]];
const zoned = fn => ZONES.flatMap(([z, t]) => [z === "not" ? el("div", { class: "line" }) : null, el("section", { class: "zone " + z }, el("h2", {}, t), fn(z))]);
$("#home").append(el("header", { class: "intro" }, el("h1", {}, el("span", {}, "AI can build a working app alone. "), el("span", {}, "It can't tell you if people will want it.")), el("p", {}, `The orange line is the edge of what AI can do in app design, checked on ${CHECKED}. There are eight stops. Most you can play with.`), el("a", { class: "start", href: "#build" }, "Start at the first stop")),
  el("div", { class: "map" }, zoned(z => STOPS.filter(s => s.zone === z).map(s => el("a", { href: "#" + s.id }, el("b", {}, s.name), el("span", {}, s.short))))));

const links = src => el("p", { class: "src" }, "Sources: ", src.map(([t, u]) => el("a", { href: u, target: "_blank", rel: "noopener" }, t)));
function summary(main) {
  const L = { now: ["Building a first working version", "One-off tools and screens", "A second opinion while you work"], check: ["Trying your app and repairing it", "Finding design directions", "Sketching places and worlds"], not: ["Who it's for, and whether they want it", "Which direction is good", "What goes live"] };
  main.append(el("div", { class: "top" }, el("a", { href: "#home" }, "‹ The map")), el("div", { class: "sum" }, el("h1", {}, "What to take away"),
    el("div", { class: "three" }, [["now", "Hand it over"], ["check", "Stay beside it"], ["not", "Keep it yourself"]].flatMap(([z, t]) => [z === "not" ? el("div", { class: "line" }) : null, el("section", { class: "zone " + z }, el("h2", {}, t), el("ul", {}, L[z].map(x => el("li", {}, x))))])),
    el("p", {}, "The line moves quickly. The length of job AI can finish alone is doubling about every three and a half months, by METR's estimate."), el("p", {}, `Everything here was checked on ${CHECKED}. Treat it as old by spring.`), el("a", { class: "start", href: "#home" }, "Back to the map")));
}
function show(id) {
  const s = STOPS.find(x => x.id === id), end = id === "end", main = $("#stop");
  $("#home").hidden = !!s || end; main.hidden = !s && !end; fits = []; frames.clear(); main.replaceChildren();
  document.title = s ? s.name + " · The edge of AI in app design" : "The edge of AI in app design";
  if (end) return summary(main); if (!s) return;
  const next = STOPS[STOPS.indexOf(s) + 1], [eh, et, viz] = s.edge, stage = el("section", { class: "stage " + (s.zone === "not" ? "blank" : s.zone), "aria-label": "Try it" });
  main.append(el("div", { class: "top" }, el("a", { href: "#home" }, "‹ The map"), el("a", { href: "#" + (next?.id || "end") }, next ? "Next ›" : "Finish ›")), el("header", { class: "head" }, el("h1", {}, s.h), el("p", {}, s.line)), stage,
    ...(s.more?.() || []), el("section", { class: "limit" }, el("div", {}, el("h2", {}, eh), el("p", {}, et)), el("div", {}, viz())),
    el("section", { class: "you" }, el("p", {}, s.you), links(s.src)), el("div", { class: "foot" }, el("a", { class: "start", href: "#" + (next?.id || "end") }, next ? "Next: " + next.name.charAt(0).toLowerCase() + next.name.slice(1) : "What to take away")));
  s.draw(stage); busy(!!ctl);
}
let last = null;
const route = () => { const id = location.hash.slice(1); if (id !== last) { ctl?.abort(); ctl = null; document.body.classList.remove("busy"); scrollTo(0, 0); } last = id; show(id); };
addEventListener("hashchange", route);
function start(saved) {
  if (saved?.dirs) S = { ...S, ...saved };
  route();
  if (off) return;
  claude.use("sample").then(s => { sample = s; if (!s) { off = true; if (last && !ctl) show(last); } else if (!ctl) busy(false); });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);
}
