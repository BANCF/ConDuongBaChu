// Phần linh thạch, trang bị, nguyên liệu rèn, sách chiêu và bộ chiêu nối trong bản lưu (từ bản 6, T31); tạp vật từ bản 7 (T32), trận đã mở từ bản 8 (T24), đan dược và quầy quý từ bản 9 (T34).
// Mã lạ thì bỏ món đó, không làm hỏng cả bản lưu. Số sai kiểu thì báo hỏng như các phần khác.
import { BO_PRE } from '../data/bo-binh';
import { BM, THANG_PHAM } from '../data/ban-menh';
import { DAN } from '../data/dan-duoc';
import { ELEMENTS } from '../data/elements';
import { QUAY } from '../data/gia';
import { NGOC_KHAM, NGOC_LO, NGOC_MAX, type NgocId } from '../data/ngoc-kham';
import { CAP, PHAM } from '../data/pham-cap';
import { SKILLS } from '../data/skills';
import { TAP_VAT, TAP_VAT_PHAM } from '../data/tap-vat';
import { AFFIX, GEAR, GEAR_BAG_CAP, GEAR_SLOTS, REN, type GearSlot, type GearStat } from '../data/trang-bi';
import { ZONES } from '../data/the-gioi/dai-luc';
import { WEAPONS } from '../data/weapons';
import type { ElementId, PathId, BoId } from '../types';
import { isNonNegFinite, isNonNegInt, isPosInt, isRecord, type ValidationResult } from './kiem';

export interface SaveGearItem {
  b: string;
  g: number;
  r: number;
  af: [GearStat, number][];
  el?: ElementId;
  /** vũ khí bản mệnh (T10): tu vi và số lần đã thăng phẩm; bản lưu trước T10 không có thì là món thường */
  bm?: number;
  bmP?: number;
  /** ngọc đã khảm trên món [loại, bậc 1..8] (T83) */
  ng?: [NgocId, number][];
}

export interface SaveTrove {
  coin: number;
  gear: { bag: SaveGearItem[]; eq: Partial<Record<GearSlot, SaveGearItem>> };
  mat: { yeuCot: number; tinhThach: Partial<Record<ElementId, number>>; hoPhu: number };
  /** sách chiêu trái đạo đã học */
  books: string[];
  /** bộ chiêu nối đang đặt cho từng vũ khí, chỉ ghi khi khác đại đạo */
  sets: Partial<Record<BoId, string[]>>;
  /** tạp vật chờ bán: 'nanh.0' là món và phẩm */
  junk: Record<string, number>;
  /** khu có Truyền Tống Trận đã kích hoạt, từ bản 8 (T24) */
  tran: string[];
  /** đan trong túi, giây còn ngấm, quầy quý của Đa Bảo Các, từ bản 9 (T34) */
  dan: Record<string, number>;
  danT: Record<string, number>;
  quay: { left: number; hang: SaveGearItem[]; lenh: number };
  /** kho ngọc khảm, khóa "loai.bac", từ bản 23 (T83) */
  ngoc: Record<string, number>;
}

export const createTrove = (): SaveTrove => ({
  coin: 0,
  gear: { bag: [], eq: {} },
  mat: { yeuCot: 0, tinhThach: {}, hoPhu: 0 },
  books: [],
  sets: {},
  junk: {},
  tran: [],
  dan: {},
  danT: {},
  quay: { left: 0, hang: [], lenh: 0 },
  ngoc: {},
});

/** Vũ khí của nhân vật cũ thành món Hạ phẩm đang mặc */
export function starterTrove(wp: string[]): Pick<SaveTrove, 'gear'> {
  const eq: SaveTrove['gear']['eq'] = {};
  wp.slice(0, 2).forEach((w, i) => {
    if (Object.hasOwn(WEAPONS, w)) {
      eq[i ? 'wp2' : 'wp'] = { b: `${w}_dau`, g: 0, r: 0, af: [] };
    }
  });
  return { gear: { bag: [], eq } };
}

