#!/usr/bin/env node
/**
 * Emberwick Automated Room & Physics Verification Tool (tools/roomcheck.mjs)
 * Inspired by Shikhar's Emberwick verification discipline:
 *   1. Validates all 7 ASCII room blueprints (24x14)
 *   2. Enforces lantern/spawn safety distance >= 3 tiles from thorns (^)
 *   3. Verifies full 7-room graph connectivity from Room 0 to Room 6 Boss
 *   4. Runs headless gameplay simulation via window.__game (run, room transition,
 *      lantern lighting, grapple hook latch, and Boss defeat victory)
 */

import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) throw new Error('Missing <script> block in emberwick/index.html');

const noop = () => {};
const ctx2d = new Proxy({}, { get: () => noop });
const makeEl = () => ({
  getContext: () => ctx2d,
  classList: { add: noop, remove: noop, toggle: noop },
  addEventListener: noop,
  dataset: {}, innerHTML: '',
});
const sandbox = {
  addEventListener: noop,
  document: { getElementById: () => makeEl(), querySelectorAll: () => [], createElement: () => makeEl() },
  performance: { now: () => 0 },
  requestAnimationFrame: noop,
  Math, console, Object, Array, Number, String, Boolean, JSON,
};
sandbox.window = sandbox;
vm.runInNewContext(m[1], sandbox);

const g = sandbox.__game;
const rooms = g.roomDefs;
const errors = [];

// 1. ASCII dimensions & Lantern/Spawn distance from thorns (^ >= 3 tiles)
for (const rm of rooms) {
  if (rm.ascii.length !== 14) errors.push(`Room ${rm.id}: expected 14 rows, got ${rm.ascii.length}`);
  const thorns = [];
  const safePts = [{ c: rm.spawn[0], r: rm.spawn[1], label: 'spawn' }];
  rm.ascii.forEach((row, r) => {
    if (row.length !== 24) errors.push(`Room ${rm.id} row ${r}: expected 24 cols, got ${row.length}`);
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '^') thorns.push({ c, r });
      if (row[c] === 'L') safePts.push({ c, r, label: `lantern(${c},${r})` });
    }
  });
  for (const sp of safePts) {
    for (const th of thorns) {
      const dist = Math.abs(sp.c - th.c) + Math.abs(sp.r - th.r);
      if (dist < 3) {
        errors.push(`Room ${rm.id}: ${sp.label} too close to thorn (${th.c},${th.r}) [dist=${dist} < 3]`);
      }
    }
  }
}

// 2. Graph connectivity BFS from Room 0 -> all 7 rooms
const seen = new Set([0]);
const q = [0];
while (q.length) {
  const cur = q.shift();
  for (const nxt of Object.values(rooms[cur].exits)) {
    if (!seen.has(nxt)) { seen.add(nxt); q.push(nxt); }
  }
}
if (seen.size !== rooms.length) {
  errors.push(`Disconnected room graph: reached ${seen.size}/${rooms.length}`);
}

if (errors.length) {
  console.error('[FAIL] roomcheck.mjs found issues:\n - ' + errors.join('\n - '));
  process.exit(1);
}

// 3. Headless simulation run
g.start();
// Run right from Room 0 to Room 1
g.input({ right: true });
let s = g.step(220);
if (s.roomId !== 1) throw new Error(`Expected Room 1 transition, got roomId=${s.roomId} x=${s.x}`);

// Test grapple hook in Room 2
g.enterRoom(2, 240, 260);
g.input({ right: false, grapple: true });
s = g.step(2);
if (!s.grappling) throw new Error('Grapple hook failed to latch in Room 2');
g.input({ grapple: false });

// Test lighting an unlit lantern in Room 2
const litBefore = s.litLanterns;
g.enterRoom(2, 180, 480);
g.step(2);
if (g.state().litLanterns <= litBefore) throw new Error('Lantern failed to ignite on proximity');

// Test Boss defeat in Room 6 triggers Victory
g.enterRoom(6, 420, 480);
g.input({ left: true });
g.step(2);
for (let i = 0; i < 20; i++) {
  g.input({ left: false, attack: true }); g.step(2);
  g.input({ attack: false }); g.step(16);
  if (g.state().victory) break;
}
const fin = g.state();
if (!fin.victory) throw new Error('Boss defeat did not trigger victory: ' + JSON.stringify(fin));

console.log(`[PASS] roomcheck.mjs verified all ${rooms.length} rooms, thorn safety (>=3 tiles), grapple, lantern lighting, and Boss victory!`);
