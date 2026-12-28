// Dữ liệu bộ riêng Đinh ba (T111, docs/117): khí ấn Xoáy Triều, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const DINHBA_AN: BoBinhDef = {
  pre: 'dinhba',
  an: {
    n: 'Xoáy Triều',
    ic: 'i/dinh_ba_linh',
    kieu: 'dat',
    d: 'Xoáy nước nhỏ màu theo linh căn hút nhẹ quái gần; chiêu luôn đi thành ba mũi hay ba lớp sóng nối nhau, trúng đủ ba lớp chịu đau hơn.',
  },
};

export const DINHBA_CHIEU: Record<string, SkillInfo> = {
  dinhba_k: {
    n: 'Tam Xoa Khởi Triều',
    cd: 5,
    mp: 18,
    d: 'Đâm ba mũi đẩy ba lớp sóng cuộn ngọn bọt, mở 3 Xoáy Triều hút nhẹ. Đủ ba lớp sóng +42%.',
  },
  dinhba_linh: {
    n: 'Tam Trùng Phá Lãng',
    cd: 6.5,
    mp: 24,
    d: 'Phóng ba lớp sóng cuộn nối nhau qua mọi Xoáy Triều, ngọn bọt cắt dài liên tiếp. Đủ ba lớp sóng +44%.',
  },
  dinhba_the: {
    n: 'Hồi Triều Ngự Lãng',
    cd: 6.5,
    mp: 22,
    d: 'Khiên 13%, gọi ba vòng sóng cuộn đồng tâm đẩy bầy, đặt 1 Xoáy Triều. Đủ ba lớp sóng +42%.',
  },
  dinhba_hon: {
    n: 'Hải Tuyền Hấp Hồn',
    cd: 7,
    mp: 24,
    d: 'Khuấy mạnh Xoáy Triều hút tụ tâm, ba lớp xoáy chậm 3s và khựng ngắn. Đủ ba lớp sóng +44%.',
  },
  dinhba_h: {
    n: 'Cửu Hải Tam Triều Nộ',
    cd: 15,
    mp: 40,
    d: 'Tiêu Xoáy Triều gọi ba đợt đại triều rồi dựng ba cột nước xoắn sập tâm. Đủ 3 lớp hay 4 ấn +45%.',
  },
  dinhba_ba: {
    n: 'Tam Phong Tiệt Ba',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'dao',
    luc: 1,
    d: 'Phóng ba vệt song song kéo ba lớp sóng cuộn nối tiếp, để lại 1 Xoáy Triều. Đủ ba lớp sóng +42%.',
  },
  dinhba_xoay: {
    n: 'Tam Tuyền Quyển Hải',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'dao',
    luc: 1,
    d: 'Dựng ba xoáy triều 1,7s hút nhẹ và cuộn ba lớp sóng bọt rồi phun cột nước chốt. Đủ 3 lớp +44%.',
  },
  dinhba_trieu: {
    n: 'Vạn Lãng Tam Triều Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở thủy vực 2,5s với 6 xoáy viền, ba đợt sóng cuộn rồi ba cột nước xoắn chốt. Đủ 3 lớp +44%.',
  },
  dinhba_hai: {
    n: 'Thái Cổ Triều Hải Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới triều 3,4s với 8 xoáy viền, lặng rồi ba tầng hải triều bọt cuộn sập tâm. Đủ 3 lớp +45%.',
  },
};

export const DINHBA_PHAP: Record<string, ArtDef> = {
  tam_trieu_dinhba_quyet: {
    n: 'Tam Triều Ngự Xoa Quyết',
    g: 10,
    el: 'thuy',
    bo: 'dinh_ba',
    fx: { mp: 0.135, skill: 0.065, el: 0.125 },
    d: 'Luyện triều dâng ba lớp nơi Hải Châu, tung chiêu liền đẩy ba sóng bọt đặt thêm Xoáy Triều.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  han_tuy_dinhba_dien: {
    n: 'Hàn Tủy Phá Triều Điển',
    g: 17,
    el: 'bang',
    bo: 'dinh_ba',
    fx: { df: 0.11, skill: 0.09, cd: 0.055, el: 0.175 },
    d: 'Ngộ hàn triều cuộn xoáy của Hàn Tủy Hóa Hình, xoáy nước tự dựng ba cột triều lạnh làm chậm bầy.',
    src: 'Hạ Hàn Tủy Hóa Hình ở Vô Quang Băng Uyên',
    boss: 'di_bang',
  },
};

export const DINHBA_THAN: Record<string, PowerDef> = {
  tam_trieu_dinhba_quyet: {
    n: 'Tam Lãng Bồi Triều',
    when: 'chieu',
    cd: 6,
    v: 4.2,
    d: 'Tung chiêu cầm Đinh ba đẩy ba sóng bọt gây {v} công và đặt 1 Xoáy Triều; đủ ba lớp tăng 44%.',
  },
  han_tuy_dinhba_dien: {
    n: 'Băng Tuyền Tam Cột',
    when: 'nhip',
    cd: 6.5,
    v: 5.4,
    d: 'Cầm Đinh ba có quái gần mỗi 6,5s dựng ba cột triều lạnh {v} công làm chậm; đủ 3 lớp hay 3 ấn +45%.',
  },
};

export const DINHBA_YC: Record<string, readonly [string, string]> = {
  dinhba_ba: ['x_truy', 'x_khoa'],
  dinhba_xoay: ['d_chau', 'd_suong'],
  dinhba_trieu: ['t_co', 't_tinh'],
  dinhba_hai: ['l_truyen', 'l_hoan'],
};
