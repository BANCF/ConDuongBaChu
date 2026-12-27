// Thần thông hai thức của 24 công pháp bậc cao mới (T110, docs/116). Chỉ dữ liệu.
import type { PowerDef } from './than-thong';

export const TAN_POWERS_C: Record<string, PowerDef> = {
  // ===== Mẻ 1: Thiên cấp Thượng phẩm (g = 14) =====
  kiem_bia_doan_kinh: {
    n: 'Kiếm Bia Phá Vực',
    when: 'ket',
    cd: 9.5,
    v: 6.2,
    d: 'Đòn kết cắm bia kiếm gây 45% của {v} công, sống 4s; lướt qua bia rút kiếm chém chữ X 55% và phá giáp.',
  },
  thanh_lien_dai_dien: {
    n: 'Đài Sen Tịnh Mộc',
    when: 'biDanh',
    cd: 9.5,
    v: 9.2,
    d: 'Bị đánh tạo khiên 10%, nổ 45% của {v} công để lại đài sen 4,5s; đứng trong 1s sen nở 55%, hồi 4% máu.',
  },
  cam_tinh_thuy_kinh: {
    n: 'Giếng Ngọc Đảo Triều',
    when: 'chieu',
    cd: 9.5,
    v: 6.2,
    d: 'Tung chiêu mở giếng nước nổ 45% của {v} công, sống 4,5s; tung chiêu qua giếng phun triều 55%, hồi 8% khí.',
  },
  phuong_lo_phan_quyet: {
    n: 'Lò Lửa Bạo Diễm',
    when: 'bao',
    cd: 9,
    v: 6,
    d: 'Bạo kích thả đỉnh lửa nổ 45% của {v} công, sống 4s; đánh trúng lò vỡ phun năm tia lửa 55% và thiêu đốt.',
  },

  // ===== Mẻ 1: Thiên cấp Cực phẩm (g = 15) =====
  phuong_an_tran_dien: {
    n: 'Thạch Ấn Trầm Địa',
    when: 'danh',
    cd: 9.5,
    every: 6,
    v: 6.6,
    d: 'Sáu đòn thường chấn 45% của {v} công, đặt thạch ấn 4,5s; dụ quái vào ấn đè sập 55%, choáng 0,5s, khiên 10%.',
  },
  suong_chung_tinh_kinh: {
    n: 'Băng Chung Ngân Uyên',
    when: 'nhip',
    cd: 10,
    v: 6.8,
    d: 'Cứ 10s có quái gần treo chuông băng ngân 45% của {v} công, sống 4,5s; đánh trúng chuông bung ba sóng 55%.',
  },
  loi_nhan_thien_giai: {
    n: 'Mắt Sét Dẫn Kiếp',
    when: 'ha',
    cd: 9,
    v: 6.6,
    d: 'Hạ quái mở mắt sét giật 45% của {v} công, sống 4,5s; rời xa 95 bước kéo cột sét nhánh đánh 55% công.',
  },
  phu_anh_nguyet_kinh: {
    n: 'Bóng Gió Trảm Ảnh',
    when: 'luot',
    cd: 9.5,
    v: 7.2,
    d: 'Lướt chém gió 45% của {v} công để lại bóng mình 4s; đổi vũ khí cạnh bóng chém đôi trăng 55%, nhanh 2,5s.',
  },

  // ===== Mẻ 2: Linh cấp Hạ phẩm (g = 16) =====
  thien_qua_sat_dien: {
    n: 'Trụ Kích Liệt Cương',
    when: 'danh',
    cd: 11,
    every: 7,
    v: 8.6,
    d: 'Bảy đòn thường cắm đôi kích 45% của {v} công, sống 4,5s; đổi vũ khí cạnh giá xoay vòng 55%, phá giáp 4,5s.',
  },
  thuy_kinh_huyen_kinh: {
    n: 'Gương Nước Phản Triều',
    when: 'bao',
    cd: 11,
    v: 8.4,
    d: 'Bạo kích dựng gương nước 45% của {v} công, sống 4,5s; tung chiêu qua gương bắn ba luồng sóng 55%, hồi 8% khí.',
  },
  co_thap_tran_kinh: {
    n: 'Thạch Tháp Tụ Cương',
    when: 'biDanh',
    cd: 11.5,
    v: 11.4,
    d: 'Bị đánh khiên 12%, dựng tháp đá 45% của {v} công 4,5s; đứng trong 1,1s nổ hai hồi địa mạch 55%, choáng 0,55s.',
  },
  phong_ky_doan_quyet: {
    n: 'Cờ Gió Triệu Bão',
    when: 'luot',
    cd: 11,
    v: 8.8,
    d: 'Lướt cắm cờ gió chém 45% của {v} công, sống 4s; lướt xuyên cờ cuốn đôi vòi rồng hút quái và chém 55% công.',
  },

  // ===== Mẻ 2: Linh cấp Trung phẩm (g = 17) =====
  co_thu_linh_can_kinh: {
    n: 'Cây Linh Trói Địch',
    when: 'nhip',
    cd: 11.5,
    v: 9,
    d: 'Cứ 11,5s mọc cây linh nổ 45% của {v} công, sống 4,5s; dụ quái vào tán bật rễ trói 55%, choáng 0,5s, hồi 4% máu.',
  },
  xich_dang_phan_dien: {
    n: 'Hỏa Đăng Dẫn Hỏa',
    when: 'ket',
    cd: 11,
    v: 8.8,
    d: 'Đòn kết treo lồng đèn nổ 45% của {v} công, sống 4s; rời xa 100 bước bung hỏa phượng 55% và thiêu đốt 4s.',
  },
  han_tru_tuyet_kinh: {
    n: 'Cột Băng Phản Xạ',
    when: 'ha',
    cd: 11,
    v: 8.6,
    d: 'Hạ quái dựng lăng trụ băng 45% của {v} công, sống 4,5s; đánh vỡ cột văng sáu mảnh trăng sương 55%, chậm 4s.',
  },
  loi_co_chan_hai_kinh: {
    n: 'Trống Sấm Thiên Âm',
    when: 'chieu',
    cd: 11.5,
    v: 9,
    d: 'Tung chiêu dựng trống sấm nổ 45% của {v} công, sống 4,5s; đứng cạnh 1s nổi ba hồi gọi ba cột sét 55%, hồi 8% khí.',
  },
};
