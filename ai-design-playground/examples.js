// Saved examples, made by Claude. They play without asking Claude again.
// Screens are HTML strings; everything else is the same JSON the live calls return.

window.BRIEF = "An app for splitting a restaurant bill with friends";

const splitScript = `<script>
var P=[['You','#ff7a59'],['Asha','#35c2a1'],['Tom','#f2b632']],me=0;
var I=[['Margherita',1150,[0]],['Nduja pizza',1400,[2]],['Burrata',950,[0,1,2]],['Two beers',1200,[0,2]],['Tiramisu',700,[1]]];
function m(p){return '\\u00a3'+(p/100).toFixed(2)}
function draw(){
 var t=[0,0,0];
 I.forEach(function(i){i[2].forEach(function(p){t[p]+=i[1]/i[2].length})});
 document.getElementById('items').innerHTML=I.map(function(i,n){return '<button class="it" data-n="'+n+'" aria-pressed="'+(i[2].indexOf(me)>=0)+'"><span>'+i[0]+'</span><span class="dots">'+i[2].map(function(p){return '<i style="background:'+P[p][1]+'"></i>'}).join('')+'</span><b>'+m(i[1])+'</b></button>'}).join('');
 document.getElementById('people').innerHTML=P.map(function(p,n){return '<button class="pe" data-p="'+n+'" aria-pressed="'+(n===me)+'" style="--c:'+p[1]+'"><span>'+p[0]+'</span><b>'+m(t[n])+'</b></button>'}).join('');
}
document.addEventListener('click',function(e){
 var a=e.target.closest('.pe'),b=e.target.closest('.it');
 if(a)me=+a.dataset.p;
 if(b){var l=I[+b.dataset.n][2],k=l.indexOf(me);if(k<0)l.push(me);else if(l.length>1)l.splice(k,1)}
 if(a||b)draw();
});
draw();
<\/script>`;

const splitCss = `
.it,.pe{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-align:left}
.it{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:0 20px;border-bottom:1px dashed #d9d3e0}
.it span:first-child{flex:1}.it b{font-weight:600;font-variant-numeric:tabular-nums}
.it[aria-pressed=true]{background:#f4eff8}
.dots{display:flex;gap:4px}.dots i{width:12px;height:12px;border-radius:50%}
.pe{border-radius:18px;padding:14px;background:rgba(255,255,255,.1);border:2px solid transparent}
.pe span{display:flex;align-items:center;gap:7px;font-size:15px}.pe span:before{content:"";width:12px;height:12px;border-radius:50%;background:var(--c)}
.pe b{display:block;font-size:21px;margin-top:6px;font-variant-numeric:tabular-nums}
.pe[aria-pressed=true]{border-color:var(--c);background:rgba(255,255,255,.18)}
.sum{display:flex;justify-content:space-between;padding:16px 20px;font-weight:700;font-size:19px}`;

