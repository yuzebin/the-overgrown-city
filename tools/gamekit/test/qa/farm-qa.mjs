// 农场故事 3D 的自动化检查：九章机器人通关、分状态截图、绘制次数、真实鼠标。
// 用法：先在项目根目录起预览服务（python3 -m http.server 8765），再运行
//   node tools/gamekit/test/qa/farm-qa.mjs bot            九章连续通关，打印每章用时和评级
//   node tools/gamekit/test/qa/farm-qa.mjs shots <目录>    截图：标题页和九章开局，横屏 1280×720、竖屏 390×844
//   node tools/gamekit/test/qa/farm-qa.mjs calls           各状态的绘制次数和三角形数
//   node tools/gamekit/test/qa/farm-qa.mjs views <目录>    标题页的每个取景点各截一张
//   node tools/gamekit/test/qa/farm-qa.mjs sky <目录>      天色：固定的机位，十二个时刻各一张；四个季节 × 三个时刻各一张
//   node tools/gamekit/test/qa/farm-qa.mjs mouse           真实鼠标：开始、缩放、旋转、拖动合成、点“下一章”
//   node tools/gamekit/test/qa/farm-qa.mjs life            人和动物活不活：走过的路、待过的状态、有没有踩进不该去的地方
//   node tools/gamekit/test/qa/farm-qa.mjs sandbox         标题页的沙盘面板和自由视角：真实鼠标逐个点（四季、时钟、轮转、取景点、巡游、花火、竖屏）
//   node tools/gamekit/test/qa/farm-qa.mjs all <目录>      以上全部
// 时间一律用 __gk.advance 推进；镜头只在渲染帧里更新，开局要先跑几十帧才到位。
import { launch, sleep } from "../../../gallery/qa/hc.mjs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const SELF = fileURLToPath(import.meta.url), cmd0 = process.argv[2] || "bot", OUT0 = process.argv[3];
// “全部”时每一项各开一个全新的浏览器：一项把浏览器弄垮了，不连累其余的，照样报得出是哪一项
if (cmd0 === "all") {
  const merged = { cmd: "all", 结果: {} }, failed = [];
  for (const k of ["bot", "shots", "calls", "views", "mouse", "sandbox", "life", "sky"]) {
    const r = spawnSync(process.execPath, [SELF, k, OUT0], { encoding: "utf8", maxBuffer: 1 << 26 });
    try { const j = JSON.parse(r.stdout); Object.assign(merged.结果, j.结果); if (r.status) failed.push(k + (j.中断 ? "：" + j.中断 : "") + (j.页面报错.length ? "  页面报错：" + j.页面报错.slice(0, 2).join(" | ") : "") + (j.中断 || j.页面报错.length ? "" : "  " + JSON.stringify(j.结果.卡住 || j.结果.活性 || "") + (j.结果.沙盘 && j.结果.沙盘.有问题.length ? "  沙盘：" + j.结果.沙盘.有问题.join("；") : ""))); }
    catch (e) { failed.push(k + "：没有输出结果。" + String(r.stderr || r.error || "").slice(0, 300)); }
  }
  if (failed.length) merged.结果.失败的项 = failed;
  console.log(JSON.stringify(merged, null, 1)); process.exit(failed.length ? 1 : 0);
}

const CHIDX = process.argv[4] != null && process.argv[4] !== "" ? +process.argv[4] : null;   // bot 的单章模式：farm-qa bot <目录> <章号>
const PAGE = "http://127.0.0.1:8765/" + encodeURIComponent("农场故事3D.html") + "?sync=1&qa=1" + (CHIDX != null ? "&ch=" + (CHIDX + 1) : "") + "&t=" + Date.now();
const cmd = process.argv[2] || "bot", OUT = process.argv[3] || "/tmp/farm-qa/" + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
const LAND = [1280, 720], PORT = [390, 844];
const out = { cmd, 结果: {} }, errors = [];
let c = null, pageErrors = [];

// ---------- 小工具 ----------
const flush = () => { for (const m of c.events.splice(0)) if (m.method === "Runtime.exceptionThrown") errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300)); };
const frames = async (n) => { for (let d = 0; d < n; d += 20) await c.eval(`for (let i = 0; i < ${Math.min(20, n - d)}; i++) __gk.step(1/60)`); };
/** 快进若干秒（中间不渲染，最后渲染一帧），再多跑几帧让镜头到位 */
const settle = async (sec, n = 4) => { await c.eval(`__gk.advance(${sec})`); await frames(n); };
const shot = async (name) => { await c.shot(`${OUT}/${name}.png`); return `${OUT}/${name}.png`; };
async function open(w, h, mobile = false) {
  await c.size(w, h, mobile); await c.nav(PAGE, 1200);
  await c.eval(`(__gk.stopLoop(), true)`); await frames(50);
  await c.shot(`${OUT}/_warmup.png`);                                   // 第一张截图不可靠，丢掉
  await c.eval(HELPERS);
}
const info = async () => c.eval(`(() => { __gk.step(1/60); const r = GK3.renderer.info.render; return { calls: r.calls, tris: r.triangles, state: __gk.state }; })()`);

