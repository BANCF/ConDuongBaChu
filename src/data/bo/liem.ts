// Dữ liệu bộ riêng Liêm (T111, docs/117): khí ấn Hồn Ngân, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const LIEM_AN: BoBinhDef = {
  pre: 'liem',
  an: {
    n: 'Hồn Ngân',
    ic: 'i/liem_linh',
    kieu: 'quai',
    d: 'Vệt liềm trăng khuyết khắc sau lưng quái; trúng ở rìa lưỡi khắc thêm, chiêu gặt thu về chém dọc đường và hồi máu.',
  },
};

export const LIEM_CHIEU: Record<string, SkillInfo> = {
  liem_k: {
    n: 'Loan Nguyệt Khắc Hồn',
    cd: 5,
    mp: 18,
    d: 'Vung lưỡi hái tầm 120 khắc Hồn Ngân. Trúng ở rìa lưỡi (xa hơn nửa tầm) mạnh thêm 42% và khắc thêm ấn.',
  },
  liem_linh: {
    n: 'Thu Hồn Nhất Trảm',
    cd: 6.5,
    mp: 24,
    d: 'Gặt ngược thu mọi Hồn Ngân bay chém về người, hồi tối đa 6% máu. Địch dưới 30% máu +45% (trùm 15%).',
  },
  liem_the: {
    n: 'Hồi Liêm Hộ Tức',
    cd: 7,
    mp: 22,
    d: 'Lùi bước khoác khiên 12%, xoay liêm đẩy quái sát thân ra rìa. Hất quái áp sát ra rìa +42% và khắc ấn.',
  },
  liem_hon: {
    n: 'U Ảnh Câu Phách',
    cd: 7.5,
    mp: 24,
    d: 'Ném lưỡi hái móc kéo quái về tầm rìa và làm chậm mạnh. Móc quái có Hồn Ngân ở rìa +44% và hồi 3% máu.',
  },
  liem_h: {
    n: 'Vạn Hồn Quy Liêm',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Hồn Ngân chém đại liềm gặt hồn mờ, hồi 5% máu. Từ 4 ấn hay địch dưới 30% máu +45% (trùm 15%).',
  },
  liem_hoanh: {
    n: 'Hoành Nguyệt Tiệt Ảnh',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'truc',
    luc: 1,
    d: 'Lướt nghiêng giữ cự ly rìa cắt chéo đôi trăng khuyết. Trúng ở rìa lưỡi (60 tới 120) +44% và khắc ấn.',
  },
  liem_truy: {
    n: 'Câu Hồn Đoạn Dạ',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'viem',
    luc: 1,
    d: 'Quăng đại liềm bay xoay số 8 để vệt tối 1,6 giây rồi gặt về. Cắt quái mang ấn ở rìa vòng bay +44%.',
  },
  liem_nguyet: {
    n: 'Tàn Nguyệt Thu Hồn Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở lĩnh vực u nguyệt 2,5 giây với 6 bóng liềm viền, chém rồi thu hồn. Dưới 30% máu hay 4 ấn +44%.',
  },
  liem_minh: {
    n: 'Huyền Minh Đoạt Phách Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại vực trăng khuyết 3,4 giây với 8 đại liềm viền, lặng rồi khép gặt hồn. Dưới 30% hay 4 ấn +45%.',
  },
};

export const LIEM_PHAP: Record<string, ArtDef> = {
  huyet_liem_quyet: {
    n: 'Hàn Nguyệt Liêm Quyết',
    g: 10,
    el: 'kim',
    bo: 'liem',
    fx: { atk: 0.065, pen: 0.06, el: 0.125 },
    d: 'Rèn lưỡi hái theo dáng trăng lạnh Băng Thiên, mỗi nhát kết đều chém thêm vành trăng ở rìa tầm khắc Hồn Ngân.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  u_nguyet_liem_dien: {
    n: 'U Nguyệt Thu Phách Điển',
    g: 17,
    el: 'bang',
    bo: 'liem',
    fx: { atk: 0.095, crit: 0.055, pen: 0.08, el: 0.175 },
    d: 'Lĩnh hội đao ý lạnh ngắt của Đoạn Nhẫn Kiếm Chủ, một đòn chí mạng liền gọi bóng đại liềm gặt sạch hồn mờ.',
    src: 'Hạ Đoạn Nhẫn Kiếm Chủ ở Táng Giáp Nguyên',
    boss: 'kiem_chu',
  },
};

export const LIEM_THAN: Record<string, PowerDef> = {
  huyet_liem_quyet: {
    n: 'Nguyệt Duyên Đoạt Hồn',
    when: 'ket',
    cd: 6,
    v: 7.2,
    d: 'Đòn kết khi cầm Liêm chém vành trăng ở rìa tầm {v} công và khắc Hồn Ngân; địch mang ấn hay dưới 30% máu tăng 42%.',
  },
  u_nguyet_liem_dien: {
    n: 'Tàn Phách Quy Liêm',
    when: 'bao',
    cd: 6.5,
    v: 7.4,
    d: 'Bạo kích khi cầm Liêm gọi bóng liềm thủy mặc cắt {v} công và hồi 3% máu; mục tiêu mang Hồn Ngân tăng 45%.',
  },
};

export const LIEM_YC: Record<string, readonly [string, string]> = {
  liem_hoanh: ['x_song', 'x_ne'],
  liem_truy: ['d_ranh', 'd_neo'],
  liem_nguyet: ['t_hoanh', 't_don'],
  liem_minh: ['l_doat', 'l_hoa'],
};
