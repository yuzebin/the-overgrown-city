/* ===================================================================
 * GK3 · Three.js 工具集（配合内联的 three.min.js r160）
 * 渲染器与光照 / 程序化模型构件 / 3D 文字标签 / 天空 / 轨道相机 / 拾取 / 粒子 / 屏震
 * 需要先加载 GK（kit.js）。
 * =================================================================== */
window.GK3 = (function () {
  "use strict";
  const T = THREE, K = {};
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  K.v3 = V3;

  /* ---------- 渲染器 / 场景 / 相机 ---------- */
  /** K.setup({fov, near, far, bg, fog:[颜色, 近, 远], exposure}) -> {renderer, scene, camera} */
  K.setup = function (o) {
    o = o || {};
    const stage = (GK.ui && GK.ui.stageEl) || document.getElementById("gk-stage");
    const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = o.exposure == null ? 1.02 : o.exposure;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement);
    const scene = new T.Scene();
    if (o.bg != null) scene.background = new T.Color(o.bg);
    if (o.fog) scene.fog = new T.Fog(o.fog[0], o.fog[1], o.fog[2]);
    const camera = new T.PerspectiveCamera(o.fov || 48, 1, o.near || .1, o.far || 500);
    K.renderer = renderer; K.scene = scene; K.camera = camera; K.shadowLights = [];
    K.resize(); addEventListener("resize", K.resize);
    GK.onQuality((q) => {
      // 高画质上限 1.5 倍像素比：低多边形风格在视网膜屏上看不出差别，填充量却少将近一半；低画质 1 倍
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q === "low" ? 1 : 1.5));
      K.shadowLights.forEach((l) => { const n = q === "low" ? 1024 : 2048; if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } l.shadow.mapSize.set(n, n); });
      K.resize();
    });
    return { renderer, scene, camera };
  };
  K.resize = function () {
    if (!K.renderer) return;
    const w = innerWidth || 1, h = innerHeight || 1;             // 页面隐藏时视口可能是 0×0
    K.renderer.setSize(w, h); K._w = w; K._h = h;
    K.camera.aspect = w / h; K.camera.updateProjectionMatrix();
  };
  /** 渲染一帧。窗口尺寸变了却没收到 resize 事件时（页面嵌在别处、浏览器工具改视口等），在这里兜底重设画布 */
  K.render = () => {
    if (!K.renderer) return;
    if ((innerWidth || 1) !== K._w || (innerHeight || 1) !== K._h) K.resize();
    K.renderer.render(K.scene, K.camera);
  };

  /* ---------- 光照：半球补光 + 带阴影的主光（r155 起为物理光照，主光强度约 1–3） ---------- */
  K.lights = function (o) {
    o = o || {};
    const pos = o.pos || [18, 30, 14];
    const hemi = new T.HemisphereLight(o.sky == null ? 0xd6ecff : o.sky, o.ground == null ? 0x9ccf74 : o.ground, o.hemi == null ? .95 : o.hemi);
    K.scene.add(hemi);
    const sun = new T.DirectionalLight(o.sun == null ? 0xfff5df : o.sun, o.sunI == null ? 2.05 : o.sunI);
    sun.position.set(pos[0], pos[1], pos[2]);
    sun.castShadow = true;
    const ext = o.shadow == null ? 24 : o.shadow, sc = sun.shadow.camera;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = pos[1] * 4 + 40;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035;
    K.scene.add(sun); K.scene.add(sun.target); K.shadowLights.push(sun);
    if (o.fill) { const f = new T.DirectionalLight(o.fillColor == null ? 0xcfe3ff : o.fillColor, o.fill); f.position.set(-pos[0], pos[1] * .5, -pos[2]); K.scene.add(f); }
    if (o.ambient) K.scene.add(new T.AmbientLight(o.ambientColor == null ? 0xffffff : o.ambientColor, o.ambient));
    K.sun = sun; K.hemi = hemi;
    return sun;
  };

  /* ---------- 材质与构件 ---------- */
  /** K.mat(颜色, {rough 粗糙度, metal 金属度, flat 平面着色, opacity 透明度, emissive 自发光色, glow 自发光强度}) */
  K.mat = function (color, o) {
    o = o || {};
    return new T.MeshStandardMaterial({
      color, roughness: o.rough == null ? .78 : o.rough, metalness: o.metal == null ? 0 : o.metal,
      flatShading: !!o.flat, transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity == null ? 1 : o.opacity,
      side: o.side || T.FrontSide, emissive: o.emissive == null ? 0x000000 : o.emissive, emissiveIntensity: o.glow == null ? 1 : o.glow,
    });
  };
  K.basic = (color, o) => new T.MeshBasicMaterial(Object.assign({ color }, o || {}));
  const geoCache = new Map();
  const geo = (key, make) => { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; };
  const useMat = (c, o) => (c && c.isMaterial) ? c : K.mat(c, o);
  function finish(m, o) {
    o = o || {};
    m.castShadow = o.cast !== false; m.receiveShadow = !!o.recv;
    if (o.pos) m.position.set(o.pos[0], o.pos[1], o.pos[2]);
    if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
    if (o.scale != null) { if (typeof o.scale === "number") m.scale.setScalar(o.scale); else m.scale.set(o.scale[0], o.scale[1], o.scale[2]); }
    return m;
  }
  K.box = (w, h, d, c, o) => finish(new T.Mesh(geo("b" + w + "," + h + "," + d, () => new T.BoxGeometry(w, h, d)), useMat(c, o)), o);
  K.cyl = (rt, rb, h, seg, c, o) => finish(new T.Mesh(geo("c" + rt + "," + rb + "," + h + "," + (seg || 14), () => new T.CylinderGeometry(rt, rb, h, seg || 14)), useMat(c, o)), o);
  K.sph = (r, c, o) => finish(new T.Mesh(geo("s" + r + "," + ((o && o.seg) || 18), () => new T.SphereGeometry(r, (o && o.seg) || 18, Math.max(8, ((o && o.seg) || 18) * .7 | 0))), useMat(c, o)), o);
  K.ico = (r, c, o) => finish(new T.Mesh(geo("i" + r + "," + ((o && o.detail) || 0), () => new T.IcosahedronGeometry(r, (o && o.detail) || 0)), useMat(c, o)), o);
  K.cone = (r, h, seg, c, o) => finish(new T.Mesh(geo("k" + r + "," + h + "," + (seg || 10), () => new T.ConeGeometry(r, h, seg || 10)), useMat(c, o)), o);
  K.torus = (r, t, c, o, arc) => finish(new T.Mesh(geo("t" + r + "," + t + "," + ((o && o.seg2) || 28) + "," + (arc == null ? 6.2832 : arc), () => new T.TorusGeometry(r, t, (o && o.seg) || 10, (o && o.seg2) || 28, arc == null ? Math.PI * 2 : arc)), useMat(c, o)), o);
  K.plane = (w, h, c, o) => finish(new T.Mesh(geo("p" + w + "," + h, () => new T.PlaneGeometry(w, h)), useMat(c, o)), Object.assign({ cast: false, recv: true }, o || {}));
  K.capsule = (r, len, c, o) => finish(new T.Mesh(geo("a" + r + "," + len, () => new T.CapsuleGeometry(r, len, 4, 12)), useMat(c, o)), o);
  K.g = (...kids) => { const g = new T.Group(); kids.forEach((k) => k && g.add(k)); return g; };
  /** 给网格贴程序化贴图：K.tex(mesh, (ctx,w,h)=>{...}, {repeat:[x,y]}) */
  K.canvasTex = function (w, h, draw, o) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d"), w, h);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (o && o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    return t;
  };

  /* ---------- 3D 文字标签（始终面向相机、不被遮挡、字号可读） ---------- */
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const LABEL_FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif';
  /** K.label('麦芽', {fs 字号, color 文字色, bg 底色, border 边框色, scale 整体缩放}) */
  K.label = function (text, o) {
    o = o || {};
    const fs = o.fs || 40, pad = o.pad == null ? 18 : o.pad, font = "800 " + fs + "px " + (o.font || LABEL_FONT);
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    spr.renderOrder = 30; spr.userData.klabel = { cv, ctx, tex, fs, pad, font, o };
    // o.fixed：固定屏幕大小（数值 = 占画面高度的比例），拉远拉近都不变；不给就按世界尺寸 o.scale
    if (o.fixed) spr.material.sizeAttenuation = false;
    K.setText(spr, text);
    return spr;
  };
  K.setText = function (spr, text) {
    const L = spr.userData.klabel; if (!L) return;
    const { cv, ctx, fs, pad, font, o } = L; let tex = L.tex;
    ctx.font = font; const tw = Math.ceil(ctx.measureText(text).width), W = tw + pad * 2, H = Math.round(fs * 1.9);
    // 画布尺寸变了就换一张新贴图：Three r160 里，已经上传过的画布贴图在画布改尺寸之后不会再刷新（牌子一直显示第一次画的字）
    if (L.w != null && (L.w !== W || L.h !== H) && spr.material.map === tex) {
      const nt = new T.CanvasTexture(cv); nt.colorSpace = tex.colorSpace; nt.anisotropy = tex.anisotropy;
      spr.material.map = nt; tex.dispose(); L.tex = tex = nt; spr.material.needsUpdate = true;
    }
    cv.width = W; cv.height = H; L.w = W; L.h = H;
    ctx.font = font; rr(ctx, 2, 2, cv.width - 4, cv.height - 4, Math.min(16, cv.height / 2));
    ctx.fillStyle = o.bg || "rgba(12,20,32,.8)"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = o.border || "rgba(255,255,255,.22)"; ctx.stroke();
    ctx.fillStyle = o.color || "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, cv.width / 2, cv.height / 2 + fs * .05);
    tex.needsUpdate = true;
    if (o.fixed) { spr.scale.set(o.fixed * cv.width / cv.height, o.fixed, 1); return; }   // 不随距离衰减时，1 = 整个画面高
    const k = o.px || 84, sc = o.scale || 1; spr.scale.set(cv.width / k * sc, cv.height / k * sc, 1);
  };

  /* ---------- 天空：顶点色渐变穹顶 ---------- */
  K.sky = function (top, bottom, o) {
    o = o || {}; const r = o.r || 300;
    const g = new T.SphereGeometry(r, 28, 18), pos = g.attributes.position, cols = new Float32Array(pos.count * 3);
    const a = new T.Color(bottom), b = new T.Color(top), c = new T.Color(), lo = o.lo == null ? -.04 : o.lo, hi = o.hi == null ? .5 : o.hi;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / r; let t = (y - lo) / (hi - lo); t = GK.clamp(t, 0, 1); t = t * t * (3 - 2 * t);
      c.lerpColors(a, b, t); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new T.BufferAttribute(cols, 3));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false }));
    m.renderOrder = -20; K.scene.add(m); return m;
  };
  /** 发光贴片（加色混合的径向光斑）：灯泡、霓虹、萤火虫的廉价泛光 */
  let glowTex = null;
  K.glow = function (color, size, o) {
    o = o || {};
    glowTex = glowTex || K.canvasTex(64, 64, (ctx) => { const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); });
    const tex = glowTex;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color, transparent: true, opacity: o.opacity == null ? .75 : o.opacity, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    s.scale.setScalar(size); return s;
  };
  /** 低多边形云：几团扁平球体 */
  K.cloud = function (size, o) {
    o = o || {}; const g = new T.Group(), m = K.mat(o.color == null ? 0xffffff : o.color, { rough: 1, flat: true, emissive: o.color == null ? 0xffffff : o.color, glow: .18 });
    const n = o.puffs || 4;
    for (let i = 0; i < n; i++) {
      const r = GK.rand(.55, 1.05) * size, x = (i - (n - 1) / 2) * size * .78 + GK.rand(-.15, .15) * size, y = GK.rand(-.08, .28) * size * (i === Math.floor(n / 2) ? 1.6 : 1);
      const p = new T.Mesh(geo("ico" + r.toFixed(2), () => new T.IcosahedronGeometry(r, 1)), m);
      p.position.set(x, y, GK.rand(-.25, .25) * size); p.scale.y = .62; g.add(p);
    }
    g.traverse((c) => { c.castShadow = false; c.receiveShadow = false; });
    return g;
  };

  /* ---------- 轨道相机：拖动旋转 + 滚轮缩放 + 双指捏合，带阻尼 ---------- */
  K.orbit = function (o) {
    o = o || {};
    const dom = K.renderer.domElement;
    const st = {
      theta: o.theta == null ? .6 : o.theta, phi: o.phi == null ? .95 : o.phi, dist: o.dist == null ? 16 : o.dist,
      tgt: V3.apply(null, o.target || [0, 0, 0]),
      minDist: o.minDist || 5, maxDist: o.maxDist || 60, minPhi: o.minPhi == null ? .22 : o.minPhi, maxPhi: o.maxPhi == null ? 1.42 : o.maxPhi,
      lift: o.lift || 0, dragging: false, canDrag: o.canDrag || (() => true), onClick: o.onClick, onDragEnd: o.onDragEnd, enabled: o.enabled !== false,
    };
    st.tTheta = st.theta; st.tPhi = st.phi; st.tDist = st.dist; st.tTgt = st.tgt.clone();
    const pts = new Map(); let lx = 0, ly = 0, moved = 0, pinch0 = 0, dist0 = 0;
    dom.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        lx = e.clientX; ly = e.clientY; moved = 0;
        if (st.enabled && st.canDrag(e)) { st.dragging = true; try { dom.setPointerCapture(e.pointerId); } catch (err) { } }
      } else { st.dragging = false; const a = [...pts.values()]; pinch0 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); dist0 = st.tDist; }
    });
    dom.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 2) { const a = [...pts.values()]; const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch0 > 0 && d > 0 && Number.isFinite(dist0)) st.tDist = GK.clamp(dist0 * pinch0 / d, st.minDist, st.maxDist); return; }
      if (!st.dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      st.tTheta -= dx * .0062; st.tPhi = GK.clamp(st.tPhi + dy * .0046, st.minPhi, st.maxPhi);
    });
    const up = (e) => { pts.delete(e.pointerId); if (st.dragging && pts.size === 0) { st.dragging = false; if (moved < 7) { st.onClick && st.onClick(e); return; } st.onDragEnd && st.onDragEnd(); } };
    dom.addEventListener("pointerup", up); dom.addEventListener("pointercancel", up);
    // 窗口失焦、切到后台时，按下的那个指针的抬起事件会丢；不清掉的话相机会一直卡在"双指缩放"
    const clearPts = () => { pts.clear(); st.dragging = false; };
    addEventListener("blur", clearPts); document.addEventListener("visibilitychange", () => { if (document.hidden) clearPts(); });
    st.clearPointers = clearPts;
    dom.addEventListener("wheel", (e) => { e.preventDefault(); if (st.enabled) st.tDist = GK.clamp(st.tDist * (1 + e.deltaY * .0011), st.minDist, st.maxDist); }, { passive: false });
    /** 立即跳到目标状态（切场景用） */
    st.jump = () => { st.theta = st.tTheta; st.phi = st.tPhi; st.dist = st.tDist; st.tgt.copy(st.tTgt); };
    /** 看向新的中心点（平滑移动） */
    st.lookAt = (x, y, z, dist) => { st.tTgt.set(x, y || 0, z); if (dist) st.tDist = GK.clamp(dist, st.minDist, st.maxDist); };
    st.update = function (dt) {
      // 页面在隐藏状态下加载时，外部按视口算出的距离可能是 NaN；这里兜底，别让相机永久失效
      if (!Number.isFinite(st.tDist)) st.tDist = Number.isFinite(st.dist) ? st.dist : (o.dist == null ? 16 : o.dist);
      if (!Number.isFinite(st.dist)) st.dist = st.tDist;
      const k = 1 - Math.exp(-dt * 9);
      st.theta += (st.tTheta - st.theta) * k; st.phi += (st.tPhi - st.phi) * k; st.dist += (st.tDist - st.dist) * k; st.tgt.lerp(st.tTgt, k);
      const cp = Math.cos(st.phi);
      K.camera.position.set(st.tgt.x + Math.sin(st.theta) * cp * st.dist, st.tgt.y + Math.sin(st.phi) * st.dist, st.tgt.z + Math.cos(st.theta) * cp * st.dist);
      K.camera.lookAt(st.tgt.x, st.tgt.y + st.lift, st.tgt.z);
    };
    st.update(1); return st;
  };

  /* ---------- 拾取 ---------- */
  K.ray = new T.Raycaster(); const ndc = new T.Vector2();
  K.setRay = function (e, camera) {
    const r = K.renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    K.ray.setFromCamera(ndc, camera || K.camera); return K.ray;
  };
  /** 命中的第一个对象（含子级）或 null */
  K.pick = (e, objs, camera) => { K.setRay(e, camera); const h = K.ray.intersectObjects(objs, true); return h[0] || null; };
  /** 指针在水平面 y 上的交点，或 null */
  K.groundPoint = function (e, y, camera) {
    K.setRay(e, camera); const plane = new T.Plane(V3(0, 1, 0), -(y || 0)), p = new T.Vector3();
    return K.ray.ray.intersectPlane(plane, p) ? p : null;
  };

  /* ---------- 粒子池（单次绘制调用，支持每粒颜色） ---------- */
  const fx = K.fx = { MAX: 360, parts: [], free: [] };
  let mesh = null; const dummy = new T.Object3D(), tmpC = new T.Color();
  fx.ensure = function () {
    if (mesh) return;
    mesh = new T.InstancedMesh(new T.IcosahedronGeometry(.075, 0), new T.MeshBasicMaterial({ toneMapped: false }), fx.MAX);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.frustumCulled = false; mesh.castShadow = false;
    dummy.position.set(0, -9999, 0); dummy.scale.setScalar(.001); dummy.updateMatrix();
    for (let i = 0; i < fx.MAX; i++) { mesh.setMatrixAt(i, dummy.matrix); mesh.setColorAt(i, tmpC.setHex(0xffffff)); fx.parts.push(null); fx.free.push(i); }
    mesh.instanceColor.setUsage(T.DynamicDrawUsage); K.scene.add(mesh);
  };
  /** fx.burst(位置, {count, colors:[..], speed, up, gravity, life, size, shape:'dot'|'shrink', delay}) */
  fx.burst = function (pos, o) {
    fx.ensure(); o = o || {};
    const n = Math.round((o.count == null ? 12 : o.count) * GK.pscale());
    const cols = (o.colors || (o.color != null ? [o.color] : [0xffffff])).map((c) => new T.Color(c));
    for (let k = 0; k < n; k++) {
      if (!fx.free.length) break; const i = fx.free.pop(), a = GK.rand(0, 6.2832), sp = GK.rand(.35, 1) * (o.speed || 4), up = o.up == null ? 3.5 : o.up;
      const max = GK.rand(.4, .75) * (o.life || 1), delay = (o.delay || 0) * GK.rand(0, 1);
      fx.parts[i] = { life: -delay, max, x: pos.x, y: pos.y, z: pos.z, vx: Math.cos(a) * sp, vy: GK.rand(up * .35, up), vz: Math.sin(a) * sp, g: o.gravity == null ? -10 : o.gravity, s: GK.rand(.7, 1.5) * (o.size || 1), shape: o.shape || "dot" };
      mesh.setColorAt(i, cols[k % cols.length]);
    }
    mesh.instanceColor.needsUpdate = true;
  };
  fx.update = function (dt) {
    if (!mesh || !fx.parts.some(Boolean)) return;
    for (let i = 0; i < fx.MAX; i++) {
      const p = fx.parts[i]; if (!p) continue;
      p.life += dt;
      if (p.life >= p.max) { fx.parts[i] = null; fx.free.push(i); dummy.position.set(0, -9999, 0); dummy.scale.setScalar(.001); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); continue; }
      if (p.life < 0) continue;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const k = 1 - p.life / p.max, s = p.s * (p.shape === "shrink" ? k : k < .72 ? 1 : k / .72);
      dummy.position.set(p.x, p.y, p.z); dummy.scale.setScalar(Math.max(.001, s)); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  fx.clear = function () { if (!mesh) return; for (let i = 0; i < fx.MAX; i++) if (fx.parts[i]) { fx.parts[i] = null; fx.free.push(i); dummy.position.set(0, -9999, 0); dummy.scale.setScalar(.001); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); } mesh.instanceMatrix.needsUpdate = true; };
  fx.count = () => fx.MAX - fx.free.length;
  /** 扩散光环：fx.ring(位置, {color, r0, r1, life, flat}) */
  const rings = [];
  fx.ring = function (pos, o) {
    o = o || {};
    const m = new T.Mesh(geo("ring", () => new T.TorusGeometry(1, .055, 6, 48)), new T.MeshBasicMaterial({ color: o.color == null ? 0xffffff : o.color, transparent: true, opacity: 1, depthWrite: false, toneMapped: false }));
    m.position.copy(pos); if (o.flat !== false) m.rotation.x = -Math.PI / 2; m.renderOrder = 15;
    const r0 = o.r0 == null ? .3 : o.r0, r1 = o.r1 == null ? 1.6 : o.r1, life = o.life || .5;
    m.scale.setScalar(r0); K.scene.add(m);
    GK.tween({ dur: life, ease: "outCubic", update: (v) => { m.scale.setScalar(GK.lerp(r0, r1, v)); m.material.opacity = 1 - v * v; }, done: () => { K.scene.remove(m); m.material.dispose(); } });
    return m;   // 返回网格：放在斜面上时调用方自己再转一下
  };

  /* ---------- 屏震：创伤值衰减 + 平滑正弦偏移（只动相机，不动游戏物体） ---------- */
  const sh = K.shake = { trauma: 0 };
  sh.add = (t) => { if (GK.settings.shake) sh.trauma = Math.min(1, sh.trauma + t); };
  /** 在相机定位完成后调用：K.shake.apply(dt, 幅度) */
  sh.apply = function (dt, amp) {
    if (sh.trauma <= 0) return; sh.trauma = Math.max(0, sh.trauma - dt * 1.7);
    const s = sh.trauma * sh.trauma, t = GK.time, a = (amp == null ? .35 : amp) * s;
    K.camera.position.x += Math.sin(t * 39.3) * a; K.camera.position.y += Math.sin(t * 31.7 + 1.3) * a; K.camera.position.z += Math.sin(t * 27.1 + 2.1) * a * .6;
    K.camera.rotation.z += Math.sin(t * 23.3 + .7) * a * .05;
  };

  /* ---------- 更多几何：倒角方块 / 车削体 / 弯管 / 叶片 ---------- */
  function roundedRect(w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  /** K.rbox(宽, 高, 深, 圆角, 颜色, 选项)：带圆角倒角的方块，边缘接得住高光，比生硬的 Box 有质感 */
  K.rbox = (w, h, d, r, c, o) => {
    r = Math.max(.004, Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002)); const dep = Math.max(.001, d - 2 * r), seg = (o && o.seg) || 2;
    const g = geo("r" + [w, h, d, r, seg].join(","), () => { const e = new T.ExtrudeGeometry(roundedRect(w - 2 * r, h - 2 * r, r * .98), { depth: dep, bevelEnabled: true, bevelThickness: r, bevelSize: r * .985, bevelSegments: seg, curveSegments: 3 }); e.translate(0, 0, -dep / 2); return e; });
    return finish(new T.Mesh(g, useMat(c, o)), o);
  };
  /** K.lathe(轮廓点 [[半径, 高], ...], 段数, 颜色, 选项)：花盆、麻袋、瓶子这类回转体 */
  K.lathe = (pts, seg, c, o) => finish(new T.Mesh(geo("l" + pts.map((p) => p.join(":")).join(",") + "," + seg, () => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), seg)), useMat(c, o)), o);
  /** K.tube([[x,y,z], ...], 半径, 颜色, 选项)：沿曲线的弯管，做茎秆、把手、藤蔓 */
  K.tube = (pts, r, c, o) => {
    const g = geo("u" + pts.map((p) => p.join(":")).join(",") + "," + r, () => { const v = pts.map((p) => V3(p[0], p[1], p[2])), cu = v.length === 3 ? new T.QuadraticBezierCurve3(v[0], v[1], v[2]) : new T.CatmullRomCurve3(v); return new T.TubeGeometry(cu, (o && o.seg) || 8, r, 5, false); });
    return finish(new T.Mesh(g, useMat(c, o)), Object.assign({ side: T.DoubleSide }, o || {}));
  };
  /** K.leaf(长, 宽, 弯曲, 颜色, 选项)：一片会弯的叶子 / 草叶（原点在叶柄，沿 +Y 生长，向 +Z 弯） */
  K.leaf = (len, wid, bend, c, o) => {
    const g = geo("f" + [len, wid, bend].join(","), () => {
      const n = 7, pos = [], idx = [];
      for (let i = 0; i <= n; i++) { const t = i / n, w = wid * (t < .12 ? .55 + t / .12 * .45 : Math.pow(1 - (t - .12) / .88, .75)); pos.push(-w / 2, len * t, bend * t * t, w / 2, len * t, bend * t * t); }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const e = new T.BufferGeometry(); e.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); e.setIndex(idx); e.computeVertexNormals(); return e;
    });
    return finish(new T.Mesh(g, useMat(c, Object.assign({ side: T.DoubleSide }, o || {}))), o);
  };

  /* ---------- 调色：在着色器的色调映射之后加一点饱和度。不增加任何渲染 pass（不要用 CSS filter 叠在画布上：
   *             它和毛玻璃面板互相拖累，会让每帧合成都变慢）。必须在第一帧渲染之前调用，只能调一次 ---------- */
  K.grade = function (o) {
    o = o || {}; const s = o.saturate == null ? 1 : o.saturate, c = o.contrast == null ? 1 : o.contrast;
    if ((s === 1 && c === 1) || T.__gkGraded) return;
    const src = "gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );", chunk = T.ShaderChunk.tonemapping_fragment;
    if (!chunk || chunk.indexOf(src) < 0) return;
    let code = src + " gl_FragColor.rgb = mix( vec3( dot( gl_FragColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), gl_FragColor.rgb, " + Number(s).toFixed(3) + " );";
    if (c !== 1) code += " gl_FragColor.rgb = clamp( ( gl_FragColor.rgb - 0.5 ) * " + Number(c).toFixed(3) + " + 0.5, 0.0, 1.0 );";
    T.ShaderChunk.tonemapping_fragment = chunk.replace(src, code); T.__gkGraded = true;
  };

  /* ---------- 程序化贴图：灰度，乘在材质颜色上，同一张图配不同颜色 ---------- */
  const texBase = {}, texUsed = {};
  const R2 = (v) => Math.round(v * 255);
  const TEX = {
    wood: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#ededed"; x.fillRect(0, 0, 256, 256);       // 顺 U 方向的木纹
      for (let i = 0; i < 46; i++) { const y = Math.random() * 256; x.strokeStyle = "rgba(70,48,20," + (.07 + Math.random() * .2).toFixed(2) + ")"; x.lineWidth = .6 + Math.random() * 1.8; x.beginPath(); x.moveTo(-10, y);
        for (let px = 0; px <= 266; px += 16) x.lineTo(px, y + Math.sin(px * .05 + i) * 2.2 + Math.sin(px * .013 + i * 2) * 3); x.stroke(); }
      for (let k = 0; k < 2; k++) { const cx = Math.random() * 256, cy = Math.random() * 256; for (let r = 2; r < 15; r += 3) { x.strokeStyle = "rgba(60,40,16,.22)"; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, r * 1.7, r, 0, 0, 7); x.stroke(); } } }),
    bark: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#dcdcdc"; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 150; i++) { x.strokeStyle = "rgba(30,20,8," + (.12 + Math.random() * .3).toFixed(2) + ")"; x.lineWidth = 1 + Math.random() * 4; const px = Math.random() * 256, py = Math.random() * 256; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(i) * 5, py + 18 + Math.random() * 40); x.stroke(); } }),
    soil: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) { x.fillStyle = Math.random() < .5 ? "rgba(40,24,10,.3)" : "rgba(255,255,255,.35)"; const r = .6 + Math.random() * 1.8; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); x.fill(); }
      for (let i = 0; i < 90; i++) { const cx = Math.random() * 256, cy = Math.random() * 256, r = 3 + Math.random() * 7; x.fillStyle = "rgba(255,255,255,.3)"; x.beginPath(); x.ellipse(cx, cy, r, r * .7, 0, 0, 7); x.fill(); x.fillStyle = "rgba(30,16,6,.3)"; x.beginPath(); x.ellipse(cx + 1.5, cy + 2, r, r * .6, 0, 0, 7); x.fill(); } }),
    stone: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#ececec"; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 26; i++) { x.fillStyle = Math.random() < .5 ? "rgba(40,40,46,.08)" : "rgba(255,255,255,.16)"; const r = 14 + Math.random() * 34; x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, r, r * .6, Math.random() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < 1600; i++) { x.fillStyle = Math.random() < .55 ? "rgba(20,20,26,.28)" : "rgba(255,255,255,.5)"; x.fillRect(Math.random() * 256, Math.random() * 256, 1.2, 1.2); } }),
    brick: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#cfcfcf"; x.fillRect(0, 0, 256, 256);        // 砖墙：浅色是灰缝
      for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) { const bx = col * 64 + (row % 2 ? 32 : 0) + 2, by = row * 32 + 2, v = 238 + Math.round(Math.random() * 17); x.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; x.fillRect(bx, by, 60, 28);
        for (let k = 0; k < 14; k++) { x.fillStyle = "rgba(60,30,20,.12)"; x.fillRect(bx + Math.random() * 58, by + Math.random() * 26, 2, 1.4); } } }),
    tile: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#f2f2f2"; x.fillRect(0, 0, 256, 256);        // 屋顶瓦片：一排排的弧
      for (let row = 0; row < 8; row++) { const y = row * 32; x.fillStyle = "rgba(30,14,8,.34)"; x.fillRect(0, y + 27, 256, 5);
        for (let col = 0; col < 8; col++) { const px = col * 32 + (row % 2 ? 16 : 0), v = 226 + Math.round(Math.random() * 26); x.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; x.beginPath(); x.moveTo(px, y + 27); x.lineTo(px, y + 8); x.quadraticCurveTo(px + 16, y - 6, px + 32, y + 8); x.lineTo(px + 32, y + 27); x.closePath(); x.fill(); x.strokeStyle = "rgba(40,18,10,.3)"; x.lineWidth = 1.5; x.stroke(); } } }),
    plank: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#efefef"; x.fillRect(0, 0, 256, 256);      // 竖向木板墙
      for (let c = 0; c < 6; c++) { const px = c * 43, v = 232 + Math.round(Math.random() * 20); x.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; x.fillRect(px + 2, 0, 39, 256); x.fillStyle = "rgba(20,10,4,.5)"; x.fillRect(px, 0, 2.5, 256);
        for (let i = 0; i < 16; i++) { x.strokeStyle = "rgba(60,40,18,.16)"; x.lineWidth = .8; const sx = px + 4 + Math.random() * 34; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + Math.sin(i) * 2, 256); x.stroke(); } } }),
    plaster: () => K.canvasTex(256, 256, (x) => { x.fillStyle = "#f3f3f3"; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 60; i++) { x.fillStyle = Math.random() < .5 ? "rgba(60,50,40,.05)" : "rgba(255,255,255,.12)"; const r = 8 + Math.random() * 30; x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, r, r * .7, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 900; i++) { x.fillStyle = "rgba(70,60,50,.08)"; x.fillRect(Math.random() * 256, Math.random() * 256, 1.3, 1.3); } }),
    cloth: () => K.canvasTex(128, 128, (x) => { x.fillStyle = "#f1f1f1"; x.fillRect(0, 0, 128, 128);        // 麻布织纹
      for (let i = 0; i < 128; i += 3) { x.fillStyle = i % 6 ? "rgba(40,30,20,.10)" : "rgba(255,255,255,.22)"; x.fillRect(0, i, 128, 1); x.fillRect(i, 0, 1, 128); } }),
    rings: () => K.canvasTex(128, 128, (x) => { x.fillStyle = "#f0f0f0"; x.fillRect(0, 0, 128, 128);        // 木桩横截面的年轮
      for (let r = 4; r < 70; r += 3 + Math.random() * 5) { x.strokeStyle = "rgba(60,36,14,.4)"; x.lineWidth = 1.2 + Math.random(); x.beginPath(); x.ellipse(64, 64, r * (1 + Math.random() * .05), r, .3, 0, 7); x.stroke(); }
      x.strokeStyle = "rgba(40,22,8,.6)"; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 64); x.lineTo(100, 30); x.stroke(); }),
    plain: () => K.canvasTex(4, 4, (x) => { x.fillStyle = "#ffffff"; x.fillRect(0, 0, 4, 4); }),
  };
  K.texNames = Object.keys(TEX);
  /** 给网格贴程序化贴图：K.texUse(网格, 'wood', 重复U, 重复V, 旋转弧度)。贴图是灰度的，只增加明暗细节，颜色仍由材质决定 */
  K.texUse = function (mesh, name, rx, ry, rot) {
    rx = rx || 1; ry = ry || 1; rot = rot || 0; const key = name + "|" + rx + "|" + ry + "|" + rot;
    let t = texUsed[key];
    if (!t) { const base = texBase[name] || (texBase[name] = (TEX[name] || TEX.plain)()); t = base.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); if (rot) { t.center.set(.5, .5); t.rotation = rot; } t.needsUpdate = true; texUsed[key] = t; }
    mesh.material.map = t; mesh.material.needsUpdate = true; return mesh;
  };

  /* ---------- 挤压回弹（落地、合成、出现） ---------- */
  K.pop = function (obj, o) {
    o = o || {}; const amt = o.amount == null ? .38 : o.amount;
    const base = obj.userData.kBase || (obj.userData.kBase = obj.scale.clone());
    const set = (k) => obj.scale.set(base.x * (1 + k * amt), base.y * (1 - k * amt * .75), base.z * (1 + k * amt));
    set(1); GK.tween({ dur: o.dur || .34, ease: "outBack", update: (v) => set(1 - v) });
  };
  /** 物体的常态缩放变了之后调用，回弹才会回到新的基准 */
  K.setBase = (obj) => { obj.userData.kBase = obj.scale.clone(); };
  /** 呼吸/摇摆：K.sway(obj, 相位, 幅度) —— 每帧调用，绕 Z 轴轻微摆动 */
  K.sway = (obj, ph, amp) => { obj.rotation.z = Math.sin(GK.time * 2.2 + ph) * (amp == null ? .05 : amp); };

  /* ---------- 细节多又不卡的三件工具 ----------
   * K.merge(组, 选项)：把组里没贴图、不发光的网格并成一个带顶点色的网格（坐标相对这个组，整组的缩放、弹跳照常）
   * K.inst(几何, 材质, [{p:[x,y,z], r:[rx,ry,rz], s:数字或[x,y,z], c:颜色}], {cast, parent})：一次画出成片的草、花、树、石头
   * K.wind(材质, 力度, 频率)：让草和花随风摆，每帧调用一次 K.windTick(时间) */
  const lumCache = new Map();
  function texLum(map) {
    if (!map || !map.image || !map.image.width) return null;
    if (lumCache.has(map)) return lumCache.get(map);
    let e = null;
    try {
      const n = 16, cv = document.createElement("canvas"); cv.width = cv.height = n; const x = cv.getContext("2d"); x.drawImage(map.image, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data, a = new Float32Array(n * n);
      for (let i = 0; i < n * n; i++) a[i] = Math.pow((d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255, 2.2);
      e = { a, n, rep: map.repeat || { x: 1, y: 1 } };
    } catch (err) { e = null; }
    lumCache.set(map, e); return e;
  }
  K.merge = function (root, o) {
    o = o || {};
    root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(root.matrixWorld).invert(), rel = new T.Matrix4(), pos = [], nor = [], col = [], used = [];
    root.traverse((m) => {
      if (m === root || !m.isMesh || m.isInstancedMesh || m.isSprite || !m.visible) return;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!mat || !mat.color || mat.transparent || m.userData.noMerge) return;
      if (mat.map && o.textured !== true) return;                                             // 带贴图的留着：贴图细节不能丢
      if (mat.emissive && mat.emissive.getHex() !== 0) return;                                 // 会发光的留着（窗户、灯）
      if ((mat.metalness || 0) > .05 && o.metal !== true) return;                              // 金属的高光留给原材质
      if (o.filter && !o.filter(m)) return;
      const g0 = m.geometry; if (!g0 || !g0.attributes.position) return;
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      rel.multiplyMatrices(inv, m.matrixWorld); g.applyMatrix4(rel);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (mat.flatShading || o.flat) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, vc = g.attributes.color, c0 = mat.color, L = uv && mat.map ? texLum(mat.map) : null;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
        let r = c0.r, gg = c0.g, b = c0.b;
        if (vc && mat.vertexColors) { r *= vc.getX(i); gg *= vc.getY(i); b *= vc.getZ(i); }
        if (L) { let u = uv.getX(i) * L.rep.x, v = uv.getY(i) * L.rep.y; u -= Math.floor(u); v -= Math.floor(v); const l = L.a[Math.min(L.n - 1, v * L.n | 0) * L.n + Math.min(L.n - 1, u * L.n | 0)]; r *= l; gg *= l; b *= l; }
        col.push(r, gg, b);
      }
      g.dispose(); used.push(m);
    });
    if (!used.length) return null;
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    const mesh = new T.Mesh(geo, o.material || new T.MeshStandardMaterial({ vertexColors: true, roughness: o.rough == null ? .84 : o.rough, metalness: o.metal || 0, side: o.side || T.FrontSide }));
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.recv !== false; root.add(mesh);
    used.forEach((m) => { m.parent && m.parent.remove(m); });
    return mesh;
  };
  K.inst = function (geo, mat, items, o) {
    o = o || {};
    const im = new T.InstancedMesh(geo, mat, Math.max(1, items.length)), d = new T.Object3D(), c = new T.Color();
    items.forEach((it, i) => {
      d.position.set(it.p[0], it.p[1], it.p[2]); d.rotation.set(it.r ? it.r[0] : 0, it.r ? it.r[1] : 0, it.r ? it.r[2] : 0);
      const s = it.s == null ? 1 : it.s; if (typeof s === "number") d.scale.setScalar(s); else d.scale.set(s[0], s[1], s[2]);
      d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (it.c != null) im.setColorAt(i, c.set(it.c));
    });
    im.count = items.length; im.castShadow = !!o.cast; im.receiveShadow = o.recv !== false; if (o.name) im.name = o.name;
    (o.parent || K.scene).add(im); return im;
  };
  const windMats = [];
  K.wind = function (mat, amt, freq) {
    amt = amt == null ? .07 : amt; freq = freq || 1.6;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uWindT = { value: 0 }; sh.uniforms.uWindA = { value: amt }; sh.uniforms.uWindF = { value: freq }; mat.userData.wind = sh.uniforms;
      sh.vertexShader = "uniform float uWindT; uniform float uWindA; uniform float uWindF;\n" + sh.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 ipos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);\n#else\n vec3 ipos = vec3(0.0);\n#endif\n" +
        " float wwt = position.y * position.y;\n transformed.x += sin(uWindT * uWindF + ipos.x * 0.8 + ipos.z * 0.6) * uWindA * wwt;\n transformed.z += cos(uWindT * uWindF * 0.77 + ipos.x * 0.5 + ipos.z * 0.3) * uWindA * 0.6 * wwt;");
    };
    mat.customProgramCacheKey = () => "gk-wind";
    if (windMats.indexOf(mat) < 0) windMats.push(mat);
    return mat;
  };
  K.windTick = (t) => { for (const m of windMats) if (m.userData.wind) m.userData.wind.uWindT.value = t; };
  return K;
})();
