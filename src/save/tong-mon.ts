// Tông môn, gia tộc trong bản lưu, từ bản 13 (T39): nơi đang theo, công, việc đang nhận, có mang tiếng tà không.
import { MON_PHAI, MON_SO_VIEC, MON_VIEC, type ViecLoai } from '../data/tong-mon';
import { isNonNegInt, isPosInt, isRecord, type ValidationResult } from './kiem';

export interface SaveMon {
  id: string | null;
  cong: number;
  tong: number;
  viec: { k: ViecLoai; la: string; n: number; at: number }[];
  ta: boolean;
}

const IDS = new Set(MON_PHAI.map((m) => m.id));

export const createMon = (): SaveMon => ({ id: null, cong: 0, tong: 0, viec: [], ta: false });

export const cloneSaveMon = (m: SaveMon): SaveMon => ({ ...m, viec: m.viec.map((v) => ({ ...v })) });

/** Nơi lạ thì coi như chưa vào đâu; việc lạ thì bỏ, lần mở trang sau game treo việc khác */
export function validateMon(raw: unknown): ValidationResult<SaveMon> {
  const bad = { ok: false as const, error: 'Tông môn trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: createMon() };
  }
  if (!isRecord(raw) || !isNonNegInt(raw.cong) || !isNonNegInt(raw.tong) || !Array.isArray(raw.viec)) {
    return bad;
  }
  const ta = raw.ta === true;
  if (typeof raw.id != 'string' || !IDS.has(raw.id)) {
    return { ok: true, value: { ...createMon(), ta } };
  }
  const viec: SaveMon['viec'] = [];
  for (const v of raw.viec) {
    if (!isRecord(v) || !isPosInt(v.n) || !isNonNegInt(v.at) || typeof v.la != 'string') {
      return bad;
    }
    if (typeof v.k == 'string' && Object.hasOwn(MON_VIEC, v.k) && /^[a-z_.]{0,40}$/.test(v.la) && viec.length < MON_SO_VIEC) {
      viec.push({ k: v.k as ViecLoai, la: v.la, n: v.n, at: Math.min(v.at, v.n) });
    }
  }
  return { ok: true, value: { id: raw.id, cong: Math.min(raw.cong, raw.tong), tong: raw.tong, viec, ta } };
}
