// Dữ liệu bộ riêng Cầm (T111, docs/117): khí ấn Huyền Âm, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const CAM_AN: BoBinhDef = {
  pre: 'cam',
  an: {
    n: 'Huyền Âm',
    ic: 'i/cam_linh',
    kieu: 'than',
    d: 'Năm dây ngũ âm sáng dần quanh thân; đan hai chiêu khác nhau thành hòa âm mạnh thêm, lặp chiêu bị lạc điệu yếu đi.',
  },
};

export const CAM_CHIEU: Record<string, SkillInfo> = {
  cam_k: {
    n: 'Ngũ Âm Khởi Điệu',
    cd: 5,
    mp: 18,
    d: 'Gảy ba dây căng ngang bật sóng cong, tích 3 Huyền Âm. Hòa âm nối sau chiêu khác +42%; lặp chiêu yếu 25%.',
  },
  cam_linh: {
    n: 'Thương Giốc Tề Minh',
    cd: 6.5,
    mp: 24,
    d: 'Kéo căng đôi dây sáng bật hai vành sóng giao thoa cắt bầy. Hòa âm +42% thêm vành phụ; lặp chiêu yếu 25%.',
  },
  cam_the: {
    n: 'Thanh Hạc Phấn Điệu',
    cd: 7.5,
    mp: 22,
    d: 'Gảy điệu cao chạy nhanh 3,5 giây, hồi 14% linh lực, khiên 10% và đẩy sóng. Hòa âm +42%; lặp chiêu yếu 25%.',
  },
  cam_hon: {
    n: 'Dạ Khúc Thôi Miên',
    cd: 7.5,
    mp: 24,
    d: 'Khúc trầm ru quái ngủ gật, chậm mạnh 3,2 giây và khựng ngắn. Hòa âm khi có từ 2 dây +44%; lặp yếu 25%.',
  },
  cam_h: {
    n: 'Ngũ Huyền Đại Hợp Tấu',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Huyền Âm gảy đại khúc, mỗi dây thêm một lớp sóng âm. Hòa âm đủ 5 dây +45%; lặp chiêu yếu 25%.',
  },
  cam_doan: {
    n: 'Đoạn Huyền Phá Trận',
    cd: 10,
    mp: 62,
    g: 6,
    vung: 'dao',
    luc: 1,
    d: 'Búng đứt dây đàn căng dài xuyên hàng, hai đầu bật ngược sóng cắt chéo. Đang hòa âm +42%; lặp chiêu yếu 25%.',
  },
  cam_trung: {
    n: 'Trùng Lãng Cầm Đài',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'truc',
    luc: 1,
    d: 'Dựng đài năm dây 1,7 giây tỏa năm vành sóng đồng tâm cắt dồn. Hòa âm khi có từ 3 dây +44%; lặp yếu 25%.',
  },
  cam_nhac: {
    n: 'Cửu Khúc Nhạc Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở lĩnh vực nhạc đài 2,5 giây với năm dây căng ngang, ba hồi rồi hợp âm chốt. Hòa âm 3 dây +44%; lặp yếu 25%.',
  },
  cam_thien: {
    n: 'Thái Cổ Thiên Âm Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại vực thiên nhạc 3,4 giây với tám trụ dây viền, lặng rồi năm tầng sóng chấn vang. Hòa âm 4 dây +45%.',
  },
};

export const CAM_PHAP: Record<string, ArtDef> = {
  ngoc_cam_quyet: {
    n: 'Thanh Ngọc Cầm Tâm Quyết',
    g: 10,
    el: 'moc',
    bo: 'cam',
    fx: { mp: 0.135, skill: 0.065, el: 0.12 },
    d: 'Dưỡng tâm bằng tiếng ngọc cầm rừng trúc, mỗi lần gảy chiêu liền bật dây sáng nối qua bầy địch hồi linh lực.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  thien_nhac_cam_dien: {
    n: 'Thiên Nhạc Nhiếp Hồn Điển',
    g: 17,
    el: 'loi',
    bo: 'cam',
    fx: { crit: 0.055, skill: 0.095, cd: 0.055, el: 0.175 },
    d: 'Ghi lại khúc siêu độ vang vọng nơi Cự Cốt Lĩnh, dây đàn tự ngân ba lớp sóng âm chấn nhiếp bầy yêu thú.',
    src: 'Hạ Cự Cốt Đạo Hồn ở Cự Cốt Lĩnh',
    boss: 'cot_hon',
  },
};

export const CAM_THAN: Record<string, PowerDef> = {
  ngoc_cam_quyet: {
    n: 'Hòa Âm Cộng Hưởng',
    when: 'chieu',
    cd: 6,
    v: 5.8,
    d: 'Tung chiêu khi cầm Cầm bật dây sáng nối qua bầy gây {v} công và hồi 6% linh lực; đang hòa âm tăng 44%.',
  },
  thien_nhac_cam_dien: {
    n: 'Ngũ Âm Chấn Phách',
    when: 'nhip',
    cd: 9.5,
    v: 3.6,
    d: 'Cầm Cầm có quái gần cứ 9,5 giây rung ba lớp sóng âm gây {v} công và làm chậm; từ 3 Huyền Âm tăng 45%.',
  },
};

export const CAM_YC: Record<string, readonly [string, string]> = {
  cam_doan: ['x_truy', 'x_khoa'],
  cam_trung: ['d_hoa', 'd_duong'],
  cam_nhac: ['t_co', 't_tinh'],
  cam_thien: ['l_truyen', 'l_hoan'],
};
