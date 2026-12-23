# Director's Creative Brief — 《悬崖要塞 · Crimson Cliff Siege》

> **Pipeline Rule**: Visual-First 7-Stage 规范。本文件锁定风格、60/30/10 配色、四位一体设计语言、空间蓝图常量与验收门禁，在编写主游戏逻辑前定稿。

## 1. Core Vision & Fantasy
- **One-line Pitch**: 守住海岸峭壁上的石砌长桥，滑动蓝铁轮炮向黄金多管火箭台、黄色 **`×3 → ×99`** 倍率门与 **290** 巨型蓝金复合炮台输送蓝兵，击溃如潮水般沿 S 型峡谷俯冲而下的猩红大军。
- **Genre & Target Platform**: 3D 竖屏（9:16）塔防射击 / 兵潮倍率防守（移动端触控拖拽 + 桌面键盘/鼠标，内嵌 9:16 金属框视窗）。
- **Core Loop** (30-second playable loop):
  1. 左右滑动蓝铁轮炮持续射出蓝兵（并蓄力发射重甲蓝巨人）。
  2. 先向左侧 **`10`** 黄金火箭台灌注蓝兵，数秒内解锁自动齐射，迅速稳住桥头。
  3. 穿过中央黄色倍率门（`×3 → ×5 → ×10`，狂热状态飙升 **`×99`**）向 S 型峡谷倾泻蓝色兵海，或借过桥 **`×2`** 战术浮门倍增火力。
  4. 把富余蓝兵与倍增兵流灌入右侧 **`290`** 巨型蜂巢蓝金炮台，看着金蓝炮管一根根飞溅金屑拼装完成并觉醒毁灭级饱和轰炸。
- **Controls**: 任意位置水平拖拽 / 鼠标移动 / `A D` `← →` 移动蓝炮；`Space` / 按钮触发 **`×99` 狂热**；`P` / `Esc` 暂停；`M` 静音。

## 2. Visual Benchmark — 4 Reference Games

| Reference Game | What to Learn (Hierarchy / Lighting / Material / UI / Feel) | Concrete Rule Extracted | What NOT to Copy |
|---|---|---|---|
| 1. *Mob Control* | 清晰易读的红蓝兵潮剪影与高对比黄色倍率门 | 士兵简化为高可读块面人形，倍率门用亮黄门框 + 白字黑描边粗数字 | 廉价塑料高光地面、弹窗式广告轰炸界面 |
| 2. *Kingdom Rush* | 暖日微缩沙盘质感与粗壮玩具级比例 | 炮台、沙袋、木栅栏均做倒角加厚，营造坚实的手办级体量 | 过度繁复的 2D 贴纸装饰 |
| 3. *Bad North* | 干净的海岸悬崖垂直分层与海面冷暖衬托 | 垂直岩壁做竖向裂纹层理，顶缘覆以橄榄绿苔草，两侧露青蓝海面退远 | 阴冷灰暗色调与低对比士兵 |
| 4. *Boom Beach* | 阳光沙滩土路、沙袋阵地与黄铜重火力 | 桥面铺暖灰混凝土板并点缀米黄沙袋堆，炮台采用拉丝赤金 + 钴蓝炮管 | 过密的基地建造菜单与多行资源条 |

## 3. Visual Style Bible & Unified 4-Surface Design Language
- **Overall Art Style**: 阳光海岸微缩战争沙盘（Sunlit Coastal Diorama），Three.js `ACESFilmicToneMapping` + 柔和平行日光投影 + 512px 程序化 PBR 纹理（`map + bumpMap + roughnessMap`）。
- **Camera & Perspective**: 后上方约 52° 高角度 3/4 俯视追尾视角，稳固呈现顶部猩红兵海高原、左侧 S 型峡谷土路、桥头三座防御工位与前方桥面轮炮。
- **Lighting & Material Rules**:
  - 主光：右上前方暖白日光（`#fff3dc`, intensity `2.1`），投射柔和 PCF 阴影。
  - 辅光：半球光（天空冷青 `#a6d4e6` / 地面暖褐 `#7d6a54`, intensity `0.95`）+ 左侧海风微冷轮廓补光。
  - 雾效：远景浅海雾（`#a8c8cf`）自然柔化高原尽头，强化纵深。
