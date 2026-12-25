// Yêu thân của Yêu tu (T19, thêm Ưng tộc và Quy tộc ở T48): bốn chiêu riêng, đòn thường và nét riêng của từng bản thể. Chỉ dữ liệu.

export interface BeastKit {
  /** tên lúc hóa hình và tên đòn thường */
  ten: string;
  don: string;
  /** nét riêng, hiện ở màn tạo và trang Vũ kỹ */
  net: string;
  /** chiêu ô 1 tới ô 4 khi ở yêu hình; ô 4 là tuyệt kỹ */
  sk: string[];
  /** nhân công, thủ, tốc chạy, hồi lướt né khi ở yêu hình */
  atk: number;
  df: number;
  spd: number;
  luot: number;
  /** đòn thường: nhịp (giây), hệ số công, tầm, độ rộng, đẩy lùi */
  hit: { t: number; co: number; rg: number; arc: number; day: number };
  /** số tầng yêu độc mỗi đòn thường */
  doc?: number;
  /** cộng thẳng vào tỉ lệ bạo kích khi ở yêu hình (T48) */
  bao?: number;
  /** trúng đòn thì dội lại quanh mình bấy nhiêu phần công, cách nhau ít nhất YEU_PHAN.nghi giây (T48) */
  phan?: number;
}

export const YEU_THAN: Record<string, BeastKit> = {
  ho_ly: {
    ten: 'Linh hồ',
    don: 'Vuốt hồ',
    net: 'Nhanh và khéo: chạy nhanh, lướt né hồi nhanh gần gấp đôi.',
    sk: ['leap', 'yt_ao', 'yt_chau', 'yt_cuuvi'],
    atk: 1.15,
    df: 1.15,
    spd: 1.35,
    luot: 0.55,
    hit: { t: 0.32, co: 0.72, rg: 34, arc: 2, day: 40 },
  },
  ho: {
    ten: 'Mãnh hổ',
    don: 'Hổ trảo',
    net: 'Thân dày sức nặng: đỡ đòn tốt, vuốt chậm mà mạnh, đánh bật quái.',
    sk: ['yt_vo', 'yt_khieu', 'yt_trao', 'yt_nhac'],
    atk: 1.18,
    df: 1.7,
    spd: 1.15,
    luot: 1,
    hit: { t: 0.46, co: 1, rg: 38, arc: 2.4, day: 90 },
  },
  xa: {
    ten: 'Mãng xà',
    don: 'Quật đuôi',
    net: 'Uyển chuyển và độc: đánh xa hơn, mỗi đòn gieo yêu độc ăn mòn sinh lực.',
    sk: ['yt_quan', 'yt_doc', 'yt_nha', 'yt_van'],
    atk: 1.08,
    df: 1.2,
    spd: 1.25,
    luot: 0.8,
    hit: { t: 0.36, co: 0.62, rg: 52, arc: 1.5, day: 20 },
    doc: 1,
  },
  ung: {
    ten: 'Đại bằng',
    don: 'Ưng trảo',
    net: 'Nhanh nhất trong các tộc, vuốt sắc: thêm 15% bạo kích, bổ xuống từ trên cao.',
    sk: ['yt_bo', 'yt_loc', 'yt_vu', 'yt_thien'],
    atk: 1.12,
    df: 1.05,
    spd: 1.45,
    luot: 0.75,
    hit: { t: 0.3, co: 0.6, rg: 36, arc: 1.7, day: 16 },
    bao: 0.15,
  },
  quy: {
    ten: 'Huyền Quy',
    don: 'Giáp quyền',
    net: 'Chậm mà lì: đỡ đòn tốt nhất trong các tộc, bị đánh thì dội lại quanh mình.',
    sk: ['yt_mai', 'yt_dia', 'yt_phan', 'yt_huyen'],
    atk: 1.12,
    df: 2.1,
    spd: 1,
    luot: 1.2,
    hit: { t: 0.5, co: 1.05, rg: 36, arc: 2.6, day: 60 },
    phan: 0.6,
  },
};

/** Cảnh giới mở từng ô chiêu yêu thân: [đại cảnh giới, kỳ], đếm từ 1 */
export const YEU_MO: [number, number][] = [
  [1, 1],
  [1, 3],
  [1, 4],
  [2, 1],
];

/** Mỗi ô lấy linh căn thứ mấy của nhân vật */
export const YEU_CAN = [0, 1, 2, 0];

/** Yêu độc của Xà tộc: số tầng tối đa, thời gian, hệ số công mỗi tầng mỗi nửa giây */
export const YEU_DOC = { max: 5, sec: 4, co: 0.05 };

/** Phản đòn của Quy tộc: tầm dội và khoảng nghỉ giữa hai lần */
export const YEU_PHAN = { rg: 54, nghi: 0.5 };
