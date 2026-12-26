// Đa Bảo Các của Thiên Vạn Bảo (T32, docs/38): thu mua tạp vật, nguyên liệu, trang bị; bán nguyên liệu; cho mua lại món vừa bán.
// Trang bị, quầy quý, Bí cảnh lệnh bán ở core/quay-quy.ts (T34).
import { DAN } from '../data/dan-duoc';
import { DI_IDS, DI_VAT, LORDS_DI, type DiId } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { LINH_THACH } from '../data/gia';
import { BAG_ITEMS, ELEMENT_ORDER } from '../data/hanh-trang';
import { ITEM_COLORS, ITEM_NAMES, MACH_ITEM } from '../data/tu-vi';
import { TAP_VAT, TAP_VAT_PHAM } from '../data/tap-vat';
import { GEAR_BAG_CAP, TINH_THACH, YEU_COT } from '../data/trang-bi';
import type { ElementId } from '../types';
import { addDan, danCount } from './dan-duoc';
import { emit } from './events';
import {
  banDan,
  banDiVat,
  banNguyenLieu,
  banTapVat,
  banTrangBi,
  chuLinhThach,
  giaDan,
  muaNguyenLieu,
  type NguyenLieu,
} from './gia';
import { phamOf } from './pham-cap';
import { traNgocCua } from './ngoc-kham';
import { prog, type GearItem, type ItemKind } from './progress';
import { build } from './state';
import { pushNews } from './tin';
import { addGear, gearLabel } from './trang-bi';
import { noteDay } from './nhat-khoa';

/** Một loại hàng xếp chồng được: tạp vật 'tv:nanh.0', nguyên liệu 'nl:tinhThach.bang', đan dược 'dn:tu_linh' (T34), tinh hoa dị vật 'dv:di_hoa' (T58) */
export interface Ware {
  key: string;
  name: string;
  sub: string;
  text: string;
  ic: string;
  tone?: string;
  c: string;
  /** phẩm, chỉ tạp vật mới có */
  pham?: number;
  have: number;
  /** giá bán ra cho Đa Bảo Các và giá mua của Đa Bảo Các */
  sell: number;
  buy: number;
}

const splitKey = (key: string) => key.slice(3).split('.') as [string, string | undefined];

function matWare(kind: NguyenLieu, el?: ElementId): Ware {
  const base = { sell: banNguyenLieu(kind), buy: muaNguyenLieu(kind), key: `nl:${kind}${el ? '.' + el : ''}` };
  if (kind == 'yeuCot') {
    return {
      ...base,
      name: YEU_COT.n,
      sub: 'Nguyên liệu rèn',
      text: YEU_COT.d,
      ic: YEU_COT.ic,
      c: YEU_COT.c,
      have: prog.mat.yeuCot,
    };
  }
  const E = el ? ELEMENTS[el] : null;
  if (kind == 'tinhThach') {
    return {
      ...base,
      name: `${TINH_THACH.n} ${E!.n}`,
      sub: 'Nguyên liệu rèn',
      text: TINH_THACH.d,
      ic: TINH_THACH.ic,
      tone: E!.c,
      c: E!.c,
      have: prog.mat.tinhThach[el!] ?? 0,
    };
  }
  return {
    ...base,
    name: ITEM_NAMES[kind] + (E ? ` ${E.n}` : ''),
    sub: 'Nguyên liệu tu luyện',
    text: `${BAG_ITEMS[kind].use}. Luyện hóa khi ngồi thiền.`,
    ic: BAG_ITEMS[kind].ic,
    tone: E?.c,
    c: E?.c ?? ITEM_COLORS[kind],
    have: kind == 'yeuHon' ? (prog.items.yeuHon[el!] ?? 0) : prog.items[kind],
  };
}

