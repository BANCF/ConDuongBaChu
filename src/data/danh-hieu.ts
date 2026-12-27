// Danh hiệu có sức (T108, docs/115): mười bốn danh hiệu mới theo mốc tu hành, và sức của mọi danh hiệu. Chỉ dữ liệu.
import type { CtChiSo } from './cong-tich';
import type { ArtStat } from './cong-phap';
import type { NtDef } from './ngoai-trang';

/** Danh hiệu tự trao khi thước đo của Sổ công tích chạm mốc */
export const HIEU_MOI: Record<string, NtDef> = {
  hieu_truc_co: {
    n: 'Trúc Cơ Tu Sĩ',
    o: 'hieu',
    d: 'Đắp xong nền đạo, từ nay mới tính là người tu hành.',
    ph: 0,
    nguon: 'Bước vào Trúc Cơ',
    c: '#d6ecc4',
  },
  hieu_kim_dan: {
    n: 'Kim Đan Chân Nhân',
    o: 'hieu',
    d: 'Một viên kim đan trong bụng, sống lâu hơn cây tùng già.',
    ph: 1,
    nguon: 'Bước vào Kim Đan',
    c: '#ffe08a',
  },
  hieu_nguyen_anh: {
    n: 'Nguyên Anh Lão Quái',
    o: 'hieu',
    d: 'Đan vỡ thành anh, kẻ nhỏ gặp phải cúi đầu.',
    ph: 2,
    nguon: 'Bước vào Nguyên Anh',
    c: '#a6e4ff',
  },
  hieu_hoa_than: {
    n: 'Hóa Thần Đại Năng',
    o: 'hieu',
    d: 'Thần thức phủ trăm dặm, đứng yên mà thấy hết.',
    ph: 2,
    nguon: 'Bước vào Hóa Thần',
    c: '#c4b8ff',
  },
  hieu_luyen_hu: {
    n: 'Luyện Hư Tôn Chủ',
    o: 'hieu',
    d: 'Bước một bước qua hư không, đất trời nhường lối.',
    ph: 3,
    nguon: 'Bước vào Luyện Hư',
    c: '#9db4ff',
  },
  hieu_hop_the: {
    n: 'Hợp Thể Cự Phách',
    o: 'hieu',
    d: 'Thân với đạo hợp làm một, giơ tay là núi lở.',
    ph: 3,
    nguon: 'Bước vào Hợp Thể',
    c: '#ffb488',
  },
  hieu_do_kiep: {
    n: 'Kiếp Lôi Hành Giả',
    o: 'hieu',
    d: 'Đi giữa kiếp lôi như đi dạo dưới mưa.',
    ph: 4,
    nguon: 'Bước vào Độ Kiếp',
    c: '#ffef9a',
  },
  hieu_than_binh: {
    n: 'Chủ Nhân Thần Binh',
    o: 'hieu',
    d: 'Dám đập tới cùng, và món đồ vẫn còn nguyên.',
    ph: 4,
    nguon: 'Cường hóa một món tới +15',
    c: '#ff8f6a',
  },
  hieu_van_phap: {
    n: 'Vạn Pháp Quy Tâm',
    o: 'hieu',
    d: 'Mười vũ kỹ luyện tới Viên mãn, chiêu nào cũng là một.',
    ph: 3,
    nguon: 'Mười vũ kỹ đạt Viên mãn',
    c: '#d8a8ff',
  },
  hieu_thong_mach: {
    n: 'Bách Mạch Câu Thông',
    o: 'hieu',
    d: 'Khí chạy khắp người không vướng chỗ nào.',
    ph: 3,
    nguon: 'Ba mạch cộng lại một trăm tầng',
    c: '#8ff0c0',
  },
  hieu_ngu_thu: {
    n: 'Ngự Thú Sư',
    o: 'hieu',
    d: 'Bốn linh thú cùng chịu theo một người.',
    ph: 2,
    nguon: 'Ký khế ước bốn linh thú',
    c: '#b6f08a',
  },
  hieu_dang_dinh: {
    n: 'Kẻ Đứng Trên Tháp',
    o: 'hieu',
    d: 'Ba mươi tầng hỏi lòng, tầng nào cũng trả lời được.',
    ph: 3,
    nguon: 'Qua tầng 30 Vấn Tâm Tháp',
    c: '#f0c8ff',
  },
  hieu_van_yeu: {
    n: 'Vạn Yêu Khiếp Đảm',
    o: 'hieu',
    d: 'Hai vạn yêu thú đã ngã, tiếng tăm lan tận hang sâu.',
    ph: 3,
    nguon: 'Hạ hai vạn yêu thú',
    c: '#ff9a9a',
  },
  hieu_phu_ong: {
    n: 'Phú Giáp Một Phương',
    o: 'hieu',
    d: 'Linh thạch chất thành núi, ngủ cũng nghe tiếng leng keng.',
    ph: 2,
    nguon: 'Có trong túi 500.000 linh thạch',
    c: '#ffd86a',
  },
};

