// Sổ công tích (T79, docs/88) trong bản lưu, từ bản 20. Mã lạ thì bỏ qua, bậc vượt trần thì ghìm lại, số sai thì báo lỗi.
import { ctMoi } from '../core/so-cong-tich';
import { CONG_TICH, CT_BAC, type CtDemKey, type SoCongTich } from '../data/cong-tich';
import { ZONES } from '../data/the-gioi/dai-luc';
import type { ZoneId } from '../types';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

const CT_MAX: Record<string, number> = Object.fromEntries(CONG_TICH.map((d) => [d.id, d.moc.length]));
const DEM_KEYS: readonly CtDemKey[] = [
  'ne',
  'buoc',
  'khongTrung',
  'ren',
  'thien',
  'bi',
  'viecMon',
  'dan',
  'vq',
  'phanUng',
  'kiep',
  'monCong',
  'monBac',
  'ta',
];

export function validateCt(raw: unknown): ValidationResult<SoCongTich> {
  const bad = { ok: false as const, error: 'Sổ công tích trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: ctMoi() };
  }
  if (!isRecord(raw) || !isRecord(raw.nhan) || !isRecord(raw.dem)) {
    return bad;
  }
  if (raw.mo !== undefined && !isRecord(raw.mo)) {
    return bad;
  }
  const bacRaw = raw.bac ?? 0;
  if (!isNonNegInt(bacRaw) || bacRaw > CT_BAC.length) {
    return bad;
  }
  const o = ctMoi();
  o.bac = bacRaw;

  for (const [id, n] of Object.entries(raw.nhan)) {
    if (!isNonNegInt(n)) {
      return bad;
    }
    if (n && hasOwnKey(CT_MAX, id)) {
      o.nhan[id] = Math.min(n, CT_MAX[id]);
    }
  }
  if (isRecord(raw.mo)) {
    for (const [id, n] of Object.entries(raw.mo)) {
      if (!isNonNegInt(n)) {
        return bad;
      }
      if (n && hasOwnKey(CT_MAX, id)) {
        o.mo[id] = Math.min(n, CT_MAX[id]);
      }
    }
  }
  // đã nhận bậc nào thì bậc đã đạt không được nhỏ hơn
  for (const [id, n] of Object.entries(o.nhan)) {
    if (n > (o.mo[id] ?? 0)) {
      o.mo[id] = n;
    }
  }

  for (const k of DEM_KEYS) {
    const v = raw.dem[k] ?? 0;
    if (!isNonNegInt(v)) {
      return bad;
    }
    o.dem[k] = v;
  }
  const khuRaw = raw.dem.khu ?? [];
  if (!Array.isArray(khuRaw)) {
    return bad;
  }
  for (const z of khuRaw) {
    if (typeof z !== 'string') {
      return bad;
    }
    if (hasOwnKey(ZONES, z) && !o.dem.khu.includes(z as ZoneId)) {
      o.dem.khu.push(z as ZoneId);
    }
  }
  return { ok: true, value: o };
}
