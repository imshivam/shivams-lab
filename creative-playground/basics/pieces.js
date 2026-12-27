// Saved pieces, written by Claude. They play without asking Claude again.
// Each one has the same shape as what the live version gets back.
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s.trim()}</svg>`;

const lighthouse = {
  id: "lighthouse",
  text: "A lighthouse in a storm",
  pieces: {
    drawing: svg(800, 600, `
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101b3b"/><stop offset="1" stop-color="#3f6f8f"/></linearGradient><linearGradient id="b" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#s)"/>
<path d="M0 90c70-50 150-30 190 0 60-50 150-40 190 10 70-40 160-30 200 20 60-40 150-30 220 0V0H0z" fill="#0b132c"/>
<path d="M0 150c90-40 170-20 230 10 80-40 180-20 240 20 90-40 220-30 330 0V0H0z" fill="#16224a" opacity=".8"/>
<path d="M210 20l-34 82 26-6-40 92 78-112-28 6 28-62z" fill="#fdf6d0"/>
<path d="M560 176L0 60v230z" fill="url(#b)"/>
<path d="M0 400c60-34 110-34 170 0s110 34 170 0 110-34 170 0 110 34 170 0 80-24 120-14v214H0z" fill="#2b5876"/>
<path d="M430 470c30-80 70-104 130-110 80-4 130 30 170 110l40 60H400z" fill="#1a1f33"/>
<path d="M560 360c70 0 124 34 164 110l40 60H610c10-70-10-130-50-170z" fill="#0f1322"/>
<path d="M530 210h72l20 170H510z" fill="#f4efe6"/>
<path d="M572 210h30l20 170h-44z" fill="#cfc8bd"/>
<path d="M526 244h80l5 38h-90z" fill="#d8412f"/>
<path d="M517 318h98l5 38H512z" fill="#d8412f"/>
<path d="M573 244h33l5 38h-37zM575 318h40l5 38h-43z" fill="#a92c1e"/>
<rect x="518" y="198" width="96" height="13" rx="3" fill="#1a1f33"/>
<rect x="538" y="152" width="56" height="47" fill="#ffe884"/>
<path d="M552 152v47M566 152v47M580 152v47" stroke="#1a1f33" stroke-width="4"/>
<path d="M530 153c6-26 20-36 36-36s30 10 36 36z" fill="#d8412f"/>
<circle cx="566" cy="113" r="6" fill="#1a1f33"/>
<path d="M555 380v-24a11 11 0 0 1 22 0v24z" fill="#1a1f33"/>
<circle cx="560" cy="300" r="8" fill="#ffe884"/>
<path d="M150 398l120-14-22 40h-76z" fill="#7b3f2a"/>
<path d="M206 388l-6-84 50 70z" fill="#f4efe6"/>
<path d="M202 304l-34 78 36 4z" fill="#ddd5c8"/>
<path d="M0 452c70-44 130-40 190 4s120 40 180 0 130-46 200 0 140 36 230-10v154H0z" fill="#1d4461"/>
<path d="M372 470c26-30 58-34 84-14 22-26 60-26 82-2 26-22 62-20 84 4 28-20 62-14 82 10 22-10 44-4 56 10-60 18-120 6-180 4-70-2-140 10-208-12z" fill="#eaf4f7"/>
<circle cx="404" cy="424" r="8" fill="#eaf4f7"/>
<circle cx="432" cy="402" r="5" fill="#eaf4f7"/>
<circle cx="742" cy="432" r="7" fill="#eaf4f7"/>
<path d="M0 524c90-50 160-40 230 0s150 40 230-4 210-36 340 14v66H0z" fill="#12304a"/>
<path d="M40 512c50-24 90-24 130-6M300 540c50 10 90 4 130-18M560 502c50-10 100-4 140 12" fill="none" stroke="#7fb0c4" stroke-width="6" stroke-linecap="round"/>
<path d="M90 210l-22 60M250 240l-22 60M340 90l-22 60M430 210l-22 60M690 120l-22 60M740 270l-22 60M660 250l-22 60M480 60l-22 60M120 330l-22 60M390 320l-22 60" stroke="#cfe3ec" stroke-width="3" stroke-linecap="round" opacity=".6"/>`),

    music: { bpm: 76, root: 57, mood: "dark", beats: 16, tracks: [
      { name: "Sea", sound: "wave", oct: 0, notes: [[0, 0, 4, .7], [4, 0, 4, .5], [8, 0, 4, .8], [12, 0, 4, .5]] },
      { name: "Strings", sound: "pad", oct: 0, notes: [[0, 0, 4, .6], [0, 2, 4, .5], [0, 4, 4, .5], [4, -2, 4, .6], [4, 0, 4, .5], [4, 2, 4, .5], [8, -4, 4, .6], [8, -2, 4, .5], [8, 0, 4, .5], [12, -3, 4, .6], [12, -1, 4, .5], [12, 1, 4, .5]] },
      { name: "Low", sound: "bass", oct: -2, notes: [[0, 0, 3, .9], [3, 4, 1, .6], [4, 5, 3, .9], [8, 3, 3, .9], [11, 3, 1, .6], [12, 4, 4, .9]] },
      { name: "Lamp", sound: "bell", oct: 1, notes: [[0, 4, 2, .8], [2, 7, 2, .7], [4, 6, 1.5, .8], [5.5, 5, .5, .5], [6, 4, 2, .7], [8, 2, 2, .8], [10, 3, 1, .6], [11, 4, 1, .6], [12, 1, 4, .8]] },
      { name: "Thunder", sound: "kick", oct: 0, notes: [[0, 0, 1, .9], [.5, 0, 1, .4], [8, 0, 1, .9], [14.5, 0, 1, .5], [15, 0, 1, .7]] },
    ] },

    "writing:haiku": { title: "", lines: ["Rain erases sea.", "The lamp draws it back again,", "stroke by patient stroke."] },
    "writing:verse": { title: "The keeper's side of it", lines: ["The wind had been at the door since four,", "and the door had begun to agree.", "I carried the oil up a hundred stairs", "to argue my case with the sea.", "", "It threw what it had at the glass all night.", "I answered it, turn by turn.", "There's nothing to say to a storm like that", "but burn, and burn, and burn."] },
    "writing:story": { title: "", lines: ["The relief boat was nine days late when Ines heard the knocking. It wasn't the wind, which knocked at everything. It was three even taps, low on the door, the way a person knocks when they are being polite.", "", "She looked at the stairs, and at the lamp that would need her in four minutes. Then she looked at the barometer, because it was the only other thing in the room that had ever told her the truth."] },
    "writing:scene": { title: "Lamp room, night", lines: ["Rain hits the glass sideways. INES winds the lamp. TOM, soaked, stands in the doorway holding one shoe.", "", "INES: You rowed.", "", "TOM: Parts of it.", "", "INES: In this.", "", "TOM: It was nicer when I left.", "", "The light goes round. For a second they can both see how high the water is. Then they can't.", "", "INES: Put the kettle on."] },

    "poster:swiss": svg(600, 800, `
