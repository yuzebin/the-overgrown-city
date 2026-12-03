# 生成游戏首页的数据：Vibe Arcade 的 39 款（来自订阅源和详情页）＋ 本课自研与原选定作品 8 款
# 用法：python3 -I data.py <games-raw.json> <out games.json>
import json, re, sys

raw = json.load(open(sys.argv[1], encoding='utf-8'))

# slug: (分级, [分类], 中文译名, 点赞, 日期, 提示语, 课堂慎用, 额外字段)
W = {
 'starry-night-rider': ('premium', ['ride', 'explore'], '星月夜骑士', 18000, '11-10', '跟着梵高骑行穿过《星月夜》。看点：怎样把一张名画做成可以骑进去的世界。', False, {}),
 'saltline': ('premium', ['shoot'], '盐线', 15000, '11-09', '一次性提示生成，模型、音效、纹理全部由代码生成，没有人工反馈。看点：零素材的射击游戏怎样用光照和雾撑起画面。', True, {'alt': 'https://saltlinegame.pro/play', 'altLabel': '粉丝托管的网页版'}),
 'what-the-water-keeps': ('premium', ['explore', 'cozy'], '水留下的', 4286, '11-09', '平静的小船之旅，穿过八个梦境般的世界。看点：用氛围和节奏代替敌人与计分。', False, {}),
 'mirror-earth': ('premium', ['sandbox', 'explore'], '镜像地球', 2420, '11-09', '整个地球都是可破坏的游戏世界，天气与真实地球同步。看点：真实数据怎样接进场景。', False, {}),
 'portals-endless-worlds': ('premium', ['explore'], '传送门：无尽世界', 1938, '11-09', '450 多个纯代码 3D 世界由传送门相连，由 25,000 个智能体建造。看点：让很多个 AI 智能体分工造世界。', False, {}),
 'evensong': ('premium', ['action'], '晚祷', 1807, '11-10', '黑暗奇幻 Boss 战。目前只能观看视频。看点：Boss 战的镜头和打击感。', True, {}),
 'wu-suo-shan-men': ('premium', ['action'], '', 1169, '11-12', '一个下午、45 亿 token：模型、场景、动作和优化全塞进一个 30 MB 的 HTML 文件。看点：单个文件能做到多完整。', True, {}),
 'voxel-engine': ('remake', ['sandbox'], '体素引擎', 741, '11-09', '带音效的体素引擎，一句提示生成。看点：方块世界的渲染和音效怎样用代码写出来。', False, {}),
 'patchwork-quilt': ('premium', ['puzzle', 'cozy'], '拼布被', 669, '11-12', '拼布定格动画风格的玩具世界，整张地图由代码构成。看点：不靠贴图做出布料的质感。', False, {}),
 'siege-wing': ('premium', ['fly', 'shoot'], '攻城之翼', 577, '11-10', '驾驶直升机闯入中世纪战场。看点：飞行操控和多种武器的组合。', True, {}),
 'i-would-have-gotten-away-with-it': ('premium', ['story'], '我本来能逃之夭夭', 518, '11-09', '反向《史酷比》：你是反派，负责吓跑那群多管闲事的孩子。看点：把一个熟悉的套路反过来设计。', False, {}),
 'childhood-rug-racer': ('intro', ['race'], '童年地毯赛车', 430, '11-09', '在童年的游戏地毯上开玩具车赛跑。看点：小场景怎样做出速度感。', False, {}),
 'cloud-stunt-3d': ('intro', ['race'], '云端特技 3D', 328, '11-10', '30 分钟生成的特技游戏。适合看“一句提示能做到哪一步”。', False, {}),
 'hogwarts-royale': ('remake', ['action'], '霍格沃茨大逃杀', 311, '11-09', '一句提示生成的魔法学院大逃杀。看点：大逃杀的缩圈与对战规则怎样落地。', True, {}),
 'dread-and-district': ('premium', ['story'], '恐惧与街区', 303, '11-10', '奇幻物流模拟：好的供应链打败邪恶，由一群智能体协作完成。看点：经营类游戏的数据表和循环。', False, {}),
 'worm-rider': ('intro', ['action', 'ride'], '驭虫者', 255, '11-09', '用 Claude Code 构建的 220 KB 开源游戏。源码很短，适合直接读。', False, {}),
 'maad-maxxing': ('remake', ['race', 'action'], '疯狂全开', 248, '11-11', '100% 代码，零素材，Three.js + WebGPU。看点：赛车怎样不靠模型做出速度感。', False, {}),
 'rambo-dino': ('remake', ['action', 'ride'], '兰博小恐龙', 183, '11-09', 'Chrome 小恐龙游戏改造成动作游戏。看点：从一个大家都认识的简单原型出发往外改。', False, {}),
 'frontline-warfare-deathmatch': ('remake', ['shoot'], '前线战争：死斗', 163, '11-10', '浏览器里的军事射击死斗。', True, {}),
 'lanternfall': ('premium', ['action'], '灯火坠落', 163, '11-10', '模型、动画、特效全部生成。看点：动作游戏的动画和特效。', True, {}),
 'turbo-tails': ('premium', ['race'], '涡轮尾巴 · 卡丁车', 143, '11-09', '本课的参考原型之一：漂移回充涡轮、道具、联机，可邀请 6 人同场。学员请玩官网，本课不转载存档。', False, {}),
 'spud-smash': ('intro', ['action', 'puzzle'], '土豆粉碎战', 131, '11-09', '一颗土豆，砸烂并烧掉蓝色椅子。玩法单一，适合入门。', False, {}),
 'skyflare': ('intro', ['fly', 'shoot'], '天际耀斑', 128, '11-10', '三小时做出来的战斗机游戏。', False, {}),
 'feed-the-backrooms': ('intro', ['story'], '喂饱后室', 96, '11-10', '扮演怪物，抓捕迷失在后室的人。恐怖题材，课堂选用前请先试玩。', True, {}),
 'stray-cat': ('intro', ['cozy'], '流浪猫', 44, '11-10', '救小猫、吓跑狗、直面老公猫。音效由代码合成。', False, {}),
 'tilt-labyrinth': ('intro', ['puzzle'], '倾斜迷宫', 32, '11-10', '约 2,000 行 Three.js 写成的木制滚珠迷宫。', False, {}),
 'tiny-planet': ('intro', ['explore', 'sandbox'], '小星球', 31, '11-10', '一颗可以四处走动的小星球。开源。', False, {}),
 'the-vast-horizon': ('premium', ['explore'], '浩瀚地平线', 27, '11-10', '多人共享一片湖冲浪。输入一个词，世界就随之改变。', False, {}),
 'dead-headway': ('intro', ['action'], '死亡前路', 25, '11-11', '专为速通打造的小游戏。', False, {}),
 'silicon-seduction': ('intro', ['story'], '硅基诱惑', 12, '11-09', '逃出去，别被诱惑。题材偏成人向，课堂选用前请先试玩。', True, {}),
 'reef-dive': ('premium', ['explore'], '珊瑚礁潜水', 11, '11-11', '用鱼叉捕鱼、躲避鲨鱼、驾驶潜艇，下潜 140 米直达蓝洞。看点：水下光照和深度层次。', False, {}),
 'bayhaven': ('premium', ['race', 'sandbox'], '湾港', 6, '11-11', '在 3.2 公里的海滨开车漂移，14 种载具。原游玩链接已失效，目前只能观看。', False, {'broken': True}),
 'roost': ('intro', ['race'], '越野摩托', 6, '11-10', '越野摩托赛车：AI 对手、氮气加速、车把视角。', False, {}),
 'tria-prima': ('premium', ['explore', 'story'], '炼金三要素', 6, '11-10', '黑暗奇幻炼金术：开放世界岛屿上的五个任务。', False, {}),
 'courtyard-kings': ('remake', ['action'], '庭院之王', 4, '11-10', '四角色格斗游戏，含 39 段语音与音效。看点：格斗游戏的状态与语音反馈。', False, {}),
 'stonehenge-solstice': ('intro', ['puzzle', 'sandbox'], '巨石阵夏至', 3, '11-09', '一个 HTML 文件里的巨石阵：草地、阴影与夏至太阳轨迹。', False, {}),
 'fortnite-in-three-js': ('remake', ['action'], 'Three.js 版堡垒之夜', 2, '11-12', '用 Three.js 复刻的大逃杀。', True, {}),
 'vippi': ('intro', ['shoot'], 'Vippi', 2, '11-10', '快节奏街机风格第一人称射击。', True, {}),
 'wave-rider-nusantara': ('intro', ['explore'], '努桑塔拉驭浪者', None, '11-13', '受印度尼西亚群岛的文化与视觉风格启发的街机风格游戏，Gemini + ChatGPT 制作。目前只提供源码。', False, {}),
}

