// Luật tẩy luyện dòng phụ tại lò rèn (T83, docs/91): khóa dòng, gieo lại chưa ghi đè, giữ cũ hoặc lấy mới, thang độ tốt.
import { DONG_PHU_MUC, TAY_LUYEN } from '../data/ngoc-kham';
import { CAP, PHAM } from '../data/pham-cap';
import { AFFIX, AFFIX_ROLL, GEAR, type GearStat } from '../data/trang-bi';
import type { ElementId } from '../types';
import { noteCt } from './cong-tich';
import { emit } from './events';
import { giaTay } from './gia';
import { noteDay } from './nhat-khoa';
import { gradeColor, phamOf } from './pham-cap';
import { prog, type GearItem } from './progress';
import type { GearAt } from './ren';
import { build } from './state';
import { pushNews } from './tin';
import { gearChanged, gearDef, rollAffix } from './trang-bi';

export type AffixTier = 'xam' | 'lam' | 'tim' | 'cuc';

export interface AffixQuality {
  ratio: number;
  muc: AffixTier;
  cuc: boolean;
}

export interface TayCost {
  coin: number;
  yeuCot: number;
  tinhThach: number;
}

export interface TayDraft {
  item: GearItem;
  locks: number[];
  af: [GearStat, number][];
  hasCuc: boolean;
}

export interface TayResult {
  ok: boolean;
  af?: [GearStat, number][];
  hasCuc?: boolean;
}

let draft: TayDraft | null = null;

const layMon = (a: GearAt): GearItem | undefined => ('slot' in a ? prog.gear.eq[a.slot] : prog.gear.bag[a.bag]);

/** Tổng số tinh thạch mọi hệ hiện có */
export const totalTinhThach = (): number => Object.values(prog.mat.tinhThach).reduce((a, b) => a + (b ?? 0), 0);

/** Lọc và kiểm tra danh sách chỉ số dòng khóa; trả null nếu có chỉ số sai hoặc quá số dòng trừ 1 */
function checkLocks(i: GearItem, locks: number[]): number[] | null {
  if (i.af.length < 1) {
    return null;
  }
  const seen = new Set<number>();
  for (const idx of locks) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= i.af.length || seen.has(idx)) {
      return null;
    }
    seen.add(idx);
  }
  if (seen.size > i.af.length - 1) {
    return null;
  }
  return [...seen].sort((a, b) => a - b);
}

/** Mức cao nhất lý thuyết của dòng phụ s trên món gốc b bậc g (tại AFFIX_ROLL[1]) */
export function affixMaxVal(b: string, g: number, s: GearStat): number {
  const a = AFFIX.find((q) => q.s == s);
  if (!a || !GEAR[b]) {
    return 0;
  }
  const share = PHAM[phamOf(g)].share;
  const cap = GEAR[b].cap;
  const mul = cap >= 2 ? CAP[cap].suc / CAP[1].suc : 1;
  return a.v * share * mul * AFFIX_ROLL[1];
}

/** Độ tốt của một dòng phụ so với mức cao nhất (AFFIX_ROLL[1]): <80% xám, 80-90 lam, 90-97 tím, >=97 vàng kim Cực trị */
export function affixQuality(b: string, g: number, s: GearStat, v: number): AffixQuality {
  const maxRaw = affixMaxVal(b, g, s);
  const maxRounded = Math.round(maxRaw * 1e4) / 1e4;
  const ratio = maxRaw <= 0 ? 0 : v >= maxRounded ? 1 : Math.max(0, Math.min(1, v / maxRaw));
  const muc: AffixTier =
    ratio >= DONG_PHU_MUC.cuc ? 'cuc' : ratio >= DONG_PHU_MUC.tim ? 'tim' : ratio >= DONG_PHU_MUC.lam ? 'lam' : 'xam';
  return { ratio, muc, cuc: muc == 'cuc' };
}

