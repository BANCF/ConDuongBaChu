// Bí cảnh Đoạn Môn Kiếp Cảnh (T100): sân đá đen lơ lửng dưới cổng trời vỡ đôi giữa bão sét tím, ba trụ thu lôi xóa dư ảnh.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_KIEP_DAI: Zone = {
  id: 'bc_kiep_dai',
  name: 'Đoạn Môn Kiếp Cảnh',
  region: 'sao',
  instance: true,
  amb: 0xb2a2e6,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 640,
  spawn: { x: 480, y: 550 },
  gates: [{ id: 'ra', x: 480, y: 578, to: 'ct_mon', at: 'bc_kiep_dai' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 395, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/cong_ngoc', x: 480, y: 126, r: 0 }, { f: 'p/cot_trang_gay', x: 365, y: 134, r: 9 }, { f: 'p/cot_trang_gay', x: 595, y: 134, r: 9, fx: true }, { f: 'p/spike_den', x: 280, y: 138, r: 8 },
    { f: 'p/spike_den', x: 680, y: 138, r: 8, fx: true }, { f: 'p/khe_troi', x: 480, y: 144, r: 0 }, { f: 'p/ruins', x: 168, y: 152, r: 12 }, { f: 'p/stele', x: 412, y: 152, r: 8 },
    { f: 'p/stele', x: 548, y: 152, r: 8, fx: true }, { f: 'p/ruins', x: 792, y: 152, r: 12, fx: true }, { f: 'p/cot_trang_gay', x: 152, y: 200, r: 9 }, { f: 'p/cot_trang_gay', x: 808, y: 200, r: 9, fx: true },
    { f: 'p/tru_loi', x: 240, y: 210, r: 6 }, { f: 'p/tru_loi', x: 720, y: 210, r: 6, fx: true }, { f: 'p/spike_den', x: 144, y: 330, r: 8 }, { f: 'p/spike_den', x: 816, y: 330, r: 8, fx: true },
    { f: 'p/skull', x: 345, y: 360, r: 0 }, { f: 'p/bones', x: 615, y: 360, r: 0, fx: true }, { f: 'p/cot_ngoc_gay', x: 152, y: 465, r: 10 }, { f: 'p/cot_ngoc_gay', x: 808, y: 465, r: 10, fx: true },
    { f: 'p/tru_loi', x: 480, y: 480, r: 6 }, { f: 'p/manh_ngoc_nho', x: 188, y: 535, r: 5 }, { f: 'p/manh_ngoc_nho', x: 772, y: 535, r: 5, fx: true }, { f: 'p/spike_den', x: 285, y: 545, r: 8 },
    { f: 'p/spike_den', x: 675, y: 545, r: 8, fx: true }, { f: 'p/lamp', x: 434, y: 566, r: 7, light: true }, { f: 'p/lamp', x: 526, y: 566, r: 7, fx: true, light: true },
],
};
