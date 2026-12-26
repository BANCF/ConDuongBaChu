// Chuỗi đòn thường, trọng kích và nét đánh trăng khuyết hai màu của 4 dạng cận chiến Đợt B (T87): nhuyễn kiếm, loan đao, kích, đinh ba.
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { monEl } from '../core/dang-binh';
import { addFx, addShot, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';
import type { ElementId, Foe, HitOptions } from '../types';
import type { DangHeavy, DangMove } from './dang-can';
import { elementVerb } from './element-verbs';
import { burstFx, dustFx, pillarFx, ringFx, spikeFx, thrustFX } from './fx';
import { heroBodyY, hitArc, hitLine, lunge, onHitFeel } from './hits';

/** Màu tương phản khác hệ cho vành ngoài trăng khuyết hai màu sắc nét */
export const KHAC_HE: Record<ElementId, ElementId> = {
  kim: 'hoa',
  moc: 'bang',
  thuy: 'loi',
  hoa: 'kim',
  tho: 'phong',
  bang: 'loi',
  phong: 'kim',
  loi: 'bang',
};

/**
 * Vệt chém hình trăng khuyết hai màu mép tơi bay vòng nghiêng quanh người, lõi trắng, vành ngoài sắc khác hệ.
 * Dùng chung cho các đòn Đợt B và điểm nhấn sắc nét (không loang màu nhạt mờ).
 */
export function vetTrangKhuyet(
  x: number,
  y: number,
  r: number,
  a: number,
  lat: number,
  ve: ElementId,
  cung = 2.6,
  dur = 0.22,
  day = 1.25,
): void {
  const ve2 = KHAC_HE[ve];
  const col = ELEMENTS[ve].c;
  const col2 = ELEMENTS[ve2].c;
  let didTia = false;
  addFx({
    l: dur,
    draw() {
      const k = clamp(this.t / dur, 0, 1);
      const rot = a + lat * (-0.38 + k * 0.72);
      if (net.bat()) {
        // Vành ngoài hai màu sắc nét (màu hệ + màu tương phản khác hệ)
        net.chem(x, y, r * (0.94 + k * 0.1), rot, k, {
          el: ve,
          el2: ve2,
          cung,
          lat,
          day: day * 1.22,
          alpha: 0.96,
        });
        // Vành rìa ngoài tách sắc khác hệ tạo chiều sâu hai màu rõ rệt
        net.chem(x, y, r * (1.03 + k * 0.12), rot + lat * 0.08, k, {
          el: ve2,
          cung: cung * 0.88,
          lat,
          day: day * 0.52,
          alpha: 0.82 * (1 - k * 0.35),
        });
        // Lõi trắng mảnh cực sắc dọc sống trăng khuyết
        net.chem(x, y, r * (0.9 + k * 0.08), rot - lat * 0.04, k, {
          el: '#ffffff',
          cung: cung * 0.82,
          lat,
          day: 0.36,
          alpha: 0.95 * (1 - k * 0.4),
        });
        if (!didTia) {
          didTia = true;
          for (let i = 0; i < 4; i++) {
            const ang = a + (i - 1.5) * (cung * 0.28);
            net.hat({
              x: x + Math.cos(ang) * r * 0.82,
              y: y + Math.sin(ang) * r * 0.62,
              el: i % 2 === 0 ? ve : ve2,
              soLuong: 2,
              tocDo: 95,
              co: 2.8,
              doi: 0.24,
              bayLen: 18,
              alpha: 0.92,
            });
          }
        }
        return;
      }
      const al = (1 - k) * 0.92;
      const segs = 10;
      for (let i = 0; i < segs; i++) {
        const u0 = -cung * 0.5 + (cung * i) / segs;
        const u1 = -cung * 0.5 + (cung * (i + 1)) / segs;
        const a0 = rot + u0;
        const a1 = rot + u1;
        const tMid = Math.sin(((i + 0.5) / segs) * Math.PI);
        gfx.line(
          1,
          col2,
          x + Math.cos(a0) * r * 1.04,
          y + Math.sin(a0) * r * 0.76,
          x + Math.cos(a1) * r * 1.04,
          y + Math.sin(a1) * r * 0.76,
          4.5 * tMid + 1,
          al * 0.85,
        );
        gfx.line(
          1,
          col,
          x + Math.cos(a0) * r * 0.95,
          y + Math.sin(a0) * r * 0.7,
          x + Math.cos(a1) * r * 0.95,
          y + Math.sin(a1) * r * 0.7,
          3.8 * tMid + 1,
          al,
        );
        gfx.line(
          1,
          '#ffffff',
          x + Math.cos(a0) * r * 0.9,
          y + Math.sin(a0) * r * 0.66,
          x + Math.cos(a1) * r * 0.9,
          y + Math.sin(a1) * r * 0.66,
          1.8 * tMid + 0.6,
          al,
        );
      }
    },
  });
}

/** Vệt nứt đất sắc nét vuốt thon về đầu mũi (lõi tối + viền sáng theo hệ) cho điểm nhấn đòn cuối */
export function vetNutDat(x: number, y: number, a: number, len: number, ve: ElementId, branches = 3): void {
  const col = ELEMENTS[ve].c;
  const pts: [number, number, number, number, number][] = [];
  for (let b = 0; b < branches; b++) {
    const ba = a + (b - (branches - 1) * 0.5) * 0.36;
    const blen = len * (b === Math.floor(branches / 2) ? 1 : 0.78);
    let px = x;
    let py = y;
    for (let s = 1; s <= 5; s++) {
      const u = s / 5;
      const zig = (s % 2 === 0 ? 1 : -1) * (b % 2 === 0 ? 1 : -1) * (3.2 * (1 - u * 0.45));
      const nx = x + Math.cos(ba) * blen * u - Math.sin(ba) * zig;
      const ny = y + Math.sin(ba) * blen * u + Math.cos(ba) * zig;
      pts.push([px, py, nx, ny, 1 - u * 0.7]);
      px = nx;
      py = ny;
    }
  }
  addFx({
    lay: 0,
    l: 0.85,
    draw() {
      const k = clamp(1 - this.t / 0.85, 0, 1);
      for (const [x0, y0, x1, y1, taper] of pts) {
        gfx.line(0, '#161124', x0, y0, x1, y1, 3.6 * taper + 0.6, k * 0.82);
        gfx.line(0, col, x0, y0, x1, y1, 1.8 * taper + 0.4, k * 0.88);
        gfx.line(0, '#ffffff', x0, y0, x1, y1, 0.8 * taper, k * 0.6);
      }
    },
  });
}

/** Vẽ vệt lưỡi mềm uốn sóng như rắn (dùng cho Nhuyễn kiếm và Phất trần) */
export function vetRoiMem(
  x0: number,
  y0: number,
  a: number,
  len: number,
  ve: ElementId,
  amp = 9,
  phase = 0,
  trang = false,
  dur = 0.22,
): void {
  const col = trang ? '#f4f8ff' : ELEMENTS[ve].c;
  const col2 = ELEMENTS[trang ? ve : KHAC_HE[ve]].c;
  addFx({
    l: dur,
    draw() {
      const k = clamp(this.t / dur, 0, 1);
      const al = 1 - k;
      let px = x0;
      let py = y0;
      const segs = 10;
      for (let i = 1; i <= segs; i++) {
        const u = i / segs;
        const w = Math.sin(u * Math.PI * 2.4 + phase + k * 8) * amp * Math.sin(u * Math.PI);
        const nx = x0 + Math.cos(a) * len * u - Math.sin(a) * w;
        const ny = y0 + Math.sin(a) * len * u + Math.cos(a) * w;
        gfx.line(1, col2, px, py, nx, ny, 5.2 * (1 - u * 0.4), al * 0.72);
        gfx.line(1, col, px, py, nx, ny, 3.0 * (1 - u * 0.35), al * 0.95);
        gfx.line(1, '#ffffff', px, py, nx, ny, 1.2, al * 0.92);
        px = nx;
        py = ny;
      }
    },
  });
}

// Trạng thái riêng của Loan đao (bên lách trái/phải xen kẽ, số lần đánh trúng lưng)
let loanGame: unknown = null;
let loanSt = { ben: 1, soLanLung: 0 };
function layLoan() {
  if (loanGame !== game) {
    loanGame = game;
    loanSt = { ben: 1, soLanLung: 0 };
  }
  return loanSt;
}

/** Đọc trạng thái Loan đao cho bài kiểm */
export const loanDaoTrangThai = (): Readonly<{ ben: number; soLanLung: number }> => layLoan();

/** Hướng mặt hiện tại của quái; với cọc gỗ quy ước hướng mặt sang trái (PI) để kiểm đánh trước/sau lưng rõ ràng */
function foeFacing(e: Foe): number {
  if (Math.hypot(e.vx, e.vy) > 6) {
    return Math.atan2(e.vy, e.vx);
  }
  if (e.k === 'coc') {
    return Math.PI;
  }
  return angleTo(e, game.p);
}

/** Đánh vòng cung của Loan đao: trúng sau lưng quái thì tăng mạnh +38% sát thương */
function hitLoanDao(a: number, rg: number, arc: number, co: number, el: ElementId, ve: ElementId, o: HitOptions = {}): Foe[] {
  const p = game.p;
  const h: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const d = dist(p, e) - e.r;
    if (d > rg) {
      continue;
    }
    if (arc > 6 || angleDiff(angleTo(p, e), a) < arc / 2 + Math.atan2(e.r, Math.max(8, dist(p, e)))) {
      h.push(e);
      // Kiểm tra người chơi đang ở nửa sau lưng mục tiêu hay vừa lách vòng sang sườn sau
      const tuQuaiToiNguoi = angleTo(e, p);
      const sauLung = angleDiff(tuQuaiToiNguoi, foeFacing(e)) > 1.75;
      if (sauLung) {
        layLoan().soLanLung++;
        addSparks(e.x, e.y - BODY_Y, ELEMENTS[KHAC_HE[ve]].c, 7, 130);
      }
      hitFoe(e, co * (sauLung ? 1.38 : 1), el, {
        a: angleTo(p, e),
        st: 1,
        ...o,
      });
    }
  }
  onHitFeel(h, o);
  return h;
}

