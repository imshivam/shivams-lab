// The nine backgrounds. Each is a small GLSL function: fx(p) returns a colour and how much of it covers the page.
// p is the position on screen in soft units (about one unit per screen). Shared by all: the cursor or finger (uM, uP),
// taps (uTap), how far scrolling has slid the picture (uS), how hard scrolling stirs it (uV) or stretches it (uX), the real scroll position (uY), time (uT), and the effect's own two sliders (uA, uB).
window.HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes, uM, uW;
uniform float uDpr, uT, uS, uV, uP, uA, uB, uK, uDark, uFlat, uCalm, uKind, uSens, uRaw, uX, uY;
uniform vec3 uC[5];
uniform vec3 uTap[4];
out vec4 o;
float U; vec2 SZ;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p){ float n = hash(p); return vec2(n, hash(p + n + 7.1)); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.7; a *= .5; } return s/.9375; }
float soft(vec2 p){ return noise(p)*.72 + noise(p*2.03+4.1)*.28; }
vec3 pal(float x){ x = clamp(x,0.,1.)*3.; return mix(mix(uC[1],uC[2],smoothstep(0.,1.,x)), mix(uC[3],uC[4],smoothstep(2.,3.,x)), smoothstep(1.,2.,x)); }
float near(vec2 p, float k){ vec2 d = p-uM; return uKind<2.5 ? 0. : exp(-dot(d,d)*k*mix(1.7,.45,uSens))*uP*uSens*2.; }
float rings(vec2 p){ float s = 0.; for(int i=0;i<4;i++){ float a = uTap[i].z; if(a<4.){ float d = (length(p-uTap[i].xy)-a*.55)*9.; s += exp(-d*d)*exp(-a*1.5); } } return s; }
vec2 push(vec2 p){ vec2 v = vec2(0);
  for(int i=0;i<4;i++){ float a = uTap[i].z; if(a<4.){ vec2 d = p-uTap[i].xy; float l = length(d)+1e-4, e = (l-a*.55)*9.; v += d/l*exp(-e*e)*exp(-a*1.5)*.16; } } return v; }
// scrolling pulls the picture like elastic; it springs back when you stop
vec2 pull(vec2 p){ vec2 m = SZ*.5; p.y = m.y+(p.y-m.y)/(1.+min(abs(uX),3.)*.55); p.y += clamp(uX,-3.,3.)*.07*cos((p.x-m.x)/SZ.x*3.14); return p; }
// how far the cursor moves the picture at this spot
vec2 bend(vec2 p){
  if(uKind>2.5) return vec2(0);
  vec2 d = p-uM; float g = exp(-dot(d,d)*mix(22.,4.,uSens))*uP*min(uSens*2.4,1.);
  vec2 v = uW*g*.35;
  if(uKind<.5) return v + d*g*.8;
  if(uKind<1.5) return v - d*g*1.5;
  float a = g*2.6, c = cos(a), n = sin(a);
  return v + d - mat2(c,n,-n,c)*d;
}
`;
window.TAIL = `
void main(){
  U = .9*sqrt(uRes.x*uRes.y)/uDpr; SZ = uRes/uDpr/U;
  vec2 f = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uDpr;
  vec2 p = f/U; vec4 c = fx(uRaw>.5 ? p : pull(p-bend(p)));
  float glow = uKind>2.5 && uRaw<-.5 ? min(near(p,7.),1.4) : 0.;
  // full strength behind the big title, calmer behind the reading part
  float y = uY + f.y*uDpr/uRes.y, h = mix(mix(uCalm*mix(1.,.6,uDark),1.,1.-smoothstep(.32,.8,y)), 1., uFlat);
  vec3 r = mix(uC[0], c.rgb, clamp(c.a*uK*(h+glow*.55),0.,1.));
  r += (hash(gl_FragCoord.xy+fract(uT))-.5)/170.;
  o = vec4(r,1);
}`;

window.EFFECTS = [
{ id:'silk', stir:'the folds sway sideways', name:'Silk', info:"Cloudy noise that is bent by more noise, over and over, until it folds like fabric. Designers call this a fluid gradient.",
  a:['Size',.55,"How big the shapes are. Low gives lots of small detail, high gives a few large sweeps."],
  b:['Folds',.45,"How much the colour creases over itself. Low is smooth and cloudy, high looks like crumpled cloth."],
  kind:'push', own:'Glow', raw:-1, energy:.5, strength:.6, calm:.6, res:.6, code:`
