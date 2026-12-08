#!/usr/bin/env python3
"""
Stage 2 — Code-First Level Blueprint Generator & Physics Reachability Validator
for 《INSIDE · 暗影逃亡 (INSIDE: THE CHASE)》.

Produces:
  - pipeline/blueprint/map_blueprint.json  (single source of truth for game runtime)
  - pipeline/blueprint/map_guide.png       (high-contrast layout audit image, pure Python PNG)
"""

import json
import math
import os
import struct
import zlib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
OUT_DIR = BASE_DIR / "blueprint"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------------
# 1. Named Physics Constants (shared 1:1 with index.html runtime)
# ---------------------------------------------------------------------------
PHYSICS = {
    "worldWidth": 5200,
    "canvasW": 960,
    "canvasH": 540,
    "baseGroundY": 432,
    "gravity": 1520,
    "runSpeed": 262,
    "waterSpeed": 205,
    "crouchSpeed": 110,
    "slideSpeed": 345,
    "slideDuration": 0.44,
    "jumpVel": -530,
    "coyoteTime": 0.13,
    "jumpBuffer": 0.13,
    "playerW": 20,
    "playerStandH": 52,
    "playerCrouchH": 26,
    "playerSlideH": 22,
    "maxBreath": 6.5,
    "spotlightLockTime": 1.15,
}

# Derived kinematic limits
MAX_JUMP_H = (PHYSICS["jumpVel"] ** 2) / (2.0 * PHYSICS["gravity"])  # ~88.9 px
AIR_TIME = (-2.0 * PHYSICS["jumpVel"]) / PHYSICS["gravity"]           # ~0.684 s
MAX_JUMP_SPAN = PHYSICS["runSpeed"] * AIR_TIME                        # ~169.7 px

# ---------------------------------------------------------------------------
# 2. Terrain Height Profile (piecewise linear control points)
# ---------------------------------------------------------------------------
TERRAIN_POINTS = [
    [0, 432],
    [320, 432],
    [480, 424],
    [760, 426],
    [980, 436],
    [1350, 432],   # Act 2 start: Razor-Wire Marsh
    [1640, 444],   # Marsh dip (shallow water)
    [1940, 444],
    [2060, 430],
    [2480, 432],
    [2750, 428],   # Act 3 start: Searchlight Yard (concrete)
    [3400, 428],
    [3820, 434],
    [4150, 432],   # Act 4 start: Closing Floodgate
    [4520, 438],
    [4860, 432],
    [5200, 432],
]


def terrain_y(x: float) -> float:
    if x <= TERRAIN_POINTS[0][0]:
        return float(TERRAIN_POINTS[0][1])
    for i in range(len(TERRAIN_POINTS) - 1):
        x0, y0 = TERRAIN_POINTS[i]
        x1, y1 = TERRAIN_POINTS[i + 1]
        if x0 <= x <= x1:
            t = (x - x0) / max(1e-6, (x1 - x0))
            return y0 + (y1 - y0) * t
    return float(TERRAIN_POINTS[-1][1])


# ---------------------------------------------------------------------------
# 3. Acts, Checkpoints, Surfaces, Obstacles, Covers, Searchlights, Events
# ---------------------------------------------------------------------------
ACTS = [
    {"id": 1, "name": "迷雾林地", "en": "MISTY WOODS", "startX": 0, "endX": 1350, "checkpointX": 90},
    {"id": 2, "name": "恶犬泥沼", "en": "HOUND MARSH", "startX": 1350, "endX": 2750, "checkpointX": 1410},
    {"id": 3, "name": "探照警戒区", "en": "SEARCHLIGHT YARD", "startX": 2750, "endX": 4150, "checkpointX": 2810},
    {"id": 4, "name": "绝命闸门", "en": "CLOSING FLOODGATE", "startX": 4150, "endX": 5200, "checkpointX": 4210},
]

SURFACES = [
    {"x1": 0, "x2": 1350, "type": "mud"},
    {"x1": 1350, "x2": 1610, "type": "mud"},
    {"x1": 1610, "x2": 1970, "type": "water", "depth": 18},
    {"x1": 1970, "x2": 2750, "type": "mud"},
    {"x1": 2750, "x2": 4150, "type": "concrete"},
    {"x1": 4150, "x2": 4650, "type": "metal"},
    {"x1": 4650, "x2": 5200, "type": "concrete"},
]

