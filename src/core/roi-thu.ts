// Con thú do đồng đội giữ (O07B, docs/58): máy họ chạy trí khôn của nó, máy mình chỉ dựng lại chỗ đứng, dáng, máu theo tin, và ghi phần mình đánh để gửi đi.
// Trúng đòn hay không thì máy mình tự xét theo cái mình thấy: né khỏi con thú trên màn hình mình là không trúng.
import { clawFx } from '../combat/fx';
import { ELEMENTS } from '../data/elements';
import type { ElementId, Foe, MocThu, RoiThu, TinDon, TinThu } from '../types';
import { BACH_HO_CHARGE_HALF_W } from './bach-ho';
import { hurtHero } from './damage';
import { dienGiaiDoan, huyVung, laTrum } from './dien-lai';
import { timDongDao } from './dong-dao';
import { addSparks } from './effects';
import { vachLao } from './foes';
import { keoVaoGiua } from './linh-thu';
import { clamp, dist } from './math';
import { game } from './state';
import { capBossRawAt } from './vung-do';

/** Cờ báo kèm mỗi mốc. Từ bit 12 trở lên là giai đoạn của trùm. */
export const CT = {
  da: 1,
  nham: 2,
  lao: 4,
  danh: 8,
  choang: 16,
  cham: 32,
  bang: 64,
  pha: 128,
  cho: 256,
  lui: 512,
  lan: 1024,
  bat: 2048,
  hut: 4096,
  bac: 13,
} as const;
export const CT_MAX = (4 << CT.bac) - 1;

const HE = Object.keys(ELEMENTS) as ElementId[];
export const SO_HE = HE.length;
export const TT = ['stun', 'slow', 'sunder', 'frozen'] as const;
/** Vừa tự gây trạng thái thì còn tin máy mình bấy nhiêu giây: tin đi rồi mới về */
const TIN_MINH = 0.8;
/** Lệch xa hơn chừng này thì khỏi trượt tới, hiện lại ở chỗ mới */
const XA_HIEN_LAI = 190;

export const anCua = (e: Foe): number => (e.mark ? HE.indexOf(e.mark.el) : -1);

export function datAn(e: Foe, an: number): void {
  e.mark = an < 0 || !HE[an] ? null : { el: HE[an], t: 4 };
}

/** Phần còn lại sau khi trừ những đòn mình đã đánh mà người giữ chưa kịp tính */
const chuaTinh = (r: RoiThu): number => r.cho.reduce((s, [d]) => s + d, r.d);

export function capMau(e: Foe): void {
  const r = e.roi!;
  const moi = Math.max(1, (r.hp - chuaTinh(r)) * e.max);
  if (moi < e.hp - e.max * 0.004) {
    // người khác vừa đánh trúng nó
    e.flash = Math.max(e.flash, 0.08);
  }
  e.hp = Math.min(e.max, moi);
}

/** Từ nay con thú này do `chu` giữ */
export function theoTin(e: Foe, chu: string, gio: number, hp: number, bu = 0): void {
  const cu = e.roi;
  e.chu = chu;
  e.roi = {
    moc: [],
    nghe: gio,
    hp,
    bac: e.phase ?? 1,
    lx: NaN,
    ly: 0,
    co: 0,
    cho: [],
    // đòn đã gửi cho người giữ cũ mà chưa tính thì gửi lại cho người giữ mới
    d: bu + (cu ? chuaTinh(cu) : 0),
    kx: cu?.kx ?? 0,
    ky: cu?.ky ?? 0,
    gay: cu?.gay ?? {},
    an: anCua(e),
    bong: { stun: e.stun, slow: e.slow, sunder: e.sunder, frozen: e.frozen },
    tin: 0,
    ngoai: cu?.ngoai,
  };
  e.vx = e.vy = 0;
  e.pull = undefined;
  e.retreat = false;
  e.waitChase = false;
  e.st = 'go';
  e.t = 0;
  e.thu = undefined;
  if (e.fightGen !== undefined) {
    e.fightGen++;
  }
  huyVung(e);
}

/** Thôi dựng theo tin, con thú lại do máy mình chạy */
export function thoiTheo(e: Foe): void {
  e.chu = undefined;
  e.roi = undefined;
  e.mo = undefined;
  e.st = 'go';
  e.t = 0.8;
  e.stun = 0;
  e.hideT = 0;
  e.pullT = 0;
  e.retreat = false;
  e.waitChase = false;
  huyVung(e);
}