- **60/30/10 Color Palette**:
  - **60% Dominant / Ground**: 暖灰混凝土桥面 `#b7b5b0`、峡谷沙土路 `#c5b28f`、分层石灰岩崖壁 `#7f786b`、海岸青蓝海水 `#3e7482`。
  - **30% Structural / Midground**: 栅栏与炮架深木 `#5e4028`、米黄麻布沙袋 `#d5c098`、崖顶苔藓绿 `#697d4b`、炮身钢蓝灰 `#4b647d`。
  - **10% Accent / Interactive Focal**: 猩红敌潮 `#d62828`、钴蓝守军 `#2575fc`、倍率门亮黄 `#f8d828`、炮台拉丝赤金 `#eab338`。

### 3a. 4-Surface Design Language Matrix（角色 / 道具 / 场景 / 按钮四位一体）
| Surface | Silhouette & Proportions | Material & Texture | Light & Contact Shadow | Accent & Restraint |
|---|---|---|---|---|
| **角色 (Characters)** | 粗壮块面人形（头肩躯干分明）；巨人带肩甲/角盔 | 微哑光涂装塑料木偶感（roughness `0.58`） | 脚下柔和压暗接触阴影与日光高光面 | 严格蓝守红攻，禁止混入杂色霓虹 |
| **道具 (Props & Items)** | 蜂巢多管炮台、木桩围栏、鼓胀米黄沙袋、亮黄门框 | 拉丝金金属（metalness `0.78`）+ 粗木纹 + 麻布编织凹凸 | 清晰投射阴影，拼装时爆出金屑与硬币 | 高亮黄仅用于倍率门与炮台金属 |
| **场景 (Scenes & Terrain)** | 高原 + 陡峭垂直岩壁 + S 型下坡沙路 + 两侧青蓝海面 | 512px 混凝土接缝、竖向岩石层理、流动红海微粒贴图 | 暖日光斜射凸显岩壁沟壑与沙路弯道坡度 | 地面刻意低饱和，衬托红蓝兵潮 |
| **按钮与 UI (Buttons & HUD)** | 圆角倒角黄铜/石板风胶囊与大号黑描边数字牌 | 半透深岩板底（`rgba(18,26,34,0.68)`）+ 金色细边 | 按压 `scale(0.95)` + 下沉阴影收紧 | 顶部 HUD ≤ 7% 视口，无冗余长文案 |

### 3b. Concrete Design Directives（4 维可执行指令）
- **层次感 (Hierarchy & Depth)**: 桥面混凝土与沙路压低饱和度衬托红蓝高对比士兵；悬崖采用垂直暗面拉深立体落差；两侧露出低饱和青蓝海水并叠加淡海雾；远端红海高原使用密集流动颗粒纹理与起伏波纹制造“十万大军压境”的压迫感。
- **留白 (Whitespace & Breathing Room)**: 顶部 HUD 收敛为单行紧凑条（高度 ≤ 7% 视口），底部仅留一条窄狂热/巨人蓄力槽，屏幕中央 78% 以上保持无遮挡视野；删除一切教学小作文与多级常驻图标。
- **强反馈 (Tactile Micro-Feedback)**:
  - 蓝炮发射：炮管弹簧后坐 + 炮口烟团 + 车轮随横向移动旋转 + 低沉闷响。
  - 过门倍增：黄门弹性缩放闪烁 + 升调竖琴/铃音琶音 + 蓝兵扇形喷射。
  - 灌注 `10` / `290`：金属叮当音 + 炮台微弹 + 金屑/金币四溅；归零解锁触发 `70ms` 顿帧、铜管和弦、冲击波环与炮管旋转升空。
  - 火箭轰炸：橘金爆球 + 碎块飞散 + 衰减微震屏。
- **克制 (Restraint — What NOT to Add)**: 禁止无源头全屏霓虹泛光；禁止未激活按钮常驻呼吸闪烁；禁止多弹框打断战斗节奏；高饱和红/蓝/黄/金严格留给核心战斗对象与反馈节点。
- **Forbidden Visuals**: 禁止素模无纹理灰块、禁止数字牌被炮管遮挡或插进地面、禁止 S 型土路与崖体 Z-fighting 闪烁。

