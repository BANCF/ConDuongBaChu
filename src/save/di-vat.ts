// Sổ dị vật (T58, docs/86) trong bản lưu, từ bản 18. Mã lạ thì bỏ qua, số sai thì báo lỗi, đang mang thứ chưa luyện thì gỡ ra.
import { diMoi } from '../core/so-di-vat';
import { DI_LUYEN, DI_SAN, DI_VAT, type DiId, type SoDiVat } from '../data/di-vat';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

const MAX_PHAN = 9999;

/** Một bảng mã, số; `max` là trần. Trả về null khi có số sai */
function bang(raw: unknown, max: number): Partial<Record<DiId, number>> | null {
  if (!isRecord(raw)) {
    return null;
  }
  const out: Partial<Record<DiId, number>> = {};
  for (const [k, n] of Object.entries(raw)) {
    if (!isNonNegInt(n)) {
      return null;
    }
    if (n && hasOwnKey(DI_VAT, k)) {
      out[k as DiId] = Math.min(n, max);
    }
  }
  return out;
}

export function validateDi(raw: unknown): ValidationResult<SoDiVat> {
  const bad = { ok: false as const, error: 'Sổ dị vật trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: diMoi() };
  }
  if (!isRecord(raw) || (raw.dung !== null && typeof raw.dung != 'string')) {
    return bad;
  }
  const dau = bang(raw.dau, DI_SAN.can);
  const phan = bang(raw.phan, MAX_PHAN);
  const tang = bang(raw.tang, DI_LUYEN.length);
  if (!dau || !phan || !tang) {
    return bad;
  }
  const d = raw.dung as DiId | null;
  return { ok: true, value: { dau, phan, tang, dung: d && hasOwnKey(tang, d) ? d : null } };
}
