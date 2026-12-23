# 悬崖要塞 · Crimson Cliff Siege

复刻经典 3D 竖屏「峭壁 S 型峡谷兵潮 + `10` / `×99` / `290` 复合炮台防守」玩法：基于 Three.js `0.169.0` 零外部素材构建，配备 512px 程序化 PBR 贴图、`InstancedMesh` 千人同屏渲染与分层 Web Audio 合成音效。

## 本地运行
```bash
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/fortress-siege/index.html
```

## 操作方式
- **移动端 / 鼠标**：在画面任意位置左右拖拽滑动蓝铁轮炮，自动连发蓝兵。
- **桌面键盘**：`A / D` 或 `← / →` 左右移动，`Space` 触发满槽 **`×99` 狂热**，`P / Esc` 暂停，`M` 开关音效。

## 核心玩法与特色
- **三大桥头工位**：
  - 左侧 **`10` 黄金多管火箭台**：投入少量蓝兵即可快速解锁自动火箭齐射（后续升阶提升火力）。
  - 中央 **`×3 → ×5 → ×10 → ×99` 黄色倍率门**：蓝兵穿过即倍增反推 S 型峡谷；狂热期间飙升 **`×99`** 并召唤重甲蓝巨人突破赤潮。
  - 右侧 **`290` 巨型蓝金蜂巢炮台**：随灌注进度逐根拼装金蓝双层炮管并溅射金屑金币，归零觉醒毁灭级饱和轰炸。
- **过桥战术浮门 (`×2`)**：在桥面横向往复移动，提前倍增射击流以加速填充 `290` 巨炮或突破防线。
- **关卡设计**：`1 · 断崖长桥` → `2 · 双峡险关` → `3 · 赤潮总攻`（含猩红巨兽）→ **`无尽守城`**（自动记录 `localStorage` 最高击破数 `fortress_best_kills`）。

## 美术与蓝图
- 设计简报：[pipeline/director_brief.md](./pipeline/director_brief.md)
- 空间蓝图脚本：[pipeline/generate_blueprint.py](./pipeline/generate_blueprint.py) → [pipeline/blueprint/map_blueprint.json](./pipeline/blueprint/map_blueprint.json)
