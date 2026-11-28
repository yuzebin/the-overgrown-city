/* ===================================================================
 * GK · 游戏公共外壳（单文件内联，无外部依赖）
 * 报错守护 / 存档 / 设置 / 合成音频与音乐 / 界面 / 输入与触屏 / 主循环 / 画质
 * =================================================================== */
window.GK = (function () {
  "use strict";
  const GK = { version: "1.0" };

  /* ---------------- 基础工具 ---------------- */
  GK.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  GK.lerp = (a, b, t) => a + (b - a) * t;
  GK.rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  GK.randi = (a, b) => Math.floor(GK.rand(a, b + 1));
  GK.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  GK.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  GK.ease = {
    linear: (t) => t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inQuad: (t) => t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outBack: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1),
    inOutQuad: (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  };
  GK.fmtTime = (s, dec) => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + (dec ? r.toFixed(dec) : String(Math.floor(r))); };
  GK.fmtNum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  /** 把数值圆整成位数好记的数（价格曲线用）：37 -> 40, 1280 -> 1500 */
  GK.nice = (n) => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, n)))); const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (const s of steps) if (s * p >= n) return s * p; return 10 * p; };

  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "style") e.style.cssText = v;
      else if (k === "dataset") Object.assign(e.dataset, v);
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids) { if (c === undefined || c === null || c === false) continue; e.appendChild(c instanceof Node ? c : document.createTextNode(String(c))); }
    return e;
  }
  GK.h = h;

  /* ---------------- 图标（内联 SVG，不依赖 emoji 字体） ---------------- */
  const ICONS = {
    coin: '<circle cx="12" cy="12" r="9.2" fill="currentColor"/><circle cx="12" cy="12" r="5.3" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2"/>',
    star: '<path d="M12 2.6l2.8 5.9 6.5.8-4.8 4.5 1.2 6.4L12 17.1 6.3 20.2l1.2-6.4L2.7 9.3l6.5-.8z" fill="currentColor"/>',
    heart: '<path d="M12 20.5S3.5 15 3.5 9.3A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.9C20.5 15 12 20.5 12 20.5z" fill="currentColor"/>',
    drop: '<path d="M12 3.2s6.2 7 6.2 11.2a6.2 6.2 0 0 1-12.4 0C5.8 10.2 12 3.2 12 3.2z" fill="currentColor"/>',
    bolt: '<path d="M13.4 2.6 5.2 13.6h5.6l-1.2 7.8 8.2-11h-5.6z" fill="currentColor" stroke="none"/>',
    play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
    sparkle: '<path d="M12 3.4l1.8 5.2 5.2 1.8-5.2 1.8L12 17.4l-1.8-5.2L5 10.4l5.2-1.8z" fill="currentColor" stroke="none"/>',
    bug: '<ellipse cx="12" cy="14" rx="5.2" ry="6.4"/><path d="M9.2 8.6a2.9 2.9 0 0 1 5.6 0M12 7.6V3.6M9.6 4.8l1.6 2M14.4 4.8l-1.6 2M6.8 11.4 3.6 9.8M6.8 15H3.4M7.5 18.4l-2.6 2.2M17.2 11.4l3.2-1.6M17.2 15h3.4M16.5 18.4l2.6 2.2"/>',
    pin: '<path d="M12 21s6.5-6.2 6.5-11.3a6.5 6.5 0 0 0-13 0C5.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.6" r="2.3"/>',
    flag: '<path d="M5.5 21V3.6M5.5 4.4h11.8l-2.2 3.9 2.2 3.9H5.5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M21.4 10.35V13.65L18.85 13.45 17.87 15.81 19.78 17.45 17.45 19.78 15.81 17.87 13.45 18.85 13.65 21.36H10.35L10.55 18.85 8.19 17.87 6.55 19.78 4.22 17.45 6.13 15.81 5.15 13.45 2.64 13.65V10.35L5.15 10.55 6.13 8.19 4.22 6.55 6.55 4.22 8.19 6.13 10.55 5.15 10.35 2.64H13.65L13.45 5.15 15.81 6.13 17.45 4.22 19.78 6.55 17.87 8.19 18.85 10.55Z"/>',
    pause: '<rect x="6.5" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    timer: '<circle cx="12" cy="13.4" r="7.4"/><path d="M12 9.4v4.2l3 1.8M9.6 2.8h4.8M12 2.8v3.2"/>',
    trophy: '<path d="M7.2 4.2h9.6v5.2a4.8 4.8 0 0 1-9.6 0zM7.2 5.6H4.2a3 3 0 0 0 3.2 3.4M16.8 5.6h3a3 3 0 0 1-3.2 3.4M12 14.2v3.4M8.6 20.4h6.8M9.8 17.6h4.4v2.8H9.8z"/>',
    lock: '<rect x="5.2" y="10.6" width="13.6" height="9.6" rx="2.2"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/>',
    sound: '<path d="M4 9.4h3.4L12 5.4v13.2l-4.6-4H4zM15.4 9a4.4 4.4 0 0 1 0 6M18 6.4a8 8 0 0 1 0 11.2"/>',
    music: '<path d="M9.4 17.4V6.2l9-2v11.2"/><circle cx="6.8" cy="17.4" r="2.6"/><circle cx="15.8" cy="15.4" r="2.6"/>',
    basket: '<path d="M4.2 9.6h15.6l-1.8 9.2a1.8 1.8 0 0 1-1.8 1.4H7.8a1.8 1.8 0 0 1-1.8-1.4zM3.4 9.6 8 4.2M20.6 9.6 16 4.2M9.4 13v4M12 13v4M14.6 13v4"/>',
    book: '<path d="M4.4 5.2a2 2 0 0 1 2-2h12.2v15.6H6.6a2.2 2.2 0 0 0 0 4.4h12.2M4.4 5.2v15.4M8.4 7.6h6.6"/>',
    home: '<path d="M4 11.2 12 4.2l8 7M6.2 9.8v9.6h11.6V9.8M10 19.4v-5.2h4v5.2"/>',
    refresh: '<path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.2M19.6 4.4v4.4h-4.4"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
    next: '<path d="M5 12h13M12.6 6.6 18 12l-5.4 5.4"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4M12 7.6v.4"/>',
    leaf: '<path d="M5 19c0-8 5.6-13.4 14-14-.4 8.6-5.6 14-14 14zM5 19c3-5 6.6-8.6 10.6-11"/>',
    target: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/>',
    gauge: '<path d="M4.6 16.4a8.4 8.4 0 1 1 14.8 0M12 13.6l3.8-4.6"/><circle cx="12" cy="14" r="1.4" fill="currentColor"/>',
    hammer: '<path d="M13.6 6.2 9.4 10.4M14.8 3.6l5.6 5.6-2.6 2.6-5.6-5.6zM10.4 9.4l-7 7 3.2 3.2 7-7"/>',
    sun: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/>',
  };
  /** GK.icon('coin') -> 内联 SVG 字符串。filled 类图标靠 currentColor 填色。 */
  GK.icon = (name, cls) => '<svg class="gk-ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.info) + "</svg>";
  GK.icons = Object.keys(ICONS);

  /* ---------------- 挂载根节点 ---------------- */
  GK.id = "game"; GK.title = "";
  let uiRoot = null;
  GK.init = function (opts) {
    opts = opts || {};
    GK.id = opts.id || GK.id; GK.title = opts.title || GK.title;
    if (!document.getElementById("gk-stage")) { const s = h("div", { id: "gk-stage" }); document.body.insertBefore(s, document.body.firstChild); }
    uiRoot = document.getElementById("gk-ui");
    if (!uiRoot) { uiRoot = h("div", { id: "gk-ui" }); document.body.appendChild(uiRoot); }
    UI.stageEl = document.getElementById("gk-stage");
    if (/[?&]qa=1/.test(location.search)) document.body.classList.add("gk-noanim");
    uiRoot.appendChild(h("div", { class: "gk-vignette" }));
    GK.ui.flashEl = h("div", { class: "gk-flash" }); uiRoot.appendChild(GK.ui.flashEl);
    loadSettings(); applySettings();
    return GK;
  };
  const root = () => uiRoot || document.getElementById("gk-ui");

  /* ---------------- 存档 ---------------- */
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 隐私模式等情况下静默失败 */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  };
  GK.loadSave = (def) => { const raw = ls.get("gk:" + GK.id + ":save"); if (!raw) return def ? JSON.parse(JSON.stringify(def)) : {}; try { const d = JSON.parse(raw); return (d && typeof d === "object") ? Object.assign(JSON.parse(JSON.stringify(def || {})), d) : JSON.parse(JSON.stringify(def || {})); } catch (e) { return JSON.parse(JSON.stringify(def || {})); } };
  GK.save = (data) => { const cur = GK.loadSave({}); Object.assign(cur, data); ls.set("gk:" + GK.id + ":save", JSON.stringify(cur)); return cur; };
  GK.wipeSave = () => ls.del("gk:" + GK.id + ":save");

  /* ---------------- 设置 ---------------- */
  const SKEY = () => "gk:" + GK.id + ":settings";
  GK.settings = { sound: true, music: true, quality: "auto", shake: true };
  GK.settingRows = [
    { key: "sound", label: "音效", hint: "操作、命中、拾取等反馈音" },
    { key: "music", label: "音乐", hint: "随场景切换的背景音乐" },
    { key: "shake", label: "屏幕震动", hint: "关闭后保留其它反馈，减轻眩晕" },
  ];
  function loadSettings() { const raw = ls.get(SKEY()); if (raw) { try { Object.assign(GK.settings, JSON.parse(raw) || {}); } catch (e) { } } }
  function applySettings() {
    const s = GK.settings;
    if (GK.audio.ready()) { GK.audio.setBus("sfx", s.sound); GK.audio.setBus("music", s.music); }
    resolveQuality();
  }
  GK.setSetting = function (key, val) {
    GK.settings[key] = val; ls.set(SKEY(), JSON.stringify(GK.settings)); applySettings();
    (settingWatchers[key] || []).forEach((fn) => fn(val));
  };
  const settingWatchers = {};
  GK.watch = (key, fn) => { (settingWatchers[key] = settingWatchers[key] || []).push(fn); };

  /* ---------------- 音频：全部合成，无音频文件 ---------------- */
  const A = GK.audio = { stats: { notes: 0, noise: 0 } };
  let ctx = null, busSfx = null, busMus = null, noiseBuf = null;
  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);
  A.m2f = m2f;
  A.ready = () => !!ctx;
  A.context = () => ctx;
  /** 必须由用户手势触发（浏览器自动播放策略）。之后才开始出声。 */
  A.unlock = function () {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      busSfx = ctx.createGain(); busMus = ctx.createGain();
      busSfx.gain.value = GK.settings.sound ? 1 : 0; busMus.gain.value = GK.settings.music ? .9 : 0;
      busSfx.connect(ctx.destination); busMus.connect(ctx.destination);
      music.reschedule();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => { });
    return ctx;
  };
  A.setBus = (name, on) => { if (!ctx) return; (name === "music" ? busMus : busSfx).gain.setTargetAtTime(on ? (name === "music" ? .9 : 1) : 0, ctx.currentTime, .04); };
  const now = () => (ctx ? ctx.currentTime : 0);
  /** 单音：{f, f2 滑向频率, d 时长, type 波形, v 音量, a 起音, delay 延迟, bus, pan} */
  A.note = function (o) {
    if (!ctx) return 0;
    const t = now() + (o.delay || 0), d = o.d || .2, v = o.v == null ? .2 : o.v;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + d);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(v, t + (o.a == null ? .008 : o.a));
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    osc.connect(g);
    let out = g;
    if (o.pan != null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = GK.clamp(o.pan, -1, 1); g.connect(p); out = p; }
    out.connect(o.bus === "music" ? busMus : busSfx);
    osc.start(t); osc.stop(t + d + .06);
    A.stats.notes++;
    return t;
  };
  /** 噪声：{f 起始频率, f2 终止频率, ftype 滤波类型, q, d, v, a, delay, bus} */
  A.noise = function (o) {
    if (!ctx) return 0;
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const dd = noiseBuf.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; }
    const t = now() + (o.delay || 0), d = o.d || .2, v = o.v == null ? .2 : o.v;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = o.ftype || "bandpass"; f.frequency.setValueAtTime(o.f || 1200, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f2), t + d); f.Q.value = o.q == null ? .8 : o.q;
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(v, t + (o.a == null ? .005 : o.a)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    src.connect(f); f.connect(g); g.connect(o.bus === "music" ? busMus : busSfx);
    src.start(t); src.stop(t + d + .06);
    A.stats.noise++;
    return t;
  };
  /** 持续音（引擎、风声）：返回 {set(freq, vol), stop()} */
  A.drone = function (o) {
    o = o || {}; const st = { on: false, f: o.f || 110, v: 0 };
    st.set = (f, v) => { st.f = f; st.v = v; if (!st.osc || !ctx) return; const t = now(); st.osc.frequency.setTargetAtTime(f, t, .05); st.g.gain.setTargetAtTime(v, t, .08); };
    st.start = () => { if (!ctx || st.on) return; st.on = true; const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = o.type || "sawtooth"; osc.frequency.value = st.f; g.gain.value = .0001; let last = osc; if (o.lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; osc.connect(f); last = f; } last.connect(g); g.connect(busSfx); osc.start(); st.osc = osc; st.g = g; st.set(st.f, st.v); };
    st.stop = () => { if (!st.on) return; st.on = false; try { st.g.gain.setTargetAtTime(.0001, now(), .08); st.osc.stop(now() + .5); } catch (e) { } };
    return st;
  };
  const N = (f, d, type, v, delay, f2) => A.note({ f, d, type, v, delay, f2 });
  const Z = (f, d, v, delay, f2, ftype, q) => A.noise({ f, d, v, delay, f2, ftype, q });
  /** 音效预设。pitch 整体变调（连击时逐级升高）。 */
  const SFX = {
    ui: (p) => N(520 * p, .07, "triangle", .1),
    tap: (p) => N((300 + GK.rand(60)) * p, .08, "sine", .12),
    pickup: (p) => { N(660 * p, .1, "triangle", .14); N(990 * p, .16, "triangle", .14, .07); },
    coin: (p) => { N(1320 * p, .06, "square", .05); N(1760 * p, .2, "square", .05, .06); },
    place: (p) => { N(220 * p, .09, "triangle", .14); Z(700, .09, .1, 0, 260, "lowpass"); },
    merge: (p) => { const b = 392 * p; N(b, .16, "triangle", .16); N(b * 1.25, .16, "triangle", .14, .045); N(b * 1.5, .24, "triangle", .14, .09); N(b * 3, .3, "sine", .05, .06); Z(4200, .12, .05, 0, 6000, "highpass"); },
    levelup: (p) => [523, 659, 784, 1047].forEach((f, i) => N(f * p, .26, "triangle", .14, i * .07)),
    bad: (p) => N(180 * p, .24, "sawtooth", .09, 0, 105),
    bomb: () => { Z(900, .55, .5, 0, 110, "lowpass"); N(72, .55, "sine", .42, 0, 34); Z(3000, .1, .2, 0, 900, "bandpass"); },
    slice: (p) => { Z(2600 * p, .13, .22, 0, 800, "bandpass", 1.2); N((900 + GK.rand(500)) * p, .05, "triangle", .07); },
    splash: (p) => Z(1500 * p, .26, .2, 0, 380, "lowpass"),
    water: (p) => { Z(1800 * p, .32, .13, 0, 650, "bandpass", .7); N(500 * p, .13, "sine", .05, 0, 900); },
    squish: (p) => { Z(520 * p, .13, .24, 0, 180, "lowpass"); N(170 * p, .13, "sine", .2, 0, 78); },
    hit: (p) => { Z(1800 * p, .08, .22); N(180 * p, .07, "square", .12); },
    jump: (p) => N(300 * p, .17, "sine", .12, 0, 720),
    whoosh: (p) => Z(400 * p, .36, .17, 0, 2500, "bandpass", 1),
    skid: (p) => Z(2400 * p, .2, .07, 0, 1700, "bandpass", 2),
    tick: (p) => N(1000 * p, .035, "square", .05),
    step: (p) => N((180 + GK.rand(50)) * p, .045, "triangle", .04),
    win: (p) => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { N(f * p, .34, "triangle", .15, i * .11); N(f * .5 * p, .34, "sine", .08, i * .11); }),
    lose: (p) => [392, 330, 262, 196].forEach((f, i) => N(f * p, .42, "sawtooth", .055, i * .2, f * .92 * p)),
    chime: (p) => { N(1319 * p, .5, "sine", .09); N(1976 * p, .7, "sine", .05, .05); },
  };
  /** GK.sfx('merge', {pitch:1.2, vol:1}) */
  GK.sfx = function (name, opt) {
    if (!ctx || !GK.settings.sound) return;
    const fn = SFX[name]; if (!fn) return;
    const p = (opt && opt.pitch) || 1;
    fn(p);
  };
  A.has = (name) => !!SFX[name];
  A.names = Object.keys(SFX);

  /* --- 背景音乐：前瞻调度的步进音序器 --- */
  const MOODS = {
    title: { bpm: 70, root: 48, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-5, -1, 2, 7], [-7, -3, 0, 5]], arp: "up", arpEvery: 2, drums: 0, pad: .05, arpV: .035, bassV: .07 },
    calm: { bpm: 64, root: 50, chords: [[0, 4, 7], [-2, 2, 5], [-5, -1, 2], [-7, -3, 0]], arp: "updown", arpEvery: 2, drums: 0, pad: .055, arpV: .03, bassV: .06 },
    play: { bpm: 104, root: 48, chords: [[0, 4, 7], [-3, 0, 4], [-5, -1, 2], [-7, -3, 0]], arp: "updown", arpEvery: 1, drums: 1, pad: .04, arpV: .04, bassV: .1 },
    tense: { bpm: 138, root: 45, chords: [[0, 3, 7], [0, 3, 7], [-2, 1, 5], [-4, 0, 3]], arp: "up", arpEvery: 1, drums: 2, pad: .035, arpV: .04, bassV: .11 },
    night: { bpm: 78, root: 46, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9], [-5, -1, 2, 5]], arp: "updown", arpEvery: 2, drums: 0, pad: .05, arpV: .035, bassV: .07 },
  };
  const music = GK.music = { mood: null, bar: 0, timer: null, nextT: 0, step: 0 };
  const LOOKAHEAD = .4, STEP_PER_BEAT = 2; // 八分音符
  function scheduleStep(m, time, step) {
    const beatDur = 60 / m.bpm, stepDur = beatDur / STEP_PER_BEAT, stepsPerBar = 4 * STEP_PER_BEAT;
    const inBar = step % stepsPerBar, bar = Math.floor(step / stepsPerBar);
    const chord = m.chords[bar % m.chords.length];
    const voices = (semis, type, v, d, oct) => semis.forEach((s, i) => {
      A.note({ f: m2f(m.root + s + 12 * (oct || 0)), d, type, v, delay: time - now() + i * .012, bus: "music", a: d > 1 ? .35 : .012 });
    });
    if (inBar === 0) { // 铺底和弦：正弦 + 三角波叠出厚度
      voices(chord, "sine", m.pad, beatDur * 4.1);
      voices(chord.map((s) => s + 12), "triangle", m.pad * .45, beatDur * 4.1);
    }
    if (m.bassV && (inBar === 0 || inBar === 4 || inBar === 6)) A.note({ f: m2f(m.root - 12 + chord[0]), d: beatDur * .9, type: "sine", v: m.bassV, delay: time - now(), bus: "music", a: .01 });
    if (m.arpV && inBar % m.arpEvery === 0) {
      const tones = [0, 1, 2, 3].map((i) => chord[i % chord.length] + 12 * Math.floor(i / chord.length));
      let k; if (m.arp === "up") k = (inBar / m.arpEvery | 0) % tones.length;
      else { const L = tones.length * 2 - 2; const q = (inBar / m.arpEvery | 0) % L; k = q < tones.length ? q : L - q; }
      A.note({ f: m2f(m.root + tones[k] + 12), d: stepDur * 1.7, type: "triangle", v: m.arpV, delay: time - now(), bus: "music", pan: ((k / tones.length) - .5) * .5 });
    }
    if (m.drums) {
      if (inBar === 0 || inBar === 4 || (m.drums === 2 && inBar === 6)) A.note({ f: 120, f2: 46, d: .16, type: "sine", v: .3, delay: time - now(), bus: "music" });
      if (m.drums === 2 && (inBar === 2 || inBar === 6)) A.noise({ f: 1900, d: .11, v: .09, delay: time - now(), bus: "music", ftype: "bandpass", q: .9 });
      if (inBar % 2 === 0 || m.drums === 2) A.noise({ f: 7000, d: .035, v: inBar % 4 === 2 ? .035 : .02, delay: time - now(), bus: "music", ftype: "highpass" });
    }
  }
  function tick() {
    if (!ctx || !music.mood) return;
    const m = MOODS[music.mood]; const stepDur = 60 / m.bpm / STEP_PER_BEAT;
    if (music.nextT < now() - .5) music.nextT = now() + .06; // 标签页休眠后追上进度
    while (music.nextT < now() + LOOKAHEAD) { scheduleStep(m, music.nextT, music.step); music.nextT += stepDur; music.step++; }
  }
  music.reschedule = () => { if (!ctx || !music.mood) return; if (music.nextT < now()) { music.nextT = now() + .1; } if (!music.timer) music.timer = setInterval(tick, 110); tick(); };
  /** GK.music.play('play') —— 同一情绪不重头；换情绪从下一步切换 */
  music.play = function (mood) { if (!MOODS[mood]) return; if (music.mood === mood) { music.reschedule(); return; } music.mood = mood; music.step = 0; music.nextT = 0; music.reschedule(); };
  music.stop = function () { music.mood = null; if (music.timer) { clearInterval(music.timer); music.timer = null; } };
  music.moods = Object.keys(MOODS);

  /* ---------------- 画质分档 ---------------- */
  const perf = GK.perf = { fps: 60, frames: 0, _acc: 0, _n: 0, _lowT: 0, _checkT: 0 };
  GK.quality = "high";
  const qWatchers = [];
  GK.onQuality = (fn) => { qWatchers.push(fn); fn(GK.quality); };
  function setQuality(q) { if (q === GK.quality) return; GK.quality = q; qWatchers.forEach((fn) => fn(q)); }
  function resolveQuality() {
    const s = GK.settings.quality;
    if (s === "high" || s === "low") { setQuality(s); return; }
    perf._lowT = 0; perf._checkT = 0;
  }
  perf.tick = function (raw) {
    if (!(raw > 0) || raw > .5) return;
    perf.fps = GK.lerp(perf.fps, 1 / raw, .06); perf.frames++;
    if (GK.settings.quality !== "auto") return;
    perf._checkT += raw;
    if (perf._checkT < 3) return; perf._checkT = 0;
    if (perf.fps < 30 && GK.quality === "high") setQuality("low");
    else if (perf.fps > 56 && GK.quality === "low") { perf._lowT += 3; if (perf._lowT >= 12) { perf._lowT = 0; setQuality("high"); } }
    else perf._lowT = 0;
  };
  /** 粒子数量按画质缩放 */
  GK.pscale = () => (GK.quality === "low" ? .4 : 1);

  /* ---------------- 主循环 ---------------- */
  GK.time = 0; GK.paused = false; GK.timeScale = 1; GK.running = false;
  let _raf = 0, _last = 0, _update = null, _render = null, _hsT = 0, _hsScale = 1;
  const tweens = [];
  GK.onHide = null;
  /** 顿帧：短时间把游戏时间放慢，用来表现冲击 */
  GK.hitStop = (dur, scale) => { if (!GK.settings.shake) return; _hsT = dur == null ? .08 : dur; _hsScale = scale == null ? .05 : scale; };
  /** 缓动：GK.tween({dur, delay, ease, update(v), done()}) -> {cancel()}。用游戏时间推进，可被逐帧测试驱动。 */
  GK.tween = function (o) {
    const tw = { t: -(o.delay || 0), dur: o.dur || .3, ease: GK.ease[o.ease || "outQuad"] || GK.ease.outQuad, update: o.update, done: o.done, dead: false };
    tw.cancel = () => { tw.dead = true; };
    if (tw.t >= 0) tw.update && tw.update(tw.ease(0));
    tweens.push(tw); return tw;
  };
  GK.tweenTo = (o) => GK.tween(Object.assign({}, o, { update: (v) => o.update(GK.lerp(o.from, o.to, v)) }));
  function stepTweens(dt) { for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; if (tw.dead) { tweens.splice(i, 1); continue; } tw.t += dt; if (tw.t < 0) continue; const k = Math.min(1, tw.t / tw.dur); tw.update && tw.update(tw.ease(k)); if (k >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } } }
  GK.tweenCount = () => tweens.length;
  function simulate(dt) {
    let ts = GK.timeScale;
    if (_hsT > 0) { _hsT -= dt; ts *= _hsScale; }
    const g = dt * ts; GK.time += g;
    stepTweens(g);
    _update && _update(g, dt);
  }
  /** 推进一帧（测试时也可手动调用） */
  GK.step = function (dt) {
    if (GK.paused) { _render && _render(); return; }
    simulate(dt); _render && _render();
  };
  /** 快进若干秒游戏时间（不渲染中间帧），供测试与跳过动画 */
  GK.advance = function (sec, dt) { dt = dt || 1 / 60; const n = Math.max(1, Math.round(sec / dt)); for (let i = 0; i < n; i++) simulate(dt); _render && _render(); };
  function frame(nowT) {
    _raf = requestAnimationFrame(frame);
    const raw = (nowT - _last) / 1000; _last = nowT;
    perf.tick(raw);
    GK.step(Math.min(raw, .05));
  }
  /** GK.loop(update, render) 启动；GK.stopLoop() 停止 */
  GK.loop = function (update, render) { _update = update; _render = render; GK.start(); };
  GK.start = function () { if (_raf) return; _last = performance.now(); GK.running = true; _raf = requestAnimationFrame(frame); };
  GK.stopLoop = function () { if (_raf) cancelAnimationFrame(_raf); _raf = 0; GK.running = false; };
  GK.pause = function (on) { GK.paused = !!on; GK.emit(GK.paused ? "pause" : "resume"); };
  const evs = {};
  GK.on = (name, fn) => { (evs[name] = evs[name] || []).push(fn); };
  GK.emit = (name, data) => (evs[name] || []).slice().forEach((fn) => fn(data));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { GK.emit("hide"); GK.onHide && GK.onHide(); }
    else { _last = performance.now(); GK.emit("show"); }
  });

  /* ---------------- 分阶段启动（带真实进度） ---------------- */
  /** GK.boot([{p:.2, label:'天空', run(){...}}, ...], done) —— 每阶段之间让出一次渲染，进度条反映真实构建进度 */
  GK.boot = function (tasks, done) {
    const sync = /[?&]sync=1/.test(location.search) || GK.bootSync;
    let i = 0;
    const runNext = () => {
      if (i >= tasks.length) { done && done(); return; }
      const t = tasks[i++]; try { t.run && t.run(); } catch (e) { setTimeout(() => { throw e; }); return; }
      if (GK.ui.loaderObj) GK.ui.loaderObj.set(t.p, t.label);
      if (sync) runNext(); else setTimeout(runNext, 16);
    };
    runNext();
  };

  /* ---------------- 界面 ---------------- */
  const UI = GK.ui = {};
  UI.root = root;
  UI.toastEl = null; let toastTimer = 0;
  /** 提示条。kind: '' | 'ok' | 'bad' */
  UI.toast = function (text, kind, ms) {
    if (!UI.toastEl) { UI.toastEl = h("div", { class: "gk-toast" }); root().appendChild(UI.toastEl); }
    // 提示条是同一个元素反复用的：上一条若被调用方挪过位置（比如贴在任务卡上方），这里先归位，否则 top 和 bottom 同时生效会被拉成一整条
    UI.toastEl.style.bottom = ""; UI.toastEl.className = "gk-toast is-on" + (kind ? " " + kind : ""); UI.toastEl.textContent = text;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => UI.toastEl.classList.remove("is-on"), ms || 1600);
  };
  UI.loaderObj = null;
  /** 加载页：{set(0..1, 文字), hide()} */
  UI.loader = function (title) {
    const fill = h("div", { class: "fill" }), s = h("div", { class: "s" }, "准备中");
    const el = h("div", { class: "gk-loader" }, h("div", { class: "t" }, title || GK.title || "加载中"), h("div", { class: "bar" }, fill), s);
    root().appendChild(el);
    const o = { el, set(p, label) { fill.style.width = Math.round(GK.clamp(p, 0, 1) * 100) + "%"; if (label) s.textContent = label; }, hide() { el.classList.add("is-off"); setTimeout(() => el.remove(), 700); UI.loaderObj = null; } };
    UI.loaderObj = o; return o;
  };
  UI.screen = function (cls) { const el = h("div", { class: "gk-screen" + (cls ? " " + cls : "") }); root().appendChild(el); return el; };
  UI.show = (el) => { el.classList.add("is-on"); return el; };
  UI.hide = (el) => { el.classList.remove("is-on"); return el; };
  UI.isOn = (el) => el.classList.contains("is-on");
  UI.button = (label, opt) => { opt = opt || {}; const b = h("button", { class: "gk-btn" + (opt.kind ? " " + opt.kind : "") + (opt.small ? " sm" : "") + (opt.breath ? " breath" : ""), type: "button", onclick: opt.onClick }, opt.icon ? h("span", { class: "gk-ico-btn", html: GK.icon(opt.icon) }) : null, label); return b; };
  UI.iconbtn = (icon, title, onClick) => h("button", { class: "gk-iconbtn", type: "button", title: title || "", "aria-label": title || "", html: GK.icon(icon), onclick: onClick });
  UI.chip = function (icon, label, color) {
    const v = h("b", { style: "font-weight:800" }, "0");
    const el = h("span", { class: "gk-chip" + (label ? " has-lbl" : ""), style: color ? "color:" + color : null },
      icon ? h("span", { html: GK.icon(icon) }) : null, label ? h("span", { class: "lbl" }, label) : null, v);
    return { el, set(text) { v.textContent = text; }, bump() { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }, val: v };
  };
  UI.corner = function (...btns) { return h("div", { class: "gk-row", style: "position:absolute;top:12px;right:12px;gap:8px" }, ...btns); };
  /** 标题页 */
  UI.title = function (o) {
    const el = UI.screen();
    el.appendChild(UI.corner(...(o.corner || []), UI.iconbtn("gear", "设置", () => { GK.sfx("ui"); UI.settings.open(); })));
    if (o.eyebrow) el.appendChild(h("div", { class: "gk-eyebrow" }, o.eyebrow));
    el.appendChild(h("h1", { class: "gk-h1" }, o.title || GK.title));
    if (o.sub) el.appendChild(h("p", { class: "gk-sub" }, o.sub));
    if (o.slot) el.appendChild(o.slot);
    el.appendChild(UI.button(o.start || "开始游戏", { breath: true, icon: "play", onClick: () => { GK.sfx("ui"); o.onStart && o.onStart(); } }));
    if (o.stats && o.stats.length) el.appendChild(UI.stats(o.stats));
    if (o.fine) el.appendChild(h("div", { class: "gk-fine" }, ...[].concat(o.fine)));
    return el;
  };
  /** 暂停页 */
  UI.pause = function (o) {
    const el = UI.screen("dim");
    el.appendChild(h("div", { class: "gk-h2" }, "已暂停"));
    el.appendChild(UI.corner(UI.iconbtn("gear", "设置", () => { GK.sfx("ui"); UI.settings.open(); })));
    el.appendChild(h("div", { class: "gk-row" },
      UI.button("继续游戏", { icon: "play", onClick: () => { GK.sfx("ui"); o.onResume && o.onResume(); } }),
      UI.button("重新开始", { kind: "ghost", icon: "refresh", onClick: () => { GK.sfx("ui"); o.onRestart && o.onRestart(); } }),
      UI.button("回到标题", { kind: "ghost", icon: "home", onClick: () => { GK.sfx("ui"); o.onHome && o.onHome(); } })));
    if (o.fine) el.appendChild(h("div", { class: "gk-fine" }, ...[].concat(o.fine)));
    return el;
  };
  /** 结算页 */
  UI.result = function (o) {
    const el = UI.screen(o.tone === "win" ? "" : "dim");
    el.appendChild(h("div", { class: "gk-eyebrow" }, o.eyebrow || (o.tone === "win" ? "任务完成" : o.tone === "lose" ? "本局结束" : "结算")));
    el.appendChild(h("div", { class: "gk-h2" }, o.title || ""));
    if (o.rating) el.appendChild(h("div", { class: "gk-rating" }, o.rating));
    if (o.stars != null) { const n = Math.round(o.stars); el.appendChild(h("div", { class: "gk-stars" }, "★".repeat(n), h("i", null, "★".repeat(Math.max(0, 3 - n))))); }
    if (o.stats && o.stats.length) el.appendChild(UI.stats(o.stats));
    if (o.note) el.appendChild(h("p", { class: "gk-sub", style: "font-size:13px" }, o.note));
    el.appendChild(h("div", { class: "gk-row" },
      o.onNext ? UI.button(o.nextLabel || "下一关", { icon: "next", breath: true, onClick: () => { GK.sfx("ui"); o.onNext(); } }) : null,
      UI.button(o.onNext ? "再来一次" : "再来一局", { kind: o.onNext ? "ghost" : undefined, breath: !o.onNext, icon: "refresh", onClick: () => { GK.sfx("ui"); o.onRetry && o.onRetry(); } }),
      UI.button("回到标题", { kind: "ghost", icon: "home", onClick: () => { GK.sfx("ui"); o.onHome && o.onHome(); } })));
    return el;
  };
  const seg = (options, value, onPick) => {
    const el = h("div", { class: "gk-seg" });
    const sync = (v) => [...el.children].forEach((b) => b.classList.toggle("is-on", b.dataset.v === String(v)));
    options.forEach((op) => el.appendChild(h("button", { type: "button", dataset: { v: op.v }, disabled: op.disabled, onclick: () => { GK.sfx("ui"); onPick(op.v); sync(op.v); } }, op.label)));
    sync(value); el.sync = sync; return el;
  };
  const toggle = (on, onFlip) => { const b = h("button", { class: "gk-toggle" + (on ? " is-on" : ""), type: "button" }); b.addEventListener("click", () => { GK.sfx("ui"); onFlip(); b.classList.toggle("is-on"); }); b.sync = (v) => b.classList.toggle("is-on", !!v); return b; };
  UI.seg = seg; UI.toggle = toggle;
  /** 设置页（叠加在标题页或暂停页之上） */
  UI.settings = (function () {
    let el = null;
    const build = () => {
      el = UI.screen("dim"); el.style.zIndex = 5;
      const card = h("div", { class: "gk-panel gk-card" });
      card.appendChild(h("div", { class: "gk-row", style: "justify-content:space-between" }, h("h3", { html: GK.icon("gear") + " 设置", style: "margin:0" }), UI.iconbtn("close", "关闭", () => { GK.sfx("ui"); UI.settings.close(); })));   // 右上角的关闭键
      const syncs = [];
      GK.settingRows.forEach((r) => {
        const t = toggle(GK.settings[r.key], () => { GK.setSetting(r.key, !GK.settings[r.key]); if (r.key === "music" && GK.settings.music) GK.music.play(GK.music.mood || "title"); });
        syncs.push(() => t.sync(GK.settings[r.key]));
        card.appendChild(h("div", { class: "gk-setrow" }, h("div", null, r.label, h("small", null, r.hint || "")), t));
      });
      const q = seg([{ v: "auto", label: "自动" }, { v: "high", label: "高" }, { v: "low", label: "低" }], GK.settings.quality, (v) => GK.setSetting("quality", v));
      syncs.push(() => q.sync(GK.settings.quality));
      card.appendChild(h("div", { class: "gk-setrow" }, h("div", null, "画质", h("small", null, "自动：帧率不足时降档")), q));
      if (GK.settingExtra) GK.settingExtra(card, { seg, toggle, syncs });
      card.appendChild(h("div", { class: "gk-row", style: "margin-top:16px" }, UI.button("完成", { icon: "check", onClick: () => { GK.sfx("ui"); UI.settings.close(); } })));
      el.appendChild(card); el._sync = () => syncs.forEach((f) => f());
    };
    return {
      open() { if (!el) build(); el._sync(); UI.show(el); },
      close() { el && UI.hide(el); },
      isOpen: () => !!el && el.classList.contains("is-on"),
      el: () => el,
    };
  })();
  /** 统计块快捷构造：UI.stat('trophy', '12', '通关') -> {icon, value, label} */
  UI.stat = (icon, value, label) => ({ icon, value, label });
  /** 把统计对象数组渲染成一行统计卡 */
  UI.stats = function (list) {
    return h("div", { class: "gk-stats" }, ...(list || []).map((s) => h("div", { class: "gk-stat" },
      h("div", { html: GK.icon(s.icon || "info"), style: "color:var(--gk-acc)" }), h("b", null, s.value), h("span", null, s.label))));
  };
  /** 屏幕坐标飘字 */
  UI.pop = function (x, y, text, color, size) {
    const e = h("div", { class: "gk-pop", style: "left:" + x + "px;top:" + y + "px" + (color ? ";color:" + color : "") + (size ? ";font-size:" + size + "px" : "") }, text);
    root().appendChild(e); setTimeout(() => e.remove(), 1000);
  };
  /** 白闪 / 红闪 */
  UI.flash = function (kind) { if (!GK.settings.shake) return; UI.flashEl.className = "gk-flash"; void UI.flashEl.offsetWidth; UI.flashEl.className = "gk-flash go" + (kind ? " " + kind : ""); };
  /** 连击角标 */
  UI.combo = function () {
    const b = h("b", null, "0"), el = h("div", { class: "gk-combo" }, b, h("span", null, "COMBO"));
    root().appendChild(el);
    return { el, set(n) { b.textContent = n; el.classList.add("is-on"); el.style.transform = "scale(1.18)"; setTimeout(() => { el.style.transform = "scale(1)"; }, 70); }, hide() { el.classList.remove("is-on"); } };
  };
  /** Esc 统一入口：设置页开着就先关设置，否则交给游戏的 togglePause */
  UI.esc = function (togglePause) { if (UI.settings.isOpen()) { GK.sfx("ui"); UI.settings.close(); return; } togglePause && togglePause(); };
  /** 把 3D 世界坐标投影到屏幕 CSS 像素（用于飘字）。在屏幕外或背对相机时返回 null */
  UI.project = function (camera, v) {
    const p = v.clone ? v.clone() : new (camera.position.constructor)(v.x, v.y, v.z);
    p.project(camera);
    if (p.z > 1) return null;
    const r = (UI.stageEl && UI.stageEl.getBoundingClientRect()) || { left: 0, top: 0, width: innerWidth, height: innerHeight };
    return { x: r.left + (p.x * .5 + .5) * r.width, y: r.top + (-p.y * .5 + .5) * r.height, visible: Math.abs(p.x) <= 1.05 && Math.abs(p.y) <= 1.05 };
  };
  UI.stageEl = null;

  /* ---------------- 输入：键盘 + 虚拟摇杆 + 触屏按钮 ---------------- */
  const I = GK.input = { keys: {}, stick: { x: 0, y: 0 }, isTouch: false };
  const NORM = { arrowup: "up", arrowdown: "down", arrowleft: "left", arrowright: "right", " ": "space", spacebar: "space", shift: "shift", control: "ctrl", escape: "esc", tab: "tab", enter: "enter" };
  const norm = (k) => { k = String(k).toLowerCase(); return NORM[k] || k; };
  const presses = [];
  I.press = function (name, repeat) {
    name = norm(name); if (I.keys[name] && !repeat) return; I.keys[name] = true;
    if (!repeat) presses.forEach((p) => { if (p.name === name) { try { p.fn(); } catch (e) { setTimeout(() => { throw e; }); } } });
  };
  I.release = (name) => { I.keys[norm(name)] = false; };
  I.down = (name) => !!I.keys[norm(name)];
  /** 单次按下回调（暂停键、技能键等） */
  I.onPress = (name, fn) => { const p = { name: norm(name), fn }; presses.push(p); return () => { const i = presses.indexOf(p); if (i >= 0) presses.splice(i, 1); }; };
  /** 方向轴：{x:-1..1, y:-1..1}，y 向下为正 */
  I.axis = function () { let x = (I.keys.right ? 1 : 0) - (I.keys.left ? 1 : 0) + I.stick.x, y = (I.keys.down ? 1 : 0) - (I.keys.up ? 1 : 0) + I.stick.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return { x, y, len: Math.min(1, l) }; };
  const BLOCK = ["up", "down", "left", "right", "space", "tab"];
  window.addEventListener("keydown", (e) => { const n = norm(e.key); if (BLOCK.includes(n) && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) e.preventDefault(); A.unlock(); I.press(n, e.repeat); });
  window.addEventListener("keyup", (e) => I.release(e.key));
  window.addEventListener("blur", () => { I.keys = {}; });
  window.addEventListener("pointerdown", () => A.unlock(), { capture: true });
  window.addEventListener("touchstart", () => A.unlock(), { capture: true, passive: true });
  /** 触屏控件。buttons: [{key, label, icon}]；opts.force 用于在桌面端预览 */
  I.touch = function (buttons, opts) {
    opts = opts || {};
    I.isTouch = opts.force || (window.matchMedia && matchMedia("(pointer:coarse)").matches) || ("ontouchstart" in window && navigator.maxTouchPoints > 0);
    if (!I.isTouch) return false;
    document.body.classList.add("gk-touch");
    const base = h("div", { class: "gk-touchui", style: "position:absolute;inset:0;pointer-events:none" });
    const zone = h("div", { class: "gk-stick" }, h("i")), knob = zone.firstChild;
    base.appendChild(zone); let sid = null;
    const moveKnob = (dx, dy) => { knob.style.transform = "translate(" + dx + "px," + dy + "px)"; };
    zone.addEventListener("pointerdown", (e) => { sid = e.pointerId; zone.setPointerCapture(e.pointerId); e.preventDefault(); });
    zone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== sid) return; const r = zone.getBoundingClientRect(), R = r.width * .31;
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const l = Math.hypot(dx, dy);
      if (l > R) { dx *= R / l; dy *= R / l; } moveKnob(dx, dy); I.stick.x = dx / R; I.stick.y = dy / R;
    });
    const end = (e) => { if (e.pointerId !== sid) return; sid = null; I.stick.x = I.stick.y = 0; moveKnob(0, 0); };
    zone.addEventListener("pointerup", end); zone.addEventListener("pointercancel", end);
    (buttons || []).forEach((b, i) => {
      const pos = i === 0 ? "right:22px;bottom:30px" : i === 1 ? "right:106px;bottom:98px" : "right:22px;bottom:" + (126 + (i - 2) * 84) + "px";
      const el = h("button", { class: "gk-tbtn", type: "button", style: pos, html: (b.icon ? GK.icon(b.icon) : "") + (b.label ? "<span>" + b.label + "</span>" : "") });
      const dn = (e) => { e.preventDefault(); el.classList.add("held"); I.press(b.key); }, up = (e) => { el.classList.remove("held"); I.release(b.key); };
      el.addEventListener("pointerdown", dn); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("pointerleave", up);
      base.appendChild(el);
    });
    root().appendChild(base); I.touchEl = base; return true;
  };

  /* ---------------- 调试 / 测试钩子 ---------------- */
  GK.errors = window.__gkErrors || (window.__gkErrors = []);
  GK.state = "title"; // title | play | pause | over —— 由游戏维护，测试据此判断
  window.__gk = GK;
  return GK;
})();
