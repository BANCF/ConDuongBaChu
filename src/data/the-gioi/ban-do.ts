// Vị trí từng khu trên tranh bản đồ thế giới (T24, T35, docs/40, docs/42), tính theo điểm ảnh của tranh lớn 900 x 550.
// Hướng theo truyện (chương 11, 395; docs/45): Băng Thiên ở bắc, U Nguyên ở tây, Hoàng Sa ở đông, Hải Châu ở nam, Hiểm Địa Tứ Lục ở giữa.
// cong-cu/hinh/ve_the_gioi.py đọc file này để vẽ đường mòn và cắt tranh từng đại lục, nên đổi số ở đây thì chạy lại script. Chỉ dữ liệu.
import type { HomeRegion, RegionId, ZoneId } from '../../types';

export const WORLD_ART = { w: 900, h: 550 } as const;

export const WORLD_SPOTS: Record<ZoneId, [number, number]> = {
  bt_thon: [362, 150],
  bt_nguyen: [438, 108],
  bt_dong: [510, 146],
  bt_nhai: [558, 90],
  bt_lam: [426, 186],
  bt_thanh: [356, 84],
  bt_linh: [418, 52],
  bt_ho: [490, 44],
  bt_dinh: [554, 40],
  bt_phe: [600, 62],
  bt_vuc: [496, 92],
  un_trai: [76, 283],
  un_truc: [148, 309],
  un_moc: [222, 277],
  un_dam: [286, 315],
  un_chieu: [206, 225],
  un_thanh: [70, 343],
  un_co: [148, 361],
  un_tu: [224, 345],
  un_hoa: [288, 361],
  un_do: [332, 329],
  un_mo: [330, 277],
  hs_tran: [628, 241],
  hs_coc: [704, 275],
  hs_thanh: [778, 235],
  hs_dai: [838, 289],
  hs_thach: [766, 311],
  hs_kim: [594, 297],
  hs_cot: [636, 345],
  hs_hiep: [708, 341],
  hs_lau: [772, 357],
  hs_kinh: [870, 357],
  hs_nguc: [824, 335],
  hc_thon: [354, 416],
  hc_van: [428, 452],
  hc_loan: [500, 416],
  hc_tieu: [566, 458],
  hc_dao: [492, 498],
  hc_thanh: [404, 362],
  hc_san: [472, 366],
  hc_loi: [552, 362],
  hc_long: [600, 398],
  hc_mu: [608, 502],
  hc_uyen: [550, 410],
  tl_tram: [456, 274],
  tl_lam: [412, 246],
  tl_cot: [500, 246],
  tl_dam: [500, 304],
  tl_dai: [412, 304],
  // Thượng Không Phù Châu ở trên mây nên có tranh riêng, nằm ngoài tranh lớn (cong-cu/hinh/ve_the_gioi_troi.py)
  pc_do: [72, 730],
  pc_ruong: [146, 684],
  pc_dien: [230, 724],
  pc_loi: [300, 672],
  pc_nhai: [262, 626],
  // Tinh Không Cổ Chiến Trường ở ngoài tầng mây nên cũng dùng khung tranh riêng (T97)
  ct_tram: [484, 730],
  ct_giap: [558, 692],
  ct_ham: [634, 726],
  ct_cot: [702, 680],
  ct_mon: [734, 622],
};

/** Chỗ đặt tên đại lục trên tranh lớn */
export const LAND_SPOTS: Record<HomeRegion, [number, number]> = {
  tuyet: [450, 124],
  truc: [184, 284],
  viem: [718, 276],
  dao: [452, 446],
};

/** Thượng Không Phù Châu: chòm mây góc trên bên phải tranh lớn (T49) */
export const PHU_CHAU: [number, number] = [764, 146];

/** Tinh Không Cổ Chiến Trường: rìa tinh không ở góc trên bên trái, đối diện Thượng Không Phù Châu (T97) */
export const TINH_KHONG: [number, number] = [150, 92];

/** Vùng hoang ở chính giữa, giáp cả bốn đại lục (T35 bước 3) */
export const HIEM_DIA: [number, number] = [456, 274];

/** Tranh riêng của một đại lục là một khung 360 x 220 của tranh lớn, phóng gấp đôi */
export const LAND_ZOOM = 2;
export const LAND_ART = { w: 720, h: 440 } as const;
// prettier-ignore
export const LAND_CORNER: Record<RegionId, [number, number]> = {
  tuyet: [270, 0], // khung bắc
  truc: [0, 165], // khung tây
  viem: [540, 165], // khung đông
  dao: [270, 330], // khung nam
  giua: [276, 164], // khung giữa
  troi: [0, 580], // tranh riêng trên mây
  sao: [420, 580], // tranh riêng ngoài tinh không
};