<rect width="600" height="800" fill="#e6321e"/>
<path d="M430 250L0 60v400z" fill="#fff"/>
<rect x="400" y="200" width="60" height="100" fill="#111"/>
<rect x="400" y="300" width="60" height="500" fill="#111"/>
<text x="40" y="600" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="84" fill="#fff" letter-spacing="-3">Keep</text>
<text x="40" y="678" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="84" fill="#fff" letter-spacing="-3">the light</text>
<text x="40" y="756" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="84" fill="#fff" letter-spacing="-3">on</text>`),
    "poster:punk": svg(600, 800, `
<rect width="600" height="800" fill="#f5e400"/>
<path d="M-20 520L620 360v460H-20z" fill="#111"/>
<path d="M360 -20l-150 330 90-20-120 260 260-350-100 20 130-240z" fill="#ff2d87"/>
<g transform="rotate(-9 100 180)"><rect x="24" y="90" width="118" height="160" fill="#111"/><text x="38" y="222" font-family="Georgia,serif" font-weight="700" font-size="140" fill="#fff">S</text></g>
<g transform="rotate(6 220 190)"><rect x="150" y="110" width="116" height="150" fill="#fff"/><text x="164" y="236" font-family="Impact,sans-serif" font-size="140" fill="#111">T</text></g>
<g transform="rotate(-5 330 200)"><rect x="262" y="130" width="124" height="140" fill="#ff2d87"/><text x="270" y="246" font-family="Courier New,monospace" font-weight="700" font-size="150" fill="#111">o</text></g>
<g transform="rotate(8 440 190)"><rect x="376" y="104" width="108" height="160" fill="#111"/><text x="386" y="236" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="130" fill="#f5e400">R</text></g>
<g transform="rotate(-7 530 200)"><rect x="472" y="130" width="122" height="136" fill="#fff"/><text x="480" y="244" font-family="Georgia,serif" font-style="italic" font-size="120" fill="#111">M</text></g>
<path d="M250 780l30-270h70l30 270z" fill="#fff"/>
<path d="M271 590h88l5 50h-99zM261 690h108l6 50H255z" fill="#ff2d87"/>
<rect x="272" y="450" width="86" height="56" fill="#f5e400"/>
<g transform="rotate(-14 440 660)"><rect x="392" y="600" width="190" height="46" fill="#f5e400"/><text x="402" y="634" font-family="Courier New,monospace" font-weight="700" font-size="30" fill="#111">STAY LOUD</text></g>`),
    "poster:quiet": svg(600, 800, `
<rect width="600" height="800" fill="#0e2a3f"/>
<path d="M0 640c100-16 200-16 300 0s200 16 300 0v160H0z" fill="#0a1f30"/>
<path d="M455 640l5-64h20l5 64z" fill="#dfe8ea"/>
<rect x="461" y="562" width="18" height="14" fill="#ffd977"/>
<path d="M461 569L60 520v98z" fill="#ffd977" opacity=".18"/>
<text x="60" y="130" font-family="Georgia,serif" font-size="34" fill="#dfe8ea">Somebody is awake</text>
<text x="60" y="174" font-family="Georgia,serif" font-size="34" fill="#dfe8ea">so that you can sleep.</text>`),

    motion: `
