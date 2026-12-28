// Dữ liệu bộ riêng Nhuyễn kiếm (T111, docs/117): khí ấn Ngân Xà Ấn, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const NHUYENKIEM_AN: BoBinhDef = {
  pre: 'nhuyenkiem',
  an: {
    n: 'Ngân Xà Ấn',
    ic: 'i/nhuyen_kiem_linh',
    kieu: 'quai',
    d: 'Dải kiếm mềm quấn quanh thân con mồi; chiêu giật kéo các con bị quấn lại gần nhau, ra chiêu trong 1,5 giây sau lướt né mạnh thêm.',
  },
};

export const NHUYENKIEM_CHIEU: Record<string, SkillInfo> = {
  nhuyenkiem_k: {
    n: 'Ngân Xà Triền Ảnh',
    cd: 5,
    mp: 18,
    d: 'Quất dải kiếm mềm uốn chữ S luồn bầy quái, quấn 3 Ngân Xà Ấn. Trong 1,5 giây sau lướt né +42%.',
  },
  nhuyenkiem_linh: {
    n: 'Du Long Xuyên Ba',
    cd: 6.5,
    mp: 24,
    d: 'Kiếm mềm luồn chữ S liên hoàn qua nhiều mục tiêu và giật kéo tụ bầy. Sau lướt né 1,5 giây +44%.',
  },
  nhuyenkiem_the: {
    n: 'Nhu Ảnh Hóa Kình',
    cd: 6,
    mp: 22,
    d: 'Lách mềm khoác khiên 12%, xoay dải lụa bạc đẩy nhẹ và làm chậm. Sau lướt né trong 1,5 giây +42%.',
  },
  nhuyenkiem_hon: {
    n: 'Thu Ti Phược Mạch',
    cd: 7,
    mp: 24,
    d: 'Giật dải kiếm kéo các con mang Ngân Xà Ấn lại gần nhau, chậm 3s, khựng ngắn. Sau lướt né 1,5s +44%.',
  },
  nhuyenkiem_h: {
    n: 'Bạch Xà Quyển Uyên',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Ngân Xà Ấn kéo tụ bầy rồi ngân xà uốn chữ S siết nổ. Sau lướt né 1,5s hay tiêu 4 ấn +45%.',
  },
  nhuyenkiem_uon: {
    n: 'Lưu Ngân Khúc Kiếm',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'dao',
    luc: 1,
    d: 'Hai dải lụa bạc uốn ngược chữ S luồn cắt chéo hai nhịp, quấn thêm 1 ấn. Sau lướt né 1,5 giây +42%.',
  },
  nhuyenkiem_xa: {
    n: 'Linh Xà Du Ảnh',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'truc',
    luc: 1,
    d: 'Dải ngân xà uốn số 8 trên sân 1,7 giây luồn cắt kéo tụ rồi siết nổ. Sau lướt né 1,5 giây +44%.',
  },
  nhuyenkiem_trien: {
    n: 'Ngân Lãng Xà Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở xà vực 2,5 giây với 6 dải kiếm viền, đầu rắn mờ luồn chữ S siết nổ. Sau lướt né 1,5 giây +44%.',
  },
  nhuyenkiem_long: {
    n: 'Thái Cổ Ngân Xà Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới 3,4 giây với 8 dải lụa bạc viền, lặng rồi ngân xà lớn siết tâm. Sau lướt né 1,5 giây +45%.',
  },
};

export const NHUYENKIEM_PHAP: Record<string, ArtDef> = {
  luu_ngan_nhuyen_quyet: {
    n: 'Lưu Ngân Nhuyễn Kiếm Quyết',
    g: 10,
    el: 'thuy',
    bo: 'nhuyen_kiem',
    fx: { spd: 0.075, crit: 0.045, el: 0.125 },
    d: 'Mượn dáng sóng mềm Hải Châu hóa vào kiếm mảnh, mỗi lần lướt né liền để lại dải lụa bạc uốn chữ S quấn ấn.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  han_xa_nhuyen_dien: {
    n: 'Hàn Xà Nhiễu Cốt Điển',
    g: 17,
    el: 'bang',
    bo: 'nhuyen_kiem',
    fx: { atk: 0.09, spd: 0.085, skill: 0.09, el: 0.175 },
    d: 'Lĩnh hội đường quấn lạnh buốt của Hàn Tủy Cốt Mẫu, tung chiêu liền gọi đầu rắn sương uốn chữ S kéo tụ cả đàn.',
    src: 'Hạ Hàn Tủy Cốt Mẫu ở Cự Tủy Hàn Cung',
    boss: 'han_tuy_vuong',
  },
};

export const NHUYENKIEM_THAN: Record<string, PowerDef> = {
  luu_ngan_nhuyen_quyet: {
    n: 'Nhu Ảnh Hoán Kiếm',
    when: 'luot',
    cd: 4.5,
    v: 3.0,
    d: 'Lướt né cầm Nhuyễn kiếm để lại dải lụa bạc uốn chữ S cắt {v} công và quấn Ngân Xà Ấn; có quái mang ấn tăng 44%.',
  },
  han_xa_nhuyen_dien: {
    n: 'Ngân Ti Khiên Bầy',
    when: 'chieu',
    cd: 6.5,
    v: 4.6,
    d: 'Tung chiêu cầm Nhuyễn kiếm gọi đầu rắn sương uốn chữ S kéo tụ cắt {v} công làm chậm; vừa lướt né 1,5 giây tăng 45%.',
  },
};

export const NHUYENKIEM_YC: Record<string, readonly [string, string]> = {
  nhuyenkiem_uon: ['x_song', 'x_ne'],
  nhuyenkiem_xa: ['d_ranh', 'd_neo'],
  nhuyenkiem_trien: ['t_anh', 't_phong'],
  nhuyenkiem_long: ['l_truyen', 'l_dich'],
};