/** Đâm ba mũi song song của Đinh ba: ba đường cách nhau -10, 0, +10 px */
function hitBaDuong(a: number, rg: number, co: number, el: ElementId, ve: ElementId, o: HitOptions = {}): Foe[] {
  const p = game.p;
  const sx = -Math.sin(a);
  const sy = Math.cos(a);
  const hitSet = new Set<Foe>();
  const lanes = [-10, 0, 10];
  for (const off of lanes) {
    const ox = p.x + sx * off;
    const oy = p.y + sy * off;
    for (const e of game.foes) {
      if (e.dead || e.born > 0 || hitSet.has(e)) {
        continue;
      }
      const dx = e.x - ox;
      const dy = e.y - oy;
      const u = dx * Math.cos(a) + dy * Math.sin(a);
      const v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
      if (u > -4 && u < rg + e.r && v < 6.5 + e.r) {
        hitSet.add(e);
      }
    }
    thrustFX(a, rg + 6, off === 0 ? ve : KHAC_HE[ve], { side: off, w: off === 0 ? 0.65 : 0.48, l: 0.18 });
  }
  const arr = [...hitSet];
  const mul = arr.length > 1 ? 1.12 : 1;
  for (const e of arr) {
    hitFoe(e, co * mul, el, { a, st: 1, ...o });
  }
  onHitFeel(arr, o);
  return arr;
}

