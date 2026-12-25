// Quen đòn (T44, docs/49): gục trước một chúa trùm thì lần sau nó yếu đi một chút, tới khi hạ được. Để người đọc truyện không giỏi đánh cũng đi tiếp được.
import { QUEN } from '../data/loi-khuyen';
import type { Foe } from '../types';
import { prog } from './progress';

/** Mã ghi sổ của một chúa trùm; quái thường thì null */
export const quenKey = (e: Pick<Foe, 'k' | 'loai' | 'bong'>): string | null =>
  e.k == 'boss' && !e.bong ? (e.loai ?? 'boss') : null;

export const quenCua = (loai: string | null): number => (loai ? (prog.quen[loai] ?? 0) : 0);
/** Phần yếu đi, 0 tới 0,7 */
export const quenPhan = (loai: string | null): number => quenCua(loai) * QUEN.moi;

/** Lúc chúa trùm hiện ra: bớt sinh lực và công theo số lần đã gục trước nó */
export function theoQuen(e: Foe): void {
  const bot = quenPhan(quenKey(e));
  if (bot) {
    e.max = e.hp = Math.max(1, Math.round(e.max * (1 - bot)));
    e.at = Math.max(1, Math.round(e.at * (1 - bot)));
  }
}

export function themQuen(loai: string): void {
  prog.quen = { ...prog.quen, [loai]: Math.min(QUEN.toi, quenCua(loai) + 1) };
}

/** Hạ được rồi thì lần gặp sau lại đủ sức */
export function xoaQuen(k: string | null): void {
  if (k && k in prog.quen) {
    prog.quen = Object.fromEntries(Object.entries(prog.quen).filter(([id]) => id != k));
  }
}