vec4 fx(vec2 p){
  float f = mix(4.2,1.1,uA);
  vec2 q = (p+vec2(0,uS*.45))*f - push(p)*f*.62;
  q.x += uV*.22*sin(p.y*4.+uT);
  vec2 w = vec2(fbm(q+uT*.13), fbm(q+vec2(5.2,1.3)-uT*.11));
  float n = fbm(q + w*mix(.4,3.4,uB) + uT*.05);
  float fold = .5+.5*sin((n*2.+w.x)*mix(4.,15.,uB));
  vec3 c = pal(smoothstep(.22,.78,n)+(fold-.5)*.3);
  c = mix(c, vec3(1), fold*fold*mix(.32,.12,uDark));
  return vec4(c, .3+.7*smoothstep(.3,.75,w.y*.6+n*.6));
}`},
{ id:'stage', stir:'the beams swing', name:'Stage lights', info:"Five soft beams from above, like the rig at a gig. Where beams cross, their colours mix.",
  a:['Beam width',.4,"How wide each beam spreads. Low is a tight spotlight, high is a soft wash."],
  b:['Haze',.5,"Smoke in the air. At 0 the beams are clean, higher up you see drifting mist inside them."],
  kind:'own', own:'Follow', raw:0, energy:.5, strength:.6, calm:.7, res:.6, code:`
vec4 fx(vec2 p){
  float w = mix(.07,.3,uA), keep = 1., tot = 1e-4; vec3 c = vec3(0);
  float hz = mix(1., fbm(p*vec2(3.,2.2)+vec2(uT*.16,-uT*.1+uS*.6))*1.9, uB);
  for(int i=0;i<5;i++){
    float k = float(i), odd = mod(k,2.)*2.-1.;
    vec2 s = vec2((k+.5)/5.*SZ.x, -.16), d = p-s, m = uM-s;
    float a = sin(uT*.5*(1.+.17*k)+k*2.1)*.6 + sin(uS*1.6+k*1.7)*.3 + uV*.22*odd;
    a = mix(a, atan(m.x,m.y), (uKind>2.5 ? min(uP*uSens*2.,1.)*(mod(k,2.)<.5?.92:.35) : 0.));
    float e = (atan(d.x,d.y)-a)/w;
    float b = exp(-e*e*1.4)*exp(-length(d)*.55)*hz;
    b = clamp(b*1.15,0.,1.);
    c += pal(fract(k*.37))*b; tot += b; keep *= 1.-b;
  }
  float r = rings(p); c += uC[2]*r; tot += r; keep *= 1.-min(r,.9);
  return vec4(c/tot, 1.-keep);
}`},
{ id:'dots', stir:'bands of dots swell', name:'Dots', info:"A halftone, the way newspapers and posters print pictures: dots of different sizes make light and dark.",
  a:['Dot size',.35,"The size of each dot and the gap between them. Low looks fine, high looks like a big printed poster."],
  b:['Fullness',.5,"How much of the page the dots fill. Low leaves empty space, high covers nearly everything."],
  kind:'own', own:'Grow', raw:0, energy:.5, strength:.62, calm:.3, res:1.5, code:`
