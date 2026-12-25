// Truyền thừa (T47, docs/52): vũ kỹ trấn phái mạnh thêm khi cầm binh khí cùng nơi và khi đang vận công pháp cùng nơi.
import { SKILLS } from '../data/skills';
import { TRAN_PHAI, TRUYEN_THUA } from '../data/tran-phai';
import { artSlotOf } from './cong-phap';
import { monPhai } from './tong-mon-bac';
import { activeGear, gearDef } from './trang-bi';

/** Vũ kỹ trấn phái của nơi nào; vũ kỹ thường thì undefined */
export const monCua = (k: string): string | undefined => SKILLS[k]?.mon;

/** Hai điều của truyền thừa đã đạt chưa; vũ kỹ thường thì null */
export function truyenThua(k: string): { mon: string; binh: boolean; art: boolean } | null {
  const mon = monCua(k);
  if (!mon) {
    return null;
  }
  const art = monPhai(mon)?.art;
  return { mon, binh: activeGear().some((i) => gearDef(i).mon == mon), art: !!art && artSlotOf(art) !== null };
}

/** Hệ số sát thương của truyền thừa, 1 tới 1,2 */
export function truyenThuaMul(k: string): number {
  const t = truyenThua(k);
  return t ? 1 + (t.binh ? TRUYEN_THUA.binh : 0) + (t.art ? TRUYEN_THUA.art : 0) : 1;
}

export const binhTran = (mon: string): string => TRAN_PHAI[mon][0];
export const vuTran = (mon: string): string => TRAN_PHAI[mon][1];
