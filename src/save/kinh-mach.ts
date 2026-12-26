// Kinh mạch (T81, docs/89) trong bản lưu, từ bản 21. Mã lạ, bậc nhảy cóc hay quá số khiếu thì gỡ ra; số sai thì báo lỗi.
import { kmMoi } from '../core/so-kinh-mach';
import { HUYET_MOI_KINH, NHANH, THIEN_PHU, THIEN_PHU_IDS, type SoKinhMach, type ThienPhuId } from '../data/kinh-mach';
import type { PathId } from '../types';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

const MACH: PathId[] = ['linh', 'the', 'hon'];

export function validateKm(raw: unknown, mach: Record<PathId, number>): ValidationResult<SoKinhMach> {
  const bad = { ok: false as const, error: 'Kinh mạch trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: kmMoi() };
  }
  if (!isRecord(raw) || !Array.isArray(raw.tp) || !isRecord(raw.xit)) {
    return bad;
  }
  const o = kmMoi();
  for (const m of MACH) {
    const n = raw.xit[m] ?? 0;
    if (!isNonNegInt(n)) {
      return bad;
    }
    o.xit[m] = Math.min(n, 20);
  }
  if (raw.tp.some((id) => typeof id != 'string')) {
    return bad;
  }
  const muon = new Set(raw.tp.filter((id) => hasOwnKey(THIEN_PHU, id)) as ThienPhuId[]);
  const con = Object.fromEntries(MACH.map((m) => [m, Math.floor(mach[m] / HUYET_MOI_KINH)])) as Record<PathId, number>;
  // danh sách xếp sẵn theo nhánh rồi theo bậc: thiếu bậc dưới thì bậc trên bị gỡ
  for (const id of THIEN_PHU_IDS) {
    const d = THIEN_PHU[id];
    const m = NHANH[d.nh].m;
    const duoi = THIEN_PHU_IDS.find((q) => THIEN_PHU[q].nh == d.nh && THIEN_PHU[q].b == d.b - 1);
    if (muon.has(id) && con[m] > 0 && (!duoi || o.tp.includes(duoi))) {
      o.tp.push(id);
      con[m]--;
    }
  }
  return { ok: true, value: o };
}
