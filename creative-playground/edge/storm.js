/* A storm at sea, worked out pixel by pixel on the viewer's own graphics chip.
   No pictures, no 3D files, no library. Written by Claude. */
(function () {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT; uniform float uStorm; uniform vec2 uLook; uniform float uFlash; uniform vec2 uBolt; uniform float uBeam;
const vec3 LAMP=vec3(0.,16.6,0.);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float noise3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise3(p);p=p*2.03+7.7;a*=.5;}return s;}

// sea: sharp-crested waves, each one pushed along by the slope of the last
float sea(vec2 p,int n){
  float amp=1.,sum=0.,tot=0.,fr=.0215,sp=.95; vec2 q=p;
  for(int i=0;i<16;i++){ if(i>=n)break;
    float an=.55+sin(float(i)*2.13+.4)*(.35+float(i)*.11); vec2 d=vec2(cos(an),sin(an)); float x=dot(d,q)*fr*6.283+uT*sp;
    float w=exp(sin(x)-1.); float dw=w*cos(x);
    sum+=w*amp; tot+=amp; q+=d*dw*amp*2.6;
    amp*=.74; fr*=1.31; sp*=1.12; }
  return (sum/tot-.40)*mix(1.6,9.5,uStorm);
}
float rock(vec3 p){
  vec3 q=p-vec3(1.5,-2.2,0.); 
  float d=(length(q/vec3(13.,5.6,10.))-1.)*5.6;
  float d2=(length((p-vec3(-10.,-2.6,5.))/vec3(6.,4.,5.))-1.)*4.;
  d=min(d,d2);
  if(d<3.){ vec3 k=p+1.1*vec3(noise3(p*.3),noise3(p*.3+9.),noise3(p*.3+21.)); k=vec3(k.x*.86+k.y*.5,k.y*.86-k.x*.5,k.z); vec3 c=vec3(2.7,1.15,2.3); vec3 id=floor(k/c),fr=abs(fract(k/c)-.5); float bl=(hash3(id*1.31+4.)-.5)*2.2; float cr=max(fr.x*1.,max(fr.y,fr.z)); d-=bl*smoothstep(.5,.36,cr)+fbm3(p*.55)*2.2-1.0+(noise3(p*2.6)-.5)*.28; }
  d=max(d,p.y-2.9-noise(p.xz*.6)*.5);
  return d*.42;
}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
// x distance, y material: 1 rock 2 white wall 3 dark metal 4 glass 5 window 6 roof
vec2 land(vec3 p){
  vec2 r=vec2(rock(p),1.);
  float rad=mix(2.75,1.75,clamp((p.y-2.)/12.,0.,1.));
  float tw=max((length(p.xz)-rad)*.95,abs(p.y-8.)-6.6); if(tw<r.x)r=vec2(tw,2.);
  float base=cyl(p-vec3(0,2.9,0),3.1,.7); if(base<r.x)r=vec2(base,3.);
  float g=min(cyl(p-vec3(0,14.75,0),2.45,.16),cyl(p-vec3(0,14.2,0),2.05,.4)); if(g<r.x)r=vec2(g,3.);
  float a=atan(p.z,p.x); float seg=6.2831/14.; a=mod(a+seg*.5,seg)-seg*.5; vec3 pr=vec3(length(p.xz)*cos(a),p.y,length(p.xz)*sin(a));
  float rail=cyl(pr-vec3(2.35,15.4,0.),.035,.6); 
  rail=min(rail,length(vec2(length(p.xz)-2.35,p.y-15.98))-.05); rail=min(rail,length(vec2(length(p.xz)-2.35,p.y-15.45))-.03); if(rail<r.x)r=vec2(rail,3.);
  float gl=cyl(p-vec3(0,16.6,0),1.25,1.35); if(gl<r.x)r=vec2(gl,4.);
  float s2=6.2831/8.; float a2=atan(p.z,p.x); a2=mod(a2+s2*.5,s2)-s2*.5; vec3 pm=vec3(length(p.xz)*cos(a2),p.y,length(p.xz)*sin(a2));
  float mu=box(pm-vec3(1.28,16.6,0.),vec3(.05,1.4,.05)); if(mu<r.x)r=vec2(mu,3.);
  float rf=max((length(p.xz)-mix(1.75,.12,clamp((p.y-17.9)/1.5,0.,1.)))*.7,abs(p.y-18.65)-.75); rf=min(rf,length(p-vec3(0,19.6,0))-.28); rf=min(rf,cyl(p-vec3(0,20.3,0),.04,.7)); if(rf<r.x)r=vec2(rf,6.);
  // keeper's cottage
  vec3 c=p-vec3(5.6,3.9,1.2); float h=box(c,vec3(2.3,1.3,1.8)); if(h<r.x)r=vec2(h,2.);
  float ro=max(dot(vec2(abs(c.z),c.y-1.3),vec2(.6,.8))-1.12,max(-(c.y-1.25),abs(c.x)-2.5)); if(ro<r.x)r=vec2(ro,6.);
  float wi=min(box(c-vec3(-.7,.1,-1.8),vec3(.38,.5,.05)),box(c-vec3(.9,.1,-1.8),vec3(.38,.5,.05)));
  wi=min(wi,box(p-vec3(0,6.8,-2.32),vec3(.32,.62,.1))); wi=min(wi,box(p-vec3(0,11.2,-1.95),vec3(.26,.5,.1))); if(wi<r.x)r=vec2(wi,5.);
  return r;
}
vec3 landN(vec3 p){vec2 e=vec2(.055,0);float d=land(p).x;return normalize(vec3(land(p+e.xyy).x-d,land(p+e.yxy).x-d,land(p+e.yyx).x-d));}
vec3 beamDir(){return normalize(vec3(cos(uBeam),-.035,sin(uBeam)));}
float bolt(vec2 uv){ // distance to a jagged fork
  if(uFlash<.02||uv.y<.0)return 0.; float x=uBolt.x; float y=uv.y; float j=0.; float a=.10,f=5.;
  for(int i=0;i<5;i++){j+=(noise(vec2(y*f,uBolt.y+float(i)*9.))-.5)*a;a*=.55;f*=2.1;}
  float d=abs(uv.x-x-j); float b=.0008/(d+.0009);
  float j2=j+(y-.34)*.55*step(y,.34)+(noise(vec2(y*30.,uBolt.y+40.))-.5)*.03; float d2=abs(uv.x-x-j2); b+=step(y,.34)*.0003/(d2+.0010);
  return b*uFlash; }
