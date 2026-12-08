# Director's Creative Brief — 《INSIDE · 暗影逃亡 (INSIDE: THE CHASE)》

> **Pipeline Rule**: Stage 1 of `ai-game-pipeline`. Code owns precision (level topology, jump/slide clearance, spotlight sweep timing, chase pacing); procedural art + volumetric lighting + Web Audio own atmosphere.

## 1. Core Vision & Fantasy
- **One-line Pitch**: A Playdead *INSIDE*-inspired 2.5D atmospheric side-scrolling chase escape where a lone red-shirted boy flees through rain-soaked woods, razor-wire ditches, searchlight yards, and a closing industrial floodgate under suffocating pursuit.
- **Genre & Target Platform**: 2.5D Cinematic Side-Scrolling Stealth/Chase Platformer — Desktop 16:9 (Keyboard) + Touch controls fallback.
- **Core Loop (Continuous 90–120s 4-Act Chase with Seamless Checkpoints)**:
  1. **Run & Vault**: Sprint across uneven mud, rain-slick timber, and shallow water; vault low crates and jump trenches with heavy, grounded momentum.
  2. **Slide & Duck**: Slide under razor-wire gaps and industrial gates (`S` / `↓` while running) or crouch behind cover to hold breath and slip past sweeping searchlights.
  3. **Suffocation Tension**: Holding breath drains lung oxygen (vignette tightens, heartbeat spikes, audio muffles); staying exposed to searchlights triggers a 0.55s laser-lock tranquilizer shot; slowing down lets hounds or guards close the gap.
  4. **Final Escape**: Dive-slide beneath the descending heavy steel floodgate before it seals shut.
- **Controls**:
  - Move / Sprint: `A` / `D` or `←` / `→`
  - Jump / Vault / Climb: `W` / `↑` / `Space`
  - Crouch / Hold Breath (stationary) / Slide (moving): `S` / `↓` / `Shift`
  - Push / Pull Crate: Hold `E` (or press against crate)
  - Restart from Checkpoint: `R`
  - Mute Audio: `M`

## 2. Visual Style Bible (INSIDE Monochrome-Noir + Single Red Focal Point)
- **Camera & Perspective**: 2.5D side-scrolling cinematic camera (16:9 letterboxed 2.2:1 feel) with velocity look-ahead, subtle breathing sway, dynamic zoom-in when danger closes within 220px, and impact recoil.
- **Lighting & Mood**: Oppressive rainy night fog pierced by volumetric searchlights, truck headlights, and handheld flashlight cones with drifting mist specks and slanted rain streaks.
- **Color Palette (7 Anchor Colors)**:
  - Abyssal Fog Sky: `#0b1015`
  - Mid-Forest Mist: `#18222b`
  - Distant Concrete Haze: `#2a3640`
  - Foreground Silhouette Black: `#050709`
  - Searchlight Beam Cold White: `#d8e6f0`
  - Danger Lock Crimson: `#d92b3a`
  - Boy's Red Sweater (sole warm accent): `#9b262c`
- **Silhouette & Readability Rules**:
  - Background layers stay strictly low-contrast desaturated blue-grey (`#0b1015`–`#2a3640`) so the boy's red sweater, white searchlight cones, and glowing hound eyes pop instantaneously.
  - Zero floating shadows: every entity casts a grounded contact shadow aligned to exact terrain height `terrainY(x)`.
- **Forbidden Visuals**:
  - No neon arcade HUD, no health bars, no floating damage numbers, no cartoon squashiness, no bright saturated UI chrome.

