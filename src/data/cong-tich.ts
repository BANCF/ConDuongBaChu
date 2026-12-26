// Sổ công tích (T79, docs/88): sáu nhóm thành tựu, sáu bậc công tích và phần thưởng Duyên Ngọc, linh thạch, danh hiệu. Chỉ dữ liệu.
// Công tích không thêm sức đánh hay chỉ số chiến đấu. Linh thạch ghi mức Luyện Khí, nhân đôi mỗi đại cảnh giới như phúc lợi.
import type { ZoneId } from '../types';
import { CONG_TICH_SAU } from './cong-tich-sau';

export const CT_NHOM_IDS = ['tu_hanh', 'chinh_chien', 'ngao_du', 'ky_duyen', 'giang_ho', 'tran_tang'] as const;
export type CtNhomId = (typeof CT_NHOM_IDS)[number];

/** Số đếm mới lưu riêng trong bản lưu; các số khác đọc thẳng từ tiến trình sẵn có của nhân vật */
export type CtDemKey =
  | 'ne'
  | 'buoc'
  | 'khongTrung'
  | 'ren'
  | 'thien'
  | 'bi'
  | 'viecMon'
  | 'dan'
  | 'vq'
  | 'phanUng'
  | 'kiep'
  | 'monCong'
  | 'monBac'
  | 'ta';

export interface CtDem {
  ne: number;
  buoc: number;
  khongTrung: number;
  ren: number;
  thien: number;
  bi: number;
  viecMon: number;
  dan: number;
  vq: number;
  phanUng: number;
  kiep: number;
  monCong: number;
  monBac: number;
  ta: number;
  /** các khu đã từng đặt chân tới */
  khu: ZoneId[];
}

/** Sổ công tích nằm trong tiến trình nhân vật và bản lưu từ phiên bản 20 */
export interface SoCongTich {
  /** bậc đã nhận thưởng của từng công tích (1..4) */
  nhan: Record<string, number>;
  /** bậc cao nhất đã đạt của từng công tích (đạt rồi không bao giờ mất) */
  mo: Record<string, number>;
  /** bậc công tích đã nhận thưởng (0..6) */
  bac: number;
  /** các số đếm mới */
  dem: CtDem;
}

/** Mã thước đo dùng để tính tiến độ mỗi công tích */
export type CtChiSo =
  | 'ky'
  | 'kiep'
  | 'machTong'
  | 'thien'
  | 'cpSo'
  | 'cpMax'
  | 'vkBac'
  | 'chieuLan'
  | 'bmTrong'
  | 'quaiTong'
  | 'tinhAnh'
  | 'trumTong'
  | 'trumLoai'
  | 'khongTrung'
  | 'ne'
  | 'phanUng'
  | 'thapCao'
  | 'biTong'
  | 'khuSo'
  | 'daiLuc'
  | 'tranSo'
  | 'buoc'
  | 'loaiGap'
  | 'giamDong'
  | 'biLoai'
  | 'chuong1'
  | 'chuongCao'
  | 'knTong'
  | 'vuong'
  | 'diSo'
  | 'diTang'
  | 'kySo'
  | 'linhSo'
  | 'vqLan'
  | 'bayNgay'
  | 'nvDiem'
  | 'vaoMon'
  | 'monBac'
  | 'monCong'
  | 'viecMon'
  | 'nvXong'
  | 'tranPhai'
  | 'tungTa'
  | 'sachSo'
  | 'chieuMax'
  | 'coin'
  | 'eqSo'
  | 'renMax'
  | 'renLan'
  | 'doCuc'
  | 'doHop'
  | 'ntSo'
  | 'boSo'
  | 'danLan';

export interface CtNhomDef {
  id: CtNhomId;
  /** tên đầy đủ */
  n: string;
  /** tên ngắn cho nút chuyển nhóm */
  ngan: string;
  ic: string;
  c: string;
  d: string;
}

export interface CtBacDef {
  /** bậc 1..6 */
  so: number;
  n: string;
  /** tổng điểm công tích cần đạt */
  diem: number;
  /** độ quý 0..4 dùng bảng màu NT_PHAM */
  ph: 0 | 1 | 2 | 3 | 4;
  ic: string;
  ngoc: number;
  coin: number;
  hieu: string;
}

