// Bí cảnh Hỏa Linh Hạp (T28): lòng hẻm giữa sông lửa, khe nứt ngang dọc phun lửa theo nhịp.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_HOA_LINH: Zone = {
  id: 'bc_hoa_linh',
  name: 'Hỏa Linh Hạp',
  region: 'viem',
  instance: true,
  amb: 0xb88a7c,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 720,
  spawn: { x: 480, y: 612 },
  gates: [{ id: 'ra', x: 480, y: 640, to: 'hs_thach', at: 'bc_hoa_linh' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 440, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/lava', x: 650, y: 204, r: 8, fx: true }, { f: 'p/lava', x: 300, y: 206, r: 8 }, { f: 'p/skull', x: 420, y: 268, r: 0 }, { f: 'p/cot_da', x: 770, y: 280, r: 14, fx: true },
    { f: 'p/cot_da', x: 180, y: 300, r: 14 }, { f: 'p/lava', x: 196, y: 362, r: 8 }, { f: 'p/skull', x: 300, y: 366, r: 0 }, { f: 'p/lava', x: 786, y: 372, r: 8, fx: true },
    { f: 'p/cot_da_nho', x: 212, y: 420, r: 12 }, { f: 'p/cot_da_nho', x: 758, y: 440, r: 12, fx: true }, { f: 'p/bones', x: 560, y: 456, r: 0, fx: true }, { f: 'p/copper', x: 716, y: 500, r: 8, fx: true },
    { f: 'p/spike', x: 250, y: 512, r: 8 }, { f: 'p/spike', x: 330, y: 560, r: 8 }, { f: 'p/spike', x: 640, y: 560, r: 8, fx: true }, { f: 'p/lava', x: 400, y: 580, r: 8 },
    { f: 'p/lava', x: 566, y: 580, r: 8, fx: true }, { f: 'p/lamp', x: 432, y: 630, r: 7, light: true }, { f: 'p/lamp', x: 528, y: 630, r: 7, fx: true, light: true },
],
};
