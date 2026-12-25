// Sổ quen đòn (T44) trong bản lưu, từ bản 16. Loài lạ thì bỏ qua, số quá trần thì hạ về trần.
import { QUEN, QUEN_KIEP } from '../data/loi-khuyen';
import { QUAI } from '../data/quai';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

export function validateQuen(raw: unknown): ValidationResult<Record<string, number>> {
  if (raw === undefined) {
    return { ok: true, value: {} };
  }
  if (!isRecord(raw) || !Object.values(raw).every(isNonNegInt)) {
    return { ok: false, error: 'Sổ quen đòn trong bản lưu không hợp lệ.' };
  }
  const value: Record<string, number> = {};
  for (const [k, n] of Object.entries(raw as Record<string, number>)) {
    if (n && (k == 'boss' || k == QUEN_KIEP || hasOwnKey(QUAI, k))) {
      value[k] = Math.min(QUEN.toi, n);
    }
  }
  return { ok: true, value };
}
