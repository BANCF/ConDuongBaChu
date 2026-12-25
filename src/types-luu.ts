// Kiểu dữ liệu của các sổ riêng trong tiến trình nhân vật: phúc lợi, Vấn Tâm Tháp, tủ ngoại trang. Dùng qua types.ts.

/** Phúc lợi và sự kiện (T41, docs/47). Ngày ghi dạng 20261225, tháng dạng 202612. */
export interface PhucLoi {
  /** điểm danh: tháng nào, đã mấy lần, rương nào đã mở (bit), ngày điểm danh gần nhất */
  thang: number;
  lan: number;
  ruong: number;
  ngay: number;
  /** đã nhận mấy phần của quà bảy ngày */
  bay: number;
  /** nhật khóa của ngày nào, việc tới đâu, rương nào đã mở (bit) */
  khoa: number;
  viec: Record<string, number>;
  hop: number;
  /** đã nhận quà lên cảnh giới tới kỳ thứ mấy */
  ky: number;
  /** kỳ ngộ: lượt vừa dự xong, số lần có Duyên Ngọc hôm nay, tổng số lần, số Thú Vương đã hạ */
  kn: number;
  knNgay: number;
  knTong: number;
  vuong: number;
  ngoc: number;
  /** lễ đang dự: mã lễ kèm ngày mở, vật còn và tổng đã gom, mốc đã nhận (bit), số lần đã đổi */
  le: { id: string; co: number; tong: number; moc: number; doi: Record<string, number> } | null;
}

/** Vấn Tâm Tháp (T43, docs/48): tuần nào (ngày thứ Hai), mốc đã ghi, phúc đang giữ ở mốc đó, quà tuần đã nhận (bit), tầng cao nhất từ trước tới nay */
export interface SoThap {
  tuan: number;
  tang: number;
  phuc: Record<string, number>;
  ruong: number;
  cao: number;
  /** qua mốc rồi mà chưa chọn phúc hiếm */
  cho: boolean;
}

/** Tủ ngoại trang (T42): các món đã có, món đang mặc theo ô, ô đang ẩn */
export interface TuNgoaiTrang {
  co: string[];
  mac: Record<string, string>;
  an: string[];
}

/** Vòng quay cơ duyên (T57, docs/64): hạt cố định của nhân vật, số kỳ đang ghi (-1 nếu chưa mở), ô đã trúng (0..5), lượt miễn phí (0..3), kỳ đã báo tin */
export interface SoVongQuay {
  hat: number;
  ky: number;
  o: number[];
  mien: number;
  bao: number;
}
