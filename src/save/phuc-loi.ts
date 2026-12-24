// Phúc lợi, sự kiện (T41) và tủ ngoại trang (T42) trong bản lưu, từ bản 14. Món lạ, việc lạ thì bỏ qua, số sai thì báo lỗi.
import { NGOAI_TRANG, NT_SLOTS } from '../data/ngoai-trang';
import { LE_DOI, LE_HOI, LICH_LE } from '../data/le-hoi';
import { phucLoiMoi, tuMoi } from '../core/so-phuc-loi';
import { BAY_NGAY, NHAT_KHOA } from '../data/phuc-loi';
import type { PhucLoi, TuNgoaiTrang } from '../types';
import { hasOwnKey, isNonNegInt, isRecord, type ValidationResult } from './kiem';

const SO = ['thang', 'lan', 'ruong', 'ngay', 'bay', 'khoa', 'hop', 'ky', 'kn', 'knNgay', 'knTong', 'vuong', 'ngoc'] as const;

/** Mã một kỳ lễ: tên lễ và ngày mở */
export const maLe = (l: (typeof LICH_LE)[number]) => `${l.id}_${l.tu}`;

function counts(raw: unknown, ok: (k: string) => boolean): Record<string, number> | null {
  if (!isRecord(raw)) {
    return null;
  }
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(raw)) {
    if (!isNonNegInt(n)) {
      return null;
    }
    if (ok(k)) {
      out[k] = n;
    }
  }
  return out;
}

export function validatePhucLoi(raw: unknown): ValidationResult<PhucLoi> {
  const bad = { ok: false as const, error: 'Sổ phúc lợi trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: phucLoiMoi() };
  }
  if (!isRecord(raw)) {
    return bad;
  }
  const v = phucLoiMoi();
  for (const k of SO) {
    const n = raw[k];
    if (!isNonNegInt(n)) {
      return bad;
    }
    v[k] = n;
  }
  v.bay = Math.min(v.bay, BAY_NGAY.length);
  const viec = counts(raw.viec, (k) => hasOwnKey(NHAT_KHOA, k));
  if (!viec) {
    return bad;
  }
  v.viec = viec;
  const le = raw.le;
  if (le !== null && le !== undefined) {
    if (!isRecord(le) || typeof le.id != 'string' || !isNonNegInt(le.co) || !isNonNegInt(le.tong) || !isNonNegInt(le.moc)) {
      return bad;
    }
    const kind = LICH_LE.find((l) => maLe(l) == le.id)?.id;
    const doi = counts(le.doi, (k) => LE_DOI.some((d) => d.id == k) || !!(kind && LE_HOI[kind].rieng.some(([id]) => id == k)));
    if (!doi) {
      return bad;
    }
    // lễ không còn trong lịch thì bỏ, vật của nó không đổi được nữa
    v.le = kind ? { id: le.id, co: Math.min(le.co, le.tong), tong: le.tong, moc: le.moc, doi } : null;
  }
  return { ok: true, value: v };
}

export function validateTu(raw: unknown): ValidationResult<TuNgoaiTrang> {
  const bad = { ok: false as const, error: 'Tủ ngoại trang trong bản lưu không hợp lệ.' };
  if (raw === undefined) {
    return { ok: true, value: tuMoi() };
  }
  if (!isRecord(raw) || !Array.isArray(raw.co) || !isRecord(raw.mac) || !Array.isArray(raw.an)) {
    return bad;
  }
  const co = [...new Set(raw.co)].filter((k): k is string => hasOwnKey(NGOAI_TRANG, k));
  const mac: Record<string, string> = {};
  for (const [o] of NT_SLOTS) {
    const k = raw.mac[o];
    if (typeof k == 'string' && co.includes(k) && NGOAI_TRANG[k].o == o) {
      mac[o] = k;
    }
  }
  const an = NT_SLOTS.map(([o]) => o).filter((o) => (raw.an as unknown[]).includes(o));
  return { ok: true, value: { co, mac, an } };
}
