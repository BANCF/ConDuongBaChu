// Bí cảnh Huyết Nguyệt Lâm (T28): khoảng rừng chết quanh vũng nước soi trăng đỏ, trụ qua ba phút.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_HUYET_NGUYET: Zone = {
  id: 'bc_huyet_nguyet',
  name: 'Huyết Nguyệt Lâm',
  region: 'truc',
  instance: true,
  amb: 0xb8a0b4,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 720,
  spawn: { x: 480, y: 612 },
  gates: [{ id: 'ra', x: 480, y: 640, to: 'un_chieu', at: 'bc_huyet_nguyet' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 452, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/snag', x: 430, y: 112, r: 8 }, { f: 'p/snag_dam', x: 560, y: 118, r: 8, fx: true }, { f: 'p/snag_dam', x: 320, y: 140, r: 8 }, { f: 'p/snag', x: 660, y: 150, r: 8, fx: true },
    { f: 'p/stele', x: 480, y: 178, r: 9 }, { f: 'p/snag', x: 220, y: 200, r: 8 }, { f: 'p/grave', x: 356, y: 206, r: 8 }, { f: 'p/snag_dam', x: 760, y: 210, r: 8, fx: true },
    { f: 'p/grave', x: 300, y: 230, r: 8 }, { f: 'p/grave', x: 640, y: 236, r: 8, fx: true }, { f: 'p/grave', x: 690, y: 260, r: 8, fx: true }, { f: 'p/snag_dam', x: 130, y: 300, r: 8 },
    { f: 'p/snag', x: 822, y: 320, r: 8, fx: true }, { f: 'p/stump', x: 210, y: 330, r: 6 }, { f: 'p/skull', x: 250, y: 330, r: 0 }, { f: 'p/bones', x: 700, y: 330, r: 0, fx: true },
    { f: 'p/thorn', x: 160, y: 356, r: 4 }, { f: 'p/stump', x: 742, y: 380, r: 6, fx: true }, { f: 'p/snag_dam', x: 170, y: 420, r: 8 }, { f: 'p/thorn', x: 296, y: 420, r: 4 },
    { f: 'p/snag_dam', x: 800, y: 440, r: 8, fx: true }, { f: 'p/thorn', x: 666, y: 470, r: 4, fx: true }, { f: 'p/bones', x: 370, y: 480, r: 0 }, { f: 'p/skull', x: 590, y: 500, r: 0, fx: true },
    { f: 'p/snag_dam', x: 250, y: 520, r: 8 }, { f: 'p/snag', x: 720, y: 540, r: 8, fx: true }, { f: 'p/snag', x: 340, y: 580, r: 8 }, { f: 'p/snag_dam', x: 610, y: 584, r: 8, fx: true },
    { f: 'p/lamp', x: 432, y: 632, r: 7, light: true }, { f: 'p/lamp', x: 528, y: 632, r: 7, fx: true, light: true },
],
};
