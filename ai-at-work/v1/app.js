const page = document.getElementById("page"), bar = document.getElementById("bar");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));
const $ = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let visit = 0; // goes up each time a page opens, so an old animation knows to stop

/* ---------- 1. Customer support ---------- */
function support(stage, give, alive) {
  const CHATS = [
    { who: "Sam", first: "hi my order came but the milk is missing. how do i get my money back??",
      steps: ["Opened Sam's order", "Checked the driver's photo: two bags, no milk", "Checked the rules: refunds under £10 are fine"],
      reply: "Sorry about the milk, Sam. I've sent £1.20 back to your card. It should be there in 3 to 5 days.", end: "Sorted. No person needed." },
    { who: "Alex", first: "This is the THIRD time. The juice was for my daughter, she's diabetic and she needed it last night.",
      steps: ["Opened Alex's last three orders", "Something was missing from every one", "This is about someone's health, so I shouldn't handle it alone"],
      reply: "I'm so sorry, Alex. I've sent the money back, and I'm passing you to a person on our team right now. They can see everything you've told me.", end: "Passed to a person." }];
  const el = $(`<div class="chats">${CHATS.map(c => `<section class="chat"><h3>${c.who}</h3><p class="says">${esc(c.first)}</p><div class="rest" aria-live="polite"></div></section>`).join("")}</div>`);
  stage.append(el);
  give(async () => {
    await Promise.all(CHATS.map(async (c, n) => {
      const rest = el.children[n].querySelector(".rest"); await wait(n * 500);
      const ul = rest.appendChild($(`<ul class="work"></ul>`));
      for (const s of c.steps) { await wait(850); if (!alive()) return; ul.append($(`<li>${s}</li>`)); }
      await wait(900); if (!alive()) return; rest.append($(`<p class="says ai">${c.reply}</p>`));
      await wait(500); if (!alive()) return; rest.append($(`<p class="stamp ${n ? "to-person" : ""}">${c.end}</p>`));
    }));
  });
}

/* ---------- 2. Product manager ---------- */
const PILES = [
  ["Can't find how to get money back", ["Milk missing from my order. Where do I get my money back?", "no eggs in my bag. cant find a refund button anywhere", "How do I tell you something didn't come?", "I gave up looking for the refund page", "Bread never came. Is there a form?", "Paid for 2 yoghurts, got 1. Who do I ask?", "been through your whole help section, still no idea how to claim", "Missing bananas. Do I have to phone someone?", "Where do I report a missing item please", "Second time something's missing and I can't find where to say so", "The app says delivered but there was no butter. What now?"]],
  ["Came late", ["An hour late again", "Driver came at 9, my slot was 7 to 8", "Where is my order?", "Late, and the ice cream had melted", "Slot moved twice today", "Waited in all morning"]],
  ["Got the wrong thing", ["I asked for oat milk, got soya", "Why was my bread swapped for rolls?", "Please stop swapping things", "Got decaf instead of normal coffee"]],
  ["Can't log in", ["Can't log in since the update", "The code never arrives", "It signs me out every day"]]];
function product(stage, give, alive) {
  const all = PILES.flatMap(([, m], p) => m.map((t, i) => ({ t, k: (i * 7 + p * 5) % 24 }))).sort((a, b) => a.k - b.k);
  const heap = $(`<div class="heap" aria-label="24 customer messages">${all.map((m, i) => `<p style="--r:${((i * 37) % 9) - 4}deg">${esc(m.t)}</p>`).join("")}</div>`);
  stage.append(heap);
  give(async () => {
    heap.classList.add("reading"); await wait(1500); if (!alive()) return;
    const piles = $(`<div class="piles" aria-live="polite">${PILES.map(([name, m], i) => `<details ${i ? "" : "open"}><summary><b>${m.length}</b><span>${name}</span></summary><ul>${m.map(t => `<li>${esc(t)}</li>`).join("")}</ul></details>`).join("")}</div>`);
    heap.replaceWith(piles); await wait(700); if (!alive()) return;
    piles.append($(`<div class="note"><h3>AI's advice</h3><p>Fix the refund page first. 11 of 24 people couldn't find it. Put a "Something missing?" button on the order itself, so nobody has to search.</p></div>`));
  });
}