vec3 sky(vec3 rd){
  float y=max(rd.y,.012); vec2 q=rd.xz/(y+.16); 
  float t=uT*.02; float w=fbm(q*.55+t); float c=fbm(q*.9+vec2(w*1.7,-w)+t*2.); float c2=fbm(q*2.3-vec2(w,t*3.));
  float dens=smoothstep(.25,.8,c*.75+c2*.3);
  vec3 lo=mix(vec3(.050,.082,.105),vec3(.020,.040,.050),uStorm), hi=vec3(.005,.009,.014);
  vec3 col=mix(lo,hi,smoothstep(-.02,.5,rd.y)); col*=mix(1.55,.42,dens);
  col+=vec3(.035,.060,.066)*exp(-max(rd.y,0.)*14.)*(1.-.55*uStorm);
  float az=atan(rd.x,-rd.z)*-1.; float fl=exp(-pow(abs(rd.x/max(abs(rd.z),.2)-uBolt.x*1.4),2.)*3.)*exp(-rd.y*1.6);
  col+=uFlash*vec3(.36,.47,.70)*(.05+fl)*(.12+pow(c,1.8)*2.0)*.22;
  return col; }
// light scattered by spray and rain where the beam passes the ray
float beamGlow(vec3 ro,vec3 rd,float tmax){
  float s=0.; for(int k=0;k<2;k++){ vec3 bd=beamDir()*(k==0?1.:-1.); vec3 w=ro-LAMP; float b=dot(rd,bd),d=dot(rd,w),e=dot(bd,w); float den=max(1.-b*b,.0008);
    float sc=max((e-b*d)/den,0.); float tc=dot(LAMP+bd*sc-ro,rd); if(tc<0.)continue; float vis=smoothstep(0.,6.,tmax-tc+3.);
    vec3 a=LAMP+bd*sc,bb=ro+rd*tc; float dist=length(a-bb); float wd=.55+sc*.055;
    float g=exp(-dist*dist/(wd*wd))*1.35/(1.+sc*.032)/sqrt(den+.03); 
    float n=mix(.55+.9*noise3(bb*.13+vec3(uT*.9,0.,uT*.4)),1.,smoothstep(12.,34.,sc)); g*=1.-smoothstep(45.,120.,sc); s+=g*n*vis*smoothstep(0.,2.5,sc+1.); }
  return s; }
