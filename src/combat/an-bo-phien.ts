// Khí ấn Mắt Gió của bộ Phiến (T111, docs/117): hút nhẹ quái gần, bị chiêu quạt đẩy bay cắt quái, hai ấn chạm nhau nhập thành lốc to hơn.
import type { ElementId, Foe, Seal } from '../types';
import { burstFx, ringFx } from './fx';
import { SEAL_LIFE, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { hitArea, hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { rootAt } from '../core/rules';
import { game } from '../core/state';
import { walkTo, world } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { BODY_Y } from '../core/constants';
import { gfx } from '../render/view';

export interface MatGioTrangThai {
  vx: number;
  vy: number;
  /** 1 là mắt gió thường, 2 tới 3 là lốc đã nhập */
  cap: number;
  /** sát thương mỗi lần cắt khi đang bay hoặc xoay mạnh */
  cong: number;
  el: ElementId;
  /** mốc cắt gần nhất của từng quái */
  catLuc: WeakMap<Foe, number>;
  /** mốc rỉa gần nhất khi là lốc lớn */
  riaLuc: number;
}

let phienGame: unknown = null;
let matMap = new WeakMap<Seal, MatGioTrangThai>();
let phienStats = { soNhap: 0, soDay: 0, soBatDan: 0 };

function damBaoVan(): void {
  if (phienGame !== game) {
    phienGame = game;
    matMap = new WeakMap<Seal, MatGioTrangThai>();
    phienStats = { soNhap: 0, soDay: 0, soBatDan: 0 };
  }
}

/** Lấy trạng thái của một Mắt Gió, tự khởi tạo nếu là ấn mới đặt */
export function trangThaiMatGio(o: Seal): MatGioTrangThai {
  damBaoVan();
  let s = matMap.get(o);
  if (!s) {
    s = { vx: 0, vy: 0, cap: 1, cong: 0.45, el: rootAt(0), catLuc: new WeakMap(), riaLuc: 0 };
    matMap.set(o, s);
  }
  return s;
}

/** Số liệu theo dõi của Phiến cho bài kiểm luật */
export function phienThongKe(): Readonly<{ soNhap: number; soDay: number; soBatDan: number }> {
  damBaoVan();
  return phienStats;
}

/** Có lốc đã nhập trên sân không */
export function coLocNhap(l: Seal[] = sealsOf('phien')): boolean {
  return l.some((o) => trangThaiMatGio(o).cap >= 2);
}

/** Nhập hai Mắt Gió chạm nhau thành một lốc lớn hơn */
export function nhapHaiMatGio(a: Seal, b: Seal, el: ElementId): Seal {
  const sa = trangThaiMatGio(a);
  const sb = trangThaiMatGio(b);
  a.x = clamp((a.x + b.x) * 0.5, 44, world.w - 44);
  a.y = clamp((a.y + b.y) * 0.5, 74, world.h - 40);
  a.t = SEAL_LIFE;
  sa.cap = Math.min(3, sa.cap + sb.cap);
  sa.vx = (sa.vx + sb.vx) * 0.65;
  sa.vy = (sa.vy + sb.vy) * 0.65;
  sa.cong = Math.max(sa.cong, sb.cong, 0.55);
  sa.el = el;
  b.t = 0;
  phienStats.soNhap++;
  ringFx(a.x, a.y, 34 + sa.cap * 8, ELEMENTS[el].c, 0.36, 0);
  burstFx(a.x, a.y - 10, 22 + sa.cap * 5, el);
  hitArea(a.x, a.y, 32 + sa.cap * 6, 0.35, el, { sk: 1, noReact: 1, knockback: -25 });
  playSound('magic_cast', 1.2, 0.32);
  return a;
}

/** Đẩy các Mắt Gió nằm trong vùng quạt (x, y, hướng a, tầm rg, góc mở arc) bay theo hướng quạt */
export function dayMatGio(
  x: number,
  y: number,
  a: number,
  rg: number,
  arc: number,
  toc: number,
  co: number,
  el: ElementId,
  huongRieng?: (o: Seal) => number,
): { so: number; coLoc: boolean } {
  const l = sealsOf('phien');
  let so = 0;
  let coLoc = false;
  for (const o of l) {
    const d = dist({ x, y }, o);
    if (d > rg) {
      continue;
    }
    if (arc <= 6 && d > 18 && angleDiff(angleTo({ x, y }, o), a) > arc * 0.55) {
      continue;
    }
    const dir = huongRieng ? huongRieng(o) : a;
    const s = trangThaiMatGio(o);
    const he = huongRieng ? 1 : 1.45 - 0.85 * clamp(d / Math.max(1, rg), 0, 1);
    s.vx = Math.cos(dir) * toc * he;
    s.vy = Math.sin(dir) * toc * he;
    s.cong = Math.max(co, 0.32);
    s.el = el;
    o.t = SEAL_LIFE;
    so++;
    if (s.cap >= 2) {
      coLoc = true;
    }
  }
  if (so > 0) {
    phienStats.soDay += so;
  }
  return { so, coLoc };
}

/** Thổi bạt mọi đạn địch trong tầm quạt (hoặc vòng tròn khi arc > 6) */
export function thoiBatDan(x: number, y: number, r: number, a: number, arc = 9, el: ElementId = rootAt(0)): number {
  let n = 0;
  const c = ELEMENTS[el].c;
  for (const o of game.shots) {
    if (!o.foe) {
      continue;
    }
    const d = Math.hypot(o.x - x, o.y - (y - BODY_Y));
    if (d > r) {
      continue;
    }
    if (arc <= 6 && d > 20 && angleDiff(Math.atan2(o.y - (y - BODY_Y), o.x - x), a) > arc * 0.6) {
      continue;
    }
    o.foe = 0;
    o.t = o.l;
    n++;
    phienStats.soBatDan++;
    const bx = o.x;
    const by = o.y;
    ringFx(bx, by, 16, '#f0fbff', 0.22);
    addFx({
      l: 0.22,
      draw() {
        const k = this.t / 0.22;
        const ex = bx + Math.cos(a) * 34 * k;
        const ey = by + Math.sin(a) * 34 * k;
        const r = 8 * (1 - k) + 3;
        gfx.ring(1, c, ex, ey, r, r * 0.7, 1.4, 0.8 * (1 - k));
      },
    });
  }
  if (n > 0) {
    playSound('parry', 1.28, 0.42);
  }
  return n;
}

/** Bước khung hình của khí ấn Mắt Gió: hút nhẹ quái, đẩy bay cắt quái dọc đường, hai ấn chạm nhau nhập thành lốc */
export function anPhienBuoc(dt: number, l: Seal[]): void {
  damBaoVan();
  const el = rootAt(0);
  for (const o of l) {
    if (o.t <= 0) {
      continue;
    }
    const s = trangThaiMatGio(o);
    const spd = Math.hypot(s.vx, s.vy);
    if (spd > 2) {
      o.x = clamp(o.x + s.vx * dt, 44, world.w - 44);
      o.y = clamp(o.y + s.vy * dt, 74, world.h - 40);
      const giam = Math.max(0, 1 - dt * 2.1);
      s.vx *= giam;
      s.vy *= giam;
      o.a += dt * (4 + spd * 0.03);
    } else {
      o.a += dt * (2.2 + s.cap * 0.9);
    }
    // Hút nhẹ quái đứng gần về tâm mắt gió
    const rHut = s.cap >= 2 ? 78 : 54;
    const lucHut = (s.cap >= 2 ? 42 : 24) * dt;
    const rCat = s.cap >= 2 ? 32 : 22;
    for (const e of game.foes) {
      if (e.dead || e.born > 0) {
        continue;
      }
      const d = dist(o, e);
      if (d < rHut + e.r && d > 8 && e.k !== 'boss' && e.k !== 'coc') {
        const dir = angleTo(e, o);
        const pull = Math.min(d - 6, lucHut);
        if (pull > 0) {
          walkTo(e, e.x + Math.cos(dir) * pull, e.y + Math.sin(dir) * pull);
        }
      }
      // Mắt gió đang bị quạt đẩy bay cắt quái trên đường đi
      if (spd > 40 && d < rCat + e.r) {
        const prev = s.catLuc.get(e) ?? -9;
        if (game.t - prev >= 0.22) {
          s.catLuc.set(e, game.t);
          hitFoe(e, s.cong * (s.cap >= 2 ? 1.35 : 1), s.el, { sk: 1, noReact: 1, knockback: 28, a: Math.atan2(s.vy, s.vx) });
          burstFx(e.x, e.y - 10, 14, s.el, 0.8);
        }
      }
    }
    // Lốc đã nhập làm chậm quái đứng gần (sát thương dồn chính từ chiêu quạt đẩy lốc)
    if (s.cap >= 2 && game.t - s.riaLuc >= 0.45) {
      s.riaLuc = game.t;
      for (const e of game.foes) {
        if (!e.dead && !(e.born > 0) && dist(o, e) < rCat + e.r) {
          e.slow = Math.max(e.slow, 1.1);
        }
      }
    }
  }
  // Kiểm tra hai Mắt Gió chạm nhau khi có ít nhất một ấn đang bị quạt đẩy bay -> nhập thành lốc to hơn
  for (let i = 0; i < l.length; i++) {
    const a = l[i];
    if (a.t <= 0) {
      continue;
    }
    const sa = trangThaiMatGio(a);
    for (let j = i + 1; j < l.length; j++) {
      const b = l[j];
      if (b.t <= 0) {
        continue;
      }
      const sb = trangThaiMatGio(b);
      const dangBay = Math.hypot(sa.vx, sa.vy) > 25 || Math.hypot(sb.vx, sb.vy) > 25;
      if (dangBay && dist(a, b) < 34) {
        nhapHaiMatGio(a, b, el);
        break;
      }
    }
  }
}
