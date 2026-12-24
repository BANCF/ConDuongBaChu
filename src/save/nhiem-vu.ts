// Sổ nhiệm vụ trong bản lưu, từ bản 10 (T08): việc đang làm và số đã đếm, việc đã xong, việc theo dõi, điểm Hệ Thống.
import { QUEST_LIST, QUEST_TRACK } from '../data/nhiem-vu';
import { isNonNegInt, isRecord, type ValidationResult } from './kiem';

export interface SaveQuests {
  active: Record<string, number[]>;
  done: string[];
  theo: string[];
  diem: number;
}

const GOALS = new Map(QUEST_LIST.map((q) => [q.id, q.goals.map((g) => ('n' in g ? g.n : 1))]));

export const createQuests = (): SaveQuests => ({ active: {}, done: [], theo: [], diem: 0 });

export const cloneQuests = (q: SaveQuests): SaveQuests => ({
  active: Object.fromEntries(Object.entries(q.active).map(([k, v]) => [k, [...v]])),
  done: [...q.done],
  theo: [...q.theo],
  diem: q.diem,
});

/** Việc lạ thì bỏ; việc đã xong thì không nằm trong danh sách đang làm; số đếm dư thì cắt về mức cần */
export function validateQuests(raw: unknown): ValidationResult<SaveQuests> {
  const bad = { ok: false as const, error: 'Nhiệm vụ trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: createQuests() };
  }
  if (!isRecord(raw) || !isRecord(raw.active) || !Array.isArray(raw.done) || !Array.isArray(raw.theo) || !isNonNegInt(raw.diem)) {
    return bad;
  }
  const done = [...new Set(raw.done.filter((k): k is string => typeof k == 'string' && GOALS.has(k)))];
  const active: Record<string, number[]> = {};
  for (const [id, at] of Object.entries(raw.active)) {
    if (!Array.isArray(at) || !at.every(isNonNegInt)) {
      return bad;
    }
    const need = GOALS.get(id);
    if (need && !done.includes(id)) {
      active[id] = need.map((n, i) => Math.min(n, at[i] ?? 0));
    }
  }
  const theo = [...new Set(raw.theo.filter((k): k is string => typeof k == 'string' && Object.hasOwn(active, k)))];
  return { ok: true, value: { active, done, theo: theo.slice(0, QUEST_TRACK), diem: raw.diem } };
}
