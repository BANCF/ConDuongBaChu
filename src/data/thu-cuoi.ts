// Tọa kỵ và linh thú theo người (T59, docs/87): tên, bậc, hai đường có được (cày đủ duyên hoặc đổi Duyên Ngọc), công năng. Chỉ dữ liệu.
// Tọa kỵ không thêm sức đánh; linh thú thì có, theo cấp và sao (T84, data/than-thu.ts). Bậc và màu bậc dùng chung với ngoại trang (NT_PHAM).
import type { RegionId } from '../types';
import type { YeuKyId } from './than-thu';

export const THU_KY_IDS = ['o_van', 'bach_kiem', 'tuyet_ung', 'viem_lan', 'thien_ma', 'tu_su', 'bang_con'] as const;
export const THU_LINH_IDS = ['giap_quy', 'ngan_ho', 'kim_dieu', 'lam_ho', 'au_long', 'au_tuoc', 'au_quy', 'au_ho'] as const;
export const THU_IDS = [...THU_KY_IDS, ...THU_LINH_IDS] as const;
export type ThuId = (typeof THU_IDS)[number];
export type LinhId = (typeof THU_LINH_IDS)[number];

/** Công năng của linh thú: hút đồ rơi xa hơn, thêm linh thạch rơi, ngồi thiền nhanh hơn, ngoài trận hồi sinh lực nhanh hơn */
export type ThuPhuc = 'nhat' | 'thach' | 'thien' | 'hoi';

/** Một yêu kỹ thú đang giữ: mã, bậc 0 tới 2, 1 là đang khóa */
export type KyGiu = [YeuKyId, number, 0 | 1];
/** Một linh thú đang nuôi (T84): cấp, kinh nghiệm trong cấp, sao, số lần xịt ở nấc sao này, yêu kỹ */
export interface NuoiThu {
  cap: number;
  exp: number;
  sao: number;
  xit: number;
  ky: KyGiu[];
}

/** Sổ thú của nhân vật: con đã ký khế ước, duyên đang gom với từng con, tọa kỵ và linh thú đang chọn, đang muốn cưỡi hay không,
 * linh thú đang nuôi và số Thú Ngữ Phiến (T84) */
export interface SoThu {
  co: ThuId[];
  duyen: Partial<Record<ThuId, number>>;
  ky: ThuId | null;
  linh: LinhId | null;
  cuoi: boolean;
  nuoi: Partial<Record<LinhId, NuoiThu>>;
  phien: number;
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
    d: 'Cá côn ngủ dưới biển Bắc Minh, đầu mọc sừng băng, lưng phủ sương, vây đã mọc lông vũ, chờ ngày hóa đại bằng.',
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
  au_long: {
    loai: 'linh',
    n: 'Thanh Lân Ấu Long',
    ic: 'm/thu_au_long',
    d: 'Rồng con vảy xanh, sừng mới nhú, thở ra toàn sinh khí của rừng già.',
    ph: 4,
    gia: 0,
    can: 0,
    le: 0,
    nap: true,
    phuc: ['thien', 0.18],
  },
  au_tuoc: {
    loai: 'linh',
    n: 'Phần Thiên Ấu Tước',
    ic: 'm/thu_au_tuoc',
    d: 'Chim lửa mới thay lông, đậu đâu cỏ chỗ ấy ấm lên.',
    ph: 4,
    gia: 0,
    can: 0,
    le: 0,
    nap: true,
    phuc: ['nhat', 2],
  },
  au_quy: {
    loai: 'linh',
    n: 'Trấn Hải Ấu Quy',
    ic: 'm/thu_au_quy',
    d: 'Rùa con mai đen, đuôi là một con rắn lam luôn thức canh phía sau.',
    ph: 4,
    gia: 0,
    can: 0,
    le: 0,
    nap: true,
    phuc: ['hoi', 0.75],
  },
  au_ho: {
    loai: 'linh',
    n: 'Canh Kim Ấu Hổ',
    ic: 'm/thu_au_ho',
    d: 'Hổ con vằn vàng, vuốt sắc như thép, thấy kẻ mạnh lại càng hăng.',
    ph: 4,
    gia: 0,
    can: 0,
    le: 0,
    nap: true,
    phuc: ['thach', 0.18],
  },
};

/** Câu nói công năng, {v} là phần trăm */
export const THU_PHUC: Record<ThuPhuc, string> = {
  nhat: 'Đồ rơi tự bay về từ xa hơn {v}%.',
  thach: 'Yêu thú rơi thêm {v}% linh thạch.',
  thien: 'Ngồi thiền hút linh khí nhanh hơn {v}%.',
  hoi: 'Ngoài trận hồi sinh lực nhanh hơn {v}%.',
};
