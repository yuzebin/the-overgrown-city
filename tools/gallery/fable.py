# 把 awesome-fable-5.2（Fable List）“游戏”一节并入首页数据。
# 用法：python3 -I fable.py <works.json> <prompt-slugs.json> <games.json>
# 先跑 data.py 生成 games.json，再跑这个文件；可以重复跑（会先清掉上一次并入的结果）。
import json, re, sys
from urllib.parse import urlparse

works = json.load(open(sys.argv[1], encoding='utf-8'))
slugs = json.load(open(sys.argv[2], encoding='utf-8'))
games = json.load(open(sys.argv[3], encoding='utf-8'))
games = [g for g in games if g['src'] != 'fable']
for g in games:
    for k in ('prompt', 'fableId'): g.pop(k, None)

def norm(u):
    p = urlparse(u.strip()); return p.netloc.lower().removeprefix('www.') + p.path.rstrip('/').lower()
def pid(u):
    m = re.search(r'/status/(\d+)', u or ''); return m.group(1) if m else None
have_url = {norm(g['url']): g for g in games}
have_post = {pid(g.get('x') or ''): g for g in games if pid(g.get('x') or '')}

# 分级和分类是逐条看过标题和简介后定的。I=教学入门 R=AI 复现 P=精品大作；True=含枪战、打斗或警匪内容，课堂选用前先试玩
C = {
 22: ('P', ['action'], True), 124: ('P', ['explore'], False), 125: ('P', ['explore', 'sandbox'], False),
 127: ('I', ['shoot'], True), 129: ('P', ['sports'], False), 132: ('I', ['explore', 'cozy'], False),
 133: ('I', ['story', 'farm'], False), 175: ('R', ['shoot'], True), 176: ('I', ['shoot', 'action'], True),
 177: ('I', ['fly'], True), 178: ('I', ['shoot'], True), 179: ('I', ['action', 'sandbox'], False),
 183: ('I', ['action'], False), 184: ('I', ['action'], True), 186: ('I', ['ride'], False),
 187: ('I', ['shoot'], True), 188: ('I', ['race'], False), 189: ('I', ['race'], False),
 197: ('R', ['sports'], False), 198: ('I', ['fly'], False), 200: ('I', ['fly', 'cozy'], False),
 201: ('P', ['race'], False), 202: ('I', ['action'], False), 203: ('I', ['action'], True),
 222: ('I', ['action', 'ride'], True), 223: ('R', ['action'], True), 224: ('I', ['strategy'], False),
 225: ('I', ['fly'], False), 226: ('I', ['action'], False), 227: ('I', ['race'], False),
 230: ('R', ['action'], False), 231: ('I', ['cozy', 'story'], False), 232: ('I', ['puzzle'], False),
 234: ('R', ['action'], True), 235: ('I', ['ride', 'explore'], False), 247: ('P', ['explore', 'cozy'], False),
 249: ('I', ['action'], True), 251: ('I', ['race'], False), 256: ('R', ['strategy', 'action'], True),
 257: ('I', ['race'], False), 258: ('I', ['fly'], False), 262: ('P', ['action', 'explore'], True),
 263: ('I', ['shoot'], True), 267: ('R', ['sports', 'action'], False), 268: ('I', ['puzzle'], False),
 272: ('I', ['race'], False), 273: ('I', ['cozy'], False), 274: ('P', ['sandbox'], False),
 275: ('I', ['ride'], False), 279: ('I', ['action'], False), 288: ('R', ['action'], True),
 293: ('I', ['race'], True), 298: ('I', ['shoot'], True), 300: ('R', ['puzzle'], False),
 308: ('P', ['explore'], False), 313: ('P', ['race', 'explore'], True), 320: ('I', ['fly'], False),
 323: ('R', ['fly', 'explore'], False), 329: ('P', ['race'], False), 331: ('I', ['explore'], False),
 338: ('I', ['td'], False), 344: ('R', ['puzzle'], False), 345: ('I', ['sandbox', 'cozy'], False),
 350: ('I', ['race'], False), 356: ('R', ['action', 'explore'], True), 360: ('I', ['ride', 'fly'], False),
 361: ('P', ['race', 'explore'], True), 363: ('I', ['puzzle', 'explore'], False), 364: ('I', ['fly'], False),
 367: ('I', ['story'], False), 371: ('I', ['race'], False), 375: ('I', ['story'], False),
 377: ('P', ['explore', 'sandbox'], True), 379: ('P', ['puzzle', 'action'], False), 380: ('I', ['race'], False),
 382: ('I', ['action'], True), 388: ('I', ['action'], True), 389: ('P', ['action'], True),
 390: ('I', ['strategy'], False), 391: ('I', ['shoot', 'ride'], True), 395: ('R', ['ride'], False),
 398: ('P', ['td'], False), 401: ('P', ['action', 'explore'], True), 402: ('P', ['sandbox'], False),
 403: ('P', ['action', 'explore'], True), 406: ('I', ['race'], True), 413: ('P', ['action', 'explore'], True),
 414: ('I', ['cozy', 'explore'], False), 416: ('I', ['action'], True), 417: ('I', ['action'], False),
 418: ('R', ['sports', 'action'], False), 419: ('P', ['explore', 'sandbox'], False),
}
SKIP = {2}          # 三款游戏的合集页，其中盐线等已单独收录
EXPLICIT = {126: 'evensong'}   # 链接和原帖都不同的重复条目，按编号对应到已收录的那款
TITLE_FIX = {  # 自动拆不好看的标题：英文名, 中文说明
 367: ('Room 13', '13 号教室 · 读悬疑故事学英语'), 127: ('Gilt & Gutter', '1v1 第一人称射击'),
 175: ('Fable 5.2 FPS 复现', '4 个单文件演示'), 178: ('Ringfall', '《命运》风格 FPS'),
 184: ('Fighting Game', '格斗游戏（手机浏览器可玩）'), 188: ('Open-World Kart', '开放世界冒险卡丁车'),
 197: ('Tennis', '让它放开做，结果是个 Pong'), 256: ('星陨战纪', '网页版类王者荣耀（Starfall）'),
 338: ('Xiyou X', '西游题材塔防'), 356: ('The World of Hoodcraft', '魔兽世界和 GTA 揉在一起的多人游戏'),
 371: ('Tachyon Sprint', 'WebGPU 赛车'), 377: ('GTA Shenzhen', 'GTA 版深圳全城'),
 417: ('KUZUSHI', 'PixiJS 官方开源游戏'),
}
NOTE = {
 329: '巴西的网络梗：开着车顶绑梯子的菲亚特 Uno 跑赛道。看点：603 KB 的单个文件、零素材，车、树林、天空和发动机声全由代码生成。',
 133: '从刷桶、压葡萄到测糖度、选酵母，边玩边讲酿酒原理。看点：怎样把一门手艺做成一步一步的教学游戏。',
 300: '仿宝可梦的小学数学练习游戏，开源。看点：把练习题包进收集和对战的循环里。',
 367: '用悬疑对话小说学英语：不认识的词双击就查。看点：把语言学习做成剧情游戏。',
 377: '按公开地图数据建出的深圳全城：8.3 万栋楼、6.2 万条路。看点：真实数据怎样变成可以开车逛的城市。',
 398: '整个游戏只有一个 HTML 文件的 3D 等距视角塔防，内置 AI 指挥官。塔防这一类可以拿它当范本。',
 419: '约 18 小时、70 个子智能体一次成型的网游。看点：怎样让很多个 AI 智能体分工做一个大项目。',
 323: '受《星际拓荒》启发：真实轨道和引力，行星之间一路连续飞行。',
 124: '不到一小时做成，每帧约 150 万笔笔触，浏览器里跑到 200 帧。看点：不靠贴图画出油画质感。',
 125: '“Rockstar 花了 8 年，Fable 5.2 要 7 天做完”的开放世界早期试玩。',
 268: '唯一的指令是“放开做，让我大吃一惊”，从点子到代码一次做出。',
 183: '一晚上做出的玩法演示。', 202: '街道、3D 模型和音效都是它做或找的，连宣传视频都是它自己玩着录的。',
 417: 'PixiJS 官方放出的开源游戏，完全由 Fable 和 Opus 写成。',
 414: '八岁那年的夏夜：天黑前把二十只萤火虫捉进玻璃罐，再放走。',
}
TIER = {'I': 'intro', 'R': 'remake', 'P': 'premium'}

