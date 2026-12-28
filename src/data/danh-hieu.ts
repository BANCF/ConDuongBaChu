// Danh hiệu (T108, docs/115): mười bốn danh hiệu mới theo mốc tu hành, và khổ khung biển vẽ tay theo độ quý. Chỉ dữ liệu, không thêm sức.
import type { CtChiSo } from './cong-tich';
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

/** Khung biển của danh hiệu theo độ quý, tranh ở hinh/hieu/<độ quý>.webp: bề rộng, bề cao, đầu không giãn mỗi bên, tim dòng chữ, bề dày thân biển (điểm ảnh của tranh) */
export const HIEU_KHUNG: readonly { w: number; h: number; dau: number; tim: number; than: number }[] = [
  { w: 300, h: 96, dau: 100, tim: 48, than: 46 },
  { w: 300, h: 96, dau: 100, tim: 48, than: 46 },
  { w: 300, h: 96, dau: 100, tim: 48, than: 46 },
  { w: 300, h: 96, dau: 100, tim: 48, than: 46 },
  { w: 300, h: 96, dau: 100, tim: 48, than: 46 },
];