/** Bản lưu chỉ giữ số lẻ đủ dùng (T98): 0,012345678901234567 tốn 20 chữ mà người chơi chỉ thấy 1,2%. Trên mạng mỗi nhân vật có trần 64 nghìn chữ. */
export const gonSo = (v: number, le: number): number => Math.round(v * 10 ** le) / 10 ** le;

const cloneItem = (i: SaveGearItem): SaveGearItem => ({
  b: i.b,
  g: i.g,
  r: i.r,
  af: i.af.map(([s, v]) => [s, gonSo(v, 5)]),
  ...(i.el ? { el: i.el } : {}),
  ...(i.bm !== undefined ? { bm: i.bm } : {}),
  ...(i.bmP ? { bmP: i.bmP } : {}),
  ...(i.ng?.length ? { ng: i.ng.map(([id, b]) => [id, b] as [NgocId, number]) } : {}),
});

export const cloneTrove = (p: SaveTrove): SaveTrove => ({
  coin: p.coin,
  gear: {
    bag: p.gear.bag.map(cloneItem),
    eq: Object.fromEntries(Object.entries(p.gear.eq).map(([k, v]) => [k, cloneItem(v!)])),
  },
  mat: { yeuCot: p.mat.yeuCot, tinhThach: { ...p.mat.tinhThach }, hoPhu: p.mat.hoPhu },
  books: [...p.books],
  sets: Object.fromEntries(Object.entries(p.sets).map(([k, v]) => [k, [...v!]])),
  junk: { ...p.junk },
  tran: [...p.tran],
  dan: { ...p.dan },
  danT: { ...p.danT },
  quay: { left: p.quay.left, hang: p.quay.hang.map(cloneItem), lenh: p.quay.lenh },
  ngoc: { ...p.ngoc },
});

const MAX_G = CAP.length * PHAM.length - 1;
const STATS = new Set<string>(AFFIX.map((a) => a.s));

/** Một món: null là mã lạ (bỏ), undefined là số hỏng (báo hỏng bản lưu) */
function readItem(raw: unknown): SaveGearItem | null | undefined {
  if (!isRecord(raw) || typeof raw.b != 'string' || !isNonNegInt(raw.g) || !isNonNegInt(raw.r) || !Array.isArray(raw.af)) {
    return undefined;
  }
  if (raw.g > MAX_G || raw.r > REN.max || raw.af.length > PHAM.length) {
    return undefined;
  }
  const af: [GearStat, number][] = [];
  for (const q of raw.af) {
    if (!Array.isArray(q) || typeof q[0] != 'string' || !isNonNegFinite(q[1]) || q[1] > 1) {
      return undefined;
    }
    if (STATS.has(q[0])) {
      af.push([q[0] as GearStat, q[1]]);
    }
  }
  if (!Object.hasOwn(GEAR, raw.b)) {
    return null;
  }
  const el = typeof raw.el == 'string' && Object.hasOwn(ELEMENTS, raw.el) ? (raw.el as ElementId) : undefined;
  const out: SaveGearItem = { b: raw.b, g: raw.g, r: raw.r, af, ...(el ? { el } : {}) };
  if (raw.bm !== undefined && GEAR[raw.b].k == 'vuKhi') {
    const p = raw.bmP ?? 0;
    if (!isNonNegFinite(raw.bm) || !isNonNegInt(p)) {
      return undefined;
    }
    out.bm = Math.min(raw.bm, BM.need[BM.need.length - 1]);
    if (p) {
      out.bmP = Math.min(p, THANG_PHAM.length);
    }
  }
  if (raw.ng !== undefined) {
    if (!Array.isArray(raw.ng)) {
      return undefined;
    }
    const maxSlots = NGOC_LO[raw.g % PHAM.length] ?? 0;
    const seen = new Set<string>();
    const ng: [NgocId, number][] = [];
    for (const q of raw.ng) {
      if (!Array.isArray(q) || q.length != 2 || typeof q[0] != 'string' || !isPosInt(q[1]) || q[1] > NGOC_MAX) {
        return undefined;
      }
      if (!Object.hasOwn(NGOC_KHAM, q[0]) || seen.has(q[0]) || ng.length >= maxSlots) {
        continue;
      }
      seen.add(q[0]);
      ng.push([q[0] as NgocId, q[1]]);
    }
    if (ng.length) {
      out.ng = ng;
    }
  }
  return out;
}

