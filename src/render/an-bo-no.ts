// Hình khí ấn Cơ Quan của bộ Nỏ (T111, docs/117): nỏ máy nhỏ đặt trên đất với bánh răng sáng quay và cánh nỏ thẳng ngắm về quái gần.
import { daLenDay } from '../combat/an-bo-no';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import type { VeAn } from './an-bo';
import { UNIT, gfx, net, toPxX, toPxY } from './view';

export const veAnNo: VeAn = (o, k, el) => {
  const c = ELEMENTS[el].c;
  const T = game.t;
  const lenDay = daLenDay();
  const r = lenDay ? 14 : 11.5;
  const rot = o.a || T * 2;
  const huong = o.b || 0;
  // Bánh răng sáng dưới chân cỗ nỏ máy
  gfx.ring(0, c, o.x, o.y, r, r * 0.68, lenDay ? 2 : 1.5, 0.85 * k);
  for (let i = 0; i < 6; i++) {
    const z = rot + (i * TAU) / 6;
    const x0 = o.x + Math.cos(z) * r * 0.82;
    const y0 = o.y + Math.sin(z) * r * 0.56;
    const x1 = o.x + Math.cos(z) * (r + 3.5);
    const y1 = o.y + Math.sin(z) * (r + 3.5) * 0.68;
    gfx.line(0, i % 2 === 0 ? '#ffffff' : c, x0, y0, x1, y1, 1.8, 0.82 * k);
  }
  // Cánh nỏ và thân nỏ máy vẽ bằng tranh tay (mức Gọn vẽ chữ T thẳng sắc nét)
  const y = o.y - 10;
  if (!net.hinh('no', toPxX(o.x), toPxY(y), 26 * UNIT, huong, { el, alpha: 0.92 * k, quang: lenDay ? 1.15 : 0.8 })) {
    const dx = Math.cos(huong);
    const dy = Math.sin(huong);
    const nx = -dy;
    const ny = dx;
    gfx.line(1, c, o.x - dx * 8, y - dy * 8, o.x + dx * 12, y + dy * 12, 2.4, 0.92 * k);
    gfx.line(1, '#ffffff', o.x + nx * 10, y + ny * 8, o.x - nx * 10, y - ny * 8, 2, 0.92 * k);
  }
  if (net.bat() && lenDay) {
    net.song(o.x, o.y, r + 6, (T * 1.3 + o.id * 0.2) % 1, { el: 'trang', el2: el, alpha: 0.52 * k });
  }
};
