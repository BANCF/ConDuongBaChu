// Hình khí ấn Dấu Vuốt của bộ Trảo (T111, docs/117): ba vệt cào song song sáng màu linh căn trên thân con mồi, không máu đỏ.
import { clawBleedCount } from '../combat/dang-can';
import { BODY_Y } from '../core/constants';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { vetCaoTrao } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnTrao: VeAn = (o, k, el) => {
  const e = o.e;
  const x = e ? e.x : o.x;
  const y = (e ? e.y : o.y) - BODY_Y;
  const c = ELEMENTS[el].c;
  const T = game.t;
  const chay = e ? clawBleedCount(e) > 0 : false;
  const nhip = 0.84 + 0.16 * Math.sin(T * (chay ? 9.5 : 5) + o.id);
  const dai = (e ? Math.max(15, e.r + 7) : 16) * (chay ? 1.15 : 1);
  const rot = -0.78;
  const dx = Math.cos(rot);
  const dy = Math.sin(rot);
  const nx = -dy;
  const ny = dx;
  if (net.bat()) {
    net.toiNen(x, y, dai * 0.95, 0.3, 0.42 * k);
    vetCaoTrao(x, y, dai * 1.7 * nhip, rot, 0.3, el, { so: 3, alpha: k, day: chay ? 4.4 : 3.6 });
  } else {
    for (let s = -1; s <= 1; s++) {
      const off = s * (chay ? 5.2 : 4.4);
      const len = dai * (s === 0 ? 1.08 : 0.88);
      const x0 = x - dx * len * 0.5 + nx * off;
      const y0 = y - dy * len * 0.5 + ny * off;
      const x1 = x + dx * len * 0.5 + nx * off;
      const y1 = y + dy * len * 0.5 + ny * off;
      gfx.line(1, c, x0, y0, x1, y1, (chay ? 3.2 : 2.5) * nhip, 0.9 * k);
      gfx.line(1, '#f8fbff', x0 + dx * 2, y0 + dy * 2, x1 - dx * 2, y1 - dy * 2, 1.15 * nhip, 0.95 * k);
    }
  }
  if (net.bat() && chay) {
    net.song(x, e ? e.y : o.y, dai + 4, (T * 1.5) % 1, { el, el2: 'trang', alpha: 0.62 * k });
  }
};