/** Đòn thường từng nhịp của 4 dạng cận chiến Đợt B */
export const DANG_CAN_B_MOVES: Record<'nhuyen_kiem' | 'loan_dao' | 'kich' | 'dinh_ba', DangMove[]> = {
  nhuyen_kiem: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 50);
      later(0.04, () => {
        hitArc(a, 44, 2.2, co, el, { knockback: 22, stop: 0.025 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 10, heroBodyY() + Math.sin(a) * 10, 46, a, 1, ve, 2.3, 0.2);
        vetRoiMem(game.p.x, heroBodyY(), a, 52, ve, 8, 0);
      });
      playSound('slash', 1.32, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 50);
      later(0.04, () => {
        hitArc(a, 44, 2.2, co, el, { knockback: 22, stop: 0.025 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 10, heroBodyY() + Math.sin(a) * 10, 46, a, -1, ve, 2.3, 0.2);
        vetRoiMem(game.p.x, heroBodyY(), a, 52, ve, 8, 2.4);
      });
      playSound('slash', 1.42, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 55);
      // Nhịp 3: lưỡi mềm quấn vòng qua mục tiêu đầu tiên, đánh trúng cả con đứng sau lưng nó!
      later(0.06, () => {
        const p = game.p;
        const h1 = hitArc(a, 52, 2.4, co * 0.72, el, { knockback: 18, stop: 0.03 });
        const anchor = h1[0] ?? nearestFoe(p, 95);
        const cx = anchor ? anchor.x : p.x + Math.cos(a) * 48;
        const cy = anchor ? anchor.y : p.y + Math.sin(a) * 48;
        // Quấn vòng qua sau lưng mục tiêu (trúng cả con đứng sau tới +48px phía sau anchor)
        const bx = cx + Math.cos(a) * 26;
        const by = cy + Math.sin(a) * 26;
        hitArea(bx, by, 44, co * 0.58, el, { a, knockback: 28, stop: 0.03 });
        vetRoiMem(p.x, heroBodyY(), a, dist(p, { x: cx, y: cy }) + 14, ve, 13, 1.2, false, 0.28);
        vetTrangKhuyet(cx, cy - BODY_Y, 44, a + Math.PI, 1, ve, 4.4, 0.28, 1.15);
        ringFx(cx, cy - 4, 42, ELEMENTS[ve].c, 0.28, 0);
      });
      playSound('swing', 1.18, 0.44);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 60);
      later(0.05, () => {
        hitArc(a, 46, 2.5, co, el, { knockback: 26, stop: 0.03 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 12, heroBodyY() + Math.sin(a) * 12, 48, a, 1, ve, 2.6, 0.22);
      });
      playSound('slash', 1.25, 0.4);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 105);
      // Nhịp cuối: bật thẳng đâm cực xa kèm vết nứt đất và cột sáng ở điểm mũi
      later(0.08, () => {
        const p = game.p;
        const h = hitLine(a, 118, 13, co, el, { tip: 1, knockback: 95, stop: 0.075, quake: 5 });
        thrustFX(a, 122, ve, { w: 1.05, l: 0.26 });
        thrustFX(a, 114, KHAC_HE[ve], { side: 0, w: 0.55, l: 0.22 });
        vetNutDat(p.x + Math.cos(a) * 26, p.y + Math.sin(a) * 26, a, 88, ve, 2);
        const ex = p.x + Math.cos(a) * 106;
        const ey = p.y + Math.sin(a) * 106;
        pillarFx(ex, ey, ve, 0.85);
        ringFx(ex, ey, 34, col, 0.32, 0);
        playSound('hit_heavy', 1.12, 0.52);
        elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 108, w: 'kiem' }, h);
      });
    },
  ],

  loan_dao: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      const st = layLoan();
      const ben = st.ben;
      st.ben = -ben;
      const p = game.p;
      // Bước lách sang một bên rồi chém vòng lưng
      walkTo(p, p.x - Math.sin(a) * 18 * ben + Math.cos(a) * 10, p.y + Math.cos(a) * 18 * ben + Math.sin(a) * 10);
      lunge(a + ben * 0.4, 55);
      later(0.07, () => {
        hitLoanDao(a, 44, 2.5, co, el, ve, { knockback: 38, stop: 0.035 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 10, heroBodyY() + Math.sin(a) * 10, 46, a, ben, ve, 2.7, 0.22);
      });
      playSound('slash', 1.15, 0.42);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const st = layLoan();
      const ben = st.ben;
      st.ben = -ben;
      const p = game.p;
      walkTo(p, p.x - Math.sin(a) * 18 * ben + Math.cos(a) * 10, p.y + Math.cos(a) * 18 * ben + Math.sin(a) * 10);
      lunge(a + ben * 0.4, 55);
      later(0.07, () => {
        hitLoanDao(a, 44, 2.5, co, el, ve, { knockback: 38, stop: 0.035 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 10, heroBodyY() + Math.sin(a) * 10, 46, a, ben, ve, 2.7, 0.22);
      });
      playSound('slash', 1.22, 0.42);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const st = layLoan();
      const ben = st.ben;
      st.ben = -ben;
      const p = game.p;
      walkTo(p, p.x - Math.sin(a) * 22 * ben + Math.cos(a) * 14, p.y + Math.cos(a) * 22 * ben + Math.sin(a) * 14);
      lunge(a + ben * 0.35, 70);
      later(0.08, () => {
        hitLoanDao(a, 48, 2.9, co, el, ve, { knockback: 46, stop: 0.045, quake: 2 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 12, heroBodyY() + Math.sin(a) * 12, 50, a, ben, ve, 3.1, 0.24, 1.3);
      });
      playSound('slash', 1.02, 0.46);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      const p = game.p;
      lunge(a, 75);
      later(0.11, () => {
        const h = hitLoanDao(a, 54, 9, co, el, ve, { knockback: 92, stop: 0.08, quake: 6 });
        vetTrangKhuyet(p.x, heroBodyY(), 58, a, 1, ve, 4.6, 0.3, 1.45);
        vetTrangKhuyet(p.x, heroBodyY(), 46, a + Math.PI, -1, KHAC_HE[ve], 3.8, 0.28, 1.1);
        vetNutDat(p.x, p.y, a, 58, ve, 3);
        ringFx(p.x, p.y - 4, 56, col, 0.34, 0);
        playSound('hit_heavy', 0.92, 0.54);
        elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 54, arc: 3.0, w: 'dao' }, h);
      });
    },
  ],

  kich: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 55);
      later(0.06, () => {
        const h = hitLine(a, 78, 12, co, el, { tip: 1, knockback: -24, stop: 0.035 });
        thrustFX(a, 82, ve, { w: 0.85, l: 0.2 });
        // Móc kéo quái về gần
        for (const e of h) {
          if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
            const d = dist(game.p, e);
            const pull = Math.min(24, Math.max(0, d - 24) * 0.52);
            const dir = angleTo(game.p, e);
            walkTo(e, e.x - Math.cos(dir) * pull, e.y - Math.sin(dir) * pull);
          }
        }
        vetTrangKhuyet(game.p.x + Math.cos(a) * 34, heroBodyY() + Math.sin(a) * 34, 30, a + Math.PI, -1, ve, 1.8, 0.18, 0.9);
      });
      playSound('swing', 0.96, 0.44);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 60);
      later(0.07, () => {
        const h = hitLine(a, 82, 13, co, el, { tip: 1, knockback: -28, stop: 0.04 });
        thrustFX(a, 86, ve, { w: 0.9, l: 0.2 });
        for (const e of h) {
          if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
            const d = dist(game.p, e);
            const pull = Math.min(26, Math.max(0, d - 22) * 0.55);
            const dir = angleTo(game.p, e);
            walkTo(e, e.x - Math.cos(dir) * pull, e.y - Math.sin(dir) * pull);
          }
        }
        vetTrangKhuyet(game.p.x + Math.cos(a) * 36, heroBodyY() + Math.sin(a) * 36, 32, a + Math.PI, 1, ve, 1.9, 0.18, 0.95);
      });
      playSound('swing', 0.9, 0.46);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 65);
      later(0.08, () => {
        const h = hitArc(a, 58, 2.6, co, el, { knockback: -35, stop: 0.045, quake: 2 });
        for (const e of h) {
          if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
            const d = dist(game.p, e);
            const pull = Math.min(28, Math.max(0, d - 20) * 0.6);
            const dir = angleTo(game.p, e);
            walkTo(e, e.x - Math.cos(dir) * pull, e.y - Math.sin(dir) * pull);
          }
        }
        vetTrangKhuyet(game.p.x + Math.cos(a) * 14, heroBodyY() + Math.sin(a) * 14, 58, a, 1, ve, 2.8, 0.24, 1.3);
      });
      playSound('slash', 0.85, 0.48);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 85);
      // Nhịp cuối: vung ngang nửa vòng cực rộng + nứt đất & sóng lớn
      later(0.14, () => {
        const p = game.p;
        const h = hitArc(a, 68, 3.6, co, el, { knockback: 130, stop: 0.09, quake: 7, stun: 0.25 });
        vetTrangKhuyet(p.x + Math.cos(a) * 12, heroBodyY() + Math.sin(a) * 12, 72, a, 1, ve, 3.7, 0.32, 1.65);
        vetNutDat(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, a, 68, ve, 3);
        ringFx(p.x + Math.cos(a) * 28, p.y + Math.sin(a) * 28, 60, col, 0.36, 0);
        dustFx(p.x + Math.cos(a) * 32, p.y + Math.sin(a) * 32, 10);
        playSound('explosion', 0.9, 0.54);
        elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 64, arc: 3.2, w: 'thuong' }, h);
      });
    },
  ],

  dinh_ba: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 50);
      later(0.05, () => {
        hitBaDuong(a, 74, co, el, ve, { knockback: 30, stop: 0.03 });
      });
      playSound('swing', 1.12, 0.4);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 55);
      later(0.05, () => {
        hitBaDuong(a, 78, co, el, ve, { knockback: 34, stop: 0.035 });
      });
      playSound('swing', 1.2, 0.42);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 65);
      later(0.06, () => {
        hitBaDuong(a, 84, co, el, ve, { knockback: 42, stop: 0.045, quake: 2 });
        vetTrangKhuyet(game.p.x + Math.cos(a) * 26, heroBodyY() + Math.sin(a) * 26, 40, a, 1, ve, 1.9, 0.2, 1.0);
      });
      playSound('swing', 0.98, 0.46);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 70);
      // Nhịp cuối: cắm đinh ba xuống đất (nứt đất + cột năng lượng) phóng 3 tia theo hệ!
      later(0.14, () => {
        const p = game.p;
        const cx = p.x + Math.cos(a) * 30;
        const cy = p.y + Math.sin(a) * 30;
        hitArea(cx, cy, 42, co * 0.55, el, { a, knockback: 80, stop: 0.075, quake: 6 });
        const h = game.foes.filter((e) => !e.dead && dist({ x: cx, y: cy }, e) < 48 + e.r);
        vetNutDat(cx, cy, a, 66, ve, 3);
        pillarFx(cx, cy, ve, 0.95);
        ringFx(cx, cy, 44, col, 0.34, 0);
        dustFx(cx, cy, 10);
        for (const off of [-0.24, 0, 0.24]) {
          addShot({
            x: cx + Math.cos(a + off) * 10,
            y: cy - BODY_Y + Math.sin(a + off) * 10,
            a: a + off,
            v: 340,
            l: 0.62,
            co: co * 0.62,
            el,
            ve,
            k: 'trident',
            big: 1.15,
            pierce: 4,
            r: 10,
            c: col,
            knockback: 55,
            st: 1,
          });
        }
        playSound('explosion', 1.02, 0.54);
        elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 96, w: 'thuong' }, h);
      });
    },
  ],
};

