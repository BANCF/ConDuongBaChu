// Lò rèn của Thạch Đại Ngưu (T31, docs/37): cường hóa, khai tương hợp, tinh luyện, phân giải.
import { PHAM } from '../data/pham-cap';
import { GEAR, HO_KHI_PHU, REN, type GearSlot } from '../data/trang-bi';
import type { ElementId } from '../types';
import { emit } from './events';
import { giaCuong, giaHop, giaLuyen } from './gia';
import { gradeColor, gradeName, phamOf } from './pham-cap';
import { prog, type GearItem } from './progress';
import { rand } from './math';
import { traNgocCua } from './ngoc-kham';
import { pushNews } from './tin';
import { dropPool, gearChanged, gearDef, gearLabel, makeGear } from './trang-bi';
import { noteDay } from './nhat-khoa';
import { noteCt } from './cong-tich';

/** Chỗ để món: đang mặc ở ô nào, hay thứ mấy trong túi */
export type GearAt = { slot: GearSlot } | { bag: number };

export const gearAt = (a: GearAt): GearItem | undefined => ('slot' in a ? prog.gear.eq[a.slot] : prog.gear.bag[a.bag]);

export interface Cost {
  coin: number;
  yeuCot?: number;
  tinhThach?: number;
}

/** Giá bậc cường hóa kế tiếp, hoặc null khi đã tối đa */
export const enhanceCost = (i: GearItem): Cost | null => (i.r >= REN.max ? null : { yeuCot: REN.cot[i.r], coin: giaCuong(i) });

/** Tỉ lệ thành công (%) khi đập lên bậc kế tiếp, 0 khi đã đạt trần */
export const enhanceRate = (i: GearItem): number => (i.r >= REN.max ? 0 : (REN.tiLe[i.r] ?? 0));

/** Hậu quả nếu đập xịt: an toàn (+1..+5), tụt bậc (+6..+7), vỡ đồ (+8..+15 thường), về +7 (+8..+15 bản mệnh) */
export type EnhanceRisk = 'anToan' | 'tut' | 'vo' | 'bm7';

export function enhanceRisk(i: GearItem): EnhanceRisk {
  const next = i.r + 1;
  if (next <= REN.anToan) {
    return 'anToan';
  }
  if (next <= REN.tutBac) {
    return 'tut';
  }
  return i.bm !== undefined ? 'bm7' : 'vo';
}

export const canEnhance = (i: GearItem, dungPhu = false): boolean => {
  const c = enhanceCost(i);
  if (!c || prog.coin < c.coin || prog.mat.yeuCot < (c.yeuCot ?? 0)) {
    return false;
  }
  if (dungPhu && i.r + 1 > REN.anToan && prog.mat.hoPhu < 1) {
    return false;
  }
  return true;
};

/** Kết quả một lần đập cường hóa: tính xong ngay lập tức trong lõi, giao diện chỉ diễn hoạt cảnh */
export type EnhanceStatus = 'khong' | 'len' | 'giu' | 'tut' | 'vo' | 'bm7';

export interface EnhanceResult {
  ok: boolean;
  status: EnhanceStatus;
  from: number;
  to: number;
  usedPhu: boolean;
  itemName: string;
  grade: number;
  ic: string;
}

