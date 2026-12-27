// Linh triều (T96, docs/102): từ Kim Đan, yêu thú khắp nơi lên bậc theo người chơi, và bầy nào cũng có thể có thủ lĩnh biến dị. Chỉ dữ liệu.

/** Từ đại cảnh giới này trở lên thì linh triều dâng; dưới đó thế giới giữ nguyên bậc ghi trong từng khu */
export const TRIEU_TU = 3;

/**
 * Bãi thấp bậc hơn người chơi thì lên bằng bậc người chơi, đứng ở kỳ này: [bậc gốc - 1][kỳ gốc - 1].
 * Khu đầu đường ở Sơ kỳ, khu cuối đường và khu hiểm ở Viên mãn, nên cả thế giới vẫn có chỗ dễ chỗ khó.
 */
export const KY_TRIEU: number[][] = [
  [1, 1, 2, 4],
  [2, 3, 3, 4],
  [1, 2, 3, 4],
];

export type BienId = 'cuong' | 'giap' | 'toc' | 'hoi' | 'no';

export interface BienDi {
  /** đứng trước tên loài */
  n: string;
  /** màu khí quanh thân, tránh đỏ tươi vì đỏ là màu báo đòn */
  c: string;
  /** màu pha lên thân, nhạt để còn thấy nét vẽ */
  than: string;
  hp: number;
  at: number;
  df: number;
  sp: number;
  /** giờ nghỉ giữa hai đòn, nhỏ hơn 1 là đánh dày hơn */
  nhip: number;
}

export const BIEN_DI: Record<BienId, BienDi> = {
  // dưới nửa máu thì đánh đau và nhanh hẳn
  cuong: { n: 'Cuồng Bạo', c: '#ffa23c', than: '#ffc48a', hp: 2.6, at: 1.2, df: 1, sp: 1.05, nhip: 0.9 },
  // da dày, chậm: phải dùng chiêu phá giáp hoặc đánh lâu
  giap: { n: 'Thiết Giáp', c: '#b9cbe6', than: '#a9b9d6', hp: 2.4, at: 1.3, df: 3, sp: 0.85, nhip: 1.05 },
  toc: { n: 'Tật Phong', c: '#7fe8c4', than: '#a4f5da', hp: 2, at: 1.05, df: 0.9, sp: 1.6, nhip: 0.62 },
  // ngơi tay là nó lành lại
  hoi: { n: 'Bất Diệt', c: '#9be07a', than: '#bdf0a0', hp: 2.5, at: 1.1, df: 1, sp: 1, nhip: 0.95 },
  // chết thì nổ, có báo trước
  no: { n: 'Bạo Liệt', c: '#c99bff', than: '#d6b4ff', hp: 2.1, at: 1.15, df: 1, sp: 1.1, nhip: 0.9 },
};
export const BIEN_ID = Object.keys(BIEN_DI) as BienId[];

export const BIEN = {
  /** vào khu: mỗi bầy từ `bay` con trở lên có chừng này khả năng có thủ lĩnh */
  bay: 3,
  dau: 0.45,
  /** con hồi lại sau đó thành thủ lĩnh */
  hoiLai: 0.04,
  to: 1.3,
  /** rơi Bí cảnh lệnh: hiếm hơn tinh anh có tên */
  lenh: 0.05,
  cuong: { duoi: 0.5, at: 1.35, sp: 1.25, nhip: 0.75 },
  hoi: { yen: 2.5, moiGiay: 0.05 },
  no: { cho: 0.95, r: 62, at: 2.2 },
} as const;
