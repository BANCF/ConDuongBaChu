// Dữ liệu bộ riêng Nỏ (T111, docs/117): khí ấn Cơ Quan, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const NO_AN: BoBinhDef = {
  pre: 'no',
  an: {
    n: 'Cơ Quan',
    ic: 'i/no_linh',
    kieu: 'dat',
    d: 'Nỏ máy nhỏ trên sân tự bắn tên mảnh vào quái gần; chiêu bắn xuyên qua Cơ Quan sẽ kích hoạt loạt tên cùng hướng.',
  },
};

export const NO_CHIEU: Record<string, SkillInfo> = {
  no_k: {
    n: 'Bố Trận Cơ Nỏ',
    cd: 5,
    mp: 18,
    d: 'Bắn loạt tên thẳng và dựng 3 Cơ Quan nỏ máy hình tam giác trên sân. Đứng yên từ 0,6 giây +42%.',
  },
  no_linh: {
    n: 'Liên Châu Vũ Tiễn',
    cd: 6.5,
    mp: 24,
    d: 'Mưa tên nỏ thân thẳng trút xuống vùng chọn, nạp mọi Cơ Quan bắn cùng loạt. Đứng yên từ 0,6 giây +44%.',
  },
  no_the: {
    n: 'Thoái Bộ Tàng Cơ',
    cd: 6.5,
    mp: 22,
    d: 'Bật lùi khoác khiên 12%, bỏ lại bẫy răng cưa làm chậm và dựng 1 Cơ Quan. Đứng yên 0,6s hay bẫy nổ +42%.',
  },
  no_hon: {
    n: 'Thiết Tỏa Cơ Giáp',
    cd: 7,
    mp: 24,
    d: 'Bắn tên neo xích xuyên qua Cơ Quan làm chậm 3 giây, khựng ngắn và phá giáp. Đứng yên từ 0,6 giây +44%.',
  },
  no_h: {
    n: 'Cự Nỏ Phá Thành',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Cơ Quan dựng cỗ nỏ thần bắn mũi cự tiễn thẳng tắp xuyên hàng. Đứng yên 0,6s hay 4 ấn +45%.',
  },
  no_xuyen: {
    n: 'Xuyên Giáp Trọng Tiễn',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'tuyet',
    luc: 1,
    d: 'Bắn ba mũi tên nặng thân thẳng xuyên hàng, đi qua Cơ Quan kích hoạt loạt phụ. Đứng yên 0,6 giây +42%.',
  },
  no_bay: {
    n: 'Bát Môn Cơ Hãm',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'dao',
    luc: 1,
    d: 'Dựng vòng bánh răng 1,7 giây liên tục phóng tên thẳng chéo vào tâm rồi nổ. Đứng yên 0,6 giây +44%.',
  },
  no_tran: {
    n: 'Thiên Cơ Liên Nỏ Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở trận cơ quan 2,5 giây với 6 nỏ máy viền xả tên thẳng rồi bắn cự tiễn chốt. Đứng yên 0,6 giây +44%.',
  },
  no_than: {
    n: 'Thần Cơ Diệt Thế Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại trận 3,4 giây với 8 tháp nỏ viền, lặng rồi cỗ nỏ thần bắn xuyên trời. Đứng yên 0,6 giây +45%.',
  },
};

export const NO_PHAP: Record<string, ArtDef> = {
  thien_co_no_quyet: {
    n: 'Thiên Cơ Liên Nỏ Quyết',
    g: 10,
    el: 'moc',
    bo: 'no',
    fx: { atk: 0.065, pen: 0.06, el: 0.125 },
    d: 'Chế tác cánh nỏ bằng gỗ trầm U Nguyên, mỗi lần tung chiêu liền nạp mọi Cơ Quan bắn loạt tên thẳng.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  loi_co_no_dien: {
    n: 'Cửu Lôi Cơ Quan Điển',
    g: 17,
    el: 'loi',
    bo: 'no',
    fx: { crit: 0.06, pen: 0.08, skill: 0.09, el: 0.175 },
    d: 'Thu lôi khí nơi Lôi Trì Vân Uyên vào dây nỏ, đòn kết dựng nỏ lôi bắn mũi cự tiễn xuyên thẳng phá giáp.',
    src: 'Hạ Cửu Khúc Lôi Man ở Lôi Trì Vân Uyên',
    boss: 'loi_man',
  },
};

export const NO_THAN: Record<string, PowerDef> = {
  thien_co_no_quyet: {
    n: 'Cơ Nỏ Đồng Phát',
    when: 'chieu',
    cd: 6,
    v: 2.6,
    d: 'Tung chiêu cầm Nỏ nạp mọi Cơ Quan bắn loạt tên thẳng gây {v} công vào mục tiêu; đứng yên từ 0,6 giây tăng 44%.',
  },
  loi_co_no_dien: {
    n: 'Lôi Nỏ Tề Xạ',
    when: 'ket',
    cd: 6.5,
    v: 2.8,
    d: 'Đòn kết cầm Nỏ dựng nỏ lôi bắn mũi cự tiễn xuyên thẳng gây {v} công và phá giáp; đứng yên từ 0,6 giây tăng 45%.',
  },
};

export const NO_YC: Record<string, readonly [string, string]> = {
  no_xuyen: ['x_truy', 'x_khoa'],
  no_bay: ['d_bia', 'd_suong'],
  no_tran: ['t_loi', 't_ap'],
  no_than: ['l_quy', 'l_dinh'],
};