// ---------- 机器人（在页面里判断该做什么，这里只负责派发指针事件） ----------
const HELPERS = `
window.__bot = {
  probe(x, y) {                                             // 和游戏里 hitTest 同样的顺序：虫子 → 干旱 → 物品
    const ev = { clientX: x, clientY: y }, P = __game.G.plots, first = (list) => { if (!list.length) return null; GK3.setRay(ev, GK3.camera); const h = GK3.ray.intersectObjects(list, true)[0]; return h ? h.object : null; };
    const owner = (o) => { while (o && !o.userData.plot) o = o.parent; return o ? o.userData.plot : null; };
    let o = first(P.filter((p) => p.pest).map((p) => p.pest)); if (o) return { kind: "pest", plot: owner(o) };
    o = first(P.filter((p) => p.rock).map((p) => p.rock)); if (o) return { kind: "rock", plot: owner(o) };
    const dry = P.filter((p) => p.item && p.dry && !p.busy);
    o = first(dry.map((p) => p.item).concat(dry.map((p) => p.tile), dry.map((p) => p.inner))); if (o) return { kind: "dry", plot: o.userData.plot || owner(o) };
    o = first(P.filter((p) => p.item && !p.busy).map((p) => p.item)); if (o) return { kind: "item", plot: owner(o) };
    return { kind: "none" };
  },
  at(obj, h) { const w = obj.getWorldPosition(new THREE.Vector3()); const v = w.setY(w.y + h).project(GK3.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, ok: v.z > -1 && v.z < 1 }; },
  aim(obj, kind, plot) { for (const h of [1.0, 1.3, 1.6, .7, .45]) { const s = this.at(obj, h); if (!s.ok) continue; const r = this.probe(s.x, s.y); if (r.kind === kind && (!plot || r.plot === plot)) return s; } return null; },
  hits(obj, s) { const ev = { clientX: s.x, clientY: s.y }; GK3.setRay(ev, GK3.camera); return !!GK3.ray.intersectObjects([obj], true)[0]; },
  decide() {
    const g = __game, P = g.G.plots, ch = g.CH[g.R.ch], n = ch.items.length, stop = ch.stop || [], feed = ch.feed;
    const need = (t) => ch.goals.some((q, i) => q.tier === t && g.R.got[i] < q.need), pair = (t) => t + 1 < n && stop.indexOf(t) < 0;
    const want = (t) => need(t) || (pair(t) && t + 1 < n && want(t + 1)) || !!(feed && t < feed.length && want(feed[t]));   // 这一档要交付，或者能一路合上去、喂出想要的东西
    for (const p of P) if (p.pest) { const s = this.aim(p.pest, "pest", p); if (s) return { do: "除虫", from: s, to: s }; }
    for (const p of P) if (p.rock) { const s = this.aim(p.rock, "rock", p); if (s) return { do: "清落石", from: s, to: s }; }
    if (ch.heat && g.R.heat < .5 && g.G.bellows) { const s = this.at(g.G.bellows, .9); if (s.ok && this.hits(g.G.bellows, s)) return { do: "拉风箱", from: s, to: s }; }
    if (ch.assembly) {                                   // 工坊：照配方凑对——装配台上已有第一件就补第二件，否则拖第一件
      const hold = g.G.assembly.userData.hold, recs = ch.assembly.recipes, done = (t2) => !ch.goals.some((q, i) => q.tier === t2 && g.R.got[i] < q.need);
      if (hold.length) { const rec = recs.find((r3) => (r3.a === hold[0] || r3.b === hold[0]) && !done(r3.out)); const tier2 = rec ? (rec.a === hold[0] ? rec.b : rec.a) : hold[0];   // done 看配方产物档，不是材料档
        const p2 = P.find((p) => p.item && !p.busy && p.item.userData.tier === tier2); if (p2) { const f = this.aim(p2.item, "item", p2), t2 = this.at(g.G.assemblyHit, .5); if (f && t2.ok && this.hits(g.G.assemblyHit, t2)) return { do: "上装配台(第二件)", from: f, to: t2 }; } }
      else { const rec = recs.find((r3) => !done(r3.out)); if (rec) { const p3 = P.find((p) => p.item && !p.busy && p.item.userData.tier === rec.a && !p.rock); if (p3) { const f = this.aim(p3.item, "item", p3), t3 = this.at(g.G.assemblyHit, .5); if (f && t3.ok && this.hits(g.G.assemblyHit, t3)) return { do: "上装配台", from: f, to: t3 }; } } } }   // DBG.pump 防重入哨兵：若这行引发重入会卡死
    for (const p of P) if (p.dry && p.item && !p.busy) { const s = this.aim(p.item, "dry", p); if (s) return { do: "浇水", from: s, to: s }; }
    if (ch.fish && g.G.fish && g.G.fish.st === "bite") { const s = this.at(g.G.fish.hit, 0); if (s.ok && this.hits(g.G.fish.hit, s)) return { do: "钓鱼", from: s, to: s }; }
    const its = P.filter((p) => p.item && !p.busy && !p.dry && !p.item.userData.fer && !p.pest && !p.rock);
    void 0;
    const give = its.filter((p) => need(p.item.userData.tier) && !(ch.assembly && p.item.userData.def.tool)).sort((a, b) => b.item.userData.tier - a.item.userData.tier)[0];   // 还没交够的目标，场上有的先送
    if (give) { const f = this.aim(give.item, "item", give), b = this.at(g.G.basket, .3); if (f && b.ok) return { do: "交付", from: f, to: b }; }
    if (feed && !g.G.cowFed) {                                       // 喂牛：产出正好还缺的优先，其次产出能再合上去的；同样有用时喂高档的
      const raw = its.filter((p) => p.item.userData.tier < feed.length && want(p.item.userData.tier)).sort((a, b) => (need(feed[b.item.userData.tier]) - need(feed[a.item.userData.tier])) || (b.item.userData.tier - a.item.userData.tier))[0];
      if (raw) { const f = this.aim(raw.item, "item", raw), t = this.at(g.G.feedHit, 0); if (f && t.ok && this.hits(g.G.feedHit, t)) return { do: "喂牛", from: f, to: t }; }
    }
    for (let t = n - 2; t >= 0; t--) {                               // 合成：从高档往低档找；这一档自己也是交付目标时，要留够数
      if (!pair(t) || !want(t + 1)) continue;
      const same = its.filter((p) => p.item.userData.tier === t), keep = ch.goals.reduce((a, q, i) => a + (q.tier === t ? Math.max(0, q.need - g.R.got[i]) : 0), 0);
      for (let i = 0; i + 1 < same.length && same.length - 2 - i >= keep; i += 2) { const f = this.aim(same[i].item, "item", same[i]), to = this.aim(same[i + 1].item, "item", same[i + 1]); if (f && to) return { do: "合成", from: f, to }; }
    }
    return null;
  }
}; true`;
const pointer = (a) => c.eval(`((a) => { const dom = GK3.renderer.domElement, ev = (type, s, btn) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: s.x, clientY: s.y, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, buttons: btn });
  dom.dispatchEvent(ev("pointerdown", a.from, 1)); dom.dispatchEvent(ev("pointermove", a.to, 1)); window.dispatchEvent(ev("pointerup", a.to, 0)); dom.dispatchEvent(ev("pointerup", a.to, 0)); return true; })(${JSON.stringify(a)})`);
