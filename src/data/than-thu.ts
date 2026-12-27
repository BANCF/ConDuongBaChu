// Bồi dưỡng linh thú (T84, docs/113): cấp, sao, chỉ số và chiêu của từng con, yêu kỹ học bằng Thú Ngữ Phiến. Chỉ dữ liệu và công thức gọn.
import type { ElementId } from '../types';
import type { ArtStat } from './cong-phap';
import type { LinhId } from './thu-cuoi';

/** Chỉ số thú thêm được cho chủ */
export type ThuStat = Extract<ArtStat, 'atk' | 'max' | 'df' | 'crit' | 'pen' | 'spd' | 'mp' | 'ls' | 'skill'>;

/** Dáng chiêu: khiên, chấn đất, vồ, ba vuốt, bổ nhào, cầu linh lực, hơi thở, mưa lửa */
export type ThuChieu = 'khien' | 'chan' | 'vo' | 'tram' | 'nhao' | 'cau' | 'tho' | 'mua';

export interface LinhLuc {
  /** hệ của con thú: màu đòn, màu chiêu */
  el: ElementId;
  /** đánh từ xa bằng cầu linh lực; không ghi là lại gần cào cắn */
  xa?: true;
  /** thêm cho chủ khi đang theo, ở hệ số 1 */
  st: Partial<Record<ThuStat, number>>;
  /** chiêu riêng: tên, câu tả ({v} là phần trăm lực), dáng, giãn cách giây, lực mỗi nhát, số nhát, khiên theo sinh lực của chủ */
  ch: { n: string; d: string; k: ThuChieu; cd: number; co: number; so: number; khien?: number };
}

export const LINH_LUC: Record<LinhId, LinhLuc> = {
  giap_quy: {
    el: 'moc',
    st: { max: 0.05, df: 0.08 },
    ch: {
      n: 'Bích Giáp Hộ Thân',
      d: 'Dựng khiên cho chủ bằng {k} sinh lực, giữ 6 giây.',
      k: 'khien',
      cd: 16,
      co: 0,
      so: 0,
      khien: 0.08,
    },
  },
  ngan_ho: {
    el: 'kim',
    st: { atk: 0.035, crit: 0.012 },
    ch: { n: 'Ngân Vân Phác', d: 'Nhảy vồ một con, {v} lực đánh, làm nó choáng.', k: 'vo', cd: 10, co: 1.6, so: 1 },
  },
  kim_dieu: {
    el: 'kim',
    st: { skill: 0.035, spd: 0.012 },
    ch: { n: 'Kim Vũ Tam Kích', d: 'Bổ nhào ba lần, mỗi lần {v} lực đánh.', k: 'nhao', cd: 10, co: 0.6, so: 3 },
  },
  lam_ho: {
    el: 'bang',
    xa: true,
    st: { mp: 0.08, skill: 0.03 },
    ch: { n: 'Tam Vĩ Lam Hỏa', d: 'Phóng ba đốm lửa lam, mỗi đốm {v} lực đánh và làm chậm.', k: 'cau', cd: 11, co: 0.55, so: 3 },
  },
  au_long: {
    el: 'moc',
    xa: true,
    st: { atk: 0.05, skill: 0.05 },
    ch: {
      n: 'Thanh Long Thổ Tức',
      d: 'Phun long tức năm nhịp thành luồng, mỗi nhịp {v} lực đánh.',
      k: 'tho',
      cd: 12,
      co: 0.6,
      so: 5,
    },
  },
  au_tuoc: {
    el: 'hoa',
    xa: true,
    st: { crit: 0.02, skill: 0.05 },
    ch: {
      n: 'Phần Thiên Hỏa Vũ',
      d: 'Gọi bảy đốm lửa rơi xuống bầy thú, mỗi đốm {v} lực đánh và gây cháy.',
      k: 'mua',
      cd: 12,
      co: 0.45,
      so: 7,
    },
  },
  au_quy: {
    el: 'thuy',
    st: { max: 0.08, df: 0.12 },
    ch: {
      n: 'Trấn Hải Địa Chấn',
      d: 'Dậm đất {v} lực đánh, làm chậm cả vòng, dựng khiên cho chủ bằng {k} sinh lực.',
      k: 'chan',
      cd: 14,
      co: 1.6,
      so: 1,
      khien: 0.1,
    },
  },
  au_ho: {
    el: 'kim',
    st: { atk: 0.05, pen: 0.04 },
    ch: {
      n: 'Canh Kim Tam Trảm',
      d: 'Lao vào cào ba vuốt, mỗi vuốt {v} lực đánh lên mọi con ở gần.',
      k: 'tram',
      cd: 11,
      co: 0.9,
      so: 3,
    },
  },
};

/** Đòn thường của thú: lực, giãn cách giây, tầm thấy kẻ địch tính từ chủ, tầm đứng đánh */
export const THU_DON = { co: 0.42, nhip: 1.6, tam: 230, gan: 24, xa: 96, vong: 74 } as const;

