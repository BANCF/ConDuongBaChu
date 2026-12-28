// Đồng đạo: những người chơi khác trong cùng khu (O07A, docs/55). Mỗi người có một ván dựng lại riêng (state.ts `trongVan`):
// chiêu của họ chạy đúng mã thật nên trông y như lúc tự đánh, còn sát thương, tinh ấn, rung màn chỉ nằm trong ván đó.
// Nhận tin theo lô, xếp hàng theo đồng hồ của người gửi rồi phát lại trễ một nhịp, nên mạng giật mà người vẫn đi mượt.
import { heroAttack } from '../combat/attack';
import { ringFx } from '../combat/fx';
import { releaseHeavy } from '../combat/heavy-attacks';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import type { NtSlot } from '../data/ngoai-trang';
import type { ThuId } from '../data/thu-cuoi';
import type { GearSlot } from '../data/trang-bi';
import { castNow } from '../skills/index';
import type { Build } from '../types';
import { stepFxList, stepParticles, stepShots, stepTimers } from './buoc-chung';
import { addSparks } from './effects';
import { spawnFoe } from './foes';
import { DONG, NHIP_LUOT, type Dong } from './ghi-dong';
import { clamp, dist } from './math';
import { defaultProgress } from './progress';
import { heldWeapon } from './rules';
import { game, moVanKhac, trongVan, type VanKhac } from './state';
import { laDongDoi } from './to-doi';

/** Lời giới thiệu: đủ để vẽ một người và hiện thẻ của họ */
export interface GioiThieu {
  ten: string;
  build: Build;
  realm: number;
  stage: number;
  /** món gốc đang mặc ở từng ô */
  eq: Partial<Record<GearSlot, string>>;
  /** ngoại trang đang hiện */
  nt: Partial<Record<NtSlot, string>>;
  mon: string | null;
  /** tọa kỵ và linh thú đang chọn (T59) */
  thu: { ky: ThuId | null; linh: ThuId | null };
}

/** Cờ kèm theo mỗi mốc */
export const CO = { yeu: 1, thien: 2, phu: 4, cuoi: 8, guc: 16 } as const;

/** Một mốc trên đường đi */
export interface Moc {
  t: number;
  x: number;
  y: number;
  a: number;
  co: number;
}

export interface LoTin {
  /** giờ của người gửi lúc gửi, mili giây */
  t: number;
  moc: Moc[];
  dong: Dong[];
}

export interface DongDao {
  id: string;
  gt: GioiThieu;
  van: VanKhac;
  moc: Moc[];
  dong: Dong[];
  /** giờ máy mình trừ giờ máy họ, đã kể đường truyền nhanh nhất gần đây */
  lech: number;
  /** phát lại trễ bấy nhiêu mili giây */
  tre: number;
  /** đang phát tới lúc nào, theo giờ của họ */
  dang: number;
  /** nghe tin lần cuối, giờ máy mình */
  nghe: number;
  /** câu nói đang hiện trên đầu và còn bấy lâu */
  noi: { chu: string; t: number } | null;
  /** hiện dần, mờ dần */
  hien: number;
  roi: boolean;
  /** cách mình bao xa */
  xa: number;
  /** có được dựng hình không (chỉ mấy người gần nhất) */
  gan: boolean;
  /** cùng tổ với mình (O07B) */
  doi: boolean;
  /** động tác mới nhất đã nhận, theo giờ của họ: tin tới qua cả kênh khu lẫn kênh tổ thì không diễn hai lần */
  dongT: number;
}

/** Theo dõi tối đa bấy nhiêu người, dựng hình cho bấy nhiêu người gần nhất */
export const TOI_DA = 24;
export const DUNG_HINH = 12;
/** Im lặng bấy lâu thì coi như đã rời đi */
export const IM_LANG_MS = 12_000;
/** Xa hơn chừng này thì khỏi dựng chiêu, có cũng không thấy */
const XA_CHIEU = 560;
const NOI_GIAY = 4.5;

const ds = new Map<string, DongDao>();
let coNguoi = false;
/** Người đã chọn ẩn trong lần mở game này: nhớ đạo hiệu, vì mã phiên đổi mỗi lần họ sang khu khác */
const anTen = new Set<string>();
/** mã phiên của những người đó trong khu này */
const anMa = new Set<string>();