/** 每轮等多久：钓鱼要盯着咬钩的 0.95 秒窗口，别的等来料 */
const wait = (n) => (n === 6 ? .28 : .5);

async function bot() {
  const safe = async (label, code) => { const kill = setTimeout(() => { c.send("Runtime.terminateExecution").catch(() => {}); }, 6000); try { const v = await c.eval(code); clearTimeout(kill); return v; } catch (e) { clearTimeout(kill); out.中断 = label + " 强断：" + String(e && e.message || e).slice(0, 200); out.标签 = label; throw e; } };
  await open(...LAND);
  const rows = [];
  const NCH = await c.eval(`__game.CH.length`);
  const chapters = CHIDX != null ? [CHIDX] : Array.from({ length: NCH }, (_, i) => i);
  for (const n of chapters) {
    await c.eval(`__game.start(${n})`); await settle(2.2, 60);
    let acts = 0, idle = 0, last = "";
    const tick0 = Date.now(); const mark = (what) => { if (process.env.FARM_QA_VERBOSE) console.error("  第 " + (n + 1) + " 章：" + what + " @" + ((Date.now() - tick0) / 1000).toFixed(1) + "s"); };
    for (let k = 0; k < 1200; k++) {
      mark("查状态"); if (await safe("查状态", `GK.state`) !== "play") break;
      const a = await safe("decide", `__bot.decide()`); mark("判断该做什么");
      if (a) { await safe("指针 " + a.do, `true`); await pointer(a); acts++; idle = 0; last = a.do; await safe("settle", `__gk.advance(.22)`); await frames(14); }
      else { idle++; await settle(wait(n)); }
      mark(a ? "派发指针 " + a.do : "空等");
      if (idle > 500) break;
    }
    await settle(n === NCH - 1 ? 46 : 3.4, n === NCH - 1 ? 10 : 30);   // 最后一章头一回通关，先放一整轮花火（约 27 秒）再结算
    const r = await c.eval(`({ state: GK.state, time: __game.R.time, rating: __game.S.best[${n}], par: __game.CH[${n}].par, got: __game.R.got.join("/") })`);
    rows.push({ 章: n + 1, 用时: Math.round(r.time), 参评: r.par, 评级: r.rating, 已交付: r.got, 结束状态: r.state, 操作数: acts, 最后动作: last, 空等轮数: idle });
    await sleep(400);                                                 // 批间让页面喘口气
  }
  out.结果.机器人 = rows;
  out.结果.全部通关 = rows.every((r) => r.评级);
  out.结果.全S = rows.every((r) => r.评级 === "S");
  out.结果.用时合计 = rows.reduce((a, r) => a + r.用时, 0);
  out.结果.单章 = CHIDX != null;
}

