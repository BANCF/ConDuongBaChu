// Khuôn tin giữa những người trong một tổ (O07B, docs/58): báo tình hình, và lô cùng săn. Tin nào cũng do máy khác gửi tới nên phải coi là dữ liệu bẩn:
// mảng thì giới hạn số phần tử, số thì kẹp, mã con thú phải đúng mẫu, sức đòn chỉ là "gấp mấy lần công của con đó" chứ không bao giờ là số sinh lực mất.
import type { NguoiTo } from '../core/to-doi';
import { CT_MAX, SO_HE } from '../core/roi-thu';
import type { DangerZone, LoSan, TerrainTrap, TinBay, TinChet, TinDan, TinDon, TinGiao, TinThu, TinVung } from '../types';
import type { LoTin } from '../core/dong-dao';
import { BIEN_ID } from '../data/linh-trieu';
import { checkNameForm } from '../save/name';
import { BAN_TIN, MA, docLo, goiLo, laRec, so, tron } from './tin-khu';

export type TinhHinh = Omit<NguoiTo, 'id' | 'nghe'>;

export type TinTo =
  /** báo tình hình của mình; hoi: xin mọi người báo lại */
  | { k: 't'; id: string; hoi: boolean; n: TinhHinh }
  /** lô đi lại và cùng săn, chỉ gửi khi có đồng đội cùng khu */
  | { k: 's'; id: string; phien: string; hp: number; lo: LoTin; san: LoSan }
  | { k: 'r'; id: string };

