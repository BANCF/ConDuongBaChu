// Dữ liệu bộ riêng Phủ (T111, docs/117): khí ấn Lưỡi Phủ Cắm, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const PHU_AN: BoBinhDef = {
  pre: 'phu',
  an: {
    n: 'Lưỡi Phủ Cắm',
    ic: 'i/phu_linh',
    kieu: 'dat',
    d: 'Lưỡi phủ cắm nghiêng rung nhẹ tại chỗ vừa bổ; chiêu nối gọi bật bay xoay về tay cắt quái, địch dưới 40% sinh lực chịu đau hơn.',
  },
};

export const PHU_CHIEU: Record<string, SkillInfo> = {
  phu_k: {
    n: 'Khai Mộc Lập Phủ',
    cd: 5,
    mp: 18,
    d: 'Bổ đứng chẻ đôi mặt đất tóe dăm gỗ, cắm 3 Lưỡi Phủ Cắm quanh mục tiêu. Địch dưới 40% sinh lực +42%.',
  },
  phu_linh: {
    n: 'Hồi Phủ Toàn Nhận',
    cd: 6.5,
    mp: 24,
    d: 'Gọi mọi Lưỡi Phủ đang cắm bật lên bay xoay về tay, cắt xuyên quái trên đường về. Địch dưới 40% máu +44%.',
  },
  phu_the: {
    n: 'Hoành Phủ Hộ Lâm',
    cd: 7,
    mp: 22,
    d: 'Khoác khiên 13%, chẻ ngang tóe dăm gỗ đẩy bầy quanh thân và cắm 1 Lưỡi Phủ. Địch dưới 40% sinh lực +42%.',
  },
  phu_hon: {
    n: 'Đoạn Căn Trầm Phủ',
    cd: 7,
    mp: 24,
    d: 'Bổ đứng chẻ sâu gốc rễ làm chậm 3 giây, khựng ngắn và phá giáp 3 giây. Địch dưới 40% sinh lực +44%.',
  },
  phu_h: {
    n: 'Phách Mộc Phân Địa',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Lưỡi Phủ thu xoay về rồi giáng đại phủ chẻ đôi sân. Địch dưới 40% máu hay tiêu 4 ấn +45%.',
  },
  phu_che: {
    n: 'Liệt Mộc Song Phách',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'viem',
    luc: 1,
    d: 'Hai nhát bổ đứng liên hoàn chẻ đôi đất gỗ tóe dăm hai sườn, cắm 1 Lưỡi Phủ. Địch dưới 40% sinh lực +42%.',
  },
  phu_don: {
    n: 'Đốn Sơn Phủ Lộ',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'truc',
    luc: 1,
    d: 'Mở rãnh chẻ thẳng 1,7 giây, dăm gỗ và lưỡi phủ bay hai mép rồi bổ sập chốt. Địch dưới 40% sinh lực +44%.',
  },
  phu_lam: {
    n: 'Phá Lâm Chiến Phủ Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở lĩnh vực đốn hạ 2,5 giây với 6 Lưỡi Phủ cắm viền, thu xoay rồi chẻ đôi sân. Địch dưới 40% máu +44%.',
  },
  phu_khai: {
    n: 'Khai Hoang Cự Phủ Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới chẻ đất 3,4 giây với 8 cự phủ viền, lặng rồi một nhát phủ chẻ đôi sân. Địch dưới 40% máu +45%.',
  },
};

export const PHU_PHAP: Record<string, ArtDef> = {
  khai_moc_phu_quyet: {
    n: 'Khai Mộc Đoạn Sơn Quyết',
    g: 10,
    el: 'tho',
    bo: 'phu',
    fx: { atk: 0.065, pen: 0.055, el: 0.125 },
    d: 'Luyện sức bổ chẻ đôi đá gỗ nơi Hoàng Sa, tung chiêu gọi bóng lưỡi phủ bổ thẳng cắm thêm ấn.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  xich_phu_khai_dien: {
    n: 'Xích Diễm Phách Địa Điển',
    g: 17,
    el: 'hoa',
    bo: 'phu',
    fx: { atk: 0.095, crit: 0.055, pen: 0.08, el: 0.175 },
    d: 'Ngộ lửa nứt đá của Địa Viêm Hóa Hình, đòn kết kéo mọi Lưỡi Phủ xoay lửa về tay rồi bổ chẻ đôi.',
    src: 'Hạ Địa Viêm Hóa Hình ở Phần Thiên Hỏa Ngục',
    boss: 'di_hoa',
  },
};

export const PHU_THAN: Record<string, PowerDef> = {
  khai_moc_phu_quyet: {
    n: 'Phủ Ảnh Đốn Hạ',
    when: 'chieu',
    cd: 6,
    v: 6.2,
    d: 'Tung chiêu cầm Phủ gọi bóng phủ bổ chẻ gây {v} công và cắm 1 Lưỡi Phủ; địch dưới 40% máu tăng 44%.',
  },
  xich_phu_khai_dien: {
    n: 'Liệt Hỏa Hồi Phủ',
    when: 'ket',
    cd: 6.5,
    v: 7.6,
    d: 'Đòn kết cầm Phủ gọi mọi Lưỡi Phủ xoay lửa về tay bổ chẻ gây {v} công; địch dưới 40% máu tăng 45%.',
  },
};

export const PHU_YC: Record<string, readonly [string, string]> = {
  phu_che: ['x_tram', 'x_giap'],
  phu_don: ['d_ranh', 'd_tuong'],
  phu_lam: ['t_hoanh', 't_ap'],
  phu_khai: ['l_doat', 'l_dinh'],
};
