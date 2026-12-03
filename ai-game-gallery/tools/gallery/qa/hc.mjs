// 无界面 Chrome 的最小驱动：导航、执行脚本、模拟屏幕尺寸、真实鼠标点击、截图
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch(w = 1440, h = 900) {
  const port = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'gqa-'))}`, `--window-size=${w},${h}`,
    '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
  let wsUrl;
  for (let i = 0; i < 150 && !wsUrl; i++) {
    await sleep(100);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      wsUrl = list.find(t => t.type === 'page')?.webSocketDebuggerUrl;
    } catch {}
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome 没有启动'); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('连不上 Chrome 的调试端口')); });
  let seq = 0;
  const pending = new Map(), waiters = new Map(), events = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); clearTimeout(p.tm); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (waiters.has(m.method)) { waiters.get(m.method)(m.params); waiters.delete(m.method); }
    else events.push(m);
  };
  // 每次调用最多等两分钟：页面卡死或崩掉的时候报错退出，不一直干等
  const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq, tm = setTimeout(() => { pending.delete(id); rej(new Error("页面两分钟没有响应：" + method)); }, 120000); pending.set(id, { res, rej, tm }); ws.send(JSON.stringify({ id, method, params })); });
  const waitEvent = (method, ms = 30000) => new Promise((res, rej) => {
    const t = setTimeout(() => { waiters.delete(method); rej(new Error('等太久：' + method)); }, ms);
    waiters.set(method, p => { clearTimeout(t); res(p); });
  });
  await send('Page.enable'); await send('Runtime.enable');
  return {
    events, send,
    async size(width, height, mobile = false) { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }); },
    async nav(url, settle = 2500) { const loaded = waitEvent('Page.domContentEventFired'); await send('Page.navigate', { url }); await loaded; await sleep(settle); },
    async eval(js) {
      const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('页面脚本出错：' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async click(x, y) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
      await sleep(400);
    },
    async shot(path) { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(path, Buffer.from(r.data, 'base64')); },
    close() { try { ws.close(); } catch {} proc.kill(); },
  };
}