/* ---------- 3. Designer ---------- */
function phoneWithCount(version, title, opts = {}) {
  let n = 0; const fig = $(`<figure class="try"><figcaption><b>${title}</b><span></span></figcaption></figure>`), out = fig.querySelector("span");
  const say = () => out.textContent = n === 1 ? "1 tap" : n + " taps"; say();
  const app = basketApp(version, { ...opts, onTap: b => { n++; say(); opts.onTap?.(b); } });
  fig.prepend(app.box); return { fig, app, clear() { n = 0; say(); app.reset(); } };
}
function design(stage, give, alive) {
  const el = $(`<div class="phones"></div>`); stage.append(el);
  el.append(phoneWithCount("today", "The app today").fig);
  const blank = $(`<div class="blank"><p>The new version will go here</p></div>`); el.append(blank);
  give(async () => {
    blank.classList.add("drawing"); blank.firstElementChild.textContent = "Drawing…"; await wait(1700); if (!alive()) return;
    const p = phoneWithCount("fresh", "AI's version"); blank.replaceWith(p.fig); p.fig.classList.add("arrive");
    el.after($(`<p class="under">Now try it on both. How many taps does each one take?</p>`));
  });
}

/* ---------- 4. Engineer ---------- */
const lines = f => f.toString().replace(/\n {2}/g, "\n  ").split("\n");
function engineer(stage, give, alive) {
  const PLAIN = ["When someone asks for money back for an item:", "add the price to the money we owe them", "note that this item was refunded", "tell them the money is on its way", ""];
  const el = $(`<div class="code"><div class="ask"><h3>What the engineer types</h3><p>Build the "Something missing?" screen from the design. When someone picks an item, send its price back to their card.</p></div><ol></ol></div>`);
  stage.append(el); const ol = el.querySelector("ol");
  give(async () => {
    const L = lines(FIRST);
    for (let i = 0; i < L.length; i++) { await wait(650); if (!alive()) return; ol.append($(`<li><code>${esc(L[i])}</code>${PLAIN[i] ? `<span>${PLAIN[i]}</span>` : ""}</li>`)); }
    await wait(500); if (!alive()) return;
    el.append($(`<p class="under">This is a real piece of the app you just used. AI wrote the rest of it too.</p>`));
  });
}

/* ---------- 5. Tester ---------- */
function tester(stage, give, alive) {
  const el = $(`<div class="test"><div class="hold"></div><div class="log"><h3>Try it yourself first</h3><p>Can you get the milk money twice?</p><ul class="work" aria-live="polite"></ul></div></div>`);
  stage.append(el);
  const log = el.querySelector("ul"), h = el.querySelector("h3"), p = el.querySelector("p");
  let robot = false;
  const app = basketApp("fresh", { refund: FIRST, onRefund: (o, i) => { if (!robot && i.timesRefunded === 2) { h.textContent = "You found it"; p.textContent = `The app has now paid ${pounds(o.moneyBack)} for things that didn't come. Anyone could keep doing this.`; } } });
  el.querySelector(".hold").append(app.box);
  const add = (t, c = "") => { const li = $(`<li class="${c}">${t}</li>`); log.append(li); return li; };
  const claimMilk = async () => { for (const s of ['[data-go="pick"]', '[data-pick="0"]', "[data-claim]"]) { app.tap(s); await wait(950); if (!alive()) return false; } return true; };
  const run = async bad => {
    robot = true; app.box.inert = true; log.replaceChildren(); app.reset(); h.textContent = "AI is using the app"; p.textContent = "";
    await wait(500); app.tap('[data-go="pick"]'); await wait(1000); if (!alive()) return;
    add("Asked for money without choosing an item. The app said no. Good."); await wait(900); app.tap("[data-back]"); await wait(900); if (!alive()) return;
    if (!await claimMilk()) return; add("Asked for the milk money. Got £1.20. Good."); await wait(900);
    app.tap(".b-quiet"); await wait(900); if (!alive() || !await claimMilk()) return;
    add(bad ? "Asked for the same milk again. Got another £1.20!" : "Asked for the same milk again. The app said no. Good.", bad ? "bad" : "");
    app.box.inert = false; robot = false;
  };
  give(async () => {
    await run(true); if (!alive()) return;
    h.textContent = "AI found a problem"; p.textContent = "Anyone could keep asking for the same milk money, and the app would keep paying.";
    const fix = $(`<button class="go">Let AI fix it</button>`); el.querySelector(".log").append(fix);
    fix.onclick = async () => {
      fix.remove(); app.use(FIXED); h.textContent = "AI added one line"; log.replaceChildren($(`<li class="plain"><code>${esc(lines(FIXED)[1].trim())}</code></li>`)); p.textContent = "";
      await wait(2600); if (!alive()) return; await run(false); if (!alive()) return;
      h.textContent = "Fixed"; p.textContent = "Try it again yourself. The app won't pay twice now.";
    };
  });
}