export function junkWare(id: string, ph: number): Ware {
  const d = TAP_VAT[id];
  return {
    key: `tv:${id}.${ph}`,
    name: d.n,
    sub: `Tạp vật · ${TAP_VAT_PHAM[ph]}`,
    text: d.d,
    ic: d.ic,
    c: LINH_THACH.pham[ph].c,
    pham: ph,
    have: prog.junk[`${id}.${ph}`] ?? 0,
    sell: banTapVat(ph),
    buy: 0,
  };
}

/** Tạp vật đang có, phẩm cao trước */
export const junkWares = (): Ware[] =>
  Object.keys(prog.junk)
    .filter((k) => prog.junk[k] > 0 && TAP_VAT[k.split('.')[0]])
    .map((k) => junkWare(k.split('.')[0], +k.split('.')[1]))
    .sort((a, b) => b.pham! - a.pham! || a.key.localeCompare(b.key));

export function danWare(id: string): Ware {
  const d = DAN[id];
  return {
    key: `dn:${id}`,
    name: d.n,
    sub: 'Đan dược',
    text: d.d,
    ic: d.ic,
    tone: d.c,
    c: d.c,
    have: danCount(id),
    sell: banDan(id),
    buy: giaDan(id),
  };
}
/** Đan dược: cả bảng để mua, hoặc chỉ các viên đang có */
export const danWares = (haveOnly = true): Ware[] =>
  Object.keys(DAN)
    .map(danWare)
    .filter((w) => !haveOnly || w.have > 0);

export function diWare(id: DiId): Ware {
  const d = DI_VAT[id];
  return {
    key: `dv:${id}`,
    name: `Tinh hoa ${d.n}`,
    sub: `Dị vật hệ ${ELEMENTS[d.el].n}`,
    text: `${d.d} Luyện hóa ở trang Công pháp, thừa thì bán.`,
    ic: d.ic,
    tone: LORDS_DI[id].c,
    c: LORDS_DI[id].c,
    have: prog.di.phan[id] ?? 0,
    sell: banDiVat(id),
    buy: 0,
  };
}

/** Nguyên liệu đang có, bán được */
export function matWares(): Ware[] {
  const all = [
    matWare('yeuDan'),
    matWare('tinhHuyet'),
    ...ELEMENT_ORDER.map((e) => matWare('yeuHon', e)),
    matWare('yeuCot'),
    ...ELEMENT_ORDER.map((e) => matWare('tinhThach', e)),
    ...DI_IDS.map(diWare),
  ];
  return all.filter((w) => w.have > 0);
}

/** Hàng Đa Bảo Các bày bán: nguyên liệu rèn đủ tám hệ, món luyện mạch theo đại đạo của mình */
export function stock(): Ware[] {
  const kinds = build.path.map((p) => MACH_ITEM[p]) as ItemKind[];
  return [
    matWare('yeuCot'),
    ...ELEMENT_ORDER.map((e) => matWare('tinhThach', e)),
    ...kinds.map((k) => matWare(k, k == 'yeuHon' ? build.root[0] : undefined)),
  ];
}

export function wareOf(key: string): Ware | null {
  const [id, x] = splitKey(key);
  if (key.startsWith('tv:')) {
    return TAP_VAT[id] && TAP_VAT_PHAM[+x!] ? junkWare(id, +x!) : null;
  }
  if (key.startsWith('dn:')) {
    return DAN[id] ? danWare(id) : null;
  }
  if (key.startsWith('dv:')) {
    return Object.hasOwn(DI_VAT, id) ? diWare(id as DiId) : null;
  }
  return key.startsWith('nl:') ? matWare(id as NguyenLieu, x as ElementId) : null;
}

/** Cộng hoặc trừ một loại hàng trong túi */
function put(key: string, n: number) {
  const [id, x] = splitKey(key);
  const bump = (o: Partial<Record<string, number>>, k: string) => {
    o[k] = (o[k] ?? 0) + n;
    if (o[k]! <= 0) {
      delete o[k];
    }
  };
  if (key.startsWith('tv:')) {
    bump(prog.junk, `${id}.${x}`);
  } else if (key.startsWith('dn:')) {
    addDan(id, n);
  } else if (key.startsWith('dv:')) {
    bump(prog.di.phan, id);
  } else if (id == 'yeuCot') {
    prog.mat.yeuCot += n;
  } else if (id == 'tinhThach') {
    bump(prog.mat.tinhThach, x!);
  } else if (id == 'yeuHon') {
    bump(prog.items.yeuHon, x!);
  } else {
    prog.items[id as 'yeuDan' | 'tinhHuyet'] += n;
  }
}

