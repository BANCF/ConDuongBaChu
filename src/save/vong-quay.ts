// Kiểm sổ Vòng quay cơ duyên (T57, docs/64) trong bản lưu, từ bản 17: số nguyên, trong khoảng, ô không trùng.
import { vqMoi } from '../core/so-phuc-loi';
import { VQ_MIEN_MAX } from '../data/vong-quay';
import type { SoVongQuay } from '../types';
import { isNonNegInt, isRecord, type ValidationResult } from './kiem';

const MAX_HAT = 0x7fffffff;
const MAX_KY = 100_000;

const isKyInt = (v: unknown): v is number => typeof v == 'number' && Number.isInteger(v) && v >= -1 && v <= MAX_KY;

export function validateVq(raw: unknown): ValidationResult<SoVongQuay> {
  const bad = { ok: false as const, error: 'Sổ vòng quay cơ duyên trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: vqMoi() };
  }
  if (!isRecord(raw) || !Array.isArray(raw.o)) {
    return bad;
  }
  const { hat, ky, mien, bao } = raw;
  if (!isNonNegInt(hat) || hat > MAX_HAT || !isKyInt(ky) || !isKyInt(bao) || !isNonNegInt(mien) || mien > VQ_MIEN_MAX) {
    return bad;
  }
  if (raw.o.length > 6) {
    return bad;
  }
  const o: number[] = [];
  const seen = new Set<number>();
  for (const x of raw.o) {
    if (!isNonNegInt(x) || x > 5 || seen.has(x)) {
      return bad;
    }
    seen.add(x);
    o.push(x);
  }
  return { ok: true, value: { hat, ky, o, mien, bao } };
}
