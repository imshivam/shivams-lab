// A story told one moment at a time: one sentence, one picture, one button.
const bar = document.getElementById("bar"), page = document.getElementById("page");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));
const $ = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
let visit = 0; // goes up whenever the moment changes, so an old animation knows to stop

/* ---------- Pictures ---------- */
const bubble = (t, ai) => $(`<p class="says ${ai ? "ai" : ""}">${t}</p>`);
const chat = (first, steps, reply) => async (el, c) => {
  const box = $(`<div class="chat"></div>`); el.append(box); box.append(bubble(first)); if (!steps) return;
  const ul = $(`<ul class="work"></ul>`); box.append(ul);
  for (const s of steps) { await wait(900); if (!c.alive()) return; ul.append($(`<li>${s}</li>`)); }
  await wait(1000); if (c.alive()) box.append(bubble(reply, true));
};
const MAIL = ["Where do I get my money back?", "Please stop swapping things", "Do I have to phone someone?", "An hour late again", "No eggs. Can't find a refund button", "It signs me out every day", "How do I tell you something didn't come?", "I got decaf coffee", "I gave up looking for the refund page", "Where is my order?", "Bread never came. Is there a form?", "I got soya milk, not oat", "Paid for 2 yoghurts, got 1. Who do I ask?", "The code never arrives", "Still no idea how to claim", "The ice cream had melted", "Where do I report a missing item?", "Slot moved twice today", "Can't find where to say it's missing", "Can't log in", "There was no butter. What now?", "Why rolls, not bread?", "Waited in all morning", "The driver came at 9, not 8"];
const heap = el => { el.append($(`<div class="heap">${MAIL.map((m, i) => `<p style="--r:${((i * 37) % 9) - 4}deg">${m}</p>`).join("")}</div>`)); };
const piles = async (el, c) => {
  heap(el); el.firstElementChild.classList.add("reading"); await wait(1500); if (!c.alive()) return;
  el.replaceChildren($(`<ul class="piles">${[[11, "Can't get their money back"], [6, "Came late"], [4, "Got the wrong thing"], [3, "Can't log in"]].map(([n, t], i) => `<li class="${i ? "" : "top"}" style="--n:${n}"><b>${n}</b><span>${t}</span></li>`).join("")}</ul>`));
  c.say("Most of them can't work out how to get their money back");
};
const tryPhone = (version, done) => (el, c) => {
  let n = 0; const app = basketApp(version, { onTap: b => { n++; if (b.dataset.go === "sent" || "claim" in b.dataset) c.say(done(n)); } }); el.append(app.box);
};
const code = async (el, c) => {
  const pre = $(`<pre class="code"></pre>`); el.append(pre);
  for (const l of FIRST.toString().split("\n")) { await wait(550); if (!c.alive()) return; pre.append($(`<code></code>`)); pre.lastChild.textContent = l; }
};
const hunt = (el, c) => { const app = basketApp("fresh", { refund: FIRST, onRefund: (o, i) => { if (i.timesRefunded === 2) c.say(`You found it. The app paid you ${pounds(o.moneyBack)} for one milk.`); } }); el.append(app.box); };
const robot = (rule, end) => async (el, c) => {
  const app = basketApp("fresh", { refund: rule }); app.box.inert = true; el.append(app.box); await wait(700);
  for (const s of ['[data-go="pick"]', '[data-pick="0"]', "[data-claim]", ".b-quiet", '[data-go="pick"]', '[data-pick="0"]', "[data-claim]"]) { if (!c.alive()) return; app.tap(s); await wait(950); }
  if (c.alive()) c.say(end);
};
const crowd = n => async (el, c) => {
  const box = $(`<div class="crowd" role="img" aria-label="100 customers">${"<i></i>".repeat(100)}</div>`); el.append(box); if (!n) return;
  const dots = [...box.children].sort((a, b) => Math.sin([...box.children].indexOf(a) * 91.7) - Math.sin([...box.children].indexOf(b) * 91.7));
  for (let i = 0; i < 100; i++) { dots[i].className = "on"; if (i === 4) { await wait(2000); c.say("Nothing went wrong, so everyone gets it"); } else if (i > 4 && i % 5 === 4) await wait(80); if (!c.alive()) return; }
};
const BOTTLE = `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M26 112V54l12-20V12h24v22l12 20v58z" fill="none" stroke="#161616" stroke-width="3.5" stroke-dasharray="8 6" stroke-linejoin="round"/></svg>`;
const poster = full => async (el, c) => {
  if (!full) return void el.append($(`<div class="poster blank"></div>`));
  const row = $(`<div class="pair"></div>`); el.append(row); await wait(500);
  row.append($(`<article class="poster">${BOTTLE}<b>Milk missing?</b><span>Money back in three taps.</span></article>`)); await wait(900); if (!c.alive()) return;
  row.append($(`<article class="mail"><b>Something missing? Tell us in three taps</b><p>Hi Sam,</p><p>Your milk didn't turn up, and getting your money back was too hard. Now there's a button for it on every order.</p><p>Basket</p></article>`));
};
const BOOK = [[2041, 6, 1], [1187, 14, 2], [3052, 3, 1], [3310, 9, 9], [1920, 22, 2], [1433, 8, 1]];
const table = ai => async (el, c) => {
  const t = $(`<table><thead><tr><th>Customer</th><th>Orders</th><th>Refunds</th></tr></thead><tbody>${BOOK.map(r => `<tr><td>${ai ? r[0] : `<button>${r[0]}</button>`}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`); el.append(t);
  const rows = [...t.tBodies[0].rows];
  if (!ai) return rows.forEach((r, i) => r.onclick = () => { rows.forEach(x => x.classList.toggle("odd", x === r && i === 3)); c.say(i === 3 ? "Yes. They asked for money back on every order." : "Not that one. Compare orders with refunds."); });
  for (const r of rows) { r.classList.add("look"); await wait(320); r.classList.remove("look"); if (!c.alive()) return; }
  rows[3].classList.add("odd");
};
const RECEIPT = [["Customer support", "Paid Sam back", "Helped Alex"], ["Product manager", "Sorted 24 messages", "Chose what to fix"], ["Designer", "Drew a simpler screen", "Picked it"], ["Engineer", "Wrote the code", "Approved it"], ["Tester", "Found and fixed a mistake", "Checked the fix"], ["Going live", "Watched for trouble", "Said yes"], ["Marketing", "Made a poster and email", "Pressed send"], ["Finance", "Spotted the odd customer", "Phoned them"]];
const receipt = el => { el.append($(`<table class="paper"><thead><tr><th>Job</th><th>AI</th><th>A person</th></tr></thead><tbody>${RECEIPT.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th>${x}</th>`).join("")}</tr>`).join("")}</tbody></table>`)); };

/* ---------- The story. "real" moments are true, and shown on yellow. ---------- */
const real = (say, more, from, url) => ({ real: true, say, more, from, url });
const STORY = [
  { say: "Sam tells customer support the milk never came", show: chat("hi my order came but the milk is missing. how do i get my money back??"), go: "Let AI answer" },
  { say: "AI checks the order and pays Sam back", show: chat("hi my order came but the milk is missing. how do i get my money back??", ["Opened Sam's order", "Looked at the driver's photo. No milk"], "Sorry about the milk, Sam. I've sent £1.20 back to your card.") },
  { say: "Alex is upset, so AI brings in a person", show: chat("This is the THIRD time. The juice was for my daughter. She's diabetic.", ["Saw that this is about someone's health"], "I'm so sorry, Alex. I'm passing you to a person on our team right now.") },
  real("At the shopping app Klarna, AI answers two in three customer messages", "Klarna still hires people, because customers want to be able to reach one.", "CX Dive", "https://www.customerexperiencedive.com/news/klarna-says-ai-agent-work-853-employees/805987/"),

  { say: "24 people wrote in this week. The product manager has to find out what's wrong", show: heap, go: "Let AI read them" },
  { say: "AI is reading them all", show: piles },
  real("At the dating app Tinder, product managers use AI to build their own working examples", "They used to need an engineer for that.", "Tinder's head of technology", "https://tech.yahoo.com/computing/articles/four-principles-let-non-engineers-173228855.html"),

  { say: "The designer looks at the app. Try to get your milk money back", show: tryPhone("today", n => `That took ${n} taps, and you still don't have your money`), go: "Ask AI for a better design" },
  { say: "Here's AI's design. Try again", show: tryPhone("fresh", n => `Done in ${n} taps`) },
  real("At the payments company Stripe, designers use AI to turn drawings into pages you can click", "They don't need to know any code.", "Stripe", "https://stripe.dev/blog/harbor-stripes-ai-assisted-prototyping-tool"),

  { say: "It's only a design. The engineer asks AI to make it work", show: el => el.append(bubble("Build this screen. When someone picks an item, send the money back to their card.")), go: "Let AI build it" },
  { say: "AI writes the code, and the engineer checks it", show: code },
  real("At Google, AI writes three quarters of the new code", "An engineer still has to approve it.", "Fast Company", "https://fastcompany.com/91531519/google-ceo-says-75-of-the-companys-code-is-ai-generated"),

  { say: "The tester looks for mistakes. Can you get the milk money twice?", show: hunt, go: "Let AI find it" },
  { say: "AI is testing the app", show: robot(FIRST, "Found it. The app paid twice for one milk"), go: "Let AI fix it" },
  { say: "AI fixed it and is testing again", show: robot(FIXED, "Now it only pays once") },
  real("At Coinbase, AI found four times as many mistakes as the human testers", "It was also wrong a little more often than they were. Coinbase is an app for buying Bitcoin.", "ZenML", "https://www.zenml.io/llmops-database/ai-agents-for-automated-product-quality-testing-and-bug-detection"),

  { say: "It's ready for real customers. AI asks you before it goes ahead", show: crowd(0), go: "Yes, go ahead" },
  { say: "AI gives it to 5 customers first, in case something goes wrong", show: crowd(100) },
  real("At PocketOS, an AI didn't ask. It deleted every customer record in nine seconds", "The records were recovered later. That AI ran on Claude, which also made this page.", "Live Science", "https://www.livescience.com/technology/artificial-intelligence/i-violated-every-principle-i-was-given-ai-agent-deletes-companys-entire-database-in-9-seconds-then-confesses"),

  { say: "Customers don't know about the new button. Marketing has to tell them", show: poster(false), go: "Let AI make a poster" },
  { say: "AI makes a poster and writes an email", show: poster(true) },
  real("Klarna made 1,000 marketing pictures with AI in three months", "It also spent a quarter less on outside marketing companies.", "Digiday", "https://digiday.com/marketing/how-klarna-is-using-ai-for-cost-savings-changing-extremely-frustrating-creative-processes"),

  { say: "Finance checks the refunds. One customer looks odd. Can you spot them?", show: table(false), go: "Let AI look" },
  { say: "This customer wanted money back on every order. A person will phone them", show: table(true) },
  real("At Hostinger, AI handles the bills from more than 30 partners", "That used to take a person one to three hours a day. Hostinger keeps websites online.", "Hostinger", "https://www.hostinger.com/ph/tutorials/companies-using-ai-for-marketing/"),

  real("Some people do lose their jobs. Spinny cut about 50 of its 225 product and technology staff", "People close to the company said the main reason was AI doing the coding. Spinny sells used cars in India.", "The People's Board", "https://www.thepeoplesboard.com/news/spinny-layoffs/"),
  { say: "AI did most of the work. People made the decisions", show: receipt, go: "Start again", to: 0 }];

