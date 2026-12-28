// Gom chiêu, công pháp, thần thông, ý cảnh của các bộ binh khí riêng (T111, docs/117). Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

/** Chín chiêu mỗi bộ: _k, _linh, _the, _hon, _h và bốn quyển có trường g */
export const SKILLS_BO: Record<string, SkillInfo> = {};

/** Hai công pháp mỗi bộ, có trường bo */
export const ARTS_BO: Record<string, ArtDef> = {};

/** Thần thông của công pháp theo bộ */
export const POWERS_BO: Record<string, PowerDef> = {};

/** Hai ý cảnh của mỗi quyển vũ kỹ */
export const YC_BO: Record<string, readonly [string, string]> = {};