export const dongDao = (): DongDao[] => [...ds.values()];
export const coDongDao = (id: string): boolean => ds.has(id);
export const timDongDao = (id: string): DongDao | undefined => ds.get(id);

/** Bộ khung hình nhân vật còn trống: hA tới hL */
const CHU = 'ABCDEFGHIJKL';
const trongKhung = (): string | undefined => {
  const dung = new Set(dongDao().map((o) => o.van.game.khung));
  return [...CHU].map((c) => 'h' + c).find((k) => !dung.has(k));
};

function tienTrinh(gt: GioiThieu) {
  const p = defaultProgress();
  p.realm = gt.realm;
  p.stage = gt.stage;
  // đồ chỉ để vẽ: phẩm thấp nhất nên không nội tại nào thức tỉnh
  for (const [s, b] of Object.entries(gt.eq)) {
    p.gear.eq[s as GearSlot] = { b: b!, g: 0, r: 0, af: [] };
  }
  p.nt.co = Object.values(gt.nt) as string[];
  p.nt.mac = { ...gt.nt } as Record<string, string>;
  p.mon.id = gt.mon;
  p.thu.ky = gt.thu.ky;
  p.thu.linh = gt.thu.linh;
  return p;
}

/** Có người mới, hoặc người cũ đổi đồ */
export function gapDongDao(id: string, gt: GioiThieu, bayGio: number): void {
  if (anTen.has(gt.ten)) {
    anMa.add(id);
    return;
  }
  const cu = ds.get(id);
  if (cu) {
    const g = cu.van.game;
    cu.gt = gt;
    cu.van = { ...moVanKhac(gt.build, tienTrinh(gt), g.p.x, g.p.y) };
    cu.van.game.khung = g.khung;
    cu.van.game.t = g.t;
    cu.nghe = bayGio;
    return;
  }
  if (ds.size >= TOI_DA && !laDongDoi(id)) {
    return;
  }
  ds.set(id, {
    id,
    gt,
    van: moVanKhac(gt.build, tienTrinh(gt), 0, 0),
    moc: [],
    dong: [],
    lech: Infinity,
    tre: 260,
    dang: -Infinity,
    nghe: bayGio,
    noi: null,
    hien: 0,
    roi: false,
    xa: Infinity,
    gan: false,
    doi: laDongDoi(id),
    dongT: -Infinity,
  });
}

/** Một lô mốc và động tác tới nơi. Trả về false nếu chưa biết người này là ai. */
export function nhanLo(id: string, lo: LoTin, bayGio: number): boolean {
  if (anMa.has(id)) {
    return true;
  }
  const o = ds.get(id);
  if (!o) {
    return false;
  }
  const lech = bayGio - lo.t;
  // tin nào tới nhanh nhất thì sát giờ thật nhất; chậm dần thì trôi theo từ từ. Nhảy hẳn một quãng là máy họ vừa bị treo: tính lại từ đầu.
  o.lech = lech < o.lech || lech - o.lech > 1200 ? lech : o.lech + (lech - o.lech) * 0.04;
  const cach = bayGio - o.nghe;
  if (cach < 1800) {
    o.tre += (clamp(cach * 1.15 + 80, 150, 1400) - o.tre) * 0.22;
  }
  o.nghe = bayGio;
  o.roi = false;
  const last = o.moc[o.moc.length - 1];
  for (const m of lo.moc) {
    if (!last || m.t > last.t) {
      o.moc.push(m);
    }
  }
  o.moc.sort((a, b) => a.t - b.t);
  const tu = o.dongT + 2;
  for (const d of lo.dong) {
    if (d.t > tu) {
      o.dongT = Math.max(o.dongT, d.t);
      if (d.t > o.dang) {
        o.dong.push(d);
      }
    }
  }
  o.dong.sort((a, b) => a.t - b.t);
  o.moc.splice(0, Math.max(0, o.moc.length - 60));
  o.dong.splice(0, Math.max(0, o.dong.length - 40));
  return true;
}

export function dongDaoNoi(id: string, chu: string): void {
  const o = ds.get(id);
  if (o) {
    o.noi = { chu, t: NOI_GIAY };
  }
}

