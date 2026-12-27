// Linh khí của từng nơi (T55, docs/62 mục 4): đứng chỗ linh khí đậm thì thiền nhanh và hồi linh lực nhanh, chỗ cạn thì ngược lại. Chỉ dữ liệu.
import type { ElementId, RegionId, ZoneId } from '../types';

/** Nhân vào nhịp hồi linh lực và nhịp thiền. Khu không ghi thì theo loại khu ở KHI_LOAI */
export const KHI_KHU: Record<ZoneId, number> = {
  // Băng Thiên
  bt_dong: 1.25,
  bt_nhai: 1.1,
  bt_lam: 0.9,
  bt_linh: 1.1,
  bt_ho: 1.3,
  bt_dinh: 1.35,
  bt_phe: 0.8,
  bt_vuc: 0.7,
  // U Nguyên
  un_truc: 1.1,
  un_moc: 1.25,
  un_dam: 1.3,
  un_chieu: 0.8,
  un_tu: 1.15,
  un_hoa: 0.9,
  un_do: 0.85,
  un_mo: 0.7,
  // Hoang Sa
  hs_coc: 0.95,
  hs_thanh: 0.9,
  hs_dai: 1.1,
  hs_thach: 0.8,
  hs_cot: 0.75,
  hs_hiep: 0.9,
  hs_lau: 0.8,
  hs_kinh: 1.3,
  hs_nguc: 0.75,
  // Hải Châu
  hc_van: 1.1,
  hc_loan: 0.95,
  hc_tieu: 1.1,
  hc_dao: 0.9,
  hc_san: 1.1,
  hc_long: 1.4,
  hc_mu: 0.9,
  hc_uyen: 0.75,
  // Hiểm Địa Tứ Lục
  tl_tram: 0.8,
  tl_lam: 0.5,
  tl_cot: 0.5,
  tl_dam: 0.55,
  tl_dai: 0.6,
  // Thượng Không Phù Châu
  pc_do: 1.3,
  pc_ruong: 1.45,
  pc_dien: 1.3,
  pc_loi: 1.25,
  pc_nhai: 1.15,
  // Tinh Không Cổ Chiến Trường
  ct_tram: 1.2,
  ct_giap: 1.25,
  ct_ham: 1.3,
  ct_cot: 1.35,
  ct_mon: 1.45,
};

/** Loại khu khi không ghi riêng: thành lớn có trận tụ linh, bí cảnh và Vấn Tâm Tháp kín nên linh khí đọng lại */
export const KHI_LOAI = { thanh: 1.2, biCanh: 1.2, thuong: 1 } as const;

/** Hành đậm nhất của mỗi vùng: có linh căn hợp thì hấp thu thêm KHI_HOP_CAN */
export const KHI_HANH: Record<RegionId, ElementId[]> = {
  tuyet: ['bang', 'thuy'],
  truc: ['moc', 'thuy'],
  viem: ['hoa', 'tho'],
  dao: ['thuy', 'phong'],
  giua: ['kim', 'tho'],
  troi: ['phong', 'loi'],
  sao: ['kim', 'loi'],
};
export const KHI_HOP_CAN = 1.15;
/** Đang giao chiến thì khó tĩnh tâm: chỗ đậm hay cạn chỉ còn tính bấy nhiêu phần chênh lệch */
export const KHI_DANH = 0.5;

/** Tên mức linh khí: từ bấy nhiêu trở lên thì gọi vậy */
export const KHI_TEN: [number, string][] = [
  [1.35, 'cực đậm'],
  [1.15, 'đậm'],
  [0.95, 'vừa'],
  [0.7, 'loãng'],
  [0, 'cạn'],
];
