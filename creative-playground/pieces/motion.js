/* A title sequence made of 130,000 points of light. The last shape is whatever title you type. */
(function () {
  const N = 130000;
  const V = `#version 300 es
precision highp float; in vec4 a; in vec2 tx; uniform float uT; uniform float uAsp; uniform float uPx; uniform vec4 uW; out vec3 vC; out float vA;
vec3 h3(float n){return fract(sin(vec3(n,n+1.3,n+2.7))*vec3(43758.5453,22578.1459,19642.349));}
vec3 curl(vec3 p){return vec3(sin(p.y*1.7+p.z*1.1)+cos(p.z*2.3-p.x),sin(p.z*1.9+p.x*1.3)+cos(p.x*2.1-p.y),sin(p.x*1.5+p.y*1.2)+cos(p.y*2.2-p.z))*.5;}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);} mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
void main(){ float id=a.w; vec3 r=a.xyz; float t=uT;
  // one: a spiral of dust
  float arm=floor(r.x*3.); float rad=.10+pow(r.y,.62)*2.9; float an=arm*2.0944+rad*1.75-t*(.9/(rad+.35))+ (r.z-.5)*(.95/(rad*.7+.5)); vec3 g=vec3(cos(an)*rad,(h3(id).x-.5)*.34*exp(-rad*.7)+(h3(id).y-.5)*.05,sin(an)*rad); if(h3(id).z>.86){ float b=pow(r.y,1.6)*.6; float q=r.x*6.283,k=acos(2.*r.z-1.); g=b*vec3(sin(k)*cos(q),cos(k)*.75,sin(k)*sin(q)); }
  // two: a planet and its rings
  vec3 p; float q=r.x*6.28318; if(r.z<.60){ float k=acos(1.-2.*r.y); p=vec3(sin(k)*cos(q+t*.25),cos(k),sin(k)*sin(q+t*.25))*1.02; float band=sin(p.y*17.+sin(q*3.)*.5)*.5+.5; p*=1.+.012*band; } else { float rr=1.42+r.y*1.05; rr+=step(.5,fract(rr*3.1))*.03; float w=q-t*.8/rr; p=vec3(cos(w)*rr,(h3(id).x-.5)*.012,sin(w)*rr); p=rx(.36)*p; }
  // three: a sea of light
  vec2 xz=vec2((r.x-.5)*11.,(r.y-.5)*9.); float y=sin(xz.x*1.1+t*1.3)*.28+sin(xz.y*1.6-t*1.1+xz.x*.6)*.22+sin((xz.x+xz.y)*2.7+t*1.9)*.07; vec3 s=vec3(xz.x,y-.75,xz.y);
  // four: the title
  vec3 l=vec3(tx,(r.z-.5)*.10); l+=curl(vec3(tx*2.2,t*.35+r.x))*.006;
  float dl=r.x*.42+.0; vec4 w=uW; vec3 m1=mix(g,p,smoothstep(dl,dl+.58,w.x)),m2=mix(m1,s,smoothstep(dl,dl+.58,w.y)); float dt=clamp((tx.x+2.4)/4.8,0.,1.)*.45+r.y*.12; float k4=smoothstep(dt,dt+.43,w.z); vec3 pos=mix(m2,l,k4);
  float mv=4.*(smoothstep(dl,dl+.58,w.x)*(1.-smoothstep(dl,dl+.58,w.x))+smoothstep(dl,dl+.58,w.y)*(1.-smoothstep(dl,dl+.58,w.y))+k4*(1.-k4)); pos+=curl(pos*1.15+vec3(0,0,t*.5)+r*.5)*mv*.62;
  float ou=w.w; pos+=normalize(pos+vec3(.0,.0,.2)+(r-.5)*.8)*pow(ou,2.)*(2.+r.x*7.);
  float face=smoothstep(.0,1.,w.z); mat3 cam=rx(mix(mix(mix(.62,.16,w.x),.30,w.y),0.,face))*ry(mix(t*.13+.4*w.x,0.,face)); vec3 v=cam*pos; float dist=mix(mix(mix(5.2,4.5,w.x),4.3,w.y),5.1,face); dist+=max(0.,1.35/uAsp-1.)*mix(2.2,4.4,face); float z=dist-v.z;
  float f=1.9; gl_Position=vec4(v.x*f/uAsp,v.y*f,0.,z); if(z<.15) gl_Position=vec4(9.,9.,9.,1.);
  float foc=mix(4.2,dist,face),coc=abs(z-foc)/z; float big=step(.985,h3(id+.5).x); float sz=(1.7+big*2.6+coc*5.5*(1.-.7*face))*uPx*3.6/z; gl_PointSize=clamp(sz,1.,46.*uPx);
  float hot=h3(id+9.).x; vec3 warm=mix(vec3(1.,.42,.16),vec3(1.,.83,.58),hot),cool=mix(vec3(.16,.36,1.),vec3(.55,.85,1.),hot); float c1=smoothstep(.2,2.4,length(g)); vec3 c=mix(warm,cool,c1); vec3 c2=mix(mix(vec3(.95,.36,.20),vec3(1.,.72,.42),sin(p.y*17.)*.5+.5),cool,step(.60,r.z)*.85); float lit=clamp(dot(normalize(p),normalize(vec3(-.6,.5,.7)))*.8+.35,.06,1.); c2*=mix(lit,1.,step(.60,r.z)); c=mix(c,c2,w.x); vec3 c3=mix(vec3(.05,.22,.62),vec3(.55,.95,1.),smoothstep(-.4,.5,y)); c=mix(c,c3,w.y); c=mix(c,mix(vec3(1.,.66,.36),vec3(1.,.93,.82),hot),k4); vC=c;
  vA=mix(mix(mix(1.15,1.9,w.x),2.5,w.y),1.25,k4)*(.62+big*.5)/(1.+coc*coc*34.*(1.-.7*face))*(1.-ou*.96)*smoothstep(0.,.05,t*.12)*mix(1.,.8,face); }`;
  const F = `#version 300 es
precision mediump float; in vec3 vC; in float vA; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.)discard; o=vec4(vC*vA*(1.-d*.75),1.); }`;
  window.Titles = function (cv) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return null;
    const sh = (t, x) => { const a = gl.createShader(t); gl.shaderSource(a, x); gl.compileShader(a); if (!gl.getShaderParameter(a, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(a)); return a; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, V)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
    const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) { a[i * 4] = Math.random(); a[i * 4 + 1] = Math.random(); a[i * 4 + 2] = Math.random(); a[i * 4 + 3] = i * .0137 % 61; }
    const buf = (n, d, s) => { const b = gl.createBuffer(), l = gl.getAttribLocation(P, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 0, 0); return b; };
    buf('a', a, 4); const tb = buf('tx', new Float32Array(N * 2), 2); const U = {}; ['uT', 'uAsp', 'uPx', 'uW'].forEach(n => U[n] = gl.getUniformLocation(P, n));
    const m = { t: 0, length: 16, playing: true, running: false, speed: 1 }; let raf = 0, last = 0;
    m.title = str => { str = (str || ' ').slice(0, 26); const c = document.createElement('canvas'), W = c.width = 1600, H = c.height = 520, x = c.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; const words = str.toUpperCase().split(' '); let lines = [str.toUpperCase()]; if (str.length > 11 && words.length > 1) { let best = 1, bd = 1e9; for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } } lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')]; }
      let fs = lines.length > 1 ? 230 : 330; const font = s => { x.font = `600 ${s}px Figtree, sans-serif`; try { x.letterSpacing = s * .10 + 'px'; } catch (e) {} }; font(fs); const mw = Math.max(...lines.map(l => x.measureText(l).width)); if (mw > W * .94) font(fs *= W * .94 / mw); lines.forEach((l, i) => x.fillText(l, W / 2 + fs * .05, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.02));
      const d = x.getImageData(0, 0, W, H).data, pts = []; for (let y = 0; y < H; y += 2) for (let i = 0; i < W; i += 2) if (d[(y * W + i) * 4 + 3] > 128) pts.push(i, y); const o = new Float32Array(N * 2), n = pts.length / 2 || 1; for (let i = 0; i < N; i++) { const k = (Math.random() * n | 0) * 2; o[i * 2] = ((pts[k] || W / 2) + Math.random() * 2 - W / 2) / W * 4.8; o[i * 2 + 1] = -((pts[k + 1] || H / 2) + Math.random() * 2 - H / 2) / W * 4.8; } gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, o, gl.DYNAMIC_DRAW); };
    const e = (t, a, b) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t; };
    m.draw = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), W = Math.max(2, r.width * d | 0), H = Math.max(2, r.height * d | 0); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.clearColor(.008, .010, .020, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const t = m.t; gl.uniform1f(U.uT, t); gl.uniform1f(U.uAsp, W / H); gl.uniform1f(U.uPx, H / 900); gl.uniform4f(U.uW, e(t, 3, 5.4), e(t, 6.4, 8.8), e(t, 9.6, 12.4), e(t, 15, 16)); gl.drawArrays(gl.POINTS, 0, N); };
    const loop = n => { if (!m.running) return; const dt = Math.min(.05, (n - last) / 1000); last = n; if (m.playing) { m.t += dt * m.speed; if (m.t >= m.length) m.t = 0; } m.draw(); if (m.ontime) m.ontime(m.t); raf = requestAnimationFrame(loop); };
    m.start = () => { if (!m.running) { m.running = true; m.draw(); last = performance.now(); raf = requestAnimationFrame(loop); } }; m.stop = () => { m.running = false; cancelAnimationFrame(raf); };
    m.title('The long way home'); if (document.fonts) document.fonts.load('600 100px Figtree').then(() => m.title(m.text || 'The long way home')); return m;
  };
})();
