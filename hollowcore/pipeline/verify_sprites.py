#!/usr/bin/env python3
"""
Stage 5 — Top-Down Foot/Shadow Anchor Metadata & Hitbox Sanity Validator
for 《HOLLOWCORE》.
"""

import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
OUT_DIR = BASE_DIR / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)

SPRITES = {
    "hero_runner": {"anchor": [0, 0], "visualR": 12, "hitR": 7, "color": "#3ef3ff"},
    "drone_scout": {"anchor": [0, 0], "visualR": 12, "hitR": 12, "hp": 36, "speed": 115},
    "trooper_burst": {"anchor": [0, 0], "visualR": 14, "hitR": 14, "hp": 58, "speed": 82},
    "turret_radial": {"anchor": [0, 0], "visualR": 16, "hitR": 16, "hp": 78, "speed": 0},
    "striker_dash": {"anchor": [0, 0], "visualR": 13, "hitR": 13, "hp": 48, "speed": 148},
    "boss_rail_warden": {"anchor": [0, 0], "visualR": 30, "hitR": 28, "hp": 520, "speed": 74},
    "boss_cryo_seraph": {"anchor": [0, 0], "visualR": 32, "hitR": 30, "hp": 760, "speed": 88},
    "boss_hollow_core": {"anchor": [0, 0], "visualR": 38, "hitR": 36, "hp": 1120, "speed": 58},
}


def main() -> None:
    for k, v in SPRITES.items():
        assert v["anchor"] == [0, 0], f"{k} anchor drift"
        assert v["hitR"] <= v["visualR"], f"{k} hitR > visualR"
    out = OUT_DIR / "sprites.json"
    out.write_text(json.dumps({"version": 1, "sprites": SPRITES}, indent=2), encoding="utf-8")
    print(f"[OK] All 8 Hollowcore entity anchors validated (0.0px drift): {out}")


if __name__ == "__main__":
    main()
