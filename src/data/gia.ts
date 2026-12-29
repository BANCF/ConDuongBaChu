// Quy chuẩn giá của cả game (T32, docs/38). Công pháp, vũ kỹ, trang bị, nguyên liệu, việc rèn đều lấy giá ở đây,
// không ghi giá riêng ở chỗ khác. Mọi số tính bằng viên linh thạch Hạ phẩm, cho món Hoàng cấp. Chỉ dữ liệu.

/** Bốn phẩm linh thạch. Túi chỉ giữ một con số tính theo Hạ phẩm, lúc hiện mới tách ra bốn phẩm. */
export const LINH_THACH = {
  n: 'Linh thạch',
  c: '#8fe6ff',
  ic: 'i/linh_thach0',
  pham: [
    { n: 'Hạ phẩm', ngan: 'hạ', ic: 'i/linh_thach0', c: '#d5e6ea' },
    { n: 'Trung phẩm', ngan: 'trung', ic: 'i/linh_thach1', c: '#8fdc7a' },
    { n: 'Thượng phẩm', ngan: 'thượng', ic: 'i/linh_thach2', c: '#7fb8ff' },
    { n: 'Cực phẩm', ngan: 'cực', ic: 'i/linh_thach3', c: '#c79bff' },
  ],
} as const;
/** Mấy viên phẩm dưới đổi một viên phẩm trên */
export const LINH_THACH_RATE = 10;

/** Mỗi cấp (Hoàng, Huyền, Địa...) giá gấp chừng này, vì linh thạch rơi cũng gấp đôi mỗi đại cảnh giới */
export const GIA_CAP = 4;

/** Giá gốc theo phẩm Sơ, Trung, Thượng, Cực. Sách được chọn để trả vừa bằng linh thạch cùng phẩm với quyển sách. */
export const GIA_GOC = {
  /** công pháp và vũ kỹ: 80 hạ, 45 trung, 24 thượng, 12 cực */
  sach: [80, 450, 2400, 12000],
  /** một món trang bị chưa cường hóa */
  trangBi: [40, 160, 800, 4000],
  /** da, nanh, vảy... chỉ để bán */
  tapVat: [3, 8, 25, 80],
} as const;

/** Sách Huyền cấp: quyển kém nhất vẫn đắt hơn Thượng phẩm Hoàng cấp. Mỗi cấp cao hơn nữa nhân thêm GIA_SACH_BAC (T36) */
export const GIA_SACH_HUYEN = [3000, 7500, 18000, 45000] as const;
export const GIA_SACH_BAC = 5;

/** Nguyên liệu không chia phẩm */
export const GIA_NGUYEN_LIEU = { yeuCot: 12, tinhThach: 60, yeuDan: 80, tinhHuyet: 80, yeuHon: 80 } as const;

/** Đan dược (T34, T124) */
export const GIA_DAN: Record<string, number> = {
  hoi_xuan: 15,
  hoi_hon: 180,
  thanh_linh: 40,
  tat_phong: 50,
  bao_linh: 80,
  thach_phu: 80,
  tu_linh: 120,
};

/** Quầy quý của Đa Bảo Các (T34): hạ đủ `moi` yêu thú thì đổi hàng; `mon` món, trong đó `vuKhi` món đầu là vũ khí,
 * `thuong` là phần món Thượng phẩm, còn lại Trung phẩm. Cực phẩm không bán. */
export const QUAY = { moi: 80, mon: 12, vuKhi: 5, thuong: 0.3, thuongThanh: 0.5, giaLenh: 300 } as const;

/** Đa Bảo Các mua vào bằng phần này của giá gốc; mỗi bậc cường hóa thêm GIA_BAC phần giá gốc */
export const BAN_LAI = { tapVat: 1, trangBi: 0.25, nguyenLieu: 0.25, dan: 0.25 } as const;
export const GIA_BAC = 0.1;

/** Việc rèn tính theo giá gốc của món: mười lăm bậc cường hóa (T82), khai tương hợp, tinh luyện (theo món ra lò), nhận bản mệnh, tẩy luyện và tháo ngọc (T83) */
export const GIA_REN = {
  cuong: [0.15, 0.3, 0.5, 0.8, 1.2, 1.6, 2.1, 2.7, 3.4, 4.2, 5.2, 6.4, 7.8, 9.4, 11.2],
  hop: 0.5,
  luyen: 0.2,
  banMenh: 1,
  tay: 0.2,
  thao: 0.05,
} as const;

/** Linh thạch mỗi con theo Hạ phẩm: thường, tinh anh, trùm. Nhân 2 mỗi đại cảnh giới của quái */
export const COIN_DROP: Record<'thuong' | 'tinhAnh' | 'trum', [number, number]> = {
  thuong: [1, 3],
  tinhAnh: [10, 18],
  trum: [100, 150],
};
export const COIN_CHEST: [number, number] = [60, 100];

/** Truyền Tống Trận sang đại lục khác (T24, docs/40): giá và cảnh giới tối thiểu [đại cảnh giới, kỳ]. Trong cùng đại lục thì miễn phí */
export const CROSS_COST = 50;
export const CROSS_NEED: [number, number] = [1, 2];
