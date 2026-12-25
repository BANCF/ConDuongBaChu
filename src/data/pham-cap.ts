// Thang phẩm cấp chung cho vũ khí, trang bị, công pháp, vũ kỹ (T31, docs/00 và docs/37). Chỉ dữ liệu.
// Bậc g đếm liền: Hoàng cấp Hạ phẩm là 0, Linh cấp Cực phẩm là 19. Cấp cao hơn (Bất Hủ) nối thêm vào cuối CAP.

/** Năm cấp từ thấp tới cao, mỗi cấp dùng cho dải cảnh giới nào và hệ số sức mạnh (T56, docs/63) */
export const CAP = [
  { id: 'hoang', n: 'Hoàng cấp', realm: [1, 2], suc: 1 },
  { id: 'huyen', n: 'Huyền cấp', realm: [3, 4], suc: 1.3 },
  { id: 'dia', n: 'Địa cấp', realm: [5, 6], suc: 1.6 },
  { id: 'thien', n: 'Thiên cấp', realm: [7, 7], suc: 1.9 },
  { id: 'linh', n: 'Linh cấp', realm: [8, 8], suc: 2.2 },
] as const;

/** Bốn tiểu phẩm của mỗi cấp: màu viền và chữ trên nền tối, phần sức mạnh, số dòng phụ, có nội tại chưa */
export const PHAM = [
  { n: 'Hạ phẩm', c: '#d8d8d0', share: 0.4, lines: 0, passive: false },
  { n: 'Trung phẩm', c: '#8fdc7a', share: 0.6, lines: 1, passive: false },
  { n: 'Thượng phẩm', c: '#7fb8ff', share: 0.8, lines: 2, passive: true },
  { n: 'Cực phẩm', c: '#c79bff', share: 1, lines: 3, passive: true },
] as const;

/** Đồ, công pháp thấp hơn một cấp so với cảnh giới thì còn chừng này tác dụng, cứ mỗi cấp nhân thêm một lần */
export const CAP_BEHIND = 0.5;
/** Đồ vượt cảnh giới phát huy bằng sức cấp mình cộng thêm 8% cho mỗi cấp vượt (docs/63 mục 1) */
export const CAP_OVER = 0.08;
