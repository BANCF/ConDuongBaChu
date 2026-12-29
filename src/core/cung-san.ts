// Cùng săn (O07B, docs/58): ai bị đuổi thì máy người đó giữ con thú và chạy trí khôn của nó như chơi một mình, máy đồng đội dựng lại theo tin (roi-thu.ts).
// File này lo việc giữ, nhường, giao, nhả; đóng gói phần của mình vào lô tin và đọc phần của người khác. Khuôn tin và kiểm dữ liệu bẩn ở net/tin-to.ts.
import { TO_THU } from '../data/to-doi';
import type { DangerZone, Foe, LoSan, Point, TinBay, TinChet, TinDan, TinDon, TinGiao, TinThu, TinVung } from '../types';
import { resetBachHoFight, soiCua, vetCot, voCotTheoTin } from './bach-ho';
import { doiBien, soBien } from './bien-di';
import { datCuu, dangCuu } from './cuu';
import { killFoe } from './damage';
import { dienBay, dienDan, dienVung } from './dien-lai';
import { timDongDao, type DongDao } from './dong-dao';
import { thuKyNgo } from './ky-ngo';
import { veBai } from './foes';
import { angleTo, clamp, dist } from './math';
import { inSafeZone, startRetreat, thaTheoMa } from './packs';
import { CT, TT, anCua, capMau, coDon, datAn, nhanMoc, rutDon, theoTin, thoiTheo } from './roi-thu';
import { isBangHoiSinh } from './hoi-sinh';
import { game } from './state';
import { aiDuocChia, choMoi, dangGuc, doiCungKhu, phanChia } from './to-doi';
import { world } from './world';

/** Mỗi lô báo nhiều nhất bấy nhiêu con */
const GIU_TOI_DA = 20;
/** Mỗi quãng này soát một lần xem có nên giao con nào, con nào mất người giữ */
const SOAT_MS = 250;
/** Giao xong thì bấy lâu mới giao tiếp */
const GIAO_MS = 3000;
/** Im bấy lâu thì coi như người giữ đã bỏ con thú: tin của họ vẫn tới mà không nhắc con này, và khi họ im hẳn */
const BO_MS = 1200;
const IM_MS = 2600;
/** Con thú vừa chết thì tin cũ về nó còn bay tới trong chừng này */
const CHAN_MS = 3000;
const CHAN_KN_MS = 60_000;

/** Mã phiên của mình trong khu này, '' là chưa nối với tổ */
let minh = '';
/** Đồng hồ lớp mạng, mili giây; chạy cả khi game tạm dừng */
let gio = 0;
let so = 0;
let soatLuc = 0;
let vanT = 0;
let vanLuc = 0;
/** Vừa từ thẻ khác quay lại: chưa chắc mình còn giữ con nào */
let nghiToi = 0;
const daNhan = new Map<string, number>();
/** Sổ của những con mình đang giữ: nhận lại từ ai, lúc bắt đầu giữ còn bao nhiêu phần sinh lực, lô nào đã báo còn bao nhiêu */
const soGiu = new Map<string, { goc: string; phan: number; bao: [number, number][] }>();
const ngheLo = new Map<string, number>();
const chan = new Map<string, number>();
let chet: { tin: TinChet; lan: number }[] = [];
let giao: { tin: TinGiao; lan: number }[] = [];
/** Vừa thôi giữ một con: gửi ngay một lô không có nó để đồng đội biết */
let thoiGiu = false;
let hang: { tu: string; t: number; f: (tre: number) => void }[] = [];

export const phienMinh = (): string => minh;

/** Vào khu với tổ: bắt đầu báo và nghe */
export function moSan(phien: string): void {
  dongSan();
  minh = phien;
  for (const [ma, q] of soGiu) {
    const e = theoMa(ma);
    if (!e || !dangGiu(e) || e.hp / e.max > q.phan) {
      soGiu.delete(ma);
    }
  }
}

/** Rời tổ, rời khu, mất mạng: con nào người khác đang giữ thì trả về máy mình */
export function dongSan(): void {
  if (minh && game?.foes) {
    for (const e of game.foes) {
      if (e.chu) {
        nhaThu(e);
      } else if (dangGiu(e)) {
        // tới đây thì cả tổ đều biết nó còn bấy nhiêu; nối lại được thì chỉ gửi bù phần đánh từ lúc này
        soGiu.set(e.ma!, { goc: '', phan: e.hp / e.max, bao: [] });
      }
    }
  }
  minh = '';
  so = 0;
  daNhan.clear();
  ngheLo.clear();
  chan.clear();
  chet = [];
  giao = [];
  hang = [];
}

