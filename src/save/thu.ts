// Sổ thú (T59, docs/87) trong bản lưu, từ bản 19; sổ nuôi và phiến (T84) từ bản 26. Mã lạ thì bỏ qua, số sai thì báo lỗi, đang chọn con chưa có thì gỡ ra.
import { nuoiMoi, thuMoi } from '../core/so-thu';
import { KY_BAC, KY_O_SAO, THU_CAP, THU_SAO, YEU_KY, type YeuKyId } from '../data/than-thu';
import { THU, type LinhId, type NuoiThu, type SoThu, type ThuId } from '../data/thu-cuoi';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

/** Một con đang nuôi: số ngoài khung thì báo lỗi, yêu kỹ lạ hay trùng hay thừa ô thì bỏ */
function validateNuoi(raw: unknown): NuoiThu | null {
  if (!isRecord(raw) || !Array.isArray(raw.ky)) {
    return null;
  }
  const { cap, exp, sao, xit } = raw;
  if (!isNonNegInt(cap) || cap < 1 || cap > THU_CAP.max || !isNonNegInt(exp) || !isNonNegInt(xit)) {
    return null;
  }
  if (!isNonNegInt(sao) || sao > THU_SAO.length) {
    return null;
  }
  const o: NuoiThu = { ...nuoiMoi(), cap, exp, sao, xit };
  for (const k of raw.ky) {
    if (!Array.isArray(k) || typeof k[0] != 'string' || !isNonNegInt(k[1]) || k[1] >= KY_BAC.length) {
      return null;
    }
    const mo = KY_O_SAO.filter((s) => sao >= s).length;
    if (hasOwnKey(YEU_KY, k[0]) && !o.ky.some((q) => q[0] === k[0]) && o.ky.length < mo) {
      o.ky.push([k[0] as YeuKyId, k[1], k[2] ? 1 : 0]);
    }
  }
  return o;
}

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
  o.linh = chon(raw.linh, 'linh') as LinhId | null;
  o.cuoi = raw.cuoi && !!o.ky;
  if (raw.nuoi !== undefined) {
    if (!isRecord(raw.nuoi)) {
      return bad;
    }
    for (const [k, n] of Object.entries(raw.nuoi)) {
      const v = validateNuoi(n);
      if (!v) {
        return bad;
      }
      if (hasOwnKey(THU, k) && THU[k as ThuId].loai == 'linh') {
        o.nuoi[k as LinhId] = v;
      }
    }
  }
  if (raw.phien !== undefined) {
    if (!isNonNegInt(raw.phien)) {
      return bad;
    }
    o.phien = raw.phien;
  }
  return { ok: true, value: o };
}
