#!/usr/bin/env python3
import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "blueprint")
os.makedirs(OUT_DIR, exist_ok=True)

REGIONS = [
    {"id": "huzhou",   "name": "湖州善琏", "province": "浙江", "treasure": "湖笔", "lon": 120.1, "lat": 30.8, "unlockCost": 0,   "items": ["brush_wolf", "brush_sheep"]},
    {"id": "xuancheng","name": "宣城泾县", "province": "安徽", "treasure": "宣纸", "lon": 118.4, "lat": 30.7, "unlockCost": 70,  "items": ["paper_shu", "paper_sheng"]},
    {"id": "huizhou",  "name": "徽州屯溪", "province": "安徽", "treasure": "徽墨", "lon": 118.3, "lat": 29.7, "unlockCost": 120, "items": ["ink_oil", "ink_pine", "stone_she"]},
    {"id": "zhaoqing", "name": "肇庆端溪", "province": "广东", "treasure": "端砚", "lon": 112.5, "lat": 23.1, "unlockCost": 190, "items": ["stone_duan", "brush_rabbit"]},
    {"id": "liulichang","name": "京都琉璃厂","province": "京师", "treasure": "碑帖", "lon": 116.4, "lat": 39.9, "unlockCost": 280, "items": ["brush_shuxu", "paper_gold", "ink_cinnabar"]},
]

BRUSHES = [
    {"id": "brush_jian",   "name": "善琏兼毫",   "region": "huzhou",     "price": 0,   "minR": 2.2, "maxR": 16.5, "elasticity": 0.44, "inkCap": 1.0,  "split": 0.34},
    {"id": "brush_wolf",   "name": "湖州狼毫小楷","region": "huzhou",     "price": 55,  "minR": 1.4, "maxR": 11.8, "elasticity": 0.62, "inkCap": 0.92, "split": 0.28},
    {"id": "brush_sheep",  "name": "纯羊毫大楷", "region": "huzhou",     "price": 85,  "minR": 2.8, "maxR": 22.0, "elasticity": 0.28, "inkCap": 1.35, "split": 0.42},
    {"id": "brush_rabbit", "name": "紫毫鸡距笔", "region": "zhaoqing",   "price": 150, "minR": 1.2, "maxR": 14.2, "elasticity": 0.72, "inkCap": 1.05, "split": 0.22},
    {"id": "brush_shuxu",  "name": "兰亭鼠须神笔","region": "liulichang", "price": 240, "minR": 1.1, "maxR": 18.0, "elasticity": 0.78, "inkCap": 1.45, "split": 0.18},
]

PAPERS = [
    {"id": "paper_bamboo", "name": "练字竹纸",   "region": "huzhou",     "price": 0,   "bleed": 0.08, "rewardMul": 1.0},
    {"id": "paper_shu",    "name": "泾县熟宣",   "region": "xuancheng",  "price": 45,  "bleed": 0.04, "rewardMul": 1.08},
    {"id": "paper_sheng",  "name": "净皮生宣",   "region": "xuancheng",  "price": 90,  "bleed": 0.42, "rewardMul": 1.15},
    {"id": "paper_gold",   "name": "御制洒金玉版宣","region": "liulichang","price": 180, "bleed": 0.28, "rewardMul": 1.25},
]

INKS = [
    {"id": "ink_basic",    "name": "松烟寻常墨",   "region": "huzhou",     "price": 0,   "richness": 0.86, "sheen": 0.05},
    {"id": "ink_oil",      "name": "屯溪顶烟油烟墨","region": "huizhou",   "price": 60,  "richness": 0.96, "sheen": 0.24},
    {"id": "ink_pine",     "name": "徽州青松古墨", "region": "huizhou",    "price": 115, "richness": 0.92, "sheen": 0.36},
    {"id": "ink_cinnabar", "name": "御制朱砂金墨", "region": "liulichang", "price": 210, "richness": 1.00, "sheen": 0.48},
]

INKSTONES = [
    {"id": "stone_clay", "name": "粗陶小砚",     "region": "huzhou",   "price": 0,   "grindRate": 1.0,  "keepWet": 1.0},
    {"id": "stone_she",  "name": "歙县龙尾砚",   "region": "huizhou",  "price": 95,  "grindRate": 1.45, "keepWet": 1.25},
    {"id": "stone_duan", "name": "端溪老坑水岩砚","region": "zhaoqing", "price": 195, "grindRate": 2.0,  "keepWet": 1.60},
]

