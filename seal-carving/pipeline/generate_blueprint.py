#!/usr/bin/env python3
"""Code-first physics, economy & content blueprint for 《山河印记 · 铁笔游山河》."""

import json
from pathlib import Path

OUT_PATH = Path(__file__).parent / "blueprint" / "seal_blueprint.json"

BLUEPRINT = {
    "version": 1,
    "title": "山河印记 · 铁笔游山河",
    "startingSilver": 60,
    "regions": [
        {
            "id": "qingtian",
            "name": "青田山口",
            "province": "浙江",
            "x": 0.72,
            "y": 0.62,
            "unlockCost": 0,
            "desc": "浙南石乡，封门青细腻松脆，初学者练手佳地。",
            "stones": ["fengmen", "dengguang"],
            "shopItems": ["clamp_pine", "knife_zhu"],
        },
        {
            "id": "shoushan",
            "name": "福州寿山",
            "province": "福建",
            "x": 0.71,
            "y": 0.74,
            "unlockCost": 80,
            "desc": "溪涧温润，高山芙蓉如脂，偶遇稀世田黄。",
            "stones": ["gaoshan", "furong", "tianhuang"],
            "shopItems": ["knife_bevel", "ink_babao"],
        },
        {
            "id": "suzhou",
            "name": "苏州徽州",
            "province": "江皖",
            "x": 0.68,
            "y": 0.54,
            "unlockCost": 120,
            "desc": "姑苏精工印床与徽州宽铲，文人雅玩聚散之所。",
            "stones": ["huizhou", "laowo"],
            "shopItems": ["clamp_rosewood", "knife_wide"],
        },
        {
            "id": "changhua",
            "name": "昌化西泠",
            "province": "浙江",
            "x": 0.63,
            "y": 0.58,
            "unlockCost": 180,
            "desc": "鸡血红脉炽烈，内藏石英砂丁，孤山旧肆名刀荟萃。",
            "stones": ["changhua_dong", "jixue"],
            "shopItems": ["knife_xiling", "clamp_brass"],
        },
        {
            "id": "balin",
            "name": "赤峰巴林",
            "province": "内蒙",
            "x": 0.64,
            "y": 0.25,
            "unlockCost": 280,
            "desc": "塞北明珠，巴林冻清透微脆，铁匠善铸破砂钨钢刀。",
            "stones": ["balin_dong", "balin_jixue"],
            "shopItems": ["knife_tungsten"],
        },
    ],
    "stones": [
        {"id": "fengmen", "name": "封门青", "region": "qingtian", "hardness": 0.92, "brittleness": 0.55, "gritProb": 0.02, "baseRGB": [196, 206, 186], "veinRGB": [148, 166, 138], "coreRGB": [152, 162, 144], "rarity": 1, "value": 24, "note": "松脆爽利，清脆咔嚓"},
        {"id": "dengguang", "name": "灯光冻", "region": "qingtian", "hardness": 0.85, "brittleness": 0.48, "gritProb": 0.01, "baseRGB": [224, 214, 174], "veinRGB": [194, 178, 128], "coreRGB": [182, 170, 134], "rarity": 2, "value": 46, "note": "通透微黄，受刀匀润"},
        {"id": "gaoshan", "name": "高山石", "region": "shoushan", "hardness": 0.78, "brittleness": 0.34, "gritProb": 0.0, "baseRGB": [216, 198, 172], "veinRGB": [186, 152, 124], "coreRGB": [174, 156, 132], "rarity": 1, "value": 30, "note": "温润绵密，入门良料"},
        {"id": "furong", "name": "芙蓉石", "region": "shoushan", "hardness": 0.72, "brittleness": 0.28, "gritProb": 0.0, "baseRGB": [232, 222, 208], "veinRGB": [214, 190, 182], "coreRGB": [194, 182, 168], "rarity": 2, "value": 64, "note": "凝脂如玉，切刀顺滑"},
        {"id": "tianhuang", "name": "稀世田黄", "region": "shoushan", "hardness": 0.76, "brittleness": 0.25, "gritProb": 0.0, "baseRGB": [226, 184, 86], "veinRGB": [188, 132, 42], "coreRGB": [186, 144, 62], "rarity": 3, "value": 160, "note": "金黄萝卜丝，温腻无瑕"},
        {"id": "huizhou", "name": "徽州青石", "region": "suzhou", "hardness": 1.12, "brittleness": 0.44, "gritProb": 0.06, "baseRGB": [150, 156, 152], "veinRGB": [112, 120, 118], "coreRGB": [114, 120, 118], "rarity": 1, "value": 28, "note": "沉实硬朗，练臂好石"},
        {"id": "laowo", "name": "老挝冻", "region": "suzhou", "hardness": 0.80, "brittleness": 0.40, "gritProb": 0.02, "baseRGB": [204, 188, 166], "veinRGB": [168, 144, 118], "coreRGB": [166, 150, 132], "rarity": 1, "value": 34, "note": "清秀平易，纹理疏朗"},
        {"id": "changhua_dong", "name": "昌化冻", "region": "changhua", "hardness": 1.06, "brittleness": 0.50, "gritProb": 0.12, "baseRGB": [186, 182, 174], "veinRGB": [146, 142, 134], "coreRGB": [144, 140, 132], "rarity": 2, "value": 52, "note": "韧中微脆，偶遇砂丁"},
        {"id": "jixue", "name": "昌化鸡血石", "region": "changhua", "hardness": 1.24, "brittleness": 0.52, "gritProb": 0.22, "baseRGB": [206, 198, 184], "veinRGB": [186, 36, 32], "coreRGB": [156, 122, 112], "rarity": 3, "value": 150, "note": "鲜红血脉，砂丁暗藏"},
        {"id": "balin_dong", "name": "巴林冻", "region": "balin", "hardness": 0.90, "brittleness": 0.72, "gritProb": 0.04, "baseRGB": [202, 212, 214], "veinRGB": [158, 176, 182], "coreRGB": [158, 168, 170], "rarity": 2, "value": 60, "note": "清透高脆，易出古残"},
        {"id": "balin_jixue", "name": "巴林鸡血冻", "region": "balin", "hardness": 0.98, "brittleness": 0.76, "gritProb": 0.08, "baseRGB": [212, 206, 196], "veinRGB": [204, 46, 44], "coreRGB": [166, 142, 138], "rarity": 3, "value": 140, "note": "透澈红霞，崩口古朴"},
    ],
    "knives": [
        {"id": "knife_iron", "name": "青田铁刀", "widthPx": 10.5, "sharpness": 1.0, "gritPiercing": 0.0, "cutBonus": 1.0, "thrustBonus": 1.0, "durability": 1.0, "price": 0, "desc": "5mm 平口铁刀，初学者标配"},
        {"id": "knife_zhu", "name": "永康细朱刀", "widthPx": 6.4, "sharpness": 1.15, "gritPiercing": 0.1, "cutBonus": 1.15, "thrustBonus": 1.05, "durability": 1.15, "price": 55, "desc": "2.8mm 窄平口，专攻细朱文"},
        {"id": "knife_bevel", "name": "榕城斜口刀", "widthPx": 9.2, "sharpness": 1.25, "gritPiercing": 0.2, "cutBonus": 1.32, "thrustBonus": 1.1, "durability": 1.25, "price": 90, "desc": "斜刃易入石，浙派切刀省力 25%"},
        {"id": "knife_wide", "name": "徽州宽口铲刀", "widthPx": 15.0, "sharpness": 1.2, "gritPiercing": 0.15, "cutBonus": 0.95, "thrustBonus": 1.25, "durability": 1.3, "price": 115, "desc": "8mm 宽铲，朱文清底飞快"},
        {"id": "knife_xiling", "name": "西泠白钢精刀", "widthPx": 8.8, "sharpness": 1.48, "gritPiercing": 0.45, "cutBonus": 1.35, "thrustBonus": 1.42, "durability": 1.8, "price": 175, "desc": "锋利倍增，冲刀疾走稳如丝"},
        {"id": "knife_tungsten", "name": "巴林钨钢破砂刀", "widthPx": 9.4, "sharpness": 1.65, "gritPiercing": 1.0, "cutBonus": 1.45, "thrustBonus": 1.48, "durability": 2.2, "price": 240, "desc": "无视砂丁硬点，克尽鸡血石"},
    ],
    "clamps": [
        {"id": "clamp_hand", "name": "徒手捏石", "stability": 0.72, "rotStepDeg": 90, "slipGuard": 0.0, "lampControl": False, "price": 0, "desc": "掌心抵石，用力易晃易滑"},
        {"id": "clamp_pine", "name": "山口松木印床", "stability": 1.08, "rotStepDeg": 90, "slipGuard": 0.42, "lampControl": False, "price": 45, "desc": "单螺杆木夹，滑刀率大减"},
        {"id": "clamp_rosewood", "name": "苏州紫檀双丝床", "stability": 1.34, "rotStepDeg": 45, "slipGuard": 0.75, "lampControl": False, "price": 140, "desc": "双螺杆零晃动，支持 45° 旋转"},
        {"id": "clamp_brass", "name": "西泠黄铜精密床", "stability": 1.56, "rotStepDeg": 15, "slipGuard": 0.94, "lampControl": True, "price": 230, "desc": "全向细转锁死砂丁，解锁调灯"},
    ],
    "inks": [
        {"id": "ink_basic", "name": "普通朱砂泥", "rgb": [196, 52, 36], "richness": 0.84, "price": 0, "desc": "淡雅微透，略显飞白"},
        {"id": "ink_babao", "name": "八宝朱砂印泥", "rgb": [192, 34, 24], "richness": 0.98, "price": 85, "desc": "红润沉着，久不褪色"},
    ],
    "styles": [
        {"id": "baiwen", "name": "汉满白文", "mode": "intaglio", "pref": "step", "chipPref": 0.15, "desc": "阴文：顺着淡墨反字笔画一刀刀刻入"},
        {"id": "zhuwen", "name": "元细朱文", "mode": "relief", "pref": "step", "chipPref": 0.1, "desc": "阳文：铲除留白底石，保留凸起朱线"},
        {"id": "zhepai", "name": "浙派切刀", "mode": "intaglio", "pref": "step", "chipPref": 0.25, "desc": "鼓励步步顿切，金石波折味足"},
        {"id": "wanpai", "name": "皖派冲刀", "mode": "intaglio", "pref": "thrust", "chipPref": 0.12, "desc": "鼓励蓄力长推，线条劲挺利落"},
        {"id": "guxi", "name": "战国古玺", "mode": "intaglio", "pref": "step", "chipPref": 0.65, "desc": "鼓励击边做残，古拙残破有致"},
    ],
    "commissions": [
        {"id": "c1", "patron": "青田塾师", "title": "清风斋印", "text": "清风", "style": "baiwen", "reward": 68, "desc": "两字满白，初学者宜用青田石试刀。"},
        {"id": "c2", "patron": "孤山茶客", "title": "松涛茶印", "text": "松涛", "style": "zhepai", "reward": 82, "desc": "浙派切刀，步步顿挫方见金石气。"},
        {"id": "c3", "patron": "山塘书商", "title": "藏书朱印", "text": "墨香", "style": "zhuwen", "reward": 95, "desc": "元细朱文，留白干净，朱线亭亭。"},
        {"id": "c4", "patron": "皖南画师", "title": "徽墨闲章", "text": "山远", "style": "wanpai", "reward": 110, "desc": "皖派冲刀，长刀劲利如扫秋毫。"},
        {"id": "c5", "patron": "闽中举人", "title": "读书斋印", "text": "静观", "style": "baiwen", "reward": 120, "desc": "四平八稳，沉着厚重。"},
        {"id": "c6", "patron": "西泠社友", "title": "金石私章", "text": "金石乐", "style": "zhepai", "reward": 148, "desc": "三字右起错落，刀痕须带波折。"},
        {"id": "c7", "patron": "北地藏家", "title": "古玺残印", "text": "大吉", "style": "guxi", "reward": 165, "desc": "边栏宜略作残破，愈古愈佳。"},
        {"id": "c8", "patron": "苏州园林", "title": "四字鉴藏", "text": "江山如画", "style": "baiwen", "reward": 210, "desc": "汉印四字田字格，须得稳固印床。"},
        {"id": "c9", "patron": "京华翰林", "title": "御赐朱章", "text": "清虚堂印", "style": "zhuwen", "reward": 260, "desc": "宽铲清底、细刀修线，考校全功。"},
        {"id": "c10", "patron": "海上名宿", "title": "压卷重印", "text": "山河印记", "style": "guxi", "reward": 360, "desc": "古玺重器，宜以鸡血或田黄刻之。"},
    ],
}


