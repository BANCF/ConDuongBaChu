// Sức của dị vật đã luyện hóa (T58, docs/86): đang mang thứ gì, công năng mạnh mấy phần, cộng bao nhiêu sát thương cùng hệ. Chỉ tính, không đổi gì.
import { DI_HE, DI_HOP, DI_SUC, DI_VAT, PASSIVES_DI, type DiId } from '../data/di-vat';
import type { ElementId } from '../types';
import { prog } from './progress';
import { build } from './state';

export const diTang = (id: DiId): number => prog.di.tang[id] ?? 0;
/** Dị vật đang mang trong người, chưa luyện cái nào thì null */
export const diDung = (): DiId | null => (prog.di.dung && diTang(prog.di.dung) ? prog.di.dung : null);
export const diHopCan = (id: DiId): boolean => build.root.includes(DI_VAT[id].el);

/** Độ lớn công năng ở một tầng; chưa luyện thì tính như tầng 1 để xem trước */
export const diSuc = (id: DiId, t = diTang(id)): number =>
  PASSIVES_DI[id].v * DI_SUC[Math.max(1, t) - 1] * (diHopCan(id) ? 1 + DI_HOP : 1);

/** Sát thương cùng hệ cộng thêm nhờ dị vật đang mang */
export function diHe(): [ElementId, number] | null {
  const id = diDung();
  return id ? [DI_VAT[id].el, DI_HE[diTang(id) - 1]] : null;
}
