// Dị vật thiên địa (T58, docs/86): tám dị vật để săn rồi luyện hóa, mỗi hệ một thứ, mỗi thứ ở một khu. Chỉ dữ liệu.
// Tên và hình tự đặt; Dị Hỏa Bảng ở cuối ghi theo truyện (docs/45).
import type { ElementId, QuaiSpec, ZoneId } from '../types';
import type { LordKit } from './chua-vung';
import type { PassiveCapDef, PhuNoiTai } from './trang-bi';

export const DI_IDS = ['di_bang', 'di_hoa', 'di_thuy', 'di_moc', 'di_tho', 'di_kim', 'di_loi', 'di_phong'] as const;
export type DiId = (typeof DI_IDS)[number];

/** Sổ dị vật của nhân vật: dấu vết đang lần theo, tinh hoa đang giữ, tầng đã luyện, thứ đang mang trong người */
export interface SoDiVat {
  dau: Partial<Record<DiId, number>>;
  phan: Partial<Record<DiId, number>>;
  tang: Partial<Record<DiId, number>>;
  dung: DiId | null;
}

export interface DiDef {
  n: string;
  el: ElementId;
  ic: string;
  zone: ZoneId;
  /** cảnh giới, kỳ thấp nhất của hình hóa; người cao hơn thì nó theo người */
  rs: [number, number];
  /** những chỗ có thể hiện dị tượng, đều rộng và xa cổng, xa bãi quái */
  cho: [number, number][];
  d: string;
  /** câu báo khi dị tượng hiện ra */
  hien: string;
  /** giá một phần tinh hoa ở Đa Bảo Các, tính bằng linh thạch Hạ phẩm */
  gia: number;
}

/** Lần dấu vết: hạ quái trong đúng khu; đủ `can` thì dị tượng hiện. Hóa hình rồi mà để thua thì chỉ còn `giu` phần dấu vết. */
export const DI_SAN = { can: 60, diem: { thuong: 1, tinhAnh: 6, trum: 12 }, giu: 0.5, gan: 92, bao: [0.25, 0.5, 0.75] } as const;

/** Luyện hóa: từng tầng cần [phần tinh hoa, tinh thạch cùng hệ] */
export const DI_LUYEN: readonly [number, number][] = [
  [1, 0],
  [1, 4],
  [2, 8],
  [3, 12],
  [4, 16],
];
/** Theo tầng: phần sức của công năng, và sát thương cùng hệ cộng thêm */
export const DI_SUC = [0.6, 0.7, 0.8, 0.9, 1] as const;
export const DI_HE = [0.04, 0.05, 0.06, 0.08, 0.1] as const;
/** Hợp linh căn thì công năng mạnh thêm */
export const DI_HOP = 0.15;

