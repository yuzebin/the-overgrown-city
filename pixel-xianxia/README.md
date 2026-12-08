# 浮云剑境 · Pixel Xianxia 3D

纯代码生成的像素风 3D 仙侠可玩探索与御剑斩妖游戏，基于 **Three.js (v0.169.0)** 与自定义 **GLSL 着色器** 构建。零外部模型与贴图资源，单个 `index.html` 直接在浏览器中打开即可运行。

## 运行方式

直接用现代浏览器打开 `index.html`，或使用任意静态服务器启动：

```bash
cd /Users/zebin/Zync/prj-ai/new-game/pixel-xianxia
python3 -m http.server 8080
# 然后访问 http://localhost:8080/
```

## 操作指南

| 按键 / 操作 | 功能 |
| :--- | :--- |
| `W` `A` `S` `D` / 方向键 | 移动角色 / 御剑前后左右飞行 |
| 鼠标拖拽 / `Q` `E` | 旋转视角（靠近未激活阵碑时按 `E` 优先激活阵碑） |
| `F` / `Space` | 切换 **御剑飞行** / **踏地漫步**（御剑模式下按住 `Space` 上升，`Shift` / `C` 下降） |
| `J` / 鼠标左键点击 | 释放 **青莲剑气** 斩除魔雾怨灵 |
| `E` | 激活浮岛 **聚灵阵碑** |
| `M` | 静音 / 开启仙侠古筝竹笛背景乐与音效 |
| `P` | 切换像素颗粒度 (`2x` / `3x` / `4x` / 高清关闭) |

## 核心特性

- **像素化后处理管线**：`EffectComposer` + `RenderPixelatedPass`（法线与深度描边增强）+ `UnrealBloomPass`（仙灯、飞剑流光、阵法与剑气泛光）+ `ACESFilmicToneMapping`，并内置无头/低配环境安全降级。
- **自定义 GLSL 仙侠奇观**：青绿朝霞天空穹顶、多层 FBM 翻涌云海平面、银河飞瀑水帘、旋转聚灵阵法与冲天灵柱。
- **五座仙山浮岛**：主岛仙门大殿、桃花岛、飞瀑崖、藏剑台、登仙坛，配浮空索桥、重檐朱漆仙亭、红灯笼、程序化古松与桃花树、漫天飘落花瓣与盘旋仙鹤。
- **程序化 Web Audio**：五声音阶古筝拨弦与竹笛悠扬意境乐、御剑风声、剑气清鸣与阵碑共鸣。
- **无头测试接口**：暴露 `window.__game`（含 `state`、`stepSimulation`、`toggleFlight`、`castSwordQi`、`activateShrine` 等），可直接做自动化全链路验证。
