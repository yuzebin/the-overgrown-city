# AndThereWasLight · 创世微光

> 全 3D 模型实时渲染像素风 × 肉鸽造景上帝模拟器（Three.js 单文件零依赖）

## 快速开始
直接在现代浏览器打开 [`index.html`](./index.html)（或使用任意本地静态服务器如 `npx serve .` / `python3 -m http.server` 访问）即可运行。

## 核心特色
- **3D 渲染像素风 + 泛光**：基于 Three.js `EffectComposer` + `RenderPixelatedPass`（`pixelSize=3`、法线与深度边缘强化）+ `UnrealBloomPass` + `ACESFilmicToneMapping`，并在不支持的后处理环境下安全降级。
- **动态双视角无缝切换**：缩放镜头时自动在远景高角俯视大地图（`MAP VIEW`）与近景低角度 3D 微缩箱庭（`DIORAMA VIEW`）之间平滑插值 FOV 与俯仰角。
- **四大生态与自动地形拼接**：中世纪绿地（Meadow）、雪山冰原（Snowpeak）、黄金沙漠（Desert）、海盗湾（Pirate），放置后自动拼接石板小径、海岸浪花与木栈桥。
- **实时昼夜循环与 3D 像素小村民**：太阳升落驱动光照、星空与村屋暖窗灯火；小村民白天在岛上漫步劳作，入夜后小跑归家，黎明再度出门。
- **肉鸽手牌与协同连击**：3 张手牌可旋转/刷新，相邻同生态或互补生态触发连击积分，16 板块达成创世通关并支持无限自由造景。
- **程序化 Web Audio 音效**：内置五声音阶创世竖琴/木琴落块音效、光柱共鸣与昼夜微风氛围。

## 操作指南
| 按键 / 交互 | 功能 |
| :--- | :--- |
| **左键点击高亮槽位** | 放置当前选中的地貌板块 |
| **滚轮 / `+` / `-` / 视角按钮** | 缩放并在 `MAP VIEW` 与 `DIORAMA VIEW` 之间平滑切换 |
| **右键拖动 / `WASD` / 方向键** | 平移世界视角焦点 |
| **`Q` / `E`** | 旋转视角方位角 |
| **`1` / `2` / `3`** | 选择底部第 1 / 2 / 3 张地貌手牌 |
| **`R`** | 逆时针旋转当前板块 90° |
| **`F`** | 刷新手牌（消耗 1 次重抽） |
| **`H` / `Esc`** | 切换 / 退出纯享观景模式 |
| **`Space`** | 镜头重置回创世起点岛 |
| **时间快捷按钮** | 切换昼夜暂停/继续或跳转黎明/白昼/黄昏/深夜 |

## 自动化验证接口
运行时暴露 `window.__game`，包含：
- `state`：完整游戏状态（分数、板块数、世界等级、手牌、缩放值、视角模式、昼夜阶段、村民总数与归家数等）
- `selectCard(index)` / `rotateSelection()` / `rerollHand()`
- `placeTile(gx, gz, cardIndex?, rotation?)`
- `setZoom(zoomT)` / `setDayTime(t)`
- `setPhotoMode(enabled)` / `togglePhotoMode()`
- `stepSimulation(dt)`
