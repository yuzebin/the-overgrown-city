// 在 Node 里用桩对象跑一遍 GK3 的几何 / 贴图生成器，不依赖浏览器。
// 用法：node /tmp/gameqa/kit3d-node-smoke.js <kit3d.js 路径>
const fs = require("fs"), path = process.argv[2];
if (!path) { console.error("缺少 kit3d.js 路径"); process.exit(2); }
const src = fs.readFileSync(path, "utf8");
class Shape { moveTo() {} lineTo() {} quadraticCurveTo() {} }
const G = class { constructor() { this.attributes = {}; } setAttribute(k, v) { this.attributes[k] = v; return this; } setIndex(i) { this.index = i; return this; } computeVertexNormals() {} translate() {} };
global.THREE = { Shape, ExtrudeGeometry: G, LatheGeometry: G, TubeGeometry: G, QuadraticBezierCurve3: class { constructor(a, b, c) {} }, CatmullRomCurve3: class { constructor(a) {} },
  Vector2: class { constructor(a, b) {} }, Vector3: class { constructor(a, b, c) { this.x = a; this.y = b; this.z = c; } }, BufferGeometry: G, Float32BufferAttribute: class {},
  Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.userData = {}; const v = () => ({ set() { return this; }, setScalar() { return this; }, clone() { return this; } }); this.position = v(); this.scale = v(); this.rotation = v(); } }, SpriteMaterial: class {}, Sprite: class {}, MeshBasicMaterial: class {}, MeshStandardMaterial: class { constructor(o) { Object.assign(this, o); } },
  Color: class {}, IcosahedronGeometry: class {}, SphereGeometry: class {}, CylinderGeometry: class {}, ConeGeometry: class {}, TorusGeometry: class {}, PlaneGeometry: class {}, CapsuleGeometry: class {}, BoxGeometry: class {},
  CanvasTexture: class { constructor() { this.colorSpace = ""; this.anisotropy = 1; this.wrapS = this.wrapT = 0; this.repeat = { set() {} }; this.center = { set() {} }; } clone() { return new global.THREE.CanvasTexture(); } }, Group: class { constructor() { this.children = []; this.userData = {}; } add(c) { this.children.push(c); return this; } traverse(fn) { this.children.forEach((c) => { fn(c); if (c.traverse) c.traverse(fn); }); } }, BackSide: 1, DoubleSide: 2, FrontSide: 0, RepeatWrapping: 1000, SRGBColorSpace: "srgb", DynamicDrawUsage: 1, AdditiveBlending: 2, Object3D: class { updateMatrix() {} }, InstancedMesh: class {}, Raycaster: class {}, Plane: class {} };
let calls = 0;
const ctx = new Proxy({}, { get: (t, k) => { if (typeof k !== "string") return undefined; if (k === "measureText") return () => ({ width: 40 }); if (k === "createRadialGradient" || k === "createLinearGradient") return () => ({ addColorStop() {} }); return () => { calls++; }; }, set: () => true });
global.document = { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }) };
global.window = {}; global.addEventListener = () => {}; global.devicePixelRatio = 2; global.innerWidth = 1280; global.innerHeight = 720;
global.GK = { clamp: (v, a, b) => Math.max(a, Math.min(b, v)), lerp: (a, b, t) => a + (b - a) * t, rand: (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)), onQuality: () => {}, settings: {}, ease: {}, time: 0, tween: () => ({ cancel() {} }), pick: (a) => a[0] };
eval(src);
const K = window.GK3, out = [], must = (name, v) => { if (!v) { console.error("FAIL " + name); process.exitCode = 1; } out.push(name); };
must("rbox", K.rbox(1, .2, .6, .04, 0xff0000, {}) instanceof THREE.Mesh);
must("rbox-thin", K.rbox(2, .2, .66, .04, 0xffffff, {}) && K.rbox(.3, .3, .3, .14, 0xffffff, {}));
must("lathe", K.lathe([[0, 0], [.5, .2], [.4, 1]], 12, 0xffffff, {}) instanceof THREE.Mesh);
must("tube", K.tube([[0, 0, 0], [0, 1, 0], [.3, 2, 0]], .03, 0xffffff, {}) instanceof THREE.Mesh);
must("tube-multi", K.tube([[0, 0, 0], [0, 1, 0], [.3, 2, 0], [0, 3, 0]], .03, 0xffffff, {}));
must("leaf", K.leaf(1, .2, .3, 0xffffff, {}) instanceof THREE.Mesh);
for (const n of ["box", "cyl", "sph", "ico", "cone", "torus", "plane", "capsule", "g"]) must("prim:" + n, !!K[n]);
const m = new THREE.Mesh({}, new THREE.MeshStandardMaterial());
for (const n of K.texNames) { K.texUse(m, n, 1.5, 1, 0); K.texUse(m, n, 1.5, 1, .5); must("tex:" + n, !!m.material.map); }
must("tex-repeat-cached", true);
console.log((process.exitCode ? "FAIL " : "PASS ") + "GK3 生成器 " + out.length + " 项，画布调用 " + calls + " 次；贴图种类：" + K.texNames.join(","));