window.SCREENS = {
  splitPhone: `<style>${splitCss}
.app{min-height:780px;background:#2b1436;color:#fff;padding:48px 18px 20px;display:flex;flex-direction:column}
h1{font-size:30px;line-height:1.1;margin:0 0 6px}.app>p{margin:0 0 20px;color:#d9cbe2}
.rc{background:#fff;color:#22102b;border-radius:18px;overflow:hidden}
.people{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0}
.go{margin-top:auto;min-height:54px;border:0;border-radius:27px;background:#fff;color:#2b1436;font:700 17px system-ui}
</style><div class="app"><h1>Who had what?</h1><p>Pick a person, then tap what they had.</p>
<div class="rc"><div id="items"></div><div class="sum"><span>Total</span><span>£54.00</span></div></div>
<div class="people" id="people"></div><button class="go">Send requests</button></div>${splitScript}`,

  splitWeb: `<style>${splitCss}
.app{min-height:800px;background:#2b1436;color:#fff;display:grid;grid-template-columns:1fr 1fr;gap:80px;padding:90px 100px;align-items:center}
h1{font-size:64px;line-height:1;margin:0 0 16px;letter-spacing:-.02em}.l p{margin:0 0 36px;color:#d9cbe2;font-size:21px}
.rc{background:#fff;color:#22102b;border-radius:24px;overflow:hidden;font-size:20px;box-shadow:0 30px 70px rgba(0,0,0,.35)}
.it{min-height:76px;padding:0 32px}.sum{padding:26px 32px;font-size:26px}
.people{display:grid;gap:12px}.pe{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;font-size:20px}.pe span{font-size:20px}.pe b{margin:0;font-size:28px}
.go{margin-top:28px;min-height:60px;padding:0 36px;border:0;border-radius:30px;background:#fff;color:#2b1436;font:700 19px system-ui}
</style><div class="app"><div class="l"><h1>Who had what?</h1><p>Pick a person, then click what they had.</p><div class="people" id="people"></div><button class="go">Send requests</button></div>
<div class="rc"><div id="items"></div><div class="sum"><span>Total</span><span>£54.00</span></div></div></div>${splitScript}`,

  plant: `<style>
.app{min-height:780px;background:#f3f7ee;color:#17301f;display:flex;flex-direction:column}
.pic{height:290px;background:#bfe0c0;overflow:hidden}.pic svg{display:block;width:100%;height:100%}
.b{padding:22px 20px 20px;flex:1;display:flex;flex-direction:column}
h1{margin:0 0 18px;font-size:30px;line-height:1.1}
.r{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;margin-bottom:18px}
.c{width:78px;height:78px;margin:0 auto 6px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:18px;background:#fff;border:5px solid var(--k)}
.r span{font-size:15px}
.t{display:flex;justify-content:space-between;padding:13px 0;border-top:1px solid #cfdccb}.t span:last-child{color:#48604f}
button{margin-top:auto;min-height:54px;border:0;border-radius:27px;background:#1f6b3b;color:#fff;font:700 17px system-ui;cursor:pointer}
</style><div class="app"><div class="pic"><svg viewBox="0 0 390 290" preserveAspectRatio="xMidYMid slice"><rect y="232" width="390" height="58" fill="#8fc39a"/><path d="M195 205C190 150 150 110 92 104c10 52 48 88 103 101z" fill="#2f8f52"/><path d="M195 205c4-66 48-116 118-120-8 64-54 108-118 120z" fill="#1f6b3b"/><path d="M195 205C176 140 184 76 214 34c28 52 22 118-19 171z" fill="#3fa866"/><path d="M146 200h98l-13 66h-72z" fill="#e2734a"/><path d="M138 188h114v22H138z" fill="#f08a5f"/></svg></div>
<div class="b"><h1>Kitchen peace lily</h1><div class="r"><div><div class="c" style="--k:#3b9fd1" id="w">20%</div><span>Water</span></div><div><div class="c" style="--k:#f0b429">Good</div><span>Light</span></div><div><div class="c" style="--k:#e2734a">19°</div><span>Room</span></div></div>
<div class="t"><span>Water</span><span id="n">Today</span></div><div class="t"><span>Turn the pot</span><span>Friday</span></div>
<button id="g">Water now</button></div></div><script>document.getElementById('g').onclick=function(){document.getElementById('w').textContent='100%';document.getElementById('n').textContent='In 7 days';this.textContent='Watered'}<\/script>`,

  ticket: `<style>
.app{min-height:780px;background:#fff;color:#10233d;padding:48px 20px 20px;display:flex;flex-direction:column}
h1{font-size:28px;margin:0 0 16px}.trip{background:#e8f0fb;border-radius:18px;padding:18px;margin-bottom:22px}
.trip b{font-size:20px}.trip p{margin:4px 0 0}
label{display:block;font-weight:600;font-size:15px;margin-bottom:6px}
input[type=text]{width:100%;height:50px;border:1.5px solid #71809a;border-radius:12px;padding:0 14px;font:17px system-ui;color:inherit;background:#fff;margin-bottom:16px}
.bad input{border:2px solid #b3261e;margin-bottom:6px}.bad p{margin:0 0 16px;color:#b3261e;font-size:15px}
.ok{display:flex;gap:12px;align-items:center;min-height:44px;font-weight:400;font-size:16px}.ok input{width:24px;height:24px;margin:0}
.pay{margin-top:auto;min-height:56px;border:0;border-radius:28px;background:#174ea6;color:#fff;font:700 18px system-ui}
.no{min-height:48px;border:0;background:none;color:#174ea6;font:600 16px system-ui}
</style><div class="app"><h1>Your booking</h1><div class="trip"><b>London to Bristol</b><p>Friday, 09:30 to 11:12</p><p>1 adult, any seat</p></div>
<label for="a">Name on card</label><input id="a" type="text" value="S. Example"><div class="bad"><label for="b">Expiry date</label><input id="b" type="text" value="03/24"><p>This card has expired. Try another card or check the date.</p></div>
<label class="ok"><input type="checkbox"> Email me offers</label><button class="pay">Pay £38.50</button><button class="no">Cancel</button></div>`,
};

