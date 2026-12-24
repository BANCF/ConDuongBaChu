// Bí cảnh Vạn Đằng Mê Lộ (T28): mê lộ dây leo, ba linh quả ở ba ngả, sân Đằng Yêu ở giữa.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_VAN_DANG: Zone = {
  id: 'bc_van_dang',
  name: 'Vạn Đằng Mê Lộ',
  region: 'truc',
  instance: true,
  amb: 0xa6bca0,
  vien: [],
  deco: [],
  lang: true,
  w: 1160,
  h: 880,
  spawn: { x: 580, y: 762 },
  gates: [{ id: 'ra', x: 580, y: 790, to: 'un_truc', at: 'bc_van_dang' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 580, y: 470, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/mushroom', x: 520, y: 134, r: 0 }, { f: 'p/mushroom', x: 640, y: 190, r: 0 }, { f: 'p/mushroom', x: 250, y: 200, r: 0 }, { f: 'p/mushroom', x: 906, y: 206, r: 0 },
    { f: 'p/statue', x: 338, y: 290, r: 10 }, { f: 'p/stele', x: 822, y: 292, r: 9 }, { f: 'p/lingzhi', x: 500, y: 330, r: 0 }, { f: 'p/column_reu', x: 470, y: 350, r: 9 },
    { f: 'p/column_reu', x: 690, y: 350, r: 9 }, { f: 'p/mushroom', x: 1040, y: 372, r: 0 }, { f: 'p/mushroom', x: 128, y: 384, r: 0 }, { f: 'p/mushroom', x: 214, y: 444, r: 0 },
    { f: 'p/mushroom', x: 950, y: 452, r: 0 }, { f: 'p/column_reu', x: 448, y: 470, r: 9 }, { f: 'p/column_reu', x: 712, y: 470, r: 9 }, { f: 'p/lingzhi', x: 664, y: 520, r: 0 },
    { f: 'p/shrine', x: 812, y: 556, r: 13 }, { f: 'p/ruins_reu', x: 350, y: 560, r: 16 }, { f: 'p/day_gai', x: 548, y: 616, r: 17 }, { f: 'p/day_gai', x: 612, y: 616, r: 17 },
    { f: 'p/day_gai', x: 580, y: 622, r: 17 }, { f: 'p/lingzhi', x: 100, y: 676, r: 0 }, { f: 'p/lingzhi', x: 1058, y: 676, r: 0 }, { f: 'p/mushroom', x: 420, y: 742, r: 0 },
    { f: 'p/mushroom', x: 534, y: 742, r: 0 }, { f: 'p/mushroom', x: 626, y: 742, r: 0 }, { f: 'p/mushroom', x: 742, y: 742, r: 0 }, { f: 'p/lamp', x: 544, y: 776, r: 7, light: true },
    { f: 'p/lamp', x: 616, y: 776, r: 7, light: true },
],
};
