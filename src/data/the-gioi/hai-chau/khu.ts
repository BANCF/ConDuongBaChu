// Tập hợp bốn khu chính và khu phụ của Hải Châu Đại Lục (T24, docs/40). File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { BC_THAN_LAU } from './bc-than-lau';
import { BC_CU_KINH } from './bc-cu-kinh';
import { HC_DAO } from './hc-dao';
import { HC_LOAN } from './hc-loan';
import { HC_THON } from './hc-thon';
import { HC_TIEU } from './hc-tieu';
import { HC_VAN } from './hc-van';
import { HC_THANH } from './hc-thanh';
import { HC_SAN } from './hc-san';
import { HC_LOI } from './hc-loi';
import { HC_LONG } from './hc-long';
import { HC_MU } from './hc-mu';
import { HC_UYEN } from './hc-uyen';

export const HAI_CHAU_ZONES: Record<ZoneId, Zone> = {
  hc_thon: HC_THON,
  hc_van: HC_VAN,
  hc_loan: HC_LOAN,
  hc_tieu: HC_TIEU,
  hc_dao: HC_DAO,
  hc_thanh: HC_THANH,
  hc_san: HC_SAN,
  hc_loi: HC_LOI,
  hc_long: HC_LONG,
  hc_mu: HC_MU,
  hc_uyen: HC_UYEN,
};

/** Hai bí cảnh: khu riêng, không lưu vị trí bên trong (T28) */
export const HAI_CHAU_SECRET_ZONES: Record<ZoneId, Zone> = {
  bc_than_lau: BC_THAN_LAU,
  bc_cu_kinh: BC_CU_KINH,
};