const theoMa = (ma: string): Foe | undefined => game.foes.find((e) => !e.dead && e.ma === ma);
/** Máy mình đang chạy con này và nó đang đuổi mình, hoặc đang bỏ về */
const dangGiu = (e: Foe): boolean => !e.chu && !!e.ma && !e.dead && !!(e.aggro || e.retreat);
export const daChet = (ma: string): boolean => (chan.get(ma) ?? 0) > gio;

// ===== Giao và nhả =====

/** Đồng đội nhận được con thú này lúc nó đang đứng đây */
function nhanDuoc(o: DongDao, e: Foe): boolean {
  if (dangGuc(o) || inSafeZone(choMoi(o), world.zone)) {
    return false;
  }
  const vong = e.k == 'boss' && world.zone?.spots.find((s) => s.id === 'vong_tram');
  return vong ? dist(choMoi(o), vong) <= vong.r : dist(choMoi(o), e) <= TO_THU.xa;
}

function giaoCho(e: Foe, o: DongDao): void {
  const tin = { ma: e.ma!, cho: o.id, hp: e.hp / e.max, bac: bacCua(e), n: e.n ?? 0, goi: !!e.summonedWolves };
  giao.push({ tin, lan: 2 });
  soGiu.delete(e.ma!);
  theoTin(e, o.id, gio, tin.hp);
}

/** Mình không đánh tiếp được: giao con thú cho đồng đội gần đó. Không ai nhận thì false. */
export function nhuongThu(e: Foe): boolean {
  if (!minh || !e.ma || e.chu) {
    return false;
  }
  const thu = (o: DongDao) => e.thu?.[o.id] ?? 0;
  const ai = doiCungKhu()
    .filter((o) => nhanDuoc(o, e) && (thu(o) > 0 || e.k == 'boss' || dist(choMoi(o), e) < 130))
    .sort((a, b) => thu(b) - thu(a) || dist(choMoi(a), e) - dist(choMoi(b), e))[0];
  if (!ai) {
    return false;
  }
  giaoCho(e, ai);
  return true;
}

/** Thù tính bằng sát thương; tu '' là mình */
export function themThu(e: Foe, tu: string, d: number): void {
  if (minh && e.ma && !e.chu) {
    e.thu ??= { '': e.max * 0.02 };
    e.thu[tu] = (e.thu[tu] ?? 0) + d;
  }
}

/** Người giữ đã đi hoặc im hơi: mình đang đánh nó thì giữ tiếp, không thì nó về bãi. toi: họ đã đưa nó về tới nơi rồi mới thôi báo. */
function nhaThu(e: Foe, toi = false): void {
  const goc = e.chu ?? '';
  const ngoai = e.roi?.ngoai;
  const lui = !!((e.roi?.co ?? 0) & CT.lui);
  const phan = e.hp / e.max;
  thoiTheo(e);
  const p = game.p;
  const vong = e.k == 'boss' && world.zone?.spots.find((s) => s.id === 'vong_tram');
  const danh = game.t - (e.hitByPlayerT ?? -99) < 6 && dist(e, p) < TO_THU.xa + 30;
  if (!lui && !game.guc && !isBangHoiSinh() && !inSafeZone(p, world.zone) && (vong ? dist(p, vong) <= vong.r : danh)) {
    giuTiep(e, phan, goc);
    return;
  }
  e.aggro = false;
  if (ngoai) {
    // tan đi, không tính là bị hạ
    e.hp = Math.max(1, e.hp);
    e.dead = true;
  } else if (e.fightGen !== undefined) {
    resetBachHoFight(e);
  } else if (toi && lui) {
    // cho nó chạy về lần nữa thì máy mình lại báo, máy kia lại theo, chuyền nhau không dứt
    if (dist(e, e.home) > 90) {
      Object.assign(e, { x: e.home.x, y: e.home.y });
    }
    veBai(e);
  } else {
    startRetreat(e);
  }
}

