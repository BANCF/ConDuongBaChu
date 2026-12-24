// Lễ theo mùa (T41, docs/47): mỗi lễ có một thứ để nhặt, mốc quà và quầy đổi. Thêm lễ mới chỉ cần thêm dòng ở đây. Chỉ dữ liệu.
import type { Qua } from './phuc-loi';

export type LeId = 'dong_chi' | 'xuan' | 'doan_ngo' | 'that_tich' | 'trung_thu';

export interface LeDef {
  n: string;
  /** hai câu mở đầu */
  chu: string;
  vat: { n: string; ic: string; c: string };
  /** phần thưởng riêng ở quầy đổi: [mã ngoại trang, giá bằng vật của lễ] */
  rieng: [string, number][];
  hieu: string;
}

export const LE_HOI: Record<LeId, LeDef> = {
  dong_chi: {
    n: 'Hội Tuyết Đông Chí',
    chu: 'Đêm dài nhất năm, yêu thú cũng tìm chỗ ấm. Băng Hoa kết trên lông chúng, gom đủ thì đổi được áo choàng và mũ lông.',
    vat: { n: 'Băng Hoa', ic: 'i/bang_hoa', c: '#bfeaff' },
    rieng: [
      ['dau_mu_long', 120],
      ['buoc_vet_tuyet', 160],
      ['lung_ho_cuu', 300],
      ['hao_tuyet_vu', 360],
    ],
    hieu: 'hieu_dong_chi',
  },
  xuan: {
    n: 'Hội Xuân',
    chu: 'Năm mới, nhà nào cũng treo Đào Phù trừ tà. Yêu thú giật mất không ít, lấy lại giúp thì được quà.',
    vat: { n: 'Đào Phù', ic: 'i/dao_phu', c: '#ff9a78' },
    rieng: [
      ['dau_tram_mai', 120],
      ['ao_hong_nhan', 300],
    ],
    hieu: 'hieu_du_xuan',
  },
  doan_ngo: {
    n: 'Hội Đoan Ngọ',
    chu: 'Giữa năm nắng gắt, người ta đeo Ngũ Sắc Tuyến cho lành. Gom dây về, các cụ trong thành đổi cho áo mới.',
    vat: { n: 'Ngũ Sắc Tuyến', ic: 'i/ngu_sac', c: '#c4f090' },
    rieng: [['ao_truc_anh', 300]],
    hieu: 'hieu_giua_ha',
  },
  that_tich: {
    n: 'Hội Thất Tịch',
    chu: 'Đàn chim bay về bắc cầu, lông rơi khắp các bãi hoang. Nhặt Lông Thước kết thành cánh.',
    vat: { n: 'Lông Thước', ic: 'i/long_thuoc', c: '#c0b8ff' },
    rieng: [['lung_canh_hac', 380]],
    hieu: 'hieu_o_thuoc',
  },
  trung_thu: {
    n: 'Hội Trăng Rằm',
    chu: 'Trăng tròn, trẻ con trong thôn thiếu đèn. Nguyệt Đăng bị yêu thú tha đi khắp nơi, tìm về cho chúng.',
    vat: { n: 'Nguyệt Đăng', ic: 'i/nguyet_dang', c: '#ffe08a' },
    rieng: [['lung_den_long', 300]],
    hieu: 'hieu_trang_ram',
  },
};

/** Lịch: ngày đầu và ngày cuối, tính cả hai đầu, theo giờ máy người chơi. Lễ âm lịch đã đổi sang dương lịch
 * (Tết 6/2/2027, Đoan Ngọ 9/6/2027, Thất Tịch 8/8/2027, Trung Thu 15/9/2027, Tết 26/1/2028). */
export const LICH_LE: { id: LeId; tu: number; den: number }[] = [
  { id: 'dong_chi', tu: 20261221, den: 20270106 },
  { id: 'xuan', tu: 20270130, den: 20270222 },
  { id: 'doan_ngo', tu: 20270604, den: 20270614 },
  { id: 'that_tich', tu: 20270803, den: 20270813 },
  { id: 'trung_thu', tu: 20270908, den: 20270920 },
  { id: 'dong_chi', tu: 20271220, den: 20280105 },
  { id: 'xuan', tu: 20280119, den: 20280211 },
  { id: 'doan_ngo', tu: 20280523, den: 20280602 },
  { id: 'that_tich', tu: 20280821, den: 20280831 },
  { id: 'trung_thu', tu: 20280926, den: 20281008 },
];

/** Vật của lễ: phần quái thường có rơi, và số rơi từ tinh anh, trùm */
export const LE_ROI = { thuong: 0.14, tinhAnh: 2, trum: 8 } as const;

/** Mốc theo tổng số đã gom trong cả lễ */
export const LE_MOC: { n: number; qua: Qua }[] = [
  { n: 20, qua: { coin: 60, dan: { hoi_xuan: 3 } } },
  { n: 60, qua: { ngoc: 15, cot: 10 } },
  { n: 120, qua: { coin: 160, tinh: 2, lenh: 1 } },
  { n: 220, qua: { ngoc: 30, mon: 1 } },
  { n: 360, qua: { ngoc: 50, mon: 2 } },
];

/** Quầy đổi chung của mọi lễ: giá bằng vật của lễ, số lần đổi được trong một lễ */
export const LE_DOI: { id: string; gia: number; lan: number; qua: Qua }[] = [
  { id: 'dan', gia: 8, lan: 10, qua: { dan: { hoi_xuan: 2 } } },
  { id: 'tu', gia: 15, lan: 6, qua: { dan: { tu_linh: 1 } } },
  { id: 'cot', gia: 12, lan: 8, qua: { cot: 6 } },
  { id: 'lenh', gia: 40, lan: 4, qua: { lenh: 1 } },
  { id: 'ngoc', gia: 30, lan: 5, qua: { ngoc: 10 } },
];

/** Hết lễ, vật còn dư đổi thành Duyên Ngọc: mấy vật được một viên */
export const LE_DU = 8;
