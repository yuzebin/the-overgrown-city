// 游戏实测辅助：打开本地游戏、探测状态、截图
import path from "node:path";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
const BASE = "http://127.0.0.1:8765/";
export async function boot() {
  const root = process.env.ZCODE_PLUGIN_ROOT ?? process.env.CLAUDE_PLUGIN_ROOT;
  if (!root) throw new Error("browser plugin root missing");
  const { setupBrowserRuntime } = await import(pathToFileURL(path.join(root, "scripts", "browser-client.mjs")).href);
  await setupBrowserRuntime({ globals: globalThis });
  return await globalThis.agent.browsers.getForUrl(BASE);
}
export async function openGame(file, { w = 1280, h = 720, wait = 2500 } = {}) {
  const browser = await boot();
  const tab = await globalThis.agent.browsers.open(BASE + encodeURIComponent(file));
  await tab.setViewportSize({ width: w, height: h });
  await tab.playwright.waitForLoadState({ state: "domcontentloaded" });
  if (wait) await tab.playwright.waitForTimeout(wait);
  return tab;
}
export async function shot(repl, tab, name) {
  const png = await tab.screenshot();
  if (name) fs.writeFileSync(`/tmp/gameqa/shots/${name}.png`, Buffer.from(png));
  repl.emitImage(png);
}
export const clickSel = (tab, sel) => tab.playwright.evaluate((s) => { const el = document.querySelector(s); if (!el) return "NO " + s; el.click(); return "clicked " + s; }, sel);

// ---------- 截图离线解码：读取像素颜色 / 画面亮度统计（不依赖第三方库） ----------
import zlib from "node:zlib";
export function decodePNG(buf) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  let p = 8, w = 0, h = 0, ct = 0, bd = 0; const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), type = b.toString("latin1", p + 4, p + 8), data = b.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; if (data[12]) throw new Error("不支持隔行扫描 PNG"); }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    p += 12 + len;
  }
  if (bd !== 8) throw new Error("仅支持 8 位 PNG，实际位深 " + bd);
  const raw = zlib.inflateSync(Buffer.concat(idat)), ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct], bpp = ch, stride = w * bpp;
  const out = new Uint8Array(w * h * 4); let prev = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), cur = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, bb = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += bb; else if (f === 3) v += (a + bb) >> 1;
      else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? bb : c); }
      cur[i] = v & 255;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; for (let k = 0; k < 3; k++) out[o + k] = cur[x * ch + (ch === 1 ? 0 : k)]; out[o + 3] = 255; }
    prev = cur;
  }
  return { width: w, height: h, data: out };
}
/** img 中 (x,y) 处的 [r,g,b]（截图缩放前的归一化坐标 0..1） */
export function px(img, nx, ny) { const x = Math.min(img.width - 1, Math.max(0, Math.round(nx * (img.width - 1)))), y = Math.min(img.height - 1, Math.max(0, Math.round(ny * (img.height - 1)))); const o = (y * img.width + x) * 4; return Array.from(img.data.slice(o, o + 3)); }
/** 画面亮度概况：平均亮度 0..255、过暗像素占比（<24）、过亮像素占比（>240），可限定归一化区域 */
export function lum(img, box) {
  const x0 = Math.round((box ? box[0] : 0) * img.width), x1 = Math.round((box ? box[2] : 1) * img.width), y0 = Math.round((box ? box[1] : 0) * img.height), y1 = Math.round((box ? box[3] : 1) * img.height);
  let sum = 0, n = 0, dark = 0, bright = 0, sat = 0;
  for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const o = (y * img.width + x) * 4, r = img.data[o], g = img.data[o + 1], b = img.data[o + 2]; const l = .2126 * r + .7152 * g + .0722 * b; sum += l; n++; if (l < 24) dark++; if (l > 240) bright++; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); sat += mx ? (mx - mn) / mx : 0; }
  return { avgLum: Math.round(sum / n), darkPct: +(100 * dark / n).toFixed(1), brightPct: +(100 * bright / n).toFixed(1), saturation: Math.round(100 * sat / n) };
}

/** 稳定截图：后台标签页里过渡动画不推进，先强制刷一帧（丢弃），再截真正要看的那一帧 */
export async function snap(repl, tab, name) {
  await tab.screenshot();
  const png = await tab.screenshot();
  if (name) fs.writeFileSync(`/tmp/gameqa/shots/${name}.png`, Buffer.from(png));
  repl.emitImage(png);
  return png;
}
