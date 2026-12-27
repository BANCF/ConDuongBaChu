// Khu 1 Tinh Không Cổ Chiến Trường: Tàn Tinh Trạm, trạm nghỉ dựng trong bụng một chiến hạm gãy, đèn ấm rải quanh boong vòng giữa trời sao.
// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40).
import type { Zone } from '../../../types';

export const CT_TRAM: Zone = {
  id: 'ct_tram',
  name: 'Tàn Tinh Trạm',
  region: 'sao',
  amb: 0xd4c8dc,
  vien: ['sao_roi_nho', 'boulder_den', 'cairn', 'sao_roi_nho'],
  deco: ['gravel', 'bones', 'gravel'],
  tran: { x: 600, y: 712 },
  w: 1200,
  h: 960,
  safe: { x: 600, y: 480, r: 460 },
  bridges: [
    { x0: 155, x1: 215, y: 480, r: 28 },
    { x0: 985, x1: 1045, y: 480, r: 28 },
  ],
  spawn: { x: 600, y: 548 },
  gates: [
    { id: 'ra', x: 92, y: 480, to: 'pc_nhai', at: 'sao' },
    { id: 'dong', x: 1108, y: 480, to: 'ct_giap', at: 'tay' },
  ],
  npcs: [
    { id: 'cohoaichu', name: 'Cố Hoài Chu', role: 'Hạm trưởng đời thứ bảy', x: 600, y: 260 },
    { id: 'bangchuson', name: 'Bàng Chú Sơn', role: 'Thợ rèn vỏ hạm', x: 828, y: 395 },
    { id: 'thamdieu', name: 'Thẩm Diệu Ngôn', role: 'Giữ sổ hạm', x: 372, y: 395 },
    { id: 'tavanloi', name: 'Tạ Vạn Lợi', role: 'Chưởng quầy Đa Bảo Các', x: 828, y: 565 },
    { id: 'chutieu', name: 'Chu Tiểu Tinh', role: 'Thợ sửa đèn hiệu', x: 372, y: 565 },
  ],
  folk: [
    {
      art: 'n/13',
      kind: 'dan',
      path: [
        [245, 480],
        [335, 480],
      ],
      wait: [2, 4],
    },
    {
      art: 'n/13',
      kind: 'dan',
      path: [
        [865, 480],
        [955, 480],
      ],
      wait: [2, 4],
    },
    {
      art: 'n/7',
      kind: 'dan',
      path: [
        [490, 340],
        [600, 315],
        [710, 340],
      ],
      wait: [2, 4],
    },
    {
      art: 'n/10',
      kind: 'dan',
      path: [
        [490, 618],
        [600, 645],
      ],
      wait: [2, 4],
    },
    {
      art: 'n/3',
      kind: 'dan',
      path: [
        [810, 445],
        [810, 515],
      ],
      wait: [2, 4],
    },
    {
      art: 'n/5',
      kind: 'dan',
      path: [
        [390, 445],
        [390, 515],
      ],
      wait: [2, 4],
    },
    {
      art: 's/6',
      kind: 'thu',
      path: [
        [560, 355],
        [640, 355],
      ],
      wait: [2, 5],
      shy: 90,
    },
    { art: 's/6', kind: 'thu', path: [[280, 515]], wait: [2, 5], shy: 90 },
  ],
  places: [
    { name: 'Khoang chỉ huy', x: 600, y: 205 },
    { name: 'Lò rèn vỏ hạm', x: 868, y: 355 },
    { name: 'Tàng Kinh Các', x: 332, y: 355 },
    { name: 'Đa Bảo Các', x: 868, y: 605 },
    { name: 'Đài hải đăng', x: 768, y: 240 },
    { name: 'Khoang nghỉ', x: 332, y: 605 },
  ],
  packs: [],
  duong: [
    [22, 600, 315, 735, 345, 810, 430, 810, 530, 735, 615, 600, 645, 465, 615, 390, 530, 390, 430, 465, 345, 600, 315],
    [23, 60, 480, 390, 480, 495, 480],
    [23, 705, 480, 810, 480, 1140, 480],
    [22, 600, 255, 600, 480, 600, 705],
    [82, 570, 480, 630, 480],
  ],
  pickups: [],
  spots: [
    { id: 'tran', x: 600, y: 712, r: 40 },
    { id: 'linh_tuyen', x: 600, y: 422, r: 44 },
  ],
  // prettier-ignore
  noi: [
    { f: 'p/dao_den_hai', x: -22, y: 947, fx: true }, { f: 'p/dao_den_hai', x: 1247, y: 872, fx: true }, { f: 'p/dao_den', x: 13, y: 644, fx: true }, { f: 'p/dao_den', x: 298, y: 22 },
    { f: 'p/dao_den_hai', x: 349, y: 910, fx: true },
],
  // prettier-ignore
  props: [
    { f: 'p/cairn', x: 647, y: 148, r: 7, fx: true }, { f: 'p/vbarrel', x: 570, y: 156, r: 5, fx: true }, { f: 'p/boulder_den', x: 687, y: 173, r: 11 }, { f: 'p/vbasket', x: 501, y: 180, r: 4 },
    { f: 'p/vbasket', x: 385, y: 198, r: 4 }, { f: 'p/cairn', x: 804, y: 201, r: 7 }, { f: 'p/tcommand', x: 600, y: 205, r: 26 }, { f: 'p/boulder_den', x: 858, y: 233, r: 11 },
    { f: 'p/tteahouse', x: 432, y: 240, r: 30 }, { f: 'p/vbanner', x: 548, y: 240, r: 4 }, { f: 'p/vbanner', x: 652, y: 240, r: 4, fx: true }, { f: 'p/hai_dang', x: 768, y: 240, r: 26, fx: true },
    { f: 'p/vbasket', x: 711, y: 246, r: 4 }, { f: 'p/vbasket', x: 327, y: 263, r: 4 }, { f: 'p/vbench', x: 282, y: 288, r: 6 }, { f: 'p/sao_roi_nho', x: 881, y: 301, r: 6, fx: true },
    { f: 'p/cairn', x: 349, y: 303, r: 7 }, { f: 'p/vlantern', x: 674, y: 303, r: 4, fx: true, light: true }, { f: 'p/vbasket', x: 778, y: 305, r: 4, fx: true }, { f: 'p/tlibrary', x: 332, y: 355, r: 32, fx: true },
    { f: 'p/tsmith', x: 868, y: 355, r: 30 }, { f: 'p/vrack', x: 922, y: 365, r: 8, fx: true }, { f: 'p/vlantern', x: 407, y: 369, r: 4, fx: true, light: true }, { f: 'p/lamp', x: 520, y: 390, r: 7, light: true },
    { f: 'p/lamp', x: 680, y: 390, r: 7, fx: true }, { f: 'p/tlookout', x: 260, y: 405, r: 16, fx: true }, { f: 'p/tlookout', x: 940, y: 405, r: 16 }, { f: 'p/vlantern', x: 752, y: 406, r: 4 },
    { f: 'p/vbarrel', x: 912, y: 412, r: 5 }, { f: 'p/sao_roi_nho', x: 464, y: 429, r: 6 }, { f: 'p/lamp', x: 118, y: 435, r: 7, light: true }, { f: 'p/vsign', x: 136, y: 435, r: 5 },
    { f: 'p/vwell', x: 522, y: 435, r: 10 }, { f: 'p/vboard', x: 672, y: 435, r: 8, fx: true }, { f: 'p/vsign', x: 1064, y: 435, r: 5 }, { f: 'p/lamp', x: 1082, y: 435, r: 7, light: true },
    { f: 'p/vcart', x: 282, y: 442, r: 9, fx: true }, { f: 'p/vbarrel', x: 328, y: 443, r: 5, fx: true }, { f: 'p/vlantern', x: 418, y: 480, r: 4 }, { f: 'p/vlantern', x: 838, y: 480, r: 4, fx: true, light: true },
    { f: 'p/vbarrel', x: 344, y: 516, r: 5 }, { f: 'p/sao_roi_nho', x: 248, y: 518, r: 8, fx: true }, { f: 'p/sao_roi_nho', x: 952, y: 518, r: 8 }, { f: 'p/vcamp', x: 505, y: 520, r: 6, fx: true, light: true },
    { f: 'p/vcamp', x: 695, y: 520, r: 6, light: true }, { f: 'p/lamp', x: 118, y: 525, r: 7, fx: true }, { f: 'p/moc_duong', x: 136, y: 525, r: 9 }, { f: 'p/moc_duong', x: 1064, y: 525, r: 9, fx: true },
    { f: 'p/lamp', x: 1082, y: 525, r: 7, fx: true }, { f: 'p/sao_roi_nho', x: 309, y: 550, r: 6 }, { f: 'p/vlantern', x: 752, y: 554, r: 4 }, { f: 'p/tlookout', x: 260, y: 555, r: 16, fx: true },
    { f: 'p/tlookout', x: 940, y: 555, r: 16 }, { f: 'p/vbench', x: 880, y: 556, r: 6 }, { f: 'p/lamp', x: 520, y: 565, r: 7, light: true }, { f: 'p/lamp', x: 680, y: 565, r: 7, fx: true },
    { f: 'p/vlantern', x: 407, y: 591, r: 4, fx: true, light: true }, { f: 'p/vchest', x: 918, y: 595, r: 6, fx: true }, { f: 'p/vbarrel', x: 963, y: 598, r: 5 }, { f: 'p/cairn', x: 252, y: 600, r: 7 },
    { f: 'p/cairn', x: 808, y: 604, r: 7, fx: true }, { f: 'p/tinn', x: 332, y: 605, r: 32, fx: true }, { f: 'p/tdabao', x: 868, y: 605, r: 32 }, { f: 'p/vtable', x: 385, y: 645, r: 7, fx: true },
    { f: 'p/vbasket', x: 861, y: 648, r: 4 }, { f: 'p/vbasket', x: 815, y: 650, r: 4 }, { f: 'p/vbench', x: 418, y: 655, r: 6 }, { f: 'p/vlantern', x: 674, y: 657, r: 4, fx: true, light: true },
    { f: 'p/cairn', x: 916, y: 659, r: 7 }, { f: 'p/cairn', x: 476, y: 671, r: 7 }, { f: 'p/cairn', x: 554, y: 686, r: 5 }, { f: 'p/cairn', x: 646, y: 686, r: 5, fx: true },
    { f: 'p/vbench', x: 322, y: 700, r: 6, fx: true }, { f: 'p/thut_xam', x: 432, y: 720, r: 26, fx: true }, { f: 'p/thut_xam', x: 768, y: 720, r: 26 }, { f: 'p/vbarrel', x: 506, y: 731, r: 5, fx: true },
    { f: 'p/vbarrel', x: 865, y: 731, r: 5, fx: true }, { f: 'p/cairn', x: 554, y: 744, r: 5 }, { f: 'p/cairn', x: 646, y: 744, r: 5, fx: true }, { f: 'p/vbasket', x: 695, y: 752, r: 4, fx: true },
    { f: 'p/cairn', x: 401, y: 773, r: 7, fx: true }, { f: 'p/cairn', x: 753, y: 777, r: 7 }, { f: 'p/vbench', x: 536, y: 779, r: 6, fx: true }, { f: 'p/den_gio', x: 600, y: 785, r: 10 },
    { f: 'p/vbench', x: 479, y: 786, r: 6, fx: true }, { f: 'p/boulder_den', x: 612, y: 818, r: 11, fx: true }, { f: 'p/vbasket', x: 557, y: 828, r: 4, fx: true },
],
};
