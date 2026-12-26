# HOLLOWCORE（基于 `kevintngo/hollowcore` 深度复刻版）

> *Rin goes nine floors down under a drowned city to shut off its core, with an operator on the radio.*

严格对照原作仓库 [kevintngo/hollowcore](https://github.com/kevintngo/hollowcore) 的 90s 赛博动漫设定、武器数值、6 大区域、多房间探索地下城与任务机制复刻的零依赖单文件网页版。

## 运行方式

直接用现代浏览器打开 [index.html](./index.html) 即可游玩，无需构建或启动服务器。

## 操作方式

| 动作 | 键鼠 |
|---|---|
| 移动 | `W A S D` / 方向键 |
| 瞄准射击 | 鼠标移动 + 左键 |
| 切换 4 把枪械 | `1` HORNET / `2` KESTREL / `3` BREAKER / `4` LANCE 或滚轮 |
| 无敌翻滚 / 擦弹 | `Space` / `Shift` / 鼠标右键（翻滚擦过敌弹触发 `GRAZE` 慢放、回复 25% 弹匣与 `+18%` 超载） |
| 技能与超载 | `Q` ARC 电弧链 · `E` / 中键 FLARE 烈焰 · `F` OVERDRIVE 清屏 |
| 换弹 / 完美换弹 / 静音 | `R`（换弹读条进入金色区间再按 `R` 或点击左键触发 `PERFECT RELOAD!` 35% 增伤弹匣）/ `M` 静音 |

## 对标原作的核心机制

- **4 把原作枪械**：`HORNET`（无限备弹精准手枪）、`KESTREL`（40 发高速冲锋枪）、`BREAKER`（9 发弹丸重型霰弹）、`LANCE`（150 伤直线穿透电磁长枪）。
- **6 大区域 × 9 层多房间地下城 + 右上角实时雷达**：
  1. `DROWNED MARKET`（淹没集市）：积水传导 ARC 连锁电弧。
  2. `RIVERGATE STATION`（河门车站）：高速列车定时呼啸驶过轨道，撞飞沿途所有单位。
  3. `SERVER CATACOMBS`（服务器墓穴）：击爆服务器机架电晕周围敌人 + **3F Boss: OX JUGGERNAUT · 重装蛮牛**。
  4. `HYDROPONIC VAULT`（水培穹顶）：击破绿色营养液罐回血并黏滞敌人。
  5. `RESEARCH WARD B`（B 号研究区）：击碎低温舱范围冻结敌人 + **6F Boss: SPINDLE SERAPH · 纺锤炽天使**。
  6. `THE CORE`（虚空核心）：周期泄压火喷口 + **9F Final Boss: THE MATRIARCH · 虚空母体**（环形弹幕 + 雷暴落雷 + 交叉烈焰火线）。
- **战斗手感机制**：支持 **Active Reload 完美换弹**（金色窗口内点按 `R` 或左键立即装填并强化整匣弹药伤害）与 **Roll Graze 翻滚擦弹**（贴身闪避敌弹触发子弹慢放、回弹并充能超载）。
- **多样房间与楼层任务**：战斗封锁房（`STANDARD` / `SWARM` / `BLITZ` / `STORM CELL` / `CHAMPION`）、**GENERATOR 占点充能清场**、**COURIER 追击逃跑信使夺密钥卡**、**VAULT 精英宝库额外植入体**、**SAFE ROOM 安全屋补给**，配顶部 **Operator 无线电联络员**实时播报。
- **原作 10 枚植入体 + 护甲吸收 + 12 秒宝石增益**：完整还原 `defs.ts` 的 10 枚植入体（优先抽取未拥有植入体且排除不可叠加的 `NANITE MESH` 重复项）与 `RAPID / SPREAD / VOLT / BLAZE` 4 种 12 秒掉落宝石。