// The screen with problems, used by "Critique a screen". It is a picture, so Claude sees only what you see.
window.BAD = `<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1560" viewBox="0 0 390 780" font-family="Helvetica,Arial,sans-serif"><rect width="390" height="780" fill="#fff"/><text x="195" y="66" text-anchor="middle" font-size="17" fill="#333">Your booking</text><rect x="20" y="98" width="350" height="112" fill="#fafafa"/><g fill="#b9b9b9"><text x="34" y="132" font-size="15">London to Bristol</text><text x="34" y="156" font-size="13">Friday, 09:30 to 11:12, 1 adult, any seat</text><text x="34" y="190" font-size="11">£38.50</text></g><g font-size="12" fill="#8a8a8a"><text x="20" y="250">NAME ON CARD</text><text x="20" y="330">EXPIRY</text></g><rect x="20" y="260" width="350" height="40" fill="none" stroke="#ccc"/><text x="32" y="285" font-size="15" fill="#333">S. Example</text><rect x="20" y="340" width="350" height="40" fill="none" stroke="#e53935" stroke-width="1.5"/><text x="32" y="365" font-size="15" fill="#333">03/24</text><rect x="20" y="436" width="10" height="10" fill="#1e88e5"/><path d="M22 441l2.5 2.5 4-5" stroke="#fff" fill="none"/><text x="36" y="445" font-size="11" fill="#8a8a8a">Email me offers</text><rect x="20" y="684" width="170" height="46" fill="#1e88e5"/><rect x="200" y="684" width="170" height="46" fill="#1e88e5"/><g font-size="15" fill="#fff" text-anchor="middle"><text x="105" y="712">Submit</text><text x="285" y="712">Cancel</text></g></svg>`;

window.NOTES = [
  { x: 50, y: 90.5, title: "The two buttons look the same", why: "Paying and cancelling have the same colour and size, and “Submit” doesn't say that money will be taken.", fix: "One strong button that says “Pay £38.50”, with Cancel as plain text below it." },
  { x: 90, y: 46, title: "The red box doesn't say what's wrong", why: "Only the colour signals an error. Someone who can't see red gets nothing, and nobody learns that the card has expired.", fix: "Say it in words under the field: “This card has expired.”" },
  { x: 88, y: 17, title: "The trip is too pale to read", why: "This grey on near-white has a contrast of about 2 to 1. The accessibility guideline is 4.5 to 1.", fix: "Use the main text colour for the route and time." },
  { x: 26, y: 24, title: "The price is the smallest thing here", why: "It's what people check before paying, and it's set in the smallest, palest text.", fix: "Put the price on the pay button." },
  { x: 46, y: 56.5, title: "The offers box is tiny and already ticked", why: "It's far smaller than a fingertip, and it opts people in without asking.", fix: "A larger box, unticked, with the whole line tappable." },
];

