// Dữ liệu bộ riêng Côn (T111, docs/117): khí ấn Côn Ảnh Hộ Thân, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
// Đặt tên file con-bo.ts thay vì con.ts để tránh tên thiết bị dành riêng CON trên Windows.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const CON_AN: BoBinhDef = {
  pre: 'con',
  an: {
    n: 'Côn Ảnh Hộ Thân',
    ic: 'i/con_linh',
    kieu: 'than',
    d: 'Các khúc côn ảnh dựng quanh thân như hàng rào, đỡ đạn hay đòn đánh thì vỡ một khúc; mỗi chiêu thứ ba trong chuỗi 5 giây mạnh thêm.',
  },
};

export const CON_CHIEU: Record<string, SkillInfo> = {
  con_k: {
    n: 'Tam Hoàn Khởi Côn',
    cd: 5,
    mp: 18,
    d: 'Múa đĩa côn hoa tròn đều, điểm ba sóng khí, dựng 3 Côn Ảnh Hộ Thân. Chiêu thứ ba trong 5s +42%.',
  },
  con_linh: {
    n: 'Điểm Hoa Liên Côn',
    cd: 6.5,
    mp: 24,
    d: 'Đầu côn phóng dài điểm liên tiếp sáu chấm tròn sóng khí đều tay vào bầy. Chiêu thứ ba trong 5s +44%.',
  },
  con_the: {
    n: 'Mật Hoa Hộ Côn',
    cd: 6.5,
    mp: 22,
    d: 'Múa đĩa côn hoa kín thân khoác khiên 14%, gạt đạn địch và đẩy đều bầy. Chiêu thứ ba trong 5s +42%.',
  },
  con_hon: {
    n: 'Định Tâm Điểm Huyệt',
    cd: 7,
    mp: 24,
    d: 'Đầu côn phóng dài điểm sóng khí khóa chậm 3 giây, khựng ngắn và phá giáp. Chiêu thứ ba trong 5s +44%.',
  },
  con_h: {
    n: 'Cửu Chuyển Đại Côn Hoa',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Côn Ảnh dựng đại đĩa côn hoa quét dài rồi điểm chấn tâm. Nhịp ba 5s hay 4 ấn +45%.',
  },
  con_hoa: {
    n: 'Song Hoa Quét Địa',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'truc',
    luc: 1,
    d: 'Côn dài quét ngang hai vòng tròn đều, điểm sóng khí và gạt đạn địch. Chiêu thứ ba trong 5s +42%.',
  },
  con_dai: {
    n: 'Trường Côn Hoành Tảo',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'tuyet',
    luc: 1,
    d: 'Xoay côn dài mở vòng sóng khí 1,7s, điểm ba hồi chấm tròn rồi quét chốt. Chiêu thứ ba 5s +44%.',
  },
  con_vien: {
    n: 'Viên Mãn Côn Hoa Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở lĩnh vực tròn đều 2,5s với 6 hàng rào côn viền, đĩa mờ xoay đều. Chiêu thứ ba trong 5s +44%.',
  },
  con_thien: {
    n: 'Hỗn Nguyên Côn Hoa Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới côn hoa 3,4s với 8 trụ côn viền, gạt đạn, lặng rồi quét tròn sân. Nhịp ba 5s +45%.',
  },
};

export const CON_PHAP: Record<string, ArtDef> = {
  vien_hoa_con_quyet: {
    n: 'Viên Hoa Mật Côn Quyết',
    g: 10,
    el: 'moc',
    bo: 'con',
    fx: { df: 0.08, max: 0.09, el: 0.125 },
    d: 'Luyện côn hoa kín thân theo dáng trúc U Nguyên, bị đánh liền khoác khiên xoay đĩa gạt đạn đẩy chấn.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  phong_tuy_con_dien: {
    n: 'Phong Tủy Lưu Côn Điển',
    g: 17,
    el: 'phong',
    bo: 'con',
    fx: { spd: 0.085, combo: 0.085, skill: 0.09, el: 0.175 },
    d: 'Ngộ nhịp gió tròn của Phong Tủy Hóa Hình, đủ sáu đòn thường liền phóng đầu côn điểm ba sóng tròn.',
    src: 'Hạ Phong Tủy Hóa Hình ở Đoạn Tinh Nhai',
    boss: 'di_phong',
  },
};

export const CON_THAN: Record<string, PowerDef> = {
  vien_hoa_con_quyet: {
    n: 'Côn Hoa Phản Chấn',
    when: 'biDanh',
    cd: 4.5,
    v: 6.4,
    d: 'Bị đánh cầm Côn khoác khiên 10%, xoay đĩa côn hoa gạt đạn chấn {v} công quanh thân; nhịp ba tăng 44%.',
  },
  phong_tuy_con_dien: {
    n: 'Tam Điệp Điểm Côn',
    when: 'danh',
    every: 6,
    cd: 7.5,
    v: 4.3,
    d: 'Đủ sáu đòn cầm Côn phóng dài điểm ba sóng tròn gây {v} công; đang nhịp ba hay từ 3 ấn tăng 45%.',
  },
};

export const CON_YC: Record<string, readonly [string, string]> = {
  con_hoa: ['x_tap', 'x_giap'],
  con_dai: ['d_hoa', 'd_duong'],
  con_vien: ['t_co', 't_don'],
  con_thien: ['l_truyen', 'l_hoa'],
};
