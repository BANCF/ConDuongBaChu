// Dữ liệu bộ riêng Loan đao (T111, docs/117): khí ấn Phong Đao Ảnh, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const LOANDAO_AN: BoBinhDef = {
  pre: 'loandao',
  an: {
    n: 'Phong Đao Ảnh',
    ic: 'i/loan_dao_linh',
    kieu: 'than',
    d: 'Lưỡi đao cong mờ quay quanh thân, càng nhiều quay càng nhanh và tự cứa nhẹ con áp sát; chạy liên tục từ 0,6 giây chiêu mạnh thêm.',
  },
};

export const LOANDAO_CHIEU: Record<string, SkillInfo> = {
  loandao_k: {
    n: 'Cuồng Sa Khởi Đao',
    cd: 5,
    mp: 18,
    d: 'Múa đao lướt thấp cuốn bụi cát sát đất, gọi 3 Phong Đao Ảnh quanh thân. Chạy liên tục 0,6s +42%.',
  },
  loandao_linh: {
    n: 'Toàn Sa Loạn Vũ',
    cd: 6.5,
    mp: 24,
    d: 'Vừa chạy vừa xoay đao cuốn lốc bụi thấp sát đất cắt liên tiếp ven đường. Chạy liên tục 0,6s +44%.',
  },
  loandao_the: {
    n: 'Bão Cát Hộ Hành',
    cd: 7,
    mp: 22,
    d: 'Khiên 13%, tăng tốc chạy 3,5 giây, vừa chạy vừa xoay bão cát đẩy cắt quanh thân. Chạy 0,6s +42%.',
  },
  loandao_hon: {
    n: 'Sa Lốc Khóa Bộ',
    cd: 7,
    mp: 24,
    d: 'Cuốn bụi cát thành vòng xoáy thấp trói chân bầy, chậm 3 giây và khựng ngắn. Chạy liên tục 0,6s +44%.',
  },
  loandao_h: {
    n: 'Đại Mạc Cuồng Loan',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Phong Đao Ảnh vừa chạy vừa xoay đại bão cát cắt rồi nổ. Chạy liên tục 0,6s hay 4 ấn +45%.',
  },
  loandao_xoay: {
    n: 'Lưu Sa Hoàn Đao',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'truc',
    luc: 1,
    d: 'Vừa chạy vừa xoay hai nhịp lốc đao thấp sát đất kéo bụi cát quét rộng. Chạy liên tục 0,6s +42%.',
  },
  loandao_cat: {
    n: 'Hoàng Sa Quyển Nhận',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'viem',
    luc: 1,
    d: 'Mở trận bão cát sát đất 1,7 giây cuộn lưỡi đao xoáy cắt rồi bung nổ. Chạy liên tục 0,6s +44%.',
  },
  loandao_bao: {
    n: 'Cuồng Phong Sa Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở sa vực 2,5 giây với 6 xoáy đao cong viền, lốc thấp cuốn cắt rồi nổ tâm. Chạy liên tục 0,6s +44%.',
  },
  loandao_mac: {
    n: 'Thái Hoang Bão Sa Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới bão cát 3,4 giây với 8 cột bụi đao viền, lặng rồi đại lốc quét sân. Chạy liên tục 0,6s +45%.',
  },
};

export const LOANDAO_PHAP: Record<string, ArtDef> = {
  hoang_sa_loan_quyet: {
    n: 'Hoàng Sa Loan Đao Quyết',
    g: 10,
    el: 'phong',
    bo: 'loan_dao',
    fx: { spd: 0.08, atk: 0.06, el: 0.125 },
    d: 'Luyện bước múa đao không ngừng nghỉ giữa rừng gió U Nguyên, tung chiêu liền cuốn lốc cát thấp cắt quanh chân.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  kiep_sa_loan_dien: {
    n: 'Kiếp Sa Lôi Loan Điển',
    g: 17,
    el: 'loi',
    bo: 'loan_dao',
    fx: { spd: 0.085, crit: 0.06, skill: 0.09, el: 0.175 },
    d: 'Ngộ đường đao quét sấm của Kiếp Ảnh Thiên Vệ, bão cát lôi đao tự nổi theo nhịp chân quét sạch bầy địch áp sát.',
    src: 'Hạ Kiếp Ảnh Thiên Vệ ở Đoạn Môn Kiếp Cảnh',
    boss: 'kiep_anh_chu',
  },
};

export const LOANDAO_THAN: Record<string, PowerDef> = {
  hoang_sa_loan_quyet: {
    n: 'Cát Cuốn Theo Chân',
    when: 'chieu',
    cd: 6,
    v: 5.2,
    d: 'Tung chiêu cầm Loan đao cuốn lốc bụi cát thấp kèm lưỡi đao cong gây {v} công quanh thân; đang chạy từ 0,6 giây tăng 44%.',
  },
  kiep_sa_loan_dien: {
    n: 'Bão Loan Quét Trận',
    when: 'nhip',
    cd: 7.5,
    v: 5.6,
    d: 'Cầm Loan đao có quái gần cứ 7,5 giây xoay bão cát lôi đao cắt {v} công quanh chân; từ 3 ấn hay chạy 0,6 giây tăng 45%.',
  },
};

export const LOANDAO_YC: Record<string, readonly [string, string]> = {
  loandao_xoay: ['x_tap', 'x_giap'],
  loandao_cat: ['d_ranh', 'd_duong'],
  loandao_bao: ['t_hoanh', 't_phong'],
  loandao_mac: ['l_dao', 'l_hoa'],
};
