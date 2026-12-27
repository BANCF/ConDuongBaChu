// Săn ở đâu thì hợp sức (T35 bước 3, T44): dùng cho dòng chỉ dẫn, cho mũi tên của việc "đạt cảnh giới" và nút Đi săn sau khi gục.
import { QUAI } from '../data/quai';
import { MIDDLE, SKY, STAR } from '../data/the-gioi/dai-luc';
import type { Pack, Zone, ZoneId } from '../types';
import { SKY_REALM, STAR_REALM, WILD_REALM, wildClosed } from './giang-ho';
import { diffRow, kyIndex, prog } from './progress';
import { continentOf, getZone, landRegion, world, zonesOfLand } from './world';

const kyMinh = () => kyIndex(prog.realm, prog.stage);
/** Bãi quái thường: không trùm, không tinh anh, không đòi điều kiện */
const baiThuong = (p: Pack) => !p.need && p.k != 'boss' && !(p.loai && QUAI[p.loai]?.elite);

/** Bãi thường trong khu lệch người chơi mấy kỳ, lấy bãi gần sức nhất; khu không có quái thì vô cùng */
const zoneGap = (z: Zone, ky: number): number =>
  z.packs
    .filter(baiThuong)
    .reduce((m, p) => (Math.abs(kyIndex(p.realm, p.stage) - ky) < Math.abs(m) ? kyIndex(p.realm, p.stage) - ky : m), Infinity);

/** Khu nên săn: null là khu đang đứng đã hợp sức, 'het' là khắp nơi không còn con nào cho tu vi */
export function huntSpot(): ZoneId | 'het' | null {
  const ky = kyMinh();
  const here = world.zone ? zoneGap(world.zone, ky) : Infinity;
  if (Math.abs(here) <= 1) {
    return null;
  }
  const wild = prog.realm >= WILD_REALM && !wildClosed();
  const sky = prog.realm >= SKY_REALM;
  // từ Kim Đan khu nào cũng lên bậc theo linh triều (T96): ngang sức thì chỉ tới vùng cao trước, ở đó có loài mới
  const star = prog.realm >= STAR_REALM;
  const ids = [
    // Tinh Không: khu đúng cảnh giới đứng trước khu thấp hơn đã lên bậc theo linh triều
    ...(star ? [...zonesOfLand(STAR)].reverse() : []),
    ...(sky ? zonesOfLand(SKY) : []),
    ...(wild ? zonesOfLand(MIDDLE) : []),
    ...zonesOfLand(continentOf(landRegion())),
  ];
  let best = Infinity;
  let noi = '';
  for (const id of ids) {
    const d = zoneGap(getZone(id)!, ky);
    if (Math.abs(d) < Math.abs(best)) {
      best = d;
      noi = id;
    }
  }
  if (diffRow(best).exp <= 0) {
    return 'het';
  }
  // không có nơi nào hợp hơn chỗ đang đứng thì cứ ở đây
  return Math.abs(best) < Math.abs(here) ? noi : null;
}

/** Như trên nhưng trả tên khu, để nói thành lời */
export function huntZone(): string | null {
  const noi = huntSpot();
  return noi && noi != 'het' ? getZone(noi)!.name : noi;
}

/** Các bãi trong khu gần sức người chơi nhất */
export function huntPacks(z: Zone): Pack[] {
  const ky = kyMinh();
  const lech = Math.max(1, Math.abs(zoneGap(z, ky)));
  return z.packs.filter((p) => baiThuong(p) && Math.abs(kyIndex(p.realm, p.stage) - ky) <= lech);
}