export function cuongHoa(a: GearAt, dungPhu = false): EnhanceResult {
  const i = gearAt(a);
  if (!i || !canEnhance(i, dungPhu)) {
    return { ok: false, status: 'khong', from: i?.r ?? 0, to: i?.r ?? 0, usedPhu: false, itemName: '', grade: 0, ic: '' };
  }
  const d = gearDef(i);
  const c = enhanceCost(i)!;
  const from = i.r;
  const next = from + 1;
  const rate = enhanceRate(i);
  const risk = enhanceRisk(i);
  const phuOn = dungPhu && next > REN.anToan && prog.mat.hoPhu >= 1;

  prog.coin -= c.coin;
  prog.mat.yeuCot -= c.yeuCot ?? 0;
  noteDay('ren');
  noteCt('ren');

  const win = rate >= 100 || rand() * 100 < rate;
  if (win) {
    i.r = next;
    if (next == 15) {
      pushNews(`Tuyệt đỉnh! ${gearLabel(i)} cường hóa lên +15!`, '#ff9a3c', d.ic);
    } else if (next == 13) {
      pushNews(`Kim quang rực rỡ! ${gearLabel(i)} đạt cường hóa +13`, '#ffd458', d.ic);
    } else if (next == 10) {
      pushNews(`Chấn động lò rèn! ${gearLabel(i)} đạt cường hóa +10`, '#c884ff', d.ic);
    } else {
      pushNews(`Cường hóa ${gearLabel(i)}`, gradeColor(i.g), d.ic);
    }
    gearChanged();
    return { ok: true, status: 'len', from, to: next, usedPhu: false, itemName: d.n, grade: i.g, ic: d.ic };
  }

  // Xịt: yêu cốt và linh thạch đã mất. Bật Hộ Khí Phù thì giữ đồ và bậc, chỉ mất lá phù.
  if (phuOn) {
    prog.mat.hoPhu -= 1;
    pushNews(`Cường hóa ${gearLabel(i)} xịt, ${HO_KHI_PHU.n} đã giữ nguyên món đồ`, HO_KHI_PHU.c, HO_KHI_PHU.ic);
    gearChanged();
    return { ok: true, status: 'giu', from, to: from, usedPhu: true, itemName: d.n, grade: i.g, ic: d.ic };
  }

  if (risk == 'tut') {
    i.r = Math.max(0, from - 1);
    pushNews(`Cường hóa ${d.n} xịt, tụt xuống +${i.r}`, '#ff9a84', d.ic);
    gearChanged();
    return { ok: true, status: 'tut', from, to: i.r, usedPhu: false, itemName: d.n, grade: i.g, ic: d.ic };
  }

  if (risk == 'bm7') {
    i.r = REN.tutBac;
    pushNews(`Cường hóa bản mệnh ${d.n} xịt, rơi về +${REN.tutBac}`, '#ff9a84', d.ic);
    gearChanged();
    return { ok: true, status: 'bm7', from, to: REN.tutBac, usedPhu: false, itemName: d.n, grade: i.g, ic: d.ic };
  }

  // Từ +8 trở đi (đồ thường, không bật phù): vỡ tan, mất hẳn khỏi người hoặc túi (ngọc khảm mất theo)
  const label = gearLabel(i);
  const matNgoc = i.ng?.length ?? 0;
  if ('slot' in a) {
    delete prog.gear.eq[a.slot];
  } else {
    prog.gear.bag.splice(a.bag, 1);
  }
  pushNews(`Cường hóa xịt! ${label} đã vỡ tan${matNgoc ? `, mất cả ${matNgoc} viên ngọc khảm` : ', mất hẳn'}`, '#ff6454', d.ic);
  gearChanged();
  return { ok: true, status: 'vo', from, to: 0, usedPhu: false, itemName: d.n, grade: i.g, ic: d.ic };
}

/** Bọc gọn trả true khi cường hóa lên bậc thành công */
export const enhance = (a: GearAt, dungPhu = false): boolean => cuongHoa(a, dungPhu).status == 'len';

/** Mua Hộ Khí Phù bằng Duyên Ngọc ngay tại lò rèn */
export const canBuyHoPhu = (n = 1): boolean => Number.isInteger(n) && n >= 1 && prog.pl.ngoc >= HO_KHI_PHU.giaNgoc * n;

export function buyHoPhu(n = 1): boolean {
  if (!canBuyHoPhu(n)) {
    return false;
  }
  prog.pl.ngoc -= HO_KHI_PHU.giaNgoc * n;
  prog.mat.hoPhu += n;
  pushNews(`Đổi ${n} ${HO_KHI_PHU.n}`, HO_KHI_PHU.c, HO_KHI_PHU.ic);
  emit('progress');
  emit('phucLoi');
  return true;
}

export const hopCost = (i: GearItem): Cost => ({ coin: giaHop(i), tinhThach: REN.hop.tinhThach });
/** Khai tương hợp cần từ Trung phẩm */
export const hopOpen = (i: GearItem) => phamOf(i.g) >= REN.hop.pham;

export const canHop = (i: GearItem, el: ElementId) =>
  hopOpen(i) && i.el != el && prog.coin >= hopCost(i).coin && (prog.mat.tinhThach[el] ?? 0) >= REN.hop.tinhThach;

