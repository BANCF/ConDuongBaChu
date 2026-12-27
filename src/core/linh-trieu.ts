// Linh triều (T96, docs/102): bậc thật của một bãi quái đối với người đang chơi.
import { KY_TRIEU, TRIEU_TU } from '../data/linh-trieu';
import { LANDS } from '../data/the-gioi/dai-luc';
import type { Pack, Zone } from '../types';
import { prog } from './progress';

/** Bậc và kỳ của quái gốc [bậc, kỳ] khi linh triều dâng tới bậc `r` */
export function trieuTheo(bac: number, ky: number, r = prog.realm): [number, number] {
  return r >= TRIEU_TU && bac < r ? [r, (KY_TRIEU[bac - 1] ?? KY_TRIEU[KY_TRIEU.length - 1])[ky - 1]] : [bac, ky];
}

/** Thôn đầu mỗi vùng: chỗ tỉnh lại sau khi gục nên không bao giờ dữ lên */
const thon = new Set(LANDS.map((l) => l.home));
const nho = new Map<string, { goc: Zone; r: number; z: Zone }>();

/** Khu với bãi quái đã lên bậc. Bãi của nhiệm vụ và khu ở của người thì giữ nguyên. */
export function khuTheoTrieu(z: Zone): Zone {
  const r = prog.realm;
  if (r < TRIEU_TU || thon.has(z.id) || !z.packs.some((p) => p.realm < r && !p.need)) {
    return z;
  }
  const cu = nho.get(z.id);
  if (cu && cu.goc === z && cu.r === r) {
    return cu.z;
  }
  const len = (p: Pack): Pack => {
    if (p.need) return p;
    const [realm, stage] = trieuTheo(p.realm, p.stage, r);
    return { ...p, realm, stage };
  };
  const moi = { ...z, packs: z.packs.map(len) };
  nho.set(z.id, { goc: z, r, z: moi });
  return moi;
}