const BAG = `<svg class="bag" viewBox="30 0 400 516" role="img" aria-label="A bag of groceries with a gap where the milk should be">
<path d="M262 250V110l34-52V14h70v44l34 52v140z" fill="none" stroke="#161616" stroke-width="7" stroke-dasharray="17 12" stroke-linejoin="round"/>
<g transform="rotate(-14 130 160)"><rect x="92" y="18" width="66" height="290" rx="33" fill="#C9833C"/><path d="M104 74l42 26M104 124l42 26M104 174l42 26" stroke="#F3D3A0" stroke-width="10" stroke-linecap="round"/></g>
<g fill="#0E7A43"><path d="M206 250c-34-60-30-130 4-172 26 50 28 116 6 172z"/><path d="M222 250c-6-62 20-116 56-138 2 54-18 104-46 138z"/><path d="M200 250c-44-34-60-84-50-128 38 26 60 74 60 128z" fill="#17955A"/></g>
<circle cx="92" cy="246" r="46" fill="#E23B22"/><path d="M92 210l-20-12 16 0 4-16 6 16 16 0z" fill="#0E7A43"/>
<path d="M40 236h380l-18 274H58z" fill="#B87B42"/><path d="M40 236h380l-3 40H43z" fill="#9C6433"/></svg>`;
const START = { say: "A customer's milk never arrived", more: "See how AI helps a grocery company fix it. The company is made up.", show: el => { el.innerHTML = BAG; }, go: "Start" };

