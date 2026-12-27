// Sổ treo máy (T102, docs/109) trong bản lưu, từ bản 24. Thiếu thì sổ trống, số sai thì báo lỗi.
import { treoMoi } from '../core/so-treo';
import { TREO_NGAY, type SoTreo } from '../data/treo-may';
import { isNonNegFinite, isNonNegInt, isRecord, type ValidationResult } from './kiem';

export function validateTreo(raw: unknown): ValidationResult<SoTreo> {
  if (raw === undefined) {
    return { ok: true, value: treoMoi() };
  }
  if (!isRecord(raw) || !isNonNegInt(raw.ngay) || !isNonNegFinite(raw.dung) || !isNonNegInt(raw.moc)) {
    return { ok: false, error: 'Sổ treo máy trong bản lưu không hợp lệ.' };
  }
  return { ok: true, value: { ngay: raw.ngay, dung: Math.min(raw.dung, TREO_NGAY), moc: raw.moc } };
}
