// Khu 4 Hải Châu: Huyền Vũ Tiều, rạn đá hình mai rùa giữa biển, sóng đánh bốn bề.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const HC_TIEU: Zone = {
  id: 'hc_tieu',
  name: 'Huyền Vũ Tiều',
  region: 'dao',
  vien: ['boulder_den', 'scholar_bien', 'spike_den'],
  deco: ['gravel', 'bones', 'gravel'],
  w: 1100,
  h: 900,
  bridges: [{ x0: 512, x1: 588, y: 710, r: 74 }],
  spawn: { x: 550, y: 778 },
  gates: [{ id: 'nam', x: 550, y: 825, to: 'hc_loan', at: 'dong' }],
  npcs: [],
  folk: [
    { art: 's/14', kind: 'thu', path: [[430, 850]], wait: [2, 5], shy: 110 },
    {
      art: 'n/13',
      kind: 'dan',
      path: [
        [520, 836],
        [590, 836],
      ],
      wait: [2, 4],
    },
    { art: 'n/15', kind: 'dan', path: [[640, 826]], wait: [2, 4] },
  ],
  places: [],
  packs: [
    { id: 'hc_tieu_vu', k: 'boss', loai: 'huyen_vu', n: 1, x: 550, y: 295, r: 50, realm: 1, stage: 4, every: 300, nep: 'canh' },
  ],
  duong: [
    [37, 550, 600, 550, 660],
    [35, 550, 770, 550, 1000],
    [214, 518, 415, 582, 415],
  ],
  pickups: [],
  spots: [{ id: 'vong_tram', x: 550, y: 415, r: 235 }],
  // prettier-ignore
  noi: [
    { f: 'p/xac_thuyen_hai', x: 150, y: 640 }, { f: 'p/xac_thuyen', x: 960, y: 700, fx: true }, { f: 'p/thuyen', x: 640, y: 740 }, { f: 'p/xac_thuyen', x: 180, y: 240, fx: true },
    { f: 'p/xac_thuyen_hai', x: 940, y: 260 }, { f: 'p/thuyen_buom', x: 900, y: 520, fx: true },
],
  // prettier-ignore
  props: [
    { f: 'p/stele', x: 550, y: 178, r: 9 }, { f: 'p/tripod', x: 480, y: 184, r: 11 }, { f: 'p/tripod', x: 620, y: 184, r: 11, fx: true }, { f: 'p/san_ho_tim', x: 680, y: 194, r: 6, fx: true },
    { f: 'p/san_ho', x: 420, y: 196, r: 6 }, { f: 'p/spike_den', x: 716, y: 211, r: 8 }, { f: 'p/san_ho_tim', x: 381, y: 219, r: 6 }, { f: 'p/san_ho', x: 742, y: 236, r: 6, fx: true },
    { f: 'p/san_ho_vang', x: 356, y: 238, r: 6 }, { f: 'p/boulder_den', x: 769, y: 258, r: 11, fx: true }, { f: 'p/boulder_den', x: 330, y: 296, r: 12 }, { f: 'p/scholar_bien', x: 770, y: 296, r: 12, fx: true },
    { f: 'p/spike_den', x: 301, y: 311, r: 8 }, { f: 'p/san_ho', x: 805, y: 344, r: 6, fx: true }, { f: 'p/scholar_bien', x: 298, y: 346, r: 11, fx: true }, { f: 'p/spike_den', x: 300, y: 380, r: 8 },
    { f: 'p/spike_den', x: 800, y: 380, r: 8, fx: true }, { f: 'p/san_ho_vang', x: 821, y: 402, r: 6 }, { f: 'p/spike_den', x: 304, y: 432, r: 8 }, { f: 'p/spike_den', x: 798, y: 440, r: 8, fx: true },
    { f: 'p/scholar_bien', x: 809, y: 477, r: 11 }, { f: 'p/boulder_den', x: 316, y: 500, r: 12 }, { f: 'p/scholar_bien', x: 784, y: 500, r: 12, fx: true }, { f: 'p/spike_den', x: 794, y: 538, r: 8, fx: true },
    { f: 'p/san_ho_tim', x: 330, y: 560, r: 6 }, { f: 'p/san_ho_vang', x: 768, y: 560, r: 6, fx: true }, { f: 'p/san_ho_tim', x: 738, y: 590, r: 6 }, { f: 'p/boulder_den', x: 400, y: 620, r: 12 },
    { f: 'p/scholar_bien', x: 700, y: 620, r: 12, fx: true }, { f: 'p/san_ho', x: 446, y: 640, r: 6 }, { f: 'p/san_ho_tim', x: 654, y: 642, r: 6, fx: true }, { f: 'p/statue', x: 494, y: 658, r: 10 },
    { f: 'p/statue', x: 606, y: 658, r: 10, fx: true }, { f: 'p/lamp', x: 490, y: 790, r: 7, light: true }, { f: 'p/lamp', x: 610, y: 790, r: 7, fx: true, light: true }, { f: 'p/vbanner', x: 476, y: 802, r: 4 },
    { f: 'p/vbanner', x: 624, y: 802, r: 4, fx: true }, { f: 'p/san_ho_vang', x: 379, y: 811, r: 6 }, { f: 'p/luoi', x: 420, y: 812, r: 10 }, { f: 'p/vbarrel', x: 690, y: 812, r: 5, fx: true },
    { f: 'p/vtent', x: 740, y: 822, r: 16, fx: true }, { f: 'p/boulder_den', x: 400, y: 836, r: 11 }, { f: 'p/vsign', x: 470, y: 836, r: 5 }, { f: 'p/scholar_bien', x: 700, y: 838, r: 11, fx: true },
    { f: 'p/spike_den', x: 440, y: 844, r: 8 }, { f: 'p/boulder_den', x: 660, y: 846, r: 11, fx: true }, { f: 'p/xac_thuyen', x: 330, y: 848, r: 30 }, { f: 'p/san_ho_vang', x: 736, y: 850, r: 6, fx: true },
    { f: 'p/san_ho', x: 380, y: 852, r: 6 },
],
};
