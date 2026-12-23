// Tập hợp bốn khu của Băng Thiên Đại Lục (tách mỗi khu một file theo docs/30).
import type { Zone, ZoneId } from '../../../types';
import { BT_DONG } from './bt-dong';
import { BT_NGUYEN } from './bt-nguyen';
import { BT_NHAI } from './bt-nhai';
import { BT_THON } from './bt-thon';

export const BANG_THIEN_ZONES: Record<ZoneId, Zone> = {
  bt_thon: BT_THON,
  bt_nguyen: BT_NGUYEN,
  bt_dong: BT_DONG,
  bt_nhai: BT_NHAI,
};

export const BANG_THIEN_ZONE_IDS: ZoneId[] = ['bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai'];
