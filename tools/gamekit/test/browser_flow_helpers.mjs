// 农场故事实测流程辅助：每次调用仍需在主调用里内联 bootstrap；这里只放纯函数
import fs from "node:fs";
import { decodePNG, lum } from "./qa.mjs";
export const errs = (tab) => tab.playwright.evaluate(() => { const e = window.__gkErrors || [], by = {}; e.forEach(x => { const k = String(x && (x.stack || x.message) || x).slice(0, 500); by[k] = (by[k] || 0) + 1; }); return { n: e.length, by, state: window.__gk && __gk.state, loader: !!document.querySelector(".gk-loader"), crash: !!document.querySelector(".gk-crash") }; });
export const ev = (tab, code) => tab.playwright.evaluate(code);
export async function snap(nodeRepl, tab, name, discards = 1) {
  let png;
  for (let i = 0; i <= discards; i++) { await tab.playwright.evaluate(() => window.__gk && __gk.step(1 / 60)); png = await tab.screenshot(); }
  fs.writeFileSync(`/tmp/gameqa/shots/${name}.png`, Buffer.from(png));
  await nodeRepl.emitImage(png);
  return decodePNG(png);
}
export const brief = (img) => { const a = lum(img), t = lum(img, [0, 0, 1, .5]), b = lum(img, [0, .5, 1, 1]); return `亮度 整体${a.avgLum} 上半${t.avgLum} 下半${b.avgLum} 过暗${a.darkPct}% 过亮${a.brightPct}%`; };
