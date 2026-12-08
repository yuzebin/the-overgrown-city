# INSIDE · 暗影逃亡 (INSIDE: THE CHASE)

致敬 Playdead 经典作品 **《INSIDE》** 的 2.5D 暗黑电影氛围潜行追逐逃亡游戏。零外部依赖，单文件 HTML5 Canvas + 程序化 2-Bone IK 骨骼 + 体积光束 + Web Audio 窒息声景。

## 运行方式

直接用现代浏览器打开 [index.html](./index.html) 即可游玩，无需构建或启动服务器。

## 操作方式

| 动作 | 按键 |
|---|---|
| 奔跑 | `A` / `D` 或 `←` / `→` |
| 跳跃 / 翻越 | `Space`、`W` 或 `↑` |
| 滑铲（奔跑中）/ 屏息下蹲（掩体后） | `S`、`↓` 或 `Shift` |
| 推动木箱 | 贴近木箱按方向键（或 `E`） |
| 从最近检查点重来 | `R` |
| 静音切换 | `M` |

（移动端自动显示底部半透明触控按键。）

## 4 幕窒息追逐流程

1. **ACT 1 · 迷雾林地**：暴雨夜被搜捕卡车大灯与追兵手电紧咬，需在灌木后屏息潜伏、滑铲钻铁网并推箱翻越围墙。
2. **ACT 2 · 恶犬泥沼**：两只机械项圈恶犬出笼狂追，在浅水减速区与连续障碍之间精准起跳与滑铲，冲过铁门甩开追杀。
3. **ACT 3 · 探照警戒区**：双塔旋转体积探照灯来回扫射，暴露超过 `0.58s` 将触发激光锁定与麻醉枪击倒，需借掩体与可移动推箱卡节奏潜行。
4. **ACT 4 · 绝命闸门**：警报拉响、厚重防爆钢门缓缓下落、身后恶犬再次扑来，必须在闭合前全速滑铲钻出安全通道。

## 管线产物（`ai-game-pipeline`）

- [pipeline/director_brief.md](./pipeline/director_brief.md) — 导演创作说明与精确物理参数
- [pipeline/generate_blueprint.py](./pipeline/generate_blueprint.py) — 代码先行关卡蓝图生成与物理可达性自动校验（产出 `map_blueprint.json` 与 `map_guide.png`）
- [pipeline/verify_sprites.py](./pipeline/verify_sprites.py) — 角色/恶犬/追兵脚部锚点零漂移校验（产出 `sprites.json`）
