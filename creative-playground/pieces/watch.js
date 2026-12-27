/* A watch, lit and photographed by following light rays. No 3D file: the shape is maths, written by Claude. */
(function () {
  const V = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const F = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uPrev; uniform vec2 uRes; uniform float uN; uniform vec2 uCam; uniform vec3 uMetal; uniform vec3 uDial; uniform vec3 uStrap; uniform int uLight; uniform float uZoom;
uint s; float R(){ s=s*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return float((w>>22u)^w)/4294967296.; }
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float cy(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.xz)-r+b,abs(p.y)-h+b);return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hand(vec3 p,float a,float l,float w,float t){p.xz=rot(a)*p.xz;p.z+=l*.5-.16;float k=clamp((-p.z+l*.5)/l,0.,1.);return bx(p,vec3(w*mix(1.,.45,k),t,l*.5+.08),.008)*.8;}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec2 map(vec3 p){
  vec2 r=vec2(p.y+1.02,5.);
  if(length(p*vec3(1.,1.,.42))>3.6) return U(r,length(p*vec3(1.,1.,.42))-3.2,0.);
  float c=cy(p,2.,.36,.09); c=max(c,-cy(p-vec3(0,.40,0),1.76,.31,.01)); 
  vec3 q=p-vec3(0,.33,0); float bz=length(vec2(length(q.xz)-1.88,q.y*1.25))-.115; c=min(c,bz);
  vec3 lg=vec3(abs(p.x)-1.12,p.y+.02+.16*pow(max(abs(p.z)-1.5,0.),2.)*1.3,abs(p.z)-1.98); float lu=bx(lg,vec3(.17,.23,.58),.09); c=min(c,lu*.85); r=U(r,c,1.);
  vec3 k=p-vec3(2.2,0,0); float an=atan(k.z,k.y); float cr=max(length(k.yz)-.25-.012*cos(an*28.),abs(k.x)-.14)*.7; cr=min(cr,cy(vec3(k.y,k.x+.2,k.z),.11,.12,.01)); r=U(r,cr,1.);
  float d=cy(p-vec3(0,.10,0),1.77,.06,.005); float sd=length(p.xz-vec2(0,.84)); d=max(d,-(max(sd-.40,abs(p.y-.18)-.045))); r=U(r,d,2.);
  float rg=max(abs(sd-.41)-.014,abs(p.y-.165)-.012); r=U(r,rg,3.);
  float a=atan(p.x,-p.z),sg=6.28318/12.; float id=floor(a/sg+.5); a-=id*sg; float rr=length(p.xz); vec3 ip=vec3(rr*sin(a),p.y-.19,rr*cos(a)-1.40);
  float ix; if(abs(id)<.5) ix=bx(vec3(abs(ip.x)-.065,ip.yz),vec3(.036,.032,.19),.010); else ix=bx(ip,vec3(.034,.032,.17),.010);
  if(abs(abs(id)-6.)>.5) r=U(r,ix,3.);
  float s6=6.28318/60.; float am=atan(p.x,-p.z); am-=floor(am/s6+.5)*s6; float mk=bx(vec3(rr*sin(am),p.y-.162,rr*cos(am)-1.665),vec3(.006,.004,.032),.001); r=U(r,mk,6.);
  r=U(r,hand(p-vec3(0,.255,0),-1.02,.92,.066,.016),3.); r=U(r,hand(p-vec3(0,.300,0),1.09,1.40,.052,.014),3.);
  r=U(r,hand(p-vec3(0,.175,.84),2.3,.27,.014,.008),7.); r=U(r,cy(p-vec3(0,.28,0),.085,.075,.015),3.); r=U(r,cy(p-vec3(0,.175,.84),.03,.02,.005),3.);
  float az=abs(p.z); float dr=.20*pow(max(az-1.7,0.),1.55); vec3 sp=vec3(p.x,p.y+.06+dr,az-3.9); float w=.94-.045*max(az-2.,0.); float st=bx(sp,vec3(w,.115+.03*smoothstep(3.,1.9,az),2.05),.09)*.62; 
  float gr=ns(p.xz*30.)*.0032+ns(p.xz*64.)*.0016; st-=gr*.6; float sx=abs(p.x)-w+.11; float dash=smoothstep(.30,.42,abs(fract(az*5.2)-.5)); float gv=length(vec2(sx,sp.y-.13)); st=max(st,-(gv-.028)*.6); r=U(r,st,4.);
  float th=length(vec2(sx,sp.y-.112))-.021; th=max(th,(abs(fract(az*5.2)-.5)-.37)/5.2); th=max(th,1.98-az); th=max(th,az-5.8); r=U(r,th*.62,8.);
  return r; }
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float box(vec3 d,vec3 n,vec2 sz,float roll){ vec3 z=normalize(n),x=normalize(cross(vec3(.01,1,.02),z)),y=cross(z,x); float k=dot(d,z); if(k<=0.)return 0.; vec2 q=vec2(dot(d,x),dot(d,y))/k; q=rot(roll)*q; vec2 e=smoothstep(sz+.07,sz-.07,abs(q)); return e.x*e.y; }
vec3 env(vec3 d){
  if(uLight==0){ vec3 c=mix(vec3(.030,.032,.036),vec3(.085,.09,.10),d.y*.5+.5); c+=vec3(1.,.985,.96)*5.2*box(d,vec3(-1.15,.95,-.55),vec2(.34,.62),.2); c+=vec3(.82,.9,1.)*5.*box(d,vec3(1.3,.42,.15),vec2(.10,1.1),0.); c+=vec3(1.)*1.7*box(d,vec3(.1,.7,1.5),vec2(.9,.12),0.); return c; }
  if(uLight==1){ vec3 c=mix(vec3(.16,.13,.10),vec3(.16,.21,.29),clamp(d.y*1.4,0.,1.)); vec3 z=normalize(vec3(-1.1,.75,-.55)); float b=0.; for(int i=0;i<2;i++)for(int j=0;j<2;j++) b+=box(d,z+vec3(0.,float(j)*.42-.21,0.)+cross(z,vec3(0,1,0))*(float(i)*.46-.23),vec2(.17,.17),0.); return c+vec3(1.,.90,.74)*13.*b; }
  vec3 c=vec3(.008,.008,.012); c+=vec3(1.,.42,.14)*11.*box(d,vec3(1.2,.5,-.7),vec2(.12,.9),.15); c+=vec3(.16,.42,1.)*7.*box(d,vec3(-1.3,.55,.1),vec2(.18,.95),-.1); c+=vec3(1.,.93,.85)*1.8*box(d,vec3(0,1,.35),vec2(.34,.10),0.); return c; }
vec3 cosd(vec3 n){float a=6.28318*R(),z=2.*R()-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
vec3 lobe(vec3 r,float g){return normalize(r+g*(cosd(r)-r*.0)*R());}
void main(){
  s=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uN)*26699u+1u; R();R();
  vec2 uv=(gl_FragCoord.xy+vec2(R(),R())-.5-.5*uRes)/min(uRes.x,uRes.y*1.25);
  float ph=uCam.y; vec3 ta=vec3(0.,.02,.0); vec3 ro=ta+uZoom*vec3(sin(uCam.x)*cos(ph),sin(ph),cos(uCam.x)*cos(ph));
  vec3 f=normalize(ta-ro),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f); vec3 rd=normalize(uv.x*x+uv.y*y+2.9*f);
  float fd=(uZoom-.6)/dot(rd,f); vec3 fp=ro+rd*fd; float ang=6.28318*R(),lr=.085*sqrt(R()); ro+=(x*cos(ang)+y*sin(ang))*lr; rd=normalize(fp-ro);
  vec3 th=vec3(1.),L=vec3(0.);
  for(int b=0;b<5;b++){
    float t=.004,m=-1.; for(int i=0;i<130;i++){vec3 p=ro+rd*t;vec2 h=map(p);if(h.x<.0006*(1.+t*.4)){m=h.y;break;}t+=h.x*.92;if(t>26.)break;}
    if(m<-.5||t>26.){ vec3 e=env(rd); if(b==0) e=min(e,vec3(.05)); L+=th*e; break; }
    vec3 p=ro+rd*t,n=nrm(p); if(dot(n,rd)>0.)n=-n; vec3 al=vec3(.5); float g=.0; bool mt=false; float coat=0.; vec3 rn=n;
    if(m<1.5){ al=uMetal; mt=true; float top=smoothstep(.6,.95,abs(n.y)); g=mix(.10,.05,top); if(abs(p.z)>1.92&&abs(p.x)<1.4)g=.22; float br=ns(vec2(p.y*260.,atan(p.z,p.x)*5.)); if(abs(n.y)<.5) rn=normalize(n+vec3(0,(br-.5)*.16,0)); }
    else if(m<2.5){ float sd=length(p.xz-vec2(0,.84)); vec2 q=p.xz; if(sd<.41){ float gv=sin(sd*210.); rn=normalize(n+vec3(q.x,0.,q.y-.84)/max(sd,.01)*gv*.22); al=uDial*.6; coat=.14; g=.20; } else { float a=atan(q.y,q.x); float sb=ns(vec2(a*46.,2.))-.5; vec3 tg=vec3(-sin(a),0.,cos(a)); rn=normalize(n+tg*(sb*.12+(R()-.5)*.62)); al=uDial; coat=.26; g=.05; al*=1.-.55*smoothstep(1.0,1.78,length(q)); } }
    else if(m<3.5){ al=mix(uMetal,vec3(.93,.93,.92),.35); mt=true; g=.025; }
    else if(m<4.5){ float w=ns(p.xz*9.); al=uStrap*(.72+.5*w); coat=.045; g=.42; }
    else if(m<5.5){ float d=length(p.xz); al=uLight==1?mix(vec3(.30,.165,.085),vec3(.44,.26,.14),ns(vec2(p.x*1.1+ns(p.xz*vec2(.7,3.))*1.4,p.z*11.))):vec3(.055,.058,.064); coat=uLight==1?.045:.06; g=.20; }
    else if(m<6.5){ al=vec3(.85); }
    else if(m<7.5){ al=vec3(.86,.16,.05); coat=.05; g=.1; } else { al=mix(uStrap,vec3(.75,.68,.55),.75); }
    ro=p+n*.003; float fr=pow(1.-max(dot(-rd,n),0.),5.);
    if(mt){ vec3 fc=al+(1.-al)*fr; rd=lobe(reflect(rd,rn),g); if(dot(rd,n)<0.)rd=reflect(rd,n); th*=fc; }
    else { float pr=coat+(1.-coat)*fr*.7; if(R()<pr){ rd=lobe(reflect(rd,rn),g); if(dot(rd,n)<0.)rd=reflect(rd,n); if(m>1.5&&m<2.5) th*=mix(vec3(1.),uDial*2.6+.01,.94); } else { th*=al; rd=cosd(n); } }
    if(b>2){ float q=max(th.x,max(th.y,th.z)); if(R()>q)break; th/=q; }
  }
  L=min(L,vec3(9.)); vec4 pv=texelFetch(uPrev,ivec2(gl_FragCoord.xy),0); o=vec4(uN<.5?L:mix(pv.rgb,L,1./(uN+1.)),1.);
}`;
  const S = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uPrev; uniform vec2 uRes; uniform vec2 uOut;
void main(){ vec2 q=gl_FragCoord.xy/uOut; vec3 c=texture(uPrev,q).rgb*1.18; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2)); vec2 v=q-.5; c*=1.-dot(v,v)*.45; o=vec4(c,1.); }`;
  const LOOK = {
    metal: { Steel: [.80, .81, .83], Gold: [.95, .70, .38], Black: [.10, .10, .11] },
    dial: { Blue: [.018, .075, .21], Green: [.012, .10, .062], Black: [.013, .013, .015], Copper: [.36, .13, .055] },
    strap: { Tan: [.36, .155, .055], Black: [.018, .017, .018], Navy: [.018, .035, .08] },
    light: { Studio: 0, Window: 1, Night: 2 }
  };
  window.Watch = function (cv) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return null;
    const full = gl.getExtension('EXT_color_buffer_float'); if (!full && !gl.getExtension('EXT_color_buffer_half_float')) return null; gl.getExtension('OES_texture_float_linear');
    const sh = (t, x) => { const a = gl.createShader(t); gl.shaderSource(a, x); gl.compileShader(a); if (!gl.getShaderParameter(a, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(a)); return a; };
    const prog = f => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
    const A = prog(F), B = prog(S), u = (p, n) => gl.getUniformLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const w = { n: 0, look: { metal: 'Steel', dial: 'Blue', strap: 'Tan', light: 'Studio' }, cam: [.42, .92], zoom: 15.2, scale: .62, max: 500, running: false, LOOK }; let T = [], sz = '', raf = 0;
    const target = (W, H) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, full ? gl.RGBA32F : gl.RGBA16F, W, H, 0, gl.RGBA, full ? gl.FLOAT : gl.HALF_FLOAT, null); const fl = full && !gl.getExtension('OES_texture_float_linear') ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; };
    w.reset = () => w.n = 0;
    w.set = (k, v) => { w.look[k] = v; w.n = 0; };
    w.frame = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2) * w.scale, W = Math.max(2, r.width * d | 0), H = Math.max(2, r.height * d | 0); if (sz !== W + 'x' + H) { T.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); T = [target(W, H), target(W, H)]; sz = W + 'x' + H; cv.width = W; cv.height = H; w.n = 0; }
      if (w.n >= w.max) return; gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0); const a = T[w.n & 1], b = T[1 - (w.n & 1)]; gl.useProgram(A); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(u(A, 'uRes'), W, H); gl.uniform1f(u(A, 'uN'), w.n); gl.uniform2f(u(A, 'uCam'), ...w.cam); gl.uniform1f(u(A, 'uZoom'), w.zoom); const l = w.look; gl.uniform3f(u(A, 'uMetal'), ...LOOK.metal[l.metal]); gl.uniform3f(u(A, 'uDial'), ...LOOK.dial[l.dial]); gl.uniform3f(u(A, 'uStrap'), ...LOOK.strap[l.strap]); gl.uniform1i(u(A, 'uLight'), LOOK.light[l.light]); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(B); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform2f(u(B, 'uOut'), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3); w.n++; };
    let seen = 0, slow = 0, was = 0;
    // ease the sharpness on slower devices
    const loop = now => { if (!w.running) return; if (now && was && w.n < w.max) { const g = now - was; if (g < 1500) { slow += g; if (++seen === 12) { if (slow / seen > 70 && w.scale > .3) w.scale *= .72; seen = slow = 0; } } } was = now || 0; w.frame(); if (w.onframe) w.onframe(w.n / w.max); raf = requestAnimationFrame(loop); };
    w.start = () => { if (!w.running) { w.running = true; loop(); } }; w.stop = () => { w.running = false; cancelAnimationFrame(raf); };
    return w;
  };
})();
