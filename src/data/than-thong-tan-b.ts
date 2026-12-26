// Thần thông của mười sáu công pháp mới (T91 đợt 2, docs/97). Chỉ dữ liệu.
import type { PowerDef } from './than-thong';

export const TAN_POWERS_B: Record<string, PowerDef> = {
  // ===== Địa cấp =====
  canh_sat_kinh: {
    n: 'Kim Qua Phá Giáp',
    when: 'ket',
    cd: 6.5,
    v: 2.3,
    d: 'Áp sát trong tầm 65 ra đòn kết gọi ba kích vàng đâm chéo {v} công; quái mang ấn hay trạng thái tăng 45%.',
  },
  thanh_truc_dien: {
    n: 'Trúc Ảnh Tỏa Hồn',
    when: 'chieu',
    cd: 7,
    v: 2.6,
    d: 'Tung chiêu khi dồn ít nhất hai quái dựng khóm trúc siết {v} công và làm chậm; từ ba con tăng 40%.',
  },
  luu_ly_hai_quyet: {
    n: 'Lưu Ly Triều Kính',
    when: 'bao',
    cd: 6.5,
    v: 2.7,
    d: 'Bạo kích ở tầm 30 tới 105 mở ba vòng sóng gương {v} công; quái chậm hay mang ấn dội thêm nhịp 45%.',
  },
  sa_diem_phan_kinh: {
    n: 'Xích Sa Bạo Luân',
    when: 'danh',
    cd: 6.5,
    every: 6,
    v: 3.4,
    d: 'Đứng yên đánh đủ sáu đòn thường thả vòng lửa cày xuyên {v} công và đốt; quái đang cháy lúc ra tăng 45%.',
  },

  // ===== Thiên cấp =====
  hau_tho_tru_dien: {
    n: 'Thạch Trụ Khai Địa',
    when: 'biDanh',
    cd: 9,
    v: 8.8,
    d: 'Đứng yên hay bị hai quái vây khi trúng đòn dựng bốn trụ đá tạo khiên 15% và nổ {v} công; dưới 60% máu +45%.',
  },
  bang_tam_kinh: {
    n: 'Băng Kính Toái Hồn',
    when: 'nhip',
    cd: 8.5,
    v: 4.4,
    d: 'Đứng yên khi có hai quái gần cứ 8,5 giây mở gương băng vỡ {v} công; quái chậm hay đông băng tăng 40%.',
  },
  tinh_loi_dien: {
    n: 'Kinh Lôi Ngũ Chi',
    when: 'bao',
    cd: 8.5,
    v: 4.2,
    d: 'Bạo kích ở tầm 30 tới 110 giáng sét năm nhánh {v} công; trúng quái có ấn hay trạng thái nhảy thêm hai con.',
  },
  truy_van_phong_kinh: {
    n: 'Thanh Phong Song Nguyệt',
    when: 'luot',
    cd: 8.5,
    v: 4.6,
    d: 'Lướt sát quái cắt đôi vầng gió trăng khuyết {v} công; vừa né xuyên đòn địch nổ thêm một nhịp mạnh 50%.',
  },
  thien_moc_sinh_dien: {
    n: 'Mộc Linh Tái Sinh',
    when: 'ha',
    cd: 8.5,
    v: 5,
    d: 'Hạ quái khi quanh đó còn địch gọi cổ mộc nở gai {v} công và hút máu; quái chậm hay có ấn tăng 45%.',
  },
  tram_nhac_tho_kinh: {
    n: 'Cự Nhạc Áp Đỉnh',
    when: 'ket',
    cd: 8.5,
    v: 4.8,
    d: 'Đòn kết khi dồn hai quái trước mặt ép ngọn núi rơi {v} công và choáng; còn khiên hay dưới 65% máu +45%.',
  },

  // ===== Linh cấp =====
  kim_o_huy_dien: {
    n: 'Kim Ô Phần Không',
    when: 'chieu',
    cd: 10.5,
    v: 5.6,
    d: 'Tung chiêu khi dồn hai quái gọi vầng dương Kim Ô giáng {v} công và đốt; đang nối chiêu tăng 45%.',
  },
  bach_de_kim_kinh: {
    n: 'Bạch Đế Kiếm Ý',
    when: 'danh',
    cd: 10,
    every: 8,
    v: 4.4,
    d: 'Đứng yên đánh đủ tám đòn thường phóng năm kiếm thủy mặc {v} công; từ sau lưng hay có ấn tăng 45%.',
  },
  han_tuy_nguyet_dien: {
    n: 'Hàn Tủy Nguyệt Vực',
    when: 'biDanh',
    cd: 10.5,
    v: 10.6,
    d: 'Đứng yên hay bị hai quái vây khi trúng đòn tạo khiên 18% và nổ băng vực {v} công; dưới 60% máu +45%.',
  },
  thuong_hai_thuy_kinh: {
    n: 'Cự Lãng Thôn Thiên',
    when: 'nhip',
    cd: 10.5,
    v: 5.3,
    d: 'Đứng yên khi có hai quái gần cứ 10,5 giây mở xoáy triều nổ {v} công và hồi 8% khí; chậm hay ấn +40%.',
  },
  thanh_tieu_loi_dien: {
    n: 'Kiếp Lôi Diệt Thế',
    when: 'ha',
    cd: 10,
    v: 6.8,
    d: 'Hạ quái khi quanh đó còn địch giáng cột kiếp lôi từ trời {v} công; quái choáng hay mang ấn tăng 45%.',
  },
  vo_nhai_phong_kinh: {
    n: 'Cuồng Phong Trảm Giới',
    when: 'luot',
    cd: 10,
    v: 6.4,
    d: 'Lướt sát quái mở đôi vòi rồng cắt chéo {v} công; vừa né xuyên đòn địch nhát chốt bạo kích tăng 50%.',
  },
};
