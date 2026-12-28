// Hình khí ấn Ngân Xà Ấn của bộ Nhuyễn kiếm (T111, docs/117): dải kiếm mềm ánh bạc quấn quanh thân con mồi, rõ trên nền tuyết sáng.
import { BODY_Y } from '../core/constants';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veBinhBo } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnNhuyenKiem: VeAn = (o, k, el) => {
  const e = o.e;
  const x = e ? e.x : o.x;
  const y = (e ? e.y : o.y) - BODY_Y * 0.8;
  const c = ELEMENTS[el].c;
  const T = game.t;
  const r = e ? Math.max(15, e.r + 7) : 16;
  const rot = T * 3.6 + o.id;
  if (net.bat()) {
    net.toiNen(x, y, r * 1.1, 0.3, 0.38 * k);
    // Hai cung dải bạc mảnh ngược chiều quấn vòng quanh thân con mồi (day mảnh, tranh: 0)
    net.chem(x, y + 3, r, rot, 0.3, { el, el2: 'trang', lat: 1, cung: 2.8, day: 0.17, alpha: 0.92 * k, tranh: 0 });
    net.chem(x, y - 4, r * 0.92, rot + Math.PI, 0.3, {
      el: 'trang',
      el2: el,
      lat: -1,
      cung: 2.6,
      day: 0.14,
      alpha: 0.9 * k,
      tranh: 0,
    });
    veBinhBo('nhuyenkiem', el, x + Math.cos(rot) * r * 0.72, y + Math.sin(rot) * r * 0.42, rot + 1.4, 22, 0.9 * k, 0.9);
  } else {
    gfx.ring(1, c, x, y + 2, r, r * 0.56, 2.2, 0.9 * k);
    gfx.ring(1, '#f4fbff', x, y - 3, r * 0.9, r * 0.5, 1.1, 0.94 * k);
  }
};
