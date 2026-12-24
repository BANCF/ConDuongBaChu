// Tập hợp bốn khu chính, khu phụ và bí cảnh của Băng Thiên Đại Lục (tách mỗi khu một file theo docs/30).
import type { Zone, ZoneId } from '../../../types';
import { BT_DONG } from './bt-dong';
import { BT_NGUYEN } from './bt-nguyen';
import { BT_NHAI } from './bt-nhai';
import { BT_THON } from './bt-thon';
import { BC_BANG_TINH } from './bc-bang-tinh';
import { BC_KIEM_TRUNG } from './bc-kiem-trung';
import { BT_LAM } from './bt-lam';
import { BT_THANH } from './bt-thanh';
import { BT_LINH } from './bt-linh';
import { BT_HO } from './bt-ho';
import { BT_DINH } from './bt-dinh';
import { BT_PHE } from './bt-phe';
import { BT_VUC } from './bt-vuc';

export const BANG_THIEN_ZONES: Record<ZoneId, Zone> = {
  bt_thon: BT_THON,
  bt_nguyen: BT_NGUYEN,
  bt_dong: BT_DONG,
  bt_nhai: BT_NHAI,
  bt_lam: BT_LAM,
  bt_thanh: BT_THANH,
  bt_linh: BT_LINH,
  bt_ho: BT_HO,
  bt_dinh: BT_DINH,
  bt_phe: BT_PHE,
  bt_vuc: BT_VUC,
};

/** Bí cảnh của Băng Thiên: khu riêng, không lưu vị trí bên trong (T28) */
export const BANG_THIEN_SECRET_ZONES: Record<ZoneId, Zone> = {
  bc_bang_tinh: BC_BANG_TINH,
  bc_kiem_trung: BC_KIEM_TRUNG,
};

export const BANG_THIEN_ZONE_IDS: ZoneId[] = ['bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai'];

/** Khu phụ (T24, docs/32): nối với khu chính, cùng dải cảnh giới, quái riêng, có Bí Cảnh Môn */
export const BANG_THIEN_SIDE_ZONE_IDS: ZoneId[] = ['bt_lam'];