export const DI_VAT: Record<DiId, DiDef> = {
  di_bang: {
    n: 'Vạn Cổ Hàn Tủy',
    el: 'bang',
    ic: 'i/bang_hoa',
    zone: 'bt_vuc',
    rs: [2, 4],
    cho: [
      [760, 320],
      [500, 320],
      [280, 720],
    ],
    d: 'Tủy lạnh đọng dưới đáy băng uyên từ thuở chưa có nắng, chạm vào thì hơi thở cũng hóa sương.',
    hien: 'Đáy vực có thứ gì đang thở ra sương',
    gia: 3000,
  },
  di_hoa: {
    n: 'Xích Tủy Địa Viêm',
    el: 'hoa',
    ic: 'i/ngoc_huyet',
    zone: 'hs_nguc',
    rs: [2, 4],
    cho: [
      [380, 440],
      [760, 400],
      [480, 740],
    ],
    d: 'Lửa sinh trong tủy đá dưới lớp dung nham, cháy âm ỉ không cần củi, càng đè càng bùng.',
    hien: 'Dung nham nứt ra một khe lửa đỏ thẫm',
    gia: 3000,
  },
  di_thuy: {
    n: 'Minh Hà Trọng Thủy',
    el: 'thuy',
    ic: 'i/pearl',
    zone: 'hc_uyen',
    rs: [2, 4],
    cho: [
      [300, 520],
      [840, 640],
      [440, 720],
    ],
    d: 'Một giọt nặng bằng cả hồ nước, rơi xuống thì đá lún, bè chìm, cá cũng không bơi nổi.',
    hien: 'Nước quanh vực bỗng chìm xuống một chỗ',
    gia: 3000,
  },
  di_moc: {
    n: 'Khô Vinh Mộc Tâm',
    el: 'moc',
    ic: 'i/leaves',
    zone: 'un_mo',
    rs: [2, 4],
    cho: [
      [240, 320],
      [540, 640],
      [800, 660],
    ],
    d: 'Lõi của cái cây mọc trên vạn nấm mồ, nửa thân chết khô, nửa thân lúc nào cũng nảy lộc.',
    hien: 'Giữa đám mộ có cành khô vừa nảy lộc',
    gia: 3000,
  },
  di_tho: {
    n: 'Táng Cốt Mẫu Thổ',
    el: 'tho',
    ic: 'i/yeu_cot',
    zone: 'tl_cot',
    rs: [3, 3],
    cho: [
      [280, 740],
      [700, 300],
      [880, 600],
    ],
    d: 'Đất ủ xương nghìn trận, nắm trong tay thấy ấm, ném xuống đâu thì chỗ đó mọc thành gò.',
    hien: 'Mặt đường cổ phồng lên như có người trở mình',
    gia: 7000,
  },
  di_kim: {
    n: 'Thái Bạch Canh Kim',
    el: 'kim',
    ic: 'i/sao_kim',
    zone: 'tl_dai',
    rs: [3, 4],
    cho: [
      [480, 240],
      [720, 240],
      [260, 740],
    ],
    d: 'Mảnh kim khí rơi từ sao Thái Bạch, tự mài mình qua nghìn năm gió nên không cạnh nào cùn.',
    hien: 'Trên đài đá có ánh thép tự ngân lên',
    gia: 7000,
  },
  di_loi: {
    n: 'Thanh Tiêu Lôi Tương',
    el: 'loi',
    ic: 'i/thunder',
    zone: 'pc_loi',
    rs: [4, 3],
    cho: [
      [1060, 520],
      [620, 320],
      [620, 860],
    ],
    d: 'Sét đánh mãi vào một chỗ thì đặc lại thành thứ nước sáng, đựng vào bình nào bình ấy nổ.',
    hien: 'Hồ sét đặc lại thành một dòng sáng',
    gia: 14000,
  },
  di_phong: {
    n: 'Vô Thanh Phong Tủy',
    el: 'phong',
    ic: 'i/wind',
    zone: 'pc_nhai',
    rs: [4, 4],
    cho: [
      [500, 300],
      [740, 260],
      [300, 540],
    ],
    d: 'Phần lõi nằm giữa cơn gió, không tiếng động, người bị nó lướt qua một lúc sau mới thấy đau.',
    hien: 'Gió trên vách bỗng im bặt',
    gia: 14000,
  },
};