/** Mã con thú: bãi#số, kèm lượt kỳ ngộ ở đầu hoặc sói của Bạch Hổ ở cuối */
const MA_THU = /^(?:kn\d{1,12}\.(?:\d|g|v)-\d{1,2}:[a-z][a-z0-9_]{1,39}|[a-z][a-z0-9_]{1,39}#\d{1,2}(?::soi[01])?)$/;
const MA_KHU = /^[a-z0-9_]{0,40}$/;
const VUNG: DangerZone['kind'][] = ['circle', 'fan', 'line', 'ring_gap', 'vanh'];
const BAY: TerrainTrap['k'][] = ['doc', 'lun', 'loc', 'lua', 'ho', 'trieu', 'to'];
/** Đòn mạnh nhất ngoài thế giới chung gấp chừng này công của con thú */
export const CONG_MAX = 1.6;

export const goiTinhHinh = (id: string, n: TinhHinh, hoi: boolean): unknown => ({
  v: BAN_TIN,
  k: 't',
  i: id,
  h: hoi ? 1 : 0,
  n: n.ten,
  r: n.realm,
  s: n.stage,
  z: n.khu,
  p: n.phien,
  x: Math.round(n.x),
  y: Math.round(n.y),
  m: tron(n.hp, 100),
  g: (n.guc ? 1 : 0) + (n.the ? 2 : 0),
  l: n.lau,
});
export const goiRoiTo = (id: string): unknown => ({ v: BAN_TIN, k: 'r', i: id });

/** Lô cùng săn: mỗi con thú, mỗi đòn là một mảng số cho ngắn, thứ tự ở các hàm đọc bên dưới */
export function goiSanChung(id: string, phien: string, hp: number, lo: LoTin, s: LoSan): unknown {
  return {
    ...(goiLo(id, lo) as object),
    k: 's',
    p: phien,
    h: tron(hp, 100),
    n: s.so,
    g: s.nghi ? 1 : 0,
    x: s.xong,
    q: s.quai.map((q) => [
      q.ma,
      tron(q.x, 10),
      tron(q.y, 10),
      tron(q.a, 100),
      tron(q.hp, 1e5),
      q.co,
      q.bac,
      q.an,
      q.goc,
      ...(q.bien ? [q.bien] : []),
    ]),
    o: s.don.map((d) => [
      d.ma,
      tron(d.d, 1e5),
      Math.round(d.kx),
      Math.round(d.ky),
      tron(d.stun, 100),
      tron(d.slow, 100),
      tron(d.sunder, 100),
      tron(d.frozen, 100),
      d.an,
      ...(d.keo ? [Math.round(d.keo[0]), Math.round(d.keo[1]), tron(d.keo[2], 100)] : []),
    ]),
    u: s.vung.map((v) => [
      v.ma,
      VUNG.indexOf(v.kind),
      Math.round(v.lui),
      tron(v.bao, 100),
      tron(v.cong, 100),
      Math.round(v.x),
      Math.round(v.y),
      Math.round(v.r),
      ...[v.a, v.arc].map((q) => (q === undefined ? null : tron(q, 1000))),
      ...[v.len, v.halfW, v.innerR].map((q) => (q === undefined ? null : Math.round(q))),
    ]),
    b: s.dan.map((d) => [
      d.ma,
      Math.round(d.lui),
      Math.round(d.x),
      Math.round(d.y),
      Math.round(d.v),
      tron(d.l, 100),
      tron(d.r, 10),
      tron(d.cong, 100),
      d.k == 'fire' ? 0 : 1,
      d.goc.map((g) => tron(g, 1000)),
    ]),
    y: s.bay.map((b) => [Math.round(b.lui), BAY.indexOf(b.k), Math.round(b.x), Math.round(b.y), Math.round(b.r), tron(b.l, 10)]),
    c: s.chet.map((c) => [c.ma, c.chia]),
    j: s.giao.map((g) => [g.ma, g.cho, tron(g.hp, 1e5), g.bac, tron(g.n, 100), g.goi ? 1 : 0]),
    e: s.cuu && [s.cuu[0], tron(s.cuu[1], 100)],
    w: s.cot,
  };
}

/** Đọc một mảng số theo các cặp trần sàn; thiếu hay hỏng một số là bỏ cả phần tử */
function docSo(raw: unknown[], tu: number, tran: [number, number][]): number[] | null {
  const out: number[] = [];
  for (let i = 0; i < tran.length; i++) {
    const v = so(raw[tu + i], ...tran[i]);
    if (v === null) {
      return null;
    }
    out.push(v);
  }
  return out;
}

const laMaThu = (v: unknown): v is string => typeof v == 'string' && MA_THU.test(v);
const laMa = (v: unknown): v is string => typeof v == 'string' && MA.test(v);
const CHO: [number, number] = [0, 4000];
const GOC: [number, number] = [-10, 10];
const LUI: [number, number] = [0, 6000];

/** Đọc cả danh sách: dài quá trần thì bỏ hết, phần tử nào hỏng thì bỏ phần tử đó */
function docDs<T>(raw: unknown, tran: number, doc: (q: unknown[]) => T | null): T[] {
  return Array.isArray(raw) && raw.length <= tran
    ? raw.map((q) => (Array.isArray(q) ? doc(q) : null)).filter((q): q is NonNullable<typeof q> => q !== null)
    : [];
}

function docThu(q: unknown[]): TinThu | null {
  const n = docSo(q, 1, [CHO, CHO, GOC, [0, 1], [0, CT_MAX], [1, 3], [-1, SO_HE - 1], [-1, 7]]);
  if (!n || !laMaThu(q[0])) {
    return null;
  }
  const [x, y, a, hp, ...m] = n;
  const [co, bac, an, goc] = m.map(Math.round);
  const bien = Math.round(so(q[9], 0, BIEN_ID.length) ?? 0);
  return { ma: q[0], x, y, a, hp, co, bac, an, goc, ...(bien ? { bien } : {}) };
}

function docDon(q: unknown[]): TinDon | null {
  const n = docSo(q, 1, [
    [0, 1],
    [-600, 600],
    [-600, 600],
    [0, 4],
    [0, 8],
    [0, 12],
    [0, 4],
    [-2, SO_HE - 1],
  ]);
  if (!n || !laMaThu(q[0])) {
    return null;
  }
  const keo = q.length > 9 ? docSo(q, 9, [CHO, CHO, [0, 1.5]]) : null;
  return {
    ma: q[0],
    d: n[0],
    kx: n[1],
    ky: n[2],
    stun: n[3],
    slow: n[4],
    sunder: n[5],
    frozen: n[6],
    an: Math.round(n[7]),
    keo: keo ? [keo[0], keo[1], keo[2]] : undefined,
  };
}

function docVung(q: unknown[]): TinVung | null {
  const n = docSo(q, 1, [[0, VUNG.length - 1], LUI, [0.2, 5], [0, CONG_MAX], CHO, CHO, [4, 420]]);
  if (!n || !laMaThu(q[0]) || !Number.isInteger(n[0])) {
    return null;
  }
  const them = (i: number, lo: number, hi: number) => (q[i] === null ? undefined : (so(q[i], lo, hi) ?? undefined));
  return {
    ma: q[0],
    kind: VUNG[n[0]],
    lui: n[1],
    bao: n[2],
    cong: n[3],
    x: n[4],
    y: n[5],
    r: n[6],
    a: them(8, -10, 10),
    arc: them(9, 0, Math.PI),
    len: them(10, 0, 900),
    halfW: them(11, 0, 160),
    innerR: them(12, 0, 400),
  };
}

function docDan(q: unknown[]): TinDan | null {
  const n = docSo(q, 1, [LUI, CHO, CHO, [20, 600], [0.1, 6], [1, 30], [0, CONG_MAX], [0, 1]]);
  const goc = Array.isArray(q[9]) && q[9].length <= 30 ? q[9].map((g) => so(g, ...GOC)) : null;
  if (!n || !laMaThu(q[0]) || !goc || goc.some((g) => g === null)) {
    return null;
  }
  const [lui, x, y, v, l, r, cong, k] = n;
  return { ma: q[0], lui, x, y, v, l, r, cong, k: k ? 'stone' : 'fire', goc: goc as number[] };
}

function docBay(q: unknown[]): TinBay | null {
  const n = docSo(q, 0, [LUI, [0, BAY.length - 1], CHO, CHO, [4, 160], [0, 15]]);
  return n && Number.isInteger(n[1]) ? { lui: n[0], k: BAY[n[1]], x: n[2], y: n[3], r: n[4], l: n[5] } : null;
}

const docChet = (q: unknown[]): TinChet | null =>
  laMaThu(q[0]) && Array.isArray(q[1]) && q[1].length <= 8 && q[1].every(laMa) ? { ma: q[0], chia: q[1] } : null;

function docGiao(q: unknown[]): TinGiao | null {
  const n = docSo(q, 2, [
    [0, 1],
    [1, 3],
    [-99, 99],
    [0, 1],
  ]);
  return n && laMaThu(q[0]) && laMa(q[1])
    ? { ma: q[0], cho: q[1], hp: n[0], bac: Math.round(n[1]), n: n[2], goi: n[3] > 0 }
    : null;
}

function docSan(raw: Record<string, unknown>): LoSan | null {
  const n = so(raw.n, 1, 1e9);
  if (n === null) {
    return null;
  }
  const c = Array.isArray(raw.e) ? raw.e : [];
  const k = so(c[1], 0, 1);
  return {
    so: Math.round(n),
    nghi: raw.g === 1,
    xong: docDs(raw.x, 8, (q): [string, number] | null => {
      const l = so(q[1], 0, 1e9);
      return laMa(q[0]) && l !== null ? [q[0], l] : null;
    }),
    quai: docDs(raw.q, 24, docThu),
    don: docDs(raw.o, 48, docDon),
    vung: docDs(raw.u, 40, docVung),
    dan: docDs(raw.b, 40, docDan),
    bay: docDs(raw.y, 40, docBay),
    chet: docDs(raw.c, 40, docChet),
    giao: docDs(raw.j, 24, docGiao),
    cuu: laMa(c[0]) && k !== null ? [c[0], k] : null,
    cot: Math.round(so(raw.w, 0, 0xffff) ?? 0),
  };
}

function docTinhHinh(raw: Record<string, unknown>): TinhHinh | null {
  const ten = typeof raw.n == 'string' && raw.n.length <= 40 ? checkNameForm(raw.n) : null;
  const n = docSo([raw.r, raw.s, raw.x, raw.y, raw.m, raw.l], 0, [[1, 8], [1, 4], CHO, CHO, [0, 1], [0, 1e13]]);
  const coKhu = typeof raw.z == 'string' && MA_KHU.test(raw.z);
  if (!n || !coKhu || !(raw.p === '' || laMa(raw.p))) {
    return null;
  }
  const g = Math.round(so(raw.g, 0, 3) ?? 0);
  return {
    ten: ten?.ok ? ten.name : 'Đạo hữu',
    realm: Math.round(n[0]),
    stage: Math.round(n[1]),
    the: !!(g & 2),
    khu: raw.z as string,
    phien: raw.p,
    x: n[2],
    y: n[3],
    hp: n[4],
    guc: !!(g & 1),
    lau: n[5],
  };
}

/** Đọc một tin của tổ. Không đúng khuôn, khác bản thì null. */
export function docTinTo(raw: unknown): TinTo | null {
  if (!laRec(raw) || raw.v !== BAN_TIN || !laMa(raw.i)) {
    return null;
  }
  const id = raw.i;
  if (raw.k === 'r') {
    return { k: 'r', id };
  }
  if (raw.k === 't') {
    const n = docTinhHinh(raw);
    return n && { k: 't', id, hoi: raw.h === 1, n };
  }
  if (raw.k === 's' && laMa(raw.p)) {
    const lo = docLo(raw);
    const san = docSan(raw);
    const hp = so(raw.h, 0, 1);
    return lo && san && hp !== null ? { k: 's', id, phien: raw.p, hp, lo, san } : null;
  }
  return null;
}