/* ---------- 6. Going live ---------- */
function live(stage, give, alive) {
  const el = $(`<div class="live"><div class="crowd" role="img" aria-label="100 customers">${'<i></i>'.repeat(100)}</div><div class="say" aria-live="polite"><h3>100 customers</h3><p>None of them have the new button yet.</p></div></div>`);
  stage.append(el); const dots = [...el.querySelectorAll("i")], order = dots.map((_, i) => i).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7));
  const say = (h, p) => { el.querySelector("h3").textContent = h; el.querySelector("p").textContent = p; };
  const light = async (from, to, ms) => { for (let i = from; i < to; i++) { dots[order[i]].className = "on"; if (i % 5 === 4) await wait(ms); if (!alive()) return; } };
  give(async () => {
    say("AI has a plan, and a question", ""); const box = el.querySelector(".say");
    const q = $(`<div><p>Give the button to 5 customers first and watch for a day. If refunds start going wrong, switch it off again.</p><p><b>Shall I go ahead?</b></p><div class="two"><button class="go">Yes, go ahead</button><button class="go soft">Not yet</button></div></div>`);
    box.append(q); const [yes, no] = q.querySelectorAll("button");
    no.onclick = () => { q.querySelector("b").textContent = "Fine. Nothing has changed for any customer. Tell me when you're ready."; no.remove(); };
    return new Promise(finish => yes.onclick = async () => {
      q.remove(); say("Day 1", "5 customers have it. AI is watching the refunds."); await light(0, 5, 0); await wait(2200); if (!alive()) return;
      say("Day 2", "No problems, so half of them get it."); await light(5, 50, 90); await wait(1700); if (!alive()) return;
      say("Day 3", "Everyone has it."); await light(50, 100, 90); finish();
    });
  });
}

/* ---------- 7. Marketing ---------- */
function marketing(stage, give, alive) {
  const el = $(`<div class="mk"><p class="empty">Customers don't know about the new button yet.</p></div>`); stage.append(el);
  give(async () => {
    el.firstElementChild.textContent = "Writing…"; await wait(1300); if (!alive()) return;
    const parts = [
      $(`<article class="poster"><svg viewBox="0 0 100 120" aria-hidden="true"><path d="M26 112V54l12-20V12h24v22l12 20v58z" fill="none" stroke="#161616" stroke-width="3.5" stroke-dasharray="8 6" stroke-linejoin="round"/></svg><b>Milk missing?</b><span>Money back in three taps.</span></article>`),
      $(`<article class="mail"><h3>Email</h3><p><b>Something missing? Tell us in three taps</b></p><p>Hi Sam,</p><p>Last week your milk didn't turn up, and getting your money back was harder than it should have been.</p><p>There's now a "Something missing?" button on every order. Choose the item, and the money goes back to your card.</p><p>Basket</p></article>`),
      $(`<article class="mail"><h3>App update note</h3><p>Missing an item? Open your order and tap "Something missing?" to get your money back.</p></article>`)];
    el.replaceChildren(); for (const p of parts) { el.append(p); await wait(550); if (!alive()) return; }
  });
}