SCRIPTS = [
    {"id": "kaishu",   "name": "楷书 · 欧颜正楷", "family": "LXGW ZhenKai GB", "unlockCost": 0,   "lessonsNeeded": 0},
    {"id": "lishu",    "name": "隶书 · 汉碑曹全", "family": "临海体",          "unlockCost": 60,  "lessonsNeeded": 2},
    {"id": "xingshu",  "name": "行书 · 兰亭清流", "family": "YFJLXS",          "unlockCost": 90,  "lessonsNeeded": 3},
    {"id": "caoshu",   "name": "草书 · 狂草飞白", "family": "Liu Jian Mao Cao","unlockCost": 130, "lessonsNeeded": 4},
    {"id": "zhuanshu", "name": "篆书 · 秦峄山碑", "family": "峄山碑篆体",      "unlockCost": 150, "lessonsNeeded": 5},
]

# 永字八法 normalized stroke trajectories in [0..1, 0..1] box -> [x, y, pressure]
YUFA_LESSONS = [
    {"id": "y1", "name": "侧（点）",   "char": "永", "mantra": "如高峰坠石，藏锋重按即收。",     "reward": 40, "path": [[0.46,0.19,0.28],[0.50,0.22,0.72],[0.54,0.26,0.94],[0.51,0.28,0.45]]},
    {"id": "y2", "name": "勒（横）",   "char": "一", "mantra": "如千里阵云，逆锋起笔，左低右高。","reward": 42, "path": [[0.20,0.52,0.42],[0.26,0.51,0.78],[0.50,0.49,0.62],[0.76,0.47,0.85],[0.80,0.50,0.96],[0.75,0.53,0.40]]},
    {"id": "y3", "name": "努（竖）",   "char": "中", "mantra": "如万岁枯藤，垂露端劲，中锋下行。","reward": 45, "path": [[0.49,0.18,0.45],[0.52,0.22,0.88],[0.50,0.50,0.72],[0.50,0.78,0.86],[0.48,0.83,0.50]]},
    {"id": "y4", "name": "趯（钩）",   "char": "月", "mantra": "如陆断犀象，蓄势蹲锋，迅疾出尖。","reward": 48, "path": [[0.56,0.22,0.50],[0.58,0.28,0.80],[0.58,0.72,0.84],[0.55,0.80,0.95],[0.43,0.70,0.24]]},
    {"id": "y5", "name": "策（挑）",   "char": "冰", "mantra": "如百钧弩发，重按右上，提锋如电。","reward": 46, "path": [[0.24,0.66,0.48],[0.28,0.69,0.92],[0.44,0.58,0.64],[0.62,0.46,0.22]]},
    {"id": "y6", "name": "掠（长撇）", "char": "月", "mantra": "如利剑截角，重起渐轻，弧畅锋利。","reward": 50, "path": [[0.62,0.24,0.45],[0.61,0.31,0.88],[0.53,0.52,0.68],[0.38,0.72,0.40],[0.24,0.83,0.18]]},
    {"id": "y7", "name": "啄（短撇）", "char": "千", "mantra": "如鸟啄食，干脆利落，疾出收尖。","reward": 48, "path": [[0.68,0.26,0.52],[0.65,0.30,0.90],[0.52,0.41,0.55],[0.37,0.49,0.20]]},
    {"id": "y8", "name": "磔（捺）",   "char": "人", "mantra": "如崩浪雷奔，一波三折，驻锋平出。","reward": 54, "path": [[0.28,0.28,0.35],[0.38,0.40,0.54],[0.54,0.58,0.74],[0.68,0.72,0.98],[0.80,0.73,0.58],[0.85,0.71,0.20]]},
]

STELES = [
    {"id": "s1",  "dynasty": "初唐", "author": "欧阳询", "title": "九成宫醴泉铭", "text": "泉甘",     "script": "kaishu",   "format": "doufang",  "reward": 70},
    {"id": "s2",  "dynasty": "盛唐", "author": "颜真卿", "title": "多宝塔碑",     "text": "多宝",     "script": "kaishu",   "format": "doufang",  "reward": 76},
    {"id": "s3",  "dynasty": "中唐", "author": "柳公权", "title": "玄秘塔碑",     "text": "心正",     "script": "kaishu",   "format": "doufang",  "reward": 80},
    {"id": "s4",  "dynasty": "元",   "author": "赵孟頫", "title": "胆巴碑",       "text": "清虚",     "script": "kaishu",   "format": "doufang",  "reward": 86},
    {"id": "s5",  "dynasty": "东汉", "author": "汉隶",   "title": "曹全碑",       "text": "惠风",     "script": "lishu",    "format": "doufang",  "reward": 92},
    {"id": "s6",  "dynasty": "东汉", "author": "汉隶",   "title": "礼器碑",       "text": "江汉",     "script": "lishu",    "format": "plaque",   "reward": 98},
    {"id": "s7",  "dynasty": "东晋", "author": "王羲之", "title": "兰亭集序",     "text": "群贤毕至", "script": "xingshu",  "format": "tiaoping", "reward": 118},
    {"id": "s8",  "dynasty": "北宋", "author": "苏轼",   "title": "寒食帖",       "text": "空庖煮寒", "script": "xingshu",  "format": "fan",      "reward": 124},
    {"id": "s9",  "dynasty": "北宋", "author": "米芾",   "title": "蜀素帖",       "text": "青松",     "script": "xingshu",  "format": "doufang",  "reward": 112},
    {"id": "s10", "dynasty": "盛唐", "author": "张旭",   "title": "古诗四帖",     "text": "烟云",     "script": "caoshu",   "format": "tiaoping", "reward": 140},
    {"id": "s11", "dynasty": "中唐", "author": "怀素",   "title": "自叙帖",       "text": "飞瀑",     "script": "caoshu",   "format": "fan",      "reward": 146},
    {"id": "s12", "dynasty": "秦",   "author": "李斯",   "title": "峄山刻石",     "text": "山河",     "script": "zhuanshu", "format": "plaque",   "reward": 156},
]

