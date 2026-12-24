// Tập hợp bốn khu chính và khu phụ của U Nguyên Đại Lục (T24, docs/40). File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { BC_VAN_DANG } from './bc-van-dang';
import { BC_HUYET_NGUYET } from './bc-huyet-nguyet';
import { UN_CHIEU } from './un-chieu';
import { UN_DAM } from './un-dam';
import { UN_MOC } from './un-moc';
import { UN_TRAI } from './un-trai';
import { UN_TRUC } from './un-truc';
import { UN_THANH } from './un-thanh';
import { UN_CO } from './un-co';
import { UN_TU } from './un-tu';
import { UN_HOA } from './un-hoa';
import { UN_DO } from './un-do';
import { UN_MO } from './un-mo';

export const U_NGUYEN_ZONES: Record<ZoneId, Zone> = {
  un_trai: UN_TRAI,
  un_truc: UN_TRUC,
  un_moc: UN_MOC,
  un_dam: UN_DAM,
  un_chieu: UN_CHIEU,
  un_thanh: UN_THANH,
  un_co: UN_CO,
  un_tu: UN_TU,
  un_hoa: UN_HOA,
  un_do: UN_DO,
  un_mo: UN_MO,
};

/** Hai bí cảnh: khu riêng, không lưu vị trí bên trong (T28) */
export const U_NGUYEN_SECRET_ZONES: Record<ZoneId, Zone> = {
  bc_van_dang: BC_VAN_DANG,
  bc_huyet_nguyet: BC_HUYET_NGUYET,
};