/** Giá một lần tẩy luyện theo món và số dòng khóa (mỗi dòng khóa nhân đôi cả ba) */
export function tayCost(i: GearItem, locks: number[] = []): TayCost | null {
  const valid = checkLocks(i, locks);
  if (!valid) {
    return null;
  }
  const mul = 2 ** valid.length;
  return {
    coin: giaTay(i, valid.length),
    yeuCot: TAY_LUYEN.yeuCot * mul,
    tinhThach: TAY_LUYEN.tinhThach * mul,
  };
}

/** Kiểm tra món có tẩy được với danh sách dòng khóa locks không (món bản mệnh vẫn tẩy được) */
export function canTay(i: GearItem, locks: number[] = []): boolean {
  const c = tayCost(i, locks);
  if (!c) {
    return false;
  }
  return prog.coin >= c.coin && prog.mat.yeuCot >= c.yeuCot && totalTinhThach() >= c.tinhThach;
}

/** Trừ n viên tinh thạch hệ bất kỳ: ưu tiên hệ không thuộc linh căn trước, trong cùng nhóm lấy hệ nhiều nhất */
export function spendAnyTinhThach(n: number): void {
  let left = n;
  const bag = prog.mat.tinhThach;
  while (left > 0) {
    const els = (Object.keys(bag) as ElementId[]).filter((e) => (bag[e] ?? 0) > 0);
    if (!els.length) {
      break;
    }
    els.sort((a, b) => Number(build.root.includes(a)) - Number(build.root.includes(b)) || (bag[b] ?? 0) - (bag[a] ?? 0));
    const el = els[0];
    const take = Math.min(left, bag[el]!);
    bag[el]! -= take;
    if (!bag[el]) {
      delete bag[el];
    }
    left -= take;
  }
}

/** Bản nháp tẩy luyện đang chờ người chơi chọn (hoặc null) */
export function tayDraft(i?: GearItem): TayDraft | null {
  if (!draft) {
    return null;
  }
  return i && draft.item !== i ? null : draft;
}

/** Hủy bản nháp chưa chọn (khi đóng sách, đổi món hoặc chuyển việc): giữ nguyên dòng cũ */
export function huyTayLuyen(): void {
  draft = null;
}

/** Tẩy luyện các dòng không khóa của món a: trừ nguyên liệu ngay, lưu kết quả vào bản nháp, CHƯA ghi đè lên món */
export function tayLuyen(a: GearAt, locks: number[] = []): TayResult {
  const i = layMon(a);
  if (!i || !canTay(i, locks)) {
    return { ok: false };
  }
  const valid = checkLocks(i, locks)!;
  const c = tayCost(i, valid)!;
  prog.coin -= c.coin;
  prog.mat.yeuCot -= c.yeuCot;
  spendAnyTinhThach(c.tinhThach);

  const keep = valid.map((idx) => i.af[idx]);
  const rolled = rollAffix(i.b, i.g, i.af.length, keep);
  const fresh = rolled.slice(keep.length);
  const lockSet = new Set(valid);
  let f = 0;
  const nextAf: [GearStat, number][] = i.af.map((old, idx) => (lockSet.has(idx) ? [old[0], old[1]] : fresh[f++]));
  const hasCuc = nextAf.some(([s, v], idx) => !lockSet.has(idx) && affixQuality(i.b, i.g, s, v).cuc);

  draft = { item: i, locks: valid, af: nextAf, hasCuc };
  noteDay('ren');
  noteCt('ren');
  emit('progress');
  return { ok: true, af: nextAf.map(([s, v]) => [s, v]), hasCuc };
}

/** Chọn kết quả tẩy luyện: layMoi=true ghi bản mới vào món, layMoi=false giữ bản cũ; nguyên liệu không hoàn */
export function chonTayLuyen(layMoi: boolean, a?: GearAt): boolean {
  if (!draft) {
    return false;
  }
  if (a && layMon(a) !== draft.item) {
    return false;
  }
  const cur = draft;
  draft = null;
  if (layMoi) {
    cur.item.af = cur.af.map(([s, v]) => [s, v]);
    pushNews(`Tẩy luyện xong dòng phụ cho ${gearDef(cur.item).n}`, gradeColor(cur.item.g), gearDef(cur.item).ic);
    gearChanged();
  } else {
    emit('progress');
  }
  return true;
}
