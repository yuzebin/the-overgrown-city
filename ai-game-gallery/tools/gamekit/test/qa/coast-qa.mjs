// 海岸骑行 · 无头回归：开机即骑、按键生效、抓鱼加分、成就解锁、帧率采样、多时段多镜头截图
// 用法：node coast-qa.mjs <截图输出目录>   （需要先起 8765 预览服务）
import { launch, sleep } from "/Users/zebin/Zync/prj-ai/new-game/ai-game-gallery/tools/gallery/qa/hc.mjs";
const PAGE = "http://127.0.0.1:8765/" + encodeURIComponent("海岸骑行.html") + "?sync=1&qa=1&t=" + Date.now();
const OUT = process.argv[2] || "/tmp/coast/shots";
let c = null; const errs = []; const results = [];
const ok = (name, pass, detail) => { results.push({ name, pass, detail }); console.log((pass ? "✓ " : "✗ ") + name + (detail ? " —— " + detail : "")); };
const frames = async (n) => { for (let i = 0; i < n; i++) await c.eval(`__gk.step(1/60)`); };
const settle = async (sec) => { await c.eval(`__gk.advance(${sec})`); await frames(6); };
const shot = async (n) => { await c.shot(`${OUT}/${n}.png`); };
try {
  c = await launch(1280, 720); await c.size(1280, 720, false); await c.nav(PAGE, 1500);
  await c.eval(`__gk.stopLoop()`); await frames(50); await c.shot(`${OUT}/_warmup.png`);
  // 1. 页面报错 & 开机即骑
  await settle(2.5);
  const boot = await c.eval(`({ state: __gk.state, s: +__game.R.s.toFixed(1), speed: +__game.R.speed.toFixed(1), lane: __game.R.lane, errors: window.__gkErrors.length })`);
  ok("开机即骑", boot.state === "play" && boot.s > 5, JSON.stringify(boot));
  // 2. 换道
  await c.eval(`__game.press("a")`); await settle(.5);
  const laneA = await c.eval(`__game.R.lane`);
  await c.eval(`__game.press("d")`); await settle(.5);
  const laneD = await c.eval(`__game.R.lane`);
  ok("A/D 换道", laneA === 0 && laneD === 1, `左后 lane=${laneA} 右后 lane=${laneD}`);
  // 3. 加速
  await c.eval(`__game.hold("w", true)`); await settle(1.6); await c.eval(`__game.hold("w", false)`);
  const spd = await c.eval(`+__game.R.speed.toFixed(1)`);
  ok("W 加速", spd > 11, `speed=${spd}`);
  await settle(2.2);   // 滑回巡航
  // 4. 跳跃
  await c.eval(`__game.press("space")`); await c.eval(`__gk.advance(.14)`);
  const jump = await c.eval(`+__game.R.y.toFixed(2)`);
  ok("空格跳跃", jump > .4, `y=${jump}`);
  await settle(1);
  // 5. 翘头
  await c.eval(`__game.hold("t", true)`); await settle(.6);
  const wl = await c.eval(`+__game.R.wheelie.toFixed(2)`);
  ok("T 翘头", wl > .5, `wheelie=${wl}`);
  await c.eval(`__game.hold("t", false)`); await settle(.4);
  // 6. 抓鱼（地面 + 空中）
  const f0 = await c.eval(`({ fish: __game.R.fish, score: __game.R.score, life: __game.S.fishLife })`);
  await c.eval(`__game.fishAt(6, __game.R.lane)`); await settle(.9);
  const f1 = await c.eval(`({ fish: __game.R.fish, score: __game.R.score, life: __game.S.fishLife, ach: Object.keys(__game.S.ach) })`);
  ok("抓鱼加分", f1.fish > f0.fish && f1.score > f0.score, `fish ${f0.fish}→${f1.fish} score ${f0.score}→${f1.score}`);
  ok("成就·初次出海", f1.ach.includes("first"), `ach=${f1.ach.join(",")}`);
  // 空中抓鱼（鱼放在跳跃弧线的落点上）
  await c.eval(`__game.fishAt(2.8, __game.R.lane, 1, 1.4)`); await c.eval(`__game.press("space")`); await c.eval(`__gk.advance(.3)`);
  const airAch = await c.eval(`Object.keys(__game.S.ach)`);
  ok("成就·飞行渔夫", airAch.includes("air"), `ach=${airAch.join(",")}`);
  await settle(1);
  // 7. 成就清单
  const achList = await c.eval(`__game.achList()`);
  ok("成就 ≥5 个", achList.length >= 5, `${achList.length} 个：` + achList.map((a) => a[0]).join("、"));
  // 8. 障碍碰撞
  await c.eval(`__game.G.obs.cone.list.push({ s: __game.R.s + 8, lat: (__game.R.lane - 1) * 2.5, lat0: 0, ph: 0, kind: "cone" })`);
  const sp0 = await c.eval(`__game.R.speed`); await settle(1.2);
  const sp1 = await c.eval(`+__game.R.speed.toFixed(1)`);
  ok("撞障碍减速", sp1 < sp0 * .8, `${sp0.toFixed(1)}→${sp1}`);
  await settle(2);
  // 9. 昼夜
  await c.eval(`__game.setDay(0.32)`); await frames(30); await shot("01-夜晚");
  const night = await c.eval(`__game.DAY.night`);
  ok("夜晚星空", night > .9, `night=${night.toFixed(2)}`);
  await c.eval(`__game.setDay(0)`); await frames(30); await shot("00-黄昏");
  // 10. 五种镜头（回到黄昏拍，夜景已在上面单独拍过）
  await c.eval(`__game.setDay(0.06)`);
  for (let i = 0; i < 5; i++) { await c.eval(`__game.cam(${i})`); await frames(46); await shot(`10-镜头${i}-${["追尾", "贴地", "侧跟", "高远", "电影"][i]}`); }
  // 11. 动作特写：翘头、跳跃（贴地 3/4 回拍能看清单和围巾；先清掉路上的鱼别挡镜头）
  await c.eval(`__game.cam(1)`); await frames(30);
  await c.eval(`__game.G.fishPool.forEach(f => f.on = false)`);
  await c.eval(`__game.hold("t", true)`); await c.eval(`__gk.advance(.8)`); await frames(14); await shot("20-翘头");
  await c.eval(`__game.hold("t", false)`); await settle(.6);
  await c.eval(`__game.G.fishPool.forEach(f => f.on = false)`);
  await c.eval(`__game.press("space")`); await c.eval(`__gk.advance(.16)`); await frames(8); await shot("21-跳跃");
  await c.eval(`__game.setDay(0.75)`); await settle(1.2); await shot("22-白天骑行");
  // 12. 帧率采样（CPU 侧步进耗时）
  const fps = await c.eval(`(() => { const t0 = performance.now(); for (let i = 0; i < 180; i++) __gk.step(1/60); return Math.round(180 / ((performance.now() - t0) / 1000)); })()`);
  ok("步进帧率 ≥40", fps >= 40, `${fps} fps（无头软件渲染口径，仅看 CPU 侧）`);
  // 13. 触屏按钮预览
  await c.size(390, 844, true); await c.eval(`__gk.advance(.2)`);
  await c.eval(`GK.input.isTouch || GK.input.touch([{key:"space",label:"跳"},{key:"t",label:"翘头"},{key:"d",label:"▶"},{key:"a",label:"◀"},{key:"w",label:"▲"},{key:"s",label:"▼"}], { force: true })`);
  await frames(20); await shot("30-竖屏触屏");
  await c.size(1280, 720, false);
  // 14. 页面异常
  const exc = c.events.filter((e) => e.method === "Runtime.exceptionThrown").length;
  const gkErr = await c.eval(`window.__gkErrors.length`);
  ok("无页面报错", exc === 0 && gkErr === 0, `CDP异常=${exc} __gkErrors=${gkErr}` + (gkErr ? "：" + JSON.stringify(await c.eval(`window.__gkErrors.slice(0,3)`)) : ""));
  errs.push(...(await c.eval(`window.__gkErrors || []`)));
} catch (e) {
  errs.push(String(e && e.message || e).slice(0, 400)); ok("脚本自身", false, String(e && e.message || e).slice(0, 200));
} finally { if (c) c.close(); }
const fail = results.filter((r) => !r.pass).length;
console.log(JSON.stringify({ 通过: results.length - fail, 失败: fail, 页面报错: errs }, null, 1));
process.exit(fail || errs.length ? 1 : 0);