// A sea at night. The beam goes round and lights the rain it passes through.
const L = [w * .72, h * .36];
const a = t * .8;
c.fillStyle = '#0c1734'; c.fillRect(0, 0, w, h);
const flash = Math.sin(t * .9) > .995 ? .5 : 0;
if (flash) { c.fillStyle = 'rgba(220,230,255,' + flash + ')'; c.fillRect(0, 0, w, h); }
const R = Math.hypot(w, h);
for (const side of [0, Math.PI]) {
  const g = c.createRadialGradient(L[0], L[1], 0, L[0], L[1], R);
  g.addColorStop(0, 'rgba(255,240,170,.85)'); g.addColorStop(1, 'rgba(255,240,170,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(L[0], L[1]);
  c.arc(L[0], L[1], R, a + side - .14, a + side + .14); c.fill();
}
if (!s.rain) s.rain = Array.from({ length: 320 }, () => [Math.random(), Math.random(), .6 + Math.random()]);
const n = Math.floor(160 * k);
c.lineWidth = 1.5;
for (let i = 0; i < Math.min(n, 320); i++) {
  const r = s.rain[i];
  const y = ((r[1] + t * .9 * r[2]) % 1) * h, x = (((r[0] - t * .25 * r[2]) % 1) + 1) % 1 * w;
  const d = Math.abs(Math.sin(Math.atan2(y - L[1], x - L[0]) - a));
  c.strokeStyle = d < .14 ? 'rgba(255,250,215,.95)' : 'rgba(150,180,215,.3)';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 16); c.stroke();
}
c.fillStyle = '#080d1c'; c.beginPath(); c.ellipse(w * .74, h * .8, w * .17, h * .17, 0, 0, 7); c.fill();
const u = h / 100;
c.fillStyle = '#f1ece2'; c.beginPath(); c.moveTo(L[0] - 3 * u, L[1] + 3 * u); c.lineTo(L[0] + 3 * u, L[1] + 3 * u); c.lineTo(L[0] + 5 * u, h * .72); c.lineTo(L[0] - 5 * u, h * .72); c.fill();
c.fillStyle = '#d8412f'; c.fillRect(L[0] - 3.6 * u, h * .46, 7.2 * u, 5 * u); c.fillRect(L[0] - 4.3 * u, h * .58, 8.6 * u, 5 * u);
c.fillStyle = '#ffe884'; c.fillRect(L[0] - 2.4 * u, L[1] - 2.5 * u, 4.8 * u, 5.5 * u);
c.fillStyle = '#d8412f'; c.beginPath(); c.arc(L[0], L[1] - 2.3 * u, 3.4 * u, Math.PI, 0); c.fill();
['#28567a', '#1b4263', '#11304b', '#0b2238'].forEach((col, i) => {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
  const base = h * (.7 + i * .075), amp = h * .022 * k * (1 + i * .3);
  for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, base + Math.sin(x / (70 + i * 24) + t * (1.1 + i * .25)) * amp + Math.sin(x / 31 - t * 1.7) * amp * .35);
  c.lineTo(w, h); c.fill();
});`,

    space: { sky: ["#101b3b", "#4d7d98"], objects: [
      { shape: "box", size: [16, .6, 16], pos: [0, -.9, 0], color: "#1f4a69" },
      { shape: "sphere", size: [2.6], pos: [.2, -.9, 0], squash: .55, color: "#20263b" },
      { shape: "sphere", size: [1.5], pos: [-1.7, -.8, .9], squash: .6, color: "#2a3149" },
      { shape: "sphere", size: [1.2], pos: [2.1, -.8, -.9], squash: .55, color: "#181d30" },
      { shape: "cylinder", size: [.78, .92, 1], pos: [0, .9, 0], color: "#f4efe6" },
      { shape: "cylinder", size: [.66, .78, .9], pos: [0, 1.85, 0], color: "#d8412f" },
      { shape: "cylinder", size: [.55, .66, .9], pos: [0, 2.75, 0], color: "#f4efe6" },
      { shape: "cylinder", size: [.46, .55, .7], pos: [0, 3.55, 0], color: "#d8412f" },
      { shape: "cylinder", size: [.72, .72, .12], pos: [0, 3.96, 0], color: "#20263b" },
      { shape: "cylinder", size: [.4, .4, .6], pos: [0, 4.32, 0], color: "#ffe884", glow: true },
      { shape: "cone", size: [.56, .5], pos: [0, 4.87, 0], color: "#d8412f" },
      { shape: "sphere", size: [.09], pos: [0, 5.17, 0], color: "#20263b" },
      { shape: "cone", size: [.9, 6], pos: [3.3, 4.32, 0], rot: [0, 0, 90], color: "#fff0a8", opacity: .22, glow: true },
      { shape: "box", size: [.36, .6, .12], pos: [0, .75, .88], color: "#20263b" },
      { shape: "torus", size: [1.5, .16], pos: [-4, -.55, 2.6], rot: [90, 0, 0], color: "#dcebf0", move: "bob" },
      { shape: "torus", size: [1, .12], pos: [4.4, -.55, -2.8], rot: [90, 0, 0], color: "#dcebf0", move: "bob" },
      { shape: "box", size: [1.5, .4, .6], pos: [-4, -.25, 2.6], color: "#7b3f2a", move: "sway" },
      { shape: "cylinder", size: [.04, .04, 1.4], pos: [-4, .6, 2.6], color: "#3a2016", move: "sway" },
      { shape: "cone", size: [.5, 1.1], pos: [-3.95, .75, 2.6], color: "#f4efe6", move: "sway" },
      { shape: "sphere", size: [1], pos: [-3.6, 5.6, -3], squash: .5, color: "#27345c", move: "bob" },
      { shape: "sphere", size: [1.3], pos: [-2.4, 5.9, -3.2], squash: .5, color: "#1d284b", move: "bob" },
      { shape: "sphere", size: [.9], pos: [-1.2, 5.6, -3], squash: .5, color: "#27345c", move: "bob" },
    ] },

    game: `
