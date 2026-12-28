// Hình khí ấn Côn Ảnh Hộ Thân của bộ Côn (T111, docs/117): các khúc côn ảnh dựng đứng quanh thân như hàng rào, rõ trên nền tuyết sáng, sáng rực khi đang chờ nhịp ba.
import { conThongKe } from '../combat/an-bo-con';
import { BODY_Y } from '../core/constants';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veBinhBo } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnCon: VeAn = (o, k, el, i, n) => {
  const p = game.p;
  const T = game.t;
  const c = ELEMENTS[el].c;
  const st = conThongKe();
  const nhipBa = st.choNhipBa;
  const z = T * (nhipBa ? 3.2 : 2.0) + (i * TAU) / Math.max(1, n);
  const rx = nhipBa ? 31 : 27;
  const ry = nhipBa ? 17 : 15;
  const x = p.x + Math.cos(z) * rx;
  const y = p.y - BODY_Y * 0.72 + Math.sin(z) * ry;
  const cao = nhipBa ? 26 : 22;
  if (net.bat()) {
    net.toiNen(x, y, 12, 0.3, 0.36 * k);
    // Dựng thẳng quanh thân như hàng rào côn ảnh bảo vệ
    veBinhBo('con', el, x, y, Math.PI * 0.5, cao, 0.94 * k, nhipBa ? 1.25 : 0.8);
  } else {
    gfx.line(1, '#3a2a1e', x, y - cao * 0.5, x, y + cao * 0.5, 4.2, 0.82 * k);
    gfx.line(1, c, x, y - cao * 0.5, x, y + cao * 0.5, 2.4, 0.92 * k);
    gfx.line(1, '#ffffff', x, y - cao * 0.42, x, y + cao * 0.42, 1.0, 0.94 * k);
  }
  if (i === 0) {
    gfx.ring(0, c, p.x, p.y, rx, ry, nhipBa ? 2.0 : 1.3, (nhipBa ? 0.76 : 0.42) * k);
    if (nhipBa && net.bat()) {
      net.song(p.x, p.y - 4, rx + 5, (T * 1.4) % 1, { el: 'trang', el2: el, alpha: 0.55 * k });
    }
  }
  void o;
};
