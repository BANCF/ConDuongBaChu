// Hình khí ấn Mắt Gió của bộ Phiến (T111, docs/117): xoáy gió cong nhiều lớp, nhập thành lốc thì dựng cột gió cao kèm lá cuốn.
import { trangThaiMatGio } from '../combat/an-bo-phien';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import type { VeAn } from './an-bo';
import { BienTheHe, LoaiHat, gfx, net } from './view';

export const veAnPhien: VeAn = (o, k, el) => {
  const s = trangThaiMatGio(o);
  const loc = s.cap >= 2;
  const r = loc ? 24 + s.cap * 3 : 18;
  const c = ELEMENTS[el].c;
  const T = game.t;
  const rot = o.a || T * 2.8;
  if (net.bat()) {
    net.toiNen(o.x, o.y - 6, r * 1.1, 0.3, 0.42 * k);
    net.tran(o.x, o.y, r * 1.05, 0.3, { el, alpha: 0.5 * k, kieu: 1, rot: -rot * 0.4 });
    net.song(o.x, o.y, r * 1.15, (T * 1.2 + o.id * 0.2) % 1, { el, alpha: 0.65 * k, manh: loc ? 1.15 : 0.8 });
    net.chem(o.x, o.y - 8, r, rot, 0.3, { el, el2: 'phong', cung: 3.1, day: loc ? 1.3 : 1.1, alpha: k });
    net.chem(o.x, o.y - 8, r * 0.72, rot + Math.PI, 0.34, { el: 'trang', el2: el, cung: 2.7, day: 0.7, alpha: 0.95 * k });
    if (loc) {
      net.cot(o.x, o.y + 2, r * 0.9, 54 + s.cap * 10, (T * 0.9) % 1, {
        el,
        bienThe: BienTheHe.GIO,
        alpha: 0.72 * k,
        manh: 1.1,
      });
      if (Math.floor(T * 12 + o.id) % 5 === 0) {
        net.hat({ x: o.x, y: o.y - 10, el, loai: LoaiHat.LA, soLuong: 1, tocDo: 55, co: 2.8, doi: 0.45, bayLen: 36 });
      }
    }
    return;
  }
  // Mức Gọn: vẽ 2 cánh gió cong bằng đoạn thẳng mảnh và vòng xoáy dưới đất
  gfx.ring(0, c, o.x, o.y, r, r * 0.66, loc ? 2.2 : 1.5, 0.75 * k);
  const canh = loc ? 3 : 2;
  for (let i = 0; i < canh; i++) {
    const z0 = rot + (i * TAU) / canh;
    let px = o.x + Math.cos(z0) * r * 0.35;
    let py = o.y - 8 + Math.sin(z0) * r * 0.25;
    for (let j = 1; j <= 4; j++) {
      const u = j / 4;
      const z = z0 + u * 1.35;
      const rr = r * (0.35 + u * 0.72);
      const bx = o.x + Math.cos(z) * rr;
      const by = o.y - 8 - (loc ? u * 18 : 0) + Math.sin(z) * rr * 0.65;
      gfx.line(1, i === 0 ? '#f4fbff' : c, px, py, bx, by, (loc ? 2.4 : 1.7) * (1 - u * 0.4), 0.85 * k);
      px = bx;
      py = by;
    }
  }
};
