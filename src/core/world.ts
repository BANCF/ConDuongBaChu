// Sinh bản đồ, vật cản, nước và va chạm.
import type { Point, World } from '../types';
import { WATER_MASK } from '../assets';
import { clamp } from './math';
import { build } from './state';
import { REGIONS } from '../data/regions';
import { PAD_X, PAD_Y, UNIT, toPxX, toPxY, worldPxH, worldPxW } from '../render/view';

export const mapObstacles = () => world.props.filter((q) => q.r);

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
    const d = Math.hypot(o.x - q.x, (o.y - q.y) * 1.35);
    const k = q.r + r;
    if (d < k && d > 0.01) {
      o.x = q.x + ((o.x - q.x) / d) * k;
      o.y = q.y + ((o.y - q.y) / d) * k;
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

export function buildMap(w = 720, h = 560) {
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
