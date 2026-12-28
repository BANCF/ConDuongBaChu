// Gom chiêu, công pháp, thần thông, ý cảnh của các bộ binh khí riêng (T111, docs/117). Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';
import { CAM_CHIEU, CAM_PHAP, CAM_THAN, CAM_YC } from './cam';
import { CON_CHIEU, CON_PHAP, CON_THAN, CON_YC } from './con-bo';
import { DINHBA_CHIEU, DINHBA_PHAP, DINHBA_THAN, DINHBA_YC } from './dinhba';
import { HOAN_CHIEU, HOAN_PHAP, HOAN_THAN, HOAN_YC } from './hoan';
import { KICH_CHIEU, KICH_PHAP, KICH_THAN, KICH_YC } from './kich';
import { LIEM_CHIEU, LIEM_PHAP, LIEM_THAN, LIEM_YC } from './liem';
import { LOANDAO_CHIEU, LOANDAO_PHAP, LOANDAO_THAN, LOANDAO_YC } from './loandao';
import { NHUYENKIEM_CHIEU, NHUYENKIEM_PHAP, NHUYENKIEM_THAN, NHUYENKIEM_YC } from './nhuyenkiem';
import { NO_CHIEU, NO_PHAP, NO_THAN, NO_YC } from './no';
import { PHATTRAN_CHIEU, PHATTRAN_PHAP, PHATTRAN_THAN, PHATTRAN_YC } from './phattran';
import { PHIDAO_CHIEU, PHIDAO_PHAP, PHIDAO_THAN, PHIDAO_YC } from './phidao';
import { PHIEN_CHIEU, PHIEN_PHAP, PHIEN_THAN, PHIEN_YC } from './phien';
import { PHU_CHIEU, PHU_PHAP, PHU_THAN, PHU_YC } from './phu';
import { SONGKIEM_CHIEU, SONGKIEM_PHAP, SONGKIEM_THAN, SONGKIEM_YC } from './songkiem';
import { TRAO_CHIEU, TRAO_PHAP, TRAO_THAN, TRAO_YC } from './trao';
import { TRONGKIEM_CHIEU, TRONGKIEM_PHAP, TRONGKIEM_THAN, TRONGKIEM_YC } from './trongkiem';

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
  ...SONGKIEM_CHIEU,
  ...TRONGKIEM_CHIEU,
  ...NHUYENKIEM_CHIEU,
  ...LOANDAO_CHIEU,
  ...PHU_CHIEU,
  ...CON_CHIEU,
  ...KICH_CHIEU,
  ...DINHBA_CHIEU,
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
  ...SONGKIEM_PHAP,
  ...TRONGKIEM_PHAP,
  ...NHUYENKIEM_PHAP,
  ...LOANDAO_PHAP,
  ...PHU_PHAP,
  ...CON_PHAP,
  ...KICH_PHAP,
  ...DINHBA_PHAP,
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
  ...SONGKIEM_THAN,
  ...TRONGKIEM_THAN,
  ...NHUYENKIEM_THAN,
  ...LOANDAO_THAN,
  ...PHU_THAN,
  ...CON_THAN,
  ...KICH_THAN,
  ...DINHBA_THAN,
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
  ...SONGKIEM_YC,
  ...TRONGKIEM_YC,
  ...NHUYENKIEM_YC,
  ...LOANDAO_YC,
  ...PHU_YC,
  ...CON_YC,
  ...KICH_YC,
  ...DINHBA_YC,
};
