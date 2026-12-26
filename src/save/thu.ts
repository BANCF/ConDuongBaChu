// Sổ thú (T59, docs/87) trong bản lưu, từ bản 19. Mã lạ thì bỏ qua, số sai thì báo lỗi, đang chọn con chưa có thì gỡ ra.
import { thuMoi } from '../core/so-thu';
import { THU, type SoThu, type ThuId } from '../data/thu-cuoi';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

export function validateThu(raw: unknown): ValidationResult<SoThu> {
  const bad = { ok: false as const, error: 'Sổ thú trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: thuMoi() };
  }
  if (!isRecord(raw) || !Array.isArray(raw.co) || !isRecord(raw.duyen) || typeof raw.cuoi != 'boolean') {
    return bad;
  }
  const o = thuMoi();
  for (const id of raw.co) {
    if (typeof id != 'string') {
      return bad;
    }
    if (hasOwnKey(THU, id) && !o.co.includes(id as ThuId)) {
      o.co.push(id as ThuId);
    }
  }
  for (const [k, n] of Object.entries(raw.duyen)) {
    if (!isNonNegInt(n)) {
      return bad;
    }
    if (n && hasOwnKey(THU, k) && !o.co.includes(k as ThuId)) {
      o.duyen[k as ThuId] = Math.min(n, THU[k as ThuId].can);
    }
  }
  const chon = (v: unknown, loai: string): ThuId | null =>
    typeof v == 'string' && o.co.includes(v as ThuId) && THU[v as ThuId].loai == loai ? (v as ThuId) : null;
  for (const v of [raw.ky, raw.linh]) {
    if (v !== null && typeof v != 'string') {
      return bad;
    }
  }
  o.ky = chon(raw.ky, 'ky');
  o.linh = chon(raw.linh, 'linh');
  o.cuoi = raw.cuoi && !!o.ky;
  return { ok: true, value: o };
}
