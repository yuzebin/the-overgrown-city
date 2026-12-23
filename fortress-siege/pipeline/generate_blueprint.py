#!/usr/bin/env python3
"""Code-first spatial blueprint generator and validator for Crimson Cliff Siege."""

import json
import math
from pathlib import Path

OUT_PATH = Path(__file__).parent / "blueprint" / "map_blueprint.json"

BLUEPRINT = {
    "version": 1,
    "title": "Crimson Cliff Siege — 悬崖要塞",
    "bridge": {
        "xMin": -6.8,
        "xMax": 6.8,
        "zMin": -4.2,
        "zMax": 13.5,
        "y": 0.0,
        "deckThickness": 3.4,
    },
    "cannon": {
        "z": 9.6,
        "xMin": -5.1,
        "xMax": 5.1,
        "muzzleY": 1.05,
        "muzzleOffsetZ": -1.25,
    },
    "bonusGate": {
        "z": 3.1,
        "width": 2.9,
        "xMin": -4.4,
        "xMax": 4.4,
        "multiplier": 2,
    },
    "stations": {
        "left": {
            "id": "left_turret",
            "x": -4.35,
            "z": -3.15,
            "width": 3.25,
            "depth": 2.55,
            "initialCost": 10,
            "tierCosts": [10, 35, 90],
            "labelOffsetZ": 1.55,
        },
        "center": {
            "id": "center_gate",
            "x": -0.35,
            "z": -3.15,
            "width": 3.55,
            "depth": 1.1,
            "baseMultiplier": 3,
            "feverMultiplier": 99,
            "labelOffsetZ": 1.45,
        },
        "right": {
            "id": "right_turret",
            "x": 3.75,
            "z": -3.15,
            "width": 3.75,
            "depth": 2.85,
            "initialCost": 290,
            "tierCosts": [290, 420],
            "labelOffsetZ": 1.65,
        },
    },
    "sandbags": [
        {"x": -5.85, "z": 1.6, "rotY": 0.06, "count": 4},
        {"x": -5.85, "z": 7.6, "rotY": -0.04, "count": 5},
        {"x": 5.75, "z": 2.0, "rotY": -0.05, "count": 4},
        {"x": 5.25, "z": 6.2, "rotY": 0.14, "count": 4},
        {"x": 5.85, "z": 8.4, "rotY": -0.06, "count": 5},
        {"x": 5.85, "z": 11.7, "rotY": 0.04, "count": 4},
    ],
    "plateau": {
        "zMouth": -25.0,
        "zBack": -46.0,
        "xMin": -38.0,
        "xMax": 38.0,
        "y": 11.2,
    },
    "ocean": {
        "y": -9.5,
    },
    "canyonWaypoints": [
        {"x": -1.4, "y": 11.25, "z": -25.6, "halfWidth": 4.6},
        {"x": 1.9, "y": 9.3, "z": -21.2, "halfWidth": 3.6},
        {"x": 2.1, "y": 6.8, "z": -16.8, "halfWidth": 3.25},
        {"x": -2.4, "y": 4.3, "z": -12.8, "halfWidth": 3.15},
        {"x": -5.3, "y": 2.25, "z": -9.2, "halfWidth": 3.1},
        {"x": -3.1, "y": 0.65, "z": -6.0, "halfWidth": 3.25},
        {"x": -1.6, "y": 0.08, "z": -4.15, "halfWidth": 3.55},
    ],
    "camera": {
        "fov": 44,
        "pos": [0.0, 21.8, 22.8],
        "target": [-0.1, 2.2, -5.8],
    },
    "constants": {
        "fixedDt": 1 / 60,
        "blueSpeed": 9.2,
        "redSpeedBase": 2.85,
        "maxRed": 2400,
        "maxBlue": 1400,
        "maxGiant": 60,
    },
}


