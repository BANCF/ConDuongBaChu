// Bảng nhiệm vụ của bốn đại lục, Hiểm Địa Tứ Lục, Thượng Không Phù Châu và Tinh Không Cổ Chiến Trường, món nhiệm vụ, người nói không đứng trong khu (docs/26). Chỉ dữ liệu.
import type { Feat, Quest, QuestItem, QuestPlaces } from '../types';
import { BANG_THIEN_PLACES, BANG_THIEN_QUESTS } from './the-gioi/bang-thien/nhiem-vu';
import { HAI_CHAU_PLACES, HAI_CHAU_QUESTS } from './the-gioi/hai-chau/nhiem-vu';
import { BANG_THIEN_PLACES_2, BANG_THIEN_QUESTS_2 } from './the-gioi/chuong-hai/bang-thien';
import { HAI_CHAU_PLACES_2, HAI_CHAU_QUESTS_2 } from './the-gioi/chuong-hai/hai-chau';
import { HIEM_DIA_PLACES, HIEM_DIA_QUESTS } from './the-gioi/chuong-hai/hiem-dia';
import { PHU_CHAU_PLACES, PHU_CHAU_QUESTS } from './the-gioi/chuong-hai/phu-chau';
import { TINH_KHONG_ITEMS, TINH_KHONG_PLACES, TINH_KHONG_QUESTS } from './the-gioi/chuong-hai/tinh-khong';
import { HOANG_SA_PLACES_2, HOANG_SA_QUESTS_2 } from './the-gioi/chuong-hai/hoang-sa';
import { U_NGUYEN_PLACES_2, U_NGUYEN_QUESTS_2 } from './the-gioi/chuong-hai/u-nguyen';
import { HE_THONG_QUESTS } from './the-gioi/he-thong';
import { HOANG_SA_PLACES, HOANG_SA_QUESTS } from './the-gioi/hoang-sa/nhiem-vu';
import { U_NGUYEN_PLACES, U_NGUYEN_QUESTS } from './the-gioi/u-nguyen/nhiem-vu';

export const QUEST_LIST: Quest[] = [
  ...BANG_THIEN_QUESTS,
  ...BANG_THIEN_QUESTS_2,
  ...U_NGUYEN_QUESTS,
  ...U_NGUYEN_QUESTS_2,
  ...HOANG_SA_QUESTS,
  ...HOANG_SA_QUESTS_2,
  ...HAI_CHAU_QUESTS,
  ...HAI_CHAU_QUESTS_2,
  ...HIEM_DIA_QUESTS,
  ...PHU_CHAU_QUESTS,
  ...TINH_KHONG_QUESTS,
  ...HE_THONG_QUESTS,
];

/** Người, chỗ phải tới, món nhặt và bãi quái nhiệm vụ thêm vào từng khu */
export const QUEST_PLACES: QuestPlaces = {
  ...BANG_THIEN_PLACES,
  ...BANG_THIEN_PLACES_2,
  ...U_NGUYEN_PLACES,
  ...U_NGUYEN_PLACES_2,
  ...HOANG_SA_PLACES,
  ...HOANG_SA_PLACES_2,
  ...HAI_CHAU_PLACES,
  ...HAI_CHAU_PLACES_2,
  ...HIEM_DIA_PLACES,
  ...PHU_CHAU_PLACES,
  ...TINH_KHONG_PLACES,
};

/** Người nói không phải nhân vật đứng trong khu. art bỏ trống thì khung thoại không có mặt. */
export const SPEAKERS: Record<string, { name: string; art?: string }> = {
  he_thong: { name: 'Hệ Thống' },
  ke: { name: '' },
  doanbuon: { name: 'Người đoàn buôn', art: 'n/3' },
  nhatky: { name: 'Nhật ký Vọng Quy', art: 'i/scroll' },
};

