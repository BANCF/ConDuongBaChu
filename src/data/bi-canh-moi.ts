// Sáu bí cảnh của ba đại lục còn lại (T28, docs/32): đợt quái, trùm và luật riêng từng nơi. Chỉ dữ liệu.
import type { SecretDef } from './bi-canh';

export const SECRETS_MOI: Record<string, SecretDef> = {
  bc_van_dang: {
    id: 'bc_van_dang',
    name: 'Vạn Đằng Mê Lộ',
    zone: 'bc_van_dang',
    from: 'un_truc',
    region: 'truc',
    band: [1, 2],
    timeSec: 240,
    luat: {
      k: 'qua',
      at: [
        [170, 400],
        [580, 150],
        [990, 400],
      ],
      san: { x: 580, y: 420, rx: 160, ry: 120 },
      cua: 'p/day_gai',
    },
    spawnPts: [
      [170, 400],
      [580, 150],
      [990, 400],
    ],
    waves: [
      [{ k: 'da', loai: 'bich_ngo', n: 5, realm: 1, stage: 2 }],
      [
        { k: 'da', n: 3, realm: 1, stage: 2 },
        { k: 'den', n: 2, realm: 1, stage: 2 },
      ],
      [
        { k: 'da', loai: 'thanh_ho', n: 4, realm: 1, stage: 3 },
        { k: 'truc', loai: 'co_moc_yeu', n: 1, realm: 1, stage: 2 },
      ],
    ],
    boss: { k: 'da', loai: 'dang_yeu', n: 1, realm: 1, stage: 3 },
    bossAt: [580, 400],
    bossHint: 'Rễ trồi theo vạch đỏ, nó không rời gốc được',
    reward: [4, 6],
  },
  bc_huyet_nguyet: {
    id: 'bc_huyet_nguyet',
    name: 'Huyết Nguyệt Lâm',
    zone: 'bc_huyet_nguyet',
    from: 'un_chieu',
    region: 'truc',
    band: [1, 4],
    timeSec: 180,
    luat: { k: 'trang', moi: 7, tran: 12, toc: [1, 1.18, 1.36], cong: [1, 1.1, 1.2] },
    spawnPts: [
      [200, 270],
      [760, 270],
      [480, 150],
      [170, 480],
      [790, 480],
      [330, 540],
      [640, 545],
    ],
    // mỗi phút một bầy, cứ `moi` giây lại ra một lượt
    waves: [
      [{ k: 'da', loai: 'huyet_lang', n: 3, realm: 1, stage: 3 }],
      [
        { k: 'da', loai: 'huyet_lang', n: 2, realm: 1, stage: 3 },
        { k: 'den', loai: 'huyet_hon', n: 2, realm: 1, stage: 3 },
      ],
      [
        { k: 'da', loai: 'huyet_lang', n: 3, realm: 1, stage: 4 },
        { k: 'den', loai: 'huyet_hon', n: 1, realm: 1, stage: 4 },
      ],
    ],
    bossHint: 'Trụ tới khi trăng lặn',
    reward: [5, 7],
  },
  bc_sa_tang: {
    id: 'bc_sa_tang',
    name: 'Sa Táng Địa Cung',
    zone: 'bc_sa_tang',
    from: 'hs_thanh',
    region: 'viem',
    band: [1, 3],
    timeSec: 240,
    luat: {
      k: 'cat',
      ho: [
        [530, 566, 46],
        [376, 300, 54],
        [684, 300, 54],
        [530, 420, 54],
      ],
      phien: [
        [158, 345],
        [902, 345],
      ],
      tat: 10,
      nghi: 16,
    },
    spawnPts: [
      [250, 330],
      [810, 330],
      [380, 400],
      [680, 400],
      [530, 330],
      [340, 470],
      [720, 470],
    ],
    waves: [
      [{ k: 'truc', loai: 'sa_thi', n: 8, realm: 1, stage: 3 }],
      [
        { k: 'den', loai: 'sa_yeu', n: 4, realm: 1, stage: 3 },
        { k: 'truc', loai: 'sa_thi', n: 4, realm: 1, stage: 3 },
      ],
      [
        { k: 'truc', loai: 'thach_ve', n: 3, realm: 1, stage: 3 },
        { k: 'truc', loai: 'sa_thi', n: 3, realm: 1, stage: 3 },
      ],
    ],
    boss: { k: 'truc', loai: 'thi_vuong', n: 1, realm: 1, stage: 3 },
    bossAt: [530, 250],
    bossHint: 'Nó nhảy vào vòng đỏ. Hạ xác khô trước khi chúng đông',
    reward: [5, 7],
  },
  bc_hoa_linh: {
    id: 'bc_hoa_linh',
    name: 'Hỏa Linh Hạp',
    zone: 'bc_hoa_linh',
    from: 'hs_thach',
    region: 'viem',
    band: [1, 4],
    timeSec: 240,
    luat: {
      k: 'lua',
      ngang: [230, 318, 406, 494],
      doc: [250, 365, 480, 595, 710],
      san: { x: 480, y: 360, rx: 350, ry: 216 },
      moi: 5.5,
      bao: 1.25,
      so: [2, 3],
      dau: 0.14,
    },
    spawnPts: [
      [250, 330],
      [710, 330],
      [380, 250],
      [600, 250],
      [300, 460],
      [660, 460],
    ],
    waves: [
      [{ k: 'da', n: 5, realm: 1, stage: 3 }],
      [
        { k: 'den', n: 3, realm: 1, stage: 3 },
        { k: 'da', loai: 'xich_lang', n: 3, realm: 1, stage: 3 },
      ],
      [
        { k: 'truc', n: 4, realm: 1, stage: 4 },
        { k: 'den', n: 2, realm: 1, stage: 4 },
      ],
    ],
    boss: { k: 'den', loai: 'hoa_linh', n: 1, realm: 1, stage: 4 },
    bossAt: [480, 320],
    bossHint: 'Cạn máu nó tách ba đốm lửa, phải dập hết',
    reward: [5, 7],
  },
  bc_than_lau: {
    id: 'bc_than_lau',
    name: 'Thận Lâu Hải Cung',
    zone: 'bc_than_lau',
    from: 'hc_van',
    region: 'dao',
    band: [1, 3],
    timeSec: 240,
    luat: { k: 'trieu', x: 480, y: 350, tu: 340, den: 205, bot: 2.6, hoi: 0.07 },
    spawnPts: [
      [320, 330],
      [640, 330],
      [480, 230],
      [360, 440],
      [600, 440],
    ],
    waves: [
      [{ k: 'den', n: 5, realm: 1, stage: 3 }],
      [
        { k: 'den', loai: 'thuy_kinh', n: 3, realm: 1, stage: 3 },
        { k: 'truc', n: 4, realm: 1, stage: 3 },
      ],
      [
        { k: 'truc', loai: 'ngoc_ve', n: 2, realm: 1, stage: 3 },
        { k: 'den', n: 3, realm: 1, stage: 3 },
      ],
    ],
    boss: { k: 'da', loai: 'anh_long', n: 1, realm: 1, stage: 3 },
    bossAt: [480, 290],
    bossHint: 'Bóng mờ không đánh trúng được, chờ nó hiện rõ',
    reward: [5, 7],
  },
  bc_cu_kinh: {
    id: 'bc_cu_kinh',
    name: 'Cự Kình Cốt Động',
    zone: 'bc_cu_kinh',
    from: 'hc_dao',
    region: 'dao',
    band: [1, 4],
    timeSec: 240,
    luat: { k: 'xuong', chan: 'p/suon', lan: [220, 330, 440], dau: 330, cuoi: 1110 },
    spawnPts: [
      [620, 330],
      [780, 330],
      [470, 320],
      [930, 330],
      [620, 230],
      [780, 440],
    ],
    waves: [
      [
        { k: 'den', loai: 'thuy_kinh', n: 3, realm: 1, stage: 3 },
        { k: 'truc', loai: 'cot_binh', n: 3, realm: 1, stage: 3 },
      ],
      [
        { k: 'den', n: 3, realm: 1, stage: 4 },
        { k: 'truc', loai: 'cot_binh', n: 4, realm: 1, stage: 3 },
      ],
      [
        { k: 'den', loai: 'thuy_kinh', n: 4, realm: 1, stage: 4 },
        { k: 'truc', loai: 'cot_binh', n: 3, realm: 1, stage: 4 },
      ],
    ],
    boss: { k: 'da', loai: 'cot_kinh', n: 1, realm: 1, stage: 4 },
    bossAt: [620, 330],
    bossHint: 'Tránh làn nó lao, đánh lúc nó choáng ở cuối hang',
    reward: [5, 7],
  },
};

