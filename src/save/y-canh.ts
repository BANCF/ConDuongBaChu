// Sổ ý cảnh vũ kỹ (T105, docs/111) trong bản lưu, từ bản 25. Thiếu thì sổ trống; mã chiêu lạ thì bỏ, giá trị không phải chữ thì báo lỗi.
import { ycMoi, type SoYCanh } from '../core/so-y-canh';
import { SKILLS } from '../data/skills';
import { hasOwnKey, isRecord, type ValidationResult } from './kiem';

export function validateYc(raw: unknown): ValidationResult<SoYCanh> {
  if (raw === undefined) {
    return { ok: true, value: ycMoi() };
  }
  if (!isRecord(raw)) {
    return { ok: false, error: 'Sổ ý cảnh trong bản lưu không hợp lệ.' };
  }
  const value = ycMoi();
  for (const [k, y] of Object.entries(raw)) {
    if (typeof y !== 'string' || y.length > 24) {
      return { ok: false, error: 'Sổ ý cảnh trong bản lưu không hợp lệ.' };
    }
    if (hasOwnKey(SKILLS, k)) {
      value[k] = y;
    }
  }
  return { ok: true, value };
}
