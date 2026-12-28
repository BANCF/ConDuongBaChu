// Khí ấn Ảnh Nhận của bộ Phi đao (T111, docs/117): dao cắm đất có bóng mờ đứng cạnh, thuấn thân hoán chỗ (dùng walkTo, không xuyên tường) mở 1s cường hóa và gọi các Ảnh Nhận đồng loạt phóng dao.
import type { ElementId, Foe, Point, Seal } from '../types';
import { noTrung, ringFx } from './fx';
import { SEAL_LIFE, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { clamp, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';

interface PhiDaoBoState {
  cuongHoaDen: number;
  soThuanThan: number;
  soTePhong: number;
  soThoatThan: number;
}

let pdGame: unknown = null;
let pdSt: PhiDaoBoState = { cuongHoaDen: -1, soThuanThan: 0, soTePhong: 0, soThoatThan: 0 };

function layPd(): PhiDaoBoState {
  if (pdGame !== game) {
    pdGame = game;
    pdSt = { cuongHoaDen: -1, soThuanThan: 0, soTePhong: 0, soThoatThan: 0 };
  }
  return pdSt;
}

/** Số liệu theo dõi của bộ Phi đao cho bài kiểm luật */
export function phiDaoThongKe(): Readonly<PhiDaoBoState & { dangSauThuan: boolean }> {
  const s = layPd();
  return { ...s, dangSauThuan: game.t <= s.cuongHoaDen };
}

/** Có đang trong cửa sổ 1 giây cường hóa ngay sau khi thuấn thân hoán chỗ không */
export function dangSauThuan(): boolean {
  return game.t <= layPd().cuongHoaDen;
}

/** Mở cửa sổ cường hóa 1 giây sau khi thuấn thân */
export function kichSauThuan(giay = 1.0): void {
  const s = layPd();
  s.cuongHoaDen = Math.max(s.cuongHoaDen, game.t + giay);
}

/** Ghi nhận cú thoát thân của phidao_the */
export function ghiThoatThan(): void {
  layPd().soThoatThan++;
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
 * Thuấn thân hoán chỗ với một Ảnh Nhận (chon = 'gan' gần dich nhất, 'xa' xa dich nhất).
 * Di chuyển từng bước nhỏ bằng walkTo để tuyệt đối không xuyên tường/vật cản.
 * Hoán thành công: Ảnh Nhận dời về chỗ cũ của người chơi và mở cửa sổ 1 giây cường hóa.
 */
export function thuanThanAnhNhan(chon: 'gan' | 'xa', dich: Point, el: ElementId): Seal | null {
  const list = sealsOf('phi_dao');
  if (!list.length) {
    return null;
  }
  const sorted = [...list].sort((u, v) => dist(u, dich) - dist(v, dich));
  const o = chon === 'gan' ? sorted[0] : sorted[sorted.length - 1];
  const p = game.p;
  const ox = p.x;
  const oy = p.y;
  const sx = o.x;
  const sy = o.y;
  const d = Math.hypot(sx - ox, sy - oy);
  const steps = Math.max(4, Math.ceil(d / 14));
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    walkTo(p, ox + (sx - ox) * u, oy + (sy - oy) * u);
  }
  // Hoán chỗ: Ảnh Nhận chuyển sang vị trí cũ của người chơi
  o.x = ox;
  o.y = oy;
  o.t = SEAL_LIFE;
  const st = layPd();
  st.cuongHoaDen = game.t + 1.0;
  st.soThuanThan++;
  const c = ELEMENTS[el].c;
  const nx = p.x;
  const ny = p.y;
  addFx({
    l: 0.32,
    draw() {
      const k = 1 - this.t / 0.32;
      gfx.line(1, '#10121c', ox, oy - BODY_Y, nx, ny - BODY_Y, 6 * k, 0.55 * k);
      if (net.bat()) {
        net.doanTia(ox, oy - BODY_Y, nx, ny - BODY_Y, 5, { el, alpha: 0.65 * k });
      }
      gfx.line(1, c, ox, oy - BODY_Y, nx, ny - BODY_Y, 2.2, 0.9 * k);
      gfx.line(1, '#ffffff', ox, oy - BODY_Y, nx, ny - BODY_Y, 1.0, 0.85 * k);
    },
  });
  ringFx(ox, oy, 26, c, 0.28, 0);
  ringFx(nx, ny, 30, c, 0.28, 0);
  playSound('dodge', 1.28, 0.48);
  return o;
}

/** Phóng một hàng phi đao mảnh thẳng tắp từ (x0, y0) qua (x1, y1) đánh mọi quái dọc đường */
export function phongHangDao(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rong: number,
  co: number,
  el: ElementId,
  o: { stun?: number; slow?: number; sunder?: number; noReact?: boolean; l?: number; an?: boolean } = {},
): Foe[] {
  const c = ELEMENTS[el].c;
  const dur = o.l ?? 0.24;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const trung: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    if (kcDoan(e.x, e.y, x0, y0, x1, y1) <= rong + e.r) {
      trung.push(e);
      const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : undefined;
      hitFoe(e, co, el, o.noReact ? { noReact: 1, a, stun } : { sk: 1, a, stun });
      if (o.slow) {
        e.slow = Math.max(e.slow, o.slow);
      }
      if (o.sunder) {
        e.sunder = Math.max(e.sunder, o.sunder);
      }
      noTrung(e, 12, el, 0.78);
    }
  }
  if (o.an) {
    return trung;
  }
  addFx({
    l: dur,
    draw() {
      const k = 1 - this.t / dur;
      gfx.line(1, '#10121c', x0, y0 - BODY_Y, x1, y1 - BODY_Y, 3.8, 0.48 * k);
      if (net.bat()) {
        net.doanTia(x0, y0 - BODY_Y, x1, y1 - BODY_Y, 3.8, { el, alpha: 0.52 * k });
      }
      gfx.line(1, c, x0, y0 - BODY_Y, x1, y1 - BODY_Y, 1.8, 0.88 * k);
      gfx.line(1, '#ffffff', x0, y0 - BODY_Y, x1, y1 - BODY_Y, 0.95, 0.95 * k);
    },
  });
  return trung;
}

/** Mọi Ảnh Nhận trên sân đồng loạt phóng phi đao mảnh thẳng hàng tụ vào một mục tiêu (tx, ty) */
export function phongDaoTuAnh(
  tx: number,
  ty: number,
  coMoiAnh: number,
  el: ElementId,
  o: { rong?: number; noReact?: boolean; slow?: number } = {},
): number {
  const list = sealsOf('phi_dao');
  if (!list.length) {
    return 0;
  }
  const st = layPd();
  const c = ELEMENTS[el].c;
  for (const s of list) {
    s.t = SEAL_LIFE;
    st.soTePhong++;
    const a = Math.atan2(ty - s.y, tx - s.x);
    const len = Math.max(85, dist(s, { x: tx, y: ty }) + 28);
    const x1 = s.x + Math.cos(a) * len;
    const y1 = s.y + Math.sin(a) * len;
    phongHangDao(s.x, s.y, x1, y1, o.rong ?? 20, coMoiAnh, el, { slow: o.slow, noReact: o.noReact, l: 0.24 });
    ringFx(s.x, s.y - 6, 20, c, 0.24, 0);
  }
  playSound('sword_swing', 1.5, 0.4);
  return list.length;
}

/** Bước khung hình của Ảnh Nhận: dao cắm đất và bóng mờ bên cạnh dao động nhẹ chờ lệnh hoán vị */
export function anPhiDaoBuoc(dt: number, l: Seal[]): void {
  for (const o of l) {
    o.a += dt * 2.4;
  }
}
