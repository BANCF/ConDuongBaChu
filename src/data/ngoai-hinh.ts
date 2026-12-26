// Ngoại hình nhân vật (T13, docs/29): dáng, màu tóc áo da, bản thể Yêu tu, hình từng món khi mặc lên người. Chỉ dữ liệu.
import type { BeastId, BodyId, Look, OriginId, WeaponId } from '../types';

export interface BodyDef {
  n: string;
  sex: 'nam' | 'nu';
  d: string;
  /** không có tóc thì ẩn hàng màu tóc */
  troc?: boolean;
}

/** Thứ tự hiện ở màn tạo; dáng đầu của mỗi giới là dáng mặc định */
export const BODIES: Record<BodyId, BodyDef> = {
  hiep_khach: { n: 'Hiệp khách', sex: 'nam', d: 'Tóc búi cao, khăn quàng, áo gọn gàng.' },
  vo_tang: { n: 'Võ tăng', sex: 'nam', d: 'Đầu trọc, áo cà sa, chuỗi hạt.', troc: true },
  anh_ve: { n: 'Ảnh vệ', sex: 'nam', d: 'Áo choàng kín, khăn quàng dài.' },
  cam_nu: { n: 'Cầm nữ', sex: 'nu', d: 'Váy dài thướt tha, tóc cài hoa lớn.' },
  tuyet_nu: { n: 'Tuyết nữ', sex: 'nu', d: 'Áo dài tay rộng, tóc xõa ngang lưng.' },
  liep_nu: { n: 'Liệp nữ', sex: 'nu', d: 'Đồ đi rừng gọn nhẹ, tóc buộc cao.' },
  nu_tuong: { n: 'Nữ tướng', sex: 'nu', d: 'Giáp vai, chiến bào.' },
};

/** Ba nhóm màu người chơi chọn: [tên, màu ô]. Thứ tự trùng bảng màu trong hinh/than/than.json, không đổi chỗ (bản lưu ghi số thứ tự). */
export const HAIR_COLORS: [string, string][] = [
  ['Màu gốc của dáng', ''],
  ['Đen mực', '#2b2b3d'],
  ['Nâu hạt dẻ', '#6e402a'],
  ['Bạc sương', '#9ea2b4'],
  ['Vàng kim', '#c79a3c'],
  ['Đỏ thẫm', '#782334'],
  ['Xanh chàm', '#2d4c82'],
  ['Tím khói', '#5c3b82'],
];
export const CLOTH_COLORS: [string, string][] = [
  ['Màu gốc của dáng', ''],
  ['Đỏ rượu', '#852035'],
  ['Hổ phách', '#a86d28'],
  ['Lục trúc', '#478a5b'],
  ['Lam thiên', '#3e6bb0'],
  ['Tử hà', '#7a47a8'],
  ['Bạch vân', '#c9ccda'],
  ['Huyền hắc', '#2c2c3d'],
];
export const SKIN_COLORS: [string, string][] = [
  ['Màu gốc của dáng', ''],
  ['Trắng sứ', '#ffd9c7'],
  ['Vàng ấm', '#edb47c'],
  ['Mật ong', '#cc8a5c'],
  ['Đồng nâu', '#945a3d'],
];

/** Màu áo gợi ý theo xuất thân, cũng là màu của nhân vật tạo từ trước T13 */
export const ORIGIN_CLOTH: Record<OriginId, number> = { tien: 0, ma: 1, yeu: 2 };

/** Ngoại hình của nhân vật chưa chọn gì */
export const DEFAULT_LOOK: Look = { sex: 'nam', body: 'hiep_khach', hair: 0, cloth: 0, skin: 0 };

export interface BeastDef {
  n: string;
  d: string;
  /** khung chân dung trong atlas là <art>/0/0: thẻ chọn tộc, biểu tượng, và lúc tấm hình chưa tải xong */
  art: string;
  /** tấm hình yêu thân theo đại cảnh giới (T51); hết danh sách thì giữ tấm cuối */
  tam: string[];
  /** hư ảnh dựng sau lưng lúc vừa hóa hình */
  hu: string;
  /** số khung mỗi giây lúc chạy và lúc đứng */
  nhip: [number, number];
  /** bóng dưới chân: rộng, cao (phần của hình bóng chung) */
  bong: [number, number];
  /** yêu hình cao hơn người bấy nhiêu, để tên trên đầu không đè lên mặt */
  cao: number;
  mo: boolean;
}