/** Bán n món cùng loại. Trả về số linh thạch nhận được. */
export function sellWare(key: string, n: number): number {
  const w = wareOf(key);
  const k = Math.min(Math.floor(n), w?.have ?? 0);
  if (!w || k <= 0) {
    return 0;
  }
  put(key, -k);
  noteDay('mua');
  const got = w.sell * k;
  prog.coin += got;
  pushNews(`Bán ${k} ${w.name.toLowerCase()}, được ${chuLinhThach(got)}`, LINH_THACH.c);
  emit('progress');
  return got;
}

/** Bán sạch tạp vật */
export function sellAllJunk(): number {
  const list = junkWares();
  const got = list.reduce((a, w) => a + w.sell * w.have, 0);
  if (!got) {
    return 0;
  }
  prog.junk = {};
  noteDay('mua');
  prog.coin += got;
  pushNews(`Bán hết tạp vật, được ${chuLinhThach(got)}`, LINH_THACH.c);
  emit('progress');
  return got;
}
export const junkValue = () => junkWares().reduce((a, w) => a + w.sell * w.have, 0);

/** Các món trang bị vừa bán trong lượt chơi này, mua lại đúng giá đã bán. Không ghi vào bản lưu. */
export const sold: { i: GearItem; price: number }[] = [];
const SOLD_KEEP = 12;

export function sellGear(idx: number[]): number {
  // vũ khí bản mệnh không bán (T10)
  const list = [...new Set(idx)].filter((k) => prog.gear.bag[k] && prog.gear.bag[k].bm === undefined);
  if (!list.length) {
    return 0;
  }
  let got = 0;
  for (const k of list) {
    const i = prog.gear.bag[k];
    traNgocCua(i);
    const price = banTrangBi(i);
    got += price;
    sold.unshift({ i, price });
  }
  sold.splice(SOLD_KEEP);
  noteDay('mua');
  const name = list.length == 1 ? gearLabel(prog.gear.bag[list[0]]) : `${list.length} món trang bị`;
  prog.gear.bag = prog.gear.bag.filter((_, k) => !list.includes(k));
  prog.coin += got;
  pushNews(`Bán ${name}, được ${chuLinhThach(got)}`, LINH_THACH.c);
  emit('gear');
  emit('progress');
  return got;
}

/** Món Hạ phẩm trong túi chưa cường hóa, chưa khai tương hợp: bán gộp được */
export const plainGear = () =>
  prog.gear.bag.map((i, k) => (phamOf(i.g) == 0 && !i.r && !i.el && i.bm === undefined ? k : -1)).filter((k) => k >= 0);

/** Đủ linh thạch và túi còn chỗ thì mua lại */
export function buyBack(n: number): boolean {
  const q = sold[n];
  // xét chỗ trống trước: addGear khi túi đầy sẽ đổi món thành yêu cốt
  if (!q || prog.coin < q.price || prog.gear.bag.length >= GEAR_BAG_CAP) {
    return false;
  }
  addGear(q.i);
  prog.coin -= q.price;
  sold.splice(n, 1);
  emit('gear');
  emit('progress');
  return true;
}

export function buyWare(key: string, n: number): boolean {
  const w = [...stock(), ...danWares(false)].find((q) => q.key == key);
  if (!w || n < 1 || prog.coin < w.buy * n) {
    return false;
  }
  prog.coin -= w.buy * n;
  put(key, n);
  noteDay('mua');
  pushNews(`Mua ${n} ${w.name.toLowerCase()}`, w.c);
  emit('progress');
  return true;
}
