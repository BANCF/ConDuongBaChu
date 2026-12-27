// Bí cảnh Cự Tủy Hàn Cung (T100): hang tủy xương trắng ngà ánh xanh lạnh, ba bệ đèn tủy sáng luân phiên giữ ấm.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_TUY_CUNG: Zone = {
  id: 'bc_tuy_cung',
  name: 'Cự Tủy Hàn Cung',
  region: 'sao',
  instance: true,
  amb: 0xb6d2d4,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 640,
  spawn: { x: 480, y: 550 },
  gates: [{ id: 'ra', x: 480, y: 578, to: 'ct_cot', at: 'bc_tuy_cung' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 405, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/so_rong', x: 355, y: 148, r: 18 }, { f: 'p/suon_cat', x: 242, y: 152, r: 11 }, { f: 'p/dau_kinh', x: 605, y: 152, r: 0, fx: true }, { f: 'p/suon_cat', x: 718, y: 152, r: 11, fx: true },
    { f: 'p/cot_bang', x: 196, y: 178, r: 9 }, { f: 'p/cot_bang', x: 764, y: 178, r: 9, fx: true }, { f: 'p/den_gio', x: 480, y: 190, r: 6 }, { f: 'p/suon', x: 156, y: 220, r: 12 },
    { f: 'p/suon', x: 804, y: 220, r: 12, fx: true }, { f: 'p/icicle', x: 146, y: 286, r: 8 }, { f: 'p/icicle', x: 814, y: 286, r: 8, fx: true }, { f: 'p/bones', x: 340, y: 310, r: 0 },
    { f: 'p/skull', x: 620, y: 310, r: 0, fx: true }, { f: 'p/suon', x: 148, y: 355, r: 12 }, { f: 'p/suon', x: 812, y: 355, r: 12, fx: true }, { f: 'p/den_gio', x: 270, y: 420, r: 6 },
    { f: 'p/den_gio', x: 690, y: 420, r: 6, fx: true }, { f: 'p/icicle', x: 146, y: 428, r: 8 }, { f: 'p/icicle', x: 814, y: 428, r: 8, fx: true }, { f: 'p/skull', x: 412, y: 470, r: 0 },
    { f: 'p/bones', x: 548, y: 470, r: 0, fx: true }, { f: 'p/suon', x: 168, y: 496, r: 12 }, { f: 'p/suon', x: 792, y: 496, r: 12, fx: true }, { f: 'p/cot_bang', x: 196, y: 530, r: 9 },
    { f: 'p/cot_bang', x: 764, y: 530, r: 9, fx: true }, { f: 'p/icicle', x: 348, y: 540, r: 8 }, { f: 'p/icicle', x: 612, y: 540, r: 8, fx: true }, { f: 'p/lamp', x: 434, y: 566, r: 7, light: true },
    { f: 'p/lamp', x: 526, y: 566, r: 7, fx: true, light: true },
],
};
