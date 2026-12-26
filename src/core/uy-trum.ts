// Trùm khinh đồ (T78, docs/84): trước mặt trùm thì trang bị và đan dược chỉ còn một phần tác dụng, thắng thua nằm ở tay người chơi.
import { TRUM } from '../data/canh-gioi';
import { SECRETS } from '../data/bi-canh';
import { LORDS } from '../data/chua-vung';
import { LORDS_DI, type DiId } from '../data/di-vat';
import { QUAI } from '../data/quai';
import type { Foe } from '../types';
import { game } from './state';

const trumBiCanh = new Set(Object.values(SECRETS).map((d) => d.boss?.loai));

/** Linh thú, chúa vùng, trùm bí cảnh. Tinh anh ngoài bãi và bóng trong Vấn Tâm Tháp thì không (bóng đã tính theo sức người leo) */
export const laTrum = (e: Foe): boolean =>
  !e.bong &&
  (e.k == 'boss' ||
    (!!e.loai && (!!LORDS[e.loai] || !!LORDS_DI[e.loai as DiId] || trumBiCanh.has(e.loai) || QUAI[e.loai]?.base == 'boss')));

/** Đang giao đấu với trùm: có trùm còn sống ở gần. Chỉ tính trong thế giới, sân đấu cũ giữ nguyên */
export function dangDauTrum(): boolean {
  if (game.mode != 'world') {
    return false;
  }
  const p = game.p;
  return game.foes.some((e) => !e.dead && e.hp > 0 && laTrum(e) && Math.hypot(e.x - p.x, e.y - p.y) < TRUM.tam);
}

/** Công của mình khi đánh vào e: phần công do đồ, đan cộng thêm chỉ còn giữ TRUM.giuDo (theo số mũ) */
export function congLen(e: Foe): number {
  const p = game.p;
  const nen = p.nen?.atk ?? p.atk;
  return game.mode == 'world' && laTrum(e) && p.atk > nen ? nen * (p.atk / nen) ** TRUM.giuDo : p.atk;
}

/** Đòn công d nhận trong trận trùm nặng thêm mấy lần, để người mặc đồ xịn vẫn thấy đau */
export function nangTruocTrum(d: number): number {
  const p = game.p;
  const n = p.nen;
  if (!n || !dangDauTrum()) {
    return 1;
  }
  const hon = ((d + p.df) * p.max) / ((d + n.df) * n.max);
  return hon > 1 ? hon ** (1 - TRUM.giuDo) : 1;
}

/** Uống bình liên tiếp trong một trận trùm thì dược lực giảm dần. Trả về phần sinh lực hồi được, và ghi thêm một lần uống */
export function duocLuc(): number {
  if (!dangDauTrum()) {
    return TRUM.duoc;
  }
  const u = game.uongTrum;
  const n = u && game.t - u.t < TRUM.quenDuoc ? u.n : 0;
  game.uongTrum = { n: n + 1, t: game.t };
  return TRUM.duoc * Math.max(TRUM.duocDay, 1 - TRUM.duocGiam * n);
}

/** Trúng đòn báo trước liền nhau thì đòn sau nặng hơn đòn trước. Trả về số nhân của đòn này, và ghi thêm một lần trúng */
export function lienTrung(): number {
  if (game.p.invulnT > 0) {
    return 1;
  }
  const u = game.lienTrung;
  const n = u && game.t >= u.t && game.t - u.t < TRUM.quenTrung ? u.n : 0;
  game.lienTrung = { n: n + 1, t: game.t };
  return 1 + TRUM.lien * Math.min(n, TRUM.lienMax);
}