vec4 fx(vec2 p){
  float cell = mix(9.,42.,uA)/U; vec2 sc = vec2(0,uS*SZ.y*.5);
  vec2 q = p+sc-push(p)*.35, id = floor(q/cell), c = (id+.5)*cell;
  vec2 s = c-sc;
  float n = fbm(c*2.1+vec2(uT*.2,-uT*.12));
  float v = smoothstep(.28,.82,n)*mix(.5,1.25,uB) + near(s,14.)*.75 + rings(s)*.9 + abs(uV)*.1*(.5+.5*sin(c.y*30.+uT*3.));
  float r = cell*.47*clamp(v,0.,1.), px = 1./(U*uDpr);
  float m = 1.-smoothstep(r-px,r+px,length(q-c));
  return vec4(pal(n*1.25-.15+near(s,14.)*.3), m*step(.02,v));
}`},
{ id:'waves', stir:'the peaks get taller', name:'Sound waves', info:"Stacked lines that rise like mountains of sound, the kind of drawing a sound recording makes.",
  a:['Spacing',.35,"The gap between lines. Low packs in many, high leaves a few bold ones."],
  b:['Height',.5,"How tall the peaks get. At 0 the lines are almost flat."],
  kind:'own', own:'Rise', raw:0, energy:.5, strength:.65, calm:.5, res:1.5, code:`
float amp;
float ht(float x, float y, float g){
  float e = exp(-pow((x-SZ.x*.5)/(SZ.x*.3),2.))*.75+.1;
  float n = noise(vec2(x*11.+g*3.7, g*.9+uT*.7)), m = noise(vec2(x*29.-g*1.3, uT*1.1+g*5.));
  vec2 d = vec2(x-uM.x,(y-uM.y)*.8);
  float k = e + near(vec2(x,uM.y+d.y),22.)*1.3 + rings(vec2(x,y))*1.1;
  return amp*k*(n*n*1.25+m*.22)*(1.+min(abs(uV),3.)*.35);
}
vec4 fx(vec2 p){
  float sp = mix(13.,44.,uA)/U; amp = mix(.03,.3,uB);
  float sc = uS*SZ.y*.5/sp, fl = floor(sc), px = 1./(U*uDpr), lw = max(.7/U, px*.6);
  float top = floor((p.y+amp*2.4)/sp+(sc-fl));
  vec4 acc = vec4(0); float rem = 1.;
  for(int i=0;i<40;i++){
    float k = top-float(i), y = (k-(sc-fl))*sp;
    if(y < p.y-sp || rem < .02) break;
    float g = k+fl, h = ht(p.x,y,g), t = y-h, e = .002;
    float sl = (ht(p.x+e,y,g)-h)/e, d = (p.y-t)/sqrt(1.+sl*sl);
    float ln = 1.-smoothstep(lw,lw+px*1.4,abs(d));
    vec3 c = pal(.5+.5*sin(g*.16+p.x*1.6));
    acc += vec4(c*ln, ln)*rem; rem *= 1.-ln;
    float fill = step(t,p.y);
    float f = fill*.2*exp(-max(p.y-t,0.)/sp*.8);
    acc += vec4(c*f, f)*rem; rem *= 1.-fill;
  }
  return vec4(acc.rgb/max(acc.a,1e-4), acc.a);
}`},
{ id:'contours', stir:'the lines shift', name:'Contours', info:"The lines on a walking map. Each line joins points of the same height on an invisible, moving landscape.",
  a:['Lines',.4,"How many lines there are. More lines look like steeper hills."],
  b:['Size',.5,"How big the hills are. Low gives many small ones, high gives a few wide ones."],
  kind:'own', own:'Hill', raw:0, energy:.45, strength:.6, calm:.65, res:1.5, code:`
