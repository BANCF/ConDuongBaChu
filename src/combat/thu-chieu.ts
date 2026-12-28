// Hình đòn thường của linh thú (T84): vuốt cào trên mình con mồi, cầu linh lực bay từ miệng thú.
import { ELEMENTS } from '../data/elements';
import { BODY_Y } from '../core/constants';
import { addFx } from '../core/effects';
import { gfx, net } from '../render/view';
import type { ElementId, Point } from '../types';
import { burstFx, clawFx } from './fx';

/** Miệng thú ở cao chừng này so với chân */
export const MIENG = 15;

export function hinhCan(e: Point, a: number, el: ElementId, ben: 1 | -1): void {
  clawFx(a, ben, ELEMENTS[el].c, { x: e.x, y: e.y }, 2);
}

/** Một viên cầu bay từ thú tới con mồi trong l giây, lượn sang một bên; tới nơi thì nổ nhỏ */
export function hinhCau(s: Point, e: Point, el: ElementId, l: number, ben: number, co = 6): void {
  const c = ELEMENTS[el].c;
  const x0 = s.x;
  const y0 = s.y - MIENG;
  const cho = (k: number): Point => {
    const x1 = e.x;
    const y1 = e.y - BODY_Y;
    const d = Math.hypot(x1 - x0, y1 - y0) || 1;
    const u = Math.sin(k * Math.PI) * ben * Math.min(26, d * 0.22);
    return { x: x0 + (x1 - x0) * k - ((y1 - y0) / d) * u, y: y0 + (y1 - y0) * k + ((x1 - x0) / d) * u };
  };
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const q = cho(k);
      const t = cho(Math.max(0, k - 0.08));
      const rot = Math.atan2(q.y - t.y, q.x - t.x);
      if (net.bat()) {
        net.cau(q.x, q.y, co, rot, { el, duoi: 3 });
      } else {
        gfx.glow(q.x, q.y, co * 2.4, c, 0.6);
        gfx.line(1, c, t.x, t.y, q.x, q.y, co * 0.7, 0.9);
      }
      gfx.light(q.x, q.y, 40, c, 0.7);
    },
    end() {
      burstFx(e.x, e.y - BODY_Y, co * 2, el);
    },
  });
}
