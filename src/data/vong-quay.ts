// Dữ liệu Vòng quay cơ duyên (T57, docs/64): độ dài kỳ, giá sáu lượt, trọng số, bốn ô thường và danh sách kỳ. Chỉ dữ liệu.
import { KY_DOI } from './ky-tran';
import type { Qua } from './phuc-loi';

/** Một món hiếm trong kỳ quay: trang bị, công pháp hoặc vũ kỹ */
export interface VqMon {
  loai: 'gear' | 'art' | 'skill';
  id: string;
  /** bậc phẩm trang bị (mặc định Cực phẩm của cấp món đó) */
  g?: number;
}

export interface VqKyDef {
  ten: string;
  hiem: readonly [VqMon, VqMon];
}

/** Mỗi kỳ dài 14 ngày, đổi lúc 0 giờ. Mốc gốc là thứ Hai 21/12/2026. */
export const VQ_NGAY = 14;
export const VQ_MOC = 20261221;

/** Giá sáu lượt tính bằng Duyên Ngọc: lượt sau gấp đôi lượt trước */
export const VQ_GIA = [10, 20, 40, 80, 160, 320] as const;

/** Trọng số mỗi ô khi còn trên đĩa */
export const VQ_TRONG_SO = { thuong: 10, hiem: 2 } as const;

/** Số lượt miễn phí để dành tối đa */
export const VQ_MIEN_MAX = 3;

/** Duyên Ngọc bù khi quay trúng công pháp hoặc vũ kỹ đã biết */
export const VQ_BU_NGOC = 150;

/** Bốn ô thường dùng gói quà của Phúc lợi, tính theo cảnh giới lúc quay */
export const VQ_THUONG: readonly { ten: string; qua: Qua }[] = [
  { ten: 'Túi Linh Thạch', qua: { coin: 220 } },
  { ten: 'Hộp Đan Dược', qua: { dan: { hoi_xuan: 4, bao_linh: 1 } } },
  { ten: 'Gói Vật Liệu Rèn', qua: { cot: 14, tinh: 2 } },
  { ten: 'Duyên Ngọc', qua: { ngoc: 30 } },
];

/** Kỳ nào cũng có một đôi kỳ trân Cực phẩm (docs/85): vũ khí ở ô đỉnh, pháp bảo ở ô đáy */
export const VQ_KY: readonly VqKyDef[] = [
  {
    ten: KY_DOI.da_vu,
    hiem: [
      { loai: 'gear', id: 'da_vu_kiem' },
      { loai: 'gear', id: 'thinh_vu_tan' },
    ],
  },
  {
    ten: KY_DOI.tan_duong,
    hiem: [
      { loai: 'gear', id: 'van_chieu_dao' },
      { loai: 'gear', id: 'truong_minh_dang' },
    ],
  },
  {
    ten: KY_DOI.kinh_trap,
    hiem: [
      { loai: 'gear', id: 'kinh_trap_thuong' },
      { loai: 'gear', id: 'xuan_loi_co' },
    ],
  },
  {
    ten: KY_DOI.lac_nguyet,
    hiem: [
      { loai: 'gear', id: 'lac_nguyet_cung' },
      { loai: 'gear', id: 'dao_duoc_tho' },
    ],
  },
  {
    ten: KY_DOI.di_son,
    hiem: [
      { loai: 'gear', id: 'di_son_thu' },
      { loai: 'gear', id: 'tran_nhac_an' },
    ],
  },
  {
    ten: KY_DOI.sinh_diet,
    hiem: [
      { loai: 'gear', id: 'sinh_diet_truong' },
      { loai: 'gear', id: 'am_duong_ngu' },
    ],
  },
];
