// Năm khu Hiểm Địa Tứ Lục (T35 bước 3, docs/42): trạm nghỉ, ba khu Kim Đan và một khu hiểm. File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { TL_COT } from './tl-cot';
import { TL_DAI } from './tl-dai';
import { TL_DAM } from './tl-dam';
import { TL_LAM } from './tl-lam';
import { TL_TRAM } from './tl-tram';

export const HIEM_DIA_ZONES: Record<ZoneId, Zone> = {
  tl_tram: TL_TRAM,
  tl_lam: TL_LAM,
  tl_cot: TL_COT,
  tl_dam: TL_DAM,
  tl_dai: TL_DAI,
};
