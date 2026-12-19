// Deterministic blueprint validator for Cat Tank Battle (13x13 grid)
// Tiles: 0=EMPTY, 1=BRICK, 2=STEEL, 3=WATER, 4=BUSH, 5=ICE, 6=BASE

export const GRID = 13;
export const TILE = {
  EMPTY: 0,
  BRICK: 1,
  STEEL: 2,
  WATER: 3,
  BUSH: 4,
  ICE: 5,
  BASE: 6,
};

export const LEVEL_MAPS = [
  {
    name: '灯塔前哨',
    sub: '初试炮火 · 守护金鱼圣殿',
    enemies: ['scout','scout','scout','scout','sniper','scout','scout','sniper','striker','scout'],
    grid: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,0,1,0,1,0,1,0,1,0,1,0],
      [0,1,0,1,0,1,0,1,0,1,0,1,0],
      [0,1,0,1,0,1,2,1,0,1,0,1,0],
      [0,1,0,1,0,0,0,0,0,1,0,1,0],
      [0,0,0,0,4,1,0,1,4,0,0,0,0],
      [1,0,1,1,0,0,0,0,0,1,1,0,1],
      [2,0,0,0,0,1,4,1,0,0,0,0,2],
      [0,0,1,0,1,1,0,1,1,0,1,0,0],
      [0,1,1,0,1,0,0,0,1,0,1,1,0],
      [0,1,0,0,0,0,0,0,0,0,0,1,0],
      [0,1,0,0,0,1,1,1,0,0,0,1,0],
      [0,0,0,0,0,1,6,1,0,0,0,0,0],
    ],
  },
  {
    name: '珊瑚运河',
    sub: '水路伏击 · 巧借灌木迎击',
    enemies: ['scout','scout','sniper','sniper','scout','striker','scout','sniper','striker','scout','heavy','scout'],
    grid: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,0,4,0,0,0,4,0,1,1,0],
      [0,1,2,0,4,1,0,1,4,0,2,1,0],
      [0,0,0,0,0,1,0,1,0,0,0,0,0],
      [3,3,3,0,1,0,0,0,1,0,3,3,3],
      [0,4,4,0,0,0,2,0,0,0,4,4,0],
      [0,1,0,1,1,0,0,0,1,1,0,1,0],
      [0,1,0,1,3,3,0,3,3,1,0,1,0],
      [0,0,0,0,4,0,0,0,4,0,0,0,0],
      [1,1,0,1,0,1,0,1,0,1,0,1,1],
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,0,2,0,1,1,1,0,2,0,1,0],
      [0,0,0,0,0,1,6,1,0,0,0,0,0],
    ],
  },
  {
    name: '黄铜要塞',
    sub: '钢盾林立 · 升星破甲攻坚',
    enemies: ['scout','sniper','striker','scout','sniper','heavy','scout','striker','sniper','scout','striker','sniper','heavy','striker'],
    grid: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,2,0,1,0,1,0,1,0,1,0,2,0],
      [0,1,0,1,0,2,0,2,0,1,0,1,0],
      [0,0,0,0,0,1,0,1,0,0,0,0,0],
      [1,1,2,0,1,1,4,1,1,0,2,1,1],
      [0,0,0,0,4,0,0,0,4,0,0,0,0],
      [2,0,1,0,0,2,0,2,0,0,1,0,2],
      [0,0,1,1,0,0,0,0,0,1,1,0,0],
      [0,4,0,1,1,0,1,0,1,1,0,4,0],
      [0,4,0,0,0,0,1,0,0,0,0,4,0],
      [0,1,0,1,0,0,0,0,0,1,0,1,0],
      [0,1,0,1,0,1,1,1,0,1,0,1,0],
      [0,0,0,0,0,1,6,1,0,0,0,0,0],
    ],
  },
  {
    name: '贝壳冰港',
    sub: '冰面漂移 · 抢占高地先机',
    enemies: ['scout','sniper','scout','striker','sniper','striker','heavy','scout','sniper','striker','scout','heavy','sniper','striker','scout','heavy'],
    grid: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,5,5,1,0,5,0,5,0,1,5,5,0],
      [0,5,1,1,0,1,0,1,0,1,1,5,0],
      [0,0,0,0,5,5,5,5,5,0,0,0,0],
      [3,3,0,1,5,2,5,2,5,1,0,3,3],
      [0,0,0,0,4,5,5,5,4,0,0,0,0],
      [1,1,0,5,5,0,4,0,5,5,0,1,1],
      [0,4,0,1,0,0,1,0,0,1,0,4,0],
      [0,1,0,0,5,1,1,1,5,0,0,1,0],
      [0,1,0,5,5,0,0,0,5,5,0,1,0],
      [2,0,0,0,0,0,0,0,0,0,0,0,2],
      [0,1,0,1,0,1,1,1,0,1,0,1,0],
      [0,0,0,0,0,1,6,1,0,0,0,0,0],
    ],
  },
  {
    name: '双子灯塔',
    sub: '交叉火力 · 守住两岸防线',
    enemies: ['sniper','striker','scout','sniper','heavy','striker','scout','sniper','striker','heavy','scout','sniper','striker','heavy','scout','striker','sniper','heavy'],
    grid: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,2,1,0,0,4,0,0,1,2,1,0],
      [0,1,0,1,0,3,3,3,0,1,0,1,0],
      [0,0,0,0,0,0,4,0,0,0,0,0,0],
      [1,4,4,1,0,1,2,1,0,1,4,4,1],
      [0,1,1,0,0,0,0,0,0,0,1,1,0],
      [3,3,0,0,2,0,4,0,2,0,0,3,3],
      [0,0,0,1,1,0,0,0,1,1,0,0,0],
      [0,2,0,1,0,0,1,0,0,1,0,2,0],
      [0,1,0,0,4,1,1,1,4,0,0,1,0],
      [0,1,0,1,0,0,0,0,0,1,0,1,0],
      [0,0,0,1,0,1,1,1,0,1,0,0,0],
      [0,0,0,0,0,1,6,1,0,0,0,0,0],
    ],
  },
  {
    name: '喵王海湾',
    sub: '终极决战 · 粉碎海盗猫舰队',
    enemies: ['striker','sniper','heavy','scout','striker','sniper','heavy','striker','sniper','scout','heavy','striker','sniper','heavy','striker','sniper','heavy','striker','sniper','heavy'],
    grid: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,2,1,0,4,1,0,1,4,0,1,2,0],
      [0,1,5,0,4,2,0,2,4,0,5,1,0],
      [0,0,5,0,0,1,0,1,0,0,5,0,0],
      [1,1,2,0,3,3,0,3,3,0,2,1,1],
      [0,4,0,0,0,5,5,5,0,0,0,4,0],
      [0,4,1,2,0,1,2,1,0,2,1,4,0],
      [0,0,1,0,0,0,0,0,0,0,1,0,0],
      [3,0,0,0,1,1,4,1,1,0,0,0,3],
      [1,1,0,2,0,0,4,0,0,2,0,1,1],
      [0,0,0,0,0,1,0,1,0,0,0,0,0],
      [0,1,0,1,0,1,1,1,0,1,0,1,0],
      [0,0,0,0,0,1,6,1,0,0,0,0,0],
    ],
  },
];