/** Khai tương hợp hệ el. Món đã khai hệ khác thì đổi sang hệ mới. */
export function openHop(a: GearAt, el: ElementId): boolean {
  const i = gearAt(a);
  if (!i || !canHop(i, el)) {
    return false;
  }
  prog.coin -= hopCost(i).coin;
  prog.mat.tinhThach[el]! -= REN.hop.tinhThach;
  if (!prog.mat.tinhThach[el]) {
    delete prog.mat.tinhThach[el];
  }
  i.el = el;
  noteDay('ren');
  noteCt('ren');
  pushNews(`Khai tương hợp cho ${gearDef(i).n}`, gradeColor(i.g), gearDef(i).ic);
  gearChanged();
  return true;
}

/** Tinh luyện: đủ 5 món trong túi cùng bậc, chưa phải Cực phẩm */
export function refineReady(idx: number[]): { ok: boolean; why: string; coin: number } {
  const list = idx.map((k) => prog.gear.bag[k]).filter(Boolean);
  if (!list.length) {
    return { ok: false, why: `Chọn ${REN.luyen.n} món cùng phẩm`, coin: 0 };
  }
  const g = list[0].g;
  const coin = giaLuyen(list[0]);
  if (list.some((i) => i.bm !== undefined)) {
    return { ok: false, why: 'Bản mệnh không bỏ vào lò luyện', coin };
  }
  if (list.some((i) => i.g != g)) {
    return { ok: false, why: 'Các món phải cùng phẩm', coin };
  }
  if (phamOf(g) >= PHAM.length - 1) {
    return { ok: false, why: 'Cực phẩm không luyện lên được nữa', coin: 0 };
  }
  if (new Set(idx).size != REN.luyen.n || list.length != REN.luyen.n) {
    return { ok: false, why: `Còn thiếu ${REN.luyen.n - list.length} món ${gradeName(g)}`, coin };
  }
  return prog.coin >= coin ? { ok: true, why: '', coin } : { ok: false, why: 'Thiếu linh thạch', coin };
}

/** Gộp 5 món thành 1 món phẩm trên, cùng loại với món đầu tiên chọn. Cường hóa của món mạnh nhất được giữ lại. */
export function refineUp(idx: number[]): GearItem | null {
  const r = refineReady(idx);
  if (!r.ok) {
    return null;
  }
  const list = idx.map((k) => prog.gear.bag[k]);
  const d = gearDef(list[0]);
  const pool = dropPool(d.cap).filter((b) => GEAR[b].k == d.k && GEAR[b].w == d.w);
  const pick = GEAR[list[0].b].dau || !pool.length ? pool[Math.floor(rand(pool.length)) % (pool.length || 1)] : list[0].b;
  const made = makeGear(pick ?? list[0].b, phamOf(list[0].g) + 1);
  made.r = Math.max(...list.map((i) => i.r));
  for (const i of list) {
    traNgocCua(i);
  }
  prog.coin -= r.coin;
  prog.gear.bag = prog.gear.bag.filter((_, k) => !idx.includes(k));
  prog.gear.bag.unshift(made);
  noteDay('ren');
  noteCt('ren');
  pushNews(`Tinh luyện ra ${gearDef(made).n}, ${gradeName(made.g)}`, gradeColor(made.g), gearDef(made).ic);
  gearChanged();
  return made;
}

/** Yêu cốt nhận lại khi phân giải: theo phẩm, cộng nửa số đã dùng để cường hóa */
export const salvageGain = (i: GearItem) =>
  REN.phanGiai[phamOf(i.g)] + Math.floor(REN.cot.slice(0, i.r).reduce((a, b) => a + b, 0) / 2);

export function salvage(idx: number[]): number {
  const list = [...new Set(idx)].filter((k) => prog.gear.bag[k] && prog.gear.bag[k].bm === undefined);
  const got = list.reduce((a, k) => a + salvageGain(prog.gear.bag[k]), 0);
  if (!got) {
    return 0;
  }
  for (const k of list) {
    traNgocCua(prog.gear.bag[k]);
  }
  prog.gear.bag = prog.gear.bag.filter((_, k) => !list.includes(k));
  prog.mat.yeuCot += got;
  noteDay('ren');
  noteCt('ren');
  pushNews(`Phân giải ${list.length} món, được ${got} yêu cốt`, '#e6dcc2');
  emit('gear');
  emit('progress');
  return got;
}
