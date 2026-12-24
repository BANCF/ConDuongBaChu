// Tập hợp bốn khu chính và khu phụ của Hải Châu Đại Lục (T24, docs/40). File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { HC_DAO } from './hc-dao';
import { HC_LOAN } from './hc-loan';
import { HC_THON } from './hc-thon';
import { HC_TIEU } from './hc-tieu';
import { HC_VAN } from './hc-van';

export const HAI_CHAU_ZONES: Record<ZoneId, Zone> = {
  hc_thon: HC_THON,
  hc_van: HC_VAN,
  hc_loan: HC_LOAN,
  hc_tieu: HC_TIEU,
  hc_dao: HC_DAO,
};