/** Mã ô nối có thật với vũ khí w: chiêu của đại đạo, vũ kỹ từ sách, hoặc vũ kỹ dùng chung (T33) */
const isLinkCode = (w: BoId, q: string) =>
  q != 'k' && q != 'h' && Object.hasOwn(SKILLS, q.startsWith('chung_') ? q : `${BO_PRE[w] ?? w}_${q}`);

/** Đan dược và quầy quý (T34): đan lạ, món lạ thì bỏ, số hỏng thì báo hỏng */
function validateShop(raw: Record<string, unknown>): ValidationResult<Pick<SaveTrove, 'dan' | 'danT' | 'quay'>> {
  const { dan = {}, danT = {}, quay = createTrove().quay } = raw;
  const bad = { ok: false as const, error: 'Đan dược hoặc quầy hàng trong bản lưu không hợp lệ.' };
  if (!isRecord(dan) || !isRecord(danT) || !isRecord(quay) || !Array.isArray(quay.hang)) {
    return bad;
  }
  const left = quay.left;
  const lenh = quay.lenh;
  if (!isNonNegInt(left) || !isNonNegInt(lenh) || left > QUAY.moi || lenh > 1 || quay.hang.length > QUAY.mon) {
    return bad;
  }
  const have: Record<string, number> = {};
  const on: Record<string, number> = {};
  for (const [id, n] of Object.entries(dan)) {
    if (!isNonNegInt(n)) {
      return bad;
    }
    if (n > 0 && Object.hasOwn(DAN, id)) {
      have[id] = n;
    }
  }
  for (const [id, t] of Object.entries(danT)) {
    if (!isNonNegFinite(t)) {
      return bad;
    }
    if (t > 0 && Object.hasOwn(DAN, id) && DAN[id].sec) {
      on[id] = Math.min(t, DAN[id].sec);
    }
  }
  const hang: SaveGearItem[] = [];
  for (const q of quay.hang) {
    const i = readItem(q);
    if (i === undefined) {
      return bad;
    }
    if (i) {
      hang.push(i);
    }
  }
  return { ok: true, value: { dan: have, danT: on, quay: { left, hang, lenh } } };
}

