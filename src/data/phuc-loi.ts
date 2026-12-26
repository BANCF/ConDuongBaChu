// Phúc lợi (T41, docs/47): điểm danh theo tháng, quà bảy ngày đầu, việc hằng ngày, quà lên cảnh giới. Chỉ dữ liệu.
// Linh thạch ghi cho Luyện Khí, nhân đôi mỗi đại cảnh giới như mọi nguồn linh thạch khác (docs/38).

/** Một gói quà. mon: một món trang bị ngẫu nhiên hợp cảnh giới, số là phẩm (1 Trung, 2 Thượng). */
export interface Qua {
  coin?: number;
  ngoc?: number;
  dan?: Record<string, number>;
  lenh?: number;
  cot?: number;
  tinh?: number;
  hoPhu?: number;
  mon?: 1 | 2;
  /** vật của lễ đang mở */
  le?: number;
  /** ngoại trang */
  nt?: string;
}

/** Điểm danh: tính theo số lần trong tháng, không phải số ngày liền nhau. Nghỉ một hôm không mất gì. */
export const DIEM_DANH_SO = 28;
/** Bốn tuần cùng một nhịp, linh thạch và yêu cốt tăng dần. Đứng đầu là món hiện trên ô lịch. */
export const DIEM_DANH: Qua[] = [
  { coin: 50 },
  { dan: { hoi_xuan: 3 } },
  { ngoc: 8 },
  { cot: 6 },
  { dan: { thanh_linh: 1, tat_phong: 1 } },
  { tinh: 1 },
  { ngoc: 15, coin: 80 },
  { coin: 70 },
  { dan: { hoi_xuan: 3 } },
  { ngoc: 8 },
  { cot: 8 },
  { dan: { thanh_linh: 1, tat_phong: 1 } },
  { tinh: 1 },
  { ngoc: 15, coin: 110 },
  { coin: 90 },
  { dan: { hoi_xuan: 3 } },
  { ngoc: 8 },
  { cot: 11 },
  { dan: { thanh_linh: 1, tat_phong: 1 } },
  { tinh: 1 },
  { ngoc: 15, coin: 140 },
  { coin: 110 },
  { dan: { hoi_xuan: 3 } },
  { ngoc: 8 },
  { cot: 13 },
  { dan: { thanh_linh: 1, tat_phong: 1 } },
  { tinh: 1 },
  { ngoc: 15, coin: 180 },
];
/** Rương cộng thêm khi đủ số lần */
export const DIEM_DANH_RUONG: { n: number; qua: Qua }[] = [
  { n: 7, qua: { lenh: 1, dan: { bao_linh: 1 } } },
  { n: 14, qua: { mon: 1, ngoc: 15 } },
  { n: 21, qua: { lenh: 2, ngoc: 20 } },
  { n: 28, qua: { mon: 2, ngoc: 40, nt: 'hieu_can_man' } },
];

/** Bảy ngày đầu của một nhân vật, mỗi ngày vào chơi mở một phần */
export const BAY_NGAY: Qua[] = [
  { coin: 60, dan: { hoi_xuan: 5 } },
  { mon: 1 },
  { lenh: 1, ngoc: 10 },
  { dan: { tu_linh: 2, bao_linh: 1 } },
  { cot: 15, tinh: 2 },
  { ngoc: 25 },
  { mon: 2, nt: 'hieu_tan_tu' },
];

export type NgayId = 'vao' | 'ha' | 'tinhAnh' | 'chieu' | 'thien' | 'bi' | 'kn' | 'ren' | 'dan' | 'mua' | 'mon';
/** Nhật khóa: việc trong ngày, làm việc nào cũng được. Mỗi việc cho điểm, đủ điểm thì mở rương. */
export const NHAT_KHOA: Record<NgayId, { n: string; so: number; diem: number }> = {
  vao: { n: 'Vào chơi hôm nay', so: 1, diem: 10 },
  ha: { n: 'Hạ 40 yêu thú', so: 40, diem: 20 },
  tinhAnh: { n: 'Hạ 3 tinh anh hoặc trùm', so: 3, diem: 15 },
  chieu: { n: 'Ra chiêu trúng trận 50 lần', so: 50, diem: 10 },
  thien: { n: 'Ngồi thiền 60 giây', so: 60, diem: 10 },
  kn: { n: 'Dự xong 1 kỳ ngộ', so: 1, diem: 20 },
  bi: { n: 'Qua 1 bí cảnh', so: 1, diem: 20 },
  mon: { n: 'Trả 1 việc cho tông môn', so: 1, diem: 10 },
  ren: { n: 'Rèn hoặc phân giải 1 lần', so: 1, diem: 10 },
  dan: { n: 'Uống 1 viên đan', so: 1, diem: 5 },
  mua: { n: 'Mua hoặc bán ở Đa Bảo Các', so: 1, diem: 5 },
};
export const NHAT_KHOA_RUONG: { n: number; qua: Qua }[] = [
  { n: 30, qua: { coin: 50, ngoc: 5, le: 6 } },
  { n: 60, qua: { coin: 80, ngoc: 10, dan: { hoi_xuan: 2 }, le: 10 } },
  { n: 100, qua: { coin: 120, ngoc: 15, lenh: 1, le: 16 } },
];

/** Quà lên cảnh giới, mỗi kỳ một phần, chỉ nhận một lần */
export const QUA_KY: Qua = { coin: 40, ngoc: 4 };
export const QUA_CANH: Qua = { coin: 150, ngoc: 25, lenh: 1, mon: 2 };