export function dongDaoRoi(id: string): void {
  const o = ds.get(id);
  if (o) {
    o.roi = true;
  }
}

/** Ẩn hẳn một người cho tới khi mở lại game */
export function anDongDao(id: string): void {
  const o = ds.get(id);
  if (o) {
    anTen.add(o.gt.ten);
    anMa.add(id);
    ds.delete(id);
  }
}
/** Cho hiện lại mọi người đã ẩn */
export function hienLaiHet(): void {
  anTen.clear();
  anMa.clear();
}
export const soNguoiAn = (): number => anTen.size;

/** Sang khu khác, tắt mạng: quên hết người ở khu cũ */
export function quenDongDao(): void {
  ds.clear();
  anMa.clear();
  if (game) {
    game.others = [];
  }
}

/** Cọc vô hình đứng ở chỗ đích, để chiêu có chỗ mà trúng */
function datBia(x: number, y: number): void {
  const e = game.foes[0] ?? spawnFoe('coc', x, y);
  e.x = x;
  e.y = y;
  e.hp = e.max = 1e9;
  e.dead = false;
  e.stun = e.frozen = 0;
}

/** Dựng lại một động tác. Đang trong ván của người đó. */
function dien(d: Dong): void {
  const p = game.p;
  if (d.k == DONG.luot) {
    p.dash = { t: 0.17, a: d.a, v: 0, g: 1, x: p.x, y: p.y };
    p.swing = null;
    p.charging = null;
    for (let i = 0; i < 6; i++) {
      addSparks(p.x, p.y, '#d8d2c4', 1, 40, { a: d.a + Math.PI, up: 12, b: 1 });
    }
    return;
  }
  if (d.k == DONG.bay) {
    game.gio = { x0: p.x, y0: p.y, x1: p.x + d.x, y1: p.y + d.y, t: 0, d: +d.v };
    ringFx(p.x, p.y, 46, '#dff4ff', 0.5, 0);
    return;
  }
  p.aim = d.a;
  p.dash = null;
  p.charging = null;
  datBia(p.x + d.x, p.y + d.y);
  if (d.k == DONG.chieu) {
    castNow(String(d.v), game.foes[0]);
    return;
  }
  if (d.k == DONG.trong) {
    releaseHeavy(+d.v > 1 ? 2 : 1, d.a, game.foes[0]);
    return;
  }
  p.attackT = 0;
  p.castT = 0;
  p.step = d.v == NHIP_LUOT ? 0 : +d.v;
  p.after = d.v == NHIP_LUOT ? 1 : 0;
  p.comboWeapon = heldWeapon();
  p.last = game.t;
  heroAttack();
}

/** Chỗ đứng lúc này, nối thẳng giữa hai mốc */
function choDung(o: DongDao, dt: number): void {
  const p = game.p;
  const L = o.moc;
  while (L.length > 1 && L[1].t <= o.dang) {
    L.shift();
  }
  const m = L[0];
  if (!m) {
    return;
  }
  const n = L[1];
  const k = n && o.dang > m.t ? (o.dang - m.t) / Math.max(1, n.t - m.t) : 0;
  const x = n ? m.x + (n.x - m.x) * k : m.x;
  const y = n ? m.y + (n.y - m.y) * k : m.y;
  const dx = x - p.x;
  const dy = y - p.y;
  const d = Math.hypot(dx, dy);
  if (d > 150) {
    // dịch chuyển, hoặc vừa hiện ra
    p.x = x;
    p.y = y;
    p.moving = false;
    ringFx(x, y, 30, '#a8d4ff', 0.4, 0);
  } else {
    p.moving = !game.gio && d > dt * 9;
    if (p.moving) {
      p.ma = Math.atan2(dy, dx);
    }
    p.x = x;
    p.y = y;
  }
  p.weaponIdx = m.co & CO.phu && game.khung ? 1 : 0;
  game.cuoi = !!(m.co & CO.cuoi) && !!o.gt.thu.ky;
  if (!p.moving && !p.swing && !(p.castT > 0)) {
    p.aim = m.a;
  }
  // yêu hình theo cờ, không theo giờ của chiêu hóa hình: mạng trễ thì vẫn khớp với người kia
  p.form = m.co & CO.yeu ? Math.max(p.form, 0.4) : Math.min(p.form, 0.3);
}

