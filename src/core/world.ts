// Sinh bản đồ, vật cản, nước và va chạm.
import type { Point, RegionId, SpatialGrid, World, Zone, ZoneId } from '../types';
import { WATER_MASK } from '../assets';
import { TAU, clamp } from './math';
import { build } from './state';
import { QUEST_PLACES } from '../data/nhiem-vu';
import { REGIONS } from '../data/regions';
import { MONG } from '../data/tu-vi';
import { LANDS, SECRET_ZONES, ZONES, type Land } from '../data/the-gioi/dai-luc';
import { PAD_X, PAD_Y, UNIT, toPxX, toPxY, worldPxH, worldPxW } from '../render/view';

/** Tên gốc của vật mang màu riêng từng đại lục: 'p/thome_reu' là nhà 'p/thome' phủ rêu (T24) */
const baseSprite = (f: string) => f.replace(/_(reu|cat|bien)$/, '');

const HOUSE_SPRITES = new Set([
  'p/tdabao',
  'p/co_thu',
  'p/co_thu_dem',
  'p/thall',
  'p/tsmith',
  'p/tteahouse',
  'p/tinn',
  'p/thut',
  'p/thut_tuyet',
  'p/thut_nau',
  'p/thut_xam',
  'p/thome',
  'p/thome_nau',
  'p/thome_xam',
  'p/thome_do',
  'p/tbarn',
  'p/tstable',
  'p/ttavern',
  'p/ttemple',
  'p/ttower',
  'p/tbamboo',
  'p/tpavilion',
  'p/tlibrary',
  'p/tturret',
  'p/tstage',
  'p/tlookout',
  'p/tfort',
  'p/twall',
  'p/tmill',
  'p/tcommand',
  'p/tcell',
]);

const STALL_SPRITES = new Set(['p/tfood', 'p/tfish', 'p/tcloth', 'p/tawning', 'p/vtent', 'p/suon']);

const SWAY_SPRITES = new Set(['p/vbanner', 'p/vlantern']);

const CHIMNEY_SPRITES = new Set([
  'p/thut',
  'p/thut_tuyet',
  'p/thut_nau',
  'p/thut_xam',
  'p/thome',
  'p/thome_nau',
  'p/thome_xam',
  'p/thome_do',
  'p/tinn',
  'p/tsmith',
  'p/tteahouse',
  'p/ttavern',
]);

const TREE_SPRITES = new Set([
  'p/fir',
  'p/fir_nho',
  'p/fir_to',
  'p/snag',
  'p/pear',
  'p/bamboo',
  'p/pine',
  'p/pine_nho',
  'p/banyan',
  'p/maple',
  'p/peach',
  'p/willow',
  'p/ginkgo',
  'p/bamboo_nho',
  'p/banyan_nho',
  'p/snag_dam',
  'p/dua',
  'p/xuong_rong',
  'p/xuong_rong_hoa',
]);

const GLOW_FLORA_SPRITES = new Set(['p/mushroom', 'p/lingzhi', 'p/moss']);

const GRID_CELL = 128;

/** Khoảng cách từ điểm tới đoạn thẳng */
function segDist(x: number, y: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
}

function buildSpatialGrid(w: number, h: number, props: any[], deco: any[], water: any[]): SpatialGrid {
  const cols = Math.max(1, Math.ceil(w / GRID_CELL));
  const rows = Math.max(1, Math.ceil(h / GRID_CELL));
  const total = cols * rows;
  const gProps: any[][] = Array.from({ length: total }, () => []);
  const gDeco: any[][] = Array.from({ length: total }, () => []);
  const gWater: any[][] = Array.from({ length: total }, () => []);
  const putInto = (arr: any[], buckets: any[][]) => {
    for (let i = 0; i < arr.length; i++) {
      const o = arr[i];
      const cx = clamp(Math.floor(o.x / GRID_CELL), 0, cols - 1);
      const cy = clamp(Math.floor(o.y / GRID_CELL), 0, rows - 1);
      buckets[cy * cols + cx].push(o);
    }
  };
  putInto(props, gProps);
  putInto(deco, gDeco);
  putInto(water, gWater);
  return { cell: GRID_CELL, cols, rows, props: gProps, deco: gDeco, water: gWater };
}