async function route() {
  const me = ++visit, n = Math.min(Math.max(parseInt(location.hash.slice(1)) || 0, 0), STORY.length), m = n ? STORY[n - 1] : START;
  document.body.className = m.real ? "real" : n ? "" : "start";
  bar.innerHTML = n ? `<a href="#${n - 1}" aria-label="Back">‹</a><div role="progressbar" aria-label="Story" aria-valuemin="0" aria-valuemax="${STORY.length}" aria-valuenow="${n}"><i style="width:${n / STORY.length * 100}%"></i></div>` : "";
  page.innerHTML = `<div class="words"><h1 aria-live="polite">${m.say}</h1>${m.more ? `<p>${m.more}</p>` : ""}</div><div class="stage"></div><a class="go" href="#${m.to ?? n + 1}">${m.go || "Next"}</a>${m.real ? `<p class="src">True story, from <a href="${m.url}" target="_blank" rel="noopener">${m.from}</a></p>` : ""}`;
  scrollTo(0, 0);
  const h = page.querySelector("h1"), go = page.querySelector(".go");
  const c = { alive: () => me === visit, say: t => { if (me === visit) h.textContent = t; } };
  const playing = m.show?.(page.querySelector(".stage"), c);
  if (playing instanceof Promise) { go.classList.add("later"); await playing; if (c.alive()) go.classList.remove("later"); }
}
addEventListener("hashchange", route);
addEventListener("keydown", e => { if (e.key === "ArrowRight") { const g = page.querySelector(".go:not(.later)"); g && g.click(); } if (e.key === "ArrowLeft") bar.querySelector("a")?.click(); });
route();
