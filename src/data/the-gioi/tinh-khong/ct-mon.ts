// Khu hiểm Tinh Không Cổ Chiến Trường, Độ Kiếp: Đoạn Thiên Môn, một trục đá cổ đi thẳng lên cánh cổng trời vỡ đôi giữa lưới sét tím.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const CT_MON: Zone = {
  id: 'ct_mon',
  name: 'Đoạn Thiên Môn',
  region: 'sao',
  hiem: true,
  amb: 0xb8a8e8,
  vien: ['spike_den', 'boulder_den', 'tru_loi', 'sao_roi_nho'],
  deco: ['gravel', 'bones', 'gravel'],
  w: 1200,
  h: 960,
  bridges: [
    { x0: 571, x1: 629, y: 695, r: 50 },
    { x0: 571, x1: 629, y: 427.5, r: 42.5 },
    { x0: 275, x1: 390, y: 560, r: 27 },
    { x0: 810, x1: 925, y: 560, r: 27 },
  ],
  spawn: { x: 600, y: 835 },
  gates: [
    { id: 'ra', x: 600, y: 895, to: 'ct_cot', at: 'dong' },
    { id: 'bc_kiep_dai', x: 478, y: 862, to: 'bc_kiep_dai', at: 'ra', need: { lenh: 'sao', realm: [8, 3] } },
  ],
  npcs: [],
  folk: [
    { art: 's/6', kind: 'thu', path: [[520, 825]], wait: [2, 5], shy: 90 },
    { art: 's/6', kind: 'thu', path: [[680, 825]], wait: [2, 5], shy: 90 },
  ],
  places: [],
  packs: [
    { id: 'ct_mon_vuong', k: 'den', loai: 'mon_tuong', n: 1, x: 600, y: 265, r: 32, realm: 8, stage: 4, every: 120, nep: 'canh' },
    { id: 'ct_mon_diep_1', k: 'den', loai: 'kiep_diep', n: 5, x: 465, y: 550, r: 40, realm: 8, stage: 2, every: 18, nep: 'dao' },
    { id: 'ct_mon_diep_2', k: 'den', loai: 'kiep_diep', n: 5, x: 735, y: 550, r: 40, realm: 8, stage: 3, every: 18, nep: 'dao' },
    { id: 'ct_mon_diep_3', k: 'den', loai: 'kiep_diep', n: 5, x: 425, y: 255, r: 38, realm: 8, stage: 4, every: 18, nep: 'dao' },
    { id: 'ct_mon_khao_1', k: 'da', loai: 'thien_khao', n: 4, x: 190, y: 560, r: 38, realm: 8, stage: 2, every: 18, nep: 'dao' },
    { id: 'ct_mon_khao_2', k: 'da', loai: 'thien_khao', n: 4, x: 1010, y: 560, r: 38, realm: 8, stage: 3, every: 18, nep: 'ngu' },
    { id: 'ct_mon_khao_3', k: 'da', loai: 'thien_khao', n: 4, x: 775, y: 255, r: 38, realm: 8, stage: 4, every: 18, nep: 'dao' },
    { id: 'ct_mon_khoi_1', k: 'truc', loai: 'mon_khoi', n: 3, x: 600, y: 560, r: 42, realm: 8, stage: 2, every: 22, nep: 'canh' },
    { id: 'ct_mon_khoi_2', k: 'truc', loai: 'mon_khoi', n: 3, x: 465, y: 325, r: 38, realm: 8, stage: 3, every: 22, nep: 'canh' },
    { id: 'ct_mon_khoi_3', k: 'truc', loai: 'mon_khoi', n: 3, x: 735, y: 325, r: 38, realm: 8, stage: 4, every: 22, nep: 'canh' },
  ],
  duong: [
    [23, 600, 940, 600, 830, 600, 560, 600, 245],
    [22, 175, 560, 600, 560, 1025, 560],
    [114, 519, 255, 681, 255],
  ],
  pickups: [],
  spots: [],
  // prettier-ignore
  noi: [
    { f: 'p/dao_den_hai', x: 1082, y: 744, fx: true }, { f: 'p/dao_den_hai', x: -32, y: 783 }, { f: 'p/dao_den_hai', x: 325, y: 921 }, { f: 'p/dao_den_hai', x: 1173, y: 336, fx: true },
],
  // prettier-ignore
  props: [
    { f: 'p/cairn', x: 542, y: 115, r: 7 }, { f: 'p/boulder_den', x: 660, y: 116, r: 11 }, { f: 'p/spike_den', x: 609, y: 119, r: 8, fx: true }, { f: 'p/sao_roi_nho', x: 497, y: 123, r: 6, fx: true },
    { f: 'p/boulder_den', x: 455, y: 136, r: 11 }, { f: 'p/sao_roi_nho', x: 742, y: 147, r: 6, fx: true }, { f: 'p/cong_ngoc', x: 600, y: 152, r: 0 }, { f: 'p/cot_trang_gay', x: 495, y: 165, r: 9 },
    { f: 'p/cot_trang_gay', x: 705, y: 165, r: 9, fx: true }, { f: 'p/sao_roi_nho', x: 395, y: 166, r: 6 }, { f: 'p/quartz', x: 809, y: 167, r: 8, fx: true }, { f: 'p/khe_troi', x: 600, y: 178, r: 0, fx: true },
    { f: 'p/tru_loi', x: 435, y: 185, r: 9 }, { f: 'p/tru_loi', x: 765, y: 185, r: 9, fx: true }, { f: 'p/skull', x: 837, y: 191, r: 0 }, { f: 'p/stele', x: 545, y: 200, r: 9 },
    { f: 'p/stele', x: 655, y: 200, r: 9, fx: true }, { f: 'p/sao_roi', x: 375, y: 225, r: 16 }, { f: 'p/sao_roi', x: 825, y: 225, r: 16, fx: true }, { f: 'p/boulder_den', x: 842, y: 275, r: 11 },
    { f: 'p/boulder_den', x: 385, y: 288, r: 11 }, { f: 'p/boulder_den', x: 822, y: 307, r: 11 }, { f: 'p/sao_roi_nho', x: 786, y: 327, r: 6 }, { f: 'p/skull', x: 550, y: 345, r: 0, fx: true },
    { f: 'p/bones', x: 650, y: 345, r: 0 }, { f: 'p/tru_loi', x: 495, y: 380, r: 9 }, { f: 'p/tru_loi', x: 705, y: 380, r: 9, fx: true }, { f: 'p/sao_roi_nho', x: 539, y: 382, r: 6 },
    { f: 'p/skull', x: 652, y: 385, r: 0 }, { f: 'p/boulder_den', x: 1005, y: 486, r: 11, fx: true }, { f: 'p/tru_loi', x: 522, y: 488, r: 9 }, { f: 'p/tru_loi', x: 678, y: 488, r: 9, fx: true },
    { f: 'p/tru_loi', x: 145, y: 495, r: 9 }, { f: 'p/tru_loi', x: 1055, y: 495, r: 9, fx: true }, { f: 'p/cairn', x: 458, y: 500, r: 7 }, { f: 'p/spike_den', x: 642, y: 510, r: 8 },
    { f: 'p/bones', x: 769, y: 511, r: 0, fx: true }, { f: 'p/boulder_den', x: 242, y: 512, r: 11, fx: true }, { f: 'p/boulder_den', x: 181, y: 514, r: 11, fx: true }, { f: 'p/quartz', x: 545, y: 517, r: 8 },
    { f: 'p/boulder_den', x: 1099, y: 517, r: 11 }, { f: 'p/spike_den', x: 1000, y: 518, r: 8, fx: true }, { f: 'p/cairn', x: 698, y: 524, r: 7, fx: true }, { f: 'p/quartz', x: 1047, y: 527, r: 8 },
    { f: 'p/vchest', x: 105, y: 555, r: 6 }, { f: 'p/vchest', x: 1095, y: 555, r: 6, fx: true }, { f: 'p/spike_den', x: 135, y: 579, r: 8 }, { f: 'p/spike_den', x: 1115, y: 588, r: 8, fx: true },
    { f: 'p/cairn', x: 86, y: 592, r: 7, fx: true }, { f: 'p/bones', x: 484, y: 603, r: 0 }, { f: 'p/bones', x: 556, y: 609, r: 0, fx: true }, { f: 'p/boulder_den', x: 978, y: 609, r: 11 },
    { f: 'p/boulder_den', x: 244, y: 610, r: 11 }, { f: 'p/boulder_den', x: 180, y: 613, r: 11, fx: true }, { f: 'p/shrine', x: 125, y: 615, r: 13 }, { f: 'p/ruins', x: 1075, y: 615, r: 16, fx: true },
    { f: 'p/cairn', x: 1017, y: 617, r: 7, fx: true }, { f: 'p/da_sao', x: 432, y: 625, r: 9 }, { f: 'p/da_sao', x: 768, y: 625, r: 9, fx: true }, { f: 'p/sao_roi_nho', x: 722, y: 626, r: 6, fx: true },
    { f: 'p/tru_loi', x: 522, y: 628, r: 9 }, { f: 'p/tru_loi', x: 678, y: 628, r: 9, fx: true }, { f: 'p/bones', x: 204, y: 644, r: 0, fx: true }, { f: 'p/boulder_den', x: 1024, y: 650, r: 11, fx: true },
    { f: 'p/bones', x: 520, y: 756, r: 0, fx: true }, { f: 'p/skull', x: 658, y: 768, r: 0, fx: true }, { f: 'p/sao_roi_nho', x: 555, y: 780, r: 6, fx: true }, { f: 'p/bones', x: 437, y: 786, r: 0 },
    { f: 'p/tru_loi', x: 488, y: 790, r: 9 }, { f: 'p/tru_loi', x: 712, y: 790, r: 9, fx: true }, { f: 'p/spike_den', x: 754, y: 802, r: 8 }, { f: 'p/vsign', x: 548, y: 818, r: 5 },
    { f: 'p/quartz', x: 717, y: 823, r: 8 }, { f: 'p/boulder_den', x: 789, y: 827, r: 11 }, { f: 'p/tru_loi', x: 432, y: 842, r: 9 }, { f: 'p/tru_loi', x: 524, y: 842, r: 9, fx: true },
    { f: 'p/boulder_den', x: 754, y: 854, r: 11, fx: true }, { f: 'p/lamp', x: 548, y: 868, r: 7, light: true }, { f: 'p/lamp', x: 652, y: 868, r: 7, fx: true }, { f: 'p/boulder_den', x: 701, y: 869, r: 11, fx: true },
    { f: 'p/quartz', x: 698, y: 903, r: 8 },
],
};