const QUEST_ZONES: Record<ZoneId, Zone> = {};

/** Khu theo mã, đã gộp người, chỗ phải tới, món nhặt và bãi quái mà nhiệm vụ thêm vào (T14) */
export function getZone(id: ZoneId): Zone | undefined {
  const z = ZONES[id] ?? SECRET_ZONES[id];
  const q = z && QUEST_PLACES[id];
  if (!q) {
    return z;
  }
  return (QUEST_ZONES[id] ??= {
    ...z,
    npcs: [...z.npcs.map((n) => (q.tru?.[n.id] ? { ...n, tru: q.tru[n.id] } : n)), ...(q.npcs ?? [])],
    spots: [...z.spots, ...(q.spots ?? [])],
    pickups: [...z.pickups, ...(q.pickups ?? [])],
    packs: [...z.packs, ...(q.packs ?? [])],
    doi: q.doi,
  });
}

/** Đại lục theo mã vùng; đại lục chưa dựng xong thì tạm về Băng Thiên */
export const continentOf = (reg: RegionId): Land => LANDS.find((c) => c.region === reg) ?? LANDS[0];
/** Mọi khu của một đại lục theo thứ tự đi: khu chính, khu phụ, thành lớn, khu Trúc Cơ (T35) */
export const zonesOfLand = (c: Land): ZoneId[] => [
  ...c.main,
  ...c.side.map((s) => s.id),
  ...(c.city ? [c.city] : []),
  ...c.far,
  c.hiem,
];

export const currentRegion = (): RegionId => (world.zone ? world.zone.region : build.reg);
/** Đại lục dùng cho Bí cảnh lệnh, kệ sách, Vấn Kiếp Đài: ở Hiểm Địa Tứ Lục không có mấy thứ đó nên tính theo quê */
export const landRegion = (): RegionId => (REGIONS[currentRegion()].hoang ? build.reg : currentRegion());

/** Linh khí nơi đang đứng: đất mỏng thì thiền và hồi linh lực chậm lại */
export const khiMul = (): number => (world.zone?.mong ? MONG.khi : 1);

export const mapObstacles = () => world.props.filter((q) => q.r && !q.broken);

/** Di chuyển nhưng không bước xuống nước */
export function walkTo(o: Point, x: number, y: number) {
  if (world.block) {
    if (world.wet(x, o.y + 2)) {
      x = o.x;
    }
    if (world.wet(x, y + 2)) {
      y = o.y;
    }
  }
  o.x = x;
  o.y = y;
}

/** Đẩy ra khỏi vật cản và mép sân */
export function collide(o: Point, r: number) {
  const x0 = o.x;
  const y0 = o.y;
  o.x = clamp(o.x, 34 + r, world.w - 34 - r);
  o.y = clamp(o.y, 64 + r, world.h - 30 - r);
  if (!world.obs) {
    return;
  }
  for (const q of world.obs) {
    // loại nhanh vật ở xa trước khi tính khoảng cách, khu đông có hơn 300 vật cản
    const k = q.r + r;
    const dx = o.x - q.x;
    const dy = (o.y - q.y) * 1.35;
    if (dx >= k || dx <= -k || dy >= k || dy <= -k) {
      continue;
    }
    const d = Math.hypot(dx, dy);
    if (d < 0.01) {
      // đúng tâm vật cản thì không biết đẩy phía nào: đẩy ra trước, đừng coi là chỗ trống
      o.y = q.y + k / 1.35;
    } else if (d < k) {
      o.x = q.x + ((o.x - q.x) / d) * k;
      o.y = q.y + ((o.y - q.y) / d) * k;
    }
  }
}

const uot = (x: number, y: number): boolean => !!world.block && !!world.wet(x, y + 2);

