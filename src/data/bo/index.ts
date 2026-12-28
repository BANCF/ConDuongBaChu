// Gom chiêu, công pháp, thần thông, ý cảnh của các bộ binh khí riêng (T111, docs/117). Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';
import { CAM_CHIEU, CAM_PHAP, CAM_THAN, CAM_YC } from './cam';
import { HOAN_CHIEU, HOAN_PHAP, HOAN_THAN, HOAN_YC } from './hoan';
import { LIEM_CHIEU, LIEM_PHAP, LIEM_THAN, LIEM_YC } from './liem';
import { NO_CHIEU, NO_PHAP, NO_THAN, NO_YC } from './no';
import { PHATTRAN_CHIEU, PHATTRAN_PHAP, PHATTRAN_THAN, PHATTRAN_YC } from './phattran';
import { PHIDAO_CHIEU, PHIDAO_PHAP, PHIDAO_THAN, PHIDAO_YC } from './phidao';
import { PHIEN_CHIEU, PHIEN_PHAP, PHIEN_THAN, PHIEN_YC } from './phien';
import { TRAO_CHIEU, TRAO_PHAP, TRAO_THAN, TRAO_YC } from './trao';

/** Chín chiêu mỗi bộ: _k, _linh, _the, _hon, _h và bốn quyển có trường g */
export const SKILLS_BO: Record<string, SkillInfo> = {
  ...PHIEN_CHIEU,
  ...LIEM_CHIEU,
  ...CAM_CHIEU,
  ...PHATTRAN_CHIEU,
  ...TRAO_CHIEU,
  ...HOAN_CHIEU,
  ...NO_CHIEU,
  ...PHIDAO_CHIEU,
};

/** Hai công pháp mỗi bộ, có trường bo */
export const ARTS_BO: Record<string, ArtDef> = {
  ...PHIEN_PHAP,
  ...LIEM_PHAP,
  ...CAM_PHAP,
  ...PHATTRAN_PHAP,
  ...TRAO_PHAP,
  ...HOAN_PHAP,
  ...NO_PHAP,
  ...PHIDAO_PHAP,
};

/** Thần thông của công pháp theo bộ */
export const POWERS_BO: Record<string, PowerDef> = {
  ...PHIEN_THAN,
  ...LIEM_THAN,
  ...CAM_THAN,
  ...PHATTRAN_THAN,
  ...TRAO_THAN,
  ...HOAN_THAN,
  ...NO_THAN,
  ...PHIDAO_THAN,
};

/** Hai ý cảnh của mỗi quyển vũ kỹ */
export const YC_BO: Record<string, readonly [string, string]> = {
  ...PHIEN_YC,
  ...LIEM_YC,
  ...CAM_YC,
  ...PHATTRAN_YC,
  ...TRAO_YC,
  ...HOAN_YC,
  ...NO_YC,
  ...PHIDAO_YC,
};
