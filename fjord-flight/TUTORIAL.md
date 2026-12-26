# 《Fjord Flight》原理解析与零资产 3D 峡湾飞行复刻教程

本教程先深度拆解开源作品 [Fjord Flight](https://starknightt.github.io/fjord-flight/) 的真实底层实现，再手把手带你用单文件 Three.js + 自定义 GLSL 着色器 + Web Audio 复刻出一版零外部资产、跨浏览器即开的 3D 无限挪威峡湾飞行模拟。

> 复刻版源码：[index.html](./index.html)（直接用浏览器打开即可运行）

---

## 一、原版《Fjord Flight》是如何实现的？

通过分析原版网页的打包结构与运行时模块，它并不是加载了传统 `.glb` 场景模型或贴图，而是**100% 程序化生成的 Three.js + WebGPU（TSL 节点着色器）**单页应用，核心由 6 大系统构成：

1. **无限峡湾与浮动原点（Floating-Origin Rebase）**
   - 飞机沿 `-Z` 方向无限巡航。为避免飞出几万米后出现 32 位浮点数精度抖动（顶点发颤、水波错位），每飞行固定距离（如 `1600 m`），系统会把整个世界原点 `originZ` 向前平移一格，并同步偏移地形块、水波世界坐标 uniform 和所有实体，使渲染坐标永远保持在原点附近。
2. **解析式冰川 U 型峡湾地形 + 程序化材质**
   - 用正弦叠加函数定义蜿蜒的峡湾中轴线 `fjordCenterX(z)` 与河道半宽 `fjordHalfWidth(z)`，再用 `smoothstep` + 岭状 FBM 噪声雕出陡峭的 U 型冰川岩壁、低坡苔原与高海拔雪线。
   - 在片段着色器中按**海拔高度 + 法线坡度**动态混合湿岩岸线、青苔、层状花岗岩与积雪，再叠加指数大气透视雾（Aerial Perspective）和贴水谷雾。
3. **程序化峡湾建筑、渡轮、瀑布与海鸥**
   - **瀑布（Waterfalls）**：在陡峭岩壁挂上流动条纹着色器，并记录每个瀑布落水点位置用于水雾和空间音效。
   - **沿岸村落（Steading）与渡轮（Ferry）**：纯代码拼装红/赭色北欧木屋和峡湾渡轮，给窗户分配独立的自发光属性（`aLit`），在黄昏和夜晚自动亮起暖黄灯光。
   - **海鸥（Gulls）**：盘旋飞行的双翼群体，同时将 3D 位置传入音频系统。
4. **太阳地平线遮挡（Horizon Occlusion）与昼夜光影**
   - 每一帧沿太阳方位向峡湾岩壁采样多个距离的地形高度，计算岩壁遮挡仰角 `horizonTan` 并与太阳仰角 `sunTan` 对比。当太阳落到山壁背后时，直射光柔和衰减，村落与渡轮窗户自动点亮。
5. **5 种电影机位 + 导演模式（Director Mode）**
   - `1` Chase（追尾）、`2` Skim（掠水低空）、`3` Wide（广角全景）、`4` Cockpit（驾驶舱第一人称）、`5` Spray（浮筒贴水视角），按 `C` 进入自动切镜头的导演模式并隐藏 HUD。
6. **机位感知空间音频（Camera-Aware Web Audio）**
   - 原版最惊艳的细节之一：不同机位有独立的声学混音参数！切到 `cockpit` 时，外部世界立刻经过 `950 Hz` 低通滤波模拟机舱隔音，风声截止频率降到 `1600 Hz`（`windCut: 1600`），转为低沉的座舱引擎共鸣；切回 `chase`/`spray` 时则恢复通透的螺旋桨声、高速风噪与附近瀑布的立体声轰鸣。

---

## 二、手把手复刻：核心模块逐层实现

在我们的复刻版 [index.html](./index.html) 中，为了让任何浏览器（无论是否开启 WebGPU）都能秒开并保持 60 FPS，我们采用 **Three.js WebGL2 + 原生 GLSL 着色器 + 原生 Web Audio API**，完整还原了上述全部 6 大系统。

### 第 1 步：蜿蜒峡湾中轴线与冰川 U 型谷高度函数

CPU（放置树木/村庄/瀑布/太阳遮挡计算）和地形网格共用同一套确定性高度函数：

```js
// 蜿蜒峡湾中心线 X(z) 与导数（供飞机自动顺弯道偏航与压坡度）
function fjordCenterX(z) {
  return Math.sin(z * 0.00085) * 260 + Math.sin(z * 0.0021 + 1.3) * 95;
}
function fjordHalfWidth(z) {
  return 125 + Math.sin(z * 0.0014 + 0.7) * 38 + Math.cos(z * 0.0031) * 18;
}

// 冰川 U 型峡湾高度 = 水下河床 + 陡峭岩壁 + 外围高山 + 岭状 FBM 细节
function terrainHeight(x, z) {
  const dist = Math.abs(x - fjordCenterX(z));
  const hw = fjordHalfWidth(z);
  const wallT = smoothstep(hw * 0.72, hw * 1.45, dist);
  const cliffRise = Math.pow(wallT, 1.35) * 290;
  const ridge = 1.0 - Math.abs(fbm(x * 0.0045 + 11.3, z * 0.0045 - 7.1, 4) * 2.0 - 1.0);
  return -22 * (1 - wallT) + cliffRise + smoothstep(hw * 1.2, hw * 4.2, dist) * 260
       + (fbm(x * 0.0022, z * 0.0022, 5) * 185 + ridge * ridge * 170) * smoothstep(hw * 0.68, hw * 1.65, dist);
}
```

### 第 2 步：可循环地形块 + 浮动原点（Floating-Origin）

我们维护一个包含 `NUM_CHUNKS = 10` 个地形块的环形对象池（每块长 320m，总视距 3.2km）。飞机往前飞时，身后的旧区块自动回收到前方重新采样高度、重新散布 `InstancedMesh` 北欧松树、瀑布与沿岸木屋。

每当 `|worldZ - originZ| >= 1200 m` 时执行一次原点重置：

```js
function maybeRebaseOrigin() {
  if (Math.abs(state.worldZ - state.originZ) < REBASE_STEP * 0.75) return;
  const nextOrigin = Math.round(state.worldZ / REBASE_STEP) * REBASE_STEP;
  const delta = nextOrigin - state.originZ;
  state.originZ = nextOrigin;
  atmo.uOriginZ.value = state.originZ; // 水面 Shader 用 worldZ + uOriginZ 保持波纹连续！
  for (const ch of chunks) ch.group.position.z -= delta;
}
```

### 第 3 步：坡度与海拔驱动的峡湾岩壁着色器

无需任何位图纹理，片段着色器利用法线 `N.y`（坡度）与世界高度 `vWorldPos.y` 实现自然地貌分层：
- `h < 7.5 m`：水边深色潮湿花岗岩
- 低坡平缓处（`slope < 0.35` 且 `h < 180 m`）：北欧苔藓与针叶林绿
- 陡峭岩壁：层状灰蓝花岗岩
- 高海拔（`h > 200 m`）：随坡度衰减的冰川积雪
- 远景：与天空地平线同色的指数大气雾 + 贴近水面的谷底薄雾

### 第 4 步：多波叠加 + Schlick 菲涅尔峡湾水面

水面着色器通过 3 组不同方向和频率的噪声梯度求解析法线 `N`，再计算：
1. **菲涅尔反射**：`fresnel = 0.06 + 0.90 * pow(1 - dot(N, V), 4)`，垂直俯视看深青海水，掠角远眺映出金色天空。
2. **太阳碎光路径（Sun Glitter）**：Blinn-Phong 高光 `pow(dot(N, H), 220)` 叠加宽泛柔光，在波浪上拉出波光粼粼的金道。
3. **连续世界坐标**：使用 `vWorldPos.z + uOriginZ` 作为噪声输入，确保原点重置瞬间水波完全无跳变。

### 第 5 步：程序化水上飞机（Seaplane）与顺弯压坡

用基础几何体组装经典北欧水上飞机：红白机身、高单翼与斜撑杆、红绿翼尖航行灯、双浮筒（Pontoons）以及带半透明运动模糊圆盘的旋转螺旋桨。

飞行姿态直接由峡湾中轴线一阶导数 `slope = fjordCenterSlope(worldZ)` 驱动：
- 偏航角 `yaw = -atan(slope)` 自动顺着峡湾弯道转弯
- 滚转角 `bank = clamp(-slope * 1.15 - steer * 0.42, -0.52, 0.52)` 在过弯和按 `A`/`D` 时自然压坡

### 第 6 步：太阳遮挡计算与昼夜灯光联动

```js
function computeSunVisibility(px, py, pz, sunDir) {
  const sunTan = sunDir.y / Math.max(0.001, Math.hypot(sunDir.x, sunDir.z));
  let maxWallTan = -1;
  for (let d = 140; d <= 900; d += 190) {
    const h = terrainHeight(px + sunDir.x * d, pz + sunDir.z * d);
    maxWallTan = Math.max(maxWallTan, (h - py) / d);
  }
  return smoothstep(maxWallTan - 0.02, maxWallTan + 0.06, sunTan);
}
```

当太阳被高耸的峡湾岩壁遮挡或落向暮色时，`sunVis` 平滑降为 0，直射光变暗，而岸边北欧木屋（Steading）与峡湾渡轮的窗户 `windowMat` 自动亮起暖黄灯光。

### 第 7 步：5 机位 + 导演模式 + 机位感知 Web Audio

- **5 机位切换（`1`–`5`）**：平滑插值切换追尾、掠水、广角、驾驶舱、浮筒喷雾视角；按 `C` 开启自动切镜头的导演模式；移动鼠标可自由环顾。
- **声学隔离混音（`VIEW_AUDIO_MIX`）**：
  - 锯齿波 + 三角波模拟星型活塞引擎与螺旋桨谐波，音高随空速 `W`/`S` 实时变化。
  - 带通噪声模拟风声，低通噪声按**飞机与最近瀑布的距离**衰减模拟瀑布轰鸣。
  - 切入 `4` 驾驶舱视角时，`outsideFilter` 瞬间平滑下探到 `950 Hz`，还原真实的舱内闷响感！

---

## 三、操作说明

| 按键 / 操作 | 功能 |
|---|---|
| `1` – `5` | 切换 5 种机位（Chase / Skim / Wide / Cockpit / Spray） |
| `C` | 开启/关闭自动切镜头 **Director 导演模式**（隐藏 HUD） |
| 鼠标移动 | 自由环顾视角 |
| `W` / `S`（或 `↑` / `↓`） | 加速 / 减速（同步影响螺旋桨转速与引擎/风声音高） |
| `A` / `D`（或 `←` / `→`） | 手动左右压坡偏移峡湾航线 |
| `Q` / `E`（或 `R` / `F`） | 爬升 / 下降巡航高度（在 Skim/Spray 低空视角下亦可相对微调） |
| `Space` | 桶滚特技（Barrel Roll，附带短暂速度助推，6s 冷却） |
| `T` | 连续推进昼夜光照相位（每次步进 `+0.18` 周期） |
| `P` / `Esc` | 暂停 / 继续飞行并打开状态弹窗 |
| `M` | 静音 / 取消静音（首次点击或按键激活 Web Audio） |
| HUD `RALLY 90S` | 开启 **90 秒风环竞速模式（Rally）**：穿越峡湾风环累积连击与加时（`+4s`），低空掠水额外加分，成绩自动写入 `localStorage` |

---

## 四、进阶扩展建议

如果你想在这个复刻版上继续升级到接近原版 WebGPU 的电影级质感，可以按以下顺序迭代：
1. **升级到 Three.js WebGPU + TSL**：用 GPU Compute/Vertex 端计算地形，把地形网格细分度提升 4 倍并加入体积云层。
2. **强化尾迹表现（当前已内置浮筒低空水花与翼尖拉烟粒子）**：在现有 `sprayParticles` 基础上，为双浮筒增加连续三角形带状泡沫尾迹（Wake Ribbon）与水面法线涟漪贴图。
3. **多普勒瀑布与海鸥 3D 音频**：用 `StereoPannerNode` / `PannerNode` 跟踪最近 4 座瀑布与盘旋海鸥，加入峡湾岩壁延迟回声（Delay Feedback）。