/** Bản thể Yêu tu: chọn lúc tạo, quyết định yêu hình khi hóa hình */
export const BEASTS: Record<BeastId, BeastDef> = {
  ho_ly: {
    n: 'Hồ tộc',
    d: 'Hóa hình thành linh hồ ba đuôi, tu cao thì đủ chín đuôi. Chạy nhanh, lướt né hồi nhanh gần gấp đôi.',
    art: 'y/ho_ly',
    tam: ['ho_ly3', 'ho_ly6', 'ho_ly9'],
    hu: 'y/cuu_vi/0',
    nhip: [13, 4],
    bong: [1.15, 0.8],
    cao: 14,
    mo: true,
  },
  ho: {
    n: 'Hổ tộc',
    d: 'Hóa hình thành mãnh hổ mang giáp vai sắt. Đỡ đòn tốt, vuốt mạnh đánh bật quái.',
    art: 'y/ho',
    tam: ['ho'],
    hu: 'y/ho_gam/2',
    nhip: [11, 4],
    bong: [1.35, 0.9],
    cao: 12,
    mo: true,
  },
  xa: {
    n: 'Xà tộc',
    d: 'Hóa hình thành mãng xà sừng ngọc. Đánh xa hơn, mỗi đòn gieo yêu độc.',
    art: 'y/xa',
    tam: ['xa'],
    hu: 'y/anh_xa/0',
    nhip: [10, 4],
    bong: [1.3, 0.95],
    cao: 14,
    mo: true,
  },
  ung: {
    n: 'Ưng tộc',
    d: 'Hóa hình thành đại bằng cánh vàng. Nhanh nhất, hay bạo kích, bổ xuống từ trên cao.',
    art: 'y/ung',
    tam: ['ung'],
    hu: 'y/bang/0',
    nhip: [12, 6],
    bong: [1.1, 0.7],
    cao: 16,
    mo: true,
  },
  quy: {
    n: 'Quy tộc',
    d: 'Hóa hình thành Huyền Quy mang mai núi. Chậm mà đỡ đòn tốt nhất, bị đánh thì dội lại.',
    art: 'y/quy',
    tam: ['quy'],
    hu: 'y/cu_quy/1',
    nhip: [9, 4],
    bong: [1.45, 1],
    cao: 12,
    mo: true,
  },
};

/** Nhóm điểm ảnh trong mặt nạ của hinh/than/<dáng>.png, trùng cong-cu/hinh/xuat_than.py */
export const PIXEL_GROUP = { toc: 1, ao: 2, phu: 3, da: 4, giay: 5, tay: 6, dai: 7, lot: 8 } as const;
export type PixelGroup = keyof typeof PIXEL_GROUP;

export interface WearDef {
  /** nhuộm nhóm điểm ảnh, dải màu đậm tới nhạt */
  mau?: Partial<Record<PixelGroup, string[]>>;
  /** món vẽ rời: tên trong hinh/than/do.png và chỗ đặt */
  do?: string;
  cho?: 'dau' | 'vai' | 'hong' | 'mat' | 'lung';
  /** món đội: mép dưới của món cách đỉnh đầu mấy điểm ảnh */
  y?: number;
  /** cài lên tóc, không phải mũ: để nguyên búi tóc bên dưới */
  cai?: true;
  /** vòng quanh cổ tay: màu tối, màu sáng */
  vong?: [string, string];
}

/** Bóng váy trong khi áo ngoài không còn màu gốc */
export const LINING = ['#c3c0d4', '#ece9f3'];

const VANG = ['#6b3a1e', '#b0702a', '#e3b04c', '#ffe59a'];

