// Trang bị (T31, docs/37): cộng chỉ số, gieo món mới, mặc và tháo, túi trang bị, lực chiến để so món.
import { ART_STAT_NAME, type ArtStat } from '../data/cong-phap';
import { BM } from '../data/ban-menh';
import { CAP, PHAM } from '../data/pham-cap';
import {
  AFFIX,
  AFFIX_ROLL,
  GEAR,
  GEAR_BAG_CAP,
  GEAR_SLOTS,
  HOP_EL,
  HOP_PASSIVE,
  PASSIVES,
  REN,
  WP2_STAGE,
  type GearDef,
  type GearSlot,
  type GearStat,
} from '../data/trang-bi';
import type { ElementId, WeaponId } from '../types';
import { emit } from './events';
import { setBonuses } from './do-bo';
import { rand } from './math';
import { ngocStats } from './ngoc-kham';
import { capFit, capForRealm, gradeColor, phamOf } from './pham-cap';
import { prog, type GearItem } from './progress';
import { refreshHeroStats } from './rules';
import { build, game } from './state';
import { pushNews } from './tin';

export const gearDef = (i: GearItem): GearDef => GEAR[i.b];
export const gearLabel = (i: GearItem) => gearDef(i).n + (i.r ? ` +${i.r}` : '');

/** Tương hợp đã khai và người mặc có đúng linh căn */
export const gearHop = (i: GearItem) => !!i.el && build.root.includes(i.el);

/** Mức hào quang cường hóa: 0 (dưới +7), 1 (+7..+9), 2 (+10..+12), 3 (+13..+14), 4 (+15) */
export const renTier = (r: number): 0 | 1 | 2 | 3 | 4 => (r >= 15 ? 4 : r >= 13 ? 3 : r >= 10 ? 2 : r >= 7 ? 1 : 0);

/** Tỉ lệ cộng dồn vào chỉ số chính ở bậc cường hóa r (0..15) */
export const renBonus = (r: number): number => (r > 0 ? (REN.cong[Math.min(r, REN.max) - 1] ?? 0) : 0);

/** Chỉ số chính: theo phẩm, cường hóa (bảng REN.cong), và cấp của món so với cảnh giới */
export function gearMain(i: GearItem): [GearStat, number] {
  const [s, v] = gearDef(i).main;
  return [s, v * PHAM[phamOf(i.g)].share * (1 + renBonus(i.r)) * capFit(i.g, prog.realm)];
}

export const gearAffix = (i: GearItem): [GearStat, number][] => i.af.map(([s, v]) => [s, v * capFit(i.g, prog.realm)]);

/** Sát thương hệ thêm khi tương hợp chạy */
export const gearElBonus = (i: GearItem) => HOP_EL * PHAM[phamOf(i.g)].share * capFit(i.g, prog.realm);

/** Nội tại đã thức tỉnh chưa (từ Thượng phẩm) */
export const passiveAwake = (i: GearItem) => PHAM[phamOf(i.g)].passive;

/** Độ lớn nội tại của món, đã tính tương hợp và cấp */
export const passivePower = (i: GearItem, hop = gearHop(i)) =>
  PASSIVES[gearDef(i).p].v * (hop ? HOP_PASSIVE : 1) * capFit(i.g, prog.realm);

/** Linh tính của vũ khí bản mệnh, 1 tới 9; món thường là 0 (T10) */
export const bmLevel = (i: GearItem): number => (i.bm === undefined ? 0 : BM.need.filter((n) => n <= i.bm!).length);
/** Lực công bản mệnh cho chủ */
export const bmAtk = (i: GearItem) => bmLevel(i) * BM.atk * capFit(i.g, prog.realm);

/** Các món đang có tác dụng: vũ khí thì chỉ món đang cầm */
export function activeGear(): GearItem[] {
  const held: GearSlot = game && game.p.weaponIdx == 1 ? 'wp2' : 'wp';
  return (Object.entries(prog.gear.eq) as [GearSlot, GearItem][])
    .filter(([s, i]) => i && (s == held || (s != 'wp' && s != 'wp2')))
    .map(([, i]) => i);
}

export interface GearBonus {
  stat: Record<Exclude<ArtStat, 'el'>, number>;
  el: Partial<Record<ElementId, number>>;
}