export function validateTrove(raw: Record<string, unknown>): ValidationResult<SaveTrove> {
  const d = createTrove();
  const { coin = 0, gear = d.gear, mat = d.mat, books = [], sets = {}, junk = {}, tran = [], ngoc = {} } = raw;
  const bad = (error: string) => ({ ok: false as const, error });
  if (!isNonNegInt(coin)) {
    return bad('Số linh thạch không hợp lệ.');
  }
  if (!isRecord(gear) || !Array.isArray(gear.bag) || !isRecord(gear.eq) || gear.bag.length > GEAR_BAG_CAP) {
    return bad('Trang bị trong bản lưu không hợp lệ.');
  }
  const bag: SaveGearItem[] = [];
  for (const q of gear.bag) {
    const i = readItem(q);
    if (i === undefined) {
      return bad('Một món trang bị trong túi không hợp lệ.');
    }
    if (i) {
      bag.push(i);
    }
  }
  const eq: SaveTrove['gear']['eq'] = {};
  for (const s of GEAR_SLOTS) {
    if (gear.eq[s.id] === undefined) {
      continue;
    }
    const i = readItem(gear.eq[s.id]);
    if (i === undefined) {
      return bad('Một món trang bị đang mặc không hợp lệ.');
    }
    if (i && GEAR[i.b].k == s.kind) {
      eq[s.id] = i;
    }
  }
  // chỉ một món nhận chủ: bản lưu lạ có hai món thì giữ món đang mặc trước
  let owned = false;
  for (const i of [...Object.values(eq), ...bag]) {
    if (i!.bm !== undefined) {
      if (owned) {
        delete i!.bm;
        delete i!.bmP;
      }
      owned = true;
    }
  }
  if (!isRecord(mat) || !isNonNegInt(mat.yeuCot) || !isRecord(mat.tinhThach)) {
    return bad('Nguyên liệu rèn trong bản lưu không hợp lệ.');
  }
  const hoPhu = mat.hoPhu === undefined ? 0 : mat.hoPhu;
  if (!isNonNegInt(hoPhu)) {
    return bad('Số Hộ Khí Phù trong bản lưu không hợp lệ.');
  }
  const tinhThach: SaveTrove['mat']['tinhThach'] = {};
  for (const [el, n] of Object.entries(mat.tinhThach)) {
    if (!isNonNegInt(n)) {
      return bad('Số tinh thạch không hợp lệ.');
    }
    if (Object.hasOwn(ELEMENTS, el)) {
      tinhThach[el as ElementId] = n;
    }
  }
  if (!Array.isArray(books) || !isRecord(sets)) {
    return bad('Sách chiêu trong bản lưu không hợp lệ.');
  }
  const st: SaveTrove['sets'] = {};
  for (const [w, v] of Object.entries(sets)) {
    // bộ chiêu lạ hoặc trùng thì bỏ, về lại bộ theo đại đạo
    if (
      (Object.hasOwn(WEAPONS, w) || Object.hasOwn(BO_PRE, w)) &&
      Array.isArray(v) &&
      v.length <= 3 &&
      new Set(v).size == v.length &&
      v.every((p) => typeof p == 'string' && isLinkCode(w as BoId, p))
    ) {
      st[w as BoId] = [...v];
    }
  }
  if (!isRecord(junk)) {
    return bad('Tạp vật trong bản lưu không hợp lệ.');
  }
  const jk: SaveTrove['junk'] = {};
  for (const [k, n] of Object.entries(junk)) {
    if (!isNonNegInt(n)) {
      return bad('Số tạp vật không hợp lệ.');
    }
    const [id, ph] = k.split('.');
    if (n > 0 && Object.hasOwn(TAP_VAT, id) && TAP_VAT_PHAM[+ph]) {
      jk[`${id}.${+ph}`] = n;
    }
  }
  if (!Array.isArray(tran)) {
    return bad('Danh sách Truyền Tống Trận không hợp lệ.');
  }
  if (!isRecord(ngoc)) {
    return bad('Kho ngọc khảm trong bản lưu không hợp lệ.');
  }
  const ngOk: Record<string, number> = {};
  for (const [k, n] of Object.entries(ngoc)) {
    if (!isNonNegInt(n)) {
      return bad('Số viên ngọc trong bản lưu không hợp lệ.');
    }
    const parts = k.split('.');
    const id = parts[0];
    if (!Object.hasOwn(NGOC_KHAM, id)) {
      continue;
    }
    const bac = Number(parts[1]);
    if (parts.length != 2 || !isPosInt(bac) || bac > NGOC_MAX) {
      return bad('Bậc ngọc khảm trong bản lưu không hợp lệ.');
    }
    if (n > 0) {
      ngOk[`${id}.${bac}`] = n;
    }
  }
  const shop = validateShop(raw);
  if ('error' in shop) {
    return shop;
  }
  return {
    ok: true,
    value: {
      ...shop.value,
      coin,
      gear: { bag, eq },
      mat: { yeuCot: mat.yeuCot, tinhThach, hoPhu },
      books: [...new Set(books.filter((k): k is string => typeof k == 'string' && Object.hasOwn(SKILLS, k)))],
      sets: st,
      junk: jk,
      tran: [...new Set(tran.filter((k): k is string => typeof k == 'string' && !!(Object.hasOwn(ZONES, k) && ZONES[k].tran)))],
      ngoc: ngOk,
    },
  };
}