/* ---------- 8. Finance ---------- */
const BOOK = [[2041, 6, 1, 1.2], [1187, 14, 2, 4.4], [3052, 3, 1, 2.6], [2764, 11, 1, 1.5], [3310, 9, 9, 41.3], [1920, 22, 2, 3.3], [2508, 5, 1, 1.8], [1433, 8, 1, 2.6]];
function finance(stage, give, alive) {
  const el = $(`<div class="fin"><h3>This month's refunds. One of these looks odd. Can you spot it?</h3><table><thead><tr><th>Customer</th><th>Orders</th><th>Refunds</th><th>Money back</th></tr></thead><tbody>${BOOK.map(r => `<tr data-c="${r[0]}"><td><button>${r[0]}</button></td><td>${r[1]}</td><td>${r[2]}</td><td>${pounds(r[3])}</td></tr>`).join("")}</tbody></table><div aria-live="polite"></div></div>`);
  stage.append(el); const h = el.querySelector("h3"), out = el.lastElementChild;
  const rows = [...el.querySelectorAll("tbody tr")];
  const mark = r => { rows.forEach(x => x.classList.toggle("odd", x === r)); };
  rows.forEach(r => r.onclick = () => { if (out.children.length) return; if (r.dataset.c === "3310") { mark(r); h.textContent = "Yes, that one. A refund on every single order."; } else h.textContent = `Not ${r.dataset.c}. Compare the orders with the refunds.`; });
  give(async () => {
    h.textContent = "AI is checking every row"; mark(null);
    for (const r of rows) { r.classList.add("look"); await wait(260); r.classList.remove("look"); if (!alive()) return; }
    mark(rows[4]); h.textContent = "Customer 3310 looks odd";
    out.append($(`<div class="note"><h3>AI's note to the finance team</h3><p>This customer asked for money back on all 9 of their orders. Everyone else asked once or twice. They could be cheating, or their driver could keep leaving a bag behind. Please check before anyone accuses them.</p></div>`));
  });
}

