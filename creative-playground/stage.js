// Turns what Claude wrote into something you can see. Code runs in a closed frame: no network, no access to this page.
{
const CSP = `<meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data:">`;
const RUN = code => `<!DOCTYPE html>${CSP}<style>html,body{margin:0;height:100%;overflow:hidden;touch-action:none;background:#111}canvas{display:block;width:100%;height:100%}</style><canvas></canvas>
<script>let K={speed:1,amount:1};addEventListener('message',e=>{if(e.source===parent)Object.assign(K,e.data)});onerror=m=>{window.bad=1;parent.postMessage({bad:String(m)},'*')}</script>
<script>window.frame=function(c,w,h,t,dt,p,s,k){
${code.replace(/<\/script/gi, "<\\/script")}
}</script>
<script>{const v=document.querySelector('canvas'),c=v.getContext('2d'),s={},p={x:innerWidth/2,y:innerHeight/2,down:false,tap:false};let t=0,b=performance.now();
let met=false;const at=e=>{met=true;p.x=e.clientX;p.y=e.clientY};onpointermove=at;onpointerdown=e=>{at(e);p.down=p.tap=true};onpointerup=onpointercancel=()=>p.down=false;
if(!window.frame&&!window.bad)parent.postMessage({bad:'The code could not start'},'*');
(function go(n){if(window.bad||!window.frame)return;const r=devicePixelRatio||1,w=innerWidth,h=innerHeight,W=Math.round(w*r),H=Math.round(h*r);if(v.width!==W||v.height!==H){v.width=W;v.height=H}
const dt=Math.min(.05,Math.max(0,(n-b)/1000))*K.speed;b=n;t+=dt;if(!met){p.x=w/2;p.y=h/2}if(!w||!h)return requestAnimationFrame(go);c.setTransform(r,0,0,r,0,0);c.globalAlpha=1;c.clearRect(0,0,w,h);c.save();window.frame(c,w,h,t,dt,p,s,K.amount);c.restore();p.tap=false;requestAnimationFrame(go)})(b)}</script>`;

function frame(el, html, cls) {
  const f = document.createElement("iframe");
  f.setAttribute("sandbox", "allow-scripts"); f.title = "What Claude made"; if (cls) f.className = cls;
  f.srcdoc = html; el.append(f);
  return f;
}
// A picture is shown as an image, which can't run anything. Parts are the shapes, in the order they were written.
function picture(src) {
  const doc = new DOMParser().parseFromString(src, "image/svg+xml"), root = doc.documentElement;
  if (root.nodeName !== "svg" || doc.querySelector("parsererror")) throw new Error("The picture has a mistake in it.");
  const parts = [];
  (function walk(n) { for (const x of n.children) if (x.nodeName === "g") walk(x); else if (!/^(defs|style|title|desc|linearGradient|radialGradient|clipPath|mask|filter)$/.test(x.nodeName)) parts.push(x); })(root);
  return { root, parts };
}
const words = d => d.lines.reduce((n, l) => n + (l.match(/\S+/g) || []).length, 0);

window.Stage = {
  parts(kind, src) { return kind === "svg" ? picture(src).parts.length : kind === "text" ? words(src) : kind === "space" ? src.objects.length : 0; },
  mount(kind, el, src, set, fail) {
    if (kind === "svg") {
      const { root, parts } = picture(src), img = new Image(); img.alt = set.alt; el.append(img);
      const show = () => { parts.forEach((p, i) => i < set.build ? p.removeAttribute("display") : p.setAttribute("display", "none")); img.src = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(root)); };
      show(); return { update: show, end() {} };
    }
    if (kind === "text") {
      const pg = el.appendChild(document.createElement("div")), box = pg.appendChild(document.createElement("div")), all = []; pg.className = "page"; box.className = "text"; pg.tabIndex = 0;
      if (src.title) box.appendChild(document.createElement("h4")).textContent = src.title;
      for (const l of src.lines) { const p = box.appendChild(document.createElement("p")); for (const w of l.match(/\S+/g) || []) { const s = document.createElement("span"); s.textContent = w; p.append(s, " "); all.push(s); } }
      const show = () => all.forEach((s, i) => s.classList.toggle("off", i >= set.build));
      show(); return { update: show, end() {} };
    }
    if (kind === "code") {
      const f = frame(el, RUN(src)), send = () => f.contentWindow?.postMessage({ speed: set.speed, amount: set.amount ?? 1 }, "*");
      const hear = e => { if (e.source === f.contentWindow && e.data?.bad) fail(String(e.data.bad)); };
      addEventListener("message", hear); f.onload = send;
      return { update: send, end() { removeEventListener("message", hear); } };
    }
    if (kind === "html") {
      const f = frame(el, `<!DOCTYPE html>${CSP}<style>*{box-sizing:border-box}body{margin:0;font:17px/1.4 system-ui,sans-serif}</style>${src}`, "phone");
      const fit = () => { const w = set.width, h = 780, k = Math.min(1, el.clientHeight / h, el.clientWidth / w); Object.assign(f.style, { width: w + "px", height: h + "px", transform: `scale(${k}) translate(-50%,-50%)` }); };
      const ro = new ResizeObserver(fit); ro.observe(el); fit();
      return { update: fit, end() { ro.disconnect(); } };
    }
    if (kind === "music") { const m = Music.mount(el, src, set); return { update(k) { if (k === "tempo") m.tempo(set.tempo); }, end: m.end }; }
    if (kind === "space") { let live, dead; Space.mount(el, src, set).then(x => { live = x; if (dead) x.end(); }, e => fail(e.message)); return { update() {}, end() { dead = true; live?.end(); } }; }
  },
};
}
