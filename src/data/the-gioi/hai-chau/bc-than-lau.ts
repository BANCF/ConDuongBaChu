// Bí cảnh Thận Lâu Hải Cung (T28): sân ngọc của hải cung dưới đáy biển, nước dâng thu hẹp dần.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_THAN_LAU: Zone = {
  id: 'bc_than_lau',
  name: 'Thận Lâu Hải Cung',
  region: 'dao',
  instance: true,
  amb: 0x9cc0d0,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 720,
  spawn: { x: 480, y: 612 },
  gates: [{ id: 'ra', x: 480, y: 640, to: 'hc_van', at: 'bc_than_lau' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 420, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/cot_ngoc', x: 480, y: 118, r: 12 }, { f: 'p/cot_ngoc', x: 340, y: 141, r: 12 }, { f: 'p/cot_ngoc_gay', x: 620, y: 141, r: 12, fx: true }, { f: 'p/san_ho_tim', x: 400, y: 162, r: 6 },
    { f: 'p/san_ho_vang', x: 560, y: 162, r: 6, fx: true }, { f: 'p/cot_ngoc_gay', x: 228, y: 205, r: 12 }, { f: 'p/cot_ngoc', x: 732, y: 205, r: 12, fx: true }, { f: 'p/trai_ngoc', x: 300, y: 262, r: 11 },
    { f: 'p/trai_ngoc', x: 664, y: 262, r: 11, fx: true }, { f: 'p/cot_ngoc', x: 166, y: 298, r: 12 }, { f: 'p/cot_ngoc', x: 794, y: 298, r: 12, fx: true }, { f: 'p/san_ho', x: 238, y: 330, r: 6 },
    { f: 'p/san_ho_tim', x: 724, y: 336, r: 6, fx: true }, { f: 'p/san_ho_vang', x: 246, y: 400, r: 6 }, { f: 'p/cot_ngoc', x: 166, y: 402, r: 12 }, { f: 'p/cot_ngoc', x: 794, y: 402, r: 12, fx: true },
    { f: 'p/san_ho', x: 712, y: 412, r: 6, fx: true }, { f: 'p/trai_ngoc', x: 312, y: 470, r: 11 }, { f: 'p/trai_ngoc', x: 650, y: 470, r: 11, fx: true }, { f: 'p/cot_ngoc', x: 228, y: 495, r: 12 },
    { f: 'p/cot_ngoc', x: 732, y: 495, r: 12, fx: true }, { f: 'p/cot_ngoc', x: 340, y: 559, r: 12 }, { f: 'p/cot_ngoc', x: 620, y: 559, r: 12, fx: true }, { f: 'p/lamp', x: 428, y: 628, r: 6, light: true },
    { f: 'p/lamp', x: 532, y: 628, r: 6, fx: true, light: true },
],
};
