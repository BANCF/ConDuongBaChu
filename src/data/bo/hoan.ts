// Dữ liệu bộ riêng Hoàn (T111, docs/117): khí ấn Hoàn Ảnh, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const HOAN_AN: BoBinhDef = {
  pre: 'hoan',
  an: {
    n: 'Hoàn Ảnh',
    ic: 'i/hoan_linh',
    kieu: 'than',
    d: 'Các vòng sáng quay quanh thân; bước vào đường vòng bay về để bắt, nhận thêm ấn và tăng mạnh chiêu kế.',
  },
};

export const HOAN_CHIEU: Record<string, SkillInfo> = {
  hoan_k: {
    n: 'Khởi Hoàn Toàn Ảnh',
    cd: 5,
    mp: 18,
    d: 'Phóng đôi vòng nảy giữa hai quái rồi quay về để bắt, tích 3 Hoàn Ảnh. Vừa bắt được vòng mạnh thêm 42%.',
  },
  hoan_linh: {
    n: 'Liên Hoàn Khởi Bích',
    cd: 6,
    mp: 24,
    d: 'Ném đại hoàn nảy liên tiếp qua bốn quái hoặc mép sân rồi quay về để bắt. Vừa bắt vòng mạnh thêm 44%.',
  },
  hoan_the: {
    n: 'Trùng Hoàn Hộ Tịch',
    cd: 7,
    mp: 22,
    d: 'Dựng ba vòng lồng nhau quanh thân khoác khiên 14%, chặn đạn địch và đẩy quái. Chặn đạn hay bắt vòng +42%.',
  },
  hoan_hon: {
    n: 'Tỏa Mạch Đại Hoàn',
    cd: 7,
    mp: 24,
    d: 'Ném vòng lớn trùm xuống khóa chậm 3,2 giây, khựng ngắn rồi bật về để bắt. Bắt vòng hay quái chậm +44%.',
  },
  hoan_h: {
    n: 'Cửu Hoàn Quy Tâm',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Hoàn Ảnh tung dàn vòng lồng đan chéo nảy khắp bầy rồi ép nổ tâm. Bắt vòng hay 4 ấn +45%.',
  },
  hoan_song: {
    n: 'Song Luân Hồi Toàn',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'dao',
    luc: 1,
    d: 'Tung hai vòng cắt số 8 ngược chiều quanh mục tiêu, chặn đạn rồi bay về để bắt. Bắt vòng hay 4 ấn +42%.',
  },
  hoan_long: {
    n: 'Ngũ Hoàn Khóa Ảnh',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'tuyet',
    luc: 1,
    d: 'Năm vòng lồng tầng quay 1,7 giây cắt chặn đạn rồi nổ tâm và bật vòng về. Bắt vòng hay 4 ấn +44%.',
  },
  hoan_vuc: {
    n: 'Kim Luân Toàn Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở vực hoàn 2,5 giây với 6 đại hoàn viền, vòng nảy liên hoàn rồi lồng khép nổ. Bắt vòng hay 4 ấn +44%.',
  },
  hoan_gioi: {
    n: 'Vạn Hoàn Quy Nhất Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại giới 3,4 giây với 8 vòng hoa văn viền, chặn đạn, lặng rồi chín vòng ép sập. Bắt vòng hay 4 ấn +45%.',
  },
};

export const HOAN_PHAP: Record<string, ArtDef> = {
  kim_luan_hoan_quyet: {
    n: 'Kim Luân Hồi Hoàn Quyết',
    g: 10,
    el: 'tho',
    bo: 'hoan',
    fx: { df: 0.075, max: 0.095, el: 0.12 },
    d: 'Luyện thế vòng dày chắc dưới gió tuyết Băng Thiên, tung chiêu liền phóng vòng nảy chặn đạn bay về tay.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  ngoc_hoan_tinh_dien: {
    n: 'Ngọc Luân Chuyển Hoàn Điển',
    g: 17,
    el: 'kim',
    bo: 'hoan',
    fx: { atk: 0.09, df: 0.11, pen: 0.08, el: 0.17 },
    d: 'Lĩnh hội vành ngọc xoay nhanh của Thủ Điện Ngọc Tướng, sáu nhịp đòn thường liền dựng đôi vòng ngọc cắt giáp.',
    src: 'Hạ Thủ Điện Ngọc Tướng ở Trụy Tinh Cổ Điện',
    boss: 'ngoc_tuong',
  },
};

export const HOAN_THAN: Record<string, PowerDef> = {
  kim_luan_hoan_quyet: {
    n: 'Hoàn Ảnh Chặn Phong',
    when: 'chieu',
    cd: 6,
    v: 6.3,
    d: 'Tung chiêu cầm Hoàn phóng vòng xoay chặn đạn nảy giữa quái gây {v} công rồi bay về để bắt; vừa bắt vòng tăng 44%.',
  },
  ngoc_hoan_tinh_dien: {
    n: 'Trùng Luân Phá Giáp',
    when: 'danh',
    every: 6,
    cd: 8,
    v: 4.5,
    d: 'Đủ sáu đòn thường cầm Hoàn dựng đôi vòng ngọc lồng xoay cắt {v} công và chặn đạn; từ 3 ấn hay bắt vòng tăng 45%.',
  },
};

export const HOAN_YC: Record<string, readonly [string, string]> = {
  hoan_song: ['x_tap', 'x_giap'],
  hoan_long: ['d_hoa', 'd_duong'],
  hoan_vuc: ['t_co', 't_don'],
  hoan_gioi: ['l_truyen', 'l_hoan'],
};
