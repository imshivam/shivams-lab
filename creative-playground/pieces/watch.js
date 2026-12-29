/* A watch, lit and photographed by following light rays. No 3D file: the shape is maths, written by Claude. */
(function () {
  const V = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const F = `#version 300 es
precision highp float; layout(location=0) out vec4 o; layout(location=1) out vec4 gd; uniform sampler2D uPrev; uniform vec2 uRes; uniform float uN; uniform float uF; uniform float uX; uniform float uY; uniform vec2 uCam; uniform vec3 uMetal; uniform vec3 uDial; uniform vec3 uStrap; uniform int uLight; uniform float uZoom;
uint s; float R(){ s=s*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return float((w>>22u)^w)/4294967296.; }
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float cy(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.xz)-r+b,abs(p.y)-h+b);return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hand(vec3 p,float a,float l,float w,float t){p.xz=rot(a)*p.xz;p.z+=l*.5-.16;float k=clamp((-p.z+l*.5)/l,0.,1.);return bx(p,vec3(w*mix(1.,.45,k),t,l*.5+.08),.008)*.8;}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
bool thru=false;
float disc(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float slab(float d2,float y,float h){vec2 d=vec2(d2,abs(y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float gear(vec3 p,vec2 c,float R,float n,float k,float h,float ph){ vec2 q=p.xz-c; float l=length(q); if(l>R+.25||abs(p.y)>h+.2) return max(l-R-.06,abs(p.y)-h); float a=atan(q.y,q.x)+ph; float d=l-R-.030*clamp(cos(a*n)*2.2,-1.,1.); float hole=max(l-R*.80,R*.24-l); float sg=6.28318/k; float b=a-floor(a/sg+.5)*sg; hole=max(hole,-(abs(l*sin(b))-.035-R*.03)); if(cos(b)<0.) hole=hole; d=max(d,-hole); return slab(d,p.y,h)*.62; }
float bar(vec2 p,vec2 a,vec2 b,float r){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
// the works: a plate, five wheels, the balance, two bridges, jewels and screws
vec2 works(vec3 p){
  float pl=cy(p-vec3(0,-.13,0),1.70,.065,.012); pl=max(pl,-(length(p.xz-vec2(-.62,.80))-.60+max(0.,-.10-p.y)*9.)); vec2 r=vec2(pl,10.);
  float g=gear(p-vec3(0,-.028,0),vec2(-.78,-.52),.66,64.,5.,.026,.1); g=min(g,gear(p-vec3(0,.030,0),vec2(.10,.02),.50,54.,5.,.020,.3)); g=min(g,gear(p-vec3(0,-.025,0),vec2(.86,-.16),.42,44.,4.,.020,.5)); g=min(g,gear(p-vec3(0,.022,0),vec2(.72,.62),.34,36.,4.,.018,.2)); r=U(r,g,9.);
  float e=gear(p-vec3(0,-.030,0),vec2(.18,.98),.25,15.,3.,.016,0.); vec2 bq=p.xz-vec2(-.62,.80); float bl=length(bq); float bal=max(abs(bl-.47)-.034,abs(p.y-.055)-.028); bal=min(bal,max(max(abs(bq.x*.8+bq.y*.6)-.026,bl-.47),abs(p.y-.055)-.018)); float ba=atan(bq.y,bq.x); float bs=6.28318/12.; ba-=floor(ba/bs+.5)*bs; bal=min(bal,cy(vec3(bl*cos(ba)-.515,p.y-.055,bl*sin(ba)).yxz,.024,.024,.004)); r=U(r,bal*.8,9.); r=U(r,e,3.);
  float hs=max(max(abs(fract(bl*24.)-.5)/24.-.006,bl-.24),abs(p.y-.02)-.010); hs=max(hs,.05-bl); r=U(r,hs*.7,12.);
  float b1=bar(p.xz,vec2(-1.36,-.78),vec2(-.72,-.50),.20); b1=min(b1,bar(p.xz,vec2(-.72,-.50),vec2(.10,.02),.135)); b1=min(b1,bar(p.xz,vec2(1.40,.16),vec2(.86,-.16),.16)); b1=min(b1,bar(p.xz,vec2(1.34,.80),vec2(.72,.62),.13)); float b2=bar(p.xz,vec2(-1.18,1.06),vec2(-.62,.80),.12); float br=slab(b1+.02,p.y-.105,.028)-.012; br=min(br,slab(b2+.02,p.y-.135,.024)-.012); r=U(r,br,14.);
  float j=1e3,sc=1e3; vec2 J[6]=vec2[6](vec2(-.72,-.50),vec2(.10,.02),vec2(.86,-.16),vec2(.72,.62),vec2(-.62,.80),vec2(.18,.98)); for(int i=0;i<6;i++){ float y=i==4?.165:i==5?-.005:.143; j=min(j,cy(p-vec3(J[i].x,y,J[i].y),.058,.016,.008)); }
  vec2 K[6]=vec2[6](vec2(-1.36,-.78),vec2(1.40,.16),vec2(1.34,.80),vec2(-1.18,1.06),vec2(.25,-1.15),vec2(.95,-1.05)); for(int i=0;i<6;i++){ float y=i==3?.172:i>3?-.06:.143; vec3 q=p-vec3(K[i].x,y,K[i].y); float c=cy(q,.080,.020,.006); c=max(c,-max(abs(q.x*.7+q.z*.7)-.012,.006-q.y)); sc=min(sc,c); }
  r=U(r,j,11.); r=U(r,sc,12.); return r; }
// how far each layer lifts when the watch is pulled apart
float lift(float k){ return uX*k; }
bool near(vec3 p,float y,float h,float R,inout vec2 r){ float q=disc(p-vec3(0,y,0),R,h); if(q>.22){ r=U(r,q-.02,1.); return false; } return true; }
vec2 map(vec3 p){
  vec2 r=vec2(p.y+1.02,5.);
  float tw=disc(p-vec3(0,.2+uX*2.4,0),2.05,.42+uX*2.4); if(tw>.5) r=U(r,tw-.05,1.); else {
  if(uX>.01&&!thru){ vec3 g=p-vec3(0,.43+lift(4.8),0); r=U(r,cy(g,1.77,.035,.012),13.); }
  float bh=lift(4.0); if(near(p,.33+bh,.12,2.02,r)){ vec3 q=p-vec3(0,.33+bh,0); r=U(r,length(vec2(length(q.xz)-1.88,q.y*1.25))-.115,1.); }
  float hy=lift(3.15);
  if(near(p,.27+hy,.13,1.75,r)){ vec3 q=p-vec3(0,hy,0); r=U(r,hand(q-vec3(0,.255,0),-1.02,.92,.066,.016),3.); r=U(r,hand(q-vec3(0,.300,0),1.09,1.40,.052,.014),3.); r=U(r,cy(q-vec3(0,.28,0),.085,.075,.015),3.); r=U(r,hand(q-vec3(0,.175,.84),2.3,.27,.014,.008),7.); r=U(r,cy(q-vec3(0,.175,.84),.03,.02,.005),3.); }
  float dy=lift(2.30);
  if(near(p,.13+dy,.12,1.80,r)){ vec3 q=p-vec3(0,dy,0);
    float d=cy(q-vec3(0,.10,0),1.77,.06,.005); float sd=length(q.xz-vec2(0,.84)); d=max(d,-(max(sd-.40,abs(q.y-.18)-.045))); r=U(r,d,2.);
    float rg=max(abs(sd-.41)-.014,abs(q.y-.165)-.012); r=U(r,rg,3.);
    float a=atan(q.x,-q.z),sg=6.28318/12.; float id=floor(a/sg+.5); a-=id*sg; float rr=length(q.xz); vec3 ip=vec3(rr*sin(a),q.y-.19,rr*cos(a)-1.40);
    float ix; if(abs(id)<.5) ix=bx(vec3(abs(ip.x)-.065,ip.yz),vec3(.036,.032,.19),.010); else ix=bx(ip,vec3(.034,.032,.17),.010);
    if(abs(abs(id)-6.)>.5) r=U(r,ix,3.);
    float s6=6.28318/60.; float am=atan(q.x,-q.z); am-=floor(am/s6+.5)*s6; float mk=bx(vec3(rr*sin(am),q.y-.162,rr*cos(am)-1.665),vec3(.006,.004,.032),.001); r=U(r,mk,6.); }
  if(uX>.01){ float my=lift(1.12); if(near(p,-.02+my,.22,1.72,r)){ vec2 m=works(p-vec3(0,my,0)); if(m.x<r.x) r=m; } }
  }
  if(p.y>.70) return U(r,p.y-.46,1.);
  if(length(p*vec3(1.,1.,.42))>3.6) return U(r,length(p*vec3(1.,1.,.42))-3.2,0.);
  float c=cy(p,2.,.36,.09); c=max(c,-cy(p-vec3(0,.25,0),1.76,.47,.01));
  vec3 lg=vec3(abs(p.x)-1.12,p.y+.02+.16*pow(max(abs(p.z)-1.5,0.),2.)*1.3,abs(p.z)-1.98); float lu=bx(lg,vec3(.17,.23,.58),.09); lu=max(lu,1.78-length(p.xz)); c=min(c,lu*.85); r=U(r,c,1.);
  vec3 k=p-vec3(2.2,0,0); float an=atan(k.z,k.y); float cr=max(length(k.yz)-.25-.012*cos(an*28.),abs(k.x)-.14)*.7; cr=min(cr,cy(vec3(k.y,k.x+.2,k.z),.11,.12,.01)); r=U(r,cr,1.);
  float az=abs(p.z); float dr=.20*pow(max(az-1.7,0.),1.55); vec3 sp=vec3(p.x,p.y+.06+dr,az-3.9); float w=.94-.045*max(az-2.,0.); float st=bx(sp,vec3(w,.115+.03*smoothstep(3.,1.9,az),2.05),.09)*.62; 
  float gr=ns(p.xz*30.)*.0032+ns(p.xz*64.)*.0016; st-=gr*.6; float sx=abs(p.x)-w+.11; float gv=length(vec2(sx,sp.y-.13)); st=max(st,-(gv-.028)*.6); st=max(st,1.80-length(p.xz)); r=U(r,st,4.);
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
  s=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u; R(); s^=uint(uF)*2654435769u; R();R(); gd=vec4(0.);
  vec2 uv=(gl_FragCoord.xy+(uN<.5?vec2(0.):fract(uN*vec2(.7548777,.5698403)+.5)-.5)-.5*uRes)/min(uRes.x,uRes.y*1.25);
  float ph=uCam.y; vec3 ta=vec3(0.,.02+uY,.0); vec3 ro=ta+uZoom*vec3(sin(uCam.x)*cos(ph),sin(ph),cos(uCam.x)*cos(ph));
  vec3 f=normalize(ta-ro),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f); vec3 rd=normalize(uv.x*x+uv.y*y+2.9*f);
  float fd=(uZoom-.6)/dot(rd,f); vec3 fp=ro+rd*fd; float ang=6.28318*R(),lr=.085*sqrt(R())*min(1.,uN/8.); ro+=(x*cos(ang)+y*sin(ang))*lr; rd=normalize(fp-ro);
  vec3 th=vec3(1.),L=vec3(0.); int g2=0;
  for(int b=0;b<5;b++){
    float t=b==0&&g2==0?max(uZoom-9.,.004):.004,m=-1.,far=uZoom+14.; for(int i=0;i<130;i++){vec3 p=ro+rd*t;vec2 h=map(p);if(h.x<.0006*(1.+t*.4)){m=h.y;break;}t+=h.x*.92;if(t>far)break;}
    if(m<-.5||t>far){ vec3 e=env(rd); if(b==0) e=min(e,vec3(.05)); L+=th*e; if(gd.w==0.) gd=vec4(rd,-1.); break; }
    vec3 p=ro+rd*t,n=nrm(p); if(dot(n,rd)>0.)n=-n;
    if(m>12.5&&m<13.5){ float fr=pow(1.-max(dot(-rd,n),0.),5.); float pr=.05+.95*fr; if(gd.w==0.&&g2==0&&abs(n.y)<.6){ th*=vec3(.62,.80,.84); } if(R()<pr){ rd=reflect(rd,n); ro=p+n*.003; if(gd.w==0.)gd=vec4(n,13.); thru=true; } else { th*=vec3(.965,.985,.98); thru=true; ro=p; if(g2++<3) b--; } continue; }
    thru=false; if(gd.w==0.) gd=vec4(n,m+1.+.3*fract(length(p)*.5)); vec3 al=vec3(.5); float g=.0; bool mt=false; float coat=0.; vec3 rn=n;
    if(m<1.5){ al=uMetal; mt=true; float top=smoothstep(.6,.95,abs(n.y)); g=mix(.10,.05,top); if(abs(p.z)>1.92&&abs(p.x)<1.4)g=.22; float br=ns(vec2(p.y*260.,atan(p.z,p.x)*5.)); if(abs(n.y)<.5) rn=normalize(n+vec3(0,(br-.5)*.16,0)); }
    else if(m<2.5){ float sd=length(p.xz-vec2(0,.84)); vec2 q=p.xz; if(sd<.41){ float gv=sin(sd*210.); rn=normalize(n+vec3(q.x,0.,q.y-.84)/max(sd,.01)*gv*.22); al=uDial*.6; coat=.14; g=.20; } else { float a=atan(q.y,q.x); float sb=ns(vec2(a*46.,2.))-.5; vec3 tg=vec3(-sin(a),0.,cos(a)); rn=normalize(n+tg*(sb*.12+(R()-.5)*.62)); al=uDial; coat=.26; g=.05; al*=1.-.55*smoothstep(1.0,1.78,length(q)); } }
    else if(m<3.5){ al=mix(uMetal,vec3(.93,.93,.92),.35); mt=true; g=.025; }
    else if(m<4.5){ float w=ns(p.xz*9.); al=uStrap*(.72+.5*w); coat=.045; g=.42; }
    else if(m<5.5){ float d=length(p.xz); al=uLight==1?mix(vec3(.30,.165,.085),vec3(.44,.26,.14),ns(vec2(p.x*1.1+ns(p.xz*vec2(.7,3.))*1.4,p.z*11.))):vec3(.055,.058,.064); coat=uLight==1?.045:.06; g=.20; }
    else if(m<6.5){ al=vec3(.85); }
    else if(m<7.5){ al=vec3(.86,.16,.05); coat=.05; g=.1; }
    else if(m>8.5&&m<9.5){ al=vec3(.93,.68,.32); mt=true; g=.10; float gl=length(p.xz); rn=normalize(n+vec3(0,0,sin(p.z*160.)*.03)); }
    else if(m>9.5&&m<10.5){ al=vec3(.70,.69,.68); mt=true; g=.16; vec2 q=fract(p.xz*7.)-.5; float l=length(q); if(n.y>.5&&l<.5) rn=normalize(n+vec3(q.x,0.,q.y)/max(l,.02)*sin(l*70.)*.10); }
    else if(m>10.5&&m<11.5){ al=vec3(.62,.012,.075); coat=.10; g=.02; }
    else if(m>11.5&&m<12.5){ al=vec3(.10,.19,.62); mt=true; g=.05; }
    else if(m>13.5){ al=vec3(.86,.85,.83); mt=true; g=.09; float st=fract((p.x+p.z*.35)*5.5)-.5; if(n.y>.5) rn=normalize(n+vec3(st*.34,0.,st*.12)); }
    else { al=mix(uStrap,vec3(.75,.68,.55),.75); }
    ro=p+n*.003; float fr=pow(1.-max(dot(-rd,n),0.),5.);
    if(mt){ vec3 fc=al+(1.-al)*fr; rd=lobe(reflect(rd,rn),g); if(dot(rd,n)<0.)rd=reflect(rd,n); th*=fc; }
    else { float pr=coat+(1.-coat)*fr*.7; if(R()<pr){ rd=lobe(reflect(rd,rn),g); if(dot(rd,n)<0.)rd=reflect(rd,n); if(m>1.5&&m<2.5) th*=mix(vec3(1.),uDial*2.6+.01,.94); } else { th*=al; rd=cosd(n); } }
    if(b>2){ float q=max(th.x,max(th.y,th.z)); if(R()>q)break; th/=q; }
  }
  L=min(L,vec3(min(9.,3.+uN*.4))); vec4 pv=texelFetch(uPrev,ivec2(gl_FragCoord.xy),0); o=vec4(uN<.5?L:mix(pv.rgb,L,1./(uN+1.)),1.);
}`;
  const S = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uPrev; uniform vec2 uRes; uniform vec2 uOut;
void main(){ vec2 q=gl_FragCoord.xy/uOut; vec3 c=texture(uPrev,q).rgb*1.18; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2)); vec2 v=q-.5; c*=1.-dot(v,v)*.45; o=vec4(c,1.); }`;
  // while there are only a few light rays per pixel, share light between neighbours on the same surface
  const D = `#version 300 es