export const THU_CAP = {
  max: 60,
  /** trần theo cảnh giới của chủ: 4 cấp ở Luyện Khí sơ kỳ, mỗi kỳ thêm 2 */
  goc: 4,
  moiKy: 2,
  /** hạ một con được bấy nhiêu, nhân bậc cảnh giới của nó */
  ha: { thuong: 1, tinhAnh: 6, trum: 40 },
} as const;
/** Kinh nghiệm từ cấp này lên cấp sau */
export const capCan = (cap: number): number => Math.round(20 * cap ** 1.6);
/** Kinh nghiệm một món tạp vật theo phẩm */
export const anDuoc = (ph: number): number => 6 * 3 ** ph;

/** Từng nấc sao: cấp thú cần có, tinh thạch hệ nào cũng được, linh thạch, tỉ lệ thành. Xịt chỉ mất nguyên liệu, lần sau dễ hơn. */
export const THU_SAO: readonly { cap: number; da: number; coin: number; ti: number }[] = [
  { cap: 5, da: 4, coin: 400, ti: 1 },
  { cap: 12, da: 8, coin: 1500, ti: 0.8 },
  { cap: 20, da: 14, coin: 5000, ti: 0.65 },
  { cap: 30, da: 22, coin: 14000, ti: 0.5 },
  { cap: 42, da: 32, coin: 36000, ti: 0.35 },
  { cap: 55, da: 45, coin: 80000, ti: 0.25 },
];
export const SAO_XIT = 0.05;
/** Hệ số chỉ số và lực chiêu theo cấp và sao: cấp 1 chừng một nửa, cấp 60 đủ, mỗi sao thêm 12% */
export const heSoThu = (cap: number, sao: number): number => (0.5 + (0.5 * cap) / THU_CAP.max) * (1 + 0.12 * sao);

/** Yêu kỹ: hoặc thêm chỉ số cho chủ, hoặc đổi cách con thú đánh */
export interface YeuKy {
  n: string;
  /** {v} là phần trăm */
  d: string;
  st?: ThuStat;
  v: number;
}
export const YEU_KY = {
  cuong_cong: { n: 'Cường Công', d: 'Chủ thêm {v} công.', st: 'atk', v: 0.02 },
  hau_bi: { n: 'Hậu Bì', d: 'Chủ thêm {v} thủ.', st: 'df', v: 0.04 },
  truong_sinh: { n: 'Trường Sinh', d: 'Chủ thêm {v} sinh lực.', st: 'max', v: 0.025 },
  linh_muc: { n: 'Linh Mục', d: 'Chủ thêm {v} bạo kích.', st: 'crit', v: 0.008 },
  pha_giap: { n: 'Phá Giáp', d: 'Chủ thêm {v} xuyên giáp.', st: 'pen', v: 0.015 },
  tat_phong: { n: 'Tật Phong', d: 'Chủ chạy nhanh hơn {v}.', st: 'spd', v: 0.012 },
  linh_tuyen: { n: 'Linh Tuyền', d: 'Chủ hồi linh lực nhanh hơn {v}.', st: 'mp', v: 0.04 },
  thon_phe: { n: 'Thôn Phệ', d: 'Chủ thêm {v} hút sinh lực.', st: 'ls', v: 0.002 },
  lien_kich: { n: 'Liên Kích', d: 'Đòn thường của thú có {v} cơ hội đánh liền hai lần.', v: 0.2 },
  cuong_no: { n: 'Cuồng Nộ', d: 'Chủ còn dưới nửa sinh lực thì thú đánh đau hơn {v}.', v: 0.25 },
  nhanh_tri: { n: 'Nhanh Trí', d: 'Chiêu của thú hồi nhanh hơn {v}.', v: 0.1 },
  ho_chu: { n: 'Hộ Chủ', d: 'Chủ còn dưới 30% sinh lực thì thú dựng khiên {v} sinh lực, 40 giây một lần.', v: 0.07 },
} as const satisfies Record<string, YeuKy>;
export type YeuKyId = keyof typeof YEU_KY;
export const YEU_KY_IDS = Object.keys(YEU_KY) as YeuKyId[];

/** Bậc yêu kỹ: tên, màu, nhân, tỉ lệ ra */
export const KY_BAC = [
  { n: 'Phàm', c: '#7fb8e8', k: 1, ti: 0.7 },
  { n: 'Linh', c: '#c08cff', k: 1.6, ti: 0.25 },
  { n: 'Thần', c: '#ffb84a', k: 2.4, ti: 0.05 },
] as const;
/** Mở thêm ô yêu kỹ ở các mốc sao này, ô đầu có sẵn */
export const KY_O_SAO = [0, 2, 4, 6] as const;

/** Vật phẩm học yêu kỹ: tinh anh và trùm để lại, hoặc đổi Duyên Ngọc */
export const PHIEN = {
  n: 'Thú Ngữ Phiến',
  ic: 'i/trophies14',
  c: '#9fe0c8',
  gia: 20,
  roi: { thuong: 0, tinhAnh: 0.04, trum: 1 },
} as const;
