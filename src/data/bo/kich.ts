// Dữ liệu bộ riêng Kích (T111, docs/117): khí ấn Chiến Kỳ Ấn, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const KICH_AN: BoBinhDef = {
  pre: 'kich',
  an: {
    n: 'Chiến Kỳ Ấn',
    ic: 'i/kich_linh',
    kieu: 'quai',
    d: 'Cờ chiến dấu móc cắm trên thân con mồi; lưỡi ngạnh kích móc kéo về rồi đâm xuyên, đánh từ cách 90 trở lên hay ngay sau khi lao tới mạnh thêm.',
  },
};

export const KICH_CHIEU: Record<string, SkillInfo> = {
  kich_k: {
    n: 'Lập Kỳ Xung Kích',
    cd: 5,
    mp: 18,
    d: 'Phất cờ đâm dài kèm ngạnh móc kéo quái về, cắm 3 Chiến Kỳ Ấn. Cách 90 hay vừa lao tới +42%.',
  },
  kich_linh: {
    n: 'Câu Ngạnh Xuyên Trận',
    cd: 6.5,
    mp: 24,
    d: 'Lưỡi ngạnh móc kéo mọi con mang Chiến Kỳ Ấn về rồi đâm xuyên liên hoàn. Cách 90 hay lao tới +44%.',
  },
  kich_the: {
    n: 'Hồng Kỳ Xung Phong',
    cd: 6,
    mp: 22,
    d: 'Khiên 13%, phất cờ lao xung phong để lại vệt lửa bụi và móc đẩy bầy. Cách 90 hay vừa lao tới +42%.',
  },
  kich_hon: {
    n: 'Đoạt Kỳ Câu Hồn',
    cd: 7,
    mp: 24,
    d: 'Giật ngạnh móc con mang Chiến Kỳ Ấn về, chậm 3s, khựng ngắn và phá giáp. Cách 90 hay lao tới +44%.',
  },
  kich_h: {
    n: 'Chiến Tướng Phá Quân',
    cd: 15,
    mp: 40,
    d: 'Tiêu Chiến Kỳ Ấn dựng cờ phất mạnh, móc gom rồi đại kích đâm xuyên. Cách 90, lao hay 4 ấn +45%.',
  },
  kich_moc: {
    n: 'Nguyệt Ngạnh Hồi Câu',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'tuyet',
    luc: 1,
    d: 'Đâm thẳng rồi giật ngạnh móc ngược kéo bầy về, cắm 1 Chiến Kỳ Ấn. Cách 90 hay vừa lao tới +42%.',
  },
  kich_xung: {
    n: 'Phong Hỏa Xung Kỳ',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'viem',
    luc: 1,
    d: 'Mở đường lửa bụi 1,7s kèm chiến kỳ phất, móc kéo rồi đâm xuyên chốt. Cách 90 hay lao tới +44%.',
  },
  kich_tran: {
    n: 'Bá Tướng Chiến Kỳ Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở chiến trận 2,5s với 6 chiến kỳ viền, móc kéo rồi đại kích xung xuyên. Cách 90 hay lao tới +44%.',
  },
  kich_tuong: {
    n: 'Thái Cổ Chiến Tướng Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Đại giới 3,4s với 8 chiến kỳ phất viền, lặng rồi đại kích kèm ngạnh xuyên sân. Cách 90 hay lao +45%.',
  },
};

export const KICH_PHAP: Record<string, ArtDef> = {
  chien_ky_kich_quyet: {
    n: 'Chiến Kỳ Phá Trận Quyết',
    g: 10,
    el: 'kim',
    bo: 'kich',
    fx: { atk: 0.065, pen: 0.06, el: 0.125 },
    d: 'Luyện thế xung phong giữa tuyết Băng Thiên, lướt né liền mở đường lửa bụi móc đâm cắm cờ.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  loi_tuong_kich_dien: {
    n: 'Lôi Tướng Hoành Kích Điển',
    g: 17,
    el: 'loi',
    bo: 'kich',
    fx: { atk: 0.095, crit: 0.06, pen: 0.08, el: 0.175 },
    d: 'Ngộ thế sấm xung trận của Lôi Tương Hóa Hình, đòn chí mạng phất chiến kỳ móc kéo rồi đâm xuyên.',
    src: 'Hạ Lôi Tương Hóa Hình ở Lôi Trì Vân Uyên',
    boss: 'di_loi',
  },
};

export const KICH_THAN: Record<string, PowerDef> = {
  chien_ky_kich_quyet: {
    n: 'Xung Phong Phất Kỳ',
    when: 'luot',
    cd: 4.5,
    v: 2.9,
    d: 'Lướt né cầm Kích mở lửa bụi móc đâm gây {v} công và cắm Chiến Kỳ Ấn; con mang cờ tăng 44%.',
  },
  loi_tuong_kich_dien: {
    n: 'Lôi Kỳ Câu Xuyên',
    when: 'bao',
    cd: 6,
    v: 5.2,
    d: 'Bạo kích cầm Kích phất chiến kỳ sấm móc kéo đâm xuyên {v} công; cách 90 hay vừa lao tới tăng 45%.',
  },
};

export const KICH_YC: Record<string, readonly [string, string]> = {
  kich_moc: ['x_song', 'x_ne'],
  kich_xung: ['d_ranh', 'd_neo'],
  kich_tran: ['t_anh', 't_phong'],
  kich_tuong: ['l_dao', 'l_dich'],
};