vec4 fx(vec2 p){
  vec2 q = p+vec2(0,uS*.5);
  float h = soft(q*mix(4.6,1.3,uB)+vec2(uT*.1,uT*.07)+uV*.05) + near(p,16.)*.5 + rings(p)*.22;
  float v = h*mix(6.,30.,uA), w = fwidth(v)+1e-5;
  float d = abs(fract(v-.5)-.5)/w, ln = 1.-smoothstep(.45,1.5,d);
  float five = step(mod(floor(v+.5),5.),.5);
  return vec4(pal(h*1.3-.15), max(ln*mix(.6,1.,five), .16+.2*smoothstep(.3,.9,h)));
}`},
{ id:'glass', stir:'the ribs wobble', name:'Ribbed glass', info:"Blurred colours seen through fluted glass. Each rib acts as a small lens and shifts what's behind it.",
  a:['Rib width',.4,"The width of each glass rib. Low is fine and pleated, high is wide and chunky."],
  b:['Bend',.5,"How strongly each rib bends what's behind it. Low is nearly flat glass, high breaks the colour into clear stripes."],
  kind:'push', own:'Follow', raw:0, energy:.5, strength:.6, calm:.65, res:1, code:`
vec4 blobs(vec2 p){
  vec3 c = vec3(0); float s = 1e-3, keep = 1.;
  for(int i=0;i<6;i++){
    float k = float(i);
    vec2 o2 = vec2(.5+.52*sin(uT*.23*(1.+k*.13)+k*2.4+uS*.5), .5+.5*cos(uT*.19*(1.+k*.11)+k*1.7-uS*.9))*SZ;
    float z = 9.;
    if(i==5){ o2 = uM; z = 12.; }
    vec2 d = p-o2; float b = exp(-dot(d,d)*z/(SZ.x*SZ.y)*.95); if(i==5) b *= uKind>2.5 ? min(uP*uSens*2.,1.) : 0.;
    c += pal(fract(k*.29+.05))*b; s += b; keep *= 1.-b*.92;
  }
  return vec4(c/s, 1.-keep);
}
vec4 fx(vec2 p){
  float w = mix(12.,96.,uA)/U;
  float x = p.x + uV*.035*sin(p.y*5.+uT*2.) + push(p).x*.35;
  float f = fract(x/w)-.5;
  vec2 q = p + vec2(sin(f*3.1416)*mix(.04,.62,uB), abs(f)*.1*uB);
  q -= push(p)*.5;
  vec4 c = blobs(q);
  float hi = smoothstep(.12,.0,abs(f+.3)), lo = smoothstep(.36,.5,abs(f));
  c.rgb = mix(c.rgb, vec3(1), hi*.22);
  c.a = clamp(c.a*(1.-lo*.3*uB)+rings(p)*.4,0.,1.);
  return c;
}`},
{ id:'pixels', stir:'more squares fill in', name:'Pixels', info:"Dithering, an old computer trick: a pattern of tiny squares makes a few colours look like many.",
  a:['Pixel size',.3,"The size of each square. Low looks like fine grain, high looks like an old video game."],
  b:['Fullness',.45,"How much of the page the squares fill. Low leaves empty space, high covers nearly everything."],
  kind:'own', own:'Grow', raw:1, energy:.5, strength:.6, calm:.28, res:1, code:`
float b2(vec2 a){ a = floor(a); return fract(a.x*.5+a.y*a.y*.75); }
float bayer(vec2 a){ return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a); }
vec4 fx(vec2 p){
  float cell = floor(mix(2.,15.,uA)*uDpr+.5)/uDpr/U;
  vec2 id = floor(p/cell), s = (id+.5)*cell, c = pull(s)+vec2(0,uS*.5);
  vec2 q = c*1.7-push(s)*1.6-bend(s)*1.7;
  float n = fbm(q+vec2(uT*.14,-uT*.1)+fbm(q*1.3-uT*.08)*1.1);
  float v = smoothstep(.3,.85,n)*mix(.5,1.5,uB)+near(s,18.)*.55+rings(s)*.7+abs(uV)*.04;
  float l = floor(clamp(v,0.,1.)*4.+bayer(id))/4.;
  return vec4(pal((l-.25)*1.33), step(.2,l));
}`},
{ id:'water', stir:'the ripples squash and stretch', name:'Water', info:"The bright net of light you see on the floor of a swimming pool. Its name is caustics.",
  a:['Size',.5,"How big the ripples are. Low is fine and busy, high is wide and calm."],
  b:['Sparkle',.5,"How bright and sharp the lines of light are. Low is soft, high glints."],
  kind:'push', own:'Glow', raw:-1, energy:.5, strength:.6, calm:.6, res:1, code:`