/** Công năng khi mang trong người: khuôn hai nhịp như kỳ trân (docs/85), số ghi ở đây là của tầng 5 */
export const PASSIVES_DI = {
  di_bang: {
    n: 'Hàn Tủy Ngưng Uyên',
    when: 'chieu',
    v: 0.28,
    cd: 6,
    d: 'Tung chiêu thì băng uyên mở dưới chân quái 4 giây, mỗi nửa giây gây {v} công, rồi vỡ ra gây {w} công.',
    khuon: { k: 'vung', he: 'bang', n: 8, r: 52, l: 4, h: 'bang', tt: { cham: 1.5 } },
    phu: { v: 0.8, cho: 3.6, khuon: { k: 'no', he: 'bang', r: 50, h: 'bang', tt: { cham: 2 } } },
  },
  di_hoa: {
    n: 'Địa Viêm Phún Trào',
    when: 'chieu',
    v: 0.5,
    cd: 5,
    d: 'Tung chiêu thì ba cột lửa đội đất lên, mỗi cột gây {v} công và đốt, rồi nổ thêm {w} công. Nghỉ 5 giây.',
    khuon: { k: 'roi', he: 'hoa', n: 3, r: 32, h: 'lua', tt: { dot: 4 } },
    phu: { v: 0.8, cho: 0.5, khuon: { k: 'no', he: 'hoa', r: 50, h: 'lua', tt: { dot: 4 } } },
  },
  di_thuy: {
    n: 'Trọng Thủy Trầm Thân',
    when: 'chieu',
    v: 2,
    cd: 7,
    d: 'Tung chiêu thì nước nặng kéo quái lại, đè xuống gây {v} công, đòn phải chịu nhẹ đi {w} 4 giây. Nghỉ 7 giây.',
    khuon: { k: 'hut', he: 'thuy', r: 90, h: 'nuoc', tt: { cham: 2 } },
    phu: { v: 0.1, khuon: { k: 'giam', he: 'thuy', l: 4 } },
  },
  di_moc: {
    n: 'Khô Vinh Luân Chuyển',
    when: 'biDanh',
    v: 0.05,
    cd: 8,
    d: 'Bị đánh thì phần khô nảy lộc, hồi {v} sinh lực trong 3 giây, gai trồi quanh người gây {w} công. Nghỉ 8 giây.',
    khuon: { k: 'hoi', he: 'moc', l: 3 },
    phu: { v: 1.4, cho: 0.2, khuon: { k: 'song', he: 'moc', n: 1, r: 82, h: 'la', tt: { cham: 2 } } },
  },
  di_tho: {
    n: 'Mẫu Thổ Hộ Cốt',
    when: 'biDanh',
    v: 0.08,
    cd: 9,
    d: 'Bị đánh thì đất ủ quanh người thành khiên {v} sinh lực, đất trồi hất văng quái, gây {w} công. Nghỉ 9 giây.',
    khuon: { k: 'khien', he: 'tho', l: 5 },
    phu: { v: 1.2, cho: 0.15, khuon: { k: 'song', he: 'tho', n: 1, r: 84, h: 'da', tt: { day: 110 } } },
  },
  di_kim: {
    n: 'Canh Kim Liệt Giáp',
    when: 'bao',
    v: 0.3,
    cd: 2.5,
    d: 'Bạo kích thả ba mảnh kim tự tìm quái, mỗi mảnh {v} công, mục tiêu nhận thêm {w} sát thương 4 giây.',
    khuon: { k: 'bay', he: 'kim', n: 3, h: 'kiem' },
    phu: { v: 0.05, khuon: { k: 'an', he: 'kim', l: 4, h: 'sao' } },
  },
  di_loi: {
    n: 'Lôi Tương Dẫn Mạch',
    when: 'bao',
    v: 0.32,
    cd: 2.5,
    d: 'Bạo kích dẫn sét chuyền qua bốn con, mỗi con {v} công, rồi hai tia giáng xuống, mỗi tia {w} công.',
    khuon: { k: 'xich', he: 'loi', n: 4, r: 150, h: 'set' },
    phu: { v: 0.35, cho: 0.35, khuon: { k: 'roi', he: 'loi', n: 2, r: 28, h: 'set' } },
  },
  di_phong: {
    n: 'Phong Tủy Vô Ngân',
    when: 'luot',
    v: 0.8,
    cd: 5,
    d: 'Lướt xong thả ba lưỡi gió xòe ra, mỗi lưỡi gây {v} công, chạy nhanh thêm {w} trong 3 giây. Nghỉ 5 giây.',
    khuon: { k: 'lao', he: 'phong', n: 3, r: 200, goc: 40, h: 'trang' },
    phu: { v: 0.2, khuon: { k: 'nhanh', he: 'phong', l: 3 } },
  },
} satisfies Record<DiId, PassiveCapDef & { phu: PhuNoiTai }>;

/** Lối đánh của tám hình hóa, ghép từ bộ đòn chúa vùng (docs/42) */
export const LORDS_DI: Record<DiId, LordKit> = {
  di_bang: { el: 'bang', c: '#c4f0ff', moves: ['gom', 'xoay', 'theo', 'hoa'], every: 1.3, gian: 'sương đông thành gai' },
  di_hoa: { el: 'hoa', c: '#ff8a4a', moves: ['mua', 'dam', 'lao', 'theo'], every: 1.4, lua: true, gian: 'lửa trong tủy bùng ra' },
  di_thuy: { el: 'thuy', c: '#6fa8ff', moves: ['gom', 'theo', 'giat', 'dam'], every: 1.25, gian: 'nước nặng trĩu xuống' },
  di_moc: {
    el: 'moc',
    c: '#b8e08a',
    moves: ['luoi', 'mua', 'tu', 'theo'],
    every: 1.5,
    rot: 'doc',
    gian: 'cành khô đâm lộc tua tủa',
  },
  di_tho: { el: 'tho', c: '#e0b880', moves: ['dam', 'gom', 'theo', 'tu'], every: 1.5, gian: 'xương trong đất trồi lên' },
  di_kim: { el: 'kim', c: '#fff0b8', moves: ['lao', 'quet', 'xoay', 'theo'], every: 1.3, gian: 'cạnh nào cũng sáng lên' },
  di_loi: { el: 'loi', c: '#c4b0ff', moves: ['sao', 'xoay', 'luoi', 'theo'], every: 1.3, gian: 'dòng sét sôi trào' },
  di_phong: { el: 'phong', c: '#d0ffe8', moves: ['giat', 'lao', 'sao', 'quet'], every: 1.3, gian: 'gió đổi chiều không báo' },
};