## 4. Precision & Spatial Blueprint (Code-Owned)
- 全部坐标与校验逻辑由 [generate_blueprint.py](./generate_blueprint.py) 导出至 [map_blueprint.json](./blueprint/map_blueprint.json)：
  - 桥面甲板：`x ∈ [-6.8, 6.8]`，`z ∈ [-4.2, 13.5]`，`y = 0`
  - 蓝炮滑轨：`z = 9.6`，`x ∈ [-5.1, 5.1]`
  - 三大前线工位（`z = -3.3`）：左 `10` 黄金火箭台（`x = -4.25, w = 3.2`）、中 `×3→×99` 黄门（`x = -0.35, w = 3.4`）、右 `290` 巨型蓝金炮台（`x = +3.65, w = 3.6`）
  - S 型峡谷道路：由高位猩红高原入口 `(-1.6, 11.2, -25.0)` 经 `(+1.8, 7.6, -18.5)` → `(-5.4, 3.8, -11.5)` → `(-2.2, 0.12, -4.4)` 顺畅衔接至桥头左中位置。

## 5. Standalone Core Asset Manifest (Zero-Key Procedural PBR Mode)
| Asset ID | Surface | Spec | Status | Notes |
|---|---|---|---|---|
| `tex_cliffRock` | Terrain | 512×512 map+bump+rough | [ ] In Scene | 竖向分层石灰岩与裂缝 |
| `tex_sandTrail` | Terrain | 512×512 map+bump | [ ] In Scene | 压实沙土颗粒与微车辙 |
| `tex_concreteDeck` | Terrain | 512×512 map+bump+rough | [ ] In Scene | 暖灰拼接石板与风化斑点 |
| `tex_woodPlank` | Props | 512×512 map+bump | [ ] In Scene | 深褐木栅栏与轮炮木架 |
| `tex_sandbagCloth` | Props | 512×512 map+bump | [ ] In Scene | 编织米黄麻袋与缝线 |
| `tex_goldMetal` | Props | 512×512 map+bump+rough | [ ] In Scene | 拉丝赤金金属纹理 |
| `tex_crimsonSea` | Characters | 512×512 animated UV | [ ] In Scene | 高原无边赤潮红兵海纹理 |
| `tex_oceanWater` | Terrain | 512×512 animated bump | [ ] In Scene | 海岸青蓝波纹高光 |

## 6. Key Interaction Micro-Feedback & Audio Matrix
| Event | Motion / Easing | Particle VFX | Web Audio ID |
|---|---|---|---|
| **UI 按钮点击** | `scale(0.95)` + `2px` 下沉 | 轻微金辉 | `ui_tap` |
| **蓝炮射击** | 炮管后坐弹簧回位 + 轮转 | 白色炮口烟团 | `cannon_fire` |
| **蓝兵过门倍增** | 黄门弹跳发光脉冲 | 金色闪光幕帘 | `gate_multiply` |
| **炮台灌注计数** | 炮台微弹 + 进度拼装 | 飞溅金屑 + 跳动金币 | `turret_feed` |
| **炮台解锁觉醒** | `70ms` 顿帧 + 旋转升起 | 金色冲击环 + 礼花碎屑 | `turret_unlock` |
| **火箭命中敌潮** | 衰减微震屏 | 橘金爆球 + 飞散碎块 | `rocket_boom` |
| **红蓝短兵相接** | 受击缩放闪烁 | 红蓝微碎粒 | `clash_pop` |
| **胜负结算** | 慢镜收尾 + 柔和浮层 | 胜利金雨 | `victory_fanfare` / `defeat_horn` |

## 7. Vertical-Slice & Visual Acceptance Gate
- [ ] `generate_blueprint.py` 自动化校验通过（`BLUEPRINT OK`）
- [ ] 无头 Chrome 验证 `window.__game` 状态机：`10` 炮台可解锁、中央黄门倍增蓝兵、`290` 巨炮递减并可觉醒、零 console/WebGL 错误
- [ ] 四张实机截图目检达标：标题页、Stage 1 常态交锋、`×99` 狂热 + `290` 巨炮爆发高潮、桌面 `1280×800` 9:16 框体展示
