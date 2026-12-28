// Điều phối chạy cú chốt liên chiêu ngay sau chiêu kích hoạt trong thế giới (T107, docs/114).
import type { ElementId, Target } from '../types';
import { floatText } from '../core/effects';
import { lcGhi } from '../core/lien-chieu';
import { angleTo } from '../core/math';
import { game } from '../core/state';
import { LIEN_CHIEU } from '../data/lien-chieu';
import type { LcRun } from './lien-chieu-chung';
import { LC_DIA, LC_THIEN } from './lien-chieu-dt';
import { LC_DOI_BINH } from './lien-chieu-doi';
import { LC_HOANG_HUYEN } from './lien-chieu-hh';
import { LC_BO_BA, LC_LINH } from './lien-chieu-lb';

export const LC_CHAY: Record<string, LcRun> = {
  ...LC_HOANG_HUYEN,
  ...LC_DIA,
  ...LC_THIEN,
  ...LC_LINH,
  ...LC_BO_BA,
  ...LC_DOI_BINH,
};

/** Ghi nhận chiêu k vào chuỗi liên chiêu; nếu chốt đúng nhịp thì hiện tên bằng floatText một lần và chạy cú chốt */
export function chayLienChieu(k: string, el: ElementId, c: string, a: number, T: Target) {
  if (!game || game.mode !== 'world') {
    return;
  }
  const ma = lcGhi(k, T);
  if (!ma) {
    return;
  }
  const def = LIEN_CHIEU.find((q) => q.ma === ma);
  const fn = LC_CHAY[ma];
  if (!def || !fn) {
    return;
  }
  const p = game.p;
  const dir = T && !('none' in T && T.none) ? angleTo(p, T) : a;
  floatText(p.x, p.y - 54, def.n, '#ffe49e', 1.25);
  fn({
    ma,
    k,
    el,
    c,
    a: dir,
    T,
    x0: p.x,
    y0: p.y,
    tx: T.x,
    ty: T.y,
    vk: def.vk,
  });
}