/** Hình hóa của dị vật. Đang mượn hình có sẵn, nhuộm màu; tranh riêng vẽ sau */
export const QUAI_DI: Record<DiId, QuaiSpec> = {
  di_bang: {
    name: 'Hàn Tủy Hóa Hình',
    sprite: 'ho',
    base: 'truc',
    hpMul: 47,
    atMul: 4.65,
    spMul: 0.95,
    r: 20,
    tv: 16,
    countAs: 'di_bang',
    shadowS: 1.9,
    headH: 84,
    elite: true,
    khungB: true,
    tint: '#bfeaff',
  },
  di_hoa: {
    name: 'Địa Viêm Hóa Hình',
    sprite: 'tuoc',
    base: 'truc',
    hpMul: 44,
    atMul: 4,
    spMul: 0.95,
    r: 20,
    tv: 16,
    countAs: 'di_hoa',
    shadowS: 1.8,
    headH: 88,
    elite: true,
    khungB: true,
    tint: '#ffb488',
  },
  di_thuy: {
    name: 'Trọng Thủy Hóa Hình',
    sprite: 'quy',
    base: 'truc',
    hpMul: 56,
    atMul: 5.8,
    spMul: 0.85,
    r: 22,
    tv: 16,
    countAs: 'di_thuy',
    shadowS: 2,
    headH: 80,
    elite: true,
    khungB: true,
    tint: '#86b4ff',
  },
  di_moc: {
    name: 'Mộc Tâm Hóa Hình',
    sprite: 'tree',
    base: 'truc',
    hpMul: 44,
    atMul: 3.85,
    spMul: 0.7,
    r: 20,
    tv: 16,
    countAs: 'di_moc',
    shadowS: 2,
    headH: 88,
    elite: true,
    tint: '#cdeaa0',
    scale: 2.1,
  },
  di_tho: {
    name: 'Mẫu Thổ Hóa Hình',
    sprite: 'golem',
    base: 'truc',
    hpMul: 42,
    atMul: 4.1,
    spMul: 0.75,
    r: 20,
    tv: 20,
    countAs: 'di_tho',
    shadowS: 1.9,
    headH: 82,
    elite: true,
    tint: '#e6c79a',
    scale: 2.1,
  },
  di_kim: {
    name: 'Canh Kim Hóa Hình',
    sprite: 'mantis',
    base: 'truc',
    hpMul: 42,
    atMul: 4.35,
    spMul: 1,
    r: 18,
    tv: 20,
    countAs: 'di_kim',
    shadowS: 1.8,
    headH: 78,
    elite: true,
    tint: '#fff2c4',
    scale: 2.1,
  },
  di_loi: {
    name: 'Lôi Tương Hóa Hình',
    sprite: 'long',
    base: 'truc',
    hpMul: 50,
    atMul: 4.5,
    spMul: 0.9,
    r: 20,
    tv: 24,
    countAs: 'di_loi',
    shadowS: 1.9,
    headH: 86,
    elite: true,
    khungB: true,
    tint: '#cdbcff',
  },
  di_phong: {
    name: 'Phong Tủy Hóa Hình',
    sprite: 'fox',
    base: 'truc',
    hpMul: 50,
    atMul: 5,
    spMul: 1.1,
    r: 18,
    tv: 24,
    countAs: 'di_phong',
    shadowS: 1.8,
    headH: 74,
    elite: true,
    tint: '#dcfff0',
    scale: 2.2,
  },
};

/** Dị Hỏa Bảng: mười hai loại dị hỏa đã rõ tên trong truyện, [hạng, tên, đặc tính]. Chỉ để đọc, không săn được. */
export const DI_HOA_BANG: readonly [number, string, string][] = [
  [3, 'Phần Lực Thiêu Linh Viêm', 'thiêu đốt linh lực'],
  [4, 'Huyết Cốt Cơ Viêm', 'khung xương bằng lửa, đốt máu'],
  [5, 'Kim Ô Hư Hỏa', 'mang hình Kim Ô'],
  [6, 'Bát Hoang Hoành Thiên Viêm', 'nhanh và lan rộng'],
  [7, 'U Minh Quỷ Hỏa', 'sinh ảo giác'],
  [8, 'Xích Luyện Hỏa Xà', 'quấn lấy mà trói'],
  [9, 'Tử Tâm Phần Không Viêm', 'đốt cả không gian'],
  [10, 'Đỉnh Thiên Diễm', 'hình đỉnh, hợp luyện đan'],
  [11, 'Nham Tượng Trọng Viêm', 'nặng như núi đè'],
  [12, 'Vạn Thú Mộ Hỏa', 'hóa hình muôn thú'],
  [13, 'Nộ Lôi Cương Hỏa', 'lửa mang theo sấm'],
  [15, 'Quy Hải Diễm', 'chưa rõ công dụng'],
];