/** Tin mới về con thú: máu và ấn tính ngay, chỗ đứng và dáng thì phát theo giờ của người giữ */
export function nhanMoc(e: Foe, t: number, q: TinThu, gio: number, xong: number): void {
  const r = e.roi!;
  r.nghe = gio;
  r.hp = q.hp;
  r.cho = r.cho.filter(([, lo]) => lo > xong);
  capMau(e);
  if (game.t > r.tin) {
    if (q.an !== r.an) {
      datAn(e, q.an);
      r.an = q.an;
    } else if (e.mark) {
      e.mark.t = Math.max(e.mark.t, 1);
    }
  }
  const cuoi = r.moc[r.moc.length - 1];
  if (!cuoi || t > cuoi.t) {
    r.moc.push({ t, x: q.x, y: q.y, a: q.a, co: q.co | (q.bac << CT.bac) });
    r.moc.splice(0, Math.max(0, r.moc.length - 30));
  }
}

/** Có phần nào mình vừa đánh mà chưa gửi không */
export const coDon = (r: RoiThu): boolean =>
  r.d > 0 || Math.abs(r.kx) + Math.abs(r.ky) >= 4 || r.anMoi !== undefined || !!r.keo || TT.some((k) => r.gay[k]);

/** Rút phần mình vừa đánh để gửi đi trong lô thứ `lo`; không có gì thì null */
export function rutDon(e: Foe, lo: number): TinDon | null {
  const r = e.roi!;
  const g = r.gay;
  const an = r.anMoi ?? -2;
  if (!coDon(r)) {
    return null;
  }
  const d: TinDon = {
    ma: e.ma!,
    d: r.d,
    kx: clamp(r.kx, -600, 600),
    ky: clamp(r.ky, -600, 600),
    stun: g.stun ?? 0,
    slow: g.slow ?? 0,
    sunder: g.sunder ?? 0,
    frozen: g.frozen ?? 0,
    an,
    keo: r.keo,
  };
  if (r.d > 0) {
    r.cho.push([r.d, lo]);
  }
  Object.assign(r, { d: 0, kx: 0, ky: 0, gay: {}, anMoi: undefined, keo: undefined });
  return d;
}

/** Bước vừa rồi mình có đẩy, làm choáng, đóng ấn nó không */
function gomPhanMinh(e: Foe, r: RoiThu, dt: number): void {
  if (e.vx || e.vy) {
    r.kx += e.vx;
    r.ky += e.vy;
    // giật nhẹ ngay tại chỗ, còn lùi thật thì chờ người giữ báo về
    r.lx += e.vx * 0.05;
    r.ly += e.vy * 0.05;
    e.vx = e.vy = 0;
  }
  for (const k of TT) {
    if (e[k] > r.bong[k] + 0.01) {
      r.gay[k] = Math.max(r.gay[k] ?? 0, e[k]);
      r.tin = game.t + TIN_MINH;
    }
  }
  const an = anCua(e);
  if (an !== r.an) {
    // ấn tự tan vì hết giờ thì không phải mình nổ nó
    if (an >= 0 || (r.anHan ?? 0) > dt * 2) {
      r.anMoi = an;
      r.tin = game.t + TIN_MINH;
    }
    r.an = an;
  }
  if (e.pull) {
    if ((r.keoHan ?? 0) <= game.t) {
      r.keo = [e.pull.x, e.pull.y, e.pull.t];
      r.keoHan = game.t + e.pull.t;
    }
    r.lx += (e.pull.x - e.x) * Math.min(1, dt * 6);
    r.ly += (e.pull.y - e.y) * Math.min(1, dt * 6);
    if ((e.pull.t -= dt) <= 0) {
      e.pull = undefined;
    }
  }
}

/** Đổi dáng khi bước sang mốc mới */
function doiDang(e: Foe, r: RoiThu, m: MocThu): void {
  const cu = r.co;
  const co = m.co;
  r.co = co;
  const moi = (c: number) => !!(co & c) && !(cu & c);
  const bac = co >> CT.bac;
  if (bac > r.bac) {
    dienGiaiDoan(e, bac);
  }
  r.bac = bac;
  if (e.phase !== undefined) {
    e.phase = bac;
  }
  e.rg = bac > 1 ? 1 : 0;
  if (moi(CT.da)) {
    e.t = 0.8;
    if (e.k == 'da' && !laTrum(e)) {
      e.a = m.a;
      vachLao(e);
    }
  }
  if (moi(CT.lao)) {
    e.t = 0.6;
    e.hit = 0;
  }
  if (moi(CT.danh)) {
    e.strikeT = 0.3;
    if (e.k == 'truc' && !laTrum(e)) {
      clawFx(m.a, 1, '#ffb0a0', e, 16);
    }
  }
  e.st = co & CT.lao ? 'run' : co & CT.nham ? 'aim' : co & CT.da ? 'win' : 'go';
}

