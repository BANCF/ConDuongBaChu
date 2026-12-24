// Khu 4 Hoàng Sa: Chu Tước Đài, đài đá nung nổi giữa biển lửa, một cầu đá dẫn vào.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const HS_DAI: Zone = {
  id: 'hs_dai',
  name: 'Chu Tước Đài',
  region: 'viem',
  vien: ['spike_cat', 'cot_da', 'boulder_cat'],
  deco: ['gravel', 'bones', 'gravel'],
  w: 1100,
  h: 900,
  bridges: [{ x0: 512, x1: 588, y: 706, r: 66 }],
  spawn: { x: 550, y: 778 },
  gates: [{ id: 'nam', x: 550, y: 825, to: 'hs_thanh', at: 'dong' }],
  npcs: [],
  folk: [
    { art: 's/14', kind: 'thu', path: [[430, 850]], wait: [2, 5], shy: 110 },
    { art: 's/16', kind: 'thu', path: [[740, 846]], wait: [2, 5], shy: 90 },
    {
      art: 'n/13',
      kind: 'dan',
      path: [
        [520, 836],
        [590, 836],
      ],
      wait: [2, 4],
    },
  ],
  places: [],
  packs: [
    { id: 'hs_dai_tuoc', k: 'boss', loai: 'chu_tuoc', n: 1, x: 550, y: 295, r: 50, realm: 1, stage: 4, every: 300, nep: 'canh' },
  ],
  duong: [
    [37, 550, 600, 550, 660],
    [35, 550, 760, 550, 1000],
    [214, 518, 415, 582, 415],
  ],
  pickups: [],
  spots: [{ id: 'vong_tram', x: 550, y: 415, r: 235 }],
  // prettier-ignore
  props: [
    { f: 'p/tripod', x: 470, y: 184, r: 11 }, { f: 'p/tripod', x: 630, y: 184, r: 11, fx: true }, { f: 'p/lava', x: 430, y: 196, r: 8, light: true }, { f: 'p/lava', x: 670, y: 196, r: 8, light: true },
    { f: 'p/bones', x: 580, y: 212, r: 0, fx: true }, { f: 'p/skull', x: 520, y: 214, r: 0 }, { f: 'p/ruins_cat', x: 352, y: 228, r: 16 }, { f: 'p/ruins_cat', x: 748, y: 228, r: 16, fx: true },
    { f: 'p/cot_da_to', x: 324, y: 300, r: 14 }, { f: 'p/cot_da_to', x: 776, y: 300, r: 14, fx: true }, { f: 'p/column_cat', x: 300, y: 356, r: 9 }, { f: 'p/column_cat', x: 802, y: 356, r: 9, fx: true },
    { f: 'p/lava', x: 304, y: 420, r: 8, light: true }, { f: 'p/lava', x: 796, y: 420, r: 8, light: true }, { f: 'p/column_cat', x: 306, y: 486, r: 9 }, { f: 'p/column_cat', x: 796, y: 486, r: 9, fx: true },
    { f: 'p/cot_da_to', x: 324, y: 540, r: 14 }, { f: 'p/cot_da_to', x: 776, y: 540, r: 14, fx: true }, { f: 'p/lava', x: 424, y: 634, r: 8, light: true }, { f: 'p/lava', x: 676, y: 634, r: 8, light: true },
    { f: 'p/statue_cat', x: 494, y: 658, r: 10 }, { f: 'p/statue_cat', x: 606, y: 658, r: 10, fx: true }, { f: 'p/lamp', x: 490, y: 768, r: 7 }, { f: 'p/lamp', x: 610, y: 768, r: 7, fx: true },
    { f: 'p/vtent', x: 700, y: 790, r: 16, fx: true }, { f: 'p/boulder_cat', x: 420, y: 792, r: 11 }, { f: 'p/cot_da', x: 330, y: 800, r: 14 }, { f: 'p/vbanner', x: 488, y: 800, r: 4 },
    { f: 'p/vbanner', x: 612, y: 800, r: 4, fx: true }, { f: 'p/cot_da', x: 770, y: 800, r: 14, fx: true }, { f: 'p/vcamp', x: 664, y: 806, r: 6, fx: true }, { f: 'p/thorn', x: 366, y: 826, r: 4 },
    { f: 'p/vsign', x: 470, y: 830, r: 5 }, { f: 'p/spike_cat', x: 400, y: 836, r: 8 }, { f: 'p/spike_cat', x: 700, y: 838, r: 8, fx: true }, { f: 'p/cot_da_nho', x: 322, y: 846, r: 12 },
    { f: 'p/cot_da_nho', x: 776, y: 846, r: 12, fx: true }, { f: 'p/cot_da_to', x: 262, y: 852, r: 20 }, { f: 'p/cot_da_to', x: 846, y: 852, r: 20, fx: true },
],
};