/** Đẩy khỏi vật cản mà không rơi xuống nước (T44): bị đẩy ra nước thì thôi không đẩy; lỡ đang ở dưới nước thì lên bờ gần nhất */
export function settle(o: Point, r: number) {
  const x0 = o.x;
  const y0 = o.y;
  collide(o, r);
  if (!uot(o.x, o.y)) {
    return;
  }
  if (!uot(x0, y0)) {
    o.x = x0;
    o.y = y0;
    return;
  }
  for (let d = 4; d <= 160; d += 4) {
    for (let i = 0; i < 16; i++) {
      const x = o.x + Math.cos((i * TAU) / 16) * d;
      const y = o.y + Math.sin((i * TAU) / 16) * d;
      const trong = x > 34 + r && x < world.w - 34 - r && y > 64 + r && y < world.h - 30 - r;
      if (trong && !uot(x, y)) {
        o.x = x;
        o.y = y;
        collide(o, r);
        if (uot(o.x, o.y)) {
          o.x = x;
          o.y = y;
        }
        return;
      }
    }
  }
}

export let world: World = {
  w: 720,
  h: 560,
  props: [],
  deco: [],
  water: [],
};

export function buildMap(zone?: Zone) {
  if (zone) {
    buildZoneMap(zone);
    return;
  }
  const w = 720;
  const h = 560;
  let s = 97;
  const q = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const r = REGIONS[build.reg];
  const pick = (a) => a[Math.floor(q() * a.length)];
  const playW = Math.round(w * UNIT);
  const playH = Math.round(h * UNIT);
  const worldW = worldPxW(w);
  const worldH = worldPxH(h);
  const cols = worldW >> 3;
  const wb = WATER_MASK[build.reg];
  const isW = (X, Y) => {
    const i = (Y >> 3) * cols + (X >> 3);
    return X < 0 || Y < 0 || X >= worldW || Y >= worldH || !!((wb[i >> 3] >> (7 - (i & 7))) & 1);
  };
  world = {
    w,
    h,
    zone: undefined,
    bg: build.reg,
    props: [],
    deco: [],
    water: [],
  };
  const cx = worldW / 2;
  const cy = worldH / 2;
  const put = (f, X, Y, rr, o = {}) =>
    world.props.push({
      f: 'p/' + f,
      x: (X - PAD_X) / UNIT,
      y: (Y - PAD_Y) / UNIT,
      r: rr,
      ...o,
    });
  const far = (X, Y, d) => world.props.every((p) => Math.hypot(toPxX(p.x) - X, (toPxY(p.y) - Y) * 1.3) > d);
  const road = (X, Y, w = 96) => Math.abs(X - cx) < w || Math.abs(Y - cy) < w * 0.82;
  const wet = (X, Y) => isW(X, Y) || isW(X - 20, Y) || isW(X + 20, Y) || isW(X, Y - 12) || isW(X, Y + 10); // trong sân: đèn, cờ, cổng, công trình
  for (const [x, y] of [
    [-196, -116],
    [196, -116],
    [-196, 132],
    [196, 132],
  ]) {
    put('lamp', cx + x, cy + y, 7, {
      l: 1,
    });
  }
  for (const x of [-104, 104]) {
    put('vlantern', cx + x, cy - 300, 6, {
      l: 1,
      fx: x > 0,
    });
  }
  put('tgate', cx, PAD_Y + 46, 0, {
    gate: 1,
  });
  for (const x of [-150, 150]) {
    put('vbanner', cx + x, PAD_Y + 66, 5, {
      fx: x > 0,
    });
  }
  put(r.land[0], PAD_X + 150, PAD_Y + 128, 34, {
    big: 1,
  });
  put(r.land[1], PAD_X + playW - 150, PAD_Y + 128, 34, {
    big: 1,
  });
  put('tripod', cx - 262, cy + 6, 13);
  put('stele', cx + 262, cy + 6, 12);
  // cây viền dày, càng ra ngoài càng nhiều
  for (let k = 0; k < 1500 && world.props.length < 150; k++) {
    const X = q() * worldW;
    const Y = 60 + q() * (worldH - 40);
    const ed = Math.max(Math.abs(X - cx) - 576, Math.abs(Y - cy) - 448);
    if (ed < -34 || road(X, Y, ed > 30 ? 84 : 104) || wet(X, Y)) {
      continue;
    }
    if (far(X, Y, ed < 20 ? 52 : 44)) {
      put(pick(r.tree), X, Y, ed < 8 ? 8 : 0, {
        t: 1,
        fx: q() < 0.5,
      });
    }
  }
  for (let k = 0; k < 60; k++) {
    const X = PAD_X + 90 + q() * (playW - 180);
    const Y = PAD_Y + 150 + q() * (playH - 250);
    if (road(X, Y, 112) || wet(X, Y) || Math.hypot((X - cx) / 400, (Y - cy) / 300) < 1.06 || !far(X, Y, 92)) {
      continue;
    }
    const t = q() < 0.42;
    put(t ? pick(r.tree) : pick(['boulder', ...r.deco.filter((d) => BIG_DECO.has(d))]), X, Y, t ? 8 : 12, {
      t,
      fx: q() < 0.5,
    });
    if (world.props.length > 178) {
      break;
    }
  }
  for (let k = 0; k < 260 && world.deco.length < 110; k++) {
    const X = q() * worldW;
    const Y = q() * worldH;
    if (road(X, Y, 88) || isW(X, Y) || Math.hypot((X - cx) / 372, (Y - cy) / 272) < 1.05) {
      continue;
    }
    const f = pick(r.deco);
    if (!BIG_DECO.has(f)) {
      world.deco.push({
        f: 'p/' + f,
        x: (X - PAD_X) / UNIT,
        y: (Y - PAD_Y) / UNIT,
        fx: q() < 0.5,
      });
    }
  }
  if (build.reg == 'truc' || build.reg == 'dao') {
    for (let k = 0; k < 400 && world.water.length < 16; k++) {
      const X = q() * worldW;
      const Y = q() * worldH;
      if (
        isW(X, Y) &&
        isW(X - 24, Y) &&
        isW(X + 24, Y) &&
        isW(X, Y - 20) &&
        isW(X, Y + 16) &&
        (build.reg == 'truc' || q() < 0.12)
      ) {
        world.water.push({
          f: 'p/' + pick(['lotus', 'lily', 'lily']),
          x: (X - PAD_X) / UNIT,
          y: (Y - PAD_Y) / UNIT,
        });
      }
    }
  }
  world.sp = [];
  for (let k = 0; k < 4000 && world.sp.length < 130; k++) {
    const X = q() * worldW;
    const Y = q() * worldH;
    if (isW(X, Y) && isW(X - 9, Y) && isW(X + 9, Y)) {
      world.sp.push([X, Y, q() * 9, (3 + q() * 6) | 0]);
    }
  }
  // nước chặn đường đi
  world.wet = (x, y) => isW(toPxX(x) | 0, toPxY(y) | 0);
  world.block = build.reg != 'tuyet';
  world.grid = buildSpatialGrid(w, h, world.props, world.deco, world.water);
}

