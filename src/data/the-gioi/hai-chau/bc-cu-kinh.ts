// Bí cảnh Cự Kình Cốt Động (T28): lòng hang nằm trong bộ xương cá voi, sườn dựng hai hàng chắn đạn.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_CU_KINH: Zone = {
  id: 'bc_cu_kinh',
  name: 'Cự Kình Cốt Động',
  region: 'dao',
  instance: true,
  amb: 0x8fa6b8,
  vien: [],
  deco: [],
  lang: true,
  w: 1360,
  h: 620,
  spawn: { x: 1190, y: 330 },
  gates: [{ id: 'ra', x: 1235, y: 330, to: 'hc_dao', at: 'bc_cu_kinh' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 690, y: 330, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/quartz', x: 616, y: 208, r: 8, light: true }, { f: 'p/san_ho_tim', x: 330, y: 214, r: 6 }, { f: 'p/quartz', x: 940, y: 214, r: 8, fx: true }, { f: 'p/suon', x: 380, y: 238, r: 13 },
    { f: 'p/suon', x: 540, y: 238, r: 13 }, { f: 'p/suon', x: 700, y: 238, r: 13 }, { f: 'p/suon', x: 860, y: 238, r: 13 }, { f: 'p/suon', x: 1020, y: 238, r: 13 },
    { f: 'p/quartz', x: 1100, y: 238, r: 8, fx: true, light: true }, { f: 'p/san_ho', x: 1160, y: 250, r: 6, fx: true }, { f: 'p/lamp', x: 1190, y: 286, r: 7, fx: true, light: true }, { f: 'p/bones', x: 640, y: 290, r: 0 },
    { f: 'p/dau_kinh', x: 214, y: 300, r: 26 }, { f: 'p/skull', x: 450, y: 380, r: 0 }, { f: 'p/bones', x: 1080, y: 380, r: 0, fx: true }, { f: 'p/lamp', x: 1190, y: 388, r: 7, fx: true, light: true },
    { f: 'p/bones', x: 830, y: 390, r: 0, fx: true }, { f: 'p/suon', x: 356, y: 436, r: 13, fx: true }, { f: 'p/suon', x: 564, y: 436, r: 13 }, { f: 'p/suon', x: 676, y: 436, r: 13, fx: true },
    { f: 'p/suon', x: 884, y: 436, r: 13 }, { f: 'p/suon', x: 996, y: 436, r: 13, fx: true }, { f: 'p/quartz', x: 1110, y: 440, r: 8, fx: true }, { f: 'p/quartz', x: 300, y: 452, r: 8, light: true },
    { f: 'p/san_ho_vang', x: 1000, y: 466, r: 6, fx: true }, { f: 'p/quartz', x: 470, y: 470, r: 8 }, { f: 'p/quartz', x: 780, y: 474, r: 8, fx: true, light: true }, { f: 'p/san_ho', x: 560, y: 476, r: 6 },
],
};