async function shots() {
  const list = [];
  for (const [w, h, m, tag] of [[...LAND, false, "横屏"], [...PORT, true, "竖屏"]]) {
    await open(w, h, m); await c.eval(`__game.title()`); await settle(.5, 70);
    list.push(await shot(`标题-${tag}`));
    const NCH = await c.eval(`__game.CH.length`);
    for (let n = 0; n < NCH; n++) {
      await c.eval(`__game.start(${n})`); await settle(5.2, 70);
      list.push(await shot(`第${n + 1}章-${tag}`));
      await sleep(300);
    }
  }
  out.结果.截图 = list;
}

async function calls() {
  await open(...LAND); await c.eval(`__game.title()`); await settle(.5, 70);
  out.结果.绘制 = { 标题页: await info() };
  if (await c.eval(`typeof __game.view === "function"`)) { await c.eval(`(__game.view("town"), true)`); await settle(.8, 90); out.结果.绘制["小镇全景"] = await info(); }
  for (const n of [0, 2, 5]) {
    await c.eval(`__game.start(${n})`); await settle(2.4, 60);
    await c.eval(`(__game.fill([0, 1, 2, 3, 4, 2, 1, 0, 3, 4, 5, 2, 3, 1, 0, 4, 5, 2, 3, 1, 0, 2, 4, 3, 1]), true)`);
    out.结果.绘制["第" + (n + 1) + "章满场"] = await info();
  }
}

/** 标题页的每个取景点各截一张（横屏和竖屏） */
async function views() {
  await open(...LAND);
  if (!(await c.eval(`typeof __game.view === "function"`))) { out.结果.取景点 = "这个版本没有取景点"; return; }
  const keys = await c.eval(`__game.views`), list = [];
  await open(...LAND);
  for (const [w, h, m, tag] of [[...LAND, false, "横屏"], [...PORT, true, "竖屏"]]) {
    await open(w, h, m); await c.eval(`__game.title()`); await settle(.5, 70);
    list.push(await shot(`取景-默认-${tag}`));
    for (const k of keys) { await c.eval(`(__game.view(${JSON.stringify(k)}), true)`); await settle(.8, 90); list.push(await shot(`取景-${k}-${tag}`)); }
  }
  out.结果.取景点 = list;
}

async function mouse() {
  const r = {};
  await open(...LAND);
  const btn = async (text) => c.eval(`(() => { const b = [...document.querySelectorAll("#gk-ui button")].find((e) => e.textContent.replace(/\\s+/g, "").includes(${JSON.stringify(text)}) && e.offsetParent); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; })()`);
  let b = await btn("开始"); if (!b) throw new Error("标题页上没找到“开始”按钮");
  await c.click(b.x, b.y); await settle(2.2, 60);
  r.点开始后进入游玩 = await c.eval(`GK.state === "play" && !!__game.R && __game.R.ch === 0`);
  const d0 = await c.eval(`__game.orbit.tDist`);
  await c.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 640, y: 400, deltaX: 0, deltaY: 300 }); await settle(.1, 20);
  r.滚轮缩放 = { 前: d0, 后: await c.eval(`__game.orbit.tDist`) };
  const t0 = await c.eval(`__game.orbit.tTheta`);
  await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 120 });
  await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x: 600, y: 120, button: "left", buttons: 1, clickCount: 1 });
  for (let i = 1; i <= 10; i++) { await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600 + i * 10, y: 120, button: "left", buttons: 1 }); await sleep(16); }
  await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 700, y: 120, button: "left", buttons: 0, clickCount: 1 }); await settle(.1, 20);
  r.拖空白处旋转 = { 前: t0, 后: await c.eval(`__game.orbit.tTheta`) };
  await c.eval(`(__game.orbit.tTheta = ${t0}, __game.orbit.theta = ${t0}, true)`);
  const drag = async (a, z) => {
    await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: a.x, y: a.y });
    await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x: a.x, y: a.y, button: "left", buttons: 1, clickCount: 1 }); await sleep(30);
    for (let i = 1; i <= 8; i++) { await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: a.x + (z.x - a.x) * i / 8, y: a.y + (z.y - a.y) * i / 8, button: "left", buttons: 1 }); await sleep(16); }
    await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: z.x, y: z.y, button: "left", buttons: 0, clickCount: 1 });
  };
  const pick = (tier) => `(() => { const P = __game.G.plots, two = P.filter((p) => p.item && !p.busy && p.item.userData.tier === ${tier});
    const s = (p) => { for (const h of [1, 1.3, 1.6, .7]) { const q = __bot.at(p.item, h), r = __bot.probe(q.x, q.y); if (r.kind === "item" && r.plot === p) return q; } return null; };
    return two.length < 2 ? null : { a: s(two[0]), b: s(two[1]) }; })()`;
  await c.eval(`(__game.fill([0, 0, 1, 2, 3, 4, 1, 2, 3, 0, 1, 2]), __gk.advance(.8), true)`); await frames(6);
  const m = await c.eval(pick(0));
  const m0 = await c.eval(`__game.DBG.merge`);
  if (m && m.a && m.b) { await drag(m.a, m.b); await settle(.9, 20); }
  r.真实鼠标合成 = { 找到一对: !!(m && m.a && m.b), 合成次数: await c.eval(`__game.DBG.merge`) - m0 };
  const g0 = await c.eval(`__game.DBG.deliver`);
  await c.eval(`(__game.fill([5, 1, 2, 3, 4, 0, 1, 2]), __gk.advance(.8), true)`); await frames(6);
  const top = await c.eval(`(() => { const p = __game.G.plots.find((p) => p.item && !p.busy && p.item.userData.tier === 5); if (!p) return null;
    for (const h of [1, 1.3, 1.6, .7]) { const q = __bot.at(p.item, h), k = __bot.probe(q.x, q.y); if (k.kind === "item" && k.plot === p) return { a: q, b: __bot.at(__game.G.basket, .3) }; } return null; })()`);
  if (top) { await drag(top.a, top.b); await settle(.9, 20); }
  r.真实鼠标交付 = { 找到成品: !!top, 交付次数: await c.eval(`__game.DBG.deliver`) - g0 };
  await c.eval(`__game.result()`); await settle(.3, 10);
  b = await btn("下一章");
  if (b) { await c.click(b.x, b.y); await settle(2.2, 50); r.点下一章 = await c.eval(`GK.state === "play" && __game.R.ch === 1`); } else r.点下一章 = "没找到按钮";
  out.结果.真实鼠标 = r;
}

