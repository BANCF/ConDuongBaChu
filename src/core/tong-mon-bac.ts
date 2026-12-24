// Bậc trong thế lực đã gia nhập và phần cộng vào chỉ số (T39, docs/46). Tách riêng để công thức chỉ số gọi được mà không kéo theo cả hệ.
import type { ArtStat } from '../data/cong-phap';
import { MON_BAC, MON_LOAI, MON_PHAI, type MonPhai } from '../data/tong-mon';
import type { ElementId } from '../types';
import { kyIndex, prog } from './progress';

const BY_ID = new Map(MON_PHAI.map((m) => [m.id, m]));

export const monPhai = (id: string | null): MonPhai | undefined => (id ? BY_ID.get(id) : undefined);

/** Nơi đang theo, chưa vào đâu thì undefined */
export const curMon = (): MonPhai | undefined => monPhai(prog.mon.id);

/** Bậc 0 tới 3: đủ tổng công và đủ cảnh giới */
export function monBac(tong = prog.mon.tong, ky = kyIndex(prog.realm, prog.stage)): number {
  let b = 0;
  MON_BAC.forEach((m, i) => {
    if (tong >= m.cong && ky >= m.ky) {
      b = i;
    }
  });
  return b;
}

export const monBacName = (m: MonPhai, bac = monBac()): string => MON_LOAI[m.loai].bac[bac];

export interface MonBonus {
  stat: Partial<Record<Exclude<ArtStat, 'el'>, number>>;
  el: Partial<Record<ElementId, number>>;
}

/** Chỗ tốt của một nơi ở bậc nào đó, đã trừ cái giá */
export function bonusOf(m: MonPhai, bac: number): MonBonus {
  const out: MonBonus = { stat: {}, el: {} };
  const add = (fx: Partial<Record<ArtStat, number>>, x: number) => {
    for (const [k, v] of Object.entries(fx) as [ArtStat, number][]) {
      if (k == 'el') {
        if (m.el) {
          out.el[m.el] = (out.el[m.el] ?? 0) + v * x;
        }
      } else {
        out.stat[k] = (out.stat[k] ?? 0) + v * x;
      }
    }
  };
  add(m.fx, MON_BAC[bac].x);
  add(m.gia ?? {}, 1);
  return out;
}

/** Chưa vào đâu thì trống, chỉ số giữ nguyên như trước T39 */
export function monBonus(): MonBonus {
  const m = curMon();
  return m ? bonusOf(m, monBac()) : { stat: {}, el: {} };
}
