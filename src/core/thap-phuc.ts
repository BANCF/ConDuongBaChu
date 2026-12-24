// Phúc đang mang trong Vấn Tâm Tháp (T43, docs/48). File nhẹ để công thức chỉ số và thần thông đọc được mà không kéo theo cả tháp.
import { NGO_SAU, PHUC, PHUC_HIEM, type PhucDef } from '../data/van-tam-thap';
import type { GearStat } from '../data/trang-bi';

let phuc: Record<string, number> = {};

export const phucDef = (id: string): PhucDef | undefined => PHUC[id] ?? PHUC_HIEM[id];
export const thapPhuc = (): Record<string, number> => phuc;
export const coPhuc = (id: string): boolean => (phuc[id] ?? 0) > 0;
/** Tổng số phúc trong một bộ */
export const demPhuc = (p: Record<string, number> = phuc): number => Object.values(p).reduce((a, n) => a + n, 0);

/** Đặt cả bộ phúc; bên gọi phải tính lại chỉ số nhân vật */
export function datPhuc(p: Record<string, number>): void {
  phuc = { ...p };
}
export function themPhuc(id: string): void {
  phuc = { ...phuc, [id]: (phuc[id] ?? 0) + 1 };
}
/** Dùng hết một phúc chỉ có một lần (Tỉnh Thức) */
export function dungPhuc(id: string): boolean {
  if (!coPhuc(id)) {
    return false;
  }
  const { [id]: n, ...con } = phuc;
  phuc = n > 1 ? { ...con, [id]: n - 1 } : con;
  return true;
}

/** Chỉ số thêm từ phúc thường, cộng chung chỗ với công pháp và trang bị; ngoài tháp thì rỗng */
export function thapBonus(): Partial<Record<GearStat, number>> {
  const out: Partial<Record<GearStat, number>> = {};
  const sau = 1 + NGO_SAU * (phuc.ngo_sau ?? 0);
  for (const [id, n] of Object.entries(phuc)) {
    const so = PHUC[id]?.so;
    if (so) {
      out[so[0]] = (out[so[0]] ?? 0) + so[1] * n * sau;
    }
  }
  return out;
}