const PASSABLE = new Set([TILE.EMPTY, TILE.BRICK, TILE.BUSH, TILE.ICE]);
const ENEMY_SPAWNS = [[0, 0], [6, 0], [12, 0]];
const PLAYER_SPAWN = [4, 12];
const BASE_POS = [6, 12];
const BASE_RING = [[5, 12], [5, 11], [6, 11], [7, 11], [7, 12]];

function bfsReachable(grid, start, goal) {
  const [sx, sy] = start;
  const [gx, gy] = goal;
  const seen = new Set([`${sx},${sy}`]);
  const q = [[sx, sy]];
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === gx && y === gy) return true;
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) continue;
      const k = `${nx},${ny}`;
      if (seen.has(k)) continue;
      const t = grid[ny][nx];
      if (!PASSABLE.has(t)) continue;
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  return false;
}

let allPass = true;
LEVEL_MAPS.forEach((lv, i) => {
  const errs = [];
  if (lv.grid.length !== GRID || lv.grid.some(r => r.length !== GRID)) {
    errs.push('Grid dimensions must be 13x13');
  }
  if (lv.grid[BASE_POS[1]][BASE_POS[0]] !== TILE.BASE) {
    errs.push(`Base missing at (${BASE_POS})`);
  }
  for (const [rx, ry] of BASE_RING) {
    if (lv.grid[ry][rx] !== TILE.BRICK) {
      errs.push(`Base ring (${rx},${ry}) is ${lv.grid[ry][rx]}, expected BRICK(1)`);
    }
  }
  if (lv.grid[PLAYER_SPAWN[1]][PLAYER_SPAWN[0]] !== TILE.EMPTY) {
    errs.push(`Player spawn (${PLAYER_SPAWN}) not EMPTY`);
  }
  for (const [sx, sy] of ENEMY_SPAWNS) {
    if (lv.grid[sy][sx] !== TILE.EMPTY) {
      errs.push(`Enemy spawn (${sx},${sy}) not EMPTY`);
    }
    if (!bfsReachable(lv.grid, [sx, sy], PLAYER_SPAWN)) {
      errs.push(`No path from enemy spawn (${sx},${sy}) to player (${PLAYER_SPAWN})`);
    }
    if (!bfsReachable(lv.grid, [sx, sy], [6, 11])) {
      errs.push(`No path from enemy spawn (${sx},${sy}) to base guard (6,11)`);
    }
  }
  if (errs.length) {
    allPass = false;
    console.error(`[FAIL] L${i + 1} ${lv.name}:`, errs.join('; '));
  } else {
    console.log(`[PASS] L${i + 1} ${lv.name} (${lv.enemies.length} enemies)`);
  }
});

if (!allPass) process.exit(1);
console.log(`All ${LEVEL_MAPS.length} Cat Tank maps validated PASS.`);