/** Hình khi mặc, khóa là trường look của món trong data/trang-bi.ts. Món không có ở đây thì không hiện trên người. */
export const WEAR: Record<string, WearDef> = {
  // áo
  ao_to: { mau: { ao: ['#1c3f63', '#2f6f9e', '#5aaad0', '#a9e0f2'], phu: VANG, dai: VANG } },
  ao_giap: {
    mau: {
      ao: ['#3a2216', '#6a4227', '#96633a', '#c79a63'],
      phu: ['#4a4f60', '#7d8496', '#aeb5c4', '#e2e6ee'],
      dai: ['#4a4f60', '#7d8496', '#c3c9d6'],
    },
    do: 'vai',
    cho: 'vai',
  },
  // áo Huyền cấp (T46): gấm chàm viền vàng; giáp vảy đen vai vàng
  ao_van: { mau: { ao: ['#1b2566', '#31489e', '#5a7ed0', '#a8c4f4'], phu: VANG, dai: ['#1f6a6c', '#56b8b0', '#d2fff0'] } },
  ao_lan: {
    mau: {
      ao: ['#10162a', '#22345e', '#3f5f9c', '#86aee8'],
      phu: VANG,
      dai: ['#7c1f2a', '#d8403a', '#ffa08a'],
    },
    do: 'vai_lan',
    cho: 'vai',
  },
  // mũ
  non_la: { do: 'non', cho: 'dau', y: 9 },
  quan_dong: { do: 'quan', cho: 'dau', y: 10 },
  quan_vu: { do: 'quan_vu', cho: 'dau', y: 10 },
  non_sa: { do: 'non_sa', cho: 'dau', y: 14 },
  // giày
  giay_tuyet: { mau: { giay: ['#4a2a24', '#8a4a34', '#d08a5c', '#ffd9a8'] } },
  giay_phong: { mau: { giay: ['#1c2f58', '#315a9c', '#5f94d6', '#b9dcff'] } },
  giay_van: { mau: { giay: ['#3a3466', '#7468b8', '#b4a8ec', '#f0ecff'] } },
  giay_lan: { mau: { giay: ['#5c1418', '#b02a28', '#f0683c', '#ffd070'] } },
  // hộ oản
  oan_thiet: { vong: ['#8a1f2c', '#e0564a'] },
  oan_ho: { vong: ['#1f4f8c', '#5fb0f0'] },
  oan_long: { vong: ['#1f6a5c', '#6fe0c0'] },
  oan_tinh: { vong: ['#3a2a8c', '#9a8cff'] },
  // đai
  dai_thu: { mau: { dai: ['#5a3420', '#a5662c', '#e6b554'] } },
  dai_ho: { mau: { dai: ['#5b7c94', '#a9cbd8', '#f2fbff'] } },
  dai_ngoc: { mau: { dai: ['#2c7a5c', '#8fe0b8', '#f6f0d8'] } },
  dai_giao: { mau: { dai: ['#123c44', '#2f8c8c', '#ffd070'] } },
  // ngọc bội, pháp bảo đeo người
  ngoc_tinh: { do: 'ngoc_tinh', cho: 'hong' },
  ngoc_han: { do: 'ngoc_han', cho: 'hong' },
  tui: { do: 'tui', cho: 'hong' },
  mat_na: { do: 'mat_na', cho: 'mat' },
  ngoc_loan: { do: 'ngoc_loan', cho: 'hong' },
  ngoc_huyet: { do: 'ngoc_huyet', cho: 'hong' },
  ho_lo_tim: { do: 'ho_lo_tim', cho: 'hong' },
  kinh: { do: 'kinh', cho: 'hong' },
  nhu_y: { do: 'nhu_y', cho: 'hong' },
  mat_vo: { do: 'mat_vo', cho: 'mat' },
  // quyền sáo nhuộm bàn tay
  quyen_thep: { mau: { tay: ['#6b4a24', '#b98a44', '#f0cf86'] } },
  quyen_son: { mau: { tay: ['#4a5060', '#8d95a8', '#dfe5ee'] } },
  quyen_diem: { mau: { tay: ['#1d4f78', '#3f97c4', '#a8e6f4'] } },
  quyen_kim: { mau: { tay: ['#8a4a14', '#e8a834', '#fff0a0'] } },
  quyen_loi: { mau: { tay: ['#4a2580', '#9a6cf2', '#e6d4ff'] } },
  // quyền sáo trấn phái (T47): lông hồ ly, vảy giao, đá lòng núi
  quyen_ho: { mau: { tay: ['#8a3f62', '#e088b0', '#ffd6ec'] } },
  quyen_giao: { mau: { tay: ['#125048', '#2fa08c', '#b4f4dc'] } },
  quyen_da: { mau: { tay: ['#5c4428', '#a8875a', '#f0dcae'] } },
  // năm bộ trảo Đợt A (T87): hộ oản nhuộm tay theo hệ
  trao_hoang: { mau: { tay: ['#4a2580', '#9a6cf2', '#e6d4ff'] } },
  trao_huyen: { mau: { tay: ['#8a4a14', '#e8a834', '#fff0a0'] } },
  trao_dia: { mau: { tay: ['#1c522c', '#58b86a', '#c6f6c4'] } },
  trao_thien: { mau: { tay: ['#1a4878', '#4ea4e4', '#c4ecff'] } },
  trao_linh: { mau: { tay: ['#8c2618', '#eb6436', '#ffd296'] } },
  // năm cặp hoàn Đợt B (T87): vòng kim cương nhuộm cổ tay theo hệ
  hoan_hoang: { mau: { tay: ['#8a4a14', '#e8a834', '#fff0a0'] } },
  hoan_huyen: { mau: { tay: ['#4a2580', '#9a6cf2', '#e6d4ff'] } },
  hoan_dia: { mau: { tay: ['#6b4a24', '#c2934e', '#f8dca6'] } },
  hoan_thien: { mau: { tay: ['#1c522c', '#58b86a', '#c6f6c4'] } },
  hoan_linh: { mau: { tay: ['#1f5678', '#78c8ea', '#e4fbff'] } },
};

/** Hình cầm mặc định của từng loại vũ khí khi món đang cầm không có hình riêng (đánh thử ở lò rèn) */
export const WEAPON_ART: Record<WeaponId, string> = {
  kiem: 'sword',
  dao: 'dao',
  thuong: 'spear',
  quyen: '',
  cung: 'bow',
  truong: 'staff',
};