float sprayAt(vec3 p){ // bursts thrown up on the weather side of the rock
  float s=0.; for(int i=0;i<3;i++){ float fi=float(i); float per=5.2-1.2*uStorm; float ph=uT/per+fi*.37; float id=floor(ph),f=fract(ph);
    vec2 c=vec2(-10.+hash(vec2(id,fi))*8.,-8.+hash(vec2(fi,id+3.))*2.5); float H=mix(3.,17.,uStorm)*(.55+.6*hash(vec2(id+9.,fi)));
    float y=H*4.*f*(1.-f*.92)*.8; float grow=1.2+f*7.; vec3 q=(p-vec3(c.x+f*4.,y*.55-1.5,c.y+f*2.))/vec3(grow*1.05,max(y*.62,1.)+grow*.35,grow*.8);
    float r=dot(q,q); if(r<1.6){ float n=fbm3(p*vec3(.55,.42,.55)+vec3(-uT*.8,-uT*2.6+f*6.,id*7.)); s+=smoothstep(1.25,.0,r*.8+n*2.7-.95)*(1.-f)*smoothstep(0.,.2,f)*1.6*smoothstep(-2.,2.,p.y); } }
  return s*smoothstep(.08,.5,uStorm+.15); }
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y; float asp=uRes.x/uRes.y;
  float dist=asp<1.?66.:51.; float yaw=uLook.x*1.0-.32; float ht=5.6+uLook.y*7.+sin(uT*.5)*.35*uStorm;
  vec3 ro=vec3(sin(yaw)*dist,ht,-cos(yaw)*dist); float sh=asp<1.?0.:min(asp,2.)*5.6; vec3 ta=vec3(sh*cos(yaw),asp<1.?1.2:8.7,sh*sin(yaw));
  float roll=sin(uT*.37)*.018*uStorm; uv=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*uv;
  vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f); vec3 rd=normalize(uv.x*r+uv.y*u+1.55*f);
  vec3 col; float tHit=900.; 
  // land, only where the ray passes near it
  float mat=0.; { vec3 oc=ro-vec3(0,8,0); float b=dot(oc,rd),c=dot(oc,oc)-24.*24.; float h=b*b-c; if(h>0.){ float t=max(-b-sqrt(h),0.),te=-b+sqrt(h); for(int i=0;i<110;i++){ vec3 p=ro+rd*t; vec2 d=land(p); if(d.x<.0015*t){tHit=t;mat=d.y;break;} t+=d.x; if(t>te)break; } } }
  // sea
  float tSea=1e4; if(rd.y<.09){ float top=mix(1.6,7.5,uStorm); float t=ro.y>top?(ro.y-top)/max(-rd.y,1e-4):0.; float pt=t,ph=1.; 
    for(int i=0;i<84;i++){ vec3 p=ro+rd*t; float h=p.y-sea(p.xz,6); if(h<.01*t*.2){ float a=pt,b=t; for(int k=0;k<5;k++){float m=(a+b)*.5; vec3 pm=ro+rd*m; if(pm.y<sea(pm.xz,6))b=m; else a=m;} tSea=b; break; } pt=t; t+=max(h*.7,.06+t*.011); if(t>520.||t>tHit)break; } if(tSea>9e3&&rd.y<-.004&&t<tHit){ tSea=max(t,(ro.y+1.)/-rd.y); } }
  vec3 bd=beamDir(); vec3 warm=vec3(1.,.55,.19);
  if(tSea<tHit){ tHit=tSea; mat=0.; vec3 p=ro+rd*tSea; float e=.04+tSea*.0022; int n=tSea<90.?15:10;
    float h0=sea(p.xz,n); vec3 N=normalize(vec3(h0-sea(p.xz+vec2(e,0),n),e,h0-sea(p.xz+vec2(0,e),n))); N=normalize(mix(N,vec3(0,1,0),smoothstep(30.,380.,tSea)*.75));
    float fr=.02+.98*pow(1.-max(dot(N,-rd),0.),5.); fr=min(fr,.75); vec3 rf=reflect(rd,N); rf.y=abs(rf.y);
    vec3 deep=vec3(.0025,.010,.013), sss=vec3(.008,.052,.050); float crest=smoothstep(0.,mix(1.6,6.5,uStorm),h0);
    col=deep+sss*crest*(.28+uFlash*.7)*(.4+.6*max(dot(N,normalize(vec3(rd.x,0.,rd.z))),0.)+.2);
    col=mix(col,sky(rf)*1.15,fr);
    // lamp and beam on the water
    vec3 L=LAMP-p; float ld=length(L); L/=ld; vec3 H=normalize(L-rd); float sp=pow(max(dot(N,H),0.),90.); col+=warm*sp*2.2/(1.+ld*.05);
    float along=abs(dot(normalize(p.xz),normalize(bd.xz))); float pool=smoothstep(.985,1.,along)*exp(-ld*.012); col+=warm*pool*(.10+.9*pow(max(dot(N,L),0.),2.))*.42;
    // foam: crests, streaks blown by wind, and wash round the rock
    float fn=fbm(p.xz*.75+vec2(uT*.35,0.)); float st=fbm(vec2(dot(p.xz,vec2(.82,.57))*.18,dot(p.xz,vec2(-.57,.82))*.9)+uT*.05);
    float foam=smoothstep(.62,1.05,crest*.75+fn*.62)*uStorm; foam+=smoothstep(.56,.78,st)*.30*uStorm*(1.-smoothstep(60.,220.,tSea));
    float rk=rock(vec3(p.x,p.y,p.z)); foam+=smoothstep(3.6,.0,rk+fn*2.6-.5)*(.35+.65*uStorm);
    foam*=.35+.65*fbm(p.xz*2.7-uT*.2)*1.5; foam=clamp(foam,0.,1.)*(1.-smoothstep(120.,360.,tSea)*.8);
    vec3 fc=vec3(.085,.122,.132)*(.45+N.y*.6)+warm*(.16/(1.+ld*.03)+pool*.8)+uFlash*vec3(.10,.13,.17); col=mix(col,fc,foam*.82);
  } else if(tHit<800.){ vec3 p=ro+rd*tHit; vec3 N=landN(p); vec3 amb=mix(vec3(.018,.026,.032),vec3(.06,.09,.11),N.y*.5+.5); vec3 L=normalize(vec3(-.5,.55,-.65)); float df=max(dot(N,L),0.);
    vec3 al=vec3(.03); float wet=.0; float ao=clamp(land(p+N*.6).x/.6,0.25,1.);
    if(mat<1.5){ float n=fbm3(p*1.4); al=mix(vec3(.05,.055,.06),vec3(.13,.13,.125),n); wet=.55; }
    else if(mat<2.5){ float br=noise(vec2(atan(p.z,p.x)*9.,p.y*2.6)); float st=fbm(vec2(atan(p.z,p.x)*6.,p.y*.35)); al=vec3(.78,.77,.72)*(.82+.13*br)*mix(.62,1.,smoothstep(.25,.65,st)); wet=.12; }
    else if(mat<3.5){ al=vec3(.035,.04,.045); wet=.4; } else if(mat>5.5){ al=vec3(.12,.045,.035); wet=.35; }
    col=al*(amb*1.5+vec3(.085,.125,.145)*df*.8)*ao; 
    col+=al*uFlash*vec3(.42,.52,.72)*(.25+max(dot(N,normalize(vec3(uBolt.x*2.,.8,.6))),0.));
    vec3 l2=LAMP-p; float dd=length(l2); l2/=dd; if(p.y<14.5) col+=al*warm*max(dot(N,l2),0.)*1.5/(1.+dd*dd*.02)*.25; else col+=al*warm*(1.6/(1.+dd*dd*.35));
    float fre=pow(1.-max(dot(N,-rd),0.),4.); col+=sky(reflect(rd,N))*wet*(.12+fre);
    // window light spilling on the rock
    vec3 wl=vec3(5.5,4.,-2.)-p; col+=al*warm*max(dot(N,normalize(wl)),0.)*1.6/(1.+dot(wl,wl)*.55);
    if(mat>3.5&&mat<4.5){ float fz=length(p.xz-ro.xz); vec3 q=p-LAMP; float ring=.6+.4*cos(q.y*26.); float core=exp(-pow(length(cross(rd,LAMP-ro)),2.)*3.2); col=warm*(.85+ring*.55)+vec3(1.,.86,.62)*core*4.; }
    if(mat>4.5&&mat<5.5) col=warm*vec3(1.,.82,.7)*1.35;
  } else { col=sky(rd); vec2 suv=vec2(rd.x/max(-rd.z*-1.,.2),rd.y); vec2 bv=vec2(dot(rd,r)/dot(rd,f),dot(rd,vec3(0,1,0))); col+=vec3(.75,.85,1.)*bolt(bv)*1.3; }
  // distance haze
  float fog=1.-exp(-tHit*mix(.0022,.0062,uStorm)); if(tHit<800.) col=mix(col,sky(normalize(vec3(rd.x,.02,rd.z)))*1.0,fog*.85);
  // spray in front
  { float b=-dot(ro-vec3(-3.,4.,-8.),rd); float s=0.; float t0=max(b-10.,0.); vec3 sc=vec3(0.); float tr=1.; float jit=hash(gl_FragCoord.xy+fract(uT)*61.)*1.4; for(int i=0;i<14;i++){ float t=t0+jit+float(i)*1.4; if(t>tHit)break; vec3 p=ro+rd*t; float d=sprayAt(p); if(d>.01){ float a=1.-exp(-d*.62); float ld=length(LAMP-p); vec3 lit=vec3(.080,.115,.128)*(.6+p.y*.035)+warm*(1.1/(1.+ld*ld*.018))+uFlash*vec3(.09,.12,.17); sc+=tr*a*lit; tr*=1.-a; } } col=col*tr+sc; }
  // the lamp itself, and its beam
  float gb=beamGlow(ro,rd,tHit); col+=warm*gb*mix(.07,.15,uStorm);
  float la=length(cross(rd,LAMP-ro)); float face=pow(max(dot(normalize(ro.xz-LAMP.xz),bd.xz),0.),60.)+pow(max(dot(normalize(ro.xz-LAMP.xz),-bd.xz),0.),60.);
  col+=warm*(.10/(1.+la*la*.9)+.022/(1.+la*.35))*(1.+face*4.5); 
  // rain, three layers
  { float rn=0.; vec2 ruv=(gl_FragCoord.xy-.5*uRes)/uRes.y; ruv.x+=ruv.y*mix(.05,.30,uStorm); for(int i=0;i<3;i++){ float fi=float(i); float sc=14.+fi*13.; vec2 q=ruv*vec2(sc*3.1,sc*.27); q.y+=uT*(7.5-fi*1.3)+hash(vec2(floor(q.x),fi))*9.; vec2 id=floor(q); float h=hash(id+fi*17.); vec2 g=fract(q)-.5; float on=step(1.-.34*uStorm-.02,hash(id*1.7+fi)); rn+=on*smoothstep(.10,.0,abs(g.x))*smoothstep(.5,.0,abs(g.y))*(.55-fi*.13); }
    col+=rn*(vec3(.022,.031,.035)+warm*gb*.05+warm*.05/(1.+la*.2)+uFlash*.035); }
  // finish: contrast, colour, grain, edges
  col=max(col,0.)*1.75; col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14); col=pow(col,vec3(1./2.2)); 
  col=mix(col,col*col*(3.-2.*col),.22); col=mix(col,col*vec3(.92,1.02,1.05),.6);
  vec2 v=gl_FragCoord.xy/uRes-.5; col*=1.-dot(v,v)*.62; col+=(hash(gl_FragCoord.xy+fract(uT)*91.)-.5)*.026;
  gl_FragColor=vec4(col,1.);
}`;
  window.Storm = function (canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) return null;
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uT', 'uStorm', 'uLook', 'uFlash', 'uBolt', 'uBeam'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    const s = { storm: .85, target: .85, look: [0, 0], lookT: [0, 0], flash: 0, bolt: [.3, 1], t: 40, beam: 3.6, scale: .62, running: false, frames: 0 };
    let last = 0, raf = 0, acc = 0, cnt = 0, next = 6;
    const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2) * s.scale; const w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
    s.draw = () => { size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uT, s.t); gl.uniform1f(U.uStorm, s.storm); gl.uniform2f(U.uLook, s.look[0], s.look[1]); gl.uniform1f(U.uFlash, s.flash); gl.uniform2f(U.uBolt, s.bolt[0], s.bolt[1]); gl.uniform1f(U.uBeam, s.beam); gl.drawArrays(gl.TRIANGLES, 0, 3); s.frames++; };
    s.step = dt => { s.t += dt * (.55 + s.storm * .6); s.beam += dt * .55; s.storm += (s.target - s.storm) * Math.min(1, dt * 1.6); for (const i of [0, 1]) s.look[i] += (s.lookT[i] - s.look[i]) * Math.min(1, dt * 5);
      s.flash *= Math.exp(-dt * 4.2); if (s.flash > .25 && Math.random() < dt * 9) s.flash = Math.min(1, s.flash * 1.9);
      next -= dt; if (next < 0) { next = 7 + Math.random() * 9; if (s.storm > .6) s.strike((Math.random() - .5) * 1.1, false); } };
    s.strike = (x, byHand) => { s.bolt = [x, Math.random() * 90]; s.flash = 1; if (s.onstrike) s.onstrike(byHand); };
    const loop = now => { if (!s.running) return; const dt = Math.min(.05, (now - last) / 1000 || .016); const raw = now - last; last = now; s.step(dt); s.draw();
      // keep it smooth: lower or raise the sharpness to suit the device
      if (raw < 200) { acc += raw; if (++cnt === 40) { const a = acc / cnt; if (a > 34 && s.scale > .36) s.scale = Math.max(.36, s.scale * .86); else if (a < 17.6 && s.scale < .8 && !s.settled) s.scale = Math.min(.8, s.scale * 1.08); if (a > 34) s.settled = true; s.ms = a; acc = cnt = 0; } }
      raf = requestAnimationFrame(loop); };
    s.start = () => { if (!s.running) { if (!s.frames) s.draw(); s.running = true; last = performance.now(); raf = requestAnimationFrame(loop); } };
    s.stop = () => { s.running = false; cancelAnimationFrame(raf); };
    return s;
  };
})();
