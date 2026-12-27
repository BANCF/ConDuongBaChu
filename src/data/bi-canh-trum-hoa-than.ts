// Hằng số bộ đòn cho bốn trùm bí cảnh Tinh Không Cổ Chiến Trường (T100): giây báo, tầm, bán kính, sức đánh và nhịp nửa máu sau.
// Mọi đòn đều báo trước từ 0,85 giây trở lên (vượt ngưỡng 0,75 giây) để người chơi luôn đủ nhịp đọc và né.

/** Ngưỡng sinh lực sang nhịp hai (khớp low() ở bi-canh-goi.ts) */
export const TRUM_HT_RAGE_HP = 0.5;

/** 1. Xích Lô Kiếm Khôi (lo_kiem_linh, Đoạn Kiếm Tàn Lô, luật nam_cham) */
export const TRUM_LO_KIEM = {
  /** Nhịp nghỉ giữa hai đòn (thường, nửa máu sau) */
  every: [3.2, 2.35] as const,
  /** Câu báo khi vào nửa máu sau */
  rageText: 'lò rèn đỏ rực, từ trường đổi gấp',
  /** Đòn 1: Từ Lô Chuyển Cực. nổ vòng lõi hoặc vành khăn theo cực từ rồi đảo cực */
  tuDaoCuc: {
    warn: [1.0, 0.9] as const,
    warnNhip2: 0.95,
    stagger: 0.48,
    coreR: 118,
    bandInnerR: 78,
    bandOuterR: 212,
    dmg: 1.85,
  },
  /** Đòn 2: Búa Rèn Kẹp Đôi. hai lưỡi búa kẹp chéo hai bên người chơi, chừa khe giữa; P2 thêm nhát cắt ngang */
  buaRenKep: {
    warn: [0.95, 0.85] as const,
    warnNgang: 0.9,
    stagger: 0.55,
    len: 270,
    halfW: 24,
    offset: 86,
    crossLen: 260,
    dmg: 1.75,
  },
  /** Đòn 3: Tia Lò Đúc Kiếm. phóng tia kim nham từ các góc lò nóng (loNong) về phía người chơi */
  loNhamPhun: {
    warn: [1.05, 0.95] as const,
    stagger: 0.58,
    len: 330,
    halfW: 20,
    pitR: 44,
    dmg: 1.7,
  },
  /** Đòn 4: Hoành Kiếm Hở Sườn. chém vòng ring_gap rộng chừa khe né; P2 chém hai nhịp xoay khe */
  kiemLoHoanh: {
    warn: [1.0, 0.9] as const,
    stagger: 0.72,
    r: 175,
    innerR: 28,
    arc: 0.65,
    arcP2: 0.58,
    dmg: 1.9,
  },
} as const;

/** 2. Trầm Khoang Cơ Tướng (khoang_chu, Tinh Vụ Trầm Khoang, luật nghieng_khoang) */
export const TRUM_KHOANG_CHU = {
  every: [3.3, 2.4] as const,
  rageText: 'cơ quan hầm tàu gầm lên',
  /** Đòn 1: Pháo Boong Trượt Sóng. thúc nhịp nghiêng boong và bắn pháo bỏ trống ít nhất 2 cọc xích */
  nghiengPhao: {
    warn: [1.15, 1.0] as const,
    warnP2: 0.95,
    stagger: 0.68,
    shellR: 54,
    shellP2R: 48,
    lineLen: 340,
    lineHalfW: 22,
    dmg: 1.75,
  },
  /** Đòn 2: Móc Xích Kéo Khoang. phóng vạch xích kéo nhẹ về gần (không khóa cứng), nối quạt chém báo trước */
  mocXich: {
    warn: [0.9, 0.85] as const,
    len: 320,
    halfW: 19,
    pullDist: 76,
    pullDur: 0.16,
    spreadP2: 0.34,
    fanWarn: 0.85,
    fanR: 126,
    fanArc: 0.72,
    dmgHook: 1.5,
    dmgFan: 1.75,
  },
  /** Đòn 3: Đèn Pha Sương Lam. ba tia quạt hẹp quét nối nhịp theo vòng; P2 bốn tia và đảo chiều tia cuối */
  quatSuong: {
    warn: [0.95, 0.85] as const,
    stagger: [0.42, 0.32] as const,
    count: [3, 4] as const,
    stepAng: 0.54,
    r: 225,
    arc: 0.34,
    dmg: 1.65,
  },
  /** Đòn 4: Thả Neo Đánh Chìm. thả neo tròn tại chỗ người chơi rồi lan sóng vành khăn quanh điểm neo; P2 hai neo */
  neoChim: {
    warn: [1.05, 0.95] as const,
    waveWarn: [0.95, 0.85] as const,
    stagger: 0.5,
    coreR: 66,
    bandInnerR: 72,
    bandOuterR: 164,
    mirrorDist: 150,
    dmgCore: 1.9,
    dmgWave: 1.6,
  },
} as const;