## 3. Precision & Physics Specification (Code-Owned)
- **World Dimensions**: Continuous horizontal corridor `0 .. 5200 px`, base ground around `y = 430` (on 960×540 logical canvas).
- **4 Seamless Acts & Checkpoints**:
  - **Act 1 (`x: 0..1350`) — Misty Woods**: Truck headlights + pursuing guard with sweeping flashlight; fallen logs, crouch-cover bushes, climbable crate wall.
  - **Act 2 (`x: 1350..2750`) — Razor-Wire Marsh**: Hound pack release! 2 relentless hounds sprint and lunge; shallow water slows movement; razor-wire slide gaps + vaultable barriers leading to slam-shut chainlink gate.
  - **Act 3 (`x: 2750..4150`) — Searchlight Yard**: Dual overhead rotating searchlight towers + concrete cover walls + pushable cover cart; getting caught locks laser for `0.55s` before lethal tranquilizer shot.
  - **Act 4 (`x: 4150..5200`) — Closing Floodgate**: Final alarm sprint! Hounds break through behind while steel floodgate descends; player must slide under the closing clearance (`<= 34px`) before sealing.
- **Named Movement & Physics Constants**:
  - `GRAVITY = 1520` px/s²
  - `RUN_SPEED = 248` px/s (water: `168` px/s, crouch: `92` px/s, slide burst: `325` px/s)
  - `JUMP_VEL = -520` px/s (max jump height ≈ `89 px`, max horizontal jump span ≈ `168 px`)
  - `COYOTE_TIME = 0.11` s (6–7 frames @ 60Hz)
  - `JUMP_BUFFER = 0.11` s
  - `PLAYER_STAND_H = 52` px, `PLAYER_CROUCH_H = 26` px, `PLAYER_SLIDE_H = 22` px
  - `PLAYER_W = 20` px
  - `MAX_BREATH = 4.2` s (drains while holding breath in cover; recovers when standing/running)
- **Game Feel (Juice)**:
  - 6-frame hitstop on capture/tranquilizer impact, sharp chromatic aberration + heartbeat pulse, screen shake proportional to hound proximity & truck rumble, procedural 2-bone IK limbs with wet mud/water foot splashes.

## 4. Asset & Procedural Rig Manifest
| Asset ID | Category | Pivot / Geometry | Notes |
|---|---|---|---|
| `boy_rig` | Procedural IK Character | Bottom-center foot anchor `(0, 0)` | 2-bone IK legs, torso lean, head look-back when danger < 240px |
| `hound_rig` | Procedural IK Pursuer | Bottom-center paw anchor `(0, 0)` | 4-leg gallop cycle, red eye glint, lunge telegraph |
| `guard_rig` | Procedural IK Pursuer | Bottom-center boot anchor `(0, 0)` | Volumetric flashlight cone attached to hand bone |
| `map_blueprint` | Level Geometry | `pipeline/blueprint/map_blueprint.json` | Single source of truth for terrain, obstacles, cover, lights, triggers |

## 5. Audio Manifest (Web Audio Synthesized Cinema Soundscape)
- **Routing**: `sources -> dynamicLowpass(suffocation) -> master -> DynamicsCompressor -> AnalyserNode -> destination`
- **BGM / Ambience**:
  - Rain noise bed (bandpass-filtered pink noise + subtle thunder rumble)
  - Sub-bass tension drone (detuned 46Hz/48.5Hz saws through sweeping lowpass modulated by threat distance)
  - Dynamic heartbeat (`lub-dub` 60–180 BPM driven by threat + breath depletion)
- **SFX**:
  - Surface-aware footsteps (`mud`, `water`, `wood`, `concrete`, `metal`)
  - Hound bark, snarl, pant, and lunge snap
  - Searchlight lock alarm beep + tranquilizer dart whip
  - Heavy steel floodgate hydraulic groan & slam
  - Breath inhale/exhale & gasp

## 6. Verification Checklist
- [ ] `pipeline/blueprint/map_blueprint.json` passes automated jump-span, slide-clearance, cover-safety, and chase-timing validation
- [ ] `pipeline/blueprint/map_guide.png` generated for visual layout audit
- [ ] `pipeline/sprites/sprites.json` validates zero foot-anchor drift across all poses
- [ ] Runtime exposes `window.__game` (`step(n)`, `input(keys)`, `state()`, `teleport(x)`) and passes automated headless Node/JS simulation smoke tests with zero errors