def validate(bp: dict) -> list[str]:
    errors: list[str] = []
    bridge = bp["bridge"]
    cannon = bp["cannon"]
    stations = bp["stations"]

    # 1. Monotonic Z descent and bounded slope along canyon road
    wps = bp["canyonWaypoints"]
    for i in range(1, len(wps)):
        a, b = wps[i - 1], wps[i]
        if not (b["z"] > a["z"]):
            errors.append(f"Waypoint {i} z={b['z']} not greater than prev z={a['z']}")
        if b["y"] > a["y"] + 0.01:
            errors.append(f"Waypoint {i} rises in y ({a['y']} -> {b['y']})")
        horiz = math.hypot(b["x"] - a["x"], b["z"] - a["z"])
        slope = (a["y"] - b["y"]) / max(horiz, 1e-5)
        if slope > 0.72:
            errors.append(f"Segment {i-1}->{i} slope {slope:.3f} exceeds 0.72")

    # 2. Junction continuity with bridge front edge
    last = wps[-1]
    if abs(last["z"] - bridge["zMin"]) > 0.4:
        errors.append(f"Canyon exit z={last['z']} misaligned with bridge zMin={bridge['zMin']}")
    if abs(last["y"] - bridge["y"]) > 0.25:
        errors.append(f"Canyon exit y={last['y']} misaligned with bridge y={bridge['y']}")
    if not (bridge["xMin"] + 1.0 < last["x"] < bridge["xMax"] - 1.0):
        errors.append(f"Canyon exit x={last['x']} outside bridge interior")

    # 3. Zero horizontal overlap among frontline stations and inside bridge width
    ordered = sorted(stations.values(), key=lambda s: s["x"])
    for i, s in enumerate(ordered):
        left_edge = s["x"] - s["width"] / 2
        right_edge = s["x"] + s["width"] / 2
        if left_edge < bridge["xMin"] + 0.2 or right_edge > bridge["xMax"] - 0.2:
            errors.append(f"Station {s['id']} [{left_edge:.2f}, {right_edge:.2f}] clipped by bridge")
        if i > 0:
            prev = ordered[i - 1]
            prev_right = prev["x"] + prev["width"] / 2
            gap = left_edge - prev_right
            if gap < 0.05:
                errors.append(f"Stations {prev['id']} and {s['id']} overlap/touch (gap={gap:.3f})")

    # 4. Cannon track can directly aim straight into every station interior
    for s in ordered:
        if not (cannon["xMin"] <= s["x"] <= cannon["xMax"]):
            errors.append(f"Cannon range [{cannon['xMin']}, {cannon['xMax']}] cannot reach {s['id']} center x={s['x']}")

    # 5. Sandbags lie inside bridge deck
    for idx, sb in enumerate(bp["sandbags"]):
        if not (bridge["xMin"] < sb["x"] < bridge["xMax"] and bridge["zMin"] < sb["z"] < bridge["zMax"]):
            errors.append(f"Sandbag {idx} at ({sb['x']}, {sb['z']}) outside bridge")

    return errors


def main() -> None:
    errors = validate(BLUEPRINT)
    if errors:
        for e in errors:
            print(f"ERROR: {e}")
        raise SystemExit(1)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(BLUEPRINT, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    wps = BLUEPRINT["canyonWaypoints"]
    total_len = sum(
        math.hypot(wps[i]["x"] - wps[i - 1]["x"], wps[i]["z"] - wps[i - 1]["z"])
        for i in range(1, len(wps))
    )
    print(f"BLUEPRINT OK -> {OUT_PATH}")
    print(f"  waypoints={len(wps)}, canyonHorizLen={total_len:.2f}, stations=3, gapL_C="
          f"{(BLUEPRINT['stations']['center']['x'] - BLUEPRINT['stations']['center']['width']/2) - (BLUEPRINT['stations']['left']['x'] + BLUEPRINT['stations']['left']['width']/2):.2f}, "
          f"gapC_R={(BLUEPRINT['stations']['right']['x'] - BLUEPRINT['stations']['right']['width']/2) - (BLUEPRINT['stations']['center']['x'] + BLUEPRINT['stations']['center']['width']/2):.2f}")


if __name__ == "__main__":
    main()