/** Vạn Đằng: lại gần quả chừng này thì hái, hái xong hồi bấy nhiêu phần sinh lực */
export const QUA_R = 28;
export const QUA_HOI = 0.12;
/** Đằng Yêu: rễ dài, nửa bề rộng vạch, giây báo; vòng quất quanh thân; rễ trồi dưới chân */
export const VINE_LEN = 320;
export const VINE_HALF = 17;
export const VINE_WARN = 0.95;
export const VINE_EVERY = 3;
export const VINE_RING = 100;
/** Thi Vương: nhịp nhảy, giây ở trên không, bán kính đập; nhịp gọi xác khô, số xác khô nhiều nhất */
export const KING_EVERY = 5;
export const KING_LEAP = 1.05;
export const KING_R = 66;
export const KING_CALL = 8;
export const KING_MINIONS = 4;
/** Hỏa Linh: tách mấy đốm, bao lâu thì hợp lại, còn mấy phần máu sau mỗi lần hợp */
export const EMBERS = 3;
export const EMBER_SEC = 13;
export const EMBER_BACK = [0.35, 0.22, 0.14, 0.1];
export const FLAME_EVERY = 5.2;
/** Ảnh Long: giây mờ, giây hiện rõ, vạch lao */
export const SHADE_MO = 5;
export const SHADE_THAT = 5;
export const SHADE_LEN = 380;
export const SHADE_HALF = 26;
export const SHADE_WARN = 0.95;
/** Cốt Kình Hồn: giây rượt, giây báo làn, tốc lao, giây choáng ở cuối hang, hở sườn nhận thêm bấy nhiêu lần */
export const WHALE_CHASE = 2.6;
export const WHALE_WARN = 1.4;
export const WHALE_SPEED = 950;
export const WHALE_HALF = 42;
export const WHALE_STUN = 2.4;
/** Cú cắn quét khi người đứng sát lúc nó đang rượt: tầm, nửa góc, giây báo trước, sát thương nhân với công */
export const WHALE_BITE = { r: 150, arc: 1, warn: 0.85, dmg: 2.4 };
export const WEAK_BONUS = 1.3;
