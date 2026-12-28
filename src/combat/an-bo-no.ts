// Khí ấn Cơ Quan của bộ Nỏ (T111, docs/117): nỏ máy đặt trên sân tự bắn tên mảnh theo nhịp thưa, chiêu bắn xuyên qua Cơ Quan nạp loạt tên phụ, đứng yên 0,6s lên dây mạnh thêm.
import type { ElementId, Foe, Seal } from '../types';
import { noTrung, ringFx } from './fx';
import { SEAL_LIFE, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { angleTo, clamp, dist } from '../core/math';
import { rootAt } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';

interface NoBoState {
  dungYenT: number;
  cuX: number;
  cuY: number;
  cuStep: number;
  lastStepT: number;
  soTuBan: number;
  soNapLoat: number;
  soBayNo: number;
}

let noGame: unknown = null;
let noSt: NoBoState = { dungYenT: 0, cuX: -999, cuY: -999, cuStep: 0, lastStepT: -1, soTuBan: 0, soNapLoat: 0, soBayNo: 0 };
let banLuc = new WeakMap<Seal, number>();

function layNo(): NoBoState {
  if (noGame !== game) {
    noGame = game;
    noSt = {
      dungYenT: 0,
      cuX: game.p.x,
      cuY: game.p.y,
      cuStep: game.p.step,
      lastStepT: -1,
      soTuBan: 0,
      soNapLoat: 0,
      soBayNo: 0,
    };
    banLuc = new WeakMap<Seal, number>();
  }
  return noSt;
}

/** Số liệu theo dõi của bộ Nỏ cho bài kiểm luật */
export function noThongKe(): Readonly<NoBoState & { daLenDay: boolean }> {
  const s = layNo();
  return { ...s, daLenDay: daLenDay() };
}

/** Đứng yên từ 0,6 giây (đã lên dây) chưa */
export function daLenDay(): boolean {
  const s = layNo();
  const p = game.p;
  if (p.moving || Math.hypot(p.x - s.cuX, p.y - s.cuY) > 1.2 || p.step !== s.cuStep) {
    return false;
  }
  if (s.lastStepT < 0) {
    return game.t >= 0.6;
  }
  return s.dungYenT >= 0.6;
}

/** Ghi nhận bẫy răng cưa kích nổ (cho bài kiểm và chiêu no_the) */
export function ghiBayNo(): void {
  layNo().soBayNo++;
}

/** Khoảng cách từ điểm (px, py) tới đoạn thẳng AB */
function kcDoan(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 1e-4 ? clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1) : 0;
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

/** Phóng một tia tên nỏ thẳng tắp từ (x0, y0) theo góc a dài len gây sát thương xuyên hàng */
export function banTiaNoThang(
  x0: number,
  y0: number,
  a: number,
  len: number,
  rong: number,
  co: number,
  el: ElementId,
  o: { day?: number; stun?: number; sunder?: number; noReact?: boolean; l?: number; an?: boolean } = {},
): Foe[] {
  const ex = x0 + Math.cos(a) * len;
  const ey = y0 + Math.sin(a) * len;
  const c = ELEMENTS[el].c;
  const day = o.day ?? 2.6;
  const dur = o.l ?? 0.24;
  const trung: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    if (kcDoan(e.x, e.y, x0, y0, ex, ey) <= rong + e.r) {
      trung.push(e);
      const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : undefined;
      hitFoe(e, co, el, o.noReact ? { noReact: 1, a, stun } : { sk: 1, a, stun });
      if (o.sunder) {
        e.sunder = Math.max(e.sunder, o.sunder);
      }
      noTrung(e, 13, el, 0.8);
    }
  }
  if (o.an) {
    return trung;
  }
  addFx({
    l: dur,
    draw() {
      const k = clamp(1 - this.t / dur, 0, 1);
      const yy0 = y0 - BODY_Y;
      const yy1 = ey - BODY_Y;
      if (net.bat()) {
        net.doanTia(x0, yy0, ex, yy1, day * 2.1, { el, alpha: 0.55 * k });
      }
      gfx.line(1, c, x0, yy0, ex, yy1, day * 1.4, 0.9 * k);
      gfx.line(1, '#ffffff', x0, yy0, ex, yy1, Math.max(1, day * 0.6), 0.96 * k);
    },
  });
  return trung;
}

/**
 * Chiêu bắn tên đi qua đoạn (x0, y0) -> (x1, y1): mọi Cơ Quan nằm gần đường bắn (<= 36) được nạp đầy
 * và lập tức bắn một loạt tên mảnh thẳng tắp cùng hướng a! Trả về số Cơ Quan được kích hoạt.
 */
export function xuyenNapCoQuan(
  x0: number,
  y0: number,
  a: number,
  len: number,
  coPhu: number,
  el: ElementId,
  o: { rong?: number; noReact?: boolean; moiCo?: boolean } = {},
): number {
  const st = layNo();
  const x1 = x0 + Math.cos(a) * len;
  const y1 = y0 + Math.sin(a) * len;
  const c = ELEMENTS[el].c;
  let so = 0;
  for (const s of sealsOf('no')) {
    const gan = o.moiCo ? dist({ x: x0, y: y0 }, s) <= len + 80 : kcDoan(s.x, s.y, x0, y0, x1, y1) <= (o.rong ?? 42);
    if (!gan) {
      continue;
    }
    s.t = SEAL_LIFE;
    so++;
    st.soNapLoat++;
    ringFx(s.x, s.y - 6, 26, c, 0.28, 0);
    // Mỗi Cơ Quan bắn 2 mũi tên mảnh song song thẳng tắp cùng hướng
    const nx = -Math.sin(a) * 5;
    const ny = Math.cos(a) * 5;
    banTiaNoThang(s.x + nx, s.y + ny, a, 165, 11, coPhu * 0.5, el, { day: 1.7, noReact: o.noReact, l: 0.22 });
    banTiaNoThang(s.x - nx, s.y - ny, a, 165, 11, coPhu * 0.5, el, { day: 1.7, noReact: o.noReact, l: 0.22 });
  }
  if (so > 0) {
    playSound('arrow_shoot', 1.32, 0.42);
  }
  return so;
}

/** Bước khung hình của Cơ Quan: đếm thời gian đứng yên lên dây và tự bắn tên mảnh vào quái gần theo nhịp thưa */
export function anNoBuoc(dt: number, l: Seal[]): void {
  const st = layNo();
  const p = game.p;
  st.lastStepT = game.t;
  if (p.moving || Math.hypot(p.x - st.cuX, p.y - st.cuY) > 1.2 || p.step !== st.cuStep) {
    st.dungYenT = 0;
    st.cuX = p.x;
    st.cuY = p.y;
    st.cuStep = p.step;
  } else {
    st.dungYenT = Math.min(5, st.dungYenT + dt);
  }
  const el: ElementId = rootAt(0);
  for (const o of l) {
    o.a += dt * 1.9;
    const luc = banLuc.get(o) ?? game.t + 0.65;
    if (!banLuc.has(o)) {
      banLuc.set(o, luc);
    }
    if (game.t >= luc) {
      const e = nearestFoe(o, 170);
      if (e) {
        banLuc.set(o, game.t + 1.6);
        const dir = angleTo(o, e);
        o.b = dir;
        st.soTuBan++;
        banTiaNoThang(o.x, o.y, dir, dist(o, e) + 18, 10, 0.04, el, { day: 1.4, noReact: true, l: 0.18 });
      } else {
        banLuc.set(o, game.t + 0.4);
      }
    }
  }
}