float edge(vec2 p, float t){
  vec2 i = floor(p), f = fract(p); float a = 9., b = 9.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 g = vec2(x,y), h = hash2(i+g); h = .5+.42*sin(t+6.283*h);
    float d = length(g+h-f); if(d<a){ b = a; a = d; } else if(d<b) b = d;
  }
  return b-a;
}
vec4 fx(vec2 p){
  float f = mix(9.,2.6,uA);
  vec2 q = (p+vec2(0,uS*.6))*f - push(p)*f*.6;
  q += (vec2(noise(q*.9+uT*.3),noise(q*.9+9.-uT*.27))-.5)*1.5;
  q.y *= 1.+clamp(uV,-2.,2.)*.05;
  float s = mix(4.,11.,uB), l = exp(-edge(q,uT*.9)*s)+exp(-edge(q*1.7+3.,-uT*.7)*s)*.55;
  float n = fbm(q*.35+uT*.06);
  l = clamp(l*mix(.45,1.1,uB)+rings(p)*.8,0.,1.);
  vec3 c = mix(pal(n*1.3-.15), vec3(1), l*mix(.85,.6,uDark));
  return vec4(c, mix(.8, .38+l*.62, uDark));
}`},
{ id:'city', stir:'the lights grow taller', name:'City lights', info:"Out-of-focus street lights at night. Photographers call it bokeh. Nearer lights move more than far ones.",
  a:['Size',.45,"How big the lights are. Higher feels closer and more out of focus."],
  b:['Amount',.5,"How many lights there are."],
  kind:'push', own:'Glow', raw:-1, energy:.5, strength:.62, calm:.6, res:.75, code:`
vec4 fx(vec2 p){
  vec3 c = vec3(0); float s = 1e-3, keep = 1.;
  for(int i=0;i<5;i++){
    float k = float(i), dep = .3+k*.2, z = mix(9.,3.2,uA)/(.55+k*.28);
    vec2 q = p+vec2(sin(uT*.1+k)*.06+k*.37, uS*SZ.y*dep*.7-uT*.012*(k+1.));
    q += (SZ*.5-uM)*uP*uSens*dep*.28 - push(p)*.4*dep; q *= z;
    vec2 id = floor(q), r = hash2(id+k*17.3);
    if(hash(id*1.7+k*3.1) > mix(.16,.72,uB)) continue;
    vec2 d = fract(q)-.5-(r-.5)*.34; d.y /= 1.+min(abs(uV),3.)*.16;
    float R = .14+.18*r.x, l = length(d), bl = mix(.015,.07,r.y)+z*.0012;
    float m = 1.-smoothstep(R-bl,R+bl,l);
    float b = m*(.4+.5*smoothstep(R*.5,R,l))*(.62+.38*sin(uT*(.5+r.y)+r.x*40.));
    b = clamp(b*(1.+rings(p)*1.5+near(p,10.)*.6),0.,1.);
    c += pal(hash(id+k*5.))*b; s += b; keep *= 1.-b;
  }
  return vec4(c/s, 1.-keep);
}`},
];

window.PALETTES = [
  { id:'dusk',   name:'Dusk',   c:['#FF6A45','#FF9FC6','#6D5BFF','#FFC163'] },
  { id:'thames', name:'Thames', c:['#1E6FD9','#62CFC4','#3B45C9','#C9E86A'] },
  { id:'neon',   name:'Neon',   c:['#FF2E88','#8A3DFF','#14CFFF','#FFE04A'] },
  { id:'park',   name:'Park',   c:['#2C9D5A','#B8E26A','#F4C64A','#12806E'] },
  { id:'poster', name:'Poster', c:['#E8372B','#FFC400','#2A4BDB','#FF8FB0'] },
  { id:'mono',   name:'Grey',   c:['#8B8B88','#C4C4C0','#6B6B69','#A9A9A5'] },
];