export const dangThien = (o: DongDao): boolean => !!(o.moc[0]?.co & CO.thien);

/** Một nhịp trong ván của một người */
function stepMot(o: DongDao, dt: number, hien: boolean): void {
  const p = game.p;
  game.t += dt;
  stepTimers(dt);
  if (p.swing && (p.swing.t += dt) > p.swing.d) {
    p.swing = null;
  }
  if (p.dash && (p.dash.t -= dt) <= 0) {
    p.dash = null;
  }
  if (game.gio && (game.gio.t += dt) >= game.gio.d) {
    game.gio = null;
    ringFx(p.x, p.y, 50, '#dff4ff', 0.4, 0);
  }
  choDung(o, dt);
  while (o.dong.length && o.dong[0].t <= o.dang) {
    const d = o.dong.shift()!;
    // chậm quá hoặc xa quá thì bỏ: dựng lại một loạt đòn cũ chỉ làm loạn màn hình
    if (hien && o.dang - d.t < 700) {
      dien(d);
    }
  }
  const bia = game.foes[0];
  if (bia) {
    bia.reactT -= dt;
    bia.flash = 0;
  }
  stepShots(dt);
  stepFxList(dt);
  stepParticles(dt);
  game.texts.length = 0;
  game.dmgLog.length = 0;
  p.hp = p.max;
  p.flash = 0;
  // gục giữa trận thì nằm xuống, chờ người trong tổ cứu (O07B)
  p.dead = (o.moc[0]?.co ?? 0) & CO.guc ? 1 : 0;
}

/** Mỗi khung hình: phát tiếp phần của từng người. bayGio là đồng hồ mili giây của máy mình. */
export function stepDongDao(bayGio: number, dt: number, chieu = true): void {
  if (!ds.size) {
    if (coNguoi) {
      coNguoi = false;
      game.others = [];
    }
    return;
  }
  coNguoi = true;
  const minh = game.p;
  for (const o of ds.values()) {
    if (bayGio - o.nghe > IM_LANG_MS) {
      o.roi = true;
    }
    o.hien = clamp(o.hien + (o.roi ? -dt * 1.6 : o.moc.length ? dt * 2.5 : 0), 0, 1);
    if (o.roi && o.hien <= 0) {
      ds.delete(o.id);
      continue;
    }
    if (o.lech < Infinity) {
      const den = bayGio - o.lech - o.tre;
      o.dang = Math.abs(den - o.dang) > 700 ? den : o.dang + dt * 1000 + (den - o.dang) * Math.min(1, dt * 2);
    }
    if (o.noi && (o.noi.t -= dt) <= 0) {
      o.noi = null;
    }
    o.xa = dist(o.van.game.p, minh);
    o.doi = laDongDoi(o.id);
  }
  const gan = dongDao()
    .filter((o) => o.moc.length)
    .sort((a, b) => +b.doi - +a.doi || a.xa - b.xa);
  gan.forEach((o, i) => {
    const co = i < DUNG_HINH;
    if (!co) {
      o.van.game.khung = undefined;
    }
    o.gan = co;
  });
  for (const o of gan) {
    const g = o.van.game;
    if (o.gan && !g.khung) {
      g.khung = trongKhung();
    }
    // nghe nhỏ hơn tiếng của mình, xa quá thì thôi
    g.nghe = clamp(0.55 * (1 - (o.xa - 60) / 380), 0, 0.55);
    trongVan(o.van, () => stepMot(o, dt, chieu && o.gan && o.xa < XA_CHIEU));
  }
  game.others = gan.map((o) => ({ id: o.id, name: o.gt.ten, x: o.van.game.p.x, y: o.van.game.p.y, to: o.doi }));
}

/** Danh hiệu của một người, để ghi dưới tên */
export const hieuCua = (o: DongDao): { n: string; c: string } | null => {
  const d = o.gt.nt.hieu ? NGOAI_TRANG[o.gt.nt.hieu] : undefined;
  return d ? { n: d.n, c: d.c ?? '#ffc0e0' } : null;
};
