# Director's Creative Brief — 《新宿决战 · SHINJUKU SHOWDOWN (Continuous Punch Edition)》

> **Pipeline Rule**: Visual-First 7-Stage Production. Clean-room original implementation (zero third-party game code).

## 1. Core Vision & Fantasy
- **One-line Pitch**: A 3D first-person cursed-energy combat sandbox set in a sunlit painted meadow & destructible timber/stone hamlet, where **continuous alternating punches** (via local webcam optical-flow + optional hand landmarks, or mouse/keyboard/touch) charge and unleash Sukuna's & Gojo's 6 signature techniques.
- **Genre & Target Platform**: First-person 3D Action Sandbox / Desktop 16:9 + Mobile Touch & Webcam.
- **Core Loop**: Select Sukuna or Gojo (`Q` wheel or `1–6`) → throw rhythmic continuous punches (`Left Click` / `J` & `L` / Webcam punches) → each punch fires kinetic shockwaves & builds combo charge → hitting peak cadence triggers **Black Flash** → final punch unleashes technique finisher (`解`, `伏魔御厨子`, `苍`, `赫`, `茈`, `无量空处`) that slices, pulls, craters, or freezes the village → `R` restores the entire hamlet instantly.
- **Controls**:
  - **Punching**: `Left Click` (auto-alternates L/R), `Right Click` (R cross), `J` (Left fist) / `L` (Right fist), or **Webcam Continuous Punching**.
  - **Movement**: `WASD` move, `Shift` sprint/dash, `Space` jump & double-jump, `Mouse` look (pointer lock or drag).
  - **Techniques**: `1–6` or Scroll Wheel, Hold `Q` Character Wheel (宿傩 / 五条悟), `R` restore world, `K` tutorial toggle, `N` skip lesson step, `M` sound toggle.

## 2. Visual Benchmark — 3–5 Reference Games
| Reference Game | What to Learn (Hierarchy / Lighting / Material / UI / Feel) | Concrete Rule Extracted | What NOT to Copy |
|---|---|---|---|
| 1. *Shinjuku Showdown / Small Magic* | Painted rolling poppy meadow, destructible stone keep & village, dramatic sky-piercing Hollow Purple beam pillar with concentric violet rings | Keep grassy terrain sweeping & readable with clustered red poppies; destructible masonry & half-timber village at clear focal sightlines | Do NOT copy fiddly static hand mudra recognition that drops tracking; replace with continuous punch rhythm |
| 2. *The Legend of Zelda: Breath of the Wild* | Golden-hour grass lit from tip to root vs cool teal canopy shadows; uncluttered spatial HUD | Use sunlit olive-emerald grass blades swaying in directional wind waves and keep ≥ 65% central screen free of chrome | Avoid muddy desaturation or heavy realistic foliage noise |
| 3. *Jujutsu Kaisen (Anime)* | Distinct cursed-energy signatures (Crimson slashes, Azure pull, Scarlet beam, Hollow Violet fusion, Void starfield) & Black Flash spatial distortion | Give each of the 6 techniques unique GLSL sky/aura shaders + crisp Black Flash jagged crimson-black lightning arcs | Avoid muddying technique colors together with generic white bloom |
| 4. *Ghostwire: Tokyo / Superhot* | Expressive first-person hands/fists in foreground reacting to every micro-action with snappy recoil & tactile impact | Keep 3D sculpted Left/Right fists grounded at lower corners with crisp knuckle wraps, energy veins, and 55ms thrust snap | Avoid oversized bulky gloves blocking the center reticle |

## 3. Visual Style Bible & Unified 4-Surface Design Language
- **Overall Art Style**: Stylized painterly 3D diorama with selective ACESFilmic HDR bloom, crisp procedural PBR textures, and luminous cursed-energy shaders.
- **Camera & Perspective**: First-person 72° FOV (`PerspectiveCamera`), smooth punch kick & sprint FOV widen.
- **Lighting & Material Rules**:
  - Golden-hour directional sun (`2048×2048` PCFSoftShadowMap) + sky/grass Hemisphere fill + dynamic cursed-energy PointLight attached near fists/impact bursts.
  - Procedural 512px Canvas textures (`map + bumpMap`) for limestone masonry, half-timber plaster, terracotta roof tiles, bark, and glowing rune seals.
- **60/30/10 Color Palette**:
  - **60% Dominant / Ground**: Meadow `#5c8a42` / `#7ea64b`, warm dirt path `#8f7254`, twilight horizon `#e8a87c` → `#6d5b7e`.
  - **30% Structural / Midground**: Keep limestone `#8c877d`, cottage plaster `#dfd5c2`, terracotta `#a84b36`, deep canopy `#2b4c42`.
  - **10% Accent / Interactive Focal**: Sukuna Crimson `#ff2e3d`, Gojo Azure `#2ea8ff`, Scarlet `#ff4832`, Hollow Violet `#b55cff`, Void Cyan `#d8f3ff`, Parchment Gold UI hairline `#f1d9a4`.

