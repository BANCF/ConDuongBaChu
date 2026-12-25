// Bảng số tu vi, linh khí, rơi đồ và ba mạch (docs/11). Chỉ dữ liệu.

/** Tu vi cần để qua từng kỳ: [bậc - 1][kỳ - 1] */
export const EXP_NEED: number[][] = [
  [600, 810, 1020, 1230],
  [1440, 1940, 2450, 2950],
  [3460, 4670, 5880, 7080],
  [8290, 11200, 14100, 17000],
  [19910, 26870, 33840, 40810],
  [47780, 64500, 81220, 97940],
  [114660, 154790, 194930, 235060],
  [275190, 371500, 467820, 564140],
];

/** Tu vi gốc một quái thường theo bậc của quái */
export const KILL_BASE = [10, 18, 34, 63, 116, 214, 396, 731];
/** Nhân chung vào tu vi mỗi con. Bot đo 23/12 hạ khoảng 27 con mỗi phút, nên hạ 1/3 để Luyện Khí Sơ kỳ tới Viên mãn mất 35 tới 50 phút */
export const KILL_PACE = 1 / 3;

/** Mỗi kỳ của quái cao hơn Sơ kỳ thêm 12% tu vi */
export const KILL_STAGE_STEP = 0.12;

/** Hệ số theo loại quái */
export const KILL_KIND = { thuong: 1, tinhAnh: 3, trum: 10 };

/** Chênh lệch d = kỳ của quái trừ kỳ của người, từ -4 tới +4 (ngoài khoảng thì lấy đầu mút) */
export const DIFF_TABLE: { d: number; exp: number; drop: number; color: string }[] = [
  { d: -4, exp: 0, drop: 0, color: '#8a8a8a' },
  { d: -3, exp: 0.2, drop: 0.2, color: '#8a8a8a' },
  { d: -2, exp: 0.5, drop: 0.5, color: '#7fd36a' },
  { d: -1, exp: 0.8, drop: 0.8, color: '#7fd36a' },
  { d: 0, exp: 1, drop: 1, color: '#ffffff' },
  { d: 1, exp: 1.1, drop: 1.1, color: '#f4d873' },
  { d: 2, exp: 1.2, drop: 1.2, color: '#ff9a4a' },
  { d: 3, exp: 1.3, drop: 1.3, color: '#ff9a4a' },
  { d: 4, exp: 1.5, drop: 1.5, color: '#ff4a3a' },
];

/** Tốc độ nhận theo số linh căn */
export const ROOT_RATE = [0, 1, 0.85, 0.72];

/** Phần vào thẳng tu vi; còn lại thành linh khí */
export const DIRECT_SHARE = 0.4;

/** Đan điền chứa bằng phần này của tu vi cần ở kỳ hiện tại */
export const DAN_DIEN_SHARE = 0.25;

/** Giây để luyện hóa đầy đan điền khi thiền. Trước T55 là 20, thầy chê nhanh quá không giống truyện */
export const THIEN_FULL_SEC = 40;
/** Thiền trong vòng linh tuyền thì nhanh gấp */
export const LINH_TUYEN_MUL = 2;
/** Đất linh khí mỏng (Hiểm Địa Tứ Lục): yêu thú cho thêm tu vi; thiền, hồi linh lực ngoài lúc đánh còn một nửa */
export const MONG = { exp: 1.15, khi: 0.5 } as const;
/** Quái đang để ý trong khoảng này thì không ngồi được */
export const THIEN_FOE_R = 160;
/** Vừa bị đánh trong bấy nhiêu giây thì không ngồi được */
export const THIEN_HURT_SEC = 3;

/** Xuất thân: nhân tu vi từ quái, nhân tốc độ thiền */
export const ORIGIN_RATE: Record<string, { kill: number; thien: number }> = {
  tien: { kill: 1, thien: 1 },
  ma: { kill: 1.15, thien: 0.7 },
  yeu: { kill: 1, thien: 1 },
};

/** Tỉ lệ rơi một món */
export const DROP_RATE = { thuong: 0.025, tinhAnh: 0.12 };
/** Trùm rơi chắc chắn bấy nhiêu món */
export const DROP_BOSS = 2;
/** Bấy nhiêu con liền không rơi thì con kế tiếp chắc chắn rơi */
export const DROP_PITY = 50;
/** Đi gần trong khoảng này thì món tự hút vào */
export const DROP_MAGNET_R = 60;

/** Mỗi mạch nuôi bằng món gì */
export const MACH_ITEM = { linh: 'yeuDan', the: 'tinhHuyet', hon: 'yeuHon' } as const;

export const ITEM_NAMES = { yeuDan: 'Yêu đan', tinhHuyet: 'Tinh huyết', yeuHon: 'Yêu hồn' };
export const ITEM_COLORS = { yeuDan: '#ffd36a', tinhHuyet: '#ff5a5a', yeuHon: '#b08cff' };

/** Mỗi tầng nâng bao nhiêu */
export const MACH_STEP = {
  linh: { atk: 0.025 },
  the: { max: 0.03, df: 0.03 },
  hon: { crit: 0.01, pen: 0.02, cooldownCut: 0.01 },
};
/** Giảm hồi chiêu tối đa cả thảy */
export const COOLDOWN_CAP = 0.4;

/** Giây để luyện một tầng */
export const REFINE_SEC = 3;
/** Mỗi tầng tốn bấy nhiêu món nhân bậc cảnh giới (Luyện Khí 3, Trúc Cơ 6) */
export const REFINE_ITEMS_PER_REALM = 3;
/** Trần tầng: 3 mỗi kỳ, thêm 5 mỗi đại cảnh giới đã qua */
export const MACH_CAP_PER_KY = 3;
export const MACH_CAP_PER_REALM = 5;
/** Mốc mở thiên phú */
export const THIEN_PHU_EVERY = 10;
