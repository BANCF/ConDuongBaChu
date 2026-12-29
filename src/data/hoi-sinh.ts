// Số liệu hồi sinh và Tiểu Nguyên Anh (T124, docs/120). Chỉ dữ liệu.

/** Hồi sinh thường và Hồi Hồn Đan */
export const HOI_SINH = {
  /** Mã viên đan dùng để hồi sinh tại chỗ */
  dan: 'hoi_hon',
  /** Phần sinh lực khi đứng dậy tại chỗ bằng Hồi Hồn Đan */
  mauTaiCho: 0.5,
  /** Giây miễn đòn sau khi đứng dậy tại chỗ */
  mienTaiCho: 2,
  /** Giây miễn đòn sau khi đứng dậy ở cửa khu */
  mienCuaKhu: 1.5,
} as const;

export interface NguyenAnhBac {
  /** Phần sinh lực sau khi ngưng tụ lại thân xác */
  mau: number;
  /** Thời gian hồi (giây) */
  hoi: number;
}

/** Tiểu Nguyên Anh: tự kích hoạt từ Nguyên Anh Sơ kỳ (bậc 4) trở lên */
export const NGUYEN_ANH = {
  /** Đại cảnh giới thấp nhất có Tiểu Nguyên Anh (4 = Nguyên Anh) */
  canhGioi: 4,
  /** Giây điều khiển Tiểu Nguyên Anh để thoát */
  thoiGian: 6,
  /** Hệ số tốc độ chạy khi thoát (+40%) */
  tocDo: 1.4,
  /** Giây miễn đòn rất ngắn lúc vừa thoát để chính đòn hạ thân xác không đánh tan ngay */
  mienThoat: 0.25,
  /** Giây ngưng tụ lại thân xác từ chân lên */
  ngungTu: 0.75,
  /** Giây miễn đòn sau khi ngưng tụ xong */
  mienNgungTu: 1.5,
  /** Thời gian hồi dài nhất (giây) để kiểm bản lưu */
  hoiMax: 360,
  /** Theo đại cảnh giới: Nguyên Anh 35%/6p, Hóa Thần 45%/5p, Luyện Hư 50%/4p, Hợp Thể & Độ Kiếp 60%/3p */
  bac: {
    4: { mau: 0.35, hoi: 360 },
    5: { mau: 0.45, hoi: 300 },
    6: { mau: 0.5, hoi: 240 },
    7: { mau: 0.6, hoi: 180 },
    8: { mau: 0.6, hoi: 180 },
  } as Record<number, NguyenAnhBac>,
} as const;