/** Trọng kích của 4 dạng cận chiến Đợt B */
export const DANG_CAN_B_HEAVY: Record<'nhuyen_kiem' | 'loan_dao' | 'kich' | 'dinh_ba', DangHeavy> = {
  nhuyen_kiem(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    lunge(a, tier > 1 ? 135 : 90);
    const rg = tier > 1 ? 148 : 112;
    const h1 = hitArc(a, 54, 9, tier > 1 ? 0.9 : 0.6, el, { knockback: 30, stop: 0.04 });
    vetTrangKhuyet(p.x, heroBodyY(), 58, a, 1, ve, 5.2, 0.28, 1.3);
    later(0.09, () => {
      const h2 = hitLine(a, rg, 16, tier > 1 ? 1.5 : 1.0, el, { tip: 1, knockback: 110, stop: 0.09, quake: 7, stun: 0.3 });
      thrustFX(a, rg + 6, ve, { w: 1.25, l: 0.28 });
      vetNutDat(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 24, a, rg - 20, ve, 3);
      pillarFx(p.x + Math.cos(a) * (rg - 12), p.y + Math.sin(a) * (rg - 12), ve, tier > 1 ? 1.15 : 0.85);
      ringFx(p.x + Math.cos(a) * (rg - 12), p.y + Math.sin(a) * (rg - 12), 42, c, 0.35, 0);
      shakeScreen(tier > 1 ? 9 : 5);
      playSound('hit_heavy', 1.0, 0.58);
      if (tier > 1) {
        elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: rg, w: 'kiem' }, [...new Set([...h1, ...h2])]);
      }
    });
  },

  loan_dao(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    const foe = nearestFoe(p, 115);
    if (foe) {
      walkTo(p, foe.x + Math.cos(a) * 26, foe.y + Math.sin(a) * 26);
    } else {
      lunge(a, 120);
    }
    later(0.06, () => {
      const h = hitLoanDao(a + Math.PI, tier > 1 ? 62 : 52, 9, tier > 1 ? 1.75 : 1.2, el, ve, {
        knockback: 115,
        stop: 0.1,
        quake: 8,
        stun: tier > 1 ? 0.35 : 0.18,
      });
      vetTrangKhuyet(p.x, heroBodyY(), 64, a, 1, ve, 4.8, 0.32, 1.55);
      vetTrangKhuyet(p.x, heroBodyY(), 52, a + Math.PI, -1, KHAC_HE[ve], 4.2, 0.3, 1.25);
      vetNutDat(p.x, p.y, a, 68, ve, 3);
      ringFx(p.x, p.y - 4, 62, c, 0.36, 0);
      shakeScreen(tier > 1 ? 10 : 6);
      playSound('explosion', 0.95, 0.58);
      if (tier > 1) {
        elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 62, arc: 3.2, w: 'dao' }, h);
      }
    });
  },

  kich(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    lunge(a, 75);
    const pulled = hitLine(a, 96, 18, 0.65, el, { knockback: -40, stop: 0.04 });
    thrustFX(a, 98, ve, { w: 1.0, l: 0.22 });
    for (const e of pulled) {
      if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
        walkTo(e, p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 30);
      }
    }
    later(0.11, () => {
      const h = hitArc(a, tier > 1 ? 76 : 64, 3.8, tier > 1 ? 1.7 : 1.15, el, {
        knockback: 155,
        stop: 0.1,
        quake: 9,
        stun: tier > 1 ? 0.42 : 0.22,
      });
      vetTrangKhuyet(p.x + Math.cos(a) * 14, heroBodyY() + Math.sin(a) * 14, 78, a, 1, ve, 3.9, 0.34, 1.75);
      vetNutDat(p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 20, a, 78, ve, 4);
      pillarFx(p.x + Math.cos(a) * 52, p.y + Math.sin(a) * 52, ve, tier > 1 ? 1.2 : 0.85);
      ringFx(p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 30, 68, c, 0.38, 0);
      shakeScreen(tier > 1 ? 11 : 6);
      playSound('explosion', 0.84, 0.62);
      if (tier > 1) {
        elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 72, arc: 3.4, w: 'thuong' }, h);
      }
    });
  },

  dinh_ba(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    lunge(a, 75);
    const cx = p.x + Math.cos(a) * 34;
    const cy = p.y + Math.sin(a) * 34;
    hitArea(cx, cy, tier > 1 ? 56 : 44, tier > 1 ? 0.95 : 0.68, el, {
      a,
      knockback: 105,
      stop: 0.085,
      quake: 8,
      stun: tier > 1 ? 0.35 : 0.2,
    });
    const h = game.foes.filter((e) => !e.dead && dist({ x: cx, y: cy }, e) < (tier > 1 ? 64 : 50) + e.r);
    vetNutDat(cx, cy, a, tier > 1 ? 92 : 68, ve, 4);
    pillarFx(cx, cy, ve, tier > 1 ? 1.3 : 0.95);
    ringFx(cx, cy, tier > 1 ? 58 : 44, c, 0.38, 0);
    spikeFx(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, ve, 1.15, 0.24);
    const offs = tier > 1 ? [-0.42, -0.21, 0, 0.21, 0.42] : [-0.26, 0, 0.26];
    for (const off of offs) {
      addShot({
        x: cx + Math.cos(a + off) * 12,
        y: cy - BODY_Y + Math.sin(a + off) * 12,
        a: a + off,
        v: 380,
        l: 0.72,
        co: tier > 1 ? 0.56 : 0.46,
        el,
        ve,
        k: 'trident',
        big: tier > 1 ? 1.35 : 1.15,
        pierce: 6,
        r: 12,
        c,
        knockback: 75,
        st: 1,
      });
    }
    shakeScreen(tier > 1 ? 10 : 6);
    playSound('explosion', 0.92, 0.6);
    if (tier > 1) {
      elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 120, w: 'thuong' }, h);
    }
  },
};
