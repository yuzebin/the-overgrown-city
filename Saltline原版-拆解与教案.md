# Saltline（原版）· 拆解与教案（浏览器 3D FPS 撤离射击）

> **游玩地址**：https://saltlinegame.pro/play （免登录，首次加载 30–90 秒，需联网）
> **作者**：Felix Rieseberg（Anthropic 工程师）。作者原始 artifact：https://claude.ai/artifact/BGY1SztrAYcJQHSsnHHGmp ；纯 AI 一次性生成版：https://claude.ai/artifact/2UXyB49DrVHFfhTMdNDFTA
> **出身**（据托管站文章转述，未独立核实）：2026-11-09，Felix 用一条提示让 Claude Fable 5.2 自主运行约 8 小时，模型、贴图、音效全部由模型生成；作者披露约 270 万输出 token、4.45 亿输入 token、约 550 美元。发布后作者又花约 2 小时做了打磨。
> **托管说明**：saltlinegame.pro 是粉丝自建的非官方站，站点声明与作者和 Anthropic 无关联。对外宣传时请写明原作者。
> **与"几猫"的关系**：此前收录的"几猫3A大作 V1"是同一款游戏的中文换皮副本（同场景、同任务、同敌人），已停用并移入 `archived/`。

---

## 一、玩法规格

### 已在原版标题页核实（2026-11-24）

| 项目 | 内容 |
|---|---|
| 标题 | SALTLINE · PORT AUTHORITY BREACH UNIT · SALTLINE TERMINAL 05:42 |
| 一句话目标 | "The port's security net has gone feral. Cut its three uplinks. Reach the boat." |
| 模式 | **Mission**（剧情：切断三个中继并登船，约 5 分钟）/ **Holdout**（无尽波次） |
| 难度 | Standard / Hard / Brutal（默认 Hard） |
| 入口按钮 | DEPLOY / SETTINGS / CONTROLS |
| 键鼠 | WASD 移动 · 鼠标视角 · 左键射击 · 右键瞄准 · R 换弹 · Q 副武器 · E 切中继 · 空格跳 · Shift 冲刺 · C 蹲 · Esc 暂停 |
| 手柄 | 摇杆移动/视角 · RT 射击 · LT 瞄准 · X 换弹/切中继 · Y 副武器 · A 出击 |
| 触屏 | 左拇指移动 · 右拇指视角 · 射击/瞄准/换弹/跳跃为屏幕按钮 |
| HUD 元素 | 罗盘方位、OBJECTIVE、RELAYS 0/3、VITALS 100 |
| 技术说明（页内原文） | "Every surface, machine and sound is generated in your browser. Nothing is downloaded." |

### 沿自几猫副本的代码分析，原版待逐项核对

以下来自对几猫副本的字符串考古，几猫是同一游戏的中文换皮，大概率一致，但上课引用前请在原版里实地确认：

- 三处中继的位置命名（堆场 / 仓库 / 码头）与"按住 E 切断"
- 武器：步枪 + 副武器；**弱点命中**加成
- 敌人三类：飞鸥（空中）/ 猎犬（快速）/ 守卫（重甲）——托管站文章只提到 Gulls 和 Hounds 两类
- 行动简报统计：评级、用时、命中率、摧毁数、重试次数
- 设置项：画质分档、灵敏度、反转 Y 轴
- 环境文字：集装箱铭牌（最大总重、检验编号）、气瓶分类（乙炔/氧气/氩气/丙烷）、安全标语

## 二、在教学体系中的位置

| 梯度 | 游戏 | 能力 |
|---|---|---|
| 毕设级 | **Saltline 原版** | 3D 引擎 × 完整产品流程 × 多端输入 |

**三种课堂用法**：

1. **开课演示**：第一节课演示"这是 AI 用八小时做出来的 3D 射击游戏"——画面和完成度本身就是说服力。演示前先讲清出处（作者、模型、自主运行时长、成本），这比"国产自研"之类的说法站得住。
2. **产品流程拆解课**：让学生不玩游戏，只把标题页的每一个选项走一遍——模式、难度、设置、操作说明——数一数开局前就做了多少个决策点。
3. **讨论课：自主运行的代价**：约 8 小时、4.45 亿输入 token、约 550 美元换一款 5 分钟的游戏。值不值？和"人指挥 AI 分步做"比，各自的产出和质量如何？

## 三、与自研作品的关系

- Saltline 是**引用作品**，不改动、不二次分发，只做研究与展示。
- 宣传物料中使用其画面时注明"Saltline, by Felix Rieseberg, built with Claude Fable 5.2"。

## 四、运行备注

- 直接在网页里玩，无需下载或登录；首次加载要等它现场生成全部资产（30–90 秒）。
- 课堂演示请提前打开页面预热，不要当着学生现场等首屏。
- 依赖第三方粉丝站点的可用性；若站点失效，改用作者的 claude.ai artifact 链接。
