#!/usr/bin/env python3
"""
Stage 2 — Code-First 6-Zone / 9-Floor Multi-Room Dungeon Blueprint & Validator
aligned with kevintngo/hollowcore (Rin, 4 Guns, 6 Zones, 10 Implants, Radio,
Generators, Keycard Courier, Safe Rooms, Rail Trains, The Matriarch).
"""

import json
import struct
import zlib
from collections import deque
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
OUT_DIR = BASE_DIR / "blueprint"
OUT_DIR.mkdir(parents=True, exist_ok=True)

ROOM_W, ROOM_H, TILE = 880, 560, 40

ZONES = [
    {"key": "market", "name": "DROWNED MARKET", "cn": "淹没集市", "floorCol": "#101b1e", "gridCol": "#1b3035", "wallCol": "#1e3338", "accent": "#40f2d9", "hazard": "water"},
    {"key": "transit", "name": "RIVERGATE STATION", "cn": "河门车站", "floorCol": "#13171e", "gridCol": "#212936", "wallCol": "#273140", "accent": "#4cbfff", "hazard": "train"},
    {"key": "servers", "name": "SERVER CATACOMBS", "cn": "服务器地下墓穴", "floorCol": "#12131c", "gridCol": "#232538", "wallCol": "#2a2d44", "accent": "#ff409e", "hazard": "rack"},
    {"key": "hydro", "name": "HYDROPONIC VAULT", "cn": "水培穹顶", "floorCol": "#0f1c18", "gridCol": "#1c362c", "wallCol": "#214034", "accent": "#59f28c", "hazard": "nutrient"},
    {"key": "labs", "name": "RESEARCH WARD B", "cn": "B号研究区", "floorCol": "#0e1a24", "gridCol": "#1a3245", "wallCol": "#213f57", "accent": "#6cecff", "hazard": "cryo"},
    {"key": "core", "name": "THE CORE", "cn": "虚空核心", "floorCol": "#1f0e13", "gridCol": "#381922", "wallCol": "#451e29", "accent": "#ff3858", "hazard": "vent"},
]

GUNS = {
    "hornet": {"id": "hornet", "name": "HORNET", "mag": 12, "rate": 0.24, "damage": 18, "pellets": 1, "spread": 0.01, "reload": 0.95, "pierce": False, "color": "#ffc880", "maxReserve": -1},
    "kestrel": {"id": "kestrel", "name": "KESTREL", "mag": 40, "rate": 0.078, "damage": 10, "pellets": 1, "spread": 0.035, "reload": 1.35, "pierce": False, "color": "#ffd185", "maxReserve": 320},
    "breaker": {"id": "breaker", "name": "BREAKER", "mag": 6, "rate": 0.78, "damage": 11, "pellets": 9, "spread": 0.14, "reload": 1.7, "pierce": False, "color": "#ffb873", "maxReserve": 60},
    "lance": {"id": "lance", "name": "LANCE", "mag": 4, "rate": 0.98, "damage": 150, "pellets": 1, "spread": 0.0, "reload": 1.55, "pierce": True, "color": "#99fffa", "maxReserve": 40},
}

IMPLANTS = [
    {"id": "reflex", "name": "REFLEX BOOSTER", "cn": "反射神经增幅", "text": "翻滚冷却缩短 35%"},
    {"id": "frame", "name": "TITANIUM FRAME", "cn": "钛合金骨架", "text": "最大生命 +25 并立即回复 25 HP"},
    {"id": "weave", "name": "WEAVE PLATING", "cn": "织网护甲层", "text": "护甲吸收率 60%→80%，并获得 +30 护甲"},
    {"id": "target", "name": "TARGETING SUITE", "cn": "火控瞄准套件", "text": "所有枪械伤害提升 18%"},
    {"id": "cycler", "name": "RAPID CYCLER", "cn": "高速循环机构", "text": "射速 +15%，换弹 +20%，ARC/FLARE 冷却 -15%"},
    {"id": "mags", "name": "EXTENDED MAGS", "cn": "扩容弹匣模组", "text": "所有武器弹匣容量 +40%"},
    {"id": "nanite", "name": "NANITE MESH", "cn": "纳米修复网格", "text": "脱战/战斗中缓慢修复生命至半血"},
    {"id": "leech", "name": "LEECH ROUTINE", "cn": "汲取回收协议", "text": "每次击杀回复 4 点生命"},
    {"id": "servo", "name": "KINETIC SERVOS", "cn": "动能伺服关节", "text": "移速 +12%，翻滚距离更远"},
    {"id": "scav", "name": "SCAVENGER", "cn": "拾荒者芯片", "text": "弹药与医疗补给收益 +50%"},
]