function giuTiep(e: Foe, phan: number, goc: string): void {
  soGiu.set(e.ma!, { goc, phan, bao: [] });
  e.aggro = true;
  e.hitByPlayerT = game.t;
  e.thu = { '': e.max * 0.05 };
  e.giaoLuc = gio;
  if (e.fightGen !== undefined) {
    e.fightGen++;
    e.t = 1;
  }
}

const bacCua = (e: Foe): number => clamp(e.phase ?? (e.rg ? 2 : 1), 1, 3);

/** Có tin về một con mình chưa có: dựng nó ra */
function dungThu(ma: string, at: Point): Foe | null {
  const e = ma.startsWith('kn') ? thuKyNgo(ma, at) : ma.includes(':soi') ? soiCua(ma, at) : thaTheoMa(ma, at);
  if (e) {
    e.born = 0;
  }
  return e;
}

/** Mình nhường con này cho người kia: phần mình đã đánh mà họ chưa biết. noi: họ nhận nó từ mình nên biết tới lô `xong`; không thì họ kéo riêng, chưa biết gì. */
function chuaBiet(e: Foe, noi: boolean, xong: number): number {
  const q = soGiu.get(e.ma!);
  const bao = noi ? q?.bao.filter(([l]) => l <= xong).pop()?.[1] : undefined;
  return Math.max(0, (bao ?? q?.phan ?? 1) - e.hp / e.max);
}

/** Hai máy cùng giữ một con: máy nào mã phiên nhỏ hơn thì giữ, trừ khi máy đó vừa bị treo */
const nenNhuong = (tu: string, nghi: boolean): boolean => (nghi ? false : gio < nghiToi || tu < minh);

/** Soát bốn lần mỗi giây */
function soat(dung: boolean): void {
  for (const e of game.foes) {
    if (e.dead) {
      continue;
    }
    const r = e.roi;
    if (e.chu && r) {
      const im = gio - r.nghe;
      const lo = gio - (ngheLo.get(e.chu) ?? -1e9);
      // vẫn nghe tin của họ mà không nhắc tới con này nữa
      const thoi = lo < im - 80;
      if (r.co & CT.lui && thoi && timDongDao(e.chu)) {
        nhaThu(e, true);
      } else if (!timDongDao(e.chu) || im > IM_MS || (im > BO_MS && thoi && lo < 600)) {
        nhaThu(e);
      }
      continue;
    }
    if (!dangGiu(e) || e.retreat || e.born > 0) {
      continue;
    }
    const thu = e.thu;
    if (thu) {
      for (const k in thu) {
        thu[k] *= 0.985;
      }
    }
    if (dung || game.guc || isBangHoiSinh() || game.over) {
      nhuongThu(e);
      continue;
    }
    if (!thu || e.st != 'go' || (e.invulnT ?? 0) > 0 || gio - (e.giaoLuc ?? -1e9) < GIAO_MS) {
      continue;
    }
    const nguong = (thu[''] ?? 0) * TO_THU.hon + e.max * 0.02;
    const ai = doiCungKhu()
      .filter((o) => (thu[o.id] ?? 0) > nguong && nhanDuoc(o, e))
      .sort((a, b) => thu[b.id] - thu[a.id])[0];
    if (ai) {
      giaoCho(e, ai);
    }
  }
  for (const [m, t] of chan) {
    if (t <= gio) {
      chan.delete(m);
    }
  }
  for (const m of soGiu.keys()) {
    const e = theoMa(m);
    if (!e || !dangGiu(e)) {
      soGiu.delete(m);
      thoiGiu = true;
    }
  }
}

/** Lớp mạng gọi mỗi khung hình, kể cả khi game tạm dừng. treo: thẻ này vừa bị trình duyệt cho ngủ. */
export function tickSan(bayGio: number, treo: boolean): void {
  gio = bayGio;
  if (!minh || !game?.foes) {
    return;
  }
  if (treo) {
    nghiToi = gio + 1500;
  }
  if (game.t !== vanT) {
    vanT = game.t;
    vanLuc = gio;
  }
  const dung = gio - vanLuc > 400;
  if (gio - soatLuc >= SOAT_MS) {
    soatLuc = gio;
    soat(dung);
  }
  if (dung) {
    // đang tạm dừng: đòn của yêu thú trôi qua luôn, mở lại không bị dội một loạt
    hang = hang.filter((h) => (timDongDao(h.tu)?.dang ?? 0) < h.t);
  }
}

