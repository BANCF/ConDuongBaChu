// Đặt tranh động vào đúng chỗ của một nhịp chiêu (T89, docs/107): đổi từ nổ, cột, đạn sang cảnh trong tấm của linh căn.
import { TRANH_DONG } from '../../data/tranh-dong';
import type { BienTheHe } from './loai';
import { hashPos, layMau } from './mau';
import { chonTranh, type LopTranh, type ViecTranh } from './tranh';

export interface ThamSoChung {
  el?: string;
  el2?: string;
  age?: number;
  alpha?: number;
  rot?: number;
  z?: number;
  seed?: number;
  bienThe?: BienTheHe;
  /** phần nét vẽ tay phủ lên vệt chém, 0 tới 1 */
  tranh?: number;
}

/** Dùng chung với net: lớp vẽ, độ mờ đang đặt, giây của khung hình cho tranh lặp */
export const bo: { lop: () => LopTranh | null; mo: number; nhip: number } = { lop: () => null, mo: 1, nhip: 0 };

/** Phần còn lại của hình công thức khi đã có tranh vẽ tay */
const NHUONG = 0.38;

/** Đặt một cảnh trong tấm: (x, y) là gốc của cảnh, cao là bề cao cả ô, đều theo điểm ảnh màn hình */
export function datCanh(
  tam: string,
  canh: string,
  x: number,
  y: number,
  cao: number,
  age: number,
  o: { el?: string; nhuom?: number; alpha?: number; rot?: number; sang?: number; lat?: boolean; ngang?: number; goc?: number },
): boolean {
  const c = TRANH_DONG[tam].canh[canh];
  const h = cao * 0.5;
  const goc = o.goc ?? c[6];
  return !!bo
    .lop()
    ?.them(
      tam,
      c,
      x,
      y + (0.5 - goc) * cao,
      h * (c[2] / c[3]) * (o.ngang ?? 1),
      h,
      o.rot ?? 0,
      age,
      (o.alpha ?? 1) * bo.mo,
      layMau(o.el).sang,
      o.nhuom ?? 0,
      o.sang ?? 0.32,
      !!o.lat,
    );
}

/** Tranh cho một nhịp nổ, cột hay đạn: chọn theo linh căn chính, linh căn sau góp một lớp nhỏ hơn bên trong. rong > 0 là bề ngang mong muốn */
export function tranhChieu(
  viec: ViecTranh,
  x: number,
  y: number,
  cao: number,
  age: number,
  lon: boolean,
  o: ThamSoChung,
  rong = 0,
): number {
  const seed = o.seed ?? hashPos(x, y);
  const ve = (el: string | undefined, bt: number, k: number, a: number, lat: boolean) => {
    const q = chonTranh(viec, el, bt, lon);
    const c = TRANH_DONG[q.tam].canh[q.canh];
    return datCanh(q.tam, q.canh, x, y, cao * k, viec === 'dan' ? bo.nhip * 1.7 + seed : age, {
      el,
      nhuom: q.nhuom,
      alpha: (o.alpha ?? 1) * a,
      rot: o.rot,
      ngang: rong > 0 ? Math.max(0.75, Math.min(1.7, (rong * c[3]) / (cao * c[2]))) : 1,
      lat: viec !== 'dan' && lat,
      goc: viec === 'no' ? 0.5 : undefined,
    });
  };
  const ok = ve(o.el, o.bienThe ?? 0, 1, 0.94, seed > 0.5);
  if (ok && o.el2 && o.el2 !== o.el && viec !== 'dan') {
    ve(o.el2, 0, 0.66, 0.9, seed < 0.5);
  }
  // tranh đã nằm đè lên thì hình tính bằng công thức chỉ còn làm quầng sáng
  return ok ? NHUONG : 1;
}

/** Vệt chém lớn: thêm nét kiếm khí vẽ tay tan thành đốm dọc lưỡi trăng (nét gốc cong về góc trái dưới) */
export function tranhChem(x: number, y: number, r: number, rot: number, age: number, o: ThamSoChung): void {
  datCanh('chung', 'chem', x + Math.cos(rot) * r * 0.42, y + Math.sin(rot) * r * 0.42, r * 1.7, age, {
    el: o.el2 ?? o.el,
    nhuom: 0.9,
    alpha: (o.alpha ?? 1) * (o.tranh ?? 1) * 0.9,
    rot: rot - Math.PI * 0.75,
    goc: 0.5,
  });
}

/** Đạn bay. Đạn to đã có tranh chưởng, quyền riêng nên để vừa thôi kẻo che hết */
export function tranhDan(x: number, y: number, r: number, rot: number, to: boolean, dai: boolean, o: ThamSoChung): void {
  tranhChieu('dan', x, y, r * (to ? 2.1 : 2.9), 0, dai && !to, { ...o, rot, alpha: (o.alpha ?? 1) * (to ? 0.75 : 1) });
}