function buildZoneMap(zone: Zone) {
  let s = 97;
  for (let i = 0; i < zone.id.length; i++) {
    s = (s * 31 + zone.id.charCodeAt(i)) % 2147483647;
  }
  if (s < 1) {
    s = 97;
  }
  const q = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = <T>(a: T[]): T => a[Math.floor(q() * a.length)];
  const r = REGIONS[zone.region];
  const bgKey = zone.bg ?? zone.id;
  const w = zone.w;
  const h = zone.h;
  const playW = Math.round(w * UNIT);
  const playH = Math.round(h * UNIT);
  const worldW = worldPxW(w);
  const worldH = worldPxH(h);
  const cols = worldW >> 3;
  const wb = WATER_MASK[bgKey];
  const isW = (X: number, Y: number): boolean => {
    if (X < 0 || Y < 0 || X >= worldW || Y >= worldH) {
      return true;
    }
    if (!wb) {
      return false;
    }
    const i = (Y >> 3) * cols + (X >> 3);
    return !!((wb[i >> 3] >> (7 - (i & 7))) & 1);
  };
  world = {
    w,
    h,
    zone,
    bg: bgKey,
    props: [],
    deco: [],
    water: [],
    sp: [],
  };
  const cx = worldW / 2;
  const cy = worldH / 2;
  // Đặt toàn bộ vật thể tĩnh của khu (nhà, giếng, đèn, biển, cầu, đá...)
  const isDark = zone.amb !== undefined;
  for (const pr of zone.props) {
    const entry: Record<string, unknown> = {
      f: pr.f,
      x: pr.x,
      y: pr.y,
      r: pr.r,
    };
    if (pr.fx) {
      entry.fx = true;
    }
    if (pr.f === 'p/lamp' || pr.f === 'p/vlantern' || pr.f === 'p/vcamp') {
      entry.l = 1;
      if (!isDark || pr.light) {
        entry.dyn = 1;
      }
    } else if (isDark && (pr.f === 'p/quartz' || pr.f === 'p/cot_bang')) {
      // Trong Băng Phách Động, mọi tinh thạch và cột băng đều phát quầng sáng vẽ sẵn; chỉ vài cụm lớn (light: true) thêm đèn động WebGL
      entry.l = 2;
      if (pr.light) {
        entry.dyn = 1;
      }
    } else if (isDark && GLOW_FLORA_SPRITES.has(pr.f)) {
      entry.l = 3;
    }
    const base = baseSprite(pr.f);
    if (HOUSE_SPRITES.has(base)) {
      entry.big = 1;
    } else if (STALL_SPRITES.has(base)) {
      entry.stall = 1;
    }
    if (pr.f === 'p/tgate' || pr.f === 'p/varch') {
      entry.gate = 1;
    }
    if (TREE_SPRITES.has(pr.f)) {
      entry.t = 1;
    }
    if (SWAY_SPRITES.has(pr.f)) {
      entry.sway = 1;
    }
    if (zone.safe && CHIMNEY_SPRITES.has(base)) {
      entry.chimney = 1;
    }
    world.props.push(entry);
  }
  const put = (f: string, X: number, Y: number, rr: number, o: Record<string, unknown> = {}) =>
    world.props.push({
      f: 'p/' + f,
      x: (X - PAD_X) / UNIT,
      y: (Y - PAD_Y) / UNIT,
      r: rr,
      ...o,
    });
  // so bình phương và tính sẵn khoảng chừa một lần: sinh cây thử hàng nghìn chỗ, chậm là lúc qua cổng bị khựng
  const far = (X: number, Y: number, d: number) => {
    for (const p of world.props) {
      const dx = toPxX(p.x) - X;
      const dy = (toPxY(p.y) - Y) * 1.3;
      if (dx * dx + dy * dy <= d * d) {
        return false;
      }
    }
    return true;
  };
  const chua = zone.props.map((pr) => {
    const base = baseSprite(pr.f);
    const k = HOUSE_SPRITES.has(base) ? 86 : STALL_SPRITES.has(base) ? 56 : Math.max(40, pr.r + 34);
    return [pr.x, pr.y, k * k];
  });
  const wet = (X: number, Y: number) => isW(X, Y) || isW(X - 20, Y) || isW(X + 20, Y) || isW(X, Y - 12) || isW(X, Y + 10);
  const blocked = (lx: number, ly: number): boolean => {
    // chừa đường chính đông-tây và bắc-nam của khu
    if (Math.abs(ly - h / 2) < 58 || Math.abs(lx - w / 2) < 58) {
      return true;
    }
    if (zone.safe && Math.hypot(lx - zone.safe.x, ly - zone.safe.y) < zone.safe.r + 24) {
      return true;
    }
    if (Math.hypot(lx - zone.spawn.x, ly - zone.spawn.y) < 64) {
      return true;
    }
    for (const g of zone.gates) {
      if (Math.hypot(lx - g.x, ly - g.y) < 86) {
        return true;
      }
      if (g.x < 140 && lx < g.x + 80 && Math.abs(ly - g.y) < 68) {
        return true;
      }
      if (g.x > w - 140 && lx > g.x - 80 && Math.abs(ly - g.y) < 68) {
        return true;
      }
      if (g.y > h - 110 && ly > g.y - 80 && Math.abs(lx - g.x) < 68) {
        return true;
      }
      if (g.y < 110 && ly < g.y + 80 && Math.abs(lx - g.x) < 68) {
        return true;
      }
    }
    for (const sp of zone.spots) {
      if (Math.hypot(lx - sp.x, ly - sp.y) < sp.r + 28) {
        return true;
      }
    }
    for (const pk of zone.packs) {
      if (Math.hypot(lx - pk.x, ly - pk.y) < pk.r + 36) {
        return true;
      }
    }
    for (const br of zone.bridges ?? []) {
      if (lx >= br.x0 - 28 && lx <= br.x1 + 28 && Math.abs(ly - br.y) < br.r + 24) {
        return true;
      }
    }
    for (const road of zone.duong ?? []) {
      for (let i = 1; i + 3 < road.length; i += 2) {
        if (segDist(lx, ly, road[i], road[i + 1], road[i + 2], road[i + 3]) < road[0] + 16) {
          return true;
        }
      }
    }
    if (zone.id === 'bt_thon' && lx >= 246 && lx <= 354 && ly >= 642 && ly <= 758) {
      return true;
    }
    for (const npc of zone.npcs ?? []) {
      if (Math.hypot(lx - npc.x, ly - npc.y) < 38) {
        return true;
      }
    }
    for (const fk of zone.folk ?? []) {
      for (const pt of fk.path) {
        if (Math.hypot(lx - pt[0], ly - pt[1]) < 30) {
          return true;
        }
      }
    }
    for (const c of chua) {
      const dx = lx - c[0];
      const dy = ly - c[1];
      if (dx * dx + dy * dy < c[2]) {
        return true;
      }
    }
    return false;
  };
  const cave = isDark && !zone.vien;
  const borderPool = zone.vien ?? (cave ? ['boulder', 'icicle', 'quartz', 'cairn'] : r.tree);
  const perimRatio = (w + h) / (720 + 560);
  const maxBorder = zone.props.length + Math.round(135 * perimRatio);
  // cây và đá viền sinh dọc rìa khu, không đè lên đường, cổng, nhà, bãi quái (vien rỗng: Bạch Hổ Nhai là mỏm núi đá)
  if (borderPool.length) {
    for (let k = 0; k < Math.round(1600 * perimRatio) && world.props.length < maxBorder; k++) {
      const X = q() * worldW;
      const Y = 60 + q() * (worldH - 40);
      const ed = Math.max(Math.abs(X - cx) - playW / 2, Math.abs(Y - cy) - playH / 2);
      if (ed < -26 || wet(X, Y)) {
        continue;
      }
      const lx = (X - PAD_X) / UNIT;
      const ly = (Y - PAD_Y) / UNIT;
      if (blocked(lx, ly)) {
        continue;
      }
      if (far(X, Y, ed < 20 ? 54 : 46)) {
        const picked = pick(borderPool);
        put(picked, X, Y, ed < 8 ? (cave ? 11 : 8) : 0, {
          t: cave || !TREE_SPRITES.has('p/' + picked) ? 0 : 1,
          fx: q() < 0.5,
          ...(isDark && picked === 'quartz' ? { l: 2 } : {}),
        });
      }
    }
  }
  const smallDeco = zone.deco ?? r.deco.filter((d) => !BIG_DECO.has(d));
  if (smallDeco.length) {
    const maxDeco = Math.round(90 * perimRatio);
    for (let k = 0; k < Math.round(280 * perimRatio) && world.deco.length < maxDeco; k++) {
      const X = q() * worldW;
      const Y = q() * worldH;
      if (isW(X, Y)) {
        continue;
      }
      const lx = (X - PAD_X) / UNIT;
      const ly = (Y - PAD_Y) / UNIT;
      if (blocked(lx, ly)) {
        continue;
      }
      world.deco.push({
        f: 'p/' + pick(smallDeco),
        x: lx,
        y: ly,
        fx: q() < 0.5,
      });
    }
  }
  for (const f of zone.noi ?? []) {
    world.water.push({ f: f.f, x: f.x, y: f.y, fx: f.fx });
  }
  const maxSparkles = Math.round(130 * perimRatio);
  for (let k = 0; k < Math.round(4000 * perimRatio) && world.sp.length < maxSparkles; k++) {
    const X = q() * worldW;
    const Y = q() * worldH;
    if (isW(X, Y) && isW(X - 9, Y) && isW(X + 9, Y)) {
      world.sp.push([X, Y, q() * 9, (3 + q() * 6) | 0]);
    }
  }
  world.wet = (x, y) => isW(toPxX(x) | 0, toPxY(y) | 0);
  world.block = true;
  world.grid = buildSpatialGrid(w, h, world.props, world.deco, world.water);
}

export const BIG_DECO = new Set([
  'boulder',
  'cairn',
  'icicle',
  'quartz',
  'lava',
  'spike',
  'copper',
  'skull',
  'bones',
  'scholar',
  'moss',
  'berry',
]);
