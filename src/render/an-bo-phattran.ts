// Hình khí ấn Nút Vân Ti của bộ Phất trần (T111, docs/117): nút tơ sáng nhẹ trên sân và nhiều sợi tơ trắng mảnh nối căng giữa các nút.
import { cacSoiTo } from '../combat/an-bo-phattran';
import { sealsOf } from '../combat/seals';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnPhatTran: VeAn = (o, k, el, i) => {
  const c = ELEMENTS[el].c;
  const T = game.t;
  const y = o.y - 8;
  // Nút Vân Ti: nút tơ nhỏ sáng thanh, xoay nhẹ hai sợi quấn vòng
  const r = 7 + Math.sin(T * 4 + o.id) * 1.2;
  if (net.bat()) {
    net.song(o.x, o.y, r + 4, (T * 0.9 + o.id * 0.2) % 1, { el: 'trang', el2: el, alpha: 0.65 * k });
    net.cau(o.x, y, 4.2, T * 2 + o.id, { el: 'trang', el2: el, duoi: 1.4, alpha: 0.92 * k });
  } else {
    gfx.ring(0, '#eef7ff', o.x, o.y, r + 2, (r + 2) * 0.68, 1.3, 0.85 * k);
    gfx.ring(1, c, o.x, y, 3.6, 3.6, 1.4, 0.9 * k);
  }
  // Vẽ các sợi tơ trắng mảnh nối giữa các nút một lần ở ấn đầu tiên
  if (i > 0) {
    return;
  }
  const soi = cacSoiTo(sealsOf('phat_tran'));
  for (let s = 0; s < soi.length; s++) {
    const [a, b] = soi[s];
    const ax = a.x;
    const ay = a.y - 8;
    const bx = b.x;
    const by = b.y - 8;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    if (len < 6) {
      continue;
    }
    const nx = -dy / len;
    const ny = dx / len;
    if (net.bat()) {
      net.doanTia(ax, ay, bx, by, 2.8, { el: 'trang', el2: el, alpha: 0.42 * k });
    }
    // Hai sợi mảnh đan nhẹ tạo cảm giác tơ căng thật (không vẽ dải dày đặc)
    for (const m of [-1, 1]) {
      const midX = (ax + bx) * 0.5 + nx * (Math.sin(T * 5 + s + m) * 2.4 + m * 1.6);
      const midY = (ay + by) * 0.5 + ny * (Math.sin(T * 5 + s + m) * 2.4 + m * 1.6);
      const col = m < 0 ? '#f8fbff' : c;
      const al = (m < 0 ? 0.95 : 0.7) * k;
      gfx.line(1, col, ax, ay, midX, midY, 1.5, al);
      gfx.line(1, col, midX, midY, bx, by, 1.5, al);
    }
  }
};
