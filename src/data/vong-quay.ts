// Dữ liệu Vòng quay cơ duyên (T57, docs/64): độ dài kỳ, giá sáu lượt, trọng số, bốn ô thường và danh sách kỳ. Chỉ dữ liệu.
import type { Qua } from './phuc-loi';

/** Một món hiếm trong kỳ quay: trang bị, công pháp hoặc vũ kỹ */
export interface VqMon {
  loai: 'gear' | 'art' | 'skill';
  id: string;
  /** bậc phẩm trang bị (mặc định 7 = Huyền cấp Cực phẩm) */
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

/** Sáu kỳ tạm dùng trang bị Huyền cấp Cực phẩm (vũ khí và pháp bảo khác nhau). Thay món hiếm của T56 tại đây. */
export const VQ_KY: readonly VqKyDef[] = [
  {
    ten: 'Kỳ 1',
    hiem: [
      { loai: 'gear', id: 'tinh_lac_kiem', g: 7 },
      { loai: 'gear', id: 'linh_lung_cac', g: 7 },
    ],
  },
  {
    ten: 'Kỳ 2',
    hiem: [
      { loai: 'gear', id: 'xich_viem_dao', g: 7 },
      { loai: 'gear', id: 'tu_kim_ho_lo', g: 7 },
    ],
  },
  {
    ten: 'Kỳ 3',
    hiem: [
      { loai: 'gear', id: 'ban_long_thuong', g: 7 },
      { loai: 'gear', id: 'vo_tuong_dien', g: 7 },
    ],
  },
  {
    ten: 'Kỳ 4',
    hiem: [
      { loai: 'gear', id: 'phong_loi_quyen', g: 7 },
      { loai: 'gear', id: 'pha_vong_nhan', g: 7 },
    ],
  },
  {
    ten: 'Kỳ 5',
    hiem: [
      { loai: 'gear', id: 'xa_nhat_cung', g: 7 },
      { loai: 'gear', id: 'nhiep_hon_cam', g: 7 },
    ],
  },
  {
    ten: 'Kỳ 6',
    hiem: [
      { loai: 'gear', id: 'bich_lien_truong', g: 7 },
      { loai: 'gear', id: 'chieu_yeu_kinh', g: 7 },
    ],
  },
];
