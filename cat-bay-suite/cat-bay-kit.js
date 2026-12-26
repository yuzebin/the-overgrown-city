/* =========================================================================
   Cat Bay Commercial Suite (cat-bay-kit.js)
   Unified Steam-grade Layer for the 5 Cat Bay IP Games:
   - Persistent Global Settings (BGM/SFX volume, mute, shake, reduced motion)
   - 25-Achievement Cross-Game Collection Passport + Gold-Foil Toasts
   - Adaptive 5-Theme Procedural Web Audio BGM (normal | fever | boss)
   - Unified Gamepad API Driver (0.18 deadzone, edge detection, toast)
   - Tabbed Commercial Settings / Trophies / Controls Modal (F1 / Select)
   - Optional Desktop Widescreen Ambient Side Panels (>= 960px)
   ========================================================================= */
(function () {
  'use strict';

  const SETTINGS_KEY = 'cat_bay_settings_v1';
  const PASSPORT_KEY = 'cat_bay_passport_v1';

  const GAME_META = {
    'cat-bubble': { name: '喵喵泡泡湾', icon: '🫧' },
    'cat-tank': { name: '喵喵坦克湾', icon: '🛡️' },
    'cat-defense': { name: '喵喵防线湾', icon: '⚓' },
    'cat-rush': { name: '喵喵冲锋湾', icon: '🌊' },
    'cloudcrest-ranch': { name: '云岫牧场', icon: '🌾' },
  };

  const ACHIEVEMENTS = [
    // 喵喵泡泡湾 (5)
    { id: 'cb_first_rescue', game: 'cat-bubble', title: '初次暖流', desc: '单局救出 10 只被困猫猫', icon: '🐾', pts: 20 },
    { id: 'cb_combo5', game: 'cat-bubble', title: '气泡交响', desc: '单局达成 5 连击连锁救援', icon: '✨', pts: 30 },
    { id: 'cb_bankshot', game: 'cat-bubble', title: '灯塔折跃', desc: '完成一次侧壁反弹救猫 (+50%)', icon: '🎯', pts: 35 },
    { id: 'cb_ice_breaker', game: 'cat-bubble', title: '破冰骑士', desc: '击碎冰晶护盾解救皇冠猫', icon: '❄️', pts: 40 },
    { id: 'cb_master', game: 'cat-bubble', title: '海湾救星', desc: '累计救出 120 只猫猫或通关第 8 关', icon: '👑', pts: 60 },
    // 喵喵坦克湾 (5)
    { id: 'ct_first_clear', game: 'cat-tank', title: '海岸首捷', desc: '守住灯塔基地并通过任意一关', icon: '🚩', pts: 20 },
    { id: 'ct_boss_slayer', game: 'cat-tank', title: '章鱼猎手', desc: '击败铁甲章鱼王 Boss 坦克', icon: '🐙', pts: 45 },
    { id: 'ct_fever_king', game: 'cat-tank', title: '彩虹齐射', desc: '释放一次满能量彩虹狂热齐射', icon: '🌈', pts: 30 },
    { id: 'ct_tier3', game: 'cat-tank', title: '黄金炮塔', desc: '将橘猫坦克升至满星 3 级', icon: '⭐', pts: 35 },
    { id: 'ct_veteran', game: 'cat-tank', title: '老兵荣耀', desc: '老兵模式通关或单局得分达 6000', icon: '🎖️', pts: 60 },
    // 喵喵防线湾 (5)
    { id: 'cd_first_clear', game: 'cat-defense', title: '栈桥守护者', desc: '成功守住海湾防线任意一关', icon: '🛡️', pts: 20 },
    { id: 'cd_squad12', game: 'cat-defense', title: '猫猫军团', desc: '同时集结满编 6 只猫猫队员出战', icon: '🐱', pts: 30 },
    { id: 'cd_overdrive', game: 'cat-defense', title: '火力全开', desc: '触发一次防线过载技能', icon: '🔥', pts: 30 },
    { id: 'cd_sweeper', game: 'cat-defense', title: '潮汐清道夫', desc: '启动割草清场车击退尸潮', icon: '🧹', pts: 35 },
    { id: 'cd_master', game: 'cat-defense', title: '港湾元帅', desc: '达成 10000 分或通关全部 6 关（或第 3 关三星）', icon: '⚓', pts: 60 },
    // 喵喵冲锋湾 (5)
    { id: 'cr_dist500', game: 'cat-rush', title: '乘风破浪', desc: '无尽冲锋突破 500 米里程碑', icon: '⛵', pts: 20 },
    { id: 'cr_boss1', game: 'cat-rush', title: '巨兽克星', desc: '击败任意一位海湾巨型 Boss', icon: '💥', pts: 40 },
    { id: 'cr_crate3', game: 'cat-rush', title: '寻宝达人', desc: '单局开启 3 个神秘惊喜箱', icon: '🎁', pts: 30 },
    { id: 'cr_weapon5', game: 'cat-rush', title: '满级武装', desc: '将猫队武器升至最高 5 阶', icon: '⚡', pts: 35 },
    { id: 'cr_legend', game: 'cat-rush', title: '无尽传奇', desc: '单局突破 1500 米或击败 3 位 Boss', icon: '🏆', pts: 60 },
    // 云岫牧场 (5)
    { id: 'cc_harvest5', game: 'cloudcrest-ranch', title: '金麦初收', desc: '累计收获 5 次成熟麦田', icon: '🌾', pts: 20 },
    { id: 'cc_craft', game: 'cloudcrest-ranch', title: '山居匠人', desc: '完成一次工坊手作贸易', icon: '🧀', pts: 30 },
    { id: 'cc_adopt', game: 'cloudcrest-ranch', title: '牧场新朋', desc: '领养一只新的可爱动物', icon: '🐑', pts: 30 },
    { id: 'cc_lv3', game: 'cloudcrest-ranch', title: '云端庄园', desc: '将云岫牧场扩建至 3 级', icon: '🏡', pts: 40 },
    { id: 'cc_rich', game: 'cloudcrest-ranch', title: '丰收典藏', desc: '累计赚取 500 铜钱或达 4 级', icon: '💎', pts: 60 },
  ];

  const RANKS = [
    { min: 0, name: '见习船员' },
    { min: 4, name: '灯塔水手' },
    { min: 9, name: '黄金舵手' },
    { min: 16, name: '海湾船长' },
    { min: 23, name: '喵王传奇' },
  ];

  const DEFAULT_SETTINGS = {
    bgmVol: 0.55,
    sfxVol: 0.85,
    muted: false,
    shakeScale: 1.0,
    reducedMotion: false,
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return Object.assign({}, fallback, JSON.parse(raw));
    } catch (_) {}
    return Object.assign({}, fallback);
  }

  function saveJson(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (_) {}
  }

  let settings = loadJson(SETTINGS_KEY, DEFAULT_SETTINGS);
  let passportRaw = loadJson(PASSPORT_KEY, { unlocked: {} });
  if (!passportRaw.unlocked || typeof passportRaw.unlocked !== 'object') passportRaw.unlocked = {};

  function getRank(count) {
    let r = RANKS[0].name;
    for (const item of RANKS) {
      if (count >= item.min) r = item.name;
    }
    return r;
  }

  function getPassport() {
    const ids = Object.keys(passportRaw.unlocked);
    const valid = ACHIEVEMENTS.filter(a => passportRaw.unlocked[a.id]);
    const points = valid.reduce((s, a) => s + a.pts, 0);
    return {
      unlocked: Object.assign({}, passportRaw.unlocked),
      count: valid.length,
      total: ACHIEVEMENTS.length,
      points,
      rank: getRank(valid.length),
      rawCount: ids.length,
    };
  }

  function getSettings() {
    return Object.assign({}, settings);
  }

  function setSettings(patch) {
    settings = Object.assign({}, settings, patch);
    settings.bgmVol = Math.max(0, Math.min(1, Number(settings.bgmVol) || 0));
    settings.sfxVol = Math.max(0, Math.min(1, Number(settings.sfxVol) || 0));
    settings.shakeScale = Math.max(0, Math.min(1.5, Number(settings.shakeScale)));
    if (Number.isNaN(settings.shakeScale)) settings.shakeScale = 1.0;
    settings.muted = !!settings.muted;
    settings.reducedMotion = !!settings.reducedMotion;
    saveJson(SETTINGS_KEY, settings);
    bgm.syncVolume();
    if (activeConfig && typeof activeConfig.onSettingsChange === 'function') {
      try { activeConfig.onSettingsChange(getSettings()); } catch (_) {}
    }
    syncUtilBadge();
    return getSettings();
  }

  // =========================================================================
  // Adaptive 5-Theme Procedural Web Audio BGM Engine
  // =========================================================================
  const THEMES = {
    bubble: {
      bpm: 108, wave: 'sine', bassWave: 'triangle',
      normal: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0],
      boss:   [440.00, 493.88, 523.25, 659.25, 523.25, 493.88, 440.00, 392.0],
      bass:   [130.81, 130.81, 164.81, 196.00, 174.61, 174.61, 196.00, 146.83],
    },
    tank: {
      bpm: 122, wave: 'triangle', bassWave: 'square',
      normal: [392.00, 493.88, 587.33, 523.25, 493.88, 440.00, 392.00, 440.00],
      boss:   [293.66, 349.23, 392.00, 440.00, 392.00, 349.23, 329.63, 293.66],
      bass:   [196.00, 146.83, 196.00, 164.81, 174.61, 130.81, 196.00, 146.83],
    },
    defense: {
      bpm: 128, wave: 'triangle', bassWave: 'sawtooth',
      normal: [440.00, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25],
      boss:   [329.63, 392.00, 440.00, 493.88, 440.00, 392.00, 349.23, 329.63],
      bass:   [110.00, 110.00, 130.81, 146.83, 164.81, 146.83, 130.81, 123.47],
    },
    rush: {
      bpm: 136, wave: 'sawtooth', bassWave: 'sawtooth',
      normal: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 783.99],
      boss:   [392.00, 466.16, 523.25, 587.33, 523.25, 466.16, 440.00, 392.00],
      bass:   [130.81, 130.81, 155.56, 174.61, 196.00, 196.00, 174.61, 155.56],
    },
    ranch: {
      bpm: 84, wave: 'triangle', bassWave: 'sine',
      normal: [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66],
      boss:   [261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66],
      bass:   [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 196.00, 146.83],
    },
  };

  let bgmCtx = null;
  let bgmGain = null;
  let bgmFilter = null;
  let bgmTimer = null;
  let bgmTheme = 'bubble';
  let bgmIntensity = 'normal'; // 'normal' | 'fever' | 'boss'
  let bgmStep = 0;
  let bgmWanted = false;
  let bgmUnlocked = false;

  function ensureBgmAudio() {
    if (bgmCtx) {
      if (bgmCtx.state === 'suspended') bgmCtx.resume().catch(() => {});
      return bgmCtx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    bgmCtx = new AC();
    const comp = bgmCtx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 6;
    bgmFilter = bgmCtx.createBiquadFilter();
    bgmFilter.type = 'lowpass';
    bgmFilter.frequency.value = 2600;
    bgmGain = bgmCtx.createGain();
    bgmGain.gain.value = computeBgmTarget();
    bgmFilter.connect(bgmGain);
    bgmGain.connect(comp);
    comp.connect(bgmCtx.destination);
    return bgmCtx;
  }

  function computeBgmTarget() {
    if (settings.muted || document.hidden) return 0;
    return settings.bgmVol * 0.16;
  }

  function playChimeNote(freq, dur, vol, type, whenOffset) {
    const ctx = ensureBgmAudio();
    if (!ctx || !bgmFilter) return;
    const t = ctx.currentTime + (whenOffset || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(bgmFilter);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function playHat(whenOffset, vol) {
    const ctx = ensureBgmAudio();
    if (!ctx || !bgmFilter) return;
    const t = ctx.currentTime + (whenOffset || 0);
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.035), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(hp).connect(g).connect(bgmFilter);
    src.start(t);
  }

  function playAchChime() {
    if (settings.muted || settings.sfxVol <= 0.01) return;
    const ctx = ensureBgmAudio();
    if (!ctx) return;
    const v = 0.22 * settings.sfxVol;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  function tickBgm() {
    if (!bgmWanted || !bgmUnlocked || settings.muted || settings.bgmVol <= 0.005 || document.hidden) return;
    const def = THEMES[bgmTheme] || THEMES.bubble;
    const notes = bgmIntensity === 'boss' ? def.boss : def.normal;
    const idx = bgmStep % notes.length;
    const beatSec = 60 / (bgmIntensity === 'fever' ? def.bpm * 1.12 : bgmIntensity === 'boss' ? def.bpm * 1.08 : def.bpm);
    const freq = notes[idx];
    const bassFreq = def.bass[idx];

    if (bgmFilter) {
      bgmFilter.frequency.value = bgmIntensity === 'boss' ? 3200 : bgmIntensity === 'fever' ? 3800 : 2400;
    }

    // Melody
    playChimeNote(freq, beatSec * 0.85, bgmTheme === 'rush' ? 0.14 : 0.24, def.wave, 0);
    // Bass on downbeats or urgent boss eighths
    if (bgmStep % 2 === 0 || bgmIntensity === 'boss') {
      playChimeNote(bassFreq, beatSec * 0.9, bgmIntensity === 'boss' ? 0.22 : 0.16, def.bassWave, 0);
    }
    // Fever sparkle octave
    if (bgmIntensity === 'fever' && bgmStep % 2 === 1) {
      playChimeNote(freq * 2, beatSec * 0.5, 0.11, 'sine', beatSec * 0.5);
    }
    // Light percussion pulse in fever/boss/rush/defense
    if (bgmIntensity === 'fever' || bgmIntensity === 'boss' || bgmTheme === 'rush' || bgmTheme === 'defense') {
      playHat(0, bgmIntensity === 'boss' ? 0.16 : 0.09);
      if (bgmIntensity === 'boss' && bgmStep % 2 === 0) {
        playChimeNote(95, 0.14, 0.28, 'sine', 0);
      }
    }
    bgmStep++;
  }

  function restartBgmTimer() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (!bgmWanted) return;
    const def = THEMES[bgmTheme] || THEMES.bubble;
    const bpm = bgmIntensity === 'fever' ? def.bpm * 1.12 : bgmIntensity === 'boss' ? def.bpm * 1.08 : def.bpm;
    const ms = Math.max(180, Math.round((60 / bpm) * 500));
    bgmTimer = setInterval(tickBgm, ms);
  }

  const bgm = {
    start(theme) {
      if (theme && THEMES[theme]) bgmTheme = theme;
      bgmWanted = true;
      if (bgmUnlocked) {
        ensureBgmAudio();
        bgm.syncVolume();
      }
      restartBgmTimer();
    },
    stop() {
      bgmWanted = false;
      if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    },
    setIntensity(level) {
      const next = (level === 'fever' || level === 'boss') ? level : 'normal';
      if (next === bgmIntensity) return;
      bgmIntensity = next;
      if (bgmWanted) restartBgmTimer();
    },
    syncVolume() {
      if (bgmGain && bgmCtx) {
        const now = bgmCtx.currentTime;
        bgmGain.gain.cancelScheduledValues(now);
        bgmGain.gain.setTargetAtTime(computeBgmTarget(), now, 0.06);
      }
    },
    getState() {
      return { theme: bgmTheme, intensity: bgmIntensity, active: bgmWanted, unlocked: bgmUnlocked };
    },
  };

  function unlockAudioGesture() {
    if (!bgmUnlocked) {
      bgmUnlocked = true;
      if (bgmWanted) {
        ensureBgmAudio();
        bgm.syncVolume();
      }
    } else if (bgmCtx && bgmCtx.state === 'suspended') {
      bgmCtx.resume().catch(() => {});
    }
  }
  window.addEventListener('pointerdown', unlockAudioGesture, { passive: true });
  window.addEventListener('keydown', unlockAudioGesture, { passive: true });
  document.addEventListener('visibilitychange', () => bgm.syncVolume());

  // =========================================================================
  // Achievement Unlock & Gold-Foil Toast Queue
  // =========================================================================
  let toastWrap = null;
  function ensureToastWrap() {
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'cbk-ach-toast-wrap';
      document.body.appendChild(toastWrap);
    }
    return toastWrap;
  }

  function showAchToast(ach) {
    const wrap = ensureToastWrap();
    const el = document.createElement('div');
    el.className = 'cbk-ach-toast';
    el.innerHTML =
      `<div class="cbk-ach-medal">${ach.icon}</div>` +
      `<div>` +
      `<div class="cbk-ach-kicker">成就解锁 · +${ach.pts} 分</div>` +
      `<div class="cbk-ach-name">${ach.title}</div>` +
      `<div class="cbk-ach-desc">${ach.desc}</div>` +
      `</div>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-show'));
    setTimeout(() => {
      el.classList.remove('is-show');
      setTimeout(() => el.remove(), 360);
    }, 4200);
  }

  function unlock(id) {
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) return false;
    if (passportRaw.unlocked[id]) return false;
    passportRaw.unlocked[id] = Date.now();
    saveJson(PASSPORT_KEY, passportRaw);
    playAchChime();
    showAchToast(ach);
    syncUtilBadge();
    if (modalEl && !modalEl.classList.contains('is-hidden') && activeTab === 'trophies') {
      renderModalBody();
    }
    refreshSidePanels();
    return true;
  }

  // =========================================================================
  // Unified Gamepad API Driver (0.18 deadzone, edge detection)
  // =========================================================================
  let gpConnected = false;
  let gpName = '';
  let gpPrevBtns = [];
  let gpPrevAxisDir = { x: 0, y: 0 };
  let gpToastEl = null;
  let gpRaf = 0;

  function showGpToast(msg) {
    if (!gpToastEl) {
      gpToastEl = document.createElement('div');
      gpToastEl.className = 'cbk-gp-toast';
      document.body.appendChild(gpToastEl);
    }
    gpToastEl.textContent = msg;
    gpToastEl.classList.add('is-show');
    clearTimeout(showGpToast._t);
    showGpToast._t = setTimeout(() => gpToastEl.classList.remove('is-show'), 2600);
  }

  window.addEventListener('gamepadconnected', (e) => {
    gpConnected = true;
    gpName = (e.gamepad && e.gamepad.id ? e.gamepad.id : '手柄').slice(0, 26);
    unlockAudioGesture();
    showGpToast(`🎮 手柄已连接 · ${gpName}`);
    refreshSidePanels();
  });

  window.addEventListener('gamepaddisconnected', () => {
    gpConnected = false;
    gpName = '';
    showGpToast('🎮 手柄已断开');
    refreshSidePanels();
  });

  const DEADZONE = 0.18;
  function dz(v) {
    if (Math.abs(v) < DEADZONE) return 0;
    return (v - Math.sign(v) * DEADZONE) / (1 - DEADZONE);
  }

  function pollGamepad() {
    gpRaf = requestAnimationFrame(pollGamepad);
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let pad = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) { pad = pads[i]; break; }
    }
    if (!pad) {
      if (gpConnected) { gpConnected = false; refreshSidePanels(); }
      return;
    }
    if (!gpConnected) {
      gpConnected = true;
      gpName = (pad.id || '手柄').slice(0, 26);
      refreshSidePanels();
    }

    const b = pad.buttons;
    const just = (i) => !!(b[i] && b[i].pressed && !gpPrevBtns[i]);
    const held = (i) => !!(b[i] && b[i].pressed);

    const lx = dz(pad.axes[0] || 0);
    const ly = dz(pad.axes[1] || 0);
    const dUp = held(12), dDown = held(13), dLeft = held(14), dRight = held(15);

    const axDirX = dLeft ? -1 : dRight ? 1 : lx < -0.55 ? -1 : lx > 0.55 ? 1 : 0;
    const axDirY = dUp ? -1 : dDown ? 1 : ly < -0.55 ? -1 : ly > 0.55 ? 1 : 0;

    // Select toggles Settings modal
    if (just(8)) {
      if (modalEl && !modalEl.classList.contains('is-hidden')) closeModal();
      else openSettings();
    } else if (just(1) && modalEl && !modalEl.classList.contains('is-hidden')) {
      closeModal();
    } else if (activeConfig && activeConfig.gamepad && (!modalEl || modalEl.classList.contains('is-hidden'))) {
      const state = {
        lx, ly,
        up: dUp || ly < -0.5,
        down: dDown || ly > 0.5,
        left: dLeft || lx < -0.5,
        right: dRight || lx > 0.5,
        a: held(0) || held(7),
        b: held(1),
        x: held(2),
        y: held(3),
        justA: just(0) || just(7),
        justB: just(1),
        justX: just(2),
        justY: just(3),
        justLB: just(4),
        justRB: just(5),
        justStart: just(9),
        justLeft: axDirX === -1 && gpPrevAxisDir.x !== -1,
        justRight: axDirX === 1 && gpPrevAxisDir.x !== 1,
        justUp: axDirY === -1 && gpPrevAxisDir.y !== -1,
        justDown: axDirY === 1 && gpPrevAxisDir.y !== 1,
      };
      try { activeConfig.gamepad(state); } catch (_) {}
    }

    gpPrevBtns = b.map(x => !!(x && x.pressed));
    gpPrevAxisDir = { x: axDirX, y: axDirY };
  }

  // =========================================================================
  // Floating Utility Pill + Tabbed Settings / Trophies / Controls Modal
  // =========================================================================
  let activeConfig = null;
  let utilEl = null;
  let modalEl = null;
  let activeTab = 'settings';
  let resetConfirm = false;

  function syncUtilBadge() {
    if (!utilEl) return;
    const p = getPassport();
    const badge = utilEl.querySelector('.cbk-badge');
    if (badge) badge.textContent = `${p.count}/${p.total}`;
  }

  function mountUtilPill() {
    if (utilEl) return;
    utilEl = document.createElement('div');
    utilEl.className = 'cbk-util-pill';
    utilEl.innerHTML =
      `<button type="button" class="cbk-util-btn" data-act="trophies" title="喵喵湾通行证勋章">` +
      `<span>🏆</span><span class="cbk-badge">0/25</span></button>` +
      `<button type="button" class="cbk-util-btn" data-act="settings" title="设置与手柄 (F1)">` +
      `<span>⚙️</span><span class="cbk-label-hide-sm">设置</span></button>`;
    utilEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      unlockAudioGesture();
      if (btn.dataset.act === 'trophies') openTrophies();
      else openSettings();
    });
    document.body.appendChild(utilEl);
    syncUtilBadge();
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'cbk-backdrop is-hidden';
    modalEl.innerHTML =
      `<div class="cbk-modal" role="dialog" aria-modal="true">` +
      `<div class="cbk-modal-head">` +
      `<div class="cbk-modal-title"><span>⚓</span><span id="cbkModalHeading">喵喵湾 · 设置中心</span></div>` +
      `<button type="button" class="cbk-close" aria-label="关闭">×</button>` +
      `</div>` +
      `<div class="cbk-tabs">` +
      `<button type="button" class="cbk-tab" data-tab="settings">设置</button>` +
      `<button type="button" class="cbk-tab" data-tab="trophies">勋章 25</button>` +
      `<button type="button" class="cbk-tab" data-tab="controls">操作说明</button>` +
      `</div>` +
      `<div class="cbk-modal-body" id="cbkModalBody"></div>` +
      `</div>`;
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
    modalEl.querySelector('.cbk-close').addEventListener('click', closeModal);
    modalEl.querySelectorAll('.cbk-tab').forEach(t => {
      t.addEventListener('click', () => {
        activeTab = t.dataset.tab;
        resetConfirm = false;
        renderModalBody();
      });
    });
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function renderModalBody() {
    if (!modalEl) return;
    const p = getPassport();
    modalEl.querySelectorAll('.cbk-tab').forEach(t => {
      t.classList.toggle('is-active', t.dataset.tab === activeTab);
    });
    const heading = modalEl.querySelector('#cbkModalHeading');
    if (heading) {
      const gm = activeConfig && GAME_META[activeConfig.gameId];
      heading.textContent = gm ? `${gm.name} · 喵喵湾中心` : '喵喵湾典藏合集 · 中心';
    }
    const body = modalEl.querySelector('#cbkModalBody');
    if (!body) return;

    if (activeTab === 'settings') {
      const bgmPct = Math.round(settings.bgmVol * 100);
      const sfxPct = Math.round(settings.sfxVol * 100);
      const shakeMode = settings.shakeScale <= 0.05 ? 0 : settings.shakeScale < 0.8 ? 0.5 : 1.0;
      const lobbyUrl = (activeConfig && activeConfig.lobbyUrl) || '../cat-bay-suite/index.html';
      body.innerHTML =
        `<div class="cbk-row">` +
        `<div><div class="cbk-row-label">背景音乐音量</div><div class="cbk-row-sub">5 主题动态海岸配乐（高潮/Boss 变奏）</div></div>` +
        `<div class="cbk-slider-wrap"><input id="cbkBgmRange" type="range" min="0" max="100" value="${bgmPct}"><span class="cbk-slider-val" id="cbkBgmVal">${bgmPct}%</span></div>` +
        `</div>` +
        `<div class="cbk-row">` +
        `<div><div class="cbk-row-label">音效音量</div><div class="cbk-row-sub">打击、救援、炮击与成就提示音</div></div>` +
        `<div class="cbk-slider-wrap"><input id="cbkSfxRange" type="range" min="0" max="100" value="${sfxPct}"><span class="cbk-slider-val" id="cbkSfxVal">${sfxPct}%</span></div>` +
        `</div>` +
        `<div class="cbk-row">` +
        `<div><div class="cbk-row-label">全局静音</div><div class="cbk-row-sub">一键关闭所有音乐与音效</div></div>` +
        `<div class="cbk-seg"><button type="button" data-mute="0" class="${!settings.muted ? 'is-active' : ''}">开启</button><button type="button" data-mute="1" class="${settings.muted ? 'is-active' : ''}">静音</button></div>` +
        `</div>` +
        `<div class="cbk-row">` +
        `<div><div class="cbk-row-label">屏幕震动强度</div><div class="cbk-row-sub">降低强震可提升长时间游玩舒适度</div></div>` +
        `<div class="cbk-seg">` +
        `<button type="button" data-shake="1" class="${shakeMode === 1 ? 'is-active' : ''}">强</button>` +
        `<button type="button" data-shake="0.5" class="${shakeMode === 0.5 ? 'is-active' : ''}">轻</button>` +
        `<button type="button" data-shake="0" class="${shakeMode === 0 ? 'is-active' : ''}">关</button>` +
        `</div>` +
        `</div>` +
        `<div class="cbk-row">` +
        `<div><div class="cbk-row-label">减少动态效果</div><div class="cbk-row-sub">适合对闪烁或快速镜头敏感的玩家</div></div>` +
        `<div class="cbk-seg"><button type="button" data-rm="0" class="${!settings.reducedMotion ? 'is-active' : ''}">标准</button><button type="button" data-rm="1" class="${settings.reducedMotion ? 'is-active' : ''}">柔和</button></div>` +
        `</div>` +
        `<div class="cbk-btn-row">` +
        `<button type="button" class="cbk-btn primary" id="cbkFullscreen">⛶ 切换全屏</button>` +
        `<a class="cbk-btn" href="${lobbyUrl}">⚓ 返回喵喵湾大厅</a>` +
        `<button type="button" class="cbk-btn" id="cbkExport">↓ 导出存档 JSON</button>` +
        `<button type="button" class="cbk-btn danger" id="cbkReset">${resetConfirm ? '⚠ 确认清空成就与设置？' : '重置合集设置'}</button>` +
        `</div>`;

      const bgmR = body.querySelector('#cbkBgmRange');
      const sfxR = body.querySelector('#cbkSfxRange');
      bgmR.addEventListener('input', () => {
        body.querySelector('#cbkBgmVal').textContent = `${bgmR.value}%`;
        setSettings({ bgmVol: Number(bgmR.value) / 100 });
      });
      sfxR.addEventListener('input', () => {
        body.querySelector('#cbkSfxVal').textContent = `${sfxR.value}%`;
        setSettings({ sfxVol: Number(sfxR.value) / 100 });
      });
      body.querySelectorAll('[data-mute]').forEach(btn => {
        btn.addEventListener('click', () => {
          setSettings({ muted: btn.dataset.mute === '1' });
          renderModalBody();
        });
      });
      body.querySelectorAll('[data-shake]').forEach(btn => {
        btn.addEventListener('click', () => {
          setSettings({ shakeScale: Number(btn.dataset.shake) });
          renderModalBody();
        });
      });
      body.querySelectorAll('[data-rm]').forEach(btn => {
        btn.addEventListener('click', () => {
          setSettings({ reducedMotion: btn.dataset.rm === '1' });
          renderModalBody();
        });
      });
      body.querySelector('#cbkFullscreen').addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
      body.querySelector('#cbkExport').addEventListener('click', () => {
        const dump = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('cat_') || k.startsWith('cloudcrest_'))) {
            dump[k] = localStorage.getItem(k);
          }
        }
        const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `cat-bay-save-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      });
      body.querySelector('#cbkReset').addEventListener('click', () => {
        if (!resetConfirm) {
          resetConfirm = true;
          renderModalBody();
          return;
        }
        passportRaw = { unlocked: {} };
        saveJson(PASSPORT_KEY, passportRaw);
        setSettings(DEFAULT_SETTINGS);
        resetConfirm = false;
        refreshSidePanels();
        renderModalBody();
      });
    } else if (activeTab === 'trophies') {
      const pct = Math.round((p.count / p.total) * 100);
      let html =
        `<div class="cbk-rank-card">` +
        `<div class="cbk-rank-top">` +
        `<div class="cbk-rank-name">⚓ 通行证等级 · ${p.rank}</div>` +
        `<div class="cbk-rank-meta">${p.count} / ${p.total} 枚勋章 · ${p.points} 典藏分</div>` +
        `</div>` +
        `<div class="cbk-pb-track"><div class="cbk-pb-fill" style="width:${pct}%"></div></div>` +
        `</div>`;

      for (const gid of Object.keys(GAME_META)) {
        const gm = GAME_META[gid];
        const list = ACHIEVEMENTS.filter(a => a.game === gid);
        const done = list.filter(a => p.unlocked[a.id]).length;
        html += `<div class="cbk-ach-group-title">${gm.icon} ${gm.name}（${done}/${list.length}）</div><div class="cbk-ach-grid">`;
        for (const a of list) {
          const ok = !!p.unlocked[a.id];
          html +=
            `<div class="cbk-ach-item ${ok ? 'is-unlocked' : ''}">` +
            `<div class="cbk-ach-ico">${ok ? a.icon : '🔒'}</div>` +
            `<div><div class="cbk-ach-it-title">${a.title}</div><div class="cbk-ach-it-desc">${a.desc}</div></div>` +
            `<div class="cbk-ach-pts">${a.pts}P</div>` +
            `</div>`;
        }
        html += `</div>`;
      }
      body.innerHTML = html;
    } else if (activeTab === 'controls') {
      const rows = (activeConfig && activeConfig.controls) || [
        { action: '方向 / 选择', kb: '方向键 / WASD', gp: '左摇杆 / 十字键' },
        { action: '确认 / 主要动作', kb: 'Enter / 空格', gp: 'A / RT' },
        { action: '暂停 / 返回', kb: 'P / Esc', gp: 'Start / B' },
        { action: '打开设置中心', kb: 'F1', gp: 'Select / View' },
      ];
      const gpLine = gpConnected ? `🟢 已连接：${gpName}` : '⚪ 未检测到手柄（即插即用 · 支持 Xbox / Steam Deck / Switch Pro）';
      body.innerHTML =
        `<div class="cbk-row" style="font-size:12.5px;font-weight:700">${gpLine}</div>` +
        `<table class="cbk-ctrl-table"><thead><tr><th>动作</th><th>键盘 / 鼠标</th><th>Xbox / Steam Deck 手柄</th></tr></thead><tbody>` +
        rows.map(r => `<tr><td>${r.action}</td><td><span class="cbk-key-chip">${r.kb}</span></td><td><span class="cbk-key-chip">${r.gp}</span></td></tr>`).join('') +
        `</tbody></table>`;
    }
  }

  function openSettings() {
    ensureModal();
    activeTab = 'settings';
    resetConfirm = false;
    modalEl.classList.remove('is-hidden');
    renderModalBody();
  }

  function openTrophies() {
    ensureModal();
    activeTab = 'trophies';
    resetConfirm = false;
    modalEl.classList.remove('is-hidden');
    renderModalBody();
  }

  function openControls() {
    ensureModal();
    activeTab = 'controls';
    resetConfirm = false;
    modalEl.classList.remove('is-hidden');
    renderModalBody();
  }

  function closeModal() {
    if (modalEl) modalEl.classList.add('is-hidden');
  }

  function isModalOpen() {
    return !!(modalEl && !modalEl.classList.contains('is-hidden'));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F1') {
      e.preventDefault();
      if (isModalOpen()) closeModal();
      else openSettings();
    } else if (e.key === 'Escape' && isModalOpen()) {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    }
  }, true);

  // =========================================================================
  // Desktop Widescreen Ambient Side Panels (>= 960px)
  // =========================================================================
  let sideLeft = null;
  let sideRight = null;
  let sideOpts = null;
  let sideTimer = null;

  function refreshSidePanels() {
    if (!sideOpts) return;
    if (sideLeft) {
      const p = getPassport();
      const pct = Math.round((p.count / p.total) * 100);
      const stats = (sideOpts.getStats && sideOpts.getStats()) || [];
      sideLeft.querySelector('.cbk-sp-stats').innerHTML = stats
        .map(s => `<div class="cbk-stat-box"><div class="cbk-stat-k">${s.k}</div><div class="cbk-stat-v">${s.v}</div></div>`)
        .join('');
      const pbTop = sideLeft.querySelector('.cbk-pb-top');
      if (pbTop) pbTop.innerHTML = `<span>${p.rank}</span><span>${p.count}/${p.total}</span>`;
      const pbFill = sideLeft.querySelector('.cbk-pb-fill');
      if (pbFill) pbFill.style.width = `${pct}%`;
    }
    if (sideRight) {
      const gp = sideRight.querySelector('.cbk-gp-status');
      if (gp) {
        gp.classList.toggle('is-on', gpConnected);
        gp.textContent = gpConnected ? `🎮 手柄已连接 · ${gpName}` : '🎮 手柄即插即用（待接入）';
      }
    }
  }

  function mountSidePanels(opts) {
    sideOpts = opts || {};
    if (!sideLeft) {
      sideLeft = document.createElement('aside');
      sideLeft.className = 'cbk-side-panel cbk-side-left';
      sideLeft.innerHTML =
        `<div class="cbk-sp-head"><div class="cbk-sp-title">${sideOpts.leftTitle || '航行遥测'}</div><div class="cbk-sp-tag">${sideOpts.badge || 'STEAM 典藏'}</div></div>` +
        `<div class="cbk-sp-stats"></div>` +
        `<div class="cbk-passport-bar" data-act="trophies">` +
        `<div class="cbk-pb-top"><span>见习船员</span><span>0/25</span></div>` +
        `<div class="cbk-pb-track"><div class="cbk-pb-fill" style="width:0%"></div></div>` +
        `</div>` +
        `<div class="cbk-sp-actions">` +
        `<a class="cbk-sp-btn" href="${(activeConfig && activeConfig.lobbyUrl) || '../cat-bay-suite/index.html'}">⚓ 返回喵喵湾大厅</a>` +
        `</div>`;
      sideLeft.querySelector('[data-act="trophies"]').addEventListener('click', openTrophies);
      document.body.appendChild(sideLeft);
    }
    if (!sideRight) {
      sideRight = document.createElement('aside');
      sideRight.className = 'cbk-side-panel cbk-side-right';
      const ctrls = ((activeConfig && activeConfig.controls) || []).slice(0, 6);
      sideRight.innerHTML =
        `<div class="cbk-sp-head"><div class="cbk-sp-title">${sideOpts.rightTitle || '操作速查'}</div><div class="cbk-sp-tag">F1 设置</div></div>` +
        `<div class="cbk-ctrl-list">${ctrls.map(c => `<div class="cbk-ctrl-row"><span>${c.action}</span><span class="cbk-key">${c.kb}</span></div>`).join('')}</div>` +
        `<div class="cbk-gp-status">🎮 手柄即插即用（待接入）</div>` +
        `<div class="cbk-sp-actions">` +
        `<button type="button" class="cbk-sp-btn" data-act="settings">⚙️ 音量 / 震动 / 手柄</button>` +
        `<button type="button" class="cbk-sp-btn" data-act="trophies">🏆 通行证勋章 (25)</button>` +
        `</div>`;
      sideRight.querySelector('[data-act="settings"]').addEventListener('click', openSettings);
      sideRight.querySelector('[data-act="trophies"]').addEventListener('click', openTrophies);
      document.body.appendChild(sideRight);
    }
    document.body.classList.add('cbk-has-sides');
    refreshSidePanels();
    if (sideTimer) clearInterval(sideTimer);
    sideTimer = setInterval(refreshSidePanels, 350);
  }

  // =========================================================================
  // Public Init API
  // =========================================================================
  function init(config) {
    activeConfig = Object.assign({
      gameId: 'cat-bay',
      theme: 'bubble',
      lobbyUrl: '../cat-bay-suite/index.html',
      hideUtilPill: false,
      controls: null,
      gamepad: null,
      onSettingsChange: null,
    }, config || {});

    if (!activeConfig.hideUtilPill) mountUtilPill();
    bgm.start(activeConfig.theme);
    if (!gpRaf) gpRaf = requestAnimationFrame(pollGamepad);
    return window.CatBayKit;
  }

  window.CatBayKit = {
    ACHIEVEMENTS,
    GAME_META,
    init,
    getSettings,
    setSettings,
    getSfxGain: () => (settings.muted ? 0 : settings.sfxVol),
    getBgmGain: () => (settings.muted ? 0 : settings.bgmVol),
    getShakeScale: () => (settings.reducedMotion ? 0 : settings.shakeScale),
    isReducedMotion: () => !!settings.reducedMotion,
    isMuted: () => !!settings.muted,
    toggleMute: () => setSettings({ muted: !settings.muted }),
    unlock,
    getPassport,
    bgm,
    gamepad: {
      isConnected: () => gpConnected,
      getName: () => gpName,
    },
    openSettings,
    openTrophies,
    openControls,
    closeModal,
    isModalOpen,
    mountSidePanels,
    refreshSidePanels,
  };
})();
