// Khuôn tin giữa người chơi trong cùng khu (O07A, docs/55): đóng gói và kiểm. Tin nào cũng do máy lạ gửi tới nên phải coi là dữ liệu bẩn:
// sai khuôn thì bỏ cả tin, số thì kẹp, mã nào cũng tra trong bảng của game, chữ duy nhất nhận là đạo hiệu và phải đúng luật đặt tên.
import { CO, type GioiThieu, type LoTin, type Moc } from '../core/dong-dao';
import { DONG, type Dong } from '../core/ghi-dong';
import { LOI_NOI } from '../data/loi-noi';
import { NGOAI_TRANG, NT_SLOTS, type NtSlot } from '../data/ngoai-trang';
import { SKILLS } from '../data/skills';
import { THU, type ThuId } from '../data/thu-cuoi';
import { MON_PHAI } from '../data/tong-mon';
import { GEAR, GEAR_SLOTS, type GearSlot } from '../data/trang-bi';
import { checkNameForm } from '../save/name';
import { validateBuild } from '../save/schema';
import { SKILL_CAST } from '../skills/index';

/** Đổi khuôn thì tăng số này: hai bản khác nhau không hiểu tin của nhau, coi như không thấy nhau */
export const BAN_TIN = 2;

export type Tin =
  /** giới thiệu; hoi: hỏi lại xem ai đang ở đây */
  | { k: 'n'; id: string; hoi: boolean; gt: GioiThieu }
  /** một lô mốc và động tác */
  | { k: 'd'; id: string; lo: LoTin }
  /** câu nói có sẵn */
  | { k: 'l'; id: string; cau: number }
  /** chưa biết `ai` là ai, xin giới thiệu lại */
  | { k: 'h'; id: string; ai: string }
  /** mời `ai` vào tổ có mã `to` (O07B) */
  | { k: 'm'; id: string; ai: string; to: string }
  /** trả lời người đã mời: 0 không vào, 1 vào, 2 đang ở tổ khác */
  | { k: 'x'; id: string; ai: string; to: string; y: 0 | 1 | 2 }
  | { k: 'r'; id: string };

export const MA = /^[a-z0-9]{10,16}$/;
/** Mã của một lần vào khu, mã tổ: ngẫu nhiên, không dính gì tới tài khoản */
export function maPhien(): string {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return [...b].map((v) => (v % 36).toString(36)).join('');
}

export const tron = (v: number, n = 1) => Math.round(v * n) / n;

export function goiGioiThieu(id: string, gt: GioiThieu, hoi: boolean): unknown {
  return { v: BAN_TIN, k: 'n', i: id, h: hoi ? 1 : 0, g: { ...gt } };
}

/** Lô tin: giờ của từng mốc ghi lùi so với giờ gửi cho ngắn */
export function goiLo(id: string, lo: LoTin): unknown {
  return {
    v: BAN_TIN,
    k: 'd',
    i: id,
    t: Math.round(lo.t),
    m: lo.moc.map((m) => [Math.round(lo.t - m.t), tron(m.x, 10), tron(m.y, 10), tron(m.a, 100), m.co]),
    d: lo.dong.map((d) => [Math.round(lo.t - d.t), d.k, d.v, tron(d.a, 100), Math.round(d.x), Math.round(d.y)]),
  };
}
export const goiNoi = (id: string, cau: number): unknown => ({ v: BAN_TIN, k: 'l', i: id, c: cau });
export const goiHoi = (id: string, ai: string): unknown => ({ v: BAN_TIN, k: 'h', i: id, a: ai });
export const goiRoi = (id: string): unknown => ({ v: BAN_TIN, k: 'r', i: id });
export const goiMoi = (id: string, ai: string, to: string): unknown => ({ v: BAN_TIN, k: 'm', i: id, a: ai, o: to });
export const goiTraLoi = (id: string, ai: string, to: string, y: 0 | 1 | 2): unknown => ({
  v: BAN_TIN,
  k: 'x',
  i: id,
  a: ai,
  o: to,
  y,
});

type Rec = Record<string, unknown>;
export const laRec = (v: unknown): v is Rec => !!v && typeof v == 'object' && !Array.isArray(v);
export const so = (v: unknown, lo: number, hi: number): number | null =>
  typeof v == 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;
const co = (o: object, k: unknown): k is string => typeof k == 'string' && Object.prototype.hasOwnProperty.call(o, k);

