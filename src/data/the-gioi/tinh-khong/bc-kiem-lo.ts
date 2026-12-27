// Bí cảnh Đoạn Kiếm Tàn Lô (T100): sàn lò rèn kiếm đỏ rực giữa sông dung nham, bốn góc lò nóng và tâm cực từ ở giữa.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const BC_KIEM_LO: Zone = {
  id: 'bc_kiem_lo',
  name: 'Đoạn Kiếm Tàn Lô',
  region: 'sao',
  instance: true,
  amb: 0xc89c8c,
  vien: [],
  deco: [],
  lang: true,
  w: 960,
  h: 640,
  spawn: { x: 480, y: 550 },
  gates: [{ id: 'ra', x: 480, y: 578, to: 'ct_giap', at: 'bc_kiem_lo' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  duong: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 415, r: 30 }],
  // prettier-ignore
  props: [
    { f: 'p/lava', x: 385, y: 140, r: 8 }, { f: 'p/lava', x: 575, y: 140, r: 8, fx: true }, { f: 'p/stele', x: 275, y: 142, r: 9 }, { f: 'p/stele', x: 685, y: 142, r: 9, fx: true },
    { f: 'p/tripod', x: 340, y: 145, r: 11 }, { f: 'p/tripod', x: 620, y: 145, r: 11, fx: true }, { f: 'p/cot_rong_gay', x: 164, y: 162, r: 13 }, { f: 'p/cot_rong_gay', x: 796, y: 162, r: 13, fx: true },
    { f: 'p/vrack', x: 312, y: 168, r: 8 }, { f: 'p/vrack', x: 648, y: 168, r: 8, fx: true }, { f: 'p/lava', x: 145, y: 220, r: 8 }, { f: 'p/lava', x: 815, y: 220, r: 8, fx: true },
    { f: 'p/skull', x: 392, y: 252, r: 0 }, { f: 'p/spike_den', x: 142, y: 288, r: 8 }, { f: 'p/spike_den', x: 818, y: 288, r: 8, fx: true }, { f: 'p/stele', x: 148, y: 350, r: 9 },
    { f: 'p/stele', x: 812, y: 350, r: 9, fx: true }, { f: 'p/spike_den', x: 142, y: 412, r: 8 }, { f: 'p/spike_den', x: 818, y: 412, r: 8, fx: true }, { f: 'p/bones', x: 568, y: 438, r: 0, fx: true },
    { f: 'p/lava', x: 145, y: 480, r: 8 }, { f: 'p/lava', x: 815, y: 480, r: 8, fx: true }, { f: 'p/cot_rong_gay', x: 164, y: 526, r: 13 }, { f: 'p/cot_rong_gay', x: 796, y: 526, r: 13, fx: true },
    { f: 'p/boulder_den', x: 260, y: 548, r: 11 }, { f: 'p/boulder_den', x: 700, y: 548, r: 11, fx: true }, { f: 'p/lamp', x: 434, y: 566, r: 7, light: true }, { f: 'p/lamp', x: 526, y: 566, r: 7, fx: true, light: true },
],
};
