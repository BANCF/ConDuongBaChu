// Luật khảm ngọc, tháo ngọc, ghép ngọc và chỉ số ngọc (T83, docs/91). Không dùng Math.random hay đồng hồ máy.
import {
  NGOC_GHEP_AN_TOAN,
  NGOC_GHEP_CAN,
  NGOC_GHEP_TI_LE,
  NGOC_IDS,
  NGOC_KHAM,
  NGOC_LO,
  NGOC_MAX,
  type NgocId,
} from '../data/ngoc-kham';
import type { GearStat } from '../data/trang-bi';
import { noteCt } from './cong-tich';
import { emit } from './events';
import { giaThaoNgoc } from './gia';
import { rand } from './math';
import { noteDay } from './nhat-khoa';
import { phamOf } from './pham-cap';
import { prog, type GearItem } from './progress';
import type { GearAt } from './ren';
import { pushNews } from './tin';
import { gearChanged, gearDef } from './trang-bi';

/** Khóa trong kho ngọc prog.ngoc */
export const ngocKey = (id: NgocId, bac: number): string => `${id}.${bac}`;

/** Số viên ngọc loại id, bậc bac đang có trong kho */
export const ngocCount = (id: NgocId, bac: number): number => prog.ngoc[ngocKey(id, bac)] ?? 0;

/** Cộng hoặc trừ n viên ngọc trong kho; về 0 thì xóa khóa */
export function addNgoc(id: NgocId, bac: number, n = 1): void {
  if (!Object.hasOwn(NGOC_KHAM, id) || !Number.isInteger(bac) || bac < 1 || bac > NGOC_MAX || !Number.isInteger(n) || n == 0) {
    return;
  }
  const k = ngocKey(id, bac);
  const next = (prog.ngoc[k] ?? 0) + n;
  if (next <= 0) {
    delete prog.ngoc[k];
  } else {
    prog.ngoc[k] = next;
  }
  emit('progress');
}

/** Số lỗ khảm của một món theo tiểu phẩm: Hạ 0, Trung 1, Thượng 2, Cực 3 */
export const ngocSlots = (i: GearItem): number => NGOC_LO[phamOf(i.g)] ?? 0;

/** Bậc ngọc tối đa được tính trọn sức ở đại cảnh giới realm: 2 + realm, trần 8 */
export const ngocCapTran = (realm = prog.realm): number => Math.min(NGOC_MAX, Math.max(1, 2 + realm));

/** Bậc thực tế phát huy của một viên ngọc ở cảnh giới realm */
export const ngocEffBac = (bac: number, realm = prog.realm): number => Math.min(bac, ngocCapTran(realm));

/** Giá trị chỉ số của một viên ngọc: v8 * bậc hiệu lực / 8 (KHÔNG nhân capFit) */
export const ngocVal = (id: NgocId, bac: number, realm = prog.realm): number =>
  (NGOC_KHAM[id].v8 * ngocEffBac(bac, realm)) / NGOC_MAX;

/** Danh sách [chỉ số, giá trị] của toàn bộ ngọc đang khảm trên món i */
export function ngocStats(i: GearItem, realm = prog.realm): [GearStat, number][] {
  if (!i.ng?.length) {
    return [];
  }
  return i.ng.map(([id, bac]) => [NGOC_KHAM[id].s, ngocVal(id, bac, realm)]);
}

const layMon = (a: GearAt): GearItem | undefined => ('slot' in a ? prog.gear.eq[a.slot] : prog.gear.bag[a.bag]);

/** Kiểm tra có khảm được viên (id, bac) vào món i không */
export function canKham(i: GearItem, id: NgocId, bac: number): { ok: boolean; why: string } {
  if (!Object.hasOwn(NGOC_KHAM, id) || !Number.isInteger(bac) || bac < 1 || bac > NGOC_MAX) {
    return { ok: false, why: 'Loại ngọc hoặc bậc ngọc không hợp lệ' };
  }
  const slots = ngocSlots(i);
  if (slots <= 0) {
    return { ok: false, why: 'Cần món từ Trung phẩm trở lên mới có lỗ ngọc' };
  }
  const cur = i.ng ?? [];
  if (cur.length >= slots) {
    return { ok: false, why: 'Các lỗ ngọc đã kín' };
  }
  if (cur.some(([loai]) => loai == id)) {
    return { ok: false, why: 'Món này đã khảm loại ngọc đó rồi' };
  }
  if (ngocCount(id, bac) < 1) {
    return { ok: false, why: 'Kho không còn viên ngọc này' };
  }
  return { ok: true, why: '' };
}