window.ANSWERS = [
  { q: "How do I repot a monstera?", blocks: [
    { type: "checklist", title: "Get ready", items: ["A pot one size up, with drainage holes", "Fresh, chunky potting mix", "A stake or moss pole", "Something to cover the floor"] },
    { type: "steps", title: "Repot it", items: [ { title: "Water it the day before", detail: "Damp roots come out more easily." }, { title: "Ease it out", detail: "Tip the pot sideways and support the stem." }, { title: "Loosen the roots", detail: "Trim any that are brown and soft." }, { title: "Settle it in", detail: "Keep the soil at the same height on the stem as before." }, { title: "Water, then leave it", detail: "A little drooping for a few days is normal." } ] } ] },
  { q: "Should I cycle or take the train to work?", blocks: [
    { type: "compare", title: "Side by side", a: "Cycle", b: "Train", rows: [ ["Cost", "Very little once you own a bike", "A fare every trip"], ["Time", "About the same every day", "Depends on delays"], ["Bad weather", "You get wet", "You stay dry"], ["On the way", "Exercise", "Time to read"] ] },
    { type: "choice", title: "How far is it?", options: [ { label: "Under 5 km", result: "Cycle. Door to door, it's often as quick as the train." }, { label: "5 to 12 km", result: "Try cycling twice a week and see how it feels." }, { label: "Further", result: "Take the train, or cycle to a station closer in." } ] } ] },
  { q: "How much paint do I need for my bedroom?", blocks: [
    { type: "estimate", title: "Paint for the walls", op: "multiply", factor: 0.1, base: 0, suffix: " litres", inputs: [ { label: "Distance around the room (m)", min: 6, max: 30, step: 1, value: 14 }, { label: "Wall height (m)", min: 2, max: 4, step: 0.1, value: 2.4 }, { label: "Coats", min: 1, max: 3, step: 1, value: 2 } ] },
    { type: "note", text: "This assumes a litre covers about 10 square metres. Check the tin, and buy a little extra for touch-ups." } ] },
];

window.FORMS = [
  { q: "So the kitchen tap's been dripping since, I think, Tuesday. It's not terrible, but the cupboard under it is getting wet. I work from home on Thursdays.", fields: {
    problem: { value: "Kitchen tap is dripping and the cupboard under it is getting wet", state: "said", why: "the kitchen tap's been dripping" },
    room: { value: "Kitchen", state: "said", why: "the kitchen tap" },
    since: { value: "Tuesday", state: "guessed", why: "since, I think, Tuesday" },
    urgency: { value: "Soon", state: "guessed", why: "not terrible, but … getting wet" },
    visit: { value: "Thursday", state: "guessed", why: "I work from home on Thursdays" },
    access: { value: "", state: "missing", why: "Should they ring the bell, or is there a key safe?" } } },
  { q: "There's no heating at all and the baby's freezing. Come any time, just ring the top bell.", fields: {
    problem: { value: "No heating at all", state: "said", why: "no heating at all" },
    room: { value: "Whole home", state: "guessed", why: "no heating at all" },
    since: { value: "", state: "missing", why: "When did the heating stop?" },
    urgency: { value: "Emergency", state: "guessed", why: "the baby's freezing" },
    visit: { value: "Any time", state: "said", why: "Come any time" },
    access: { value: "Ring the top bell", state: "said", why: "just ring the top bell" } } },
];

window.DAY = [
  { id: "standup", title: "Team catch-up", start: "09:00", end: "09:30", others: 6 },
  { id: "brief", title: "Write project brief", start: "10:00", end: "11:30", others: 0 },
  { id: "lunch", title: "Lunch with a friend", start: "12:30", end: "13:30", others: 1 },
  { id: "review", title: "Design review", start: "14:00", end: "15:00", others: 4 },
  { id: "email", title: "Reply to emails", start: "15:00", end: "16:00", others: 0 },
  { id: "gym", title: "Gym", start: "17:00", end: "18:00", others: 0 },
];

window.PLANS = [
  { q: "I'm not feeling well. Clear my afternoon.", reply: "I'd cancel everything after lunch. I left lunch alone because it starts before 1. Say so if you want that gone too.", changes: [ { op: "cancel", id: "review" }, { op: "cancel", id: "email" }, { op: "cancel", id: "gym" } ] },
  { q: "Make room for a half-hour walk before lunch.", reply: "You're free from 11:30, so a walk fits right before lunch.", changes: [ { op: "add", title: "Walk", start: "12:00", end: "12:30" } ] },
  { q: "I need two hours to write, and move the gym earlier.", reply: "Your brief can run until 12:00, and the gym can start an hour earlier.", changes: [ { op: "move", id: "brief", start: "10:00", end: "12:00" }, { op: "move", id: "gym", start: "16:00", end: "17:00" } ] },
];
