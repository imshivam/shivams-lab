// Basket: the small made-up grocery app that every desk works on. It really runs.
const ITEMS = () => [
  { name: "Milk", price: 1.2, art: "milk" }, { name: "Eggs", price: 2.6, art: "eggs" },
  { name: "Bread", price: 1.8, art: "bread" }, { name: "Tomatoes", price: 1.5, art: "tomato" }].map(i => ({ ...i, timesRefunded: 0 }));

const ART = {
  milk: '<path d="M13 37V18l5-7V6h8v5l5 7v19z" fill="#fff" stroke="#161616" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 23h18v9H13z" fill="#2F7FE0"/>',
  eggs: '<path d="M6 24h32l-3 12H9z" fill="#B9B2A4"/><g fill="#E9B98A"><ellipse cx="13" cy="21" rx="5" ry="7"/><ellipse cx="22" cy="21" rx="5" ry="7"/><ellipse cx="31" cy="21" rx="5" ry="7"/></g><path d="M6 24h32l-1 4H7z" fill="#A39B8B"/>',
  bread: '<path d="M8 20c-4-9 6-12 14-12s18 3 14 12v16H8z" fill="#C9833C"/><path d="M12 20c-3-6 4-8 10-8s13 2 10 8v12H12z" fill="#F3D3A0"/>',
  tomato: '<circle cx="22" cy="24" r="14" fill="#E23B22"/><path d="M22 14l-7-4 5 0 2-5 2 5 5 0z" fill="#0E7A43"/>' };
const pic = k => `<svg viewBox="0 0 44 44" aria-hidden="true">${ART[k]}</svg>`;
const pounds = n => "£" + n.toFixed(2);

// The refund step, twice: as first written, and after the tester found the hole in it.
const FIRST = function giveRefund(order, item) {
  order.moneyBack = order.moneyBack + item.price;
  item.timesRefunded = item.timesRefunded + 1;
  return pounds(item.price) + " is on its way";
};
const FIXED = function giveRefund(order, item) {
  if (item.timesRefunded) return "You've already had this money back";
  order.moneyBack = order.moneyBack + item.price;
  item.timesRefunded = item.timesRefunded + 1;
  return pounds(item.price) + " is on its way";
};

function basketApp(version, { refund = FIXED, onTap = () => {}, onRefund = () => {} } = {}) {
  const box = document.createElement("div"); box.className = "phone";
  const order = { moneyBack: 0, items: ITEMS() }; let screen, picked, note;
  const row = (go, label, extra = "") => `<button class="b-row" data-go="${go}"><span>${label}</span>${extra || "<i>›</i>"}</button>`;
  const head = (t, back) => `<div class="b-head">${back ? `<button data-go="${back}" data-back aria-label="Back">‹</button>` : ""}<b>${t}</b></div>`;
  const list = () => order.items.map(i => `<div class="b-item">${pic(i.art)}<span>${i.name}</span><em>${pounds(i.price)}</em></div>`).join("");
  const S = {
    today: {
      home: () => head("Basket") + `<div class="b-card"><b>Delivered at 18:40</b>${list()}</div>` + row("shop", "Shop again") + row("account", "Account"),
      shop: () => head("Shop", "home") + `<p>The shop isn't part of this example.</p>`,
      account: () => head("Account", "home") + row("dead", "Addresses") + row("dead", "Cards") + row("help", "Help"),
      help: () => head("Help", "account") + row("dead", "My account") + row("topics", "Orders and delivery") + row("dead", "Offers"),
      topics: () => head("Orders and delivery", "help") + row("dead", "Change my slot") + row("dead", "Cancel an order") + row("other", "Something else"),
      other: () => head("Something else", "topics") + `<p>Did this help?</p>` + row("dead", "Yes") + row("form", "No, contact you"),
      form: () => head("Contact us", "other") + `<label>What went wrong?<textarea readonly>The milk was missing.</textarea></label><button class="b-main" data-go="sent">Send</button>`,
      sent: () => head("Contact us", "home") + `<div class="b-done"><b>Message sent</b><p>We'll reply in 2 working days.</p></div>`,
      dead: () => head("Not this one", "account") + `<p>There's nothing about missing items here.</p>` },
    fresh: {
      home: () => head("Basket") + `<div class="b-card"><b>Delivered at 18:40</b>${list()}</div><button class="b-main" data-go="pick">Something missing?</button>`,
      pick: () => head("What's missing?", "home") + order.items.map((i, n) => `<button class="b-item b-pick" data-pick="${n}" aria-pressed="${picked === n}">${pic(i.art)}<span>${i.name}</span><em>${pounds(i.price)}</em></button>`).join("") +
        `<button class="b-main" data-claim ${picked == null ? "disabled" : ""}>${picked == null ? "Choose an item" : `Get ${pounds(order.items[picked].price)} back`}</button>`,
      done: () => head("Money back", "home") + `<div class="b-done"><b>${note}</b><p>Money back on this order: ${pounds(order.moneyBack)}</p></div><button class="b-main b-quiet" data-go="home">Back to my order</button>` } };
  const show = s => { screen = s; box.innerHTML = `<div class="b-screen">${S[version][s]()}</div>`; };
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    onTap(b);
    if (b.dataset.pick) { picked = +b.dataset.pick; show("pick"); box.querySelector(`[data-pick="${picked}"]`).focus({ preventScroll: true }); }
    else if ("claim" in b.dataset) { const item = order.items[picked]; note = refund(order, item); picked = null; show("done"); onRefund(order, item); }
    else show(b.dataset.go);
  });
  const reset = () => { order.moneyBack = 0; order.items = ITEMS(); picked = null; show("home"); };
  reset();
  return { box, reset, order, use: f => { refund = f; reset(); }, tap: sel => { const b = box.querySelector(sel); if (b) { b.classList.add("pressed"); setTimeout(() => b.click(), 380); } } };
}
