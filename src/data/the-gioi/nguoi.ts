// Danh sách nhân vật có tên trong thế giới (đúng tên và hình ở docs/09-noi-dung-truyen.md).

export interface NpcProfile {
  id: string;
  name: string;
  role: string;
  /** Mã hình trong atlas ('n/0'..'n/16') */
  art: string;
  zone: string;
  /** việc họ lo ở khu 1 mỗi đại lục: thợ rèn, giữ Tàng Kinh Các, giữ Đa Bảo Các (T24) */
  viec?: NpcJob;
}

export type NpcJob = 'ren' | 'sach' | 'bao';

export const NPCS: Record<string, NpcProfile> = {
  hanbatung: {
    id: 'hanbatung',
    name: 'Hàn Bá Tùng',
    role: 'Trưởng thôn',
    art: 'n/0',
    zone: 'bt_thon',
  },
  thachdainguu: {
    id: 'thachdainguu',
    name: 'Thạch Đại Ngưu',
    role: 'Thợ rèn',
    art: 'n/1',
    zone: 'bt_thon',
    viec: 'ren',
  },
  bachtocam: {
    id: 'bachtocam',
    name: 'Bạch Tố Cầm',
    role: 'Thầy thuốc',
    art: 'n/4',
    zone: 'bt_thon',
  },
  tieutuyet: {
    id: 'tieutuyet',
    name: 'Tiểu Tuyết',
    role: 'Cháu gái trưởng thôn',
    art: 'n/9',
    zone: 'bt_thon',
  },
  tomacthu: {
    id: 'tomacthu',
    name: 'Tô Mặc Thư',
    role: 'Giữ Tàng Kinh Các',
    art: 'n/5',
    zone: 'bt_thon',
    viec: 'sach',
  },
  thienvanbao: {
    id: 'thienvanbao',
    name: 'Thiên Vạn Bảo',
    role: 'Các chủ Đa Bảo Các',
    art: 'n/16',
    zone: 'bt_thon',
    viec: 'bao',
  },
  tieuve: {
    id: 'tieuve',
    name: 'Tiêu Vệ',
    role: 'Lính tuần của Băng Huyền Đế Quốc',
    art: 'n/13',
    zone: 'bt_nguyen',
  },
  // U Nguyên Đại Lục (T24)
  macba: {
    id: 'macba',
    name: 'Mặc lão bà',
    role: 'Người giữ đèn',
    art: 'n/10',
    zone: 'un_trai',
  },
  lucthanh: {
    id: 'lucthanh',
    name: 'Lục Thanh',
    role: 'Thợ săn trẻ',
    art: 'n/7',
    zone: 'un_trai',
  },
  chumocson: {
    id: 'chumocson',
    name: 'Chu Mộc Sơn',
    role: 'Thợ rèn',
    art: 'n/1',
    zone: 'un_trai',
    viec: 'ren',
  },
  lieuthuhien: {
    id: 'lieuthuhien',
    name: 'Liễu Thư Hiên',
    role: 'Giữ Tàng Kinh Các',
    art: 'n/5',
    zone: 'un_trai',
    viec: 'sach',
  },
  thientieubao: {
    id: 'thientieubao',
    name: 'Thiên Tiểu Bảo',
    role: 'Chưởng quầy Đa Bảo Các',
    art: 'n/16',
    zone: 'un_trai',
    viec: 'bao',
  },
  vanco: {
    id: 'vanco',
    name: 'Vân cô',
    role: 'Thầy thuốc',
    art: 'n/4',
    zone: 'un_trai',
  },
  dautu: {
    id: 'dautu',
    name: 'Đậu Tử',
    role: 'Trẻ mồ côi',
    art: 'n/8',
    zone: 'un_trai',
  },
  vantukinh: {
    id: 'vantukinh',
    name: 'Văn Tử Kính',
    role: 'Học giả ghi chép yêu thú',
    art: 'n/5',
    zone: 'un_truc',
  },
  // Hoàng Sa Đại Lục (T24)
  sathuaan: {
    id: 'sathuaan',
    name: 'Sa Thừa Ân',
    role: 'Quan trấn của Bạch Sa Hoàng Triều',
    art: 'n/6',
    zone: 'hs_tran',
  },
  dolaocan: {
    id: 'dolaocan',
    name: 'Đỗ Lão Căn',
    role: 'Người đào giếng',
    art: 'n/3',
    zone: 'hs_tran',
  },
  nguyetvan: {
    id: 'nguyetvan',
    name: 'Nguyệt Vãn',
    role: 'Người gảy đàn, giữ Tàng Kinh Các',
    art: 'n/12',
    zone: 'hs_tran',
    viec: 'sach',
  },
  matamlo: {
    id: 'matamlo',
    name: 'Mã Tam Lộ',
    role: 'Lái buôn, trông Đa Bảo Các',
    art: 'n/11',
    zone: 'hs_tran',
    viec: 'bao',
  },
  thietsahung: {
    id: 'thietsahung',
    name: 'Thiết Sa Hùng',
    role: 'Thợ rèn',
    art: 'n/1',
    zone: 'hs_tran',
    viec: 'ren',
  },
  ninhba: {
    id: 'ninhba',
    name: 'Ninh bà bà',
    role: 'Thầy thuốc',
    art: 'n/10',
    zone: 'hs_tran',
  },
  // Hải Châu Đại Lục (T24)
  hailaotu: {
    id: 'hailaotu',
    name: 'Hải Lão Tứ',
    role: 'Ngư ông già nhất thôn',
    art: 'n/15',
    zone: 'hc_thon',
  },
  trieutamnuong: {
    id: 'trieutamnuong',
    name: 'Triệu Tam Nương',
    role: 'Chủ tửu quán',
    art: 'n/2',
    zone: 'hc_thon',
  },
  lotruongphuc: {
    id: 'lotruongphuc',
    name: 'Lỗ Trường Phúc',
    role: 'Thợ đóng thuyền, kiêm thợ rèn',
    art: 'n/1',
    zone: 'hc_thon',
    viec: 'ren',
  },
  tieungu: {
    id: 'tieungu',
    name: 'Tiểu Ngư',
    role: 'Con của Tam Nương',
    art: 'n/8',
    zone: 'hc_thon',
  },
  machaisinh: {
    id: 'machaisinh',
    name: 'Mặc Hải Sinh',
    role: 'Thư sinh dạt vào bờ, giữ Tàng Kinh Các',
    art: 'n/5',
    zone: 'hc_thon',
    viec: 'sach',
  },
  thienkimnhi: {
    id: 'thienkimnhi',
    name: 'Thiên Kim Nhi',
    role: 'Chưởng quầy Đa Bảo Các ở Hải Châu',
    art: 'n/12',
    zone: 'hc_thon',
    viec: 'bao',
  },
  havancuu: {
    id: 'havancuu',
    name: 'Hà Vân Cửu',
    role: 'Thầy thuốc',
    art: 'n/0',
    zone: 'hc_thon',
  },
};
