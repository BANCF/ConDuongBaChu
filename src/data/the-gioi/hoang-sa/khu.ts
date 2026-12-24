// Tập hợp bốn khu chính và khu phụ của Hoàng Sa Đại Lục (T24, docs/40). File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { BC_SA_TANG } from './bc-sa-tang';
import { BC_HOA_LINH } from './bc-hoa-linh';
import { HS_COC } from './hs-coc';
import { HS_DAI } from './hs-dai';
import { HS_THACH } from './hs-thach';
import { HS_THANH } from './hs-thanh';
import { HS_TRAN } from './hs-tran';
import { HS_KIM } from './hs-kim';
import { HS_COT } from './hs-cot';
import { HS_HIEP } from './hs-hiep';

export const HOANG_SA_ZONES: Record<ZoneId, Zone> = {
  hs_tran: HS_TRAN,
  hs_coc: HS_COC,
  hs_thanh: HS_THANH,
  hs_dai: HS_DAI,
  hs_thach: HS_THACH,
  hs_kim: HS_KIM,
  hs_cot: HS_COT,
  hs_hiep: HS_HIEP,
};

/** Hai bí cảnh: khu riêng, không lưu vị trí bên trong (T28) */
export const HOANG_SA_SECRET_ZONES: Record<ZoneId, Zone> = {
  bc_sa_tang: BC_SA_TANG,
  bc_hoa_linh: BC_HOA_LINH,
};