# Solid obstacles: logs, crates, walls, overhead razor-wire beams (crawl/slide gaps)
OBSTACLES = [
    # Act 1: Misty Woods
    {"id": "log_1", "kind": "vault", "x": 420, "w": 42, "h": 34, "label": "倒木"},
    {"id": "wire_1", "kind": "overhead", "x": 740, "w": 78, "clearance": 32, "h": 95, "label": "低垂铁网"},
    {"id": "wall_1", "kind": "wall", "x": 1245, "w": 36, "h": 92, "needsCrate": True, "label": "围墙"},
    # Act 2: Hound Marsh (fast flow: jump logs, slide gaps, leap mud trench)
    {"id": "log_2", "kind": "vault", "x": 1550, "w": 38, "h": 32, "label": "腐木"},
    {"id": "wire_2", "kind": "overhead", "x": 2090, "w": 86, "clearance": 30, "h": 110, "label": "铁丝网豁口"},
    {"id": "crate_static_1", "kind": "vault", "x": 2330, "w": 48, "h": 42, "label": "废弃木箱"},
    {"id": "wire_3", "kind": "overhead", "x": 2540, "w": 74, "clearance": 30, "h": 110, "label": "锈蚀铁栅"},
    # Act 3: Searchlight Yard
    {"id": "block_1", "kind": "vault", "x": 3210, "w": 46, "h": 40, "label": "混凝土墩"},
    {"id": "wire_4", "kind": "overhead", "x": 3690, "w": 84, "clearance": 32, "h": 120, "label": "通风管道"},
    # Act 4: Closing Floodgate sprint
    {"id": "pipe_1", "kind": "vault", "x": 4420, "w": 40, "h": 34, "label": "金属管"},
    {"id": "wire_5", "kind": "overhead", "x": 4630, "w": 72, "clearance": 30, "h": 115, "label": "垂落钢梁"},
]

# Pushable crates (player can push/pull to climb walls or use as mobile spotlight cover)
CRATES = [
    {"id": "crate_act1", "x": 1140, "w": 44, "h": 44, "minX": 1030, "maxX": 1201, "purpose": "climb_wall_1"},
    {"id": "crate_act3", "x": 3440, "w": 52, "h": 54, "minX": 3300, "maxX": 3630, "purpose": "mobile_cover"},
]

# Crouch-hide covers (hiding behind these while crouched shields from spotlights & guard flashlights)
COVERS = [
    {"id": "bush_1", "kind": "bush", "x": 580, "w": 86, "h": 38},
    {"id": "bush_2", "kind": "bush", "x": 930, "w": 92, "h": 40},
    {"id": "barrier_1", "kind": "concrete", "x": 2970, "w": 96, "h": 46},
    {"id": "barrier_2", "kind": "container", "x": 3310, "w": 102, "h": 48},
    {"id": "barrier_3", "kind": "concrete", "x": 3870, "w": 108, "h": 46},
]

# Rotating overhead searchlights (Act 1 truck beam + Act 3 towers + Act 4 alarm)
SEARCHLIGHTS = [
    {
        "id": "tower_1",
        "act": 3,
        "pivotX": 3140,
        "pivotY": 75,
        "centerAngle": 1.57,
        "sweepAmp": 0.62,
        "period": 6.4,
        "phase": 0.2,
        "halfSpread": 0.115,
        "range": 480,
    },
    {
        "id": "tower_2",
        "act": 3,
        "pivotX": 3660,
        "pivotY": 65,
        "centerAngle": 1.57,
        "sweepAmp": 0.68,
        "period": 5.8,
        "phase": 2.4,
        "halfSpread": 0.115,
        "range": 490,
    },
    {
        "id": "tower_3",
        "act": 4,
        "pivotX": 4560,
        "pivotY": 70,
        "centerAngle": 1.57,
        "sweepAmp": 0.56,
        "period": 4.8,
        "phase": 1.1,
        "halfSpread": 0.10,
        "range": 470,
    },
]

# Key scripted/reactive dramatic beats
EVENTS = {
    "act1GuardSpawnX": -90,
    "act1TruckStopX": 230,
    "act2HoundTriggerX": 1490,
    "act2GateX": 2720,
    "act3GuardTriggerX": 2920,
    "act4AlarmTriggerX": 4240,
    "floodgateX": 4920,
    "floodgateOpenClearance": 120,
    "floodgateCloseDuration": 8.5,  # seconds from trigger to sealed; tested against sprint time
    "escapeGoalX": 5060,
}

HINTS = [
    {"x": 120, "text": "A / D 奔跑 · SPACE 跳跃"},
    {"x": 565, "text": "按住 S 蹲下屏息躲避光束"},
    {"x": 720, "text": "奔跑中按 S 滑铲钻过铁网"},
    {"x": 1120, "text": "贴近木箱推动它垫脚翻墙"},
    {"x": 1460, "text": "恶犬出笼 —— 别停下！"},
    {"x": 2940, "text": "利用掩体与推箱避开探照灯"},
    {"x": 4260, "text": "闸门正在闭合 —— 全速滑铲冲出去！"},
]


