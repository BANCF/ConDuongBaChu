// Dữ liệu bộ riêng Trọng kiếm (T111, docs/117): khí ấn Thạch Trụ, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const TRONGKIEM_AN: BoBinhDef = {
  pre: 'trongkiem',
  an: {
    n: 'Thạch Trụ',
    ic: 'i/trong_kiem_linh',
    kieu: 'dat',
    d: 'Trụ đá nứt khe sáng mọc chỗ kiếm bổ; chém vỡ trụ làm mảnh đá văng xuyên quái sau, vừa bị đánh trong 2 giây chiêu mạnh thêm.',
  },
};

export const TRONGKIEM_CHIEU: Record<string, SkillInfo> = {
  trongkiem_k: {
    n: 'Bổ Sơn Lập Trụ',
    cd: 5,
    mp: 18,
    d: 'Bổ một nhát nặng nứt đất, dựng 3 Thạch Trụ khe sáng quanh mục tiêu. Vừa bị đánh hay đỡ đòn 2s +42%.',
  },
  trongkiem_linh: {
    n: 'Toái Thạch Xuyên Nhai',
    cd: 6.5,
    mp: 24,
    d: 'Vung ngang đập vỡ mọi Thạch Trụ trước mặt, mảnh đá văng xuyên sau. Vừa bị đánh hay đỡ đòn 2s +44%.',
  },
  trongkiem_the: {
    n: 'Bàn Thạch Phản Kích',
    cd: 6,
    mp: 22,
    d: 'Khoác khiên 15% vững như đá rồi nện sóng đá đẩy bật bầy quanh thân. Vừa bị đánh hay đỡ đòn 2s +42%.',
  },
  trongkiem_hon: {
    n: 'Trầm Nhạc Áp Đỉnh',
    cd: 7,
    mp: 24,
    d: 'Giáng thẳng trọng kiếm lún đất, chậm 3 giây, khựng ngắn và phá giáp. Vừa bị đánh hay đỡ đòn 2s +44%.',
  },
  trongkiem_h: {
    n: 'Băng Sơn Đoạn Cốc',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Thạch Trụ nện đại trảm chẻ sâu mặt đất, đá văng tỏa. Vừa bị đánh (đỡ đòn) 2s hay 4 ấn +45%.',
  },
  trongkiem_bo: {
    n: 'Trọng Nhẫn Liệt Nham',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'viem',
    luc: 1,
    d: 'Tụ lực bổ rãnh đá dài, đập vỡ Thạch Trụ bắn mảnh đá xuyên sau. Vừa bị đánh hay đỡ đòn 2s +42%.',
  },
  trongkiem_nham: {
    n: 'Cự Nham Phá Địa',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'tuyet',
    luc: 1,
    d: 'Nện mở khe nứt phát sáng 1,7 giây, đá trồi liên tiếp rồi nổ vỡ. Vừa bị đánh hay đỡ đòn 2s +44%.',
  },
  trongkiem_son: {
    n: 'Thiên Sơn Trọng Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở sơn vực 2,5 giây với 6 Thạch Trụ viền, giáng nặng rồi chẻ sân. Vừa bị đánh hay đỡ đòn 2s +44%.',
  },
  trongkiem_nhac: {
    n: 'Thái Sơn Áp Đỉnh Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại giới núi đá 3,4 giây với 8 trụ núi viền, lặng rồi chẻ sơn. Vừa bị đánh hay đỡ đòn 2s +45%.',
  },
};

export const TRONGKIEM_PHAP: Record<string, ArtDef> = {
  ban_thach_trong_quyet: {
    n: 'Bàn Thạch Trọng Kiếm Quyết',
    g: 10,
    el: 'tho',
    bo: 'trong_kiem',
    fx: { df: 0.08, max: 0.09, el: 0.125 },
    d: 'Đứng vững đón gió cát Hoàng Sa, khi chịu đòn liền dựng khiên đá và bổ một nhát đáp trả lập thêm Thạch Trụ.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  xich_nham_trong_dien: {
    n: 'Xích Nham Khai Sơn Điển',
    g: 17,
    el: 'hoa',
    bo: 'trong_kiem',
    fx: { atk: 0.095, df: 0.105, pen: 0.08, el: 0.175 },
    d: 'Ngộ trọng thế của Xích Lô Kiếm Khôi nơi tàn lô, đòn kết giáng xuống đập vỡ Thạch Trụ bắn đá lửa phá giáp.',
    src: 'Hạ Xích Lô Kiếm Khôi ở Đoạn Kiếm Tàn Lô',
    boss: 'lo_kiem_linh',
  },
};

export const TRONGKIEM_THAN: Record<string, PowerDef> = {
  ban_thach_trong_quyet: {
    n: 'Thạch Bích Phản Trảm',
    when: 'biDanh',
    cd: 5.5,
    v: 7.8,
    d: 'Khi bị đánh cầm Trọng kiếm dựng khiên 10%, bổ sóng đá gây {v} công và lập 1 Thạch Trụ; có sẵn Thạch Trụ tăng 44%.',
  },
  xich_nham_trong_dien: {
    n: 'Cự Kiếm Toái Nhai',
    when: 'ket',
    cd: 6.5,
    v: 7.0,
    d: 'Đòn kết cầm Trọng kiếm giáng vỡ Thạch Trụ bắn mảnh đá phá giáp gây {v} công; vừa bị đánh trong 2 giây tăng 45%.',
  },
};

export const TRONGKIEM_YC: Record<string, readonly [string, string]> = {
  trongkiem_bo: ['x_tram', 'x_giap'],
  trongkiem_nham: ['d_bia', 'd_tuong'],
  trongkiem_son: ['t_co', 't_ap'],
  trongkiem_nhac: ['l_quy', 'l_dinh'],
};