/** Trong nhịp game: phát những đòn đã tới giờ */
export function stepSan(): void {
  if (!hang.length) {
    return;
  }
  const cho = hang;
  hang = [];
  for (const h of cho) {
    const dang = timDongDao(h.tu)?.dang;
    if (dang === undefined) {
      continue;
    }
    if (dang < h.t) {
      hang.push(h);
    } else if (dang - h.t < 1200) {
      h.f((dang - h.t) / 1000);
    }
  }
}

// ===== Con thú gục =====

/** Con thú vừa gục trên máy này: báo cho đồng đội, trả về phần của mình. 1 khi đi một mình, 0 khi đứng quá xa. */
export function chiaPhan(e: Foe): number {
  if (e.chia !== undefined) {
    return e.chia;
  }
  if (!minh || !e.ma || game.khung) {
    return 1;
  }
  chanMa(e.ma);
  if (!doiCungKhu().length) {
    return 1;
  }
  const chia = [...aiDuocChia(e), minh];
  // báo hai lần cho chắc
  chet.push({ tin: { ma: e.ma, chia }, lan: 2 });
  return phanChia(chia.length);
}

const chanMa = (ma: string) => chan.set(ma, gio + (ma.startsWith('kn') ? CHAN_KN_MS : CHAN_MS));

function nhanChet(c: TinChet): void {
  if (daChet(c.ma)) {
    return;
  }
  chanMa(c.ma);
  const e = theoMa(c.ma);
  if (!e) {
    return;
  }
  const co = c.chia.includes(minh);
  e.chu = undefined;
  e.roi = undefined;
  e.chia = co ? phanChia(c.chia.length) : 0;
  // không có phần thì cũng không tính là mình hạ (Thú Vương, bộ đếm)
  e.hp = co ? 0 : 1;
  killFoe(e);
}

// ===== Đóng gói =====

function tinCua(e: Foe, xong: [string, number][]): TinThu {
  let q = soGiu.get(e.ma!);
  if (!q) {
    soGiu.set(e.ma!, (q = { goc: '', phan: 1, bao: [] }));
  }
  const hp = clamp(e.hp / e.max, 0, 1);
  if (q.bao[q.bao.length - 1]?.[1] !== hp) {
    q.bao.push([so, hp]);
    q.bao.splice(0, q.bao.length - 60);
  }
  const goc = q.goc ? xong.findIndex(([id]) => id === q.goc) : -1;
  const co =
    (e.st == 'win' ? CT.da : e.st == 'aim' ? CT.nham : e.st == 'run' ? CT.lao : 0) |
    (e.strikeT > 0 ? CT.danh : 0) |
    (e.stun > 0 ? CT.choang : 0) |
    (e.slow > 0 ? CT.cham : 0) |
    (e.frozen > 0 ? CT.bang : 0) |
    (e.sunder > 0 ? CT.pha : 0) |
    (e.waitChase ? CT.cho : 0) |
    (e.retreat ? CT.lui : 0) |
    ((e.hideT ?? 0) > 0 ? CT.lan : 0) |
    ((e.invulnT ?? 0) > 0 ? CT.bat : 0) |
    ((e.pullT ?? 0) > 0 ? CT.hut : 0);
  const a = e.st == 'go' ? angleTo(e, game.p) : (e.a ?? 0);
  return { ma: e.ma!, x: e.x, y: e.y, a, hp, co, bac: bacCua(e), an: anCua(e), goc, bien: soBien(e) || undefined };
}