/** 标题页的沙盘面板和自由视角：用真实鼠标逐个点，核对着状态。不对的项记进「有问题」 */
async function sandbox() {
  const r = { 有问题: [] }, bad = (k, v) => r.有问题.push(k + "：" + JSON.stringify(v));
  const g = (e) => c.eval(`__game.G.${e}`);
  // 找到一个元素：中心点、左端、大小，以及它上面有没有别的东西盖着（传 idx 按序号取，否则按文字包含取）
  const pos = (sel, text, idx) => c.eval(`(() => { const all = [...document.querySelectorAll(${JSON.stringify(sel)})], b = ${idx == null ? `all.find((e) => e.offsetParent && e.textContent.replace(/\\s+/g, "").includes(${JSON.stringify(text)}))` : `all[${idx}]`}; if (!b || !b.offsetParent) return null;
    const q = b.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2, top = document.elementFromPoint(x, y);
    return { x, y, left: q.x, w: q.width, h: q.height, covered: !(top === b || b.contains(top)) }; })()`);
  const click = async (sel, text, idx) => { const p = await pos(sel, text, idx); if (!p) throw new Error("没找到：" + sel + " " + text); if (p.covered) { bad("被盖住点不到", sel + " " + text); return false; } await c.click(p.x, p.y); return true; };
  const press = async (x, y) => {
    await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
    await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: 1 });
  };
  const check = (k, ok, v) => { r[k] = !!ok; if (!ok) bad(k, v); };
  const rowToggle = async (label) => { const p = await c.eval(`(() => { const row = [...document.querySelectorAll(".fm-sandbox .row")].find((r2) => { const tl = r2.querySelector(".tl"); return tl && tl.textContent === ${JSON.stringify(label)}; }); if (!row) return null; const q = row.querySelector(".gk-toggle").getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; })()`); if (!p) throw new Error("没找到开关：" + label); await c.click(p.x, p.y); };

  // ---------- 横屏 ----------
  await open(...LAND);
  {                                                         // 自由视角：标题页上拖空白处能转、滚轮能缩（标题层以前整层拦着鼠标，这两个一直是空话）
    const t0 = await c.eval(`__game.orbit.tTheta`), d0 = await c.eval(`__game.orbit.tDist`);
    await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 700, y: 150 });
    await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x: 700, y: 150, button: "left", buttons: 1, clickCount: 1 });
    for (let i = 1; i <= 10; i++) { await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 700 + i * 10, y: 150, button: "left", buttons: 1 }); await sleep(16); }
    await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 800, y: 150, button: "left", buttons: 0, clickCount: 1 });
    await settle(.3, 10);
    const t1 = await c.eval(`__game.orbit.tTheta`);
    await c.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 700, y: 150, deltaX: 0, deltaY: 300 }); await settle(.3, 10);
    const d1 = await c.eval(`__game.orbit.tDist`);
    check("标题页拖动旋转", Math.abs(t1 - t0) > .01, [t0, t1]); check("标题页滚轮缩放", Math.abs(d1 - d0) > .01, [d0, d1]);
  }
  await c.eval(`(__game.title(), true)`); await settle(2, 60);
  await click('button[title^="沙盘"]', ""); await settle(.3, 8);   // 面板是点击时同步打开的；标题淡出要等下一帧的游戏更新
  check("面板打开", await c.eval(`!!document.querySelector(".fm-sandbox")`));
  check("开沙盘时标题淡出", await c.eval(`[...document.querySelectorAll(".gk-screen.poster")].pop().classList.contains("is-show")`));   // 观景模式：标题那一列让位给画面
  await shot("沙盘-横屏");
  await click(".fm-sandbox .gk-seg button", "冬"); await settle(2, 40); check("选季节", (await g("season")) === 3, await g("season"));
  const rg = await pos(".fm-sandbox input[type=range]", "", 0);
  if (!rg || rg.covered) bad("时钟滑条点不到", rg);
  else { await c.click(rg.left + rg.w * .9, rg.y); await settle(.4, 8); }
  const m0 = await g("clockMin"); check("拨时钟", m0 > 1200, m0);
  const tA = await c.eval(`GK.time`);
  await rowToggle("轮转"); await settle(3, 10);
  const m1 = await g("clockMin"), gone = ((m1 - m0) % 1440 + 1440) % 1440;   // 轮转：每秒走 120 分钟，走过的游戏时间 × 120 就是该走的分钟数（快进之后还会多跑几帧）
  check("轮转往前走", Math.abs(gone - (await c.eval(`GK.time`) - tA) * 120) < 12, [m0, m1]);
  await rowToggle("轮转"); check("轮转能关", (await g("clockAuto")) === 0, await g("clockAuto"));
  await click(".fm-sandbox .gk-seg button", "小镇"); await settle(2.6, 150); check("取景点", (await g("view")) === "town", await g("view"));
  await shot("沙盘-横屏-小镇");
  await rowToggle("巡游"); await settle(8, 150); check("巡游会换景", (await g("view")) === "yard", await g("view"));
  await press(760, 190); await settle(.2, 6); check("上手后巡游停", (await g("tour")) === 0, await g("tour"));
  await click(".fm-sandbox .gk-seg button", "农场"); await settle(2.6, 150); check("回到默认机位", (await g("view")) === null, await g("view"));
  await click(".fm-sandbox button", "花火大会"); await settle(4, 80);
  check("花火大会", await c.eval(`!document.querySelector(".fm-sandbox") && __game.G.fw.visible && __game.G.view === "fw"`));
  check("花火时标题淡出", await c.eval(`[...document.querySelectorAll(".gk-screen.poster")].pop().classList.contains("is-show")`));
  await shot("沙盘-横屏-花火");
  // 花火还在放：标题那一列是淡出的，“开始”在沙盘面板里
  await click('button[title^="沙盘"]', ""); await settle(.3, 8);
  const sb = await pos(".fm-sandbox .gk-btn", "开始");
  if (!sb || sb.covered) bad("沙盘面板里的开始按钮点不到", sb); else { await c.click(sb.x, sb.y); await settle(2.4, 80); }
  // 花火还在放就点了“开始”：花火收起，时钟回到这一章自己的时刻，标题页上拨的时钟、选的季节、巡游都不带进游戏
  check("花火中点开始", await c.eval(`GK.state === "play" && __game.R.ch === 0 && !__game.G.fw.visible && __game.G.clockMin === 440 && __game.G.clockPick === null && __game.G.clockAuto === 0 && !__game.G.tour && __game.G.season === 0 && !document.querySelector(".fm-sandbox")`),
    await c.eval(`({ 状态: GK.state, 章: __game.R && __game.R.ch, 花火: __game.G.fw.visible, 时钟: __game.G.clockMin, 拨过的: __game.G.clockPick, 自动: __game.G.clockAuto, 巡游: __game.G.tour, 季节: __game.G.season })`));
  await c.eval(`__game.result()`); await settle(.3, 10);
  check("结算页写明集市", await c.eval(`[...document.querySelectorAll("#gk-ui *")].some((e) => !e.children.length && e.textContent.includes("集市新开了「粮摊」"))`));
  await shot("沙盘-横屏-结算页");

  // ---------- 竖屏：面板是贴底的一块，打开时盖住“开始”，关掉就能开始 ----------
  await open(...PORT, true); await settle(.4, 40);
  await click('button[title^="沙盘"]', ""); await settle(.3, 8);
  check("竖屏面板在视口里", await c.eval(`(() => { const e = document.querySelector(".fm-sandbox"); if (!e) return false; const q = e.getBoundingClientRect(); return q.x >= 0 && q.y >= 0 && q.right <= innerWidth && q.bottom <= innerHeight && q.height > 200; })()`));
  await shot("沙盘-竖屏");
  await click(".fm-sandbox .gk-seg button", "冬"); await settle(2, 40);
  await click(".fm-sandbox .gk-seg button", "小镇"); await settle(2.6, 150);
  await shot("沙盘-竖屏-冬天的小镇");
  await click(".fm-sandbox .hd button", ""); await settle(.6, 10);   // 关掉面板：标题那一列淡回来要一点时间
  check("竖屏关闭按钮管用", await c.eval(`!document.querySelector(".fm-sandbox") && ![...document.querySelectorAll(".gk-screen.poster")].pop().classList.contains("is-show")`));   // 关掉面板，标题那一列回来
  const sp = await pos("#gk-ui .gk-btn", "开始");
  if (!sp || sp.covered) bad("竖屏的开始按钮点不到", sp); else { await c.click(sp.x, sp.y); await settle(2.4, 80); }
  check("竖屏关闭后能开始", await c.eval(`GK.state === "play" && __game.R.ch === 0`));
  out.结果.沙盘 = r;
}

