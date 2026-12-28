// Dữ liệu bộ riêng Trảo (T111, docs/117): khí ấn Dấu Vuốt, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const TRAO_AN: BoBinhDef = {
  pre: 'trao',
  an: {
    n: 'Dấu Vuốt',
    ic: 'i/trao_linh',
    kieu: 'quai',
    d: 'Ba vệt cào sáng khắc trên thân con mồi; chiêu vồ nhảy giữa các Dấu Vuốt, đánh sau lưng hay con chảy máu mạnh thêm.',
  },
};

export const TRAO_CHIEU: Record<string, SkillInfo> = {
  trao_k: {
    n: 'Liệp Ảnh Khắc Trảo',
    cd: 5,
    mp: 18,
    d: 'Lao cào chéo bốn vệt rách khắc 3 Dấu Vuốt lên con mồi. Sau lưng hay con chảy máu mạnh thêm 42%.',
  },
  trao_linh: {
    n: 'Truy Ảnh Liên Phác',
    cd: 6,
    mp: 24,
    d: 'Vồ nhảy liên tiếp qua bốn con mồi mang Dấu Vuốt, mỗi bước cào ba vệt. Sau lưng hay chảy máu +44%.',
  },
  trao_the: {
    n: 'Hổ Bộ Nhiễu Bối',
    cd: 7,
    mp: 22,
    d: 'Lách sau lưng mục tiêu, khoác khiên 12%, chạy nhanh 3 giây và cào xoay. Sau lưng hay chảy máu +42%.',
  },
  trao_hon: {
    n: 'Đoạn Cân Liệp Hồn',
    cd: 7,
    mp: 24,
    d: 'Nhảy bổ khóa gân mục tiêu có Dấu Vuốt, chậm 3 giây, khựng ngắn và phá giáp. Sau lưng hay chảy máu +44%.',
  },
  trao_h: {
    n: 'Cuồng Thú Xé Bầy',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Dấu Vuốt vồ liên hoàn rồi xé năm vệt, hồi 5% máu. Sau lưng, chảy máu hay 4 ấn +45%.',
  },
  trao_xe: {
    n: 'Tứ Trảo Toái Phong',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'truc',
    luc: 1,
    d: 'Lướt sát cào chéo bốn vệt chữ X sắc lẹm rồi vồ bồi sau lưng. Sau lưng hay con chảy máu +42%.',
  },
  trao_vo: {
    n: 'Bôn Thú Liệt Hầu',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'viem',
    luc: 1,
    d: 'Bóng thú vồ hai lượt chữ Z để lại rãnh cào sáng 1,6 giây rồi xé nổ. Sau lưng hay chảy máu +44%.',
  },
  trao_san: {
    n: 'Vạn Thú Liệp Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở săn trường 2,5 giây với 6 bóng trảo viền, vồ chớp rồi xé đôi sân. Chảy máu hay 4 ấn +44%.',
  },
  trao_cuong: {
    n: 'Thái Cổ Thú Hoàng Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại giới săn mồi 3,4 giây với 8 đại trảo viền, lặng rồi xé năm vệt trời. Chảy máu hay 4 ấn +45%.',
  },
};

export const TRAO_PHAP: Record<string, ArtDef> = {
  liet_anh_trao_quyet: {
    n: 'Liệp Ảnh Trảo Tâm Quyết',
    g: 10,
    el: 'hoa',
    bo: 'trao',
    fx: { atk: 0.065, crit: 0.04, el: 0.12 },
    d: 'Luyện bộ pháp săn mồi trên biển cát nóng, mỗi đòn kết liền vồ nhanh cào bốn vệt rách khắc Dấu Vuốt.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  xich_anh_trao_dien: {
    n: 'Xích Ảnh Liệp Trảo Điển',
    g: 17,
    el: 'bang',
    bo: 'trao',
    fx: { atk: 0.095, crit: 0.055, pen: 0.08, el: 0.17 },
    d: 'Ngộ tốc độ vồ mồi đêm lạnh trên Đoạn Tinh Nhai, đòn chí mạng gọi bóng mãnh thú xé xuyên bầy mang Dấu Vuốt.',
    src: 'Hạ Tinh Dực Nga Mẫu ở Đoạn Tinh Nhai',
    boss: 'nga_mau',
  },
};

export const TRAO_THAN: Record<string, PowerDef> = {
  liet_anh_trao_quyet: {
    n: 'Tật Trảo Đột Bối',
    when: 'ket',
    cd: 6,
    v: 2.9,
    d: 'Đòn kết cầm Trảo vồ nhanh cào bốn vệt rách gây {v} công và khắc Dấu Vuốt; đánh sau lưng hay địch chảy máu tăng 44%.',
  },
  xich_anh_trao_dien: {
    n: 'Cuồng Thú Trục Ấn',
    when: 'bao',
    cd: 6.5,
    v: 3.9,
    d: 'Bạo kích cầm Trảo gọi bóng mãnh thú cào xuyên quái mang Dấu Vuốt gây {v} công và hồi 3% máu; địch chảy máu tăng 45%.',
  },
};

export const TRAO_YC: Record<string, readonly [string, string]> = {
  trao_xe: ['x_song', 'x_ne'],
  trao_vo: ['d_ranh', 'd_neo'],
  trao_san: ['t_anh', 't_phong'],
  trao_cuong: ['l_dao', 'l_dich'],
};