export interface CtMocDef {
  /** mốc cần đạt */
  can: number;
  /** điểm công tích cộng thêm */
  diem: number;
  /** thưởng Duyên Ngọc (2 tới 15) */
  ngoc: number;
  /** thưởng linh thạch gốc Luyện Khí (nhân đôi mỗi đại cảnh giới) */
  coin: number;
  /** danh hiệu thưởng thêm ở mốc này (mã ở NGOAI_TRANG ô 'hieu') */
  hieu?: string;
}

export interface CtDef {
  id: string;
  nhom: CtNhomId;
  n: string;
  /** mô tả công tích; {n} được thay bằng mốc đang xét */
  d: string;
  ic: string;
  do: CtChiSo;
  /** đơn vị hiển thị cạnh thanh tiến độ nếu có */
  dv?: string;
  moc: readonly CtMocDef[];
}

/** Trần tổng Duyên Ngọc cả sổ công tích */
export const CT_NGOC_TRAN = 900;

/** Sáu nhóm công tích */
export const CT_NHOM: Record<CtNhomId, CtNhomDef> = {
  tu_hanh: {
    id: 'tu_hanh',
    n: 'Tu hành',
    ngan: 'Tu hành',
    ic: 'i/lotuslamp',
    c: '#8fd0ff',
    d: 'Cảnh giới, độ kiếp, luyện mạch, công pháp và vũ khí bản mệnh.',
  },
  chinh_chien: {
    id: 'chinh_chien',
    n: 'Chinh chiến',
    ngan: 'Chinh chiến',
    ic: 'i/sword',
    c: '#ff8b78',
    d: 'Trảm yêu, hạ chúa vùng, né đòn, Vấn Tâm Tháp và bí cảnh.',
  },
  ngao_du: {
    id: 'ngao_du',
    n: 'Ngao du',
    ngan: 'Ngao du',
    ic: 'i/compass',
    c: '#7ae3ff',
    d: 'Khám phá khắp bốn đại lục, Truyền Tống Trận và đồ giám yêu thú.',
  },
  ky_duyen: {
    id: 'ky_duyen',
    n: 'Kỳ duyên',
    ngan: 'Kỳ duyên',
    ic: 'i/duyen_ngoc',
    c: '#ff9ec4',
    d: 'Kỳ ngộ theo giờ, dị vật thiên địa, tọa kỵ, linh thú và vòng quay.',
  },
  giang_ho: {
    id: 'giang_ho',
    n: 'Tông môn và giang hồ',
    ngan: 'Tông môn',
    ic: 'i/seal',
    c: '#ffd670',
    d: 'Gia nhập tông môn, lập công, hành hiệp và lĩnh ngộ vũ kỹ.',
  },
  tran_tang: {
    id: 'tran_tang',
    n: 'Trân tàng',
    ngan: 'Trân tàng',
    ic: 'i/ngoai_trang',
    c: '#c79bff',
    d: 'Linh thạch, trang bị, lò rèn, ngoại trang và đan dược.',
  },
};

/** Sáu bậc công tích, mỗi bậc một tên tu tiên và một danh hiệu riêng */
export const CT_BAC: readonly CtBacDef[] = [
  { so: 1, n: 'Nhất Phương Tiểu Danh', diem: 40, ph: 0, ic: 'i/jade', ngoc: 3, coin: 80, hieu: 'hieu_tieu_danh' },
  { so: 2, n: 'Thanh Danh Viễn Bá', diem: 160, ph: 1, ic: 'i/jade2', ngoc: 5, coin: 140, hieu: 'hieu_thanh_danh' },
  { so: 3, n: 'Tứ Hải Văn Danh', diem: 360, ph: 2, ic: 'i/seal', ngoc: 7, coin: 220, hieu: 'hieu_tu_hai' },
  { so: 4, n: 'Danh Chấn Tứ Lục', diem: 650, ph: 3, ic: 'i/thap_ngoc', ngoc: 10, coin: 320, hieu: 'hieu_danh_chan' },
  { so: 5, n: 'Uy Danh Hiển Hách', diem: 1050, ph: 3, ic: 'i/quan_vu', ngoc: 12, coin: 450, hieu: 'hieu_hien_hach' },
  { so: 6, n: 'Bá Nghiệp Lưu Danh', diem: 1550, ph: 4, ic: 'i/nhan_vang', ngoc: 15, coin: 600, hieu: 'hieu_luu_danh' },
];

