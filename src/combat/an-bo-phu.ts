// Khí ấn Lưỡi Phủ Cắm của bộ Phủ (T111, docs/117): lưỡi rìu cắm nghiêng rung nhẹ trên sân, chiêu nối bật bay xoay về tay cắt xuyên quái, địch dưới 40% sinh lực chịu đòn đốn hạ mạnh thêm (trùm cũng tính nhưng không giết thẳng).
import type { ElementId, Foe, Seal } from '../types';
import { noTrung, ringFx } from './fx';
import { sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { UNIT, gfx, net, toPxX, toPxY } from '../render/view';

interface PhuBoState {
  soBatVe: number;
  soDonHa: number;
}

let phuGame: unknown = null;
let phuSt: PhuBoState = { soBatVe: 0, soDonHa: 0 };

function layPhu(): PhuBoState {
  if (phuGame !== game) {
    phuGame = game;
    phuSt = { soBatVe: 0, soDonHa: 0 };
  }
  return phuSt;
}

/** Số liệu theo dõi của bộ Phủ cho bài kiểm luật */
export function phuThongKe(): Readonly<PhuBoState> {
  return layPhu();
}

/** Quái còn dưới 40% sinh lực thì chịu đòn đốn hạ mạnh thêm (tính cả trùm, không giết thẳng) */
export function laDonHa(e: Foe): boolean {
  return !e.dead && e.max > 0 && e.hp / e.max < 0.4;
}

/** Hệ số đòn đốn hạ khi địch còn dưới 40% sinh lực (42..45%) */
export function heSoDonHa(e: Foe, bonus = 1.42): number {
  const s = layPhu();
  if (laDonHa(e)) {
    s.soDonHa++;
    return bonus;
  }
  return 1;
}

/** Khoảng cách từ điểm (px, py) tới đoạn thẳng AB */
function kcDoan(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 1e-4 ? clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1) : 0;
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

/**
 * Gọi mọi Lưỡi Phủ đang cắm trên sân bật lên bay xoay về tay người chơi:
 * Trúng mọi quái trên đường về, gộp toàn bộ hình bay vào MỘT addFx để luôn mượt.
 * giuAn = true giữ lại ấn (chiêu nối), false thì rút sạch ấn (hoặc giữ theo yêu cầu).
 */
export function batVeLuoiPhu(
  co: number,
  el: ElementId,
  o: { bonus?: number; giuAn?: boolean; noReact?: boolean; stun?: number } = {},
): number {
  const st = layPhu();
  const p = game.p;
  const list = sealsOf('phu');
  if (!list.length) {
    return 0;
  }
  const bonus = o.bonus ?? 1.44;
  const c = ELEMENTS[el].c;
  const goc: { x: number; y: number }[] = [];
  for (const s of list) {
    goc.push({ x: s.x, y: s.y });
    if (!o.giuAn) {
      s.t = 0;
    }
    st.soBatVe++;
  }
  // Đánh trúng quái nằm dọc đường mỗi lưỡi phủ bay về tay người chơi
  for (const g of goc) {
    const dir = angleTo(g, p);
    for (const e of game.foes) {
      if (e.dead || e.born > 0) {
        continue;
      }
      if (kcDoan(e.x, e.y, g.x, g.y, p.x, p.y) <= 24 + e.r) {
        const m = heSoDonHa(e, bonus);
        const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : undefined;
        hitFoe(e, co * m, el, o.noReact ? { noReact: 1, a: dir, stun } : { sk: 1, a: dir, stun });
        noTrung(e, 14, el, 0.85);
      }
    }
  }
  const L = 0.42;
  addFx({
    l: L,
    draw() {
      const u = clamp(this.t / L, 0, 1);
      const k = 1 - u * 0.35;
      for (let i = 0; i < goc.length; i++) {
        const g = goc[i];
        const bx = g.x + (p.x - g.x) * u;
        const by = g.y + (p.y - g.y) * u - Math.sin(u * Math.PI) * 18;
        const rot = this.t * 18 + i * 1.4;
        gfx.line(1, c, g.x, g.y - 6, bx, by - BODY_Y * 0.6, 2.2 * k, 0.56 * k);
        if (!net.hinh('phu', toPxX(bx), toPxY(by - BODY_Y * 0.7), 44 * UNIT, rot, { el, alpha: 0.94 * k, quang: 0.95 })) {
          gfx.ring(1, c, bx, by - BODY_Y * 0.7, 13, 10, 2.4, 0.85 * k);
        }
      }
    },
  });
  ringFx(p.x, p.y, 34, c, 0.26, 0);
  playSound('swing', 1.05, 0.5);
  return goc.length;
}

/** Bước khung hình của Lưỡi Phủ Cắm: lưỡi rìu cắm nghiêng trên sân rung nhẹ theo thời gian */
export function anPhuBuoc(dt: number, l: Seal[]): void {
  layPhu();
  for (const o of l) {
    o.a += dt * 5.2;
  }
}