/** Thước đo và mốc để trao: kỳ thứ mấy tính từ Luyện Khí sơ kỳ là 1 */
export const HIEU_MOC: readonly [id: string, moc: CtChiSo, can: number][] = [
  ['hieu_truc_co', 'ky', 5],
  ['hieu_kim_dan', 'ky', 9],
  ['hieu_nguyen_anh', 'ky', 13],
  ['hieu_hoa_than', 'ky', 17],
  ['hieu_luyen_hu', 'ky', 21],
  ['hieu_hop_the', 'ky', 25],
  ['hieu_do_kiep', 'ky', 29],
  ['hieu_than_binh', 'renMax', 15],
  ['hieu_van_phap', 'chieuMax', 10],
  ['hieu_thong_mach', 'machTong', 100],
  ['hieu_ngu_thu', 'linhSo', 4],
  ['hieu_dang_dinh', 'thapCao', 30],
  ['hieu_van_yeu', 'quaiTong', 20000],
  ['hieu_phu_ong', 'coin', 500000],
];

export type HieuStat = Extract<
  ArtStat,
  'atk' | 'max' | 'df' | 'crit' | 'pen' | 'spd' | 'mp' | 'ls' | 'skill' | 'combo' | 'thien'
>;
/** Sức khi đang đeo. Cất trong tủ thì vẫn góp HIEU_CAT phần, cộng dồn mọi danh hiệu đã có. */
export const HIEU_LUC: Record<string, Partial<Record<HieuStat, number>>> = {
  // Hạ phẩm
  hieu_tan_tu: { max: 0.02 },
  hieu_tieu_danh: { atk: 0.012 },
  hieu_truc_co: { df: 0.025 },
  // Trung phẩm
  hieu_dong_chi: { mp: 0.04 },
  hieu_du_xuan: { max: 0.03 },
  hieu_giua_ha: { combo: 0.025 },
  hieu_o_thuoc: { spd: 0.012 },
  hieu_trang_ram: { thien: 0.05 },
  hieu_van_tam: { skill: 0.02 },
  hieu_thanh_danh: { atk: 0.02 },
  hieu_kim_dan: { max: 0.02, mp: 0.02 },
  // Thượng phẩm
  hieu_can_man: { thien: 0.05, mp: 0.03 },
  hieu_thu_vuong: { combo: 0.02, pen: 0.012 },
  hieu_hung_sao: { skill: 0.02, spd: 0.01 },
  hieu_tu_hai: { atk: 0.02, max: 0.02 },
  hieu_van_ly: { spd: 0.02, df: 0.03 },
  hieu_nguyen_anh: { skill: 0.02, max: 0.02 },
  hieu_hoa_than: { skill: 0.025, mp: 0.03 },
  hieu_ngu_thu: { atk: 0.02, crit: 0.006 },
  hieu_phu_ong: { df: 0.04, max: 0.02 },
  // Cực phẩm
  hieu_danh_chan: { atk: 0.03, df: 0.03 },
  hieu_hien_hach: { atk: 0.03, max: 0.03 },
  hieu_vo_thuong: { crit: 0.012, atk: 0.025 },
  hieu_bach_nghe: { df: 0.05, pen: 0.018 },
  hieu_luyen_hu: { skill: 0.035, mp: 0.04 },
  hieu_hop_the: { max: 0.05, df: 0.04 },
  hieu_van_phap: { skill: 0.045 },
  hieu_thong_mach: { mp: 0.06, max: 0.03 },
  hieu_dang_dinh: { skill: 0.025, crit: 0.01 },
  hieu_van_yeu: { combo: 0.03, ls: 0.002 },
  // Thần phẩm
  hieu_luu_danh: { atk: 0.04, max: 0.04, df: 0.04 },
  hieu_do_kiep: { skill: 0.045, atk: 0.025, mp: 0.04 },
  hieu_than_binh: { atk: 0.045, pen: 0.025 },
};
/** Khung biển của danh hiệu theo độ quý, tranh ở hinh/hieu/<độ quý>.webp: bề rộng, bề cao, đầu không giãn mỗi bên, tim dòng chữ (điểm ảnh của tranh) */
export const HIEU_KHUNG: readonly { w: number; h: number; dau: number; tim: number }[] = [
  { w: 300, h: 96, dau: 100, tim: 48 },
  { w: 300, h: 96, dau: 100, tim: 48 },
  { w: 300, h: 96, dau: 100, tim: 48 },
  { w: 300, h: 96, dau: 100, tim: 48 },
  { w: 300, h: 96, dau: 100, tim: 48 },
];
/** Danh hiệu cất trong tủ vẫn góp một phần mười */
export const HIEU_CAT = 0.1;