/** Vùng đỏ, đạn, vệt lửa mới của những con mình giữ */
function donMoi(): { vung: TinVung[]; dan: TinDan[]; bay: TinBay[] } {
  const cuaMinh = (o: { cua?: Foe; bao?: boolean }) => !o.bao && !!o.cua?.ma && !o.cua.chu;
  const vung: TinVung[] = [];
  for (const z of (game.dangerZones ?? []) as DangerZone[]) {
    if (cuaMinh(z)) {
      z.bao = true;
      const { kind, x, y, r, a, arc, len, halfW, innerR } = z;
      const lui = (game.t - z.createdAt) * 1000;
      vung.push({
        ma: z.cua!.ma!,
        kind,
        x,
        y,
        r,
        a,
        arc,
        len,
        halfW,
        innerR,
        lui,
        bao: z.endAt - z.createdAt,
        cong: z.cong ?? 0,
      });
    }
  }
  const dan = new Map<string, TinDan>();
  for (const s of game.shots) {
    if (s.foe && cuaMinh(s as { cua?: Foe })) {
      s.bao = true;
      const v = Math.hypot(s.vx!, s.vy!);
      const x = s.x - s.vx! * s.t;
      const y = s.y - s.vy! * s.t;
      const k = `${s.cua.ma}|${Math.round(s.t * 50)}|${Math.round(v)}|${Math.round(x)}`;
      const q = dan.get(k);
      const g = Math.atan2(s.vy!, s.vx!);
      if (q) {
        q.goc.push(g);
      } else {
        dan.set(k, {
          ma: s.cua.ma,
          lui: s.t * 1000,
          x,
          y,
          v,
          l: s.l,
          r: s.r,
          cong: s.cong ?? 1,
          k: s.k as TinDan['k'],
          goc: [g],
        });
      }
    }
  }
  const bay: TinBay[] = [];
  for (const b of game.bayTam ?? []) {
    if (!b.bao && b.het > game.t) {
      b.bao = true;
      bay.push({ lui: 0, k: b.k, x: b.x, y: b.y, r: b.r, l: b.het - game.t });
    }
  }
  return { vung, dan: [...dan.values()], bay };
}

/** Có gì đáng báo ngay không: đang giữ con nào, vừa đánh con người khác giữ, đang cứu ai */
export const canBao = (): boolean =>
  thoiGiu ||
  chet.length > 0 ||
  giao.length > 0 ||
  !!dangCuu() ||
  game.foes.some((e) => !e.dead && (e.chu ? !!e.roi && coDon(e.roi) : dangGiu(e)));

/** Phần của mình trong lô sắp gửi */
export function goiSan(): LoSan {
  so++;
  thoiGiu = false;
  const giu: Foe[] = [];
  const don: TinDon[] = [];
  for (const e of game.foes) {
    if (e.dead || !e.ma) {
      continue;
    }
    if (e.chu) {
      const d = e.roi && rutDon(e, so);
      if (d) {
        don.push(d);
      }
    } else if (dangGiu(e)) {
      giu.push(e);
    }
  }
  if (giu.length > GIU_TOI_DA) {
    giu.sort((a, b) => (b.hitByPlayerT ?? -99) - (a.hitByPlayerT ?? -99) || dist(a, game.p) - dist(b, game.p));
    giu.length = GIU_TOI_DA;
  }
  const xong = doiCungKhu().map((o): [string, number] => [o.id, daNhan.get(o.id) ?? 0]);
  const lo: LoSan = {
    so,
    nghi: gio < nghiToi,
    xong,
    quai: giu.map((e) => tinCua(e, xong)),
    don,
    ...donMoi(),
    chet: chet.map((c) => c.tin),
    giao: giao.map((g) => g.tin),
    cuu: dangCuu(),
    cot: giu.some((e) => e.loai === 'bach_ho') ? vetCot() : 0,
  };
  chet = chet.filter((c) => --c.lan > 0);
  giao = giao.filter((g) => --g.lan > 0);
  return lo;
}

// ===== Đọc phần của người khác =====

/** Người khác báo họ đang giữ con này */
function nhanThu(tu: string, t: number, q: TinThu, xong: number, nghi: boolean, noi: boolean): void {
  if (daChet(q.ma)) {
    return;
  }
  let e = theoMa(q.ma);
  if (!e) {
    const moi = dungThu(q.ma, q);
    if (!moi) {
      return;
    }
    e = moi;
    theoTin(e, tu, gio, q.hp);
    e.roi!.ngoai = !/#\d+$/.test(q.ma) || !!game.packs?.find((p) => p.pack.id === e!.packId)?.off;
  } else if (!e.chu) {
    const giu = dangGiu(e);
    if (giu && !e.retreat && !nenNhuong(tu, nghi)) {
      return;
    }
    theoTin(e, tu, gio, q.hp, giu && !e.retreat ? chuaBiet(e, noi, xong) : 0);
    soGiu.delete(q.ma);
  } else if (e.chu !== tu) {
    if (nghi || (gio - e.roi!.nghe < 400 && e.chu < tu)) {
      return;
    }
    theoTin(e, tu, gio, q.hp);
  }
  doiBien(e, q.bien ?? 0);
  nhanMoc(e, t, q, gio, xong);
}