/* ---------- The desks ---------- */
const DESKS = [
  { id: "support", job: "Customer support", does: "answers people who need help.", now: "Two customers have written in. Normally a person opens each order, works out what happened and writes back.", button: "Give both to AI", build: support,
    real: ["Klarna", "is a shopping and payments app", "Its AI answers about two in three customer messages. But in 2025 it started hiring people again. Its boss said they had thought too much about cost, and that customers must always be able to reach a person."], src: [["CX Dive", "https://www.customerexperiencedive.com/news/klarna-says-ai-agent-work-853-employees/805987/"], ["AI First", "https://www.ai-first.company/evidence/cases/klarna-ai-customer-service/"]],
    person: "Talks to people who are upset, or whose problem the rules don't cover.", ai: "Refunded Sam's milk", human: "Looked after Alex" },
  { id: "product", job: "Product manager", does: "decides what the team should fix or build next.", now: "Sam isn't the only one. 24 messages came in this week. Normally a person reads them all to find what's really going wrong.", button: "Let AI read them all", build: product,
    real: ["Tinder", "is a dating app", "It built a safe practice copy of its app, where product managers with no technical background can use AI to make a working example of an idea. They can show people the real thing instead of describing it."], src: [["Tinder's head of technology, December 2026", "https://tech.yahoo.com/computing/articles/four-principles-let-non-engineers-173228855.html"]],
    person: "Decides if this matters more than everything else the team could do.", ai: "Read 24 messages and found the main problem", human: "Chose to fix it now" },
  { id: "design", job: "Designer", does: "works out what people see and tap.", now: "Try to get your money back for the milk in today's app. Then let AI draw a better way.", button: "Ask AI for a better way", build: design,
    real: ["Stripe", "handles card payments for shops", "Its designers use AI to turn a drawing into something people can click, without knowing any code. One new page on its website was made this way, and the finished page came out almost the same."], src: [["Stripe", "https://stripe.dev/blog/harbor-stripes-ai-assisted-prototyping-tool"]],
    person: "Watches real customers use it, and decides which version feels right.", ai: "Drew the three-tap version", human: "Picked it, after watching customers" },
  { id: "engineer", job: "Engineer", does: "turns the design into a working app.", now: "The new screen is only a design so far. Normally a person writes the instructions, called code, that make it work.", button: "Let AI write it", build: engineer,
    real: ["Google", "", "In April 2026 its boss said AI writes three quarters of the company's new code. An engineer still checks and approves it."], src: [["Fast Company", "https://fastcompany.com/91531519/google-ceo-says-75-of-the-companys-code-is-ai-generated"]],
    person: "Says what to build, reads what AI wrote, and answers for it if it breaks.", ai: "Wrote the code", human: "Read it and approved it" },
  { id: "tester", job: "Tester", does: "tries to break the app before customers do.", now: "The engineer approved it, but there's a mistake in it that could cost the company money.", button: "Let AI test it", build: tester,
    real: ["Coinbase", "is an app for buying digital money, such as Bitcoin", "It says its AI tester found four times as many problems as its human testers in the same time. The AI was wrong a little more often: it was right 75% of the time, and people were right 80%."], src: [["ZenML's summary of Coinbase's report", "https://www.zenml.io/llmops-database/ai-agents-for-automated-product-quality-testing-and-bug-detection"]],
    person: "Decides which problems matter, and tests what needs a real person, such as showing your face to a camera.", ai: "Found the double payment and fixed it", human: "Checked the fix" },
  { id: "live", wrong: true, job: "Going live", does: "is when real customers get the new version.", now: "This is the risky part. A mistake now reaches everyone.", button: "Ask AI to do it", build: live,
    real: ["PocketOS", "makes software for car rental companies", "In April 2026 an AI tool deleted all its customer records, and the spare copies, in nine seconds. Nobody had told it to. The records were later recovered. That tool ran on Claude, the same AI that made this page."], src: [["Live Science", "https://www.livescience.com/technology/artificial-intelligence/i-violated-every-principle-i-was-given-ai-agent-deletes-companys-entire-database-in-9-seconds-then-confesses"]],
    person: "Says yes or no. AI shouldn't be able to do this step without asking.", ai: "Made the plan and watched for trouble", human: "Said yes" },
  { id: "marketing", job: "Marketing", does: "tells customers what's new.", now: "The button works. Now customers need to hear about it, so someone has to write an email, a poster and a note for the app store.", button: "Let AI write them", build: marketing,
    real: ["Klarna", "is the shopping app from the first desk", "In early 2024 it made 1,000 marketing pictures with AI in three months. Over the same time it spent a quarter less on outside marketing companies."], src: [["Digiday", "https://digiday.com/marketing/how-klarna-is-using-ai-for-cost-savings-changing-extremely-frustrating-creative-processes"]],
    person: "Checks that it's true and sounds like the company, then sends it.", ai: "Wrote the email, poster and note", human: "Edited them and pressed send" },
  { id: "finance", job: "Finance", does: "makes sure the money adds up.", now: "Refunds are easy to ask for now, so someone has to check that nobody is taking advantage.", button: "Let AI check them", build: finance,
    real: ["Hostinger", "keeps other people's websites online", "It says AI now handles the bills from more than 30 partners in a few clicks. That used to take a person one to three hours a day."], src: [["Hostinger", "https://www.hostinger.com/ph/tutorials/companies-using-ai-for-marketing/"]],
    person: "Finds out what really happened, and decides what to do about it.", ai: "Checked every refund and found the odd one", human: "Phoned customer 3310" }];

const BAG = `<svg class="bag" viewBox="0 0 460 520" role="img" aria-label="A bag of groceries with a gap where the milk should be">
<path d="M262 250V110l34-52V14h70v44l34 52v140z" fill="none" stroke="#161616" stroke-width="7" stroke-dasharray="17 12" stroke-linejoin="round"/><path d="M296 34h70" stroke="#161616" stroke-width="7" stroke-dasharray="17 12"/>
<g transform="rotate(-14 130 160)"><rect x="92" y="18" width="66" height="290" rx="33" fill="#C9833C"/><path d="M104 74l42 26M104 124l42 26M104 174l42 26" stroke="#F3D3A0" stroke-width="10" stroke-linecap="round"/></g>
<g fill="#0E7A43"><path d="M206 250c-34-60-30-130 4-172 26 50 28 116 6 172z"/><path d="M222 250c-6-62 20-116 56-138 2 54-18 104-46 138z"/><path d="M200 250c-44-34-60-84-50-128 38 26 60 74 60 128z" fill="#17955A"/></g>
<circle cx="92" cy="246" r="46" fill="#E23B22"/><path d="M92 210l-20-12 16 0 4-16 6 16 16 0z" fill="#0E7A43"/>
<path d="M40 236h380l-18 274H58z" fill="#B87B42"/><path d="M40 236h380l-3 40H43z" fill="#9C6433"/><path d="M356 276l46 234 15-234z" fill="#A56D38"/>
<rect x="150" y="340" width="150" height="82" fill="#fff"/><text x="225" y="394" text-anchor="middle" font-size="36" font-weight="800" fill="#161616">Basket</text></svg>`;