/** Khảm 1 viên ngọc từ kho vào món đang chọn */
export function kham(a: GearAt, id: NgocId, bac: number): boolean {
  const i = layMon(a);
  if (!i || !canKham(i, id, bac).ok) {
    return false;
  }
  addNgoc(id, bac, -1);
  i.ng = [...(i.ng ?? []), [id, bac]];
  noteDay('ren');
  noteCt('ren');
  const d = NGOC_KHAM[id];
  pushNews(`Khảm ${d.n} bậc ${bac} vào ${gearDef(i).n}`, d.c, d.ic);
  gearChanged();
  return true;
}

/** Kiểm tra có tháo được viên ở vị trí idx không */
export const canThaoNgoc = (i: GearItem, idx: number): boolean =>
  Number.isInteger(idx) && idx >= 0 && !!i.ng?.[idx] && prog.coin >= giaThaoNgoc(i);

/** Tháo viên ngọc thứ idx: trả nguyên viên về kho, trừ linh thạch nhỏ theo giá món */
export function thaoNgoc(a: GearAt, idx: number): boolean {
  const i = layMon(a);
  if (!i || !canThaoNgoc(i, idx)) {
    return false;
  }
  const cost = giaThaoNgoc(i);
  const [id, bac] = i.ng![idx];
  prog.coin -= cost;
  i.ng!.splice(idx, 1);
  if (!i.ng!.length) {
    delete i.ng;
  }
  addNgoc(id, bac, 1);
  const d = NGOC_KHAM[id];
  pushNews(`Tháo ${d.n} bậc ${bac} khỏi ${gearDef(i).n}`, d.c, d.ic);
  gearChanged();
  return true;
}

/** Trả toàn bộ ngọc đang khảm trên món i về kho (khi bán, phân giải, tinh luyện). Trả về số viên đã hoàn. */
export function traNgocCua(i: GearItem): number {
  if (!i.ng?.length) {
    return 0;
  }
  const list = i.ng;
  delete i.ng;
  for (const [id, bac] of list) {
    addNgoc(id, bac, 1);
  }
  return list.length;
}

/** Tỉ lệ ghép thành công (%) khi ghép 3 viên bậc bac lên bậc bac + 1 */
export const ghepRate = (bac: number): number => (bac >= 1 && bac < NGOC_MAX ? (NGOC_GHEP_TI_LE[bac - 1] ?? 0) : 0);

/** Kiểm tra có đủ 3 viên để ghép lên bậc trên không */
export const canGhepNgoc = (id: NgocId, bac: number): boolean =>
  Object.hasOwn(NGOC_KHAM, id) && Number.isInteger(bac) && bac >= 1 && bac < NGOC_MAX && ngocCount(id, bac) >= NGOC_GHEP_CAN;

export interface GhepResult {
  ok: boolean;
  thang: boolean;
  from: number;
  to: number;
}

/** Ghép 3 viên bậc bac thành 1 viên bậc bac + 1. Lên 2..5 chắc chắn; lên 6, 7, 8 tỉ lệ 70, 55, 40%; hỏng mất 1 viên trong 3. */
export function ghepNgoc(id: NgocId, bac: number): GhepResult {
  if (!canGhepNgoc(id, bac)) {
    return { ok: false, thang: false, from: bac, to: bac };
  }
  const rate = ghepRate(bac);
  const win = rate >= 100 || rand() * 100 < rate;
  const d = NGOC_KHAM[id];
  noteDay('ren');
  noteCt('ren');
  if (win) {
    addNgoc(id, bac, -NGOC_GHEP_CAN);
    addNgoc(id, bac + 1, 1);
    pushNews(`Ghép thành công ${d.n} bậc ${bac + 1}`, d.c, d.ic);
    return { ok: true, thang: true, from: bac, to: bac + 1 };
  }
  // Hỏng: mất đúng 1 viên trong 3, giữ lại 2 viên
  addNgoc(id, bac, -1);
  pushNews(`Ghép ${d.n} lên bậc ${bac + 1} hỏng, mất 1 viên bậc ${bac}`, '#ff9a84', d.ic);
  return { ok: true, thang: false, from: bac, to: bac };
}

/** Ghép hết tới bậc 5 (phần chắc chắn 100%). Truyền id thì chỉ ghép loại đó, bỏ trống thì ghép cả 6 loại. Trả số viên tạo ra. */
export function ghepHetNgoc(id?: NgocId): number {
  const list: readonly NgocId[] = id ? [id] : NGOC_IDS;
  let made = 0;
  for (const loai of list) {
    for (let bac = 1; bac < NGOC_GHEP_AN_TOAN; bac++) {
      const n = ngocCount(loai, bac);
      const bo = Math.floor(n / NGOC_GHEP_CAN);
      if (bo <= 0) {
        continue;
      }
      addNgoc(loai, bac, -bo * NGOC_GHEP_CAN);
      addNgoc(loai, bac + 1, bo);
      made += bo;
    }
  }
  if (made > 0) {
    noteDay('ren');
    noteCt('ren');
    pushNews(`Ghép nhanh được ${made} viên ngọc bậc cao hơn`, '#ffd98a');
  }
  return made;
}
