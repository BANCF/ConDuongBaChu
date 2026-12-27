// Thần thông của hai mươi bốn công pháp mới (T86 đợt 1, docs/93). Chỉ dữ liệu.
import type { PowerDef } from './than-thong';

export const TAN_POWERS: Record<string, PowerDef> = {
  // ===== Hoàng cấp =====
  thach_co_quyet: {
    n: 'Thạch Bàn Cố Nguyên',
    when: 'biDanh',
    cd: 6,
    v: 2.2,
    d: 'Đứng yên khi bị đánh thì dựng trận đá vuông, khoác khiên 10% sinh lực và chấn {v} công, dưới 60% máu mạnh thêm nửa.',
  },
  chan_loi_quyet: {
    n: 'Chấn Lôi Xuyên Hạch',
    when: 'ket',
    cd: 5,
    v: 2,
    d: 'Đòn kết khi có ít nhất hai quái thẳng hàng phóng thương sét xuyên dài {v} công, con phía sau chịu thêm 35%.',
  },

  // ===== Địa cấp =====
  khong_minh_quyet: {
    n: 'Không Minh Khí Xung',
    when: 'nhip',
    cd: 7,
    v: 3.1,
    d: 'Đứng yên khi có quái gần thì cứ 7 giây thu khí rồi bung sóng {v} công quanh thân và hồi 8% linh lực.',
  },
  co_dang_kinh: {
    n: 'Mộc Ti Đan Võng',
    when: 'chieu',
    cd: 7,
    v: 2.5,
    d: 'Tung chiêu khi dồn ít nhất hai quái gần nhau giăng lưới mộc siết {v} công, làm chậm 3 giây; từ ba con tăng 40%.',
  },
  sa_loi_chan_giai: {
    n: 'Lôi Châm Ngũ Trận',
    when: 'bao',
    cd: 6,
    v: 3.4,
    d: 'Bạo kích ở tầm 25 tới 105 đóng năm kim sét gây {v} công; trúng quái mang ấn hay trạng thái thì sét nhảy thêm hai con.',
  },
  hoang_tho_dien: {
    n: 'Phục Địa Thạch Bích',
    when: 'biDanh',
    cd: 8,
    v: 5,
    d: 'Bị đánh khi có ít nhất hai quái vây gần thì dựng đôi vách đá ép sập {v} công, choáng và khoác khiên 12% sinh lực.',
  },
  xich_linh_quyet: {
    n: 'Xích Xà Nhiễu Trận',
    when: 'danh',
    cd: 6,
    every: 6,
    v: 4,
    d: 'Đứng yên đánh đủ sáu đòn thường thả đôi xà lửa xoắn nổ {v} công và đốt; quái đang cháy chịu thêm 45%.',
  },
  thai_vi_chuyen_kinh: {
    n: 'Âm Dương Nghịch Xung',
    when: 'luot',
    cd: 6.5,
    v: 4.8,
    d: 'Lướt sát quái mở vòng âm dương kéo nổ {v} công; vừa né xuyên đòn địch thì lực nổ tăng 50% và hồi 6% sinh lực.',
  },
  ngan_ba_hai_kinh: {
    n: 'Nghịch Lưu Thủy Kính',
    when: 'bao',
    cd: 6.5,
    v: 2.8,
    d: 'Bạo kích trong tầm 95 mở gương nước phóng cột sóng {v} công; trúng quái bị chậm hay mang ấn thì dội thêm nhịp thứ hai.',
  },
  thanh_phong_buoc: {
    n: 'Phong Diên Đoạn Tuyến',
    when: 'luot',
    cd: 7,
    v: 4.68,
    d: 'Lướt sát quái căng sáu sợi chỉ gió giật cắt {v} công; vừa né xuyên đòn địch thì chỉ nổ thêm một nhịp mạnh 45%.',
  },
  tu_cuc_bang_dien: {
    n: 'Hàn Uyên Tỏa Phách',
    when: 'ha',
    cd: 6,
    v: 4.2,
    d: 'Hạ quái khi quanh đó còn địch dựng lăng trụ băng bắn bốn mũi {v} công; trúng quái bị chậm mạnh thêm 45% và đóng băng.',
  },
  doan_kim_luc: {
    n: 'Tứ Phương Kim Tỏa',
    when: 'ket',
    cd: 6.5,
    v: 2.28,
    d: 'Áp sát trong tầm 62 ra đòn kết gọi bốn đao vàng cắt chéo {v} công và phá giáp; mục tiêu mang ấn thì bạo kích.',
  },

  // ===== Thiên cấp =====
  xuan_lam_linh_kinh: {
    n: 'Thanh Đằng Trảm Ảnh',
    when: 'danh',
    cd: 8,
    every: 7,
    v: 4.2,
    d: 'Đứng yên áp sát đánh đủ bảy đòn thường quất ba roi gai {v} công và hút máu; trúng từ hai quái tăng 35% lực.',
  },
  uy_hai_dao_kinh: {
    n: 'Trọng Thủy Áp Đỉnh',
    when: 'chieu',
    cd: 8.5,
    v: 3.8,
    d: 'Tung chiêu khi dồn ít nhất hai quái nén chưởng trọng thủy {v} công và làm chậm; đang nối chiêu thì lực tăng 40%.',
  },
  cuu_nhac_tram_dien: {
    n: 'Trầm Nhạc Hợp Kình',
    when: 'ket',
    cd: 8,
    v: 3.8,
    d: 'Áp sát trong tầm 65 ra đòn kết gọi đôi chưởng đá kẹp sập {v} công và choáng; quái mang ấn hay trạng thái chịu thêm 45%.',
  },
  tinh_hoa_luyen_kinh: {
    n: 'Phượng Linh Đạp Diễm',
    when: 'ha',
    cd: 8,
    v: 5.4,
    d: 'Hạ quái khi quanh đó còn địch gọi hỏa phượng lao nối qua tối đa ba con gây {v} công; quái đang cháy nổ thêm 40%.',
  },
  bach_kiem_than_giai: {
    n: 'Bạch Hổ Trảm Cương',
    when: 'bao',
    cd: 8,
    v: 4.32,
    d: 'Bạo kích trong tầm 78 gọi bóng Bạch Hổ vồ ngang chém {v} công và phá giáp; đánh sau lưng hay quái có ấn tăng 45%.',
  },
  han_quy_ngung_dien: {
    n: 'Huyền Quy Trấn Hàn',
    when: 'biDanh',
    cd: 10,
    v: 6.2,
    d: 'Đứng yên hoặc bị hai quái vây khi trúng đòn gọi Huyền Quy tạo khiên 18% và phản {v} công; dưới 60% máu tăng 45%.',
  },
  tieu_loi_soc_kinh: {
    n: 'Tử Lôi Liệt Giới',
    when: 'chieu',
    cd: 9,
    v: 5.4,
    d: 'Tung chiêu khi có hai quái thẳng hàng rạch tia sét chữ Z nổ ba điểm {v} công; có hai khí ấn hay nối chiêu tăng 40%.',
  },

  // ===== Linh cấp =====
  hao_kim_phap_kinh: {
    n: 'Hạo Kim Lưỡng Chưởng',
    when: 'ket',
    cd: 10,
    v: 6.12,
    d: 'Đòn kết khi dồn hai quái trước mặt gọi Kim Thân giáng đôi chưởng {v} công; còn khiên hay dưới 65% máu tăng 45%.',
  },
  chu_diem_liet_kinh: {
    n: 'Kỳ Lân Phần Dã',
    when: 'danh',
    cd: 10,
    every: 8,
    v: 6.8,
    d: 'Đứng yên đánh đủ tám đòn thường gọi hỏa Kỳ Lân phi vòng cung nổ {v} công; quái cháy hay mang ấn chịu thêm 45%.',
  },
  van_loi_uyen_dien: {
    n: 'Lôi Mãng Quấn Thiên',
    when: 'ha',
    cd: 10,
    v: 7.2,
    d: 'Hạ quái khi còn địch gần gọi lôi long quật vòng sét {v} công; quái choáng hay mang ấn bị hút vào tâm, đau thêm 45%.',
  },
  tinh_suong_nguyet_dien: {
    n: 'Băng Hồn Tĩnh Vực',
    when: 'nhip',
    cd: 10.5,
    v: 6,
    d: 'Đứng yên khi có hai quái gần thì cứ 10,5 giây mở tinh vực băng nổ {v} công; quái bị chậm hay đóng băng chịu thêm 40%.',
  },
  vo_hinh_phong_kinh: {
    n: 'Ma Ảnh Đoạn Hư',
    when: 'luot',
    cd: 10,
    v: 7.4,
    d: 'Lướt sát quái hiện ma ảnh chém đôi nhát chữ X {v} công; vừa né xuyên đòn địch thì nhát hai bạo kích và tăng 50% lực.',
  },
};