# ---------------------------------------------------------------------------
# 4. Automated Precision & Physics Validator
# ---------------------------------------------------------------------------
def validate_blueprint() -> list[str]:
    errors = []

    # 4.1 Validate every vaultable obstacle is jumpable with margin
    for obs in OBSTACLES:
        if obs["kind"] == "vault":
            if obs["h"] > MAX_JUMP_H * 0.80:
                errors.append(
                    f"Obstacle {obs['id']} height {obs['h']} exceeds safe jump height {MAX_JUMP_H * 0.80:.1f}"
                )
            if obs["w"] > MAX_JUMP_SPAN * 0.70:
                errors.append(
                    f"Obstacle {obs['id']} width {obs['w']} exceeds safe jump span {MAX_JUMP_SPAN * 0.70:.1f}"
                )
        elif obs["kind"] == "overhead":
            min_clear = PHYSICS["playerSlideH"] + 6
            if obs["clearance"] < min_clear:
                errors.append(
                    f"Overhead {obs['id']} clearance {obs['clearance']} < minimum {min_clear}"
                )
        elif obs["kind"] == "wall" and obs.get("needsCrate"):
            # Verify there is a crate that can reach adjacent to this wall and bridge the height
            matching = [c for c in CRATES if c["purpose"] == f"climb_{obs['id']}"]
            if not matching:
                errors.append(f"Wall {obs['id']} requires a crate, none assigned")
            else:
                c = matching[0]
                if c["h"] > MAX_JUMP_H * 0.80:
                    errors.append(f"Crate {c['id']} height {c['h']} too tall to jump onto")
                step_from_crate = obs["h"] - c["h"]
                if step_from_crate > MAX_JUMP_H * 0.80:
                    errors.append(
                        f"Wall {obs['id']} remaining step {step_from_crate} from crate too tall"
                    )
                if (obs["x"] - (c["maxX"] + c["w"])) > 20:
                    errors.append(f"Crate {c['id']} maxX cannot get close enough to {obs['id']}")

    # 4.2 Validate Act 3 searchlight yard has crouch covers
    act3_covers = [c for c in COVERS if 2750 <= c["x"] <= 4150]
    if len(act3_covers) < 3:
        errors.append("Act 3 needs at least 3 cover zones for searchlight pacing")
    for c in act3_covers:
        if c["h"] < PHYSICS["playerCrouchH"] + 10:
            errors.append(f"Cover {c['id']} height {c['h']} insufficient to conceal crouched player")

    # 4.3 Validate Act 4 floodgate closing timer is physically beatable with safety margin
    sprint_dist = EVENTS["floodgateX"] - EVENTS["act4AlarmTriggerX"]
    min_run_time = sprint_dist / PHYSICS["runSpeed"]  # ~2.74s
    # Allow for 1 jump + 1 slide + slight hesitation -> require closeDuration >= min_run_time * 1.85
    if EVENTS["floodgateCloseDuration"] < min_run_time * 1.85:
        errors.append(
            f"Floodgate close duration {EVENTS['floodgateCloseDuration']}s too tight for {sprint_dist}px "
            f"(ideal run {min_run_time:.2f}s)"
        )

    # 4.4 Validate checkpoints are ordered and inside acts
    prev_cp = -1
    for act in ACTS:
        cp = act["checkpointX"]
        if not (act["startX"] <= cp < act["endX"]) or cp <= prev_cp:
            errors.append(f"Act {act['id']} checkpointX={cp} invalid")
        prev_cp = cp

    return errors


# ---------------------------------------------------------------------------
# 5. Pure-Python PNG Writer for map_guide.png (zero external PIL dependency)
# ---------------------------------------------------------------------------
def write_png(path: Path, width: int, height: int, rgb_bytes: bytearray) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 3
    for y in range(height):
        raw.append(0)  # filter type 0
        raw.extend(rgb_bytes[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 6))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(png)


