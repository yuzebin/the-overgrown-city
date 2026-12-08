# STATUS.md — Emberwick 施工进度备忘录

- **当前阶段**：DONE（v1.0.0 全量完成并已收入根目录 21 游戏藏馆）
- **验证状态**：`node emberwick/tools/roomcheck.mjs` 全部通过（7 间房连通性 + 复活点距荆棘 >= 3 格 + 钩爪 + 点灯 + Boss 通关）
- **已修复缺陷**：Room 4 顶部通道原误用 `^` 导致与荆棘字符冲突，已被 `roomcheck.mjs` 捕获并修复为 `.`
