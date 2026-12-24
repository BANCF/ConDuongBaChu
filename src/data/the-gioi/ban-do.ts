// Vị trí từng khu trên tranh bản đồ thế giới (T24, T35, docs/40, docs/42), tính theo điểm ảnh của tranh lớn 720 x 440.
// cong-cu/hinh/ve_the_gioi.py đọc file này để vẽ đường mòn và cắt tranh từng đại lục, nên đổi số ở đây thì chạy lại script. Chỉ dữ liệu.
import type { RegionId, ZoneId } from '../../types';

export const WORLD_ART = { w: 720, h: 440 } as const;

export const WORLD_SPOTS: Record<ZoneId, [number, number]> = {
  bt_thon: [92, 150],
  bt_nguyen: [168, 108],
  bt_dong: [240, 146],
  bt_nhai: [288, 90],
  bt_lam: [156, 186],
  bt_thanh: [86, 84],
  bt_linh: [148, 52],
  bt_ho: [220, 44],
  bt_dinh: [284, 40],
  bt_phe: [330, 62],
  bt_vuc: [226, 92],
  un_trai: [436, 118],
  un_truc: [508, 144],
  un_moc: [582, 112],
  un_dam: [646, 150],
  un_chieu: [566, 60],
  un_thanh: [430, 178],
  un_co: [508, 196],
  un_tu: [584, 180],
  un_hoa: [648, 196],
  un_do: [692, 164],
  un_mo: [690, 112],
  hs_tran: [88, 296],
  hs_coc: [164, 330],
  hs_thanh: [238, 290],
  hs_dai: [298, 344],
  hs_thach: [226, 366],
  hs_kim: [54, 352],
  hs_cot: [96, 400],
  hs_hiep: [168, 396],
  hs_lau: [232, 412],
  hs_kinh: [330, 412],
  hs_nguc: [284, 390],
  hc_thon: [444, 306],
  hc_van: [518, 342],
  hc_loan: [590, 306],
  hc_tieu: [656, 348],
  hc_dao: [582, 388],
  hc_thanh: [494, 252],
  hc_san: [562, 256],
  hc_loi: [642, 252],
  hc_long: [690, 288],
  hc_mu: [698, 392],
  hc_uyen: [640, 300],
};

/** Chỗ đặt tên đại lục trên tranh lớn */
export const LAND_SPOTS: Record<RegionId, [number, number]> = {
  tuyet: [184, 116],
  truc: [540, 124],
  viem: [180, 336],
  dao: [560, 330],
};

/** Tranh riêng của một đại lục là một góc của tranh lớn, phóng gấp đôi */
export const LAND_ZOOM = 2;
// prettier-ignore
export const LAND_CORNER: Record<RegionId, [number, number]> = {
  tuyet: [0, 0], // góc tây bắc
  truc: [360, 0], // góc đông bắc
  viem: [0, 220], // góc tây nam
  dao: [360, 220], // góc đông nam
};
