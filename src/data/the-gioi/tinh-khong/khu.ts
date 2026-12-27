// Năm khu và bốn bí cảnh Tinh Không Cổ Chiến Trường (T97, T100, docs/104): trạm neo, ba khu Hóa Thần tới Hợp Thể, khu hiểm Độ Kiếp và bốn bí cảnh. File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { BC_KIEM_LO } from './bc-kiem-lo';
import { BC_KIEP_DAI } from './bc-kiep-dai';
import { BC_TINH_NGAN } from './bc-tinh-ngan';
import { BC_TUY_CUNG } from './bc-tuy-cung';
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

/** Bốn bí cảnh Tinh Không Cổ Chiến Trường: khu riêng, không lưu vị trí bên trong (T100) */
export const TINH_KHONG_SECRET_ZONES: Record<ZoneId, Zone> = {
  bc_kiem_lo: BC_KIEM_LO,
  bc_tinh_ngan: BC_TINH_NGAN,
  bc_tuy_cung: BC_TUY_CUNG,
  bc_kiep_dai: BC_KIEP_DAI,
};