def render_map_guide(path: Path) -> None:
    W, H = 1300, 180
    scale_x = W / PHYSICS["worldWidth"]
    scale_y = H / PHYSICS["canvasH"]
    buf = bytearray(W * H * 3)

    def set_px(x: int, y: int, c: tuple[int, int, int]) -> None:
        if 0 <= x < W and 0 <= y < H:
            idx = (y * W + x) * 3
            buf[idx] = c[0]
            buf[idx + 1] = c[1]
            buf[idx + 2] = c[2]

    def fill_rect(x0: float, y0: float, x1: float, y1: float, c: tuple[int, int, int]) -> None:
        ix0, iy0 = max(0, int(x0)), max(0, int(y0))
        ix1, iy1 = min(W, int(x1)), min(H, int(y1))
        for yy in range(iy0, iy1):
            for xx in range(ix0, ix1):
                set_px(xx, yy, c)

    # Background fog
    fill_rect(0, 0, W, H, (14, 20, 26))

    # Act divider vertical lines
    for act in ACTS:
        gx = int(act["startX"] * scale_x)
        fill_rect(gx, 0, gx + 1, H, (45, 62, 74))

    # Searchlight cones
    for sl in SEARCHLIGHTS:
        px = sl["pivotX"] * scale_x
        py = sl["pivotY"] * scale_y
        fill_rect(px - 3, py - 3, px + 4, py + 4, (220, 235, 245))
        # Highlight sweep span on ground
        span = math.tan(sl["sweepAmp"]) * (430 - sl["pivotY"]) * scale_x
        fill_rect(px - span, 120, px + span, 142, (36, 48, 56))

    # Terrain & Water
    for gx in range(W):
        wx = gx / scale_x
        gy = int(terrain_y(wx) * scale_y)
        is_water = any(s["type"] == "water" and s["x1"] <= wx <= s["x2"] for s in SURFACES)
        for yy in range(gy, H):
            set_px(gx, yy, (32, 62, 82) if (is_water and yy < gy + 8) else (24, 28, 32))

    # Covers (green-teal)
    for cov in COVERS:
        gy = terrain_y(cov["x"] + cov["w"] * 0.5)
        fill_rect(
            cov["x"] * scale_x,
            (gy - cov["h"]) * scale_y,
            (cov["x"] + cov["w"]) * scale_x,
            gy * scale_y,
            (46, 128, 108),
        )

    # Obstacles (amber / crimson)
    for obs in OBSTACLES:
        gy = terrain_y(obs["x"] + obs["w"] * 0.5)
        if obs["kind"] == "overhead":
            fill_rect(
                obs["x"] * scale_x,
                (gy - obs["clearance"] - obs["h"]) * scale_y,
                (obs["x"] + obs["w"]) * scale_x,
                (gy - obs["clearance"]) * scale_y,
                (198, 72, 62),
            )
        else:
            fill_rect(
                obs["x"] * scale_x,
                (gy - obs["h"]) * scale_y,
                (obs["x"] + obs["w"]) * scale_x,
                gy * scale_y,
                (186, 146, 78),
            )

    # Crates (bright gold)
    for cr in CRATES:
        gy = terrain_y(cr["x"] + cr["w"] * 0.5)
        fill_rect(
            cr["x"] * scale_x,
            (gy - cr["h"]) * scale_y,
            (cr["x"] + cr["w"]) * scale_x,
            gy * scale_y,
            (238, 198, 92),
        )

    # Floodgate & Goal
    fgx = EVENTS["floodgateX"] * scale_x
    fill_rect(fgx - 2, 40, fgx + 3, 145, (220, 56, 68))
    gx = EVENTS["escapeGoalX"] * scale_x
    fill_rect(gx - 3, 95, gx + 4, 145, (108, 226, 142))

    write_png(path, W, H, buf)


def main() -> None:
    errors = validate_blueprint()
    if errors:
        print("BLUEPRINT VALIDATION FAILED:")
        for e in errors:
            print("  -", e)
        raise SystemExit(1)

    blueprint = {
        "title": "INSIDE · 暗影逃亡",
        "version": 1,
        "physics": PHYSICS,
        "derivedMetrics": {
            "maxJumpHeight": round(MAX_JUMP_H, 2),
            "airTimeSec": round(AIR_TIME, 3),
            "maxJumpSpan": round(MAX_JUMP_SPAN, 2),
            "act4SprintDist": EVENTS["floodgateX"] - EVENTS["act4AlarmTriggerX"],
            "act4MinSprintSec": round(
                (EVENTS["floodgateX"] - EVENTS["act4AlarmTriggerX"]) / PHYSICS["runSpeed"], 2
            ),
        },
        "terrainPoints": TERRAIN_POINTS,
        "acts": ACTS,
        "surfaces": SURFACES,
        "obstacles": OBSTACLES,
        "crates": CRATES,
        "covers": COVERS,
        "searchlights": SEARCHLIGHTS,
        "events": EVENTS,
        "hints": HINTS,
    }

    json_path = OUT_DIR / "map_blueprint.json"
    json_path.write_text(json.dumps(blueprint, ensure_ascii=False, indent=2), encoding="utf-8")

    guide_path = OUT_DIR / "map_guide.png"
    render_map_guide(guide_path)

    print(f"[OK] Blueprint validated & written: {json_path}")
    print(f"[OK] Guide map rendered:           {guide_path}")
    print(
        f"     maxJumpH={MAX_JUMP_H:.1f}px | maxJumpSpan={MAX_JUMP_SPAN:.1f}px | "
        f"Act4 sprint={blueprint['derivedMetrics']['act4MinSprintSec']}s / "
        f"gateClose={EVENTS['floodgateCloseDuration']}s"
    )


if __name__ == "__main__":
    main()