games = []
for r in raw:
    tier, genres, zh, likes, date, note, caution, extra = W[r['slug']]
    kind, url = 'play', ''
    for label, u in r['links']:
        if label == '查看原帖' or label.startswith('关注') or label in ('GitHub', '申请下架') or label.startswith('@'): continue
        if '在浏览器中游玩' in label: kind, url = 'play', u
        elif '在 X 上观看' in label: kind, url = 'watch', u
        elif '查看源码' in label: kind, url = 'code', u
    x = next((u for label, u in r['links'] if label == '查看原帖'), '')
    if not url: raise SystemExit('no link for ' + r['slug'])
    g = {'id': r['slug'], 't': r['title'], 'zh': zh, 'tier': tier, 'g': genres, 'src': 'wiz', 'author': r['author'],
         'model': r['summaryEn'].split('Built with ')[-1].rstrip('.') if 'Built with ' in r['summaryEn'] else ('Claude Fable 5.2' if 'GPT' not in r['title'] else ''),
         'd': re.sub(r'(动作|竞速|射击|探索|沙盒|剧情与模拟|解谜与玩具)。$', '', re.sub(r'使用 .+? 制作。', '', (r.get('ogDesc') or '').replace('链接失效. ', '').strip())).strip(), 'likes': likes, 'date': '2026-' + date if date else '',
         'cover': r['cover'], 'url': url, 'kind': kind, 'x': x, 'note': note, 'caution': caution}
    if 'claude.ai' in url: g['login'] = True
    g.update(extra)
    if r['slug'] == 'childhood-rug-racer': g['model'] = 'GPT-6.2 Sol 对比 Fable'
    if r['slug'] == 'wave-rider-nusantara': g['model'] = 'Gemini + ChatGPT'
    games.append(g)

