// Dữ liệu bộ riêng Phi đao (T111, docs/117): khí ấn Ảnh Nhận, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const PHIDAO_AN: BoBinhDef = {
  pre: 'phidao',
  an: {
    n: 'Ảnh Nhận',
    ic: 'i/phi_dao_linh',
    kieu: 'dat',
    d: 'Phi đao cắm đất có bóng người mờ đứng cạnh; thuấn thân hoán chỗ mở 1 giây cường hóa và gọi mọi Ảnh Nhận phóng dao.',
  },
};

export const PHIDAO_CHIEU: Record<string, SkillInfo> = {
  phidao_k: {
    n: 'Bố Ảnh Tàng Nhận',
    cd: 5,
    mp: 18,
    d: 'Phóng chùm dao mảnh thẳng hàng cắm 3 Ảnh Nhận quanh mục tiêu để bóng mờ đứng chờ. Vừa thuấn thân 1s +42%.',
  },
  phidao_linh: {
    n: 'Quần Ảnh Tề Phi',
    cd: 6.5,
    mp: 24,
    d: 'Mọi Ảnh Nhận trên sân đồng loạt phóng phi đao mảnh thẳng hàng tụ vào một mục tiêu. Vừa thuấn thân 1s +44%.',
  },
  phidao_the: {
    n: 'Hoán Ảnh Thoát Thân',
    cd: 6.5,
    mp: 22,
    d: 'Thuấn thân hoán chỗ với Ảnh Nhận xa quái, khoác khiên 12%, bỏ bóng nổ và mở 1s cường hóa. Sau thuấn +42%.',
  },
  phidao_hon: {
    n: 'Ám Ảnh Xuyên Tỏa',
    cd: 7,
    mp: 24,
    d: 'Thuấn thân tới Ảnh Nhận gần mục tiêu phóng dao bóng khóa chậm 3 giây và khựng ngắn. Vừa thuấn thân 1s +44%.',
  },
  phidao_h: {
    n: 'Thiên Nhận Huyền Không',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Ảnh Nhận treo hàng chục dao mảnh trên không rồi đồng loạt giáng xuống. Sau thuấn 1s hay 4 ấn +45%.',
  },
  phidao_quat: {
    n: 'Phiến Ảnh Mạn Nhận',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'viem',
    luc: 1,
    d: 'Lướt chéo phóng hai đợt phi đao xòe quạt mảnh thẳng hàng và cắm 1 Ảnh Nhận cuối tầm. Vừa thuấn thân 1s +42%.',
  },
  phidao_thuan: {
    n: 'Thuấn Ảnh Liên Nhận',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'truc',
    luc: 1,
    d: 'Bốn tàn ảnh bóng đen vây mục tiêu 1,6 giây liên tục phóng dao cắt chéo rồi hoán chốt. Vừa thuấn thân 1s +44%.',
  },
  phidao_vuc: {
    n: 'U Ảnh Nhận Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở vực bóng 2,5 giây với 6 tàn ảnh viền phóng dao hội tụ nhiều hồi rồi thuấn chém tâm. Vừa thuấn thân 1s +44%.',
  },
  phidao_thien: {
    n: 'Vô Ảnh Thiên Nhận Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới bóng 3,4 giây với 8 tàn ảnh viền, lặng rồi nghìn dao treo trời giáng xuống. Vừa thuấn thân 1s +45%.',
  },
};

export const PHIDAO_PHAP: Record<string, ArtDef> = {
  u_anh_phidao_quyet: {
    n: 'U Ảnh Phi Nhận Quyết',
    g: 10,
    el: 'thuy',
    bo: 'phi_dao',
    fx: { spd: 0.075, crit: 0.055, el: 0.12 },
    d: 'Mượn bóng nước Hải Châu giấu dao trong tàn ảnh, mỗi lần lướt né liền bỏ bóng phóng dao và mở 1s cường hóa.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  anh_nhan_phong_dien: {
    n: 'Ảnh Nhận Tật Phong Điển',
    g: 17,
    el: 'phong',
    bo: 'phi_dao',
    fx: { spd: 0.08, crit: 0.065, skill: 0.09, el: 0.175 },
    d: 'Luyện phong thế nơi Phi Bộc Phù Điền, mỗi lần tung chiêu gọi ba bóng tàn ảnh phóng quạt dao xuyên tụ.',
    src: 'Hạ Bách Vĩ Diên Vương ở Phi Bộc Phù Điền',
    boss: 'dien_vuong',
  },
};

export const PHIDAO_THAN: Record<string, PowerDef> = {
  u_anh_phidao_quyet: {
    n: 'Tàn Ảnh Loạn Nhận',
    when: 'luot',
    cd: 4.5,
    v: 1.75,
    d: 'Lướt né cầm Phi đao để lại tàn ảnh phóng loạt dao mảnh gây {v} công và mở 1s cường hóa; có Ảnh Nhận tăng 44%.',
  },
  anh_nhan_phong_dien: {
    n: 'Thiên Ảnh Tề Phóng',
    when: 'chieu',
    cd: 6,
    v: 6.4,
    d: 'Tung chiêu cầm Phi đao gọi ba bóng tàn ảnh phóng quạt dao gây {v} công xuyên tụ; vừa thuấn thân 1s tăng 45%.',
  },
};

export const PHIDAO_YC: Record<string, readonly [string, string]> = {
  phidao_quat: ['x_song', 'x_ne'],
  phidao_thuan: ['d_chau', 'd_neo'],
  phidao_vuc: ['t_anh', 't_phong'],
  phidao_thien: ['l_dao', 'l_dich'],
};