/** 场景里必须有这些东西：少一个就是搭场景时出了错（比如某一行被行尾注释吞掉） */
const vitals = async () => c.eval(`(() => { const S = GK3.scene, has = (n) => { let f = false; S.traverse((o) => { if (o.name === n) f = true; }); return f; };
  const want = ["ground", "trees-apple", "grass", "stream", "reeds", "bees"]; if (typeof __game.view === "function") want.push("town-windows", "town-fence-posts", "town-fence-rails", "town-barrels", "town-crates");
  if (typeof __game.clock === "function") want.push("stars", "snow-ground", "snowfall", "town-stall-lamps", "town-bulbs", "town-light-pools", "town-glow-lamps", "fireworks", "fireworks-glow", "town-smoke", "mine-portal", "mine-rails");
  return want.filter((n) => !has(n)); })()`);

/** 人和动物活不活：跨六个场景各过 40 秒游戏时间。谁连续 6 秒没挪窝、又不是在吃、喝、看风景、守食槽，就算卡住；另记每个走动者的路程和待过的状态 */
async function life() {
  await open(...LAND);
  const scenes = [["标题页", "__game.title()"], ["第1章", "__game.start(0)"], ["第6章", "__game.start(5)"], ["第9章", "__game.start(8)"], ["第7章", "__game.start(6)"], ["回标题页", "__game.title()"]];
  const rows = [], stuck = [];
  for (const [label, pre] of scenes) {
    await c.eval(`(${pre}, true)`); await c.eval("__gk.advance(1.6)");
    const r = await c.eval(`(() => { const R = __game.G.roam, px = R.map((q) => [q.x, q.z]), dist = R.map(() => 0), still = R.map(() => 0), busy = R.map(() => new Set()), stuck = []; let outOfArea = 0;
      for (let k = 0; k < 160; k++) { __gk.advance(.25); R.forEach((q, i) => { const d = Math.hypot(q.x - px[i][0], q.z - px[i][1]); px[i] = [q.x, q.z]; dist[i] += d; busy[i].add(q.st);
        still[i] = d < .01 && q.st === "idle" ? still[i] + .25 : 0;
        if (still[i] >= 6 && !busy[i].has("stay")) { stuck.push(q.name + " 在 " + q.x.toFixed(1) + "," + q.z.toFixed(1) + " 站了 6 秒以上（这段时间的状态：" + [...busy[i]].join("/") + "）"); still[i] = -40; }   // 报过一次之后过 10 秒才会再报
        if (!q.ok(q.x, q.z)) outOfArea++; }); }
      return { dist: R.map((q, i) => ({ 名字: q.name, 路程: Math.round(dist[i]), 状态: [...busy[i]].join("/") })), stuck, outOfArea }; })()`);
    for (const x of r.stuck) stuck.push(label + "：" + x);
    rows.push({ 场景: label, 路程: r.dist.map((x) => x.名字 + " " + x.路程).join("  "), 状态: r.dist.map((x) => x.名字 + ":" + x.状态).join("  "), 站在禁区里的采样: r.outOfArea });
    await sleep(300);
  }
  await c.eval(`__game.start(8)`); await settle(2.2, 60); await settle(4, 4);                     // 喂牛那一章：奶牛守在食槽边
  out.结果.喂牛那一章的奶牛 = await c.eval(`(() => { const r = __game.G.roam.find((q) => q.still); return { 状态: r.st, 离食槽: Math.round(Math.hypot(r.x - r.home[0], r.z - r.home[1]) * 10) / 10 }; })()`);
  await c.eval(`__game.start(0)`); await settle(2.2, 60);                                         // 第 1 章：主角过一会儿会离开原位走两步，但不许踩上台面
  const h0 = await c.eval(`({ x: __game.G.hero.position.x, z: __game.G.hero.position.z })`), h = { x: [h0.x, h0.x], z: [h0.z, h0.z] }; let onBoard = 0;
  for (let t = 0; t < 60; t++) { await c.eval(`__gk.advance(1)`); const p = await c.eval(`({ x: __game.G.hero.position.x, z: __game.G.hero.position.z, b: Math.abs(__game.G.hero.position.x) < 6.4 && __game.G.hero.position.z > -9 && __game.G.hero.position.z < 7.5 })`);
    h.x = [Math.min(h.x[0], p.x), Math.max(h.x[1], p.x)]; h.z = [Math.min(h.z[0], p.z), Math.max(h.z[1], p.z)]; if (p.b) onBoard++; }
  out.结果.主角巡查 = { 活动范围: h.x.concat(h.z).map((v) => Math.round(v)), 离开过原位: h.x[1] - h.x[0] > 2 || h.z[1] - h.z[0] > 2, 踩上台面的次数: onBoard };
  out.结果.走动 = rows; out.结果.卡住 = stuck;
  out.结果.活性 = stuck.length || out.结果.喂牛那一章的奶牛.状态 !== "stay" || out.结果.主角巡查.踩上台面的次数 ? "有问题" : "通过";
}