COMMISSIONS = [
    {"id": "cm1",  "patron": "西湖茶翁", "title": "茶舍题匾", "text": "清风茶舍", "script": "kaishu",   "format": "plaque",   "reward": 75},
    {"id": "cm2",  "patron": "孤山书院", "title": "书斋斗方", "text": "静观",     "script": "kaishu",   "format": "doufang",  "reward": 68},
    {"id": "cm3",  "patron": "江南画师", "title": "折扇题词", "text": "惠风和畅", "script": "xingshu",  "format": "fan",      "reward": 110},
    {"id": "cm4",  "patron": "徽州商贾", "title": "堂前牌匾", "text": "厚德载物", "script": "lishu",    "format": "plaque",   "reward": 125},
    {"id": "cm5",  "patron": "松江琴客", "title": "竖幅条屏", "text": "高山流水", "script": "xingshu",  "format": "tiaoping", "reward": 135},
    {"id": "cm6",  "patron": "岭南举人", "title": "新春吉语", "text": "福寿康宁", "script": "kaishu",   "format": "plaque",   "reward": 115},
    {"id": "cm7",  "patron": "巴蜀隐士", "title": "狂草扇面", "text": "云卷云舒", "script": "caoshu",   "format": "fan",      "reward": 155},
    {"id": "cm8",  "patron": "泰山道长", "title": "篆书山铭", "text": "道法自然", "script": "zhuanshu", "format": "tiaoping", "reward": 170},
    {"id": "cm9",  "patron": "苏州园林", "title": "水榭横披", "text": "听雨轩",   "script": "lishu",    "format": "plaque",   "reward": 160},
    {"id": "cm10", "patron": "京华藏家", "title": "镇馆重轴", "text": "宁静致远", "script": "kaishu",   "format": "tiaoping", "reward": 240},
]

def validate():
    for r in REGIONS:
        assert 72.5 <= r["lon"] <= 136.0 and 17.4 <= r["lat"] <= 54.2, f"Region out of China bounds: {r['id']}"
    all_items_by_id = {x["id"]: x for x in (BRUSHES + PAPERS + INKS + INKSTONES)}
    for r in REGIONS:
        for iid in r["items"]:
            assert iid in all_items_by_id, f"Missing shop item {iid} in {r['id']}"
            assert all_items_by_id[iid]["region"] == r["id"], f"Region mismatch for {iid}: item={all_items_by_id[iid]['region']} vs region={r['id']}"
    for y in YUFA_LESSONS:
        assert len(y["path"]) >= 3, f"Short yufa path: {y['id']}"
        for px, py, pr in y["path"]:
            assert 0.0 <= px <= 1.0 and 0.0 <= py <= 1.0 and 0.1 <= pr <= 1.0
    script_ids = {s["id"] for s in SCRIPTS}
    for st in STELES + COMMISSIONS:
        assert st["script"] in script_ids, f"Bad script: {st['script']}"
        assert st["format"] in {"doufang", "tiaoping", "fan", "plaque"}, f"Bad format: {st['format']}"
    assert len(YUFA_LESSONS) == 8 and len(STELES) == 12 and len(COMMISSIONS) == 10
    total_yufa_silver = sum(y["reward"] for y in YUFA_LESSONS)
    assert total_yufa_silver >= 350, "Economy sanity failed"

validate()

blueprint = {
    "title": "翰墨游九州 · 文房书艺",
    "version": "1.0.0",
    "regions": REGIONS,
    "brushes": BRUSHES,
    "papers": PAPERS,
    "inks": INKS,
    "inkstones": INKSTONES,
    "scripts": SCRIPTS,
    "yufaLessons": YUFA_LESSONS,
    "steles": STELES,
    "commissions": COMMISSIONS,
}

out_path = os.path.join(OUT_DIR, "calligraphy_blueprint.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(blueprint, f, ensure_ascii=False, indent=2)

print(f"OK: wrote {out_path} ({len(REGIONS)} regions, {len(YUFA_LESSONS)} yufa, {len(STELES)} steles, {len(COMMISSIONS)} commissions)")
