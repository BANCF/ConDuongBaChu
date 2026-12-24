// Bí cảnh Sa Táng Địa Cung (T28): lăng mộ dưới cát, bốn hố cát lún, hai phiến đá tắt bẫy, ngai Thi Vương.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_SA_TANG: Zone = {
  id: 'bc_sa_tang',
  name: 'Sa Táng Địa Cung',
  region: 'viem',
  instance: true,
  amb: 0xb49a78,
  vien: [],
  deco: [],
  lang: true,
  w: 1060,
  h: 760,
  spawn: { x: 530, y: 652 },
  gates: [{ id: 'ra', x: 530, y: 680, to: 'hs_thanh', at: 'bc_sa_tang' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 530, y: 300, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/statue_cat', x: 482, y: 158, r: 10 }, { f: 'p/statue_cat', x: 578, y: 158, r: 10, fx: true }, { f: 'p/quan_tai', x: 444, y: 182, r: 14 }, { f: 'p/quan_tai_mo', x: 620, y: 186, r: 14, fx: true },
    { f: 'p/quan_tai', x: 330, y: 232, r: 14 }, { f: 'p/lamp', x: 408, y: 232, r: 7, light: true }, { f: 'p/lamp', x: 652, y: 232, r: 7, fx: true, light: true }, { f: 'p/quan_tai_mo', x: 730, y: 236, r: 14, fx: true },
    { f: 'p/column_cat', x: 300, y: 262, r: 9 }, { f: 'p/column_cat', x: 452, y: 262, r: 9 }, { f: 'p/column_cat', x: 608, y: 262, r: 9, fx: true }, { f: 'p/column_cat', x: 760, y: 262, r: 9, fx: true },
    { f: 'p/vwine', x: 212, y: 296, r: 4 }, { f: 'p/vwine', x: 850, y: 296, r: 4, fx: true }, { f: 'p/lamp', x: 122, y: 308, r: 7 }, { f: 'p/lamp', x: 938, y: 308, r: 7, fx: true },
    { f: 'p/skull', x: 420, y: 380, r: 0 }, { f: 'p/bones', x: 640, y: 392, r: 0, fx: true }, { f: 'p/tripod', x: 278, y: 400, r: 11 }, { f: 'p/tripod', x: 782, y: 400, r: 11, fx: true },
    { f: 'p/vchest', x: 122, y: 404, r: 6 }, { f: 'p/bones', x: 180, y: 404, r: 0 }, { f: 'p/vchest', x: 936, y: 404, r: 6, fx: true }, { f: 'p/column_cat', x: 300, y: 462, r: 9 },
    { f: 'p/column_cat', x: 760, y: 462, r: 9, fx: true }, { f: 'p/lamp', x: 268, y: 488, r: 7 }, { f: 'p/lamp', x: 792, y: 488, r: 7, fx: true }, { f: 'p/lamp', x: 470, y: 540, r: 7 },
    { f: 'p/lamp', x: 590, y: 540, r: 7, fx: true }, { f: 'p/skull', x: 580, y: 640, r: 0, fx: true }, { f: 'p/vwine', x: 586, y: 648, r: 4, fx: true }, { f: 'p/vwine', x: 474, y: 652, r: 4 },
],
};
