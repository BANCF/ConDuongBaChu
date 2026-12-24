// Tập hợp bốn khu chính và khu phụ của U Nguyên Đại Lục (T24, docs/40). File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { UN_CHIEU } from './un-chieu';
import { UN_DAM } from './un-dam';
import { UN_MOC } from './un-moc';
import { UN_TRAI } from './un-trai';
import { UN_TRUC } from './un-truc';

export const U_NGUYEN_ZONES: Record<ZoneId, Zone> = {
  un_trai: UN_TRAI,
  un_truc: UN_TRUC,
  un_moc: UN_MOC,
  un_dam: UN_DAM,
  un_chieu: UN_CHIEU,
};
