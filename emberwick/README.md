# EMBERWICK · 余烬之灯

致敬 Shikhar（`xikhar.github.io/emberwick-demo/`）的零精灵图、纯代码骨骼与实时动态暖光类银河战士恶魔城游戏，严格按文章总结的 4 招方法论构建（`WORLD.md` → ASCII 房间蓝图 → 2-Bone IK + Verlet 物理 → `tools/roomcheck.mjs` 自动验关）。

## 运行方式

直接用现代浏览器打开 [index.html](./index.html) 即可游玩。

## 操作方式

| 动作 | 按键 |
|---|---|
| 奔跑 | `A` / `D` 或 `←` / `→` |
| 跳跃（土狼时间 + 变高跳） | `Space` / `W` / `↑` |
| 三段余烬挥砍 / 点亮路灯 | `J` / `Z` / 鼠标左键 |
| 空中下劈弹跳（Pogo） | 空中按住 `S` / `↓` + 攻击键 |
| 余烬剑气（蓄满余烬槽释放） | `E` / `U` |
| 锁链钩爪摆荡 | `K` / `X` / 鼠标右键 |
| 暗影冲刺（无敌帧） | `Shift` / `L` |
| 静音 | `M` |

## 工程产物与自动验关

- [WORLD.md](./WORLD.md) — 世界观、7 间连通房间拓扑、锈铁色板与物理常量
- [STATUS.md](./STATUS.md) / [CHANGELOG.md](./CHANGELOG.md) — 抗失忆进度备忘录与变更日志
- [tools/roomcheck.mjs](./tools/roomcheck.mjs) — 运行 `node emberwick/tools/roomcheck.mjs` 自动校验 7 房连通性、复活点距荆棘 ≥ 3 格、钩爪、点灯与 Boss 通关