DEMO = ''
games += [
 {'id': 'farm-story-3d', 't': '农场故事 3D', 'zh': '', 'tier': 'premium', 'g': ['farm', 'merge'], 'src': 'own', 'author': 'AI 游戏创作课', 'model': 'AI 辅助开发 · 多轮迭代',
  'd': '合成经营 × 九章故事：开垦农田、去林边备木料、到采石场凿磨盘、在砖窑烧砖烤面包，再去溪边钓鱼、坡上酿酒、牧场喂牛。什么活儿在什么地方干，来料从各自的来处运进场地；交付后马车把货送往北边的小镇，通一章集市上多开一个摊位，入夜有夜市，通关放花火。标题页是能转、能拨时钟、能换季节的沙盘。升级、图鉴、成就、存档齐全。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/farm-story-3d.jpg', 'url': '农场故事3D.html', 'kind': 'play', 'offline': True,
  'rank': 30, 'note': '本课自研主力作品。单文件 Three.js，模型和贴图全部由代码生成，离线可玩。适合拆“合成经营”的循环：来料 → 合成 → 交付 → 升级。', 'caution': False},
 {'id': 'brick-king', 't': '我是搬砖王', 'zh': '', 'tier': 'intro', 'g': ['cozy'], 'src': 'own', 'author': 'AI 游戏创作课', 'model': 'AI 辅助开发 · 2D',
  'd': '剥洋葱式像素拆除：点一种颜色，派蜂群去搬砖；连击让音阶一路往上爬，稀有度决定定价。含标题页、设置和背景音乐。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/brick-king.jpg', 'url': '我是搬砖王-复刻.html', 'kind': 'play', 'offline': True,
  'rank': 18, 'note': '本课自研的 2D 入门作品。规则很短，适合第一次练“观察 → 拆解 → 规格”。', 'caution': False},
 {'id': 'pet-the-cat', 't': '猫撫でシミュレーター', 'zh': '撸猫模拟器', 'tier': 'intro', 'g': ['cozy'], 'src': 'ext', 'author': '@zubububu（页脚署名）', 'model': '未标注',
  'd': '写实画风的黑猫趴在窗边的垫子上。手指顺着猫头和背摸是抚摸，从尾巴往外捋，尾巴会一直变长。底部能换 15 种毛色，另有深浅配色和一匹马的版本；也支持键盘。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/pet-the-cat.jpg', 'url': 'https://pet-the-cat.pages.dev/', 'kind': 'play',
  'rank': 20, 'note': '整个游戏是一个自包含的网页文件。适合当“交互反馈”的第一课：手指划过去，猫立刻有反应。', 'caution': False},
 {'id': 'pelican-bike', 't': '鹈鹕骑自行车', 'zh': '', 'tier': 'premium', 'g': ['ride'], 'src': 'demo', 'author': 'riba2534', 'model': 'Claude Opus 5.5 · 一句提示词',
  'd': '戴头盔墨镜、系红围巾的鹈鹕在海岸公路上骑车抓鱼。围巾是布料物理模拟，昼夜从黄昏到星空，海面有波浪与碎浪；14 个成就、5 种镜头，音乐随踏频变化。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/pelican-bike.jpg', 'url': 'https://claude-opus-5-5.riba2534.cn/', 'kind': 'play',
  'rank': 19, 'note': '三款“一句提示词”作品之一：单会话生成，代码零人工改动，单文件离线可玩。看点：一句提示里怎样把物理、昼夜、镜头、音乐都交代清楚。', 'caution': False},
 {'id': 'cf-transport-ship', 't': '穿越火线 · 运输船', 'zh': '', 'tier': 'remake', 'g': ['shoot'], 'src': 'demo', 'author': 'riba2534', 'model': 'Claude Opus 5.5 · 一句提示词',
  'd': '还原《穿越火线》经典地图「运输船」：长条甲板、两端船舱出生点、中部 V 形集装箱、两侧单向管道。团队枪战，潜伏者对保卫者，带机器人对战、后坐力和击杀播报。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/cf-transport-ship.jpg', 'url': 'https://claude-opus-5-5-cf-transport-ship.pages.dev', 'kind': 'play',
  'rank': 19, 'note': '看点：复现一张知名地图时，先让 AI 去核对布局资料，再动手。', 'caution': True},
 {'id': 'qq-speed', 't': 'QQ 飞车', 'zh': '', 'tier': 'remake', 'g': ['race'], 'src': 'demo', 'author': 'riba2534', 'model': 'Claude Opus 5.5 · 一句提示词',
  'd': '还原《QQ 飞车》的键位与漂移玩法：Shift 漂移、Ctrl 氮气、小喷与双喷。四张按官方地图风格设计的赛道：十一城、情迷爱琴海、法老金字塔、雪地大冒险。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/qq-speed.jpg', 'url': 'https://claude-opus-5-5-qqfeiche3d.pages.dev/', 'kind': 'play',
  'rank': 20, 'note': '看点：怎样把“手感”写成规格——漂移角度、氮气积累、小喷的触发窗口。', 'caution': False},
 {'id': 'wukong-tiger', 't': '黑神话 · 虎先锋', 'zh': '', 'tier': 'remake', 'g': ['action'], 'src': 'ext', 'author': 'anxiangsir.com', 'model': 'AI 复现',
  'd': '还原《黑神话：悟空》虎先锋 Boss 战：轻重棍、棍花、三种棍势、识破与连击、定身法、隐身、变身赤潮、喝葫芦回血、锁定系统。',
  'likes': None, 'date': '', 'cover': '', 'url': 'https://www.anxiangsir.com/wukong-tiger-engine/', 'kind': 'play',
  'note': '看点：拆解一份动作游戏的状态机——哪些招式能接哪些招式。', 'caution': True},
 {'id': 'little-prince', 't': '小王子：星辰之旅', 'zh': '原版', 'tier': 'premium', 'g': ['explore'], 'src': 'ext', 'author': 'littleprince.dev', 'model': 'Claude，配合 Tripo、Blender（作者自述）',
  'd': '全景 3D 剧情探索：在小王子的星球找水壶、打水、浇玫瑰，再走访国王、点灯人等星球。作者自述 16 天完成。仅限电脑，需联网。',
  'likes': None, 'date': '', 'cover': '作品库-assets/covers/little-prince.jpg', 'url': 'https://littleprince.dev/', 'kind': 'play',
  'rank': 19, 'note': '引用作品。看点：把一本童话拆成一串可以走过去的小任务。', 'caution': False},
]

order = {'intro': 0, 'remake': 1, 'premium': 2}
games.sort(key=lambda g: (order[g['tier']], -(g['likes'] or 0)))
json.dump(games, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(games), 'games', dict(Counter(g['tier'] for g in games)), dict(Counter(x for g in games for x in g['g'])))
missing = [g['id'] for g in games if not g['d']]
print('missing desc:', missing)
