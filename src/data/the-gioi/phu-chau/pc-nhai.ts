// Khu hiểm Thượng Không Phù Châu, Nguyên Anh Viên mãn: Đoạn Tinh Nhai, rìa đảo cao nhất, bụi sao trôi ngang chân, sợi chỉ khâu trời mắc ở cuối nhai.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const PC_NHAI: Zone = {
  id: 'pc_nhai',
  name: 'Đoạn Tinh Nhai',
  region: 'troi',
  hiem: true,
  amb: 0xb0b0e4,
  vien: ['sao_roi_nho', 'boulder_den', 'spike_den', 'boulder_den'],
  deco: ['gravel', 'bones', 'gravel'],
  w: 1200,
  h: 960,
  spawn: { x: 1050, y: 800 },
  gates: [
    { id: 'ra', x: 1110, y: 800, to: 'pc_loi', at: 'tay' },
    { id: 'sao', x: 448, y: 236, to: 'ct_tram', at: 'ra', need: { realm: [5, 1] } },
  ],
  npcs: [],
  folk: [
    {
      art: 's/6',
      kind: 'thu',
      path: [
        [960, 780],
        [1000, 820],
      ],
      wait: [2, 5],
      shy: 90,
    },
    { art: 's/6', kind: 'thu', path: [[580, 760]], wait: [2, 5], shy: 90 },
    { art: 's/6', kind: 'thu', path: [[420, 300]], wait: [2, 5], shy: 90 },
  ],
  places: [],
  packs: [
    { id: 'pc_nhai_vuong', k: 'den', loai: 'nga_mau', n: 1, x: 640, y: 310, r: 28, realm: 4, stage: 4, every: 120, nep: 'canh' },
    { id: 'pc_nhai_nga_1', k: 'den', loai: 'tinh_nga', n: 5, x: 560, y: 830, r: 42, realm: 4, stage: 4, every: 18, nep: 'dao' },
    { id: 'pc_nhai_nga_2', k: 'den', loai: 'tinh_nga', n: 5, x: 250, y: 420, r: 42, realm: 4, stage: 4, every: 18, nep: 'dao' },
    { id: 'pc_nhai_nga_3', k: 'den', loai: 'tinh_nga', n: 5, x: 990, y: 420, r: 42, realm: 4, stage: 4, every: 18, nep: 'dao' },
    { id: 'pc_nhai_ve_1', k: 'truc', loai: 'tinh_ve', n: 3, x: 930, y: 560, r: 42, realm: 4, stage: 4, every: 24, nep: 'canh' },
    { id: 'pc_nhai_ve_2', k: 'truc', loai: 'tinh_ve', n: 3, x: 200, y: 640, r: 42, realm: 4, stage: 4, every: 24, nep: 'canh' },
    { id: 'pc_nhai_ve_3', k: 'truc', loai: 'tinh_ve', n: 3, x: 680, y: 790, r: 40, realm: 4, stage: 4, every: 24, nep: 'canh' },
    { id: 'pc_nhai_anh_1', k: 'da', loai: 'anh_khach', n: 4, x: 380, y: 820, r: 42, realm: 4, stage: 4, every: 18, nep: 'dao' },
    { id: 'pc_nhai_anh_2', k: 'da', loai: 'anh_khach', n: 4, x: 860, y: 780, r: 40, realm: 4, stage: 4, every: 18, nep: 'ngu' },
    { id: 'pc_nhai_anh_3', k: 'da', loai: 'anh_khach', n: 4, x: 840, y: 350, r: 36, realm: 4, stage: 4, every: 18, nep: 'dao' },
  ],
  duong: [
    [22, 1200, 800, 1000, 800, 800, 840, 600, 800, 400, 830, 220, 720, 200, 500, 300, 340, 460, 260, 620, 250],
    [21, 800, 840, 930, 660, 970, 480, 860, 340, 720, 270],
    [96, 576, 286, 704, 286],
  ],
  pickups: [],
  spots: [],
  gio: [
    { x: 1060, y: 540, toi: [780, 330] },
    { x: 290, y: 620, toi: [500, 760] },
  ],
  // prettier-ignore
  noi: [
    { f: 'p/dao_den_hai', x: 432, y: 101, fx: true }, { f: 'p/dao_den_hai', x: 231, y: 99, fx: true }, { f: 'p/dao_den_hai', x: -21, y: 51, fx: true },
],
  // prettier-ignore
  props: [
    { f: 'p/sao_roi_nho', x: 659, y: 154, r: 6, fx: true }, { f: 'p/cairn', x: 745, y: 168, r: 7, fx: true }, { f: 'p/boulder_den', x: 592, y: 177, r: 11 }, { f: 'p/boulder_den', x: 517, y: 183, r: 11 },
    { f: 'p/to_nga', x: 640, y: 190, r: 0 }, { f: 'p/skull', x: 791, y: 201, r: 0, fx: true }, { f: 'p/sao_roi', x: 480, y: 210, r: 16 }, { f: 'p/stele', x: 730, y: 214, r: 9 },
    { f: 'p/stele', x: 560, y: 220, r: 9, fx: true }, { f: 'p/sao_roi', x: 820, y: 230, r: 16, fx: true }, { f: 'p/cairn', x: 410, y: 249, r: 7, fx: true }, { f: 'p/bones', x: 332, y: 279, r: 0, fx: true },
    { f: 'p/vchest', x: 830, y: 290, r: 6 }, { f: 'p/vchest', x: 440, y: 300, r: 6, fx: true }, { f: 'p/sao_roi_nho', x: 281, y: 310, r: 6, fx: true }, { f: 'p/sao_roi_nho', x: 904, y: 331, r: 6 },
    { f: 'p/bones', x: 700, y: 340, r: 0 }, { f: 'p/den_gio', x: 500, y: 350, r: 10, fx: true }, { f: 'p/skull', x: 600, y: 350, r: 0, fx: true }, { f: 'p/bones', x: 367, y: 361, r: 0 },
    { f: 'p/cairn', x: 975, y: 369, r: 7 }, { f: 'p/sao_roi_nho', x: 740, y: 370, r: 8, fx: true }, { f: 'p/sao_roi_nho', x: 560, y: 380, r: 8 }, { f: 'p/sao_roi', x: 880, y: 410, r: 16, fx: true },
    { f: 'p/spike_den', x: 304, y: 412, r: 8, fx: true }, { f: 'p/sao_roi', x: 1060, y: 420, r: 16 }, { f: 'p/spike_den', x: 834, y: 431, r: 8 }, { f: 'p/spike_den', x: 180, y: 437, r: 8, fx: true },
    { f: 'p/sao_roi_nho', x: 130, y: 440, r: 8 }, { f: 'p/bones', x: 888, y: 449, r: 0 }, { f: 'p/spike_den', x: 1094, y: 466, r: 8 }, { f: 'p/bones', x: 1019, y: 468, r: 0 },
    { f: 'p/sao_roi_nho', x: 833, y: 477, r: 6 }, { f: 'p/sao_roi_nho', x: 301, y: 480, r: 6 }, { f: 'p/sao_roi_nho', x: 1057, y: 485, r: 6, fx: true }, { f: 'p/spike_den', x: 137, y: 493, r: 8, fx: true },
    { f: 'p/sao_roi_nho', x: 258, y: 496, r: 6, fx: true }, { f: 'p/boulder_den', x: 831, y: 511, r: 11, fx: true }, { f: 'p/da_sao', x: 880, y: 520, r: 9 }, { f: 'p/sao_roi_nho', x: 1100, y: 520, r: 8, fx: true },
    { f: 'p/sao_roi', x: 150, y: 540, r: 16, fx: true }, { f: 'p/bones', x: 1015, y: 540, r: 0, fx: true }, { f: 'p/sao_roi_nho', x: 335, y: 543, r: 6 }, { f: 'p/da_sao', x: 270, y: 560, r: 9, fx: true },
    { f: 'p/spike_den', x: 1022, y: 577, r: 8 }, { f: 'p/boulder_den', x: 130, y: 598, r: 11, fx: true }, { f: 'p/bones', x: 900, y: 600, r: 0 }, { f: 'p/cairn', x: 976, y: 616, r: 7 },
    { f: 'p/bones', x: 167, y: 621, r: 0, fx: true }, { f: 'p/skull', x: 260, y: 700, r: 0, fx: true }, { f: 'p/sao_roi_nho', x: 306, y: 717, r: 6 }, { f: 'p/sao_roi_nho', x: 930, y: 730, r: 8 },
    { f: 'p/boulder_den', x: 664, y: 731, r: 11 }, { f: 'p/sao_roi_nho', x: 542, y: 732, r: 6 }, { f: 'p/spike_den', x: 611, y: 742, r: 8 }, { f: 'p/bones', x: 824, y: 742, r: 0, fx: true },
    { f: 'p/vsign', x: 1016, y: 752, r: 5 }, { f: 'p/lamp', x: 1064, y: 752, r: 7, light: true }, { f: 'p/sao_roi_nho', x: 310, y: 760, r: 8, fx: true }, { f: 'p/bones', x: 930, y: 769, r: 0 },
    { f: 'p/skull', x: 356, y: 773, r: 0, fx: true }, { f: 'p/sao_roi_nho', x: 734, y: 776, r: 8, fx: true }, { f: 'p/sao_roi_nho', x: 225, y: 777, r: 6 }, { f: 'p/sao_roi_nho', x: 450, y: 780, r: 8 },
    { f: 'p/snag_dam', x: 260, y: 800, r: 8, fx: true }, { f: 'p/sao_roi_nho', x: 317, y: 827, r: 6, fx: true }, { f: 'p/snag_dam', x: 607, y: 831, r: 8, fx: true }, { f: 'p/boulder_den', x: 485, y: 847, r: 11, fx: true },
    { f: 'p/spike_den', x: 916, y: 850, r: 8, fx: true }, { f: 'p/cairn', x: 965, y: 850, r: 7, fx: true }, { f: 'p/lamp', x: 1064, y: 850, r: 7, fx: true }, { f: 'p/bones', x: 524, y: 869, r: 0 },
    { f: 'p/sao_roi_nho', x: 434, y: 870, r: 6 }, { f: 'p/sao_roi_nho', x: 713, y: 870, r: 6, fx: true }, { f: 'p/sao_roi_nho', x: 369, y: 871, r: 6 }, { f: 'p/sao_roi', x: 640, y: 872, r: 16 },
    { f: 'p/cairn', x: 881, y: 875, r: 7, fx: true }, { f: 'p/bones', x: 581, y: 882, r: 0 }, { f: 'p/sao_roi_nho', x: 791, y: 883, r: 6, fx: true },
],
};