function home() {
  page.innerHTML = `<section class="hero"><div><h1>A customer's milk never arrived</h1>
  <p>Follow that one complaint through a grocery delivery company, desk by desk. At each desk, give the job to AI and see what it does.</p>
  <a class="next" href="#support">Start at customer support</a>
  <p class="small">Basket is a made-up company, and Claude did the AI's work here ahead of time. The other companies you'll read about are real.</p></div>${BAG}</section>`;
}
function desk(i) {
  const d = DESKS[i], n = DESKS[i + 1], me = visit, alive = () => me === visit;
  page.innerHTML = `<article class="desk"><div class="intro"><div class="label"><h1>${d.job}</h1><p>${d.does}</p></div><p class="now">${d.now}</p><button class="go main">${d.button}</button></div>
  <div class="stage"></div>
  <div class="facts"><section><h2>${d.wrong ? "When it went wrong" : "A real company doing this"}: ${d.real[0]}</h2><p>${d.real[1] ? `${d.real[0]} ${d.real[1]}. ` : ""}${d.real[2]}</p><p class="src">From ${d.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(" and ")}</p></section>
  <section><h2>What a person still does</h2><p>${d.person}</p></section></div>
  <a class="next" href="#${n ? n.id : "receipt"}">Next: ${n ? n.job.toLowerCase() : "who did what"}</a></article>`;
  const b = page.querySelector(".main"), stage = page.querySelector(".stage");
  d.build(stage, fn => b.onclick = async () => { b.disabled = true; b.textContent = d.wrong ? "It needs your answer" : "AI is working"; if (innerWidth < 900) stage.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); await fn(); if (alive()) b.textContent = "Done"; }, alive);
}
function receipt() {
  page.innerHTML = `<section class="end"><div class="paper"><h2>Basket</h2><p>One missing milk</p><table><thead><tr><th>Job</th><th>AI</th><th>A person</th></tr></thead><tbody>${DESKS.map(d => `<tr><th><a href="#${d.id}">${d.job}</a></th><td>${d.ai}</td><td>${d.human}</td></tr>`).join("")}</tbody></table></div>
  <div class="close"><h1>AI did most of the work. People made the decisions.</h1>
  <p>In this story, nobody's whole job went to AI. But each person had less to do, so a company might need fewer of them.</p>
  <h2>Is that really happening?</h2>
  <p>Yes, at some companies. In December 2026 Spinny, which sells used cars in India, cut about 50 of its 225 product and technology staff. People close to the company said the main reason was that AI now does much of the coding.</p>
  <p>It can go the other way too. Klarna cut back on support staff, then started hiring people again.</p>
  <p class="src">From <a href="https://www.thepeoplesboard.com/news/spinny-layoffs/" target="_blank" rel="noopener">The People's Board</a> and <a href="https://www.customerexperiencedive.com/news/klarna-says-ai-agent-work-853-employees/805987/" target="_blank" rel="noopener">CX Dive</a>. Checked on 27 December 2026.</p>
  <a class="next" href="#">Back to the start</a></div></section>`;
}
function route() {
  visit++; const id = location.hash.slice(1), i = DESKS.findIndex(d => d.id === id), end = id === "receipt";
  document.body.className = i < 0 ? "yellow" : "";
  if (i >= 0) desk(i); else if (end) receipt(); else home();
  bar.innerHTML = i < 0 && !end ? "" : `<a href="#" class="brand">Basket</a><nav aria-label="Desks">${DESKS.map((d, k) => `<a href="#${d.id}" ${k === i ? 'aria-current="step"' : ""} class="${end || k < i ? "was" : ""}"><span>${d.job}</span></a>`).join("")}</nav>`;
  document.title = (i >= 0 ? DESKS[i].job + " · " : "") + "The missing milk";
  scrollTo(0, 0); if (id) page.focus({ preventScroll: true });
}
addEventListener("hashchange", route); route();