function docGioiThieu(raw: unknown): GioiThieu | null {
  if (!laRec(raw)) {
    return null;
  }
  const b = validateBuild(raw.build);
  if (b.ok === false) {
    return null;
  }
  const ten = typeof raw.ten == 'string' && raw.ten.length <= 40 ? checkNameForm(raw.ten) : null;
  const realm = so(raw.realm, 1, 8);
  const stage = so(raw.stage, 1, 4);
  if (!realm || !stage) {
    return null;
  }
  const eq: GioiThieu['eq'] = {};
  const e = laRec(raw.eq) ? raw.eq : {};
  for (const s of GEAR_SLOTS) {
    const id = e[s.id];
    if (co(GEAR, id) && GEAR[id].k == s.kind) {
      eq[s.id as GearSlot] = id;
    }
  }
  const nt: GioiThieu['nt'] = {};
  const t = laRec(raw.nt) ? raw.nt : {};
  for (const [o] of NT_SLOTS) {
    const id = t[o];
    if (co(NGOAI_TRANG, id) && NGOAI_TRANG[id].o == o) {
      nt[o as NtSlot] = id;
    }
  }
  const w = laRec(raw.thu) ? raw.thu : {};
  const thu = (k: 'ky' | 'linh'): ThuId | null => {
    const id = w[k];
    return co(THU, id) && THU[id as ThuId].loai == k ? (id as ThuId) : null;
  };
  return {
    ten: ten?.ok ? ten.name : 'Đạo hữu',
    build: b.value,
    realm: Math.round(realm),
    stage: Math.round(stage),
    eq,
    nt,
    mon: MON_PHAI.some((m) => m.id === raw.mon) ? (raw.mon as string) : null,
    thu: { ky: thu('ky'), linh: thu('linh') },
  };
}

const CO_MAX = CO.yeu | CO.thien | CO.phu | CO.cuoi | CO.guc;

function docMoc(raw: unknown, t: number): Moc | null {
  if (!Array.isArray(raw) || raw.length < 5) {
    return null;
  }
  const [d, x, y, a, c] = [
    so(raw[0], 0, 6000),
    so(raw[1], 0, 4000),
    so(raw[2], 0, 4000),
    so(raw[3], -10, 10),
    so(raw[4], 0, CO_MAX),
  ];
  return d === null || x === null || y === null || a === null || c === null ? null : { t: t - d, x, y, a, co: Math.round(c) };
}

function docDong(raw: unknown, t: number): Dong | null {
  if (!Array.isArray(raw) || raw.length < 6) {
    return null;
  }
  const d = so(raw[0], 0, 6000);
  const k = so(raw[1], 0, 4);
  const a = so(raw[3], -10, 10);
  // chiêu xa nhất cũng chỉ tới chừng này; cột gió thì bay xa hơn
  const xa = k === DONG.bay ? 1600 : 420;
  const x = so(raw[4], -xa, xa);
  const y = so(raw[5], -xa, xa);
  if (d === null || k === null || a === null || x === null || y === null) {
    return null;
  }
  const v = k === DONG.chieu ? (co(SKILLS, raw[2]) && co(SKILL_CAST, raw[2]) ? raw[2] : null) : so(raw[2], 0, 9);
  return v === null
    ? null
    : { t: t - d, k: Math.round(k), v: typeof v == 'number' && k !== DONG.bay ? Math.round(v) : v, a, x, y };
}

/** Phần mốc và động tác của một lô, dùng chung cho kênh khu và kênh tổ */
export function docLo(raw: Rec): LoTin | null {
  const t = so(raw.t, 0, 1e13);
  if (t === null || !Array.isArray(raw.m) || !Array.isArray(raw.d) || raw.m.length > 40 || raw.d.length > 40) {
    return null;
  }
  return {
    t,
    moc: raw.m.map((m) => docMoc(m, t)).filter((m): m is Moc => !!m),
    dong: raw.d.map((d) => docDong(d, t)).filter((d): d is Dong => !!d),
  };
}

/** Đọc một tin nhận được. Không đúng khuôn, khác bản thì null. */
export function docTin(raw: unknown): Tin | null {
  if (!laRec(raw) || raw.v !== BAN_TIN || typeof raw.i != 'string' || !MA.test(raw.i)) {
    return null;
  }
  const id = raw.i;
  switch (raw.k) {
    case 'n': {
      const gt = docGioiThieu(raw.g);
      return gt && { k: 'n', id, hoi: raw.h === 1, gt };
    }
    case 'd': {
      const lo = docLo(raw);
      return lo && { k: 'd', id, lo };
    }
    case 'l': {
      const c = so(raw.c, 0, LOI_NOI.length - 1);
      return c === null || !Number.isInteger(raw.c) || c !== raw.c ? null : { k: 'l', id, cau: c };
    }
    case 'h':
      return typeof raw.a == 'string' && MA.test(raw.a) ? { k: 'h', id, ai: raw.a } : null;
    case 'm':
    case 'x': {
      const [a, o, y] = [raw.a, raw.o, raw.y];
      if (typeof a != 'string' || !MA.test(a) || typeof o != 'string' || !MA.test(o)) {
        return null;
      }
      return raw.k === 'm'
        ? { k: 'm', id, ai: a, to: o }
        : y === 0 || y === 1 || y === 2
          ? { k: 'x', id, ai: a, to: o, y }
          : null;
    }
    case 'r':
      return { k: 'r', id };
    default:
      return null;
  }
}
