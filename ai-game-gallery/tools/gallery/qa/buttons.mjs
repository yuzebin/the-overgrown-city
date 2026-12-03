// 检查首页上看得见的按钮能不能真的点到（有没有被别的层盖住）。
// 用法：先在项目根目录起预览服务（python3 -m http.server 8765），再运行
//   node tools/gallery/qa/buttons.mjs [网址]
// 电脑 1440 和手机 390 各查一遍；有一处点不到就以非零状态退出。
import { launch, sleep } from './hc.mjs';

const PAGE = process.argv[2] || 'http://127.0.0.1:8765/%E4%BD%9C%E5%93%81%E5%BA%93.html';
const TARGETS = [
  ['#hero-tiles [data-open]', '首屏大卡的“详情”'],
  ['#hero-tiles a.tile.small', '首屏小卡（点开详情）'],
  ['#games .card a.play', '卡片的封面（游玩）'],
  ['#games .card h3 [data-open]', '卡片的标题（看详情）'],
  ['#games .card .pp', '卡片的“提示词”'],
  ['#games .card .done', '卡片的“玩过”'],
];
let failed = 0;
const c = await launch(1440, 900);
try {
  for (const [w, h, mobile, name] of [[1440, 900, false, '电脑 1440'], [390, 844, true, '手机 390']]) {
    await c.size(w, h, mobile);
    await c.nav(PAGE + '?v=' + Date.now());
    console.log(name);
    for (const [sel, label] of TARGETS) {
      await c.eval(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: 'center' })`); await sleep(700);
      const r = await c.eval(`(() => { const b = document.querySelector(${JSON.stringify(sel)}), r = b.getBoundingClientRect();
        const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return { ok: top === b || b.contains(top), top: top ? top.tagName.toLowerCase() + '.' + String(top.className).split(' ')[0] : '屏幕外' }; })()`);
      console.log(`  ${r.ok ? '  ' : '✗'} ${label}${r.ok ? '' : '  点不到，最上层是 ' + r.top}`);
      if (!r.ok) failed++;
    }
  }
} catch (e) { console.log('测试中断：' + (e && e.message || e)); failed++; }
finally { c.close(); }
console.log(failed ? `有 ${failed} 处点不到` : '全部点得到');
process.exit(failed ? 1 : 0);