/** 3. Hàn Tủy Cốt Mẫu (han_tuy_vuong, Cự Tủy Hàn Cung, luật den_tuy) */
export const TRUM_HAN_TUY = {
  every: [3.2, 2.3] as const,
  rageText: 'hàn tủy trong xương rít lạnh',
  /** Đòn 1: Hàn Triều Áp Đèn. quét một phần vòng ấm quanh đèn tủy đang sáng, chừa quá nửa vòng ấm */
  tatDenTuy: {
    warn: [1.1, 1.0] as const,
    r: 156,
    arcP1: 0.84,
    arcP2: 0.62,
    nextLampR: 46,
    trimSec: 2.0,
    minLeftSec: 3.2,
    dmg: 1.8,
  },
  /** Đòn 2: Tam Cốt Băng Lao. ba mũi thương băng dựng thành tam giác quanh người chơi, rồi nổ lõi giữa */
  thuongCot: {
    warn: [0.95, 0.85] as const,
    coreWarn: [0.95, 0.85] as const,
    stagger: [0.38, 0.28] as const,
    apothem: [68, 60] as const,
    len: 250,
    halfW: 16,
    coreR: [44, 52] as const,
    dmgWall: 1.65,
    dmgCore: 1.85,
  },
  /** Đòn 3: Trảo Cốt Bổ Đôi. quạt trảo băng trước mặt; P2 nối vòng ring_gap mở khe đúng chỗ vừa quét */
  cotTram: {
    warn: [0.9, 0.85] as const,
    backWarn: 0.9,
    stagger: 0.5,
    fanR: 165,
    fanArc: 0.84,
    ringR: 172,
    ringInnerR: 28,
    ringArc: 0.72,
    dmgFan: 1.8,
    dmgRing: 1.75,
  },
  /** Đòn 4: Khí Tủy Thấm Đất. dãy chồi tủy nổ lan tới trước; P2 chẻ thành hai nhánh hình chữ V */
  tuyNo: {
    warn: [0.95, 0.85] as const,
    stagger: [0.22, 0.18] as const,
    count: 4,
    startDist: 72,
    stepDist: 58,
    r: 42,
    forkAng: 0.38,
    dmg: 1.65,
  },
} as const;

/** 4. Kiếp Ảnh Thiên Vệ (kiep_anh_chu, Đoạn Môn Kiếp Cảnh, luật du_anh_loi) */
export const TRUM_KIEP_ANH = {
  every: [3.1, 2.2] as const,
  rageText: 'kiếp ảnh tách đôi dưới cổng trời',
  /** Đòn 1: Gieo Ấn Kiếp Lôi. thả các vòng sét ghi thẳng vào hàng đợi dư ảnh của luật du_anh_loi */
  gieoDuAnh: {
    warn: [1.0, 0.9] as const,
    stagger: 0.18,
    count: [3, 4] as const,
    spreadDist: 96,
    r: 46,
    dmg: 1.7,
  },
  /** Đòn 2: Ảnh Bộ Phản Trảm. lướt sét theo vạch đỏ tới cuối vạch; P2 để lại dư ảnh chém chéo phản hồi */
  anhBuocLoi: {
    warn: [0.9, 0.85] as const,
    echoWarn: 0.9,
    stagger: 0.35,
    len: 245,
    halfW: 22,
    echoShift: 0.78,
    dmg: 1.85,
    dmgEcho: 1.65,
  },
  /** Đòn 3: Cổng Trời Khúc Xạ. sét bẻ góc chữ Z nối hai đoạn; P2 nối ba đoạn nổ đuổi nhịp */
  khucXaLoi: {
    warn: [1.05, 0.9] as const,
    stagger: 0.28,
    segs: [2, 3] as const,
    segLen: 215,
    halfW: 19,
    bendAng: 1.05,
    dmg: 1.75,
  },
  /** Đòn 4: Thiên Môn Mở Vòng. vòng ring_gap mở khe hướng về Trụ Thu Lôi; P2 bồi thêm vành sét ngoài */
  vongKiepKhai: {
    warn: [1.05, 0.95] as const,
    outerWarn: 1.15,
    stagger: 0.35,
    r: 202,
    innerR: 34,
    arc: 0.65,
    outerInnerR: 214,
    outerR: 282,
    dmg: 1.9,
    dmgOuter: 1.65,
  },
} as const;