/** Đồng đội đánh trúng con mình đang giữ */
function nhanDon(tu: string, d: TinDon): void {
  const e = theoMa(d.ma);
  if (!e || !dangGiu(e) || e.retreat || e.born > 0 || (e.invulnT ?? 0) > 0) {
    return;
  }
  const mat = Math.min(1, d.d) * e.max;
  themThu(e, tu, mat);
  if (e.k != 'boss') {
    e.vx += d.kx;
    e.vy += d.ky;
  }
  for (const k of TT) {
    e[k] = Math.max(e[k], d[k]);
  }
  if (d.an > -2) {
    datAn(e, d.an);
  }
  if (d.keo && e.k != 'boss') {
    e.pull = { x: d.keo[0], y: d.keo[1], t: d.keo[2] };
  }
  if (mat > 0) {
    e.hp -= mat;
    e.flash = 0.1;
    if (e.hp <= 0) {
      killFoe(e);
    }
  }
}

function nhanGiao(tu: string, g: TinGiao, xong: number): void {
  if (daChet(g.ma)) {
    return;
  }
  const e = theoMa(g.ma);
  if (!e || (!e.chu && dangGiu(e))) {
    return;
  }
  if (g.cho !== minh) {
    if (timDongDao(g.cho)) {
      theoTin(e, g.cho, gio, g.hp);
      capMau(e);
    }
    return;
  }
  const r = e.roi;
  const chua = r ? r.d + r.cho.reduce((s, [d, lo]) => s + (lo > xong ? d : 0), 0) : 0;
  thoiTheo(e);
  e.hp = Math.max(1, (g.hp - chua) * e.max);
  if (e.phase !== undefined) {
    e.phase = g.bac;
  }
  e.rg = g.bac > 1 ? 1 : 0;
  e.n = g.n;
  e.summonedWolves = g.goi;
  giuTiep(e, e.hp / e.max, tu);
  e.thu = { '': e.max * 0.1, [tu]: e.max * 0.04 };
}

/** Phần cùng săn trong lô của đồng đội. t: giờ của họ lúc gửi. */
export function nhanSan(tu: string, t: number, lo: LoSan): void {
  if (!minh || !game?.foes || game.mode != 'world' || !world.zone) {
    return;
  }
  ngheLo.set(tu, gio);
  if (lo.so <= (daNhan.get(tu) ?? 0)) {
    return;
  }
  daNhan.set(tu, lo.so);
  const xong = lo.xong.find((x) => x[0] === minh)?.[1] ?? 0;
  lo.chet.forEach(nhanChet);
  for (const g of lo.giao) {
    nhanGiao(tu, g, xong);
  }
  for (const q of lo.quai) {
    nhanThu(tu, t, q, xong, lo.nghi, lo.xong[q.goc]?.[0] === minh);
  }
  for (const d of lo.don) {
    nhanDon(tu, d);
  }
  const hen = (lui: number, ma: string, f: (e: Foe, tre: number) => void) =>
    hang.push({
      tu,
      t: t - lui,
      f: (tre) => {
        const e = theoMa(ma);
        if (e?.chu === tu) {
          f(e, tre);
        }
      },
    });
  for (const v of lo.vung) {
    hen(v.lui, v.ma, (e, tre) => dienVung(e, v, tre));
  }
  for (const d of lo.dan) {
    hen(d.lui, d.ma, (e) => dienDan(e, d));
  }
  for (const b of lo.bay) {
    hang.push({ tu, t: t - b.lui, f: () => dienBay(b) });
  }
  if (hang.length > 200) {
    hang.splice(0, hang.length - 200);
  }
  if (lo.cot) {
    voCotTheoTin(lo.cot);
  }
  datCuu(tu, lo.cuu, minh);
}

/** Chỗ người đang bị con này đuổi, để nó quay mặt về đó */
export function nguoiBiDuoi(e: Foe): Point {
  return (e.chu && timDongDao(e.chu)?.van.game.p) || game.p;
}
