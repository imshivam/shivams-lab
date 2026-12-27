// Shows { sky:[top,bottom], objects:[{shape,size,pos,rot,color,opacity,glow,squash,move}] } with three.js.
{
let lib;
const load = () => window.THREE ? Promise.resolve() : lib ||= new Promise((ok, no) => {
  const s = document.createElement("script");
  s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  s.onload = ok; s.onerror = () => { lib = null; no(new Error("The 3D library didn't load. Check your connection and open this again.")); };
  document.head.append(s);
});
const make = o => {
  const T = THREE, z = o.size;
  return o.shape === "box" ? new T.BoxGeometry(z[0], z[1] ?? z[0], z[2] ?? z[0])
    : o.shape === "sphere" ? new T.SphereGeometry(z[0], 40, 28)
    : o.shape === "cone" ? new T.ConeGeometry(z[0], z[1] ?? 1, 40)
    : o.shape === "torus" ? new T.TorusGeometry(z[0], z[1] ?? .2, 16, 60)
    : new T.CylinderGeometry(z[0], z[1] ?? z[0], z[2] ?? 1, 44);
};
window.Space = {
  async mount(el, d, set) {
    await load();
    if (!el.isConnected) return { end() {} };
    const T = THREE, r = new T.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.outputEncoding = T.sRGBEncoding;
    const cv = r.domElement; cv.style.touchAction = "pan-y"; cv.style.cursor = "grab"; el.append(cv);
    cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "A 3D scene. Drag to turn it.");
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 200), hemi = new T.HemisphereLight(0xffffff, 0x555566, .75), sun = new T.DirectionalLight(0xffffff, 1);
    const lamp = new T.PointLight(0xffe39a, 0, 30);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
    const sky = document.createElement("canvas"); sky.width = 2; sky.height = 256;
    const tex = new T.CanvasTexture(sky); tex.encoding = T.sRGBEncoding; scene.background = tex; scene.add(hemi, sun, lamp);
    const tone = v => new T.Color(v).convertSRGBToLinear();
    const all = d.objects.map(o => {
      const m = new T.Mesh(make(o), new T.MeshStandardMaterial({ color: tone(o.color), roughness: .8, transparent: o.opacity < 1, opacity: o.opacity ?? 1, depthWrite: !(o.opacity < 1), emissive: o.glow ? tone(o.color) : tone("#000"), emissiveIntensity: .7 }));
      m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot.map(a => a * Math.PI / 180));
      if (o.squash) m.scale.y = o.squash;
      m.castShadow = m.receiveShadow = !(o.opacity < 1); scene.add(m);
      if (o.glow && !(o.opacity < 1)) lamp.position.copy(m.position);
      return { m, o, y: m.rotation.y, z: m.rotation.z };
    });
    const box = new T.Box3(); all.forEach(a => { if (!(a.o.opacity < 1)) box.expandByObject(a.m); });
    const mid = box.getCenter(new T.Vector3()), rad = Math.min(9, Math.max(1.5, box.getSize(new T.Vector3()).length() / 2));
    let yaw = .6, pit = .38, held = null, raf, t = 0, prev = performance.now(); const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    cv.onpointerdown = e => { held = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (!held) return; yaw -= (e.clientX - held[0]) * .008; pit = Math.min(1.4, Math.max(-.1, pit + (e.clientY - held[1]) * .006)); held = [e.clientX, e.clientY]; };
    cv.onpointerup = cv.onpointercancel = () => held = null;
    let painted;
    const paint = () => {
      const c = sky.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 256), n = Math.max(0, .5 - set.light) * 1.5, day = Math.sin(set.light * Math.PI);
      g.addColorStop(0, d.sky[0]); g.addColorStop(1, d.sky[1]); c.fillStyle = g; c.fillRect(0, 0, 2, 256);
      c.fillStyle = `rgba(6,8,24,${n})`; c.fillRect(0, 0, 2, 256); tex.needsUpdate = true;
      const a = (set.light - .5) * 2.6; sun.position.set(mid.x + Math.sin(a) * 12, mid.y + Math.cos(a) * 11 + 1.5, mid.z + 7); sun.target.position.copy(mid); sun.target.updateMatrixWorld();
      sun.intensity = .2 + day * .95; sun.color.setHSL(.09, .9 * (1 - day), .5 + .5 * day); hemi.intensity = .3 + day * .45; lamp.intensity = all.some(x => x.o.glow) ? (1 - day) * 2 : 0;
      painted = set.light;
    };
    (function loop(ts = performance.now()) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (ts - prev) / 1000); prev = ts; if (!still) { t += dt; if (!held) yaw += dt * .12; }
      if (painted !== set.light) paint();
      const w = el.clientWidth, h = el.clientHeight, q = r.getPixelRatio();
      if (cv.width !== Math.floor(w * q) || cv.height !== Math.floor(h * q)) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      all.forEach(({ m, o, y, z }, i) => {
        m.visible = i < set.build; const e = 1 + set.apart * 1.4;
        m.position.set(mid.x + (o.pos[0] - mid.x) * e, mid.y + (o.pos[1] - mid.y) * e, mid.z + (o.pos[2] - mid.z) * e);
        if (o.move === "bob") m.position.y += Math.sin(t * 1.3 + i) * .12;
        if (o.move === "sway") m.rotation.z = z + Math.sin(t * 1.4) * .1;
        if (o.move === "spin") m.rotation.y = y + t;
      });
      const D = rad * (cam.aspect < 1 ? 2.5 / Math.max(.6, cam.aspect) : 2.35) * (1 + set.apart * .6);
      cam.position.set(mid.x + Math.sin(yaw) * Math.cos(pit) * D, mid.y + Math.sin(pit) * D, mid.z + Math.cos(yaw) * Math.cos(pit) * D); cam.lookAt(mid);
      r.render(scene, cam);
    })();
    return { end() { cancelAnimationFrame(raf); all.forEach(a => { a.m.geometry.dispose(); a.m.material.dispose(); }); tex.dispose(); r.dispose(); r.forceContextLoss(); cv.remove(); } };
  },
};
}