/** Món nhiệm vụ. n là tên viết giữa câu. */
export const QUEST_ITEMS: Record<string, QuestItem> = {
  han_tinh: { n: 'hàn tinh', c: '#9fe4ff', ic: 'p/quartz', s: 0.72 },
  han_thao: { n: 'hàn thảo', c: '#a8f0c0', ic: 'p/orchid', s: 0.95 },
  giap_da: { n: 'mảnh giáp đá', c: '#cfd8e4', ic: 'i/scale', s: 0.6 },
  dau_truc: { n: 'ống dầu trúc', c: '#c8e070', ic: 'p/shoots', s: 0.95 },
  dom_dom: { n: 'đom đóm', c: '#e8ff80', ic: '', s: 0 },
  noc_ngo: { n: 'túi nọc', c: '#7de0b0', ic: 'i/potion', s: 0.6 },
  loi_truc: { n: 'lõi trúc', c: '#b8dc78', ic: 'i/leaves', s: 0.6 },
  kien_hang: { n: 'kiện hàng', c: '#8fb4ff', ic: 'p/vbasket', s: 0.95 },
  da_mat: { n: 'đá mát', c: '#9fd0d8', ic: 'p/boulder', s: 0.42 },
  cang_hat: { n: 'càng bọ cạp', c: '#ff9a6a', ic: 'i/claw', s: 0.6 },
  hoa_xr: { n: 'hoa xương rồng', c: '#ff9ac0', ic: 'p/xuong_rong_hoa', s: 0.68 },
  go_dat: { n: 'khúc gỗ', c: '#d8a870', ic: 'p/log', s: 0.8 },
  oc_xanh: { n: 'vỏ ốc xanh', c: '#7de0e8', ic: 'i/shell', s: 0.85 },
  tui_muc: { n: 'túi mực', c: '#a890ff', ic: 'i/pearl', s: 0.6 },
  trang_sach: { n: 'trang sách', c: '#f0dca0', ic: 'i/scroll', s: 0.85 },
  the_ten: { n: 'thẻ tên', c: '#bfe0f4', ic: 'i/seal', s: 0.6 },
  reu_sang: { n: 'mảng rêu sáng', c: '#7df0c8', ic: 'i/leaves', s: 0.7 },
  nanh_sat: { n: 'nanh sắt', c: '#d8c8b0', ic: 'i/fang', s: 0.65 },
  keo_san: { n: 'cục keo san hô', c: '#ff9ab0', ic: 'i/crystal', s: 0.6 },
  cuon_to: { n: 'cuộn tơ nhện', c: '#e6e0ff', ic: 'p/ken_to_hai', s: 0.5 },
  tui_mat: { n: 'túi mật rắn', c: '#ff9a80', ic: 'i/gourd', s: 0.65 },
  goi_long: { n: 'gói dính tuyết', c: '#dff2ff', ic: 'i/trophies2', s: 0.85 },
  goi_choi: { n: 'gói có lá chùa', c: '#f0dca0', ic: 'p/vhay', s: 0.55 },
  goi_than: { n: 'gói nóng rẫy', c: '#ff9a6a', ic: 'i/trophies16', s: 0.8 },
  goi_giac: { n: 'gói mặn mùi biển', c: '#9fd0e8', ic: 'i/dan', s: 0.85 },
  mat_sat: { n: 'thỏi mật sắt', c: '#ffc36a', ic: 'i/trophies3', s: 0.65 },
  trang_trang: { n: 'trang giấy trắng', c: '#f4f0e4', ic: 'i/scroll', s: 0.65 },
  khung_tre: { n: 'khung diều tre', c: '#e8d08a', ic: 'p/shoots', s: 0.8 },
  long_loi: { n: 'chùm lông chim sét', c: '#c8b8ff', ic: 'i/feather', s: 0.75 },
  mang_sua: { n: 'tấm màng sứa', c: '#bfe8ff', ic: 'i/pearl', s: 0.65 },
  kien_muoi: { n: 'kiện muối', c: '#8fb4ff', ic: 'p/vbasket', s: 0.95 },
  da_tu: { n: 'viên đá từ', c: '#b0a4e0', ic: 'i/salt', s: 0.7 },
  ...TINH_KHONG_ITEMS,
};

export const FEAT_TEXT: Record<Feat, string> = {
  ne_don: 'Lướt né xuyên qua đòn',
  phan_ung: 'Kích phản ứng linh căn',
  don_ket: 'Ra đòn kết chuỗi trúng yêu thú',
  chuoi_sach: 'Hạ yêu thú liền không mất sinh lực',
};

/** Quái để lại món nhiệm vụ: tỉ lệ mỗi con, và trượt bấy nhiêu con liền thì con sau chắc chắn có */
export const QUEST_DROP = { rate: 0.6, pity: 2 };
/** Theo dõi tối đa bấy nhiêu việc trên màn hình */
export const QUEST_TRACK = 3;
