#!/usr/bin/env node
/**
 * Riverside Hamlet Automated Closed-Loop Verification (tools/loopcheck.mjs)
 * Verifies the zero-island gameplay loop:
 *   Fishing -> Codex + Fish -> Campfire Cook -> +20% Villager Woodcutting Buff
 *   -> Orchard Harvest -> Granary Fill -> Village Upgrade Lv.1 -> Lv.2 (+1 Villager)
 */

import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!m) throw new Error('Missing module script');

// Strip Three.js import & stub THREE so pure simulation loop runs headlessly in Node
const code = m[1].replace(/import\s+\*\s+as\s+THREE\s+from\s+['"]three['"];/, '');

const noop = () => {};
class Vec { constructor() { this.x = 0; this.y = 0; this.z = 0; } set(x, y, z) { this.x = x; this.y = y; this.z = z; } }
class Obj3D {
  constructor() { this.position = new Vec(); this.rotation = new Vec(); this.scale = new Vec(); this.visible = true; this.shadow = { mapSize: { set: noop }, camera: {} }; }
  add() {} remove() {} lookAt() {}
}
class ColorStub { set() { return this; } }
const THREE = {
  Scene: Obj3D, PerspectiveCamera: class extends Obj3D { updateProjectionMatrix() {} },
  WebGLRenderer: class { constructor() { this.domElement = { addEventListener: noop }; this.shadowMap = {}; } setSize() {} setPixelRatio() {} render() {} },
  PCFSoftShadowMap: 1, AdditiveBlending: 2, Color: ColorStub, Fog: class { constructor() { this.color = new ColorStub(); } },
  HemisphereLight: Obj3D, DirectionalLight: class extends Obj3D { constructor() { super(); this.color = new ColorStub(); } }, PointLight: Obj3D,
  MeshStandardMaterial: class { constructor() { this.color = new ColorStub(); this.emissive = new ColorStub(); } },
  MeshBasicMaterial: class { constructor() { this.color = new ColorStub(); } },
  PointsMaterial: class { constructor(opts = {}) { this.opacity = opts.opacity ?? 1; this.color = new ColorStub(); } },
  BufferGeometry: class { constructor() { this.attributes = {}; } setAttribute(k, v) { this.attributes[k] = v; } },
  BufferAttribute: class { constructor(arr, itemSize) { this.array = arr; this.itemSize = itemSize; this.needsUpdate = false; } setXYZ(i, x, y, z) { this.array[i * 3] = x; this.array[i * 3 + 1] = y; this.array[i * 3 + 2] = z; } },
  Points: Obj3D,
  BoxGeometry: class {}, CylinderGeometry: class {}, ConeGeometry: class {}, SphereGeometry: class {}, TorusGeometry: class {},
  Mesh: Obj3D, Group: Obj3D, Raycaster: class { setFromCamera() {} intersectObject() { return []; } }, Vector2: Vec,
};

const makeEl = () => ({
  appendChild: noop, addEventListener: noop, remove: noop,
  classList: { add: noop, remove: noop, toggle: noop },
  querySelectorAll: () => [],
  style: {}, textContent: '', innerHTML: '', dataset: {},
});
const sandbox = {
  THREE,
  addEventListener: noop,
  innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
  document: { getElementById: () => makeEl(), createElement: () => makeEl() },
  performance: { now: () => 0 }, requestAnimationFrame: noop, setTimeout: noop,
  Math, console, Object, Array, Number, String, Boolean, JSON,
};
sandbox.window = sandbox;
vm.runInNewContext(code, sandbox);

const g = sandbox.__game;
if (!g) throw new Error('window.__game missing');

// 1. Fishing -> Codex & Fish
const baseMult = g.getWoodMult();
g.startFishing();
const caught = g.reelFish(true);
if (!caught || g.state.fish < 1 || Object.keys(g.state.codex).length < 1) {
  throw new Error('Fishing -> Codex/Fish failed');
}

// 2. Campfire Cook -> +20% Villager Woodcutting Buff
const cooked = g.cookRecipe('grilled_fish');
const buffedMult = g.getWoodMult();
if (!cooked || buffedMult < baseMult + 0.2) {
  throw new Error(`Campfire cook buff failed: base=${baseMult}, buffed=${buffedMult}`);
}

// 3. Autonomous Villagers chop & haul wood + Orchard crops grow & fill Granary
const woodBefore = g.state.wood;
for (let i = 0; i < 60 * 16; i++) g.stepSimulation(1 / 60); // 16s simulation
if (g.state.wood <= woodBefore) throw new Error('Villagers did not haul wood');

g.batchFarm(); // Harvest ripe crops into granary
if (g.state.granary <= 0 || g.state.crops <= 0) throw new Error('Orchard harvest did not fill granary');

// 4. Fill remaining resources & verify Village Upgrade Lv.1 -> Lv.2 spawns 3rd villager
g.state.wood = 20;
g.state.granary = 12;
const upgraded = g.upgradeVillage();
if (!upgraded || g.state.level !== 2 || g.state.villagers.length !== 3) {
  throw new Error('Village upgrade Lv.2 failed');
}

console.log('[PASS] Riverside Hamlet zero-island loop verified!', JSON.stringify({
  codexUnlocked: Object.keys(g.state.codex).length,
  woodMultWithBuff: Number(buffedMult.toFixed(2)),
  woodHaulGained: g.state.wood,
  villageLevel: g.state.level,
  villagers: g.state.villagers.length,
}));