/** Cộng hết đồ đang có tác dụng. Không mặc gì thì toàn số 0. */
export function gearBonus(): GearBonus {
  const stat = { atk: 0, max: 0, df: 0, crit: 0, pen: 0, cd: 0, ls: 0, mp: 0, spd: 0, exp: 0, thien: 0, skill: 0, combo: 0 };
  const el: Partial<Record<ElementId, number>> = {};
  for (const i of activeGear()) {
    for (const [s, v] of [gearMain(i), ...gearAffix(i), ...ngocStats(i)]) {
      stat[s] += v;
    }
    stat.atk += bmAtk(i);
    if (i.el && gearHop(i)) {
      el[i.el] = (el[i.el] ?? 0) + gearElBonus(i);
    }
  }
  for (const [s, v] of Object.entries(setBonuses()) as [GearStat, number][]) {
    stat[s] += v;
  }
  return { stat, el };
}

/** "4,2%" giữ một chữ số lẻ */
export const pct1 = (v: number) => (Math.round(v * 1000) / 10).toString().replace('.', ',') + '%';
export const statName = (s: GearStat) => ART_STAT_NAME[s];

/** Trọng số quy mọi dòng về cùng thước đo để so hai món (chỉ để hiện, không vào trận) */
const WEIGHT: Record<GearStat, number> = {
  atk: 100,
  max: 80,
  df: 40,
  crit: 100,
  pen: 60,
  cd: 90,
  ls: 400,
  mp: 25,
  spd: 70,
  exp: 40,
  thien: 25,
  skill: 80,
  combo: 60,
};

/** Lực chiến của món: số tròn để người chơi nhìn nhanh món nào hơn */
export function gearScore(i: GearItem): number {
  const sum = [gearMain(i), ...gearAffix(i), ...ngocStats(i)].reduce((a, [s, v]) => a + v * WEIGHT[s], 0);
  const extra = (passiveAwake(i) ? 3 * capFit(i.g, prog.realm) : 0) + (gearHop(i) ? gearElBonus(i) * 60 : 0);
  return Math.round((sum + extra + bmAtk(i) * WEIGHT.atk) * 10);
}

/** Lực chiến cả bộ đang mặc */
export const totalScore = () => Object.values(prog.gear.eq).reduce((a, i) => a + (i ? gearScore(i) : 0), 0);

/** Gieo dòng phụ cho một món: không trùng nhau, không trùng chỉ số chính. Từ Địa cấp nhân suc[cấp]/suc[Huyền] (docs/63). */
export function rollAffix(b: string, g: number, n: number = PHAM[phamOf(g)].lines, keep: [GearStat, number][] = []) {
  const out = keep.map(([s, v]) => [s, v] as [GearStat, number]);
  const share = PHAM[phamOf(g)].share;
  const cap = GEAR[b].cap;
  const mul = cap >= 2 ? CAP[cap].suc / CAP[1].suc : 1;
  while (out.length < n) {
    const pool = AFFIX.filter((a) => a.s != GEAR[b].main[0] && !out.some(([s]) => s == a.s));
    let k = rand(pool.reduce((s, a) => s + a.w, 0));
    const pick = pool.find((a) => (k -= a.w) < 0) ?? pool[pool.length - 1];
    out.push([pick.s, Math.round(pick.v * share * mul * rand(AFFIX_ROLL[0], AFFIX_ROLL[1]) * 1e4) / 1e4]);
  }
  return out;
}

export const makeGear = (b: string, g: number): GearItem => ({ b, g: GEAR[b].cap * 4 + phamOf(g), r: 0, af: rollAffix(b, g) });

/** Cấp cao nhất đang có món. Cảnh giới cao hơn nữa thì tạm nhận đồ cấp này (T46) */
const TOP_CAP = Math.max(...Object.values(GEAR).map((d) => d.cap));
/** Cấp của trang bị rơi ra, bày bán ở bậc cảnh giới này */
export const gearCapAt = (realm: number) => Math.min(TOP_CAP, capForRealm(realm));

/** Món thường: rơi, bày bán, rèn ra được. Món thợ rèn tặng, binh khí trấn phái, kỳ trân thì không */
export const monThuong = (b: string): boolean => !!GEAR[b] && !GEAR[b].dau && !GEAR[b].mon && !GEAR[b].ky;

/** Món gốc được rơi ở một cấp: bỏ món thợ rèn tặng, binh khí trấn phái, kỳ trân, vũ khí thì chỉ loại nhân vật đang có */
export const dropPool = (cap = gearCapAt(prog.realm)) =>
  Object.keys(GEAR).filter((b) => monThuong(b) && GEAR[b].cap == cap && (!GEAR[b].w || build.wp.includes(GEAR[b].w!)));

