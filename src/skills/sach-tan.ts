// Gom 60 vũ kỹ mới theo năm cấp (T91, docs/97), nối vào SACH_DIA_XA để không đụng skills/index.ts.
import type { SkillCast } from '../types';
import { SACH_TAN_DIA_1 } from './sach-tan-dia-1';
import { SACH_TAN_DIA_2 } from './sach-tan-dia-2';
import { SACH_TAN_HOANG } from './sach-tan-hoang';
import { SACH_TAN_HUYEN_1 } from './sach-tan-huyen-1';
import { SACH_TAN_HUYEN_2 } from './sach-tan-huyen-2';
import { SACH_TAN_LINH_1 } from './sach-tan-linh-1';
import { SACH_TAN_LINH_2 } from './sach-tan-linh-2';
import { SACH_TAN_THIEN_1 } from './sach-tan-thien-1';
import { SACH_TAN_THIEN_2 } from './sach-tan-thien-2';

export const SACH_TAN: Record<string, SkillCast> = {
  ...SACH_TAN_HOANG,
  ...SACH_TAN_HUYEN_1,
  ...SACH_TAN_HUYEN_2,
  ...SACH_TAN_DIA_1,
  ...SACH_TAN_DIA_2,
  ...SACH_TAN_THIEN_1,
  ...SACH_TAN_THIEN_2,
  ...SACH_TAN_LINH_1,
  ...SACH_TAN_LINH_2,
};
