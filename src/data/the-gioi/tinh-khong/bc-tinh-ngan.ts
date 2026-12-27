// Bí cảnh Tinh Vụ Trầm Khoang (T100): boong tàu gỗ nẹp đồng trôi giữa sương sao lam, bốn cọc xích bám ở bốn góc khoang.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_TINH_NGAN: Zone = {
  id: 'bc_tinh_ngan',
  name: 'Tinh Vụ Trầm Khoang',
  region: 'sao',
  instance: true,
  amb: 0xaac4de,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 640,
  spawn: { x: 480, y: 550 },
  gates: [{ id: 'ra', x: 480, y: 578, to: 'ct_ham', at: 'bc_tinh_ngan' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 405, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/column', x: 390, y: 140, r: 9 }, { f: 'p/column', x: 570, y: 140, r: 9, fx: true }, { f: 'p/den_gio', x: 222, y: 148, r: 8 }, { f: 'p/den_gio', x: 738, y: 148, r: 8, fx: true },
    { f: 'p/xac_thuyen', x: 162, y: 166, r: 20 }, { f: 'p/xac_thuyen', x: 798, y: 166, r: 20, fx: true }, { f: 'p/copper', x: 300, y: 240, r: 6 }, { f: 'p/copper', x: 660, y: 240, r: 6, fx: true },
    { f: 'p/vbarrel', x: 162, y: 260, r: 5 }, { f: 'p/vbarrel', x: 798, y: 260, r: 5, fx: true }, { f: 'p/vbasket', x: 190, y: 272, r: 4 }, { f: 'p/vbasket', x: 770, y: 272, r: 4, fx: true },
    { f: 'p/bones', x: 380, y: 350, r: 0 }, { f: 'p/skull', x: 580, y: 350, r: 0, fx: true }, { f: 'p/den_gio', x: 154, y: 355, r: 8 }, { f: 'p/den_gio', x: 806, y: 355, r: 8, fx: true },
    { f: 'p/luoi', x: 156, y: 412, r: 9 }, { f: 'p/luoi', x: 804, y: 412, r: 9, fx: true }, { f: 'p/copper', x: 300, y: 420, r: 6 }, { f: 'p/copper', x: 660, y: 420, r: 6, fx: true },
    { f: 'p/vbarrel', x: 168, y: 468, r: 5 }, { f: 'p/vbarrel', x: 792, y: 468, r: 5, fx: true }, { f: 'p/vchest', x: 190, y: 492, r: 6 }, { f: 'p/vchest', x: 770, y: 492, r: 6, fx: true },
    { f: 'p/vlantern', x: 434, y: 566, r: 4, light: true }, { f: 'p/vlantern', x: 526, y: 566, r: 4, fx: true, light: true },
],
};
