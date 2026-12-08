# Director's Creative Brief — 《HOLLOWCORE》复刻版

> **Pipeline Rule**: Stage 1 of `ai-game-pipeline`. Code owns precision (9-floor procedural dungeon topology, BFS room/lift reachability, bullet-hell hitbox & i-frame math, implant balance); 90s anime cel-shading aesthetics + Web Audio synthwave soundscape own atmosphere.

## 1. Core Vision & Fantasy
- **One-line Pitch**: *Nine floors down, one core, no way back up.* A 90s anime-inspired top-down sci-fi bullet-hell dungeon shooter with i-frame rolls, Arc/Flare spells, Overdrive bullet-clearing surges, environmental hazards, and 3 Core Guardian bosses (Floors 3, 6, 9).
- **Genre & Target Platform**: Top-Down Twin-Stick Bullet-Hell Roguelite — Desktop (WASD + Mouse), Gamepad, and Touch Dual-Stick.
- **Core Loop**:
  1. Drop into a locked-down sci-fi chamber; dodge bright slow bullet-hell patterns using pillars and i-frame rolls (`Space` / `Shift` / `Right-Click`).
  2. Chain **Arc** (`Q`, lightning jumps across foes & water puddles) and **Flare** (`E`, burns floor & detonates red explosive drums).
  3. Rapid kills charge **Overdrive** (`F`) — unleashes an anime shockwave that vaporizes all enemy bullets and arcs lightning across the room.
  4. Clear the lockdown to power the **Lift**, descend to the next floor, pick 1 of 3 **Implants**, and face Core Guardians on Floors 3, 6, and 9.
- **Controls**:
  - Move: `W A S D` / Arrow keys
  - Aim & Fire: Mouse cursor + Left Click
  - Roll (i-frames): `Space` / `Shift` / Right Click
  - Spells: `Q` (Arc Lightning), `E` (Flare), `F` (Overdrive)
  - Reload: `R` | Mute: `M`

## 2. Visual Style Bible (90s Sci-Fi Anime — Akira / Ghost in the Shell / BLAME!)
- **Camera & Perspective**: Crisp top-down 2.5D orthographic with subtle wall elevation extrusions, velocity/aim look-ahead, recoil kick, and hitstop.
- **Color Palette (7 Anchor Colors)**:
  - Facility Shadow: `#090d14`
  - Zone 1 Sub-Transit Steel: `#192432`
  - Zone 2 Cryo Lab Ice: `#122634`
  - Zone 3 Core Reactor Crimson: `#241118`
  - Arc Cyan (Hero / Lightning): `#3ef3ff`
  - Flare Amber (Explosions / Fire): `#ff7a29`
  - Enemy Bullet Magenta: `#ff2e6b`
- **Readability Rules**:
  - Enemy bullets have pure-white hot cores with high-contrast magenta/amber outer halos so bullet patterns remain crystal-clear even in chaotic fights.
  - Player hitbox (`r = 7px`) is forgivingly smaller than visual torso (`r = 12px`) for fair bullet-hell weaving.

## 3. Precision & Physics Specification (Code-Owned)
- **Arena Grid**: `24 × 15` tiles (`tileSize = 40px` → `960 × 600` world room) scaled crisply to viewport.
- **3 Zones × 9 Floors**:
  - **Floors 1–3 (SUB-TRANSIT)**: Water puddles (conduct Arc lightning), explosive drums, concrete pillars. **Floor 3 Boss: RAIL WARDEN**.
  - **Floors 4–6 (CRYO LABS)**: Cryo pods (shatter to freeze nearby enemies), healing tanks, glass dividers. **Floor 6 Boss: CRYO SERAPH**.
  - **Floors 7–9 (CORE REACTOR)**: Venting flare grates (periodic fire jets), high-voltage pillars. **Floor 9 Boss: THE HOLLOW CORE**.
- **Named Combat Constants**:
  - `PLAYER_SPEED = 235` px/s, `ROLL_SPEED = 470` px/s, `ROLL_DUR = 0.28` s, `ROLL_IFRAMES = 0.21` s, `ROLL_CD = 0.55` s
  - `PLAYER_HITBOX_R = 7` px, `MAX_HP = 100`, `MAG_SIZE = 16`, `RELOAD_TIME = 0.95` s
  - `ARC_CD = 4.2` s, `FLARE_CD = 6.0` s, `OVERDRIVE_MAX = 100`

## 4. Verification Checklist
- [ ] `pipeline/blueprint/map_blueprint.json` validates all 9 floor templates via BFS (spawn → lift strictly reachable, zero overlapping obstacles)
- [ ] `pipeline/blueprint/map_guide.png` generated for visual room audit
- [ ] `pipeline/sprites/sprites.json` validates bottom-center anchor alignment for hero, 4 enemy archetypes, and 3 Core Guardians
- [ ] Headless Node.js verification via `window.__game` confirms shooting, rolling i-frames, Arc/Flare/Overdrive bullet-clearing, implant selection, and Floor 1→9 progression with zero errors
