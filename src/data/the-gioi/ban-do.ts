// Vị trí từng khu trên tranh bản đồ thế giới public/assets/hinh/the-gioi.png (T24, docs/40), tính theo điểm ảnh của tranh.
// cong-cu/hinh/ve_the_gioi.py đọc file này để vẽ đường mòn, nên đổi số ở đây thì chạy lại script. Chỉ dữ liệu.
import type { RegionId, ZoneId } from '../../types';

export const WORLD_ART = { w: 720, h: 440 } as const;

export const WORLD_SPOTS: Record<ZoneId, [number, number]> = {
  bt_thon: [92, 150],
  bt_nguyen: [168, 104],
  bt_dong: [240, 146],
  bt_nhai: [288, 86],
  bt_lam: [156, 186],
  un_trai: [436, 118],
  un_truc: [508, 158],
  un_moc: [582, 112],
  un_dam: [646, 156],
  un_chieu: [566, 60],
  hs_tran: [88, 296],
  hs_coc: [164, 336],
  hs_thanh: [238, 296],
  hs_dai: [298, 344],
  hs_thach: [148, 388],
  hc_thon: [444, 300],
  hc_van: [518, 342],
  hc_loan: [590, 296],
  hc_tieu: [656, 344],
  hc_dao: [582, 388],
};

/** Chỗ đặt tên đại lục */
export const LAND_SPOTS: Record<RegionId, [number, number]> = {
  tuyet: [176, 34],
  truc: [440, 40],
  viem: [70, 250],
  dao: [470, 402],
};
