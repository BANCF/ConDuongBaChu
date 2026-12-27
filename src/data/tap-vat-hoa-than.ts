// Chiến lợi phẩm (tạp vật) của 16 loài Tinh Không Cổ Chiến Trường (T97, docs/104). Sẽ gộp vào TAP_VAT_CUA ở tap-vat.ts.
import type { TAP_VAT } from './tap-vat';

type TapVatKey = keyof typeof TAP_VAT;

export const TAP_VAT_HOA_THAN: Record<string, readonly TapVatKey[]> = {
  // Táng Giáp Nguyên (Hóa Thần)
  toai_giap: ['co_giap', 'khoang'],
  tan_kiem: ['co_giap', 'tan_hon'],
  tinh_thu: ['nanh', 'da'],
  kiem_chu: ['co_giap', 'tan_hon'],
  // Trầm Hạm Hải (Luyện Hư)
  tinh_ngu: ['vay', 'da'],
  ham_dang: ['tan_hon', 'khoang'],
  tram_thu: ['co_giap', 'tan_hon'],
  ham_linh: ['tan_hon', 'co_giap'],
  // Cự Cốt Lĩnh (Hợp Thể)
  cot_ung: ['long_vu', 'nanh'],
  tuy_hoa: ['tan_hon'],
  cot_ve: ['khoang', 'sung'],
  cot_hon: ['tan_hon', 'sung'],
  // Đoạn Thiên Môn (Độ Kiếp)
  kiep_diep: ['long_vu', 'vo_giap'],
  thien_khao: ['nanh', 'khoang'],
  mon_khoi: ['khoang', 'co_giap'],
  mon_tuong: ['co_giap', 'tan_hon'],
};