// Aim the lamp. A boat that stays in the light long enough turns away from the rocks.
if (!s.on || (s.over && p.tap)) { s.on = 1; s.over = 0; s.boats = []; s.score = 0; s.lives = 3; s.next = .4; }
const X = w / 2, Y = h * .86, a = Math.min(-.12, Math.max(-Math.PI + .12, Math.atan2(Math.min(p.y, Y - 10) - Y, p.x - X)));
c.fillStyle = '#0d2338'; c.fillRect(0, 0, w, h);
c.strokeStyle = '#1b3c58'; c.lineWidth = 3;
for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, h * (i + .5) / 10 + Math.sin(x / 40 + t * 1.4 + i) * 5); c.stroke(); }
const g = c.createRadialGradient(X, Y, 0, X, Y, h * 1.05);
g.addColorStop(0, 'rgba(255,238,150,.95)'); g.addColorStop(1, 'rgba(255,238,150,.08)');
c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, h * 1.4, a - .13, a + .13); c.fill();
if (!s.over) {
  s.next -= dt;
  if (s.next < 0) { s.next = Math.max(.7, 2.2 - s.score * .05); s.boats.push({ x: w * (.12 + Math.random() * .76), y: -20, lit: 0, v: h * (.075 + Math.random() * .05 + s.score * .0015) }); }
}
for (const b of s.boats) {
  if (b.safe) { b.y -= h * .35 * dt; b.x += (b.x < X ? -1 : 1) * w * .12 * dt; }
  else if (!s.over) {
    b.y += b.v * dt;
    if (Math.abs(Math.atan2(b.y - Y, b.x - X) - a) < .13) b.lit += dt; else b.lit = Math.max(0, b.lit - dt * .5);
    if (b.lit > .7) { b.safe = 1; s.score++; }
    if (b.y > h * .78) { b.gone = 1; if (--s.lives <= 0) s.over = 1; }
  }
  if (b.y < -60) b.gone = 1;
  c.save(); c.translate(b.x, b.y); c.rotate(Math.sin(t * 3 + b.x) * .12); if (b.safe) c.scale(1, 1);
  c.fillStyle = b.safe ? '#7fe0c3' : '#e8734a'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.lineTo(12, 12); c.lineTo(-12, 12); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-1, -3); c.lineTo(-1, -28); c.lineTo(15, -3); c.fill();
  if (b.lit > 0 && !b.safe) { c.fillStyle = '#ffe884'; c.fillRect(-18, 18, 36 * Math.min(1, b.lit / .7), 4); }
  c.restore();
}
s.boats = s.boats.filter(b => !b.gone);
c.fillStyle = '#070d18'; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 12; i++) c.lineTo(w * i / 12, h * (i % 2 ? .82 : .9)); c.lineTo(w, h); c.fill();
c.fillStyle = '#f4efe6'; c.fillRect(X - 14, Y, 28, h - Y); c.fillStyle = '#ffe884'; c.beginPath(); c.arc(X, Y, 15, 0, 7); c.fill();
c.fillStyle = '#fff'; c.font = '600 18px system-ui'; c.textAlign = 'left'; c.fillText('Saved ' + s.score, 18, 32); c.textAlign = 'right'; c.fillText('Lives ' + s.lives, w - 18, 32);
c.textAlign = 'center';
if (s.over) { c.font = '700 30px system-ui'; c.fillText('You saved ' + s.score, X, h * .42); c.font = '500 18px system-ui'; c.fillText('Tap to play again', X, h * .42 + 32); }
else if (s.score < 1) c.fillText('Hold the light on a boat to turn it away', X, h * .5);`,

    screen: `<style>
