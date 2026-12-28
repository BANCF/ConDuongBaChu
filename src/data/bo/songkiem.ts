// Dữ liệu bộ riêng Song kiếm (T111, docs/117): khí ấn Song Kiếm Ảnh, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const SONGKIEM_AN: BoBinhDef = {
  pre: 'songkiem',
  an: {
    n: 'Song Kiếm Ảnh',
    ic: 'i/song_kiem_linh',
    kieu: 'than',
    d: 'Cặp kiếm ảnh nhỏ một sáng một tối bay quanh thân; ra chiêu khác thế Dương hoặc Âm trong 4 giây sẽ mạnh thêm.',
  },
};

export const SONGKIEM_CHIEU: Record<string, SkillInfo> = {
  songkiem_k: {
    n: 'Nhật Nguyệt Khởi Song',
    cd: 5,
    mp: 18,
    d: 'Thế Dương. Chém đôi vệt sáng tối đan chéo, sinh 3 Song Kiếm Ảnh. Nối sau thế Âm trong 4 giây +42%.',
  },
  songkiem_linh: {
    n: 'Âm Dương Giao Thác',
    cd: 6.5,
    mp: 24,
    d: 'Thế Âm. Xoay đôi kiếm sáng tối ngược chiều kiểu thái cực cắt nhiều nhịp. Nối sau thế Dương 4s +44%.',
  },
  songkiem_the: {
    n: 'Lưỡng Nghi Hộ Chuyển',
    cd: 6,
    mp: 22,
    d: 'Thế Dương. Khiên 12%, chạy nhanh 3 giây, xoay thái cực hai màu đẩy quái. Nối sau thế Âm 4s +42%.',
  },
  songkiem_hon: {
    n: 'Hàn Ảnh Tỏa Linh',
    cd: 7,
    mp: 24,
    d: 'Thế Âm. Đôi kiếm tối sáng kẹp gọng kìm chậm 3 giây, khựng ngắn, phá giáp. Nối sau thế Dương 4s +44%.',
  },
  songkiem_h: {
    n: 'Thái Cực Hợp Kiếm',
    cd: 15,
    mp: 40,
    d: 'Hợp hai thế. Tiêu Song Kiếm Ảnh xoay nhập sáng tối nổ thái cực. Nối sau thế khác 4s hay 4 ấn +45%.',
  },
  songkiem_giao: {
    n: 'Song Yến Xuyên Tuyết',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'tuyet',
    luc: 1,
    d: 'Thế Dương. Lướt ngắn chém hai cặp kiếm sáng tối giao cắt chéo hai nhịp. Nối sau thế Âm 4s +42%.',
  },
  songkiem_cuc: {
    n: 'Huyền Quang Luân Kiếm',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'dao',
    luc: 1,
    d: 'Thế Âm. Mở trận thái cực 1,7 giây xoay cặp kiếm sáng tối cắt rồi nổ. Nối sau thế Dương 4s +44%.',
  },
  songkiem_nghi: {
    n: 'Lưỡng Cực Kiếm Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Thế Dương. Mở kiếm vực 2,5 giây với 6 cặp kiếm viền, đan cắt rồi chốt. Nối sau thế Âm 4s +44%.',
  },
  songkiem_thai: {
    n: 'Vạn Tượng Thái Cực Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Thế Âm. Đại giới 3,4 giây với 8 cặp song kiếm viền, lặng rồi khép nổ. Nối sau thế Dương 4s +45%.',
  },
};

export const SONGKIEM_PHAP: Record<string, ArtDef> = {
  luong_nghi_song_quyet: {
    n: 'Lưỡng Nghi Song Kiếm Quyết',
    g: 10,
    el: 'kim',
    bo: 'song_kiem',
    fx: { atk: 0.065, crit: 0.045, el: 0.125 },
    d: 'Luyện đôi kiếm sáng tối giao hòa giữa tuyết trắng Băng Thiên, mỗi lần tung chiêu liền gọi cặp kiếm thái cực cắt chéo.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  thai_cuc_song_dien: {
    n: 'Thái Cực Giao Phong Điển',
    g: 17,
    el: 'thuy',
    bo: 'song_kiem',
    fx: { atk: 0.09, cd: 0.055, skill: 0.09, el: 0.175 },
    d: 'Ngộ nhịp xoay đảo của Trầm Khoang Cơ Tướng, đủ sáu đòn thường liền xoay đôi kiếm ảnh sáng tối cắt hai hồi.',
    src: 'Hạ Trầm Khoang Cơ Tướng ở Tinh Vụ Trầm Khoang',
    boss: 'khoang_chu',
  },
};

export const SONGKIEM_THAN: Record<string, PowerDef> = {
  luong_nghi_song_quyet: {
    n: 'Nhật Nguyệt Tương Sinh',
    when: 'chieu',
    cd: 6,
    v: 6.2,
    d: 'Tung chiêu cầm Song kiếm gọi cặp kiếm sáng tối cắt chéo gây {v} công; đang luân chuyển Âm Dương tăng 44%.',
  },
  thai_cuc_song_dien: {
    n: 'Âm Dương Liên Trảm',
    when: 'danh',
    every: 6,
    cd: 7.5,
    v: 4.1,
    d: 'Đủ sáu đòn thường cầm Song kiếm xoay đôi kiếm ảnh sáng tối cắt hai nhịp gây {v} công; từ 3 ấn hay luân chuyển tăng 45%.',
  },
};

export const SONGKIEM_YC: Record<string, readonly [string, string]> = {
  songkiem_giao: ['x_song', 'x_ne'],
  songkiem_cuc: ['d_hoa', 'd_duong'],
  songkiem_nghi: ['t_hoanh', 't_don'],
  songkiem_thai: ['l_dao', 'l_hoan'],
};