/** realm: cảnh giới của con quái hay của rương */
export function rollGear(rate: readonly number[], realm = prog.realm): GearItem {
  const pool = dropPool(gearCapAt(realm));
  let k = rand();
  const ph = rate.findIndex((r) => (k -= r) < 0);
  return makeGear(pool[Math.floor(rand(pool.length)) % pool.length], ph < 0 ? rate.length - 1 : ph);
}

/** Ô vũ khí phụ mở từ Luyện Khí Hậu kỳ (T34). Nhân vật cũ có sẵn hai món thì luôn mở. */
export const wp2Open = () => build.wp.length > 1 || (build.wp.length == 1 && (prog.realm > 1 || prog.stage >= WP2_STAGE));

/** Ô mà món này mặc vào được, theo thứ tự nên thử. Ô vũ khí giữ đúng loại món đầu tiên, ô phụ nhận mọi loại khác. */
export function slotsFor(i: GearItem): GearSlot[] {
  const d = gearDef(i);
  if (d.k == 'vuKhi') {
    return build.wp[0] == d.w ? ['wp'] : wp2Open() ? ['wp2'] : [];
  }
  return GEAR_SLOTS.filter((s) => s.kind == d.k).map((s) => s.id);
}

/** Trang bị đổi: tính lại chỉ số, báo giao diện và lần lưu kế tiếp */
export function gearChanged() {
  refreshHeroStats();
  emit('gear');
  emit('progress');
}

/** Nhận một món. Túi đầy thì món tự thành yêu cốt, không mất trắng. Trả false khi đã thành yêu cốt. */
export function addGear(i: GearItem): boolean {
  if (prog.gear.bag.length >= GEAR_BAG_CAP) {
    prog.mat.yeuCot += REN.phanGiai[phamOf(i.g)];
    pushNews(`Túi trang bị đầy, ${gearDef(i).n} hóa thành yêu cốt`, '#ff9a8a');
    emit('progress');
    return false;
  }
  prog.gear.bag.unshift(i);
  emit('gear');
  emit('progress');
  return true;
}

/** Ô phụ nhận loại vũ khí khác: nhân vật dùng được loại đó, bản lưu ghi lại (T34) */
function changeSecond(w: WeaponId) {
  if (build.wp[1] == w) {
    return;
  }
  build.wp[1] = w;
  prog.mastery[w] ??= 0;
  if (game) {
    const p = game.p;
    p.swing = null;
    p.charging = null;
    p.step = 0;
    p.combo = 0;
  }
  emit('build');
  emit('loadout');
}

/** Mặc món thứ idx trong túi. Món đang mặc về đúng chỗ đó trong túi. */
export function equipGear(idx: number, slot?: GearSlot): boolean {
  const i = prog.gear.bag[idx];
  if (!i) {
    return false;
  }
  const can = slotsFor(i);
  const to = slot ?? can.find((s) => !prog.gear.eq[s]) ?? can[0];
  if (!to || !can.includes(to)) {
    return false;
  }
  const old = prog.gear.eq[to];
  prog.gear.eq[to] = i;
  prog.gear.bag.splice(idx, 1, ...(old ? [old] : []));
  if (to == 'wp2') {
    changeSecond(gearDef(i).w!);
  }
  gearChanged();
  return true;
}

export function unequipGear(slot: GearSlot): boolean {
  const i = prog.gear.eq[slot];
  if (!i || prog.gear.bag.length >= GEAR_BAG_CAP) {
    return false;
  }
  delete prog.gear.eq[slot];
  prog.gear.bag.unshift(i);
  gearChanged();
  return true;
}

/** Xếp túi: phẩm cao trước, rồi theo loại đồ, rồi lực chiến */
export function sortGear() {
  const kind = (i: GearItem) => GEAR_SLOTS.findIndex((s) => s.kind == gearDef(i).k);
  prog.gear.bag.sort((a, b) => b.g - a.g || kind(a) - kind(b) || gearScore(b) - gearScore(a));
  emit('gear');
  emit('progress');
}

/** Vũ khí gốc của loại w (món thợ rèn tặng) */
export const starterGear = (w: WeaponId): GearItem => ({ b: w + '_dau', g: 0, r: 0, af: [] });

/** Nhận vũ khí từ thợ rèn thì mặc luôn vào ô vũ khí */
export function grantStarterGear() {
  build.wp.forEach((w, k) => {
    const s: GearSlot = k ? 'wp2' : 'wp';
    if (!prog.gear.eq[s]) {
      prog.gear.eq[s] = starterGear(w);
    }
  });
  gearChanged();
}

export const gearNews = (i: GearItem) => pushNews(`Nhặt ${gearDef(i).n}`, gradeColor(i.g), gearDef(i).ic);