/** Trạng thái kéo dài thì giữ sáng tới khi tin báo hết */
function giuTrangThai(e: Foe, r: RoiThu): void {
  const co = r.co;
  const keep = (k: 'stun' | 'slow' | 'frozen' | 'sunder', c: number) => {
    if (co & c) {
      e[k] = Math.max(e[k], 0.15);
    } else if (game.t > r.tin) {
      e[k] = 0;
    }
  };
  keep('stun', CT.choang);
  keep('slow', CT.cham);
  keep('frozen', CT.bang);
  keep('sunder', CT.pha);
  e.invulnT = co & CT.bat ? 0.15 : 0;
  e.hideT = co & CT.lan ? 0.15 : 0;
  e.pullT = co & CT.hut ? 0.15 : 0;
  e.waitChase = !!(co & CT.cho);
  e.retreat = !!(co & CT.lui);
}

/** Đang húc thẳng thì chạm vào là trúng, theo chỗ mình thấy nó */
function vaCham(e: Foe): void {
  const p = game.p;
  if (e.st != 'run' || e.hit) {
    return;
  }
  if (e.loai === 'bach_ho') {
    if (dist(e, p) < BACH_HO_CHARGE_HALF_W) {
      e.hit = 1;
      hurtHero(capBossRawAt(e.at * 1.1));
    }
  } else if (e.k == 'da' && !laTrum(e) && dist(e, p) < e.r + 12) {
    e.hit = 1;
    hurtHero(e.at);
  }
}

/** Một bước của con thú do đồng đội giữ. foes.ts đã đếm giờ cháy, độc, chậm trước khi gọi. */
export function stepRoi(e: Foe, dt: number): void {
  const r = e.roi!;
  gomPhanMinh(e, r, dt);
  e.stun = Math.max(0, e.stun - dt);
  e.t -= dt;
  const o = timDongDao(e.chu!);
  const L = r.moc;
  const dang = o?.dang ?? Infinity;
  while (L.length > 1 && L[1].t <= dang) {
    L.shift();
    doiDang(e, r, L[0]);
  }
  const m = L[0];
  if (m) {
    const n = L[1];
    const k = n && dang > m.t ? (dang - m.t) / Math.max(1, n.t - m.t) : 0;
    const x = n ? m.x + (n.x - m.x) * k : m.x;
    const y = n ? m.y + (n.y - m.y) * k : m.y;
    if (Number.isNaN(r.lx)) {
      // vừa nhận con này: từ chỗ cũ trượt tới chỗ thật, xa quá thì hiện dần ở chỗ thật
      const xa = Math.hypot(e.x - x, e.y - y) > XA_HIEN_LAI;
      r.lx = xa ? 0 : e.x - x;
      r.ly = xa ? 0 : e.y - y;
      e.mo = xa ? 0 : e.mo;
      doiDang(e, r, m);
    }
    const g = Math.exp(-dt * 5);
    r.lx *= g;
    r.ly *= g;
    const cx = e.x;
    const cy = e.y;
    e.x = x + r.lx;
    e.y = y + r.ly;
    e.a = m.a;
    e.ph += dt * (Math.hypot(e.x - cx, e.y - cy) > dt * 8 ? 1 : 0.4);
    if (e.st == 'run' && !laTrum(e)) {
      addSparks(e.x, e.y + 4, '#b8a98c', 2, 36, { up: 20, b: 1 });
    }
    giuTrangThai(e, r);
    if ((e.pullT ?? 0) > 0) {
      keoVaoGiua(e, dt);
    }
    vaCham(e);
  } else {
    if (Number.isNaN(r.lx)) {
      e.ph += dt * 0.4;
    }
  }
  if (e.mo !== undefined && (e.mo += dt * 4) >= 1) {
    e.mo = undefined;
  }
  // vừa đánh nó thì mình đang trong trận; còn lại chỉ là người xem
  e.aggro = game.t - (e.hitByPlayerT ?? -99) < 5;
  for (const k of TT) {
    r.bong[k] = e[k];
  }
  r.anHan = e.mark?.t ?? 0;
}
