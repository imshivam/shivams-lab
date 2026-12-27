// The bill-splitting screen, first made for ai-design-playground.
window.BILL_SCREEN = "<style>\n\
.it,.pe{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-align:left}\n\
.it{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:0 20px;border-bottom:1px dashed #d9d3e0}\n\
.it span:first-child{flex:1}.it b{font-weight:600;font-variant-numeric:tabular-nums}\n\
.it[aria-pressed=true]{background:#f4eff8}\n\
.dots{display:flex;gap:4px}.dots i{width:12px;height:12px;border-radius:50%}\n\
.pe{border-radius:18px;padding:14px;background:rgba(255,255,255,.1);border:2px solid transparent}\n\
.pe span{display:flex;align-items:center;gap:7px;font-size:15px}.pe span:before{content:\"\";width:12px;height:12px;border-radius:50%;background:var(--c)}\n\
.pe b{display:block;font-size:21px;margin-top:6px;font-variant-numeric:tabular-nums}\n\
.pe[aria-pressed=true]{border-color:var(--c);background:rgba(255,255,255,.18)}\n\
.sum{display:flex;justify-content:space-between;padding:16px 20px;font-weight:700;font-size:19px}\n\
.app{min-height:780px;background:#2b1436;color:#fff;padding:48px 18px 20px;display:flex;flex-direction:column}\n\
h1{font-size:30px;line-height:1.1;margin:0 0 6px}.app>p{margin:0 0 20px;color:#d9cbe2}\n\
.rc{background:#fff;color:#22102b;border-radius:18px;overflow:hidden}\n\
.people{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0}\n\
.go{margin-top:auto;min-height:54px;border:0;border-radius:27px;background:#fff;color:#2b1436;font:700 17px system-ui}\n\
</style><div class=\"app\"><h1>Who had what?</h1><p>Pick a person, then tap what they had.</p>\n\
<div class=\"rc\"><div id=\"items\"></div><div class=\"sum\"><span>Total</span><span>£54.00</span></div></div>\n\
<div class=\"people\" id=\"people\"></div><button class=\"go\">Send requests</button></div><script>\n\
var P=[['You','#ff7a59'],['Asha','#35c2a1'],['Tom','#f2b632']],me=0;\n\
var I=[['Margherita',1150,[0]],['Nduja pizza',1400,[2]],['Burrata',950,[0,1,2]],['Two beers',1200,[0,2]],['Tiramisu',700,[1]]];\n\
function m(p){return '\\u00a3'+(p/100).toFixed(2)}\n\
function draw(){\n\
 var t=[0,0,0];\n\
 I.forEach(function(i){i[2].forEach(function(p,k){var n=i[2].length;t[p]+=Math.floor(i[1]/n)+(k<i[1]%n?1:0)})});\n\
 document.getElementById('items').innerHTML=I.map(function(i,n){return '<button class=\"it\" data-n=\"'+n+'\" aria-pressed=\"'+(i[2].indexOf(me)>=0)+'\"><span>'+i[0]+'</span><span class=\"dots\">'+i[2].map(function(p){return '<i style=\"background:'+P[p][1]+'\"></i>'}).join('')+'</span><b>'+m(i[1])+'</b></button>'}).join('');\n\
 document.getElementById('people').innerHTML=P.map(function(p,n){return '<button class=\"pe\" data-p=\"'+n+'\" aria-pressed=\"'+(n===me)+'\" style=\"--c:'+p[1]+'\"><span>'+p[0]+'</span><b>'+m(t[n])+'</b></button>'}).join('');\n\
}\n\
document.addEventListener('click',function(e){\n\
 var a=e.target.closest('.pe'),b=e.target.closest('.it');\n\
 if(a)me=+a.dataset.p;\n\
 if(b){var l=I[+b.dataset.n][2],k=l.indexOf(me);if(k<0)l.push(me);else if(l.length>1)l.splice(k,1)}\n\
 if(a||b)draw();\n\
});\n\
draw();\n\
<\/script>";