/** 天色：固定的机位（谷仓前），把时钟拨到十二个时刻各截一张；再按四个季节 × 三个时刻各截一张 */
async function sky() {
  await open(...LAND);
  await c.eval(`(__game.view("yard"), true)`); await settle(.8, 60);
  const fmt = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"), list = [];
  for (const min of [150, 300, 370, 440, 580, 740, 890, 970, 1055, 1120, 1190, 1350]) { await c.eval(`(__game.clock(${min}, true), true)`); await settle(.2, 10); list.push(await shot(`时钟-${fmt(min)}`)); }
  for (let k = 0; k < 4; k++) for (const min of [740, 1055, 1350]) { await c.eval(`(__game.season(${k}, true), __game.clock(${min}, true), true)`); await settle(.4, 20); list.push(await shot(`季节-${["春", "夏", "秋", "冬"][k]}-${fmt(min)}`)); }
  out.结果.天色截图 = list;
}

try {
  if (!(cmd === "bot" && CHIDX == null)) c = await launch(...LAND);   // bot 的汇总模式不自己开浏览器：逐章 spawnSync 各开各的（闲置的浏览器几分钟会挂起）
  const alive = await fetch("http://127.0.0.1:8765/").then((x) => x.ok, () => false);
  if (!alive) throw new Error("预览服务没开：先在项目根目录运行 python3 -m http.server 8765");
  if (c) await c.send("Runtime.enable").catch(() => {});   // 让强断（Runtime.terminateExecution）可用：死循环的 eval 六秒后被强断，异常栈会进页面报错
  if (cmd === "bot" && CHIDX != null) await bot();
  else if (cmd === "bot") {                            // 汇总：每章一个独立浏览器（长会话里 Chrome/GPU 会挂起，短会话躲开它）
    const fs2 = await import("node:fs");
    const src = fs2.readFileSync("tools/gamekit/src/农场故事3D.html", "utf8");
    const nch = (src.match(/\{ t: "[^"]+", loc: "/g) || []).length;
    const rows = [], failed = [];
    for (let i = 0; i < nch; i++) {
      const r = spawnSync(process.execPath, [SELF, "bot", OUT, String(i)], { encoding: "utf8", maxBuffer: 1 << 26 });
      try { const j = JSON.parse(r.stdout); const row = (j.结果.机器人 || [])[0]; if (row) rows.push(row);
        const miss = j.结果.关键对象缺失 || [];
        if (r.status || miss.length) failed.push("第 " + (i + 1) + " 章：" + (j.中断 || "退出码 " + r.status) + (j.页面报错.length ? " 报错：" + j.页面报错[0] : "") + (miss.length ? " 缺失：" + miss.join("、") : "")); }
      catch (e) { failed.push("第 " + (i + 1) + " 章：没有输出。" + String(r.stderr || e).slice(0, 150)); }
    }
    out.结果.机器人 = rows; out.结果.全部通关 = rows.length === nch && rows.every((r) => r.评级);
    out.结果.全S = rows.length === nch && rows.every((r) => r.评级 === "S");
    out.结果.用时合计 = rows.reduce((a, r) => a + r.用时, 0); if (failed.length) out.结果.逐章失败 = failed;
  }
  if (cmd === "shots" || cmd === "all") await shots();
  if (cmd === "calls" || cmd === "all") await calls();
  if (cmd === "views" || cmd === "all") await views();
  if (cmd === "mouse" || cmd === "all") await mouse();
  if (cmd === "sandbox" || cmd === "all") await sandbox();
  if (cmd === "life" || cmd === "all") await life();
  if (cmd === "sky" || cmd === "all") await sky();
  if (c) out.结果.关键对象缺失 = await vitals();                          // 地面、溪水这类东西一旦没进场景，数字上看不出来，截图里才发现：每次都查（汇总模式没有浏览器，由各章子进程自己查）
} catch (e) { out.中断 = String(e && e.message || e).slice(0, 400); }
finally {
  if (c) {
    flush();
    try { pageErrors = await c.eval(`window.__gkErrors || []`); } catch { pageErrors = CHIDX != null ? [] : ["（页面已经关掉，读不到报错）"]; }   // 单章模式的浏览器由汇总层关闭，读不到不算报错
    c.close();
  }
}
out.页面报错 = [...errors, ...pageErrors];
console.log(JSON.stringify(out, null, 1));
process.exit(out.中断 || out.页面报错.length || (out.结果.关键对象缺失 || []).length || out.结果.活性 === "有问题" || (out.结果.沙盘 && out.结果.沙盘.有问题.length) ? 1 : 0);
