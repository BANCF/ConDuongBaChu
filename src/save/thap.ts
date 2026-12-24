// Vấn Tâm Tháp (T43) trong bản lưu, từ bản 15. Phúc lạ thì bỏ qua, số sai thì báo lỗi.
import { thapMoi } from '../core/so-thap';
import { PHUC, PHUC_HIEM, THAP_MOC } from '../data/van-tam-thap';
import type { SoThap } from '../types';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

export function validateThap(raw: unknown): ValidationResult<SoThap> {
  const bad = { ok: false as const, error: 'Sổ Vấn Tâm Tháp trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: thapMoi() };
  }
  if (!isRecord(raw) || !isRecord(raw.phuc)) {
    return bad;
  }
  const { tuan, tang, ruong, cao } = raw;
  if (!isNonNegInt(tuan) || !isNonNegInt(tang) || !isNonNegInt(ruong) || !isNonNegInt(cao) || typeof raw.cho != 'boolean') {
    return bad;
  }
  const phuc: Record<string, number> = {};
  for (const [k, n] of Object.entries(raw.phuc)) {
    if (!isNonNegInt(n)) {
      return bad;
    }
    if (n && (hasOwnKey(PHUC, k) || hasOwnKey(PHUC_HIEM, k))) {
      phuc[k] = hasOwnKey(PHUC_HIEM, k) ? Math.min(n, PHUC_HIEM[k].toi ?? 1) : n;
    }
  }
  // chỉ ghi ở mốc nên tầng luôn chia hết cho năm
  const moc = tang - (tang % THAP_MOC);
  return { ok: true, value: { tuan, tang: moc, phuc, ruong, cao: Math.max(cao, moc), cho: raw.cho } };
}
