// Hàm kiểm kiểu nhỏ dùng chung cho mọi phần của bản lưu.

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Chỉ nhận khóa sở hữu trực tiếp để chặn constructor, __proto__, toString. */
export function hasOwnKey<T extends object>(obj: T, key: unknown): key is keyof T & string {
  return typeof key === 'string' && Object.hasOwn(obj, key);
}

export function isNonNegFinite(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

export function isNonNegInt(v: unknown): v is number {
  return isNonNegFinite(v) && Number.isInteger(v);
}

export function isPosInt(v: unknown): v is number {
  return isNonNegInt(v) && v >= 1;
}
