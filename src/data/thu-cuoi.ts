// Tọa kỵ và linh thú theo người (T59, docs/87): tên, bậc, hai đường có được (cày đủ duyên hoặc đổi Duyên Ngọc), công năng. Chỉ dữ liệu.
// Không con nào thêm sức đánh hay sức đỡ. Bậc và màu bậc dùng chung với ngoại trang (NT_PHAM).
import type { RegionId } from '../types';

export const THU_KY_IDS = ['o_van', 'bach_kiem', 'tuyet_ung', 'viem_lan', 'thien_ma', 'tu_su', 'bang_con'] as const;
export const THU_LINH_IDS = ['giap_quy', 'ngan_ho', 'kim_dieu', 'lam_ho'] as const;
export const THU_IDS = [...THU_KY_IDS, ...THU_LINH_IDS] as const;
export type ThuId = (typeof THU_IDS)[number];

/** Công năng của linh thú: hút đồ rơi xa hơn, thêm linh thạch rơi, ngồi thiền nhanh hơn, ngoài trận hồi sinh lực nhanh hơn */
export type ThuPhuc = 'nhat' | 'thach' | 'thien' | 'hoi';

/** Sổ thú của nhân vật: con đã ký khế ước, duyên đang gom với từng con, tọa kỵ và linh thú đang chọn, đang muốn cưỡi hay không */
export interface SoThu {
  co: ThuId[];
  duyen: Partial<Record<ThuId, number>>;
  ky: ThuId | null;
  linh: ThuId | null;
  cuoi: boolean;
}

export interface ThuDef {
  loai: 'ky' | 'linh';
  n: string;
  ic: string;
  /** một câu về con thú */
  d: string;
  /** bậc 0 tới 4, theo NT_PHAM */
  ph: number;
  /** đường đổi: Duyên Ngọc */
  gia: number;
  /** đường cày: đủ bấy nhiêu duyên thì ký được, và lễ ký tốn bấy nhiêu linh thạch */
  can: number;
  le: number;
  /** gom duyên bằng cách hạ yêu thú ở đại lục nào; trống là đâu cũng được */
  dat?: RegionId;
  /** tọa kỵ: chạy nhanh thêm bao nhiêu phần */
  toc?: number;
  /** chỉ có qua cửa nạp: không gom duyên, không đổi ngọc (giá, duyên, lễ để 0) */
  nap?: true;
  /** linh thú: công năng và mức */
  phuc?: [ThuPhuc, number];
}

/** Hạ một con được bấy nhiêu duyên; báo tin ở các mốc này */
export const THU_DUYEN = { diem: { thuong: 1, tinhAnh: 5, trum: 15 }, bao: [0.25, 0.5, 0.75, 1] } as const;
/** Yên bấy nhiêu giây thì tự lên lưng thú; bấm nút thì lên ngay */
export const CUOI_YEN = 1.6;

export const THU: Record<ThuId, ThuDef> = {
  o_van: {
    loai: 'ky',
    n: 'Ô Vân Mã',
    ic: 'm/thu_o_van',
    d: 'Ngựa đen bờm tím, dai sức, quen đường núi.',
    ph: 0,
    gia: 160,
    can: 300,
    le: 400,
    toc: 0.25,
  },
  bach_kiem: {
    loai: 'ky',
    n: 'Bạch Kiếm Mã',
    ic: 'm/thu_bach_kiem',
    d: 'Ngựa trắng, trán mọc sừng sắc như kiếm.',
    ph: 1,
    gia: 380,
    can: 900,
    le: 1500,
    dat: 'truc',
    toc: 0.3,
  },
  tuyet_ung: {
    loai: 'ky',
    n: 'Phong Tuyết Ưng',
    ic: 'm/thu_tuyet_ung',
    d: 'Ưng lớn của xứ băng, đội tuần tra hay cưỡi.',
    ph: 2,
    gia: 680,
    can: 1800,
    le: 4000,
    dat: 'tuyet',
    toc: 0.35,
  },
  viem_lan: {
    loai: 'ky',
    n: 'Viêm Lân Câu',
    ic: 'm/thu_viem_lan',
    d: 'Con lai giữa lân và ngựa, vảy đỏ, bờm cháy như lửa.',
    ph: 3,
    gia: 980,
    can: 2800,
    le: 9000,
    dat: 'viem',
    toc: 0.4,
  },
  thien_ma: {
    loai: 'ky',
    n: 'Đạp Tuyết Thiên Mã',
    ic: 'm/thu_thien_ma',
    d: 'Thiên mã trắng như ngọc, cánh phủ lông vũ.',
    ph: 3,
    gia: 1080,
    can: 3200,
    le: 10000,
    dat: 'giua',
    toc: 0.4,
  },
  tu_su: {
    loai: 'ky',
    n: 'Tử Dực Sư Vương',
    ic: 'm/thu_tu_su',
    d: 'Sư vương bờm tím, lưng mọc đôi cánh đại bằng.',
    ph: 4,
    gia: 1680,
    can: 5000,
    le: 20000,
    dat: 'troi',
    toc: 0.45,
  },
  bang_con: {
    loai: 'ky',
    n: 'Bắc Minh Băng Côn',
    ic: 'm/thu_bang_con',
    d: 'Cá côn ngủ dưới biển Bắc Minh, lưng kết giáp băng in hình Bắc Đẩu, vây đã mọc lông vũ, chờ ngày hóa đại bằng.',
    ph: 4,
    gia: 0,
    can: 0,
    le: 0,
    nap: true,
    toc: 0.5,
  },
  giap_quy: {
    loai: 'linh',
    n: 'Bích Giáp Quy',
    ic: 'm/thu_giap_quy',
    d: 'Rùa con mai ngọc, đi chậm mà chưa lạc chủ bao giờ.',
    ph: 1,
    gia: 320,
    can: 800,
    le: 1200,
    dat: 'dao',
    phuc: ['hoi', 0.5],
  },
  ngan_ho: {
    loai: 'linh',
    n: 'Ngân Vân Hổ',
    ic: 'm/thu_ngan_ho',
    d: 'Hổ con lông bạc, thấy linh thạch là chạy tới tha về.',
    ph: 2,
    gia: 560,
    can: 1600,
    le: 3500,
    dat: 'tuyet',
    phuc: ['thach', 0.12],
  },
  kim_dieu: {
    loai: 'linh',
    n: 'Tiểu Kim Điêu',
    ic: 'm/thu_kim_dieu',
    d: 'Điêu con cánh vàng, mắt tinh, không bỏ sót món nào.',
    ph: 2,
    gia: 560,
    can: 1600,
    le: 3500,
    dat: 'viem',
    phuc: ['nhat', 1.5],
  },
  lam_ho: {
    loai: 'linh',
    n: 'Lam Vĩ Hồ',
    ic: 'm/thu_lam_ho',
    d: 'Hồ ba đuôi chót lam, nằm cạnh thì linh khí tự tụ về.',
    ph: 3,
    gia: 860,
    can: 2600,
    le: 8000,
    dat: 'truc',
    phuc: ['thien', 0.12],
  },
};

/** Câu nói công năng, {v} là phần trăm */
export const THU_PHUC: Record<ThuPhuc, string> = {
  nhat: 'Đồ rơi tự bay về từ xa hơn {v}%.',
  thach: 'Yêu thú rơi thêm {v}% linh thạch.',
  thien: 'Ngồi thiền hút linh khí nhanh hơn {v}%.',
  hoi: 'Ngoài trận hồi sinh lực nhanh hơn {v}%.',
};