def validate(bp: dict) -> list[str]:
    errs = []
    stone_ids = {s["id"] for s in bp["stones"]}
    style_ids = {s["id"] for s in bp["styles"]}
    shop_ids = (
        {k["id"] for k in bp["knives"]}
        | {c["id"] for c in bp["clamps"]}
        | {i["id"] for i in bp["inks"]}
    )
    for r in bp["regions"]:
        for sid in r["stones"]:
            if sid not in stone_ids:
                errs.append(f"Region {r['id']} references unknown stone {sid}")
        for iid in r["shopItems"]:
            if iid not in shop_ids:
                errs.append(f"Region {r['id']} references unknown shop item {iid}")
    for c in bp["commissions"]:
        if c["style"] not in style_ids:
            errs.append(f"Commission {c['id']} unknown style {c['style']}")
        if not (1 <= len(c["text"]) <= 4):
            errs.append(f"Commission {c['id']} text length invalid: {c['text']}")
    # Starting silver must afford at least first clamp (45) or knife (55)
    min_upgrade = min(k["price"] for k in bp["knives"] if k["price"] > 0)
    min_clamp = min(c["price"] for c in bp["clamps"] if c["price"] > 0)
    if bp["startingSilver"] < min(min_upgrade, min_clamp):
        errs.append("startingSilver cannot afford any initial upgrade")
    return errs


def main() -> None:
    errs = validate(BLUEPRINT)
    if errs:
        for e in errs:
            print("ERROR:", e)
        raise SystemExit(1)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(BLUEPRINT, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"BLUEPRINT OK -> {OUT_PATH}")
    print(
        f"  regions={len(BLUEPRINT['regions'])}, stones={len(BLUEPRINT['stones'])}, "
        f"knives={len(BLUEPRINT['knives'])}, clamps={len(BLUEPRINT['clamps'])}, "
        f"styles={len(BLUEPRINT['styles'])}, commissions={len(BLUEPRINT['commissions'])}"
    )


if __name__ == "__main__":
    main()