# 9 floors mapped across all 6 zones, each with a validated connected multi-room graph
# Room roles: start, combat, generator, safe, vault, courier, lift, boss
FLOORS = [
    {"floor": 1, "zone": "market", "objective": "lift", "boss": None, "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "combat", "variant": "STANDARD"},
        {"id": 2, "gx": 1, "gy": 0, "role": "safe"},
        {"id": 3, "gx": 2, "gy": 1, "role": "lift"},
    ]},
    {"floor": 2, "zone": "transit", "objective": "keycard", "boss": None, "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "combat", "variant": "BLITZ"},
        {"id": 2, "gx": 1, "gy": 0, "role": "courier"},
        {"id": 3, "gx": 1, "gy": 2, "role": "safe"},
        {"id": 4, "gx": 2, "gy": 1, "role": "lift"},
    ]},
    {"floor": 3, "zone": "servers", "objective": "boss", "boss": "OX", "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "combat", "variant": "SWARM"},
        {"id": 2, "gx": 1, "gy": 0, "role": "safe"},
        {"id": 3, "gx": 2, "gy": 1, "role": "boss"},
    ]},
    {"floor": 4, "zone": "hydro", "objective": "generators", "boss": None, "rooms": [
        {"id": 0, "gx": 1, "gy": 1, "role": "start"},
        {"id": 1, "gx": 0, "gy": 1, "role": "generator"},
        {"id": 2, "gx": 2, "gy": 1, "role": "generator"},
        {"id": 3, "gx": 1, "gy": 2, "role": "safe"},
        {"id": 4, "gx": 1, "gy": 0, "role": "lift"},
    ]},
    {"floor": 5, "zone": "hydro", "objective": "keycard", "boss": None, "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "combat", "variant": "STORM CELL"},
        {"id": 2, "gx": 1, "gy": 0, "role": "vault"},
        {"id": 3, "gx": 2, "gy": 1, "role": "courier"},
        {"id": 4, "gx": 2, "gy": 2, "role": "safe"},
        {"id": 5, "gx": 3, "gy": 1, "role": "lift"},
    ]},
    {"floor": 6, "zone": "labs", "objective": "boss", "boss": "SPINDLE", "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "combat", "variant": "CHAMPION"},
        {"id": 2, "gx": 1, "gy": 2, "role": "safe"},
        {"id": 3, "gx": 2, "gy": 1, "role": "boss"},
    ]},
    {"floor": 7, "zone": "labs", "objective": "generators", "boss": None, "rooms": [
        {"id": 0, "gx": 1, "gy": 1, "role": "start"},
        {"id": 1, "gx": 0, "gy": 1, "role": "generator"},
        {"id": 2, "gx": 2, "gy": 1, "role": "generator"},
        {"id": 3, "gx": 1, "gy": 2, "role": "vault"},
        {"id": 4, "gx": 0, "gy": 2, "role": "safe"},
        {"id": 5, "gx": 1, "gy": 0, "role": "lift"},
    ]},
    {"floor": 8, "zone": "core", "objective": "keycard", "boss": None, "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "combat", "variant": "STORM CELL"},
        {"id": 2, "gx": 2, "gy": 1, "role": "courier"},
        {"id": 3, "gx": 1, "gy": 0, "role": "safe"},
        {"id": 4, "gx": 2, "gy": 0, "role": "vault"},
        {"id": 5, "gx": 3, "gy": 1, "role": "lift"},
    ]},
    {"floor": 9, "zone": "core", "objective": "boss", "boss": "MATRIARCH", "rooms": [
        {"id": 0, "gx": 0, "gy": 1, "role": "start"},
        {"id": 1, "gx": 1, "gy": 1, "role": "safe"},
        {"id": 2, "gx": 2, "gy": 1, "role": "boss"},
    ]},
]


def validate_floors() -> list[str]:
    errors = []
    for fl in FLOORS:
        by_pos = {(r["gx"], r["gy"]): r for r in fl["rooms"]}
        start = next((r for r in fl["rooms"] if r["role"] == "start"), None)
        if not start:
            errors.append(f"Floor {fl['floor']}: missing start room")
            continue
        # BFS over 4-neighbor room graph
        q = deque([(start["gx"], start["gy"])])
        seen = {(start["gx"], start["gy"])}
        while q:
            cx, cy = q.popleft()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nb = (cx + dx, cy + dy)
                if nb in by_pos and nb not in seen:
                    seen.add(nb)
                    q.append(nb)
        if len(seen) != len(fl["rooms"]):
            errors.append(f"Floor {fl['floor']}: disconnected room graph ({len(seen)}/{len(fl['rooms'])})")
        if not any(r["role"] == "safe" for r in fl["rooms"]):
            errors.append(f"Floor {fl['floor']}: missing safe room")
        if fl["objective"] == "generators" and sum(1 for r in fl["rooms"] if r["role"] == "generator") < 2:
            errors.append(f"Floor {fl['floor']}: generators objective requires 2 generator rooms")
        if fl["objective"] == "keycard" and not any(r["role"] == "courier" for r in fl["rooms"]):
            errors.append(f"Floor {fl['floor']}: keycard objective requires courier room")
    return errors


def main() -> None:
    errs = validate_floors()
    if errs:
        print("BLUEPRINT VALIDATION FAILED:", errs)
        raise SystemExit(1)

    out = OUT_DIR / "map_blueprint.json"
    out.write_text(json.dumps({
        "title": "HOLLOWCORE",
        "version": 2,
        "room": {"w": ROOM_W, "h": ROOM_H, "tile": TILE},
        "zones": ZONES,
        "guns": GUNS,
        "implants": IMPLANTS,
        "floors": FLOORS,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Multi-room 6-zone / 9-floor Hollowcore v2 blueprint validated: {out}")


if __name__ == "__main__":
    main()
