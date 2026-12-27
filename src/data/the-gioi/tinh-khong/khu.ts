// Năm khu Tinh Không Cổ Chiến Trường (T97, docs/104): trạm neo, ba khu Hóa Thần tới Hợp Thể và một khu hiểm Độ Kiếp. File từng khu do cong-cu/hinh/khu_moi.py ct ghi.
import type { Zone, ZoneId } from '../../../types';
import { CT_COT } from './ct-cot';
import { CT_GIAP } from './ct-giap';
import { CT_HAM } from './ct-ham';
import { CT_MON } from './ct-mon';
import { CT_TRAM } from './ct-tram';

export const TINH_KHONG_ZONES: Record<ZoneId, Zone> = {
  ct_tram: CT_TRAM,
  ct_giap: CT_GIAP,
  ct_ham: CT_HAM,
  ct_cot: CT_COT,
  ct_mon: CT_MON,
};
