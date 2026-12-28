// Hình khí ấn Hoàn Ảnh của bộ Hoàn (T111, docs/117): các vòng kim loại sáng nhỏ quay quanh thân, rực sáng khi vừa bắt được vòng.
import { hoanThongKe } from '../combat/an-bo-hoan';
import { BODY_Y } from '../core/constants';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import type { VeAn } from './an-bo';
import { UNIT, gfx, net, toPxX, toPxY } from './view';

export const veAnHoan: VeAn = (o, k, el, i, n) => {
  const p = game.p;
  const T = game.t;
  const c = ELEMENTS[el].c;
  const tiep = hoanThongKe().dangTiepHoan;
  const z = T * (tiep ? 3.8 : 2.3) + (i * TAU) / Math.max(1, n);
  const rx = tiep ? 30 : 26;
  const ry = tiep ? 17 : 14;
  const x = p.x + Math.cos(z) * rx;
  const y = p.y - BODY_Y * 0.85 + Math.sin(z) * ry;
  const r = tiep ? 7.8 : 6.4;
  // vòng kim loại nhỏ vẽ tay bay quanh người; mức Gọn thì hai vành sáng
  if (net.bat()) {
    net.toiNen(x, y, r * 1.5, 0.3, 0.3 * k);
  }
  if (!net.hinh('hoan', toPxX(x), toPxY(y), r * 3.1 * UNIT, T * 5 + i, { el, alpha: 0.96 * k, quang: tiep ? 1.3 : 0.7 })) {
    gfx.ring(1, c, x, y, r, r * 0.78, tiep ? 2.2 : 1.7, 0.9 * k);
    gfx.ring(1, '#ffffff', x, y, r * 0.68, r * 0.54, 0.9, 0.92 * k);
  }
  if (net.bat() && i === 0) {
    net.song(p.x, p.y - 4, rx + 4, (T * (tiep ? 1.5 : 0.8)) % 1, {
      el: tiep ? 'trang' : el,
      el2: el,
      alpha: (tiep ? 0.65 : 0.34) * k,
    });
  }
};
