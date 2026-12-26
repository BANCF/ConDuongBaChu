// Luật thưởng đủ bộ trang bị (T83, docs/91): tìm bộ của món, đếm món đang mặc, cộng chỉ số 3 món và nội tại 5 món.
import { DO_BO, type DoBoDef } from '../data/do-bo';
import { PASSIVES, type GearStat, type PassiveId } from '../data/trang-bi';
import { capFit } from './pham-cap';
import { prog } from './progress';

const BY_MON = new Map<string, DoBoDef>();
for (const bo of DO_BO) {
  for (const m of bo.mon) {
    BY_MON.set(m, bo);
  }
}

/** Tìm bộ trang bị chứa món gốc b, hoặc undefined nếu món không thuộc bộ nào */
export const boCuaMon = (b: string): DoBoDef | undefined => BY_MON.get(b);

export interface ActiveSet {
  def: DoBoDef;
  count: number;
  worn: Set<string>;
  fit: number;
  on3: boolean;
  on5: boolean;
}

/** Tập mã món đang mặc ở các ô không phải vũ khí */
export function wornSetIds(): Set<string> {
  const out = new Set<string>();
  for (const [slot, item] of Object.entries(prog.gear.eq)) {
    if (item && slot != 'wp' && slot != 'wp2') {
      out.add(item.b);
    }
  }
  return out;
}

/** Các bộ đang có ít nhất một món được mặc; kèm số món, hệ số capFit và trạng thái hai nấc 3/5 */
export function activeSets(realm = prog.realm): ActiveSet[] {
  const wornAll = wornSetIds();
  if (!wornAll.size) {
    return [];
  }
  const out: ActiveSet[] = [];
  for (const def of DO_BO) {
    const worn = new Set<string>();
    for (const m of def.mon) {
      if (wornAll.has(m)) {
        worn.add(m);
      }
    }
    if (!worn.size) {
      continue;
    }
    const count = worn.size;
    out.push({
      def,
      count,
      worn,
      fit: capFit(def.cap * 4, realm),
      on3: count >= 3,
      on5: count >= 5,
    });
  }
  return out;
}

/** Cộng chỉ số từ mọi bộ đang đạt nấc 3 món trở lên (có nhân capFit) */
export function setBonuses(realm = prog.realm): Partial<Record<GearStat, number>> {
  const out: Partial<Record<GearStat, number>> = {};
  for (const s of activeSets(realm)) {
    if (!s.on3) {
      continue;
    }
    const [stat, val] = s.def.ba;
    out[stat] = (out[stat] ?? 0) + val * s.fit;
  }
  return out;
}

/** Nội tại bộ đang chạy từ mọi bộ đạt đủ 5 món (độ lớn đã nhân capFit) */
export function setPassives(realm = prog.realm): Map<PassiveId, number> {
  const out = new Map<PassiveId, number>();
  for (const s of activeSets(realm)) {
    if (!s.on5) {
      continue;
    }
    const id = s.def.nam as PassiveId;
    const v = PASSIVES[id].v * s.fit;
    out.set(id, Math.max(out.get(id) ?? 0, v));
  }
  return out;
}

/** Giá trị thưởng 3 món đã nhân capFit ở cảnh giới realm */
export const setThreeVal = (def: DoBoDef, realm = prog.realm): number => def.ba[1] * capFit(def.cap * 4, realm);

/** Độ lớn nội tại 5 món đã nhân capFit ở cảnh giới realm */
export const setFiveVal = (def: DoBoDef, realm = prog.realm): number => PASSIVES[def.nam].v * capFit(def.cap * 4, realm);
