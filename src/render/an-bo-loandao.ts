// Hình khí ấn Phong Đao Ảnh của bộ Loan đao (T111, docs/117): các lưỡi đao cong mờ quay quanh thân, càng nhiều quay càng nhanh, có lốc bụi thấp khi đang chạy.
import { dangChayLoanDao } from '../combat/an-bo-loandao';
import { BODY_Y } from '../core/constants';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veBinhBo } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnLoanDao: VeAn = (o, k, el, i, n) => {
  const p = game.p;
  const T = game.t;
  const c = ELEMENTS[el].c;
  const chay = dangChayLoanDao();
  const toc = 2.4 + n * 0.85 + (chay ? 1.5 : 0);
  const z = T * toc + (i * TAU) / Math.max(1, n);
  const rx = chay ? 32 : 28;
  const ry = chay ? 18 : 15;
  const x = p.x + Math.cos(z) * rx;
  const y = p.y - BODY_Y * 0.65 + Math.sin(z) * ry;
  const rot = z + Math.PI * 0.5;
  if (net.bat()) {
    net.toiNen(x, y, 12, 0.3, 0.34 * k);
    veBinhBo('loandao', el, x, y, rot, chay ? 26 : 23, 0.92 * k, chay ? 1.15 : 0.75, i % 2 > 0);
  } else {
    const dx = Math.cos(rot) * 9;
    const dy = Math.sin(rot) * 9;
    gfx.line(1, '#d2b488', x - dx, y - dy, x + dx, y + dy, 2.8, 0.88 * k);
    gfx.line(1, c, x - dx * 0.7, y - dy * 0.7, x + dx * 0.7, y + dy * 0.7, 1.3, 0.92 * k);
  }
  if (i === 0 && net.bat()) {
    net.khoi(p.x, p.y + 3, rx + (chay ? 8 : 2), (T * 0.8) % 1, { el: 'bui', alpha: (chay ? 0.42 : 0.24) * k });
  }
  void o;
};
