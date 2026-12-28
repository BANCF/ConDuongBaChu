// Khí ấn Thạch Trụ của bộ Trọng kiếm (T111, docs/117): trụ đá nứt mọc trên sân, chém trúng trụ thì trụ vỡ bắn mảnh đá xuyên quái sau; nghe sự kiện bị đánh/đỡ đòn trong 2 giây.
import type { ElementId, Foe, Seal } from '../types';
import { dustFx, noTrung, ringFx } from './fx';
import { sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { on } from '../core/events';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, gfx, net } from '../render/view';

interface TrongKiemBoState {
  lucBiDanh: number;
  soBiDanh: number;
  soVoTru: number;
  soManhTrung: number;
}

let tkGame: unknown = null;
let tkSt: TrongKiemBoState = { lucBiDanh: -9, soBiDanh: 0, soVoTru: 0, soManhTrung: 0 };

function layTk(): TrongKiemBoState {
  if (tkGame !== game) {
    tkGame = game;
    tkSt = { lucBiDanh: -9, soBiDanh: 0, soVoTru: 0, soManhTrung: 0 };
  }
  return tkSt;
}

// Lắng nghe sự kiện 'hurt' từ damage.ts (bắn cả khi mất máu lẫn khi khiên đỡ hết đòn)
on('hurt', () => {
  if (!game) {
    return;
  }
  const s = layTk();
  s.lucBiDanh = game.t;
  s.soBiDanh++;
});

/** Số liệu theo dõi của bộ Trọng kiếm cho bài kiểm luật */
export function trongKiemThongKe(): Readonly<TrongKiemBoState & { vuaBiDanh: boolean }> {
  const s = layTk();
  return { ...s, vuaBiDanh: vuaBiDanhTrongKiem() };
}

/** Có vừa bị đánh trúng hoặc khiên vừa đỡ đòn trong 2 giây không */
export function vuaBiDanhTrongKiem(): boolean {
  const s = layTk();
  return s.lucBiDanh >= 0 && game.t >= s.lucBiDanh && game.t - s.lucBiDanh <= 2.0;
}

/**
 * Chém trúng Thạch Trụ trong tầm bán kính r quanh (cx, cy): mọi trụ trong vùng vỡ tung,
 * mảnh đá văng hình quạt hẹp về hướng a xuyên mọi quái phía sau! Trả về số trụ đã vỡ.
 */
export function voThachTru(
  cx: number,
  cy: number,
  a: number,
  r: number,
  coManh: number,
  el: ElementId,
  o: { noReact?: boolean; sunder?: number } = {},
): number {
  const st = layTk();
  const list = sealsOf('trong_kiem').filter((s) => dist({ x: cx, y: cy }, s) <= r);
  if (!list.length) {
    return 0;
  }
  const c = ELEMENTS[el].c;
  const gocNo: { sx: number; sy: number; dir: number }[] = [];
  for (const s of list) {
    s.t = 0;
    st.soVoTru++;
    const dir = a;
    gocNo.push({ sx: s.x, sy: s.y, dir });
    ringFx(s.x, s.y, 32, c, 0.28, 0);
    dustFx(s.x, s.y, 6);
    if (net.bat()) {
      net.hat({ x: s.x, y: s.y - 6, el: 'bui', loai: LoaiHat.BUI_DA, soLuong: 8, tocDo: 130, co: 3.4, doi: 0.5, bayLen: 48 });
    }
    // Mảnh đá văng xuyên quái phía sau trụ theo hướng bổ kiếm (dài 138px, nửa góc 0.62 rad)
    for (const e of game.foes) {
      if (e.dead || e.born > 0) {
        continue;
      }
      const d = dist(s, e);
      if (d > 138 + e.r) {
        continue;
      }
      if (d > 14 && angleDiff(angleTo(s, e), dir) > 0.62 + Math.atan2(e.r, Math.max(8, d))) {
        continue;
      }
      st.soManhTrung++;
      hitFoe(e, coManh, el, o.noReact ? { noReact: 1, a: dir, knockback: 55 } : { sk: 1, a: dir, knockback: 55 });
      if (o.sunder) {
        e.sunder = Math.max(e.sunder, o.sunder);
      }
      noTrung(e, 14, el, 0.85);
    }
  }
  // Gộp toàn bộ mảnh đá văng của lượt vỡ trụ vào MỘT addFx duy nhất để giữ nhẹ khung hình
  const L = 0.34;
  addFx({
    l: L,
    draw() {
      const u = clamp(this.t / L, 0, 1);
      const k = 1 - u * 0.7;
      for (const q of gocNo) {
        for (const off of [-0.28, 0, 0.28]) {
          const z = q.dir + off;
          const x0 = q.sx + Math.cos(z) * (10 + u * 52);
          const y0 = q.sy - BODY_Y + Math.sin(z) * (10 + u * 52);
          const x1 = q.sx + Math.cos(z) * (36 + u * 96);
          const y1 = q.sy - BODY_Y + Math.sin(z) * (36 + u * 96);
          gfx.line(1, '#2c221d', x0, y0, x1, y1, 4.4 * k, 0.86 * k);
          gfx.line(1, c, x0, y0, x1, y1, 1.8 * k, 0.9 * k);
          if (net.bat() && off === 0) {
            net.doanTia(x0, y0, x1, y1, 4.2 * k, { el, alpha: 0.45 * k });
          }
        }
      }
    },
  });
  playSound('break_pot', 0.72, 0.56);
  return list.length;
}

/** Bước khung hình của Thạch Trụ: khe sáng màu linh căn trên thân trụ nhấp nháy nhẹ */
export function anTrongKiemBuoc(dt: number, l: Seal[]): void {
  layTk();
  for (const o of l) {
    o.a += dt * 2.0;
  }
}