### 3a. 4-Surface Design Language Matrix
| Surface | Silhouette & Proportions | Material & Texture | Light & Contact Shadow | Accent & Restraint |
|---|---|---|---|---|
| **角色 (First-Person Fists)** | Compact sculpted forearms, knuckle guards, thumb & palm | Dark slate fabric sleeve, parchment wrist wraps, emissive energy veins | Directional sun + subtle rim + fist PointLight glow | Technique-tinted aura shell; stays in bottom-left/right 18% corners |
| **道具 (Keep, Cottages, Trees, Boulders)** | Clear 2.5m-4m cottage silhouette, 14m watchtower keep, multi-lobe trees | Procedural masonry, half-timber plaster, terracotta, bark | Crisp cast & self shadows; grass blades fade darker at root | Zero neon outlines on buildings; contrast comes from light & roof color |
| **场景 (Meadow, Stream, Sky)** | Rolling hills with northern ridge, meandering stream, winding dirt path | Vertex-colored terrain + custom animated water shader + wind grass shader | Real-time terrain deformation craters & smoldering Cleave scars | Poppies punctuate grass cleanly without visual noise |
| **按钮与 UI (HUD & Panels)** | Compact obsidian capsules with `1px` parchment-gold hairline `#f1d9a4` | Translucent `#0e091a` obsidian glass + `backdrop-filter: blur` | Soft drop shadow separating HUD from bright grass | Only active technique pill & combo arc illuminate; center ≥ 65% clear |

### 3b. Concrete Design Directives（四维可执行指令）
- **层次感 (Hierarchy & Depth)**: 远景雾效与起伏北山拉开纵深，风吹草丛根部压暗、草尖受光，建筑投影与水面 Fresnel 反射清晰区分前中后景。
- **留白 (Whitespace & Breathing Room)**: 中央视野 ≥ 65% 完全净空；仅保留左下/右下双拳、底中紧凑 6 招技能条与出拳连击环、右上教学卡（可按 `K` 隐藏）和左上极简状态条。
- **强反馈 (Tactile Micro-Feedback)**: 每次单拳出击 55ms 疾刺 + 35ms 停顿帧 + 拳风冲击锥 + 火花 + 镜头微踢 + Web Audio 合成拳风重击；节拍命中「黑闪」触发黑白红锯齿闪电、短时顿帧与重低音落雷；六大终结技各有专属天象/神龛/引力/光柱/时停。
- **克制 (Restraint)**: 全屏 selective bloom 阈值设为 `0.78` 仅让真正高能术式与能量核心发光，草地与建筑绝不过曝泛白；无摄像头弹窗阻塞，标题界面直接悬浮于实机草地村庄镜头上。

## 4. Precision & Spatial Blueprint
- **Terrain & Hamlet Bounds**: `200m × 200m` continuous valley terrain (`112×112` grid), player spawn `(0, y, 22)` facing north toward the central Stone Watchtower `(0, y, -6)` flanked by 4 timber cottages and winding stream.
- **Punch Combo Constants**:
  - `cleave` (3 punches), `domain` (6 punches), `blue` (4 punches), `red` (4 punches), `purple` (6 punches), `void` (6 punches).
  - Black Flash cadence window: `0.14s <= Δt <= 0.52s` between consecutive punches; finisher at ≥ 2 cadence hits triggers Black Flash (`1.45×` blast impulse).
- **Debris & VFX Caps**: Rigid-body debris pool capped at `260` active blocks with terrain collision bounce & sleep settle; grass blades `11,000` instanced + `850` flowers.

## 5. Key Interaction Micro-Feedback & Audio Matrix
| Interaction Event | Motion / Easing | Particle / Shader VFX | Web Audio (`SoundEngine`) | Restraint Cap |
|---|---|---|---|---|
| **UI Button Press** | `scale(0.96)` + `1px` sink, `120ms` release spring | Gold hairline brighten | `playUiTap()` crisp chime | No idle pulsing buttons |
| **Single Jab / Cross** | `55ms` snap thrust + inward twist, `180ms` spring return | Forward shock-cone + sparks + fist light flash | `playPunch(isRight, chargeRatio)` filtered noise whoosh + sub thump | Subtle 0.16° cam kick |
| **Black Flash Finisher** | `55ms` hitstop + stronger directional recoil | Radial jagged black-crimson SVG/Canvas lightning + shock ring | `playBlackFlash()` crisp crack + sub thunder drop | Triggered strictly by rhythm cadence |
| **6 Technique Finishers** | Dual-fist cross thrust / upward domain slam | Cleave X-slash + rift, 3D Shrine + storm, Blue implosion, Red beam + crater, Purple sky-pillar + rings, Void starfield freeze | Distinct per-technique synthesized SFX + dynamic compression | Auto-expires cleanly; `R` restores world |

## 6. Visual Acceptance Gate Checklist
- [x] Title screen renders live orbiting meadow & watchtower (no blank dark card)
- [ ] Uncluttered HUD & tactile fist scale verified at `1280×720`
- [ ] Continuous punches fire projectiles, cleave/crater terrain, scatter tower & cottage blocks
- [ ] Malevolent Shrine 3D hall rises beneath player & slashes village
- [ ] Hollow Purple sky-pillar + concentric violet sky rings visibly transform sky
- [ ] Unlimited Void starry cosmos freezes active debris mid-air
- [ ] `R` resets terrain & all village blocks back to intact baseline with 0 console/WebGL errors
