// Dữ liệu bộ riêng Phiến (T111, docs/117): khí ấn Mắt Gió, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const PHIEN_AN: BoBinhDef = {
  pre: 'phien',
  an: {
    n: 'Mắt Gió',
    ic: 'i/phien_linh',
    kieu: 'dat',
    d: 'Xoáy nhỏ hút nhẹ quái gần; chiêu quạt thổi đẩy bay cắt quái, hai ấn chạm nhau nhập thành lốc lớn.',
  },
};

export const PHIEN_CHIEU: Record<string, SkillInfo> = {
  phien_k: {
    n: 'Khởi Phong Triển Phiến',
    cd: 5,
    mp: 18,
    d: 'Phất đôi cánh gió rải 3 Mắt Gió quanh mục tiêu. Ấn mới chạm ấn cũ nhập lốc mạnh thêm 40%.',
  },
  phien_linh: {
    n: 'Tống Phong Du Vân',
    cd: 6.5,
    mp: 24,
    d: 'Tung luồng gió đẩy mọi Mắt Gió trước mặt bay cắt xuyên bầy. Đẩy trúng lốc đã nhập mạnh thêm 42%.',
  },
  phien_the: {
    n: 'Thanh Phong Hồi Vệ',
    cd: 7.5,
    mp: 22,
    d: 'Xoay gió khoác khiên 12%, bạt đạn địch và đẩy Mắt Gió ra. Bạt đạn hay đẩy lốc nhập mạnh thêm 42%.',
  },
  phien_hon: {
    n: 'Hấp Phong Nhiếp Ảnh',
    cd: 7.5,
    mp: 24,
    d: 'Xoáy tâm hút quái và Mắt Gió tụ vào giữa làm chậm mạnh. Có lốc nhập hay từ 4 ấn mạnh thêm 44%.',
  },
  phien_h: {
    n: 'Bát Phong Quyển Địa',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Mắt Gió dựng đại long quyển cắt dồn rồi nổ lá bụi. Tiêu từ 4 ấn hay có lốc mạnh thêm 42%.',
  },
  phien_lan: {
    n: 'Phất Lan Tả Hữu',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'viem',
    luc: 0.81,
    d: 'Đôi dải gió cong tạt chéo hai sườn, bạt đạn và dồn Mắt Gió. Quét lốc nhập hay bạt đạn mạnh thêm 42%.',
  },
  phien_thoi: {
    n: 'Tuyết Lãng Phiến Ba',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'tuyet',
    luc: 1,
    d: 'Quạt ba tầng sóng gió mở hành lang 1,6 giây trôi Mắt Gió và bạt đạn. Đẩy lốc nhập mạnh thêm 44%.',
  },
  phien_cuc: {
    n: 'Lăng Tiêu Phong Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 0.93,
    d: 'Mở lĩnh vực gió 2,5 giây với 6 cột lốc viền, xoay Mắt Gió rồi chém chốt. Có lốc hay 4 ấn +44%.',
  },
  phien_thien: {
    n: 'Vạn Phong Quy Nhất Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1.16,
    d: 'Mở lĩnh vực bão 3,4 giây với 8 vòi rồng viền, lặng gió rồi bung đại cuồng phong. Có lốc hay 4 ấn +45%.',
  },
};

export const PHIEN_PHAP: Record<string, ArtDef> = {
  thanh_phien_quyet: {
    n: 'Thanh Lam Phiến Quyết',
    g: 10,
    el: 'phong',
    bo: 'phien',
    fx: { spd: 0.075, skill: 0.065, el: 0.125 },
    d: 'Mượn luồng gió thanh lam nơi hải đảo nhập vào nan quạt, mỗi lần phất chiêu đều đẩy Mắt Gió lao đi.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  thien_la_phien_dien: {
    n: 'Thiên La Ngự Phiến Điển',
    g: 17,
    el: 'phong',
    bo: 'phien',
    fx: { spd: 0.095, skill: 0.095, cd: 0.055, el: 0.175 },
    d: 'Tập hợp gió bão biển tinh vụ nơi cổ chiến trường, sáu nhịp phất quạt liền dựng đôi cột cuồng phong.',
    src: 'Hạ Trầm Uyên Hạm Linh ở Trầm Hạm Hải',
    boss: 'ham_linh',
  },
};

export const PHIEN_THAN: Record<string, PowerDef> = {
  thanh_phien_quyet: {
    n: 'Lạc Diệp Thôi Phong',
    when: 'chieu',
    cd: 6.5,
    v: 3.9,
    d: 'Tung chiêu khi cầm Phiến quạt gió đẩy Mắt Gió lao cắt {v} công; trúng quái đang chậm tăng 42%.',
  },
  thien_la_phien_dien: {
    n: 'Vô Biên Phong Trận',
    when: 'danh',
    cd: 8.5,
    every: 6,
    v: 2.1,
    d: 'Đủ sáu đòn thường khi cầm Phiến dựng đôi cột gió bạt đạn cắt {v} công quanh Mắt Gió; có lốc tăng 45%.',
  },
};

export const PHIEN_YC: Record<string, readonly [string, string]> = {
  phien_lan: ['x_tap', 'x_giap'],
  phien_thoi: ['d_ranh', 'd_tuong'],
  phien_cuc: ['t_hoanh', 't_phong'],
  phien_thien: ['l_dao', 'l_hoa'],
};
