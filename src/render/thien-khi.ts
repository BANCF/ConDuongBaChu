// Khí tượng lúc ngồi thiền (T101, docs/108): linh khí bốn phía thành dải xoáy vào đan điền, bát quái dưới chỗ ngồi, vòng co về người theo nhịp thở.
import { fxLite } from '../combat/vfx';
import { reducedMotion } from '../core/env';
import { TAU, clamp } from '../core/math';
import { xoayTu } from './tran-dich';
import { gfx, net } from './view';

/** Đan điền cao bấy nhiêu trên mặt đất (đơn vị của sân), khớp dáng ngồi */
const DAN_DIEN = 9;
/** Một nhịp thở, giây: hai phần ba đầu là hít vào */
const THO = 3.2;
const LAM = '#7fdcff';

export interface KhiThien {
  /** giây đã ngồi */
  t: number;
  /** linh khí đậm nhạt của chỗ ngồi: 1 là thường */
  khi: number;
  /** bậc cảnh giới 1..8: càng cao dải linh khí càng dày và sáng */
  bac?: number;
  /** linh căn chính và phụ */
  el: string;
  el2?: string;
  /** đang luyện mạch: màu của mạch và phần đã xong 0..1 */
  luyen?: { c: string; u: number } | null;
}

/** Số dải linh khí bay về người: chỗ linh khí càng đậm, cảnh giới càng cao thì càng dày */
export const soDai = (khi: number, nhe: boolean, bac = 1): number =>
  clamp(Math.round((Math.min(11, 3 + khi * 3) + (bac - 1) * 0.45) * (nhe ? 0.5 : 1)), 2, 14);

/** Chỗ của một dải lúc đi được u phần đường (0 ở ngoài xa, 1 vào tới đan điền), tính từ đan điền */
export function choDai(i: number, n: number, u: number): [number, number] {
  const xa = 74 + (i % 3) * 16;
  const r = xa * (1 - u) ** 1.35;
  const a = (i / n) * TAU + i * 0.37 + u * 3.6;
  // ngoài xa dải nằm sát đất, càng vào gần càng cuộn lên ngang bụng
  return [Math.cos(a) * r, Math.sin(a) * r * 0.62 + DAN_DIEN * (1 - u) * 0.8];
}

/** Vẽ mọi thứ quanh người đang thiền. Trả false khi lớp nét cao tắt để nơi gọi vẽ kiểu đơn giản */
export function veThienKhi(x: number, y: number, k: KhiThien): boolean {
  if (!net.bat()) {
    return false;
  }
  const vao = clamp(k.t / 0.8, 0, 1);
  const T = reducedMotion ? 0.6 : k.t;
  const nhip = (T % THO) / THO;
  const hit = nhip < 0.66 ? Math.sin((nhip / 0.66) * Math.PI) : 0;
  const bac = k.bac ?? 1;
  const manh = clamp(0.75 + (k.khi - 1) * 0.35 + (bac - 1) * 0.04, 0.6, 1.3) * vao;
  const yd = y - DAN_DIEN;

  net.tran(x, y + 2, 31, 0.42, { el: LAM, el2: k.el, alpha: 0.62 * manh, kieu: 1.4, det: 0.6 });
  net.chung('hao', x, y + 5, 25 + hit * 3, T * 0.8, { el: k.el, alpha: 0.36 * manh, sang: 0.15 });
  xoayTu(x, yd, 30, T * 0.42, LAM, (0.1 + 0.12 * hit) * manh);
  if (k.el2 && k.el2 !== k.el) {
    xoayTu(x, yd, 19, T * 0.5 + 0.2, k.el2, 0.12 * manh);
  }

  // vòng khí co về người lúc hít vào
  if (nhip < 0.7) {
    const u = nhip / 0.7;
    net.song(x, y + 1, 72 * (1 - u) + 12, 0.34, { el: LAM, alpha: 0.5 * Math.sin(u * Math.PI) * manh, det: 0.6, manh: 0.7 });
  }

  const n = soDai(k.khi, fxLite, bac);
  const dot = fxLite ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const u = (T / (2.1 + (i % 3) * 0.35) + i * 0.381) % 1;
    const mau = i % 3 === 0 ? k.el : i % 3 === 1 && k.el2 ? k.el2 : LAM;
    const sang = Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7 * manh;
    let [x0, y0] = choDai(i, n, u);
    for (let j = 1; j <= dot; j++) {
      const v = u - j * 0.042;
      if (v < 0) {
        break;
      }
      const [x1, y1] = choDai(i, n, v);
      // mỗi đoạn kéo dài chờm lên đoạn sau để dải liền nét
      net.doanTia(x + x1 - (x0 - x1) * 0.7, yd + y1 - (y0 - y1) * 0.7, x + x0, yd + y0, 9 * (1 - j / (dot + 1.5)), {
        el: mau,
        alpha: Math.min(1, 1.5 * sang * (1 - (j - 1) / dot)),
      });
      x0 = x1;
      y0 = y1;
    }
    const [xd, y2] = choDai(i, n, u);
    gfx.glow(x + xd, yd + y2, 9 + 4 * (1 - u), mau, 0.9 * sang);
  }

  if (k.luyen) {
    net.song(x, yd, 14 + 34 * k.luyen.u, 0.25 + 0.6 * k.luyen.u, { el: k.luyen.c, alpha: 0.8 * (1 - k.luyen.u * 0.6), det: 0.9 });
  }
  gfx.glow(x, yd, 20 + 6 * hit, k.el, (0.12 + 0.14 * hit) * manh);
  gfx.light(x, yd, 96, LAM, 0.55 * manh);
  return true;
}