def split_title(w):
    if w['id'] in TITLE_FIX: return TITLE_FIX[w['id']]
    tz = (w.get('title_zh') or '').strip()
    m = re.match(r'^([A-Za-z0-9 .:’\'&+!?/()\-–—]+?)\s*([\u4e00-\u9fff（（].*)$', tz)
    if m and m.group(1).strip():
        return m.group(1).strip(' —-–'), m.group(2).strip()
    en = (w.get('title') or '').split(' — ')[0].strip()
    return en, (tz if tz and tz != en else '')

def extra(w):
    e = (w.get('extra_links') or [''])[0] or ''
    if not isinstance(e, str): return '', ''
    m = re.match(r'^(.*?)\s+(https?://\S+)$', e.strip())
    return (m.group(1), m.group(2)) if m else ('', e)

added = merged = 0
for w in works:
    if w.get('section') != '游戏': continue
    prompt = slugs.get(w['url'].strip()) or slugs.get(w['url'].rstrip('/').strip())
    old = have_url.get(norm(w['url'])) or have_post.get(pid(w.get('post'))) or next((g for g in games if g['id'] == EXPLICIT.get(w['id'])), None)
    if old:                                    # 已经收录过的（多来自 Vibe Arcade）：补上提示词链接
        if prompt: old['prompt'] = prompt
        if w['id'] == 126: old.update(url=w['url'], kind='play')   # Evensong 原先只有视频，现在有试玩页
        if w.get('preview'):                                        # 它的预览动图和第一帧存到本地：悬停可以动，外站封面加载不出来时当备用
            old['gif'] = '作品库-assets/covers/fable/%d.gif' % w['id']; old['fb'] = '作品库-assets/covers/fable/%d.jpg' % w['id']
        merged += 1; continue
    if w['id'] in SKIP: continue
    tier, genres, caution = C[w['id']]
    title, zh = split_title(w)
    lab, src_url = extra(w)
    g = {'id': 'fable-%d' % w['id'], 'fableId': w['id'], 't': title, 'zh': zh, 'tier': TIER[tier], 'g': genres, 'src': 'fable',
         'author': '@' + (w.get('author') or ''), 'model': 'Fable 5.2 + Opus' if w['id'] == 417 else 'Claude Fable 5.2',
         'd': (w.get('description_zh') or '').strip(), 'likes': w.get('likes'), 'date': w.get('added') or '',
         'cover': '作品库-assets/covers/fable/%d.jpg' % w['id'], 'gif': '作品库-assets/covers/fable/%d.gif' % w['id'],
         'url': w['url'], 'kind': 'play', 'x': w.get('post') or '', 'note': NOTE.get(w['id']), 'caution': caution}
    if 'claude.ai' in w['url']: g['login'] = True
    if prompt: g['prompt'] = prompt
    if src_url: g['alt'], g['altLabel'] = src_url, (lab or '更多')[:12]
    games.append(g); added += 1

json.dump(games, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print('added', added, '| merged into existing', merged, '| total', len(games), dict(Counter(g['tier'] for g in games)))
print('genres:', dict(Counter(x for g in games for x in g['g'])))
print('sources:', dict(Counter(g['src'] for g in games)))
if '-v' in sys.argv:
    for g in games:
        if g['src'] == 'fable': print(g['fableId'], '|', g['t'], '|', g['zh'][:30], '|', ','.join(g['g']))
