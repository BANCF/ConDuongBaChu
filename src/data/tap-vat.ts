// Tạp vật (T32, docs/38): món vụn yêu thú để lại, chia bốn phẩm, chỉ để bán ở Đa Bảo Các. Chỉ dữ liệu.

export interface TapVatDef {
  n: string;
  ic: string;
  d: string;
}

export const TAP_VAT: Record<string, TapVatDef> = {
  nanh: { n: 'Nanh thú', ic: 'i/fang', d: 'Nanh yêu thú còn sắc, thợ thủ công hay mua để chạm phù.' },
  da: { n: 'Da thú', ic: 'i/hide', d: 'Tấm da dày giữ ấm tốt, người xứ lạnh luôn cần.' },
  long_vu: { n: 'Linh vũ', ic: 'i/feather', d: 'Lông vũ nhẹ như khói, dùng làm bút vẽ phù.' },
  vay: { n: 'Vảy yêu', ic: 'i/scale', d: 'Mảnh vảy ánh lam, mài ra được bột luyện đan.' },
  sung: { n: 'Sừng yêu', ic: 'i/antler', d: 'Sừng cứng như sắt, thầy thuốc tán làm thuốc bổ.' },
  vo_giap: { n: 'Vỏ giáp', ic: 'i/shell', d: 'Vỏ trùng yêu, ghép lại thành tấm hộ tâm.' },
  la: { n: 'Lá linh mộc', ic: 'i/leaves', d: 'Lá của cây đã thành tinh, ngắt rồi vẫn xanh.' },
  khoang: { n: 'Linh khoáng', ic: 'i/salt', d: 'Mảnh khoáng rơi từ thân thạch yêu, còn lấp lánh.' },
  tan_hon: { n: 'Tàn hồn thạch', ic: 'i/trophies15', d: 'Viên đá giữ chút hơi lạnh của hồn phách đã tan.' },
  co_giap: { n: 'Mảnh cổ giáp', ic: 'i/trophies14', d: 'Mảnh giáp của người xưa, có kẻ chỉ sưu tầm thứ này.' },
};

/** Phẩm của tạp vật, tên theo bốn phẩm linh thạch */
export const TAP_VAT_PHAM = ['Hạ phẩm', 'Trung phẩm', 'Thượng phẩm', 'Cực phẩm'] as const;

/** Tỉ lệ một con để lại tạp vật; trùm để lại chắc chừng này món */
export const TAP_VAT_DROP = { thuong: 0.3, tinhAnh: 1, trum: 4 };

/** Con nào để lại món gì: theo mã quái, không có thì theo vùng và nếp đánh của quái */
export const TAP_VAT_CUA: Record<string, readonly string[]> = {
  tuyet_vien: ['da', 'nanh'],
  u_hon: ['tan_hon'],
  thach_su: ['khoang'],
  ngo_cong: ['vo_giap'],
  soi_dau_dan: ['nanh', 'da'],
  vu_ho: ['da', 'long_vu'],
  tung_yeu: ['la'],
  bach_ho: ['nanh', 'da'],
  thanh_ho: ['da', 'long_vu'],
  duong_lang_vuong: ['vo_giap', 'long_vu'],
  bich_ngo: ['vo_giap'],
  co_moc_yeu: ['la'],
  chieu_hon: ['tan_hon'],
  dam_vien: ['da', 'nanh'],
  thuong_long: ['vay', 'sung'],
  xich_lang: ['nanh', 'da'],
  hat_vuong: ['vo_giap', 'sung'],
  thach_ve: ['khoang', 'co_giap'],
  sa_thi: ['co_giap', 'tan_hon'],
  sa_yeu: ['tan_hon'],
  chu_tuoc: ['long_vu', 'sung'],
  chuong_vuong: ['vay', 'sung'],
  thuy_kinh: ['tan_hon', 'vay'],
  dung_nham: ['khoang'],
  hoa_ho: ['da', 'long_vu'],
  huyen_vu: ['vo_giap', 'vay'],
  bang_tru: ['nanh', 'da'],
  tuyet_nhan: ['da', 'sung'],
  bang_thi: ['co_giap', 'tan_hon'],
  ho_vuong: ['da', 'long_vu'],
  co_hat: ['vo_giap'],
  lam_tru: ['nanh', 'da'],
  thach_tang: ['khoang', 'co_giap'],
  quy_vuong: ['sung', 'tan_hon'],
  sa_ngo: ['vo_giap'],
  sa_tru: ['nanh', 'da'],
  hoa_lang: ['vo_giap', 'long_vu'],
  viem_nhan_vuong: ['sung', 'khoang'],
  san_ho_yeu: ['la', 'vay'],
  trieu_lang: ['nanh', 'vay'],
  loi_kinh: ['tan_hon', 'vay'],
  loi_chuong: ['vay', 'sung'],
  'tuyet.truc': ['khoang'],
  'tuyet.den': ['tan_hon'],
  'tuyet.da': ['nanh', 'da'],
  'truc.truc': ['la'],
  'truc.den': ['tan_hon'],
  'truc.da': ['vo_giap'],
  'viem.truc': ['sung'],
  'viem.den': ['tan_hon'],
  'viem.da': ['vo_giap'],
  'dao.truc': ['co_giap'],
  'dao.den': ['vay'],
  'dao.da': ['nanh', 'da'],
};
