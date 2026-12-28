// Hình khí ấn Hồn Ngân của bộ Liêm (T111, docs/117): vệt liềm trăng khuyết khắc sau lưng quái, rực sáng khi quái dưới 30% máu.
import { duoiNguongGat } from '../combat/an-bo-liem';
import { BODY_Y } from '../core/constants';
import { angleTo } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnLiem: VeAn = (o, k, el) => {
  const e = o.e;
  const x = e ? e.x : o.x;
  const y = (e ? e.y : o.y) - BODY_Y;
  const c = ELEMENTS[el].c;
  const T = game.t;
  const yeu = e ? duoiNguongGat(e) : false;
  // Khắc phía sau lưng quái (đối diện hướng người chơi)
  const lung = angleTo(game.p, { x, y: e ? e.y : o.y });
  const r = (e ? e.r : 10) + (yeu ? 14 : 11);
  const bx = x + Math.cos(lung) * 5;
  const by = y + Math.sin(lung) * 4 - 4;
  const nhip = 0.85 + 0.15 * Math.sin(T * (yeu ? 9 : 4.5) + o.id);
  if (net.bat()) {
    net.toiNen(bx, by, r * 0.95, 0.3, 0.3 * k);
    net.chem(bx, by, r, lung + Math.PI * 0.18, 0.28, {
      el,
      el2: 'am',
      cung: 2.15,
      day: yeu ? 1.5 : 1.15,
      alpha: 0.92 * k * nhip,
    });
    net.chem(bx, by, r * 0.86, lung + Math.PI * 0.18, 0.3, {
      el: 'trang',
      cung: 1.9,
      day: yeu ? 0.75 : 0.55,
      alpha: 0.94 * k * nhip,
    });
    if (yeu) {
      net.song(x, e ? e.y : o.y, r + 4, (T * 1.6) % 1, { el: 'trang', el2: el, alpha: 0.72 * k });
    }
    return;
  }
  // Mức Gọn: vẽ cung trăng khuyết hai nét (màu hệ + lõi trắng) bằng đoạn ngắn
  const segs = 7;
  let px = 0;
  let py = 0;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const z = lung - 0.95 + u * 1.9;
    const gx = bx + Math.cos(z) * r;
    const gy = by + Math.sin(z) * r * 0.72;
    if (i > 0) {
      const w = Math.sin(u * Math.PI);
      gfx.line(1, c, px, py, gx, gy, Math.max(1.2, (yeu ? 4.4 : 3.2) * w), 0.85 * k * nhip);
      gfx.line(1, '#ffffff', px, py, gx, gy, Math.max(0.8, 1.4 * w), 0.92 * k * nhip);
    }
    px = gx;
    py = gy;
  }
};