/** 54 công tích chia đều sáu nhóm, mỗi nhóm 9 công tích, mỗi công tích 1 tới 4 bậc */
export const CONG_TICH: readonly CtDef[] = [
  // ===== 1. Tu hành (9) =====
  {
    id: 'th_canh_gioi',
    nhom: 'tu_hanh',
    n: 'Bước lên tiên đồ',
    d: 'Đạt tới kỳ tu luyện thứ {n} trên con đường tu tiên.',
    ic: 'i/pagoda',
    do: 'ky',
    dv: 'kỳ',
    moc: [
      { can: 4, diem: 10, ngoc: 2, coin: 50 },
      { can: 8, diem: 15, ngoc: 4, coin: 100 },
      { can: 12, diem: 20, ngoc: 7, coin: 160 },
      { can: 16, diem: 30, ngoc: 12, coin: 240 },
    ],
  },
  {
    id: 'th_do_kiep',
    nhom: 'tu_hanh',
    n: 'Ngạo nghễ thiên kiếp',
    d: 'Vượt qua {n} lần Thiên Kiếp đột phá đại cảnh giới.',
    ic: 'i/thunder',
    do: 'kiep',
    dv: 'lần',
    moc: [
      { can: 1, diem: 10, ngoc: 2, coin: 80 },
      { can: 2, diem: 15, ngoc: 4, coin: 140 },
      { can: 3, diem: 20, ngoc: 7, coin: 200 },
      { can: 5, diem: 30, ngoc: 11, coin: 300 },
    ],
  },
  {
    id: 'th_tam_mach',
    nhom: 'tu_hanh',
    n: 'Thông kinh hoạt mạch',
    d: 'Luyện tổng cộng {n} tầng ở ba mạch Linh, Thể, Hồn.',
    ic: 'i/jade',
    do: 'machTong',
    dv: 'tầng',
    moc: [
      { can: 5, diem: 5, ngoc: 2, coin: 40 },
      { can: 20, diem: 10, ngoc: 3, coin: 80 },
      { can: 50, diem: 15, ngoc: 4, coin: 140 },
      { can: 100, diem: 25, ngoc: 6, coin: 220 },
    ],
  },
  {
    id: 'th_toa_thien',
    nhom: 'tu_hanh',
    n: 'Tĩnh tâm tọa thiền',
    d: 'Ngồi thiền hấp thu linh khí tích lũy {n} giây.',
    ic: 'i/lotuslamp',
    do: 'thien',
    dv: 'giây',
    moc: [
      { can: 60, diem: 5, ngoc: 2, coin: 30 },
      { can: 300, diem: 10, ngoc: 2, coin: 60 },
      { can: 1200, diem: 15, ngoc: 3, coin: 120 },
      { can: 3600, diem: 20, ngoc: 5, coin: 200 },
    ],
  },
  {
    id: 'th_cong_phap',
    nhom: 'tu_hanh',
    n: 'Tàng kinh nhập tâm',
    d: 'Lĩnh ngộ tổng cộng {n} bộ công pháp khác nhau.',
    ic: 'i/scroll',
    do: 'cpSo',
    dv: 'bộ',
    moc: [
      { can: 2, diem: 5, ngoc: 2, coin: 40 },
      { can: 6, diem: 10, ngoc: 3, coin: 80 },
      { can: 12, diem: 15, ngoc: 4, coin: 140 },
      { can: 20, diem: 25, ngoc: 6, coin: 220 },
    ],
  },
  {
    id: 'th_dai_thanh',
    nhom: 'tu_hanh',
    n: 'Công pháp đại thành',
    d: 'Tu luyện {n} bộ công pháp đạt tới tầng cao nhất.',
    ic: 'i/jade2',
    do: 'cpMax',
    dv: 'bộ',
    moc: [
      { can: 1, diem: 10, ngoc: 2, coin: 80 },
      { can: 3, diem: 20, ngoc: 4, coin: 160 },
      { can: 6, diem: 30, ngoc: 7, coin: 260 },
    ],
  },
  {
    id: 'th_thuan_thuc',
    nhom: 'tu_hanh',
    n: 'Binh khí nhập thần',
    d: 'Đạt tầng thuần thục thứ {n} ở một loại binh khí.',
    ic: 'i/sword',
    do: 'vkBac',
    dv: 'tầng',
    moc: [
      { can: 2, diem: 5, ngoc: 2, coin: 40 },
      { can: 3, diem: 10, ngoc: 2, coin: 80 },
      { can: 4, diem: 15, ngoc: 4, coin: 140 },
      { can: 5, diem: 25, ngoc: 6, coin: 220 },
    ],
  },
  {
    id: 'th_vu_ky',
    nhom: 'tu_hanh',
    n: 'Chiêu thức thuần thục',
    d: 'Thi triển vũ kỹ trúng trận tổng cộng {n} lần.',
    ic: 'i/sword2',
    do: 'chieuLan',
    dv: 'lần',
    moc: [
      { can: 50, diem: 5, ngoc: 2, coin: 35 },
      { can: 300, diem: 10, ngoc: 2, coin: 70 },
      { can: 1500, diem: 15, ngoc: 3, coin: 130 },
      { can: 5000, diem: 20, ngoc: 5, coin: 200 },
    ],
  },
  {
    id: 'th_ban_menh',
    nhom: 'tu_hanh',
    n: 'Huyết tế bản mệnh',
    d: 'Nuôi dưỡng linh tính vũ khí bản mệnh đạt bậc {n}.',
    ic: 'i/sword3',
    do: 'bmTrong',
    dv: 'trọng',
    moc: [
      { can: 1, diem: 10, ngoc: 2, coin: 70 },
      { can: 3, diem: 15, ngoc: 3, coin: 120 },
      { can: 6, diem: 20, ngoc: 5, coin: 200 },
      { can: 9, diem: 30, ngoc: 8, coin: 300 },
    ],
  },
  // ===== 2. Chinh chiến (9) =====
  {
    id: 'cc_ha_yeu',
    nhom: 'chinh_chien',
    n: 'Trảm yêu trừ ma',
    d: 'Hạ gục tổng cộng {n} yêu thú trong thế giới.',
    ic: 'i/dao',
    do: 'quaiTong',
    dv: 'con',
    moc: [
      { can: 100, diem: 5, ngoc: 2, coin: 40 },
      { can: 1000, diem: 10, ngoc: 3, coin: 90 },
      { can: 5000, diem: 20, ngoc: 5, coin: 160 },
      { can: 20000, diem: 30, ngoc: 9, coin: 260 },
    ],
  },
  {
    id: 'cc_tinh_anh',
    nhom: 'chinh_chien',
    n: 'Săn đầu đàn',
    d: 'Hạ tổng cộng {n} yêu thú tinh anh.',
    ic: 'i/spear',
    do: 'tinhAnh',
    dv: 'con',
    moc: [
      { can: 10, diem: 5, ngoc: 2, coin: 50 },
      { can: 50, diem: 10, ngoc: 3, coin: 100 },
      { can: 200, diem: 15, ngoc: 4, coin: 160 },
      { can: 600, diem: 25, ngoc: 6, coin: 240 },
    ],
  },
  {
    id: 'cc_ha_trum',
    nhom: 'chinh_chien',
    n: 'Chinh phạt chúa vùng',
    d: 'Hạ linh thú, chúa vùng hoặc trùm bí cảnh {n} lần.',
    ic: 'i/trophies4',
    do: 'trumTong',
    dv: 'lần',
    moc: [
      { can: 1, diem: 10, ngoc: 2, coin: 60 },
      { can: 5, diem: 15, ngoc: 3, coin: 120 },
      { can: 20, diem: 20, ngoc: 5, coin: 200 },
      { can: 60, diem: 30, ngoc: 8, coin: 300 },
    ],
  },
  {
    id: 'cc_da_trum',
    nhom: 'chinh_chien',
    n: 'Kẻ săn linh thú',
    d: 'Đánh bại {n} loài trùm khác nhau trong đồ giám.',
    ic: 'i/trophies12',
    do: 'trumLoai',
    dv: 'loài',
    moc: [
      { can: 2, diem: 10, ngoc: 2, coin: 70 },
      { can: 5, diem: 15, ngoc: 4, coin: 130 },
      { can: 10, diem: 20, ngoc: 6, coin: 200 },
      { can: 16, diem: 30, ngoc: 10, coin: 300 },
    ],
  },
  {
    id: 'cc_khong_trung',
    nhom: 'chinh_chien',
    n: 'Thân bất nhiễm trần',
    d: 'Hạ trùm {n} lần mà không trúng một đòn nào.',
    ic: 'i/khien',
    do: 'khongTrung',
    dv: 'lần',
    moc: [
      { can: 1, diem: 15, ngoc: 3, coin: 100 },
      { can: 3, diem: 25, ngoc: 6, coin: 180 },
      { can: 10, diem: 35, ngoc: 12, coin: 300, hieu: 'hieu_vo_thuong' },
    ],
  },
  {
    id: 'cc_ne_sat',
    nhom: 'chinh_chien',
    n: 'Lách mình giữa lưỡi đao',
    d: 'Lướt né xuyên qua đòn đánh của địch {n} lần.',
    ic: 'i/boot',
    do: 'ne',
    dv: 'lần',
    moc: [
      { can: 10, diem: 5, ngoc: 2, coin: 40 },
      { can: 60, diem: 10, ngoc: 2, coin: 80 },
      { can: 250, diem: 15, ngoc: 4, coin: 140 },
      { can: 800, diem: 25, ngoc: 6, coin: 220 },
    ],
  },
  {
    id: 'cc_phan_ung',
    nhom: 'chinh_chien',
    n: 'Ngũ hành tương kích',
    d: 'Kích hoạt phản ứng giữa hai linh căn {n} lần.',
    ic: 'i/ngu_sac',
    do: 'phanUng',
    dv: 'lần',
    moc: [
      { can: 15, diem: 5, ngoc: 2, coin: 40 },
      { can: 100, diem: 10, ngoc: 2, coin: 80 },
      { can: 500, diem: 15, ngoc: 3, coin: 140 },
      { can: 2000, diem: 20, ngoc: 5, coin: 220 },
    ],
  },
  {
    id: 'cc_van_tam',
    nhom: 'chinh_chien',
    n: 'Vấn tâm phá chướng',
    d: 'Leo tới tầng {n} trong Vấn Tâm Tháp.',
    ic: 'i/guong',
    do: 'thapCao',
    dv: 'tầng',
    moc: [
      { can: 5, diem: 10, ngoc: 2, coin: 70 },
      { can: 15, diem: 15, ngoc: 4, coin: 140 },
      { can: 30, diem: 25, ngoc: 6, coin: 220 },
      { can: 45, diem: 35, ngoc: 10, coin: 320 },
    ],
  },
  {
    id: 'cc_bi_canh',
    nhom: 'chinh_chien',
    n: 'Phá trận bí cảnh',
    d: 'Vượt qua và mở rương bí cảnh tổng cộng {n} lần.',
    ic: 'i/trophies16',
    do: 'biTong',
    dv: 'lần',
    moc: [
      { can: 1, diem: 5, ngoc: 2, coin: 50 },
      { can: 5, diem: 10, ngoc: 3, coin: 100 },
      { can: 20, diem: 15, ngoc: 4, coin: 170 },
      { can: 50, diem: 25, ngoc: 7, coin: 260 },
    ],
  },
  // ===== 3. Ngao du (9) =====
  {
    id: 'nd_dat_chan',
    nhom: 'ngao_du',
    n: 'Dấu chân khắp chốn',
    d: 'Đặt chân tới {n} khu vực khác nhau trên Việt Long Tinh.',
    ic: 'i/boot2',
    do: 'khuSo',
    dv: 'khu',
    moc: [
      { can: 4, diem: 5, ngoc: 2, coin: 40 },
      { can: 15, diem: 10, ngoc: 3, coin: 90 },
      { can: 32, diem: 20, ngoc: 5, coin: 160 },
      { can: 50, diem: 30, ngoc: 9, coin: 260, hieu: 'hieu_van_ly' },
    ],
  },
  {
    id: 'nd_dai_luc',
    nhom: 'ngao_du',
    n: 'Vượt bốn đại lục',
    d: 'Du hành qua {n} đại lục và vùng đất lớn khác nhau.',
    ic: 'i/compass',
    do: 'daiLuc',
    dv: 'vùng',
    moc: [
      { can: 2, diem: 10, ngoc: 2, coin: 60 },
      { can: 4, diem: 15, ngoc: 3, coin: 120 },
      { can: 5, diem: 20, ngoc: 5, coin: 180 },
      { can: 6, diem: 30, ngoc: 8, coin: 280 },
    ],
  },
  {
    id: 'nd_truyen_tong',
    nhom: 'ngao_du',
    n: 'Khởi động truyền tống',
    d: 'Kích hoạt {n} Truyền Tống Trận khắp thế giới.',
    ic: 'i/bagua',
    do: 'tranSo',
    dv: 'trận',
    moc: [
      { can: 3, diem: 5, ngoc: 2, coin: 40 },
      { can: 10, diem: 10, ngoc: 2, coin: 80 },
      { can: 22, diem: 15, ngoc: 4, coin: 140 },
      { can: 36, diem: 25, ngoc: 6, coin: 220 },
    ],
  },
  {
    id: 'nd_van_ly',
    nhom: 'ngao_du',
    n: 'Thiên lý hành cước',
    d: 'Di chuyển tổng cộng {n} bước trên đường ngao du.',
    ic: 'i/wind',
    do: 'buoc',
    dv: 'bước',
    moc: [
      { can: 500, diem: 5, ngoc: 2, coin: 35 },
      { can: 3000, diem: 10, ngoc: 2, coin: 70 },
      { can: 15000, diem: 15, ngoc: 3, coin: 130 },
      { can: 50000, diem: 20, ngoc: 5, coin: 200 },
    ],
  },
  {
    id: 'nd_do_giam',
    nhom: 'ngao_du',
    n: 'Bách thú đồ giám',
    d: 'Gặp mặt và ghi tên {n} loài yêu thú vào đồ giám.',
    ic: 'i/trophies3',
    do: 'loaiGap',
    dv: 'loài',
    moc: [
      { can: 10, diem: 5, ngoc: 2, coin: 40 },
      { can: 30, diem: 10, ngoc: 3, coin: 80 },
      { can: 65, diem: 15, ngoc: 4, coin: 150 },
      { can: 100, diem: 25, ngoc: 6, coin: 240 },
    ],
  },
  {
    id: 'nd_ghi_chep',
    nhom: 'ngao_du',
    n: 'Tinh thông yêu thú',
    d: 'Mở khóa tổng cộng {n} dòng ghi chép trong đồ giám yêu thú.',
    ic: 'i/scroll',
    do: 'giamDong',
    dv: 'dòng',
    moc: [
      { can: 10, diem: 5, ngoc: 2, coin: 40 },
      { can: 40, diem: 10, ngoc: 3, coin: 90 },
      { can: 120, diem: 15, ngoc: 4, coin: 160 },
      { can: 240, diem: 25, ngoc: 7, coin: 250 },
    ],
  },
  {
    id: 'nd_bi_canh_du',
    nhom: 'ngao_du',
    n: 'Thám hiểm bí cảnh',
    d: 'Vượt qua {n} bí cảnh khác nhau của bốn đại lục.',
    ic: 'i/pearl',
    do: 'biLoai',
    dv: 'nơi',
    moc: [
      { can: 1, diem: 5, ngoc: 2, coin: 50 },
      { can: 3, diem: 10, ngoc: 3, coin: 100 },
      { can: 6, diem: 20, ngoc: 5, coin: 180 },
      { can: 8, diem: 30, ngoc: 8, coin: 280 },
    ],
  },
  {
    id: 'nd_chuong_dau',
    nhom: 'ngao_du',
    n: 'Sóng yên bốn cõi',
    d: 'Hoàn thành chương đầu tại {n} đại lục.',
    ic: 'i/bell',
    do: 'chuong1',
    dv: 'đại lục',
    moc: [
      { can: 1, diem: 10, ngoc: 2, coin: 80 },
      { can: 2, diem: 20, ngoc: 4, coin: 160 },
      { can: 4, diem: 30, ngoc: 8, coin: 280 },
    ],
  },
  {
    id: 'nd_phu_chau',
    nhom: 'ngao_du',
    n: 'Vá trời lên mây',
    d: 'Hoàn thành {n} chương lớn tại Hiểm Địa Tứ Lục và Thượng Không Phù Châu.',
    ic: 'i/feather',
    do: 'chuongCao',
    dv: 'chương',
    moc: [
      { can: 1, diem: 20, ngoc: 5, coin: 180 },
      { can: 2, diem: 30, ngoc: 10, coin: 300 },
    ],
  },
  ...CONG_TICH_SAU,
];