precision highp float; layout(location=0) out vec4 o; layout(location=1) out vec4 z; uniform sampler2D uPrev; uniform sampler2D uG; uniform float uStep;
void main(){ ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(uPrev,0); vec4 g=texelFetch(uG,q,0); vec3 c=vec3(0.); float w=0.; float K[3]=float[3](.375,.25,.0625); int st=int(uStep);
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ ivec2 r=clamp(q+ivec2(x,y)*st,ivec2(0),S-1); vec4 h=texelFetch(uG,r,0); float d=abs(h.w-g.w); float k=K[abs(x)]*K[abs(y)]*(d>.5?0.:exp(-d*3.))*pow(max(dot(h.xyz,g.xyz),0.),g.w<0.?1.:48.); if(x==0&&y==0)k+=1e-4; vec3 v=texelFetch(uPrev,r,0).rgb; k/=1.+max(v.r,max(v.g,v.b))*.35; c+=v*k; w+=k; }
  o=vec4(c/w,1.); z=g; }`;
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
    const A = prog(F), B = prog(S), C = prog(D), u = (p, n) => gl.getUniformLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const w = { n: 0, look: { metal: 'Steel', dial: 'Blue', strap: 'Tan', light: 'Studio' }, cam: [.42, .92], zoom: 15.2, x: 0, f: 0, scale: .62, max: 500, running: false, LOOK }; let T = [], sz = '', raf = 0;
    const target = (W, H) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, full ? gl.RGBA32F : gl.RGBA16F, W, H, 0, gl.RGBA, full ? gl.FLOAT : gl.HALF_FLOAT, null); const fl = full && !gl.getExtension('OES_texture_float_linear') ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const pair = (W, H) => { const t = target(W, H), g = target(W, H), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, g, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return { t, g, f }; };
    w.eye = () => ({ y: w.x * 2.05, z: w.zoom * (1 + .86 * w.x) });
    // where a point on the watch lands on the page, for the labels
    w.at = (X, Y, Z) => { const [a, ph] = w.cam, e = w.eye(), r = cv.getBoundingClientRect(), f = [-Math.sin(a) * Math.cos(ph), -Math.sin(ph), -Math.cos(a) * Math.cos(ph)], xx = [Math.cos(a), 0, -Math.sin(a)], yy = [xx[1] * f[2] - xx[2] * f[1], xx[2] * f[0] - xx[0] * f[2], xx[0] * f[1] - xx[1] * f[0]]; const q = [X + f[0] * e.z, Y - .02 - e.y + f[1] * e.z, Z + f[2] * e.z], dt = (m, n) => m[0] * n[0] + m[1] * n[1] + m[2] * n[2], d = dt(q, f), s = Math.min(r.width, r.height * 1.25), k = 2.9 / d; return [r.width / 2 + dt(q, xx) * k * s, r.height / 2 - dt(q, yy) * k * s, k * s]; };
    w.pull = v => { const o = w.x; w.x = v; w.cam[1] += (v - o) * -.52; w.cam[1] = Math.min(1.45, Math.max(.2, w.cam[1])); w.n = 0; };
    w.PARTS = [['Glass', .43, 4.8], ['Bezel', .33, 4.0], ['Hands', .28, 3.15], ['Dial', .13, 2.30], ['Movement', 0, 1.12], ['Case and strap', 0, 0]].map(([n, y, k]) => ({ n, y: () => y + w.x * k }));
    w.reset = () => w.n = 0;
    w.set = (k, v) => { w.look[k] = v; w.n = 0; };
    w.frame = () => { const r = cv.getBoundingClientRect(), d = Math.min(Math.min(devicePixelRatio || 1, 2) * w.scale, Math.sqrt(1.5e6 / Math.max(1, r.width * r.height))), W = Math.max(2, r.width * d | 0), H = Math.max(2, r.height * d | 0); if (sz !== W + 'x' + H) { T.forEach(t => { gl.deleteTexture(t.t); gl.deleteTexture(t.g); gl.deleteFramebuffer(t.f); }); T = [pair(W, H), pair(W, H), pair(W, H), pair(W, H)]; sz = W + 'x' + H; cv.width = W; cv.height = H; w.n = 0; }
      if (w.n >= w.max) return; gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0); const a = T[w.n & 1], b = T[1 - (w.n & 1)]; gl.useProgram(A); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(u(A, 'uRes'), W, H); gl.uniform1i(u(A, 'uPrev'), 0); gl.uniform1f(u(A, 'uN'), w.n); gl.uniform1f(u(A, 'uF'), ++w.f % 65521); gl.uniform1f(u(A, 'uX'), w.x); gl.uniform1f(u(A, 'uY'), w.eye().y); gl.uniform2f(u(A, 'uCam'), ...w.cam); gl.uniform1f(u(A, 'uZoom'), w.eye().z); const l = w.look; gl.uniform3f(u(A, 'uMetal'), ...LOOK.metal[l.metal]); gl.uniform3f(u(A, 'uDial'), ...LOOK.dial[l.dial]); gl.uniform3f(u(A, 'uStrap'), ...LOOK.strap[l.strap]); gl.uniform1i(u(A, 'uLight'), LOOK.light[l.light]); gl.drawArrays(gl.TRIANGLES, 0, 3);
      let src = b.t; const passes = w.n < 3 ? 5 : w.n < 9 ? 4 : w.n < 22 ? 3 : w.n < 50 ? 2 : w.n < 110 ? 1 : 0;
      if (passes) { gl.useProgram(C); gl.uniform1i(u(C, 'uPrev'), 0); gl.uniform1i(u(C, 'uG'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.g); gl.activeTexture(gl.TEXTURE0); for (let i = 0; i < passes; i++) { const d = T[2 + (i & 1)]; gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1f(u(C, 'uStep'), 1 << i); gl.drawArrays(gl.TRIANGLES, 0, 3); src = d.t; } gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); }
      gl.useProgram(B); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform2f(u(B, 'uOut'), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3); w.n++; };
    let seen = 0, slow = 0, was = 0;
    // ease the sharpness on slower devices
    const loop = now => { if (!w.running) return; if (now && was && w.n < w.max) { const g = now - was; if (g < 1500) { slow += g; if (++seen === 12) { if (slow / seen > 70 && w.scale > .3) w.scale *= .72; seen = slow = 0; } } } was = now || 0; w.frame(); if (w.onframe) w.onframe(w.n / w.max); raf = requestAnimationFrame(loop); };
    w.start = () => { if (!w.running) { w.running = true; loop(); } }; w.stop = () => { w.running = false; cancelAnimationFrame(raf); };
    return w;
  };
})();
