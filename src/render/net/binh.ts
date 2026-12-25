// Binh khí nét cao thay cho binh khí điểm ảnh phóng to trong chiêu (T64): khung atlas nào ứng với hình vẽ nào.
import { BINH_CO, BINH_LE, BINH_O } from './binh-o';
import { OAnh } from './loai';
import type { Rgb3 } from './mau';

interface LoaiBinh {
  /** loại binh khí: chọn hình theo hệ, ví dụ kiem_hoa */
  loai: string;
  /** cỡ so với bề ngang khung điểm ảnh */
  co: number;
  /** góc của mũi trong khung điểm ảnh */
  lech?: number;
}

/** Khung điểm ảnh có hình nét cao thay thế */
const THEO_KHUNG: Record<string, LoaiBinh> = {
  fly: { loai: 'kiem', co: 1.12 },
  flyB: { loai: 'kiem', co: 1.08 },
  daoh: { loai: 'dao', co: 1.2 },
  daohB: { loai: 'dao', co: 1.12 },
  spr: { loai: 'thuong', co: 1.15 },
  sprB: { loai: 'thuong', co: 1.08 },
};

/** Bóng binh khí của chiêu trấn phái: hình trong ô đồ, mũi chỉ lên góc phải trên */
const BONG: Record<string, string> = {
  sword_van: 'kiem',
  sword_han: 'kiem_bang',
  sword_chinh: 'kiem_kim',
  sword_da: 'dao_loi',
  dao_thu: 'dao_tho',
  dao_lang: 'dao',
  dao_ma: 'dao_kim',
  spear_viem: 'thuong_hoa',
  spear_trieu: 'thuong_thuy',
  spear_huyet: 'thuong_hoa',
};
for (const [k, v] of Object.entries(BONG)) {
  THEO_KHUNG['i/' + k] = { loai: v, co: 1.45, lech: -Math.PI / 4 };
}

/** Bóng linh thú trong chiêu: tên trong khung atlas b/<tên>/ ứng với ô hư ảnh nào */
const THU: Record<string, OAnh> = {
  chu_tuoc: OAnh.PHUONG,
  tuoc: OAnh.PHUONG,
  long: OAnh.RONG_SET,
  thuong_long: OAnh.RONG_SET,
};
export const thuCuaKhung = (f: string): OAnh | undefined => (f.startsWith('b/') ? THU[f.slice(2, f.indexOf('/', 2))] : undefined);

export const binhCuaKhung = (f: string): LoaiBinh | undefined => THEO_KHUNG[f];

/** Tên hình theo loại và hệ; hệ chưa có hình riêng thì dùng hình chung */
export function tenBinh(loai: string, el?: string): string {
  const t = el ? `${loai}_${el}` : loai;
  return t in BINH_O ? t : loai;
}

export interface OBinh {
  /** góc trên trái và bề rộng ô (tỉ lệ trên tấm) */
  goc: Rgb3;
  /** bề cao ô (tỉ lệ) */
  cao: number;
  /** bề ngang và bề cao của hình, chưa tính lề */
  w: number;
  h: number;
}

const kho: Record<string, OBinh> = {};
for (const [k, [x, y, w, h]] of Object.entries(BINH_O)) {
  const L = BINH_LE;
  kho[k] = {
    goc: [(x - L) / BINH_CO[0], (y - L) / BINH_CO[1], (w + L * 2) / BINH_CO[0]],
    cao: (h + L * 2) / BINH_CO[1],
    w,
    h,
  };
}

export const oBinh = (ten: string): OBinh | undefined => kho[ten];

export { BINH_LE };