.app{min-height:780px;background:#0e2338;color:#fff;padding:52px 20px 20px;display:flex;flex-direction:column}
h1{font-size:34px;line-height:1.05;margin:0 0 6px}.app>p{margin:0 0 20px;color:#c3d5e2}
.lamp{position:relative;height:210px;border-radius:24px;background:#081626;overflow:hidden;margin-bottom:18px}
.beam{position:absolute;left:50%;top:50%;width:420px;height:420px;margin:-210px;background:conic-gradient(from 75deg,transparent,#ffe88499 15deg,transparent 30deg);animation:r 6s linear infinite}
.bulb{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:#ffe884}
.off .beam{display:none}.off .bulb{background:#4a5a68}@keyframes r{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){.beam{animation:none}}
.row{display:flex;justify-content:space-between;gap:12px;padding:15px 0;border-top:1px solid #2b455c;font-size:17px}.row b{font-variant-numeric:tabular-nums}
button{margin-top:auto;min-height:56px;border:0;border-radius:28px;background:#ffe884;color:#0e2338;font:700 18px system-ui;cursor:pointer}
</style><div class="app"><h1 id="h">The light is on</h1><p id="s">Wind the lamp again by 02:40.</p>
<div class="lamp" id="l"><div class="beam"></div><div class="bulb"></div></div>
<div class="row"><span>Wind</span><b>58 mph, south-west</b></div><div class="row"><span>Waves</span><b>6.2 m, rising</b></div><div class="row"><span>Boats in sight</span><b>2</b></div>
<button id="b">Wind the lamp</button></div>
<script>document.getElementById('b').onclick=function(){document.getElementById('s').textContent='Wound just now. Next at 06:40.';this.textContent='Done'}<\/script>`,
  },
};

const bill = {
  id: "bill",
  text: "Splitting the bill with friends",
  pieces: {
    drawing: svg(800, 600, `
<rect width="800" height="600" fill="#f7c9b6"/>
<circle cx="400" cy="320" r="360" fill="#b5533c"/>
<circle cx="400" cy="312" r="352" fill="#cf6a4e"/>
<ellipse cx="392" cy="338" rx="186" ry="178" fill="#8f3f2c"/>
<circle cx="392" cy="318" r="180" fill="#fff"/>
<circle cx="392" cy="318" r="158" fill="#eee6dc"/>
<path d="M392 318L516 232A151 151 0 1 1 392 167z" fill="#d99a4a"/>
<path d="M392 318L504 240A137 137 0 1 1 392 181z" fill="#f6cf5b"/>
<path d="M392 318L504 240A137 137 0 0 1 516 379z" fill="#efc04a"/>
<path d="M430 268L436 118A150 150 0 0 1 548 188z" fill="#d99a4a"/>
<path d="M430 268L436 133A135 135 0 0 1 536 196z" fill="#f6cf5b"/>
<circle cx="466" cy="178" r="17" fill="#c8392b"/>
<circle cx="330" cy="260" r="19" fill="#c8392b"/>
<circle cx="320" cy="360" r="19" fill="#c8392b"/>
<circle cx="400" cy="402" r="19" fill="#c8392b"/>
<circle cx="466" cy="326" r="19" fill="#c8392b"/>
<circle cx="372" cy="316" r="15" fill="#c8392b"/>
<path d="M352 214c16-10 30-4 34 10-16 8-28 4-34-10zM286 306c4-16 18-22 32-14-4 16-18 22-32 14zM426 356c14-10 28-6 32 8-14 10-28 6-32-8z" fill="#3b7d44"/>
<path d="M596 180l116 20-44 252-22-16-20 10-16-16-22 8-18-14-16 4z" fill="#7d3423"/>
<path d="M590 168l116 20-44 252-22-16-20 10-16-16-22 8-18-14-16 4z" fill="#fffdf6"/>
<path d="M606 200l76 13M602 226l70 12M598 252l74 13M593 278l54 9M588 304l66 12" stroke="#a79f92" stroke-width="7" stroke-linecap="round"/>
<path d="M582 346l70 12" stroke="#222" stroke-width="13" stroke-linecap="round"/>
<circle cx="150" cy="208" r="66" fill="#7d3423"/>
<circle cx="146" cy="200" r="66" fill="#fff"/>
<circle cx="146" cy="200" r="54" fill="#8d1f3c"/>
<path d="M112 180a42 42 0 0 1 44-20" fill="none" stroke="#c9587a" stroke-width="8" stroke-linecap="round"/>
<circle cx="134" cy="452" r="33" fill="#7d3423"/>
<circle cx="131" cy="446" r="33" fill="#e3a92f"/>
<circle cx="131" cy="446" r="23" fill="#f4ca5c"/>
<circle cx="184" cy="484" r="29" fill="#7d3423"/>
<circle cx="181" cy="478" r="29" fill="#b9c1c8"/>
<circle cx="181" cy="478" r="19" fill="#dfe4e8"/>
<circle cx="112" cy="502" r="25" fill="#7d3423"/>
<circle cx="110" cy="497" r="25" fill="#c17a4a"/>`),

    music: { bpm: 116, root: 60, mood: "bright", beats: 16, tracks: [
      { name: "Taps", sound: "hat", oct: 0, notes: [[.5, 0, .2, .5], [1.5, 0, .2, .5], [2.5, 0, .2, .5], [3.5, 0, .2, .5], [4.5, 0, .2, .5], [5.5, 0, .2, .5], [6.5, 0, .2, .5], [7.5, 0, .2, .5], [8.5, 0, .2, .5], [9.5, 0, .2, .5], [10.5, 0, .2, .5], [11.5, 0, .2, .5], [12.5, 0, .2, .5], [13.5, 0, .2, .5], [14.5, 0, .2, .5], [15.5, 0, .2, .5]] },
      { name: "Beat", sound: "kick", oct: 0, notes: [[0, 0, .5, .8], [2.5, 0, .5, .5], [4, 0, .5, .8], [8, 0, .5, .8], [10.5, 0, .5, .5], [12, 0, .5, .8]] },
      { name: "Claps", sound: "snare", oct: 0, notes: [[2, 0, .3, .5], [6, 0, .3, .5], [10, 0, .3, .5], [14, 0, .3, .5], [15.5, 0, .3, .4]] },
      { name: "Bass", sound: "bass", oct: -2, notes: [[0, 0, .75, .9], [1.5, 4, .5, .7], [2, 7, 1, .8], [4, 5, .75, .9], [5.5, 2, .5, .7], [6, 5, 1, .8], [8, 3, .75, .9], [9.5, 0, .5, .7], [10, 3, 1, .8], [12, 4, .75, .9], [13.5, 1, .5, .7], [14, 4, 1, .8]] },
      { name: "Guitar", sound: "pluck", oct: 0, notes: [[.5, 2, .4, .5], [.5, 4, .4, .5], [2.5, 2, .4, .5], [2.5, 4, .4, .5], [4.5, 0, .4, .5], [4.5, 2, .4, .5], [6.5, 0, .4, .5], [6.5, 2, .4, .5], [8.5, 0, .4, .5], [8.5, 5, .4, .5], [10.5, 0, .4, .5], [10.5, 5, .4, .5], [12.5, 1, .4, .5], [12.5, 6, .4, .5], [14.5, 1, .4, .5], [14.5, 6, .4, .5]] },
      { name: "Tune", sound: "lead", oct: 1, notes: [[0, 4, .5, .7], [.5, 4, .5, .6], [1, 5, .5, .7], [1.5, 4, 1, .7], [3, 2, 1, .6], [4, 2, .5, .7], [4.5, 2, .5, .6], [5, 3, .5, .7], [5.5, 2, 1, .7], [7, 0, 1, .6], [8, 5, .5, .7], [8.5, 5, .5, .6], [9, 7, .5, .7], [9.5, 5, 1, .7], [11, 3, 1, .6], [12, 4, .5, .7], [12.5, 3, .5, .6], [13, 1, .5, .7], [13.5, 4, 1.5, .7]] },
    ] },

    "writing:haiku": { title: "", lines: ["Three friends and one bill.", "Everyone studies the phone", "that can't do the maths."] },
    "writing:verse": { title: "Even", lines: ["You had the wine and I had the bread,", "and Tom had a bite of it all.", "The waiter has brought us a single receipt", "and is studying part of the wall.", "", "We could work it out to the nearest pence,", "with a column for who had the brie,", "or you could get this, and I'll get the next,", "and we'll never be even, all three."] },
    "writing:story": { title: "", lines: ["Nobody had touched the bill for six minutes. It lay in its small steel dish under three mints, and every time the door opened it lifted slightly, as if it might leave on its own.", "", "Asha had already worked out the total. She had also worked out that Tom, who was telling a story about a boat, had begun it at the exact moment the dish came down, and that it was turning out to be a very long story."] },
    "writing:scene": { title: "Pizzeria, late", lines: ["Three friends, one table. Chairs are going up around them. The bill sits in the middle.", "", "ASHA: So, equally.", "", "TOM: Equally. Yes. Or, fairly.", "", "ASHA: What's the difference?", "", "TOM: About eleven pounds.", "", "SAM slowly puts down the last piece of garlic bread."] },

    "poster:swiss": svg(600, 800, `
<rect width="600" height="800" fill="#f4f1ea"/>
<path d="M300 330L300 80A250 250 0 0 1 516.500 455z" fill="#e6321e"/>
<path d="M286 352L502.500 477A250 250 0 0 1 69.500 477z" fill="#111"/>
<path d="M272 330L55.500 455A250 250 0 0 1 272 80z" fill="#1f5fd0"/>
<text x="40" y="722" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="96" fill="#111" letter-spacing="-4">£54 ÷ 3</text>
<text x="42" y="762" font-family="Helvetica,Arial,sans-serif" font-size="24" fill="#111">Dinner is a maths problem with candles.</text>`),
    "poster:punk": svg(600, 800, `
<rect width="600" height="800" fill="#ff5a36"/>
<path d="M-20 260L620 120v300L-20 560z" fill="#111"/>
<g transform="rotate(-6 200 150)"><rect x="40" y="70" width="300" height="130" fill="#fff"/><text x="58" y="172" font-family="Impact,sans-serif" font-size="112" fill="#111">WHO</text></g>
<g transform="rotate(5 400 290)"><rect x="230" y="222" width="330" height="126" fill="#d6ff3d"/><text x="250" y="322" font-family="Georgia,serif" font-weight="700" font-size="108" fill="#111">HAD</text></g>
<g transform="rotate(-4 180 420)"><rect x="50" y="362" width="250" height="110" fill="#ff8fc4"/><text x="66" y="446" font-family="Courier New,monospace" font-weight="700" font-size="104" fill="#111">THE</text></g>
<g transform="rotate(-8 320 600)"><rect x="60" y="510" width="470" height="170" fill="#111"/><text x="84" y="644" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="138" fill="#fff">WINE?</text></g>
<g transform="rotate(12 470 730)"><circle cx="490" cy="716" r="60" fill="#d6ff3d"/><text x="444" y="732" font-family="Impact,sans-serif" font-size="46" fill="#111">£31!!</text></g>`),
    "poster:quiet": svg(600, 800, `
<rect width="600" height="800" fill="#e9dcc9"/>
<circle cx="300" cy="350" r="92" fill="#cbb998"/>
<circle cx="300" cy="344" r="92" fill="#d9b04c"/>
<circle cx="300" cy="344" r="74" fill="none" stroke="#b98f2f" stroke-width="3"/>
<text x="300" y="640" text-anchor="middle" font-family="Georgia,serif" font-size="36" fill="#3a2e20">I'll get the next one.</text>`),

    motion: `
// One pizza keeps dividing between three people, then coming back together.
const cols = ['#ff7a59', '#35c2a1', '#f2b632'], X = w / 2, Y = h / 2, R = Math.min(w, h) * .27;
c.fillStyle = '#2b1436'; c.fillRect(0, 0, w, h);
const wave = .5 - .5 * Math.cos(t * .9), ease = wave * wave * (3 - 2 * wave), spin = t * .22;
c.fillStyle = '#1d0c26';
for (let i = 0; i < 3; i++) {
  const mid = spin + i * Math.PI * 2 / 3, d = ease * R * .95 * k, x = X + Math.cos(mid) * d, y = Y + Math.sin(mid) * d + R * .08;
  c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, mid - Math.PI / 3, mid + Math.PI / 3); c.fill();
}
for (let i = 0; i < 3; i++) {
  const mid = spin + i * Math.PI * 2 / 3, d = ease * R * .95 * k;
  const x = X + Math.cos(mid) * d, y = Y + Math.sin(mid) * d;
  c.save(); c.translate(x, y);
  c.fillStyle = '#d99a4a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, mid - Math.PI / 3, mid + Math.PI / 3); c.fill();
  c.fillStyle = '#f6cf5b'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * .88, mid - Math.PI / 3, mid + Math.PI / 3); c.fill();
  c.globalAlpha = ease; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * .88, mid - Math.PI / 3, mid + Math.PI / 3); c.fill(); c.globalAlpha = 1;
  for (const q of [[.55, -.6], [.62, .55], [.32, 0], [.72, 0]]) {
    c.fillStyle = '#c8392b'; c.beginPath(); c.arc(Math.cos(mid + q[1]) * R * q[0], Math.sin(mid + q[1]) * R * q[0], R * .09, 0, 7); c.fill();
  }
  c.restore();
}
for (let i = 0; i < 24; i++) {
  const o = (t * .25 + i / 24) % 1, m = spin + (i % 3) * Math.PI * 2 / 3 + Math.sin(i * 9) * .5, d = R * (1 + o * 2.2);
  c.globalAlpha = ease * (1 - o); c.fillStyle = cols[i % 3]; c.beginPath(); c.arc(X + Math.cos(m) * d, Y + Math.sin(m) * d, R * .045, 0, 7); c.fill();
}
c.globalAlpha = 1;`,

    space: { sky: ["#f7c9b6", "#fbe6d8"], objects: [
      { shape: "cylinder", size: [3.6, 3.6, .25], pos: [0, 0, 0], color: "#c9694c" },
      { shape: "cylinder", size: [.35, .35, 2.4], pos: [0, -1.3, 0], color: "#7d3423" },
      { shape: "cylinder", size: [1.5, 1.7, .2], pos: [0, -2.5, 0], color: "#7d3423" },
      { shape: "cylinder", size: [1.75, 1.6, .12], pos: [0, .2, 0], color: "#ffffff" },
      { shape: "cylinder", size: [1.5, 1.5, .12], pos: [0, .32, 0], color: "#d99a4a" },
      { shape: "cylinder", size: [1.34, 1.34, .06], pos: [0, .41, 0], color: "#f6cf5b" },
      { shape: "cylinder", size: [.2, .2, .05], pos: [.6, .46, .3], color: "#c8392b" },
      { shape: "cylinder", size: [.2, .2, .05], pos: [-.5, .46, .6], color: "#c8392b" },
      { shape: "cylinder", size: [.2, .2, .05], pos: [-.7, .46, -.35], color: "#c8392b" },
      { shape: "cylinder", size: [.2, .2, .05], pos: [.25, .46, -.75], color: "#c8392b" },
      { shape: "cylinder", size: [.2, .2, .05], pos: [0, .46, 0], color: "#c8392b" },
      { shape: "cylinder", size: [.32, .22, .7], pos: [-2.5, .5, .4], color: "#8d1f3c" },
      { shape: "cylinder", size: [.32, .22, .7], pos: [1.3, .5, -2.3], color: "#8d1f3c" },
      { shape: "cylinder", size: [.32, .22, .7], pos: [1.6, .5, 2.2], color: "#f0b63a" },
      { shape: "box", size: [.75, .03, 1.7], pos: [2.55, .16, .1], rot: [0, 14, 0], color: "#fffdf6" },
      { shape: "box", size: [.5, .02, .07], pos: [2.5, .19, -.3], rot: [0, 14, 0], color: "#a79f92" },
      { shape: "box", size: [.5, .02, .07], pos: [2.55, .19, -.05], rot: [0, 14, 0], color: "#a79f92" },
      { shape: "box", size: [.5, .02, .12], pos: [2.66, .19, .5], rot: [0, 14, 0], color: "#222222" },
      { shape: "cylinder", size: [.24, .24, .09], pos: [-1.3, .18, 2.4], color: "#e3a92f" },
      { shape: "cylinder", size: [.24, .24, .09], pos: [-1.27, .28, 2.38], color: "#f4ca5c" },
      { shape: "cylinder", size: [.24, .24, .09], pos: [-1.32, .38, 2.42], color: "#e3a92f" },
      { shape: "cylinder", size: [.24, .24, .09], pos: [-.7, .18, 2.6], color: "#b9c1c8" },
      { shape: "cylinder", size: [.8, .8, .3], pos: [-4.9, -1.2, 0], color: "#ff7a59" },
      { shape: "cylinder", size: [.8, .8, .3], pos: [2.5, -1.2, 4.2], color: "#35c2a1" },
      { shape: "cylinder", size: [.8, .8, .3], pos: [2.5, -1.2, -4.2], color: "#f2b632" },
    ] },

    game: `
// Catch your own dishes. Anyone else's go on your bill.
const cols = ['#ff7a59', '#35c2a1', '#6da8ff'];
if (!s.on || (s.over && p.tap)) { s.on = 1; s.over = 0; s.d = []; s.ate = 0; s.wrong = 0; s.next = 0; s.x = w / 2; }
c.fillStyle = '#2b1436'; c.fillRect(0, 0, w, h);
c.fillStyle = '#3a1d49'; c.fillRect(0, h - 44, w, 44);
s.x += (p.x - s.x) * Math.min(1, dt * 14);
const P = Math.max(46, w * .08), Y = h - 60, r = Math.max(15, w * .024);
if (!s.over) {
  s.next -= dt;
  if (s.next < 0) { s.next = Math.max(.38, 1 - s.ate * .02); s.d.push({ x: w * (.08 + Math.random() * .84), y: -r, i: Math.random() < .45 ? 0 : 1 + Math.floor(Math.random() * 2), v: h * (.28 + Math.random() * .15 + s.ate * .006) }); }
}
for (const o of s.d) {
  if (!s.over) o.y += o.v * dt;
  if (o.y > Y - 14 && o.y < Y + 16 && Math.abs(o.x - s.x) < P + r * .4) { o.gone = 1; if (o.i === 0) s.ate++; else if (++s.wrong >= 3) s.over = 1; }
  if (o.y > h + r) o.gone = 1;
  c.fillStyle = '#fff'; c.beginPath(); c.arc(o.x, o.y, r + 6, 0, 7); c.fill();
  c.fillStyle = cols[o.i]; c.beginPath(); if (o.i === 0) c.arc(o.x, o.y, r, 0, 7); else if (o.i === 1) c.rect(o.x - r * .7, o.y - r * .7, r * 1.4, r * 1.4); else { c.moveTo(o.x, o.y - r); c.lineTo(o.x + r * .9, o.y + r * .6); c.lineTo(o.x - r * .9, o.y + r * .6); } c.fill();
}
s.d = s.d.filter(o => !o.gone);
c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s.x, Y, P, 13, 0, 0, 7); c.fill();
c.fillStyle = cols[0]; c.beginPath(); c.ellipse(s.x, Y, P * .6, 7, 0, 0, 7); c.fill();
c.fillStyle = '#fff'; c.font = '600 18px system-ui'; c.textAlign = 'left'; c.fillText('Eaten ' + s.ate, 18, 32);
c.textAlign = 'right'; c.fillText('Not yours ' + s.wrong + ' of 3', w - 18, 32); c.textAlign = 'center';
if (s.over) { c.font = '700 30px system-ui'; c.fillText('You paid for everyone', w / 2, h * .42); c.font = '500 18px system-ui'; c.fillText('You ate ' + s.ate + '. Tap to play again', w / 2, h * .42 + 32); }
else if (s.ate < 1) c.fillText('Yours are the orange circles', w / 2, h * .5);`,

    screen: window.BILL_SCREEN,
  },
};

window.IDEAS = [lighthouse, bill];
