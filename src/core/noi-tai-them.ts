// Luật thực thi cho khuôn nội tại mở rộng T92: điều kiện chiến thuật, vật để lại trên đất (Địa), hai nhịp tương tác (Thiên) và đổi luật chơi (Linh).
import type { DkChienThuat, KhuonMoi, NhipCon } from '../data/khuon-moi';
import { QUAI } from '../data/quai';
import { PASSIVES, type KhuonTrangThai, type PassiveId, type PassiveWhen } from '../data/trang-bi';
import { LoaiHat } from '../render/view';
import type { ElementId, Foe, Point } from '../types';
import { playSound } from './audio';
import { BODY_Y } from './constants';
import { addShield, healHero, hitArea, hitFoe } from './damage';
import { addFx, later, shakeScreen } from './effects';
import { nearestFoe } from './foes';
import { clamp, dist } from './math';
import { banHatCap, hatHe, tiengHe, veBuffCap } from './noi-tai-cap-ve';
import { NT, VE_LAI, dich, lay, quanh, ra, song } from './noi-tai-chung';
import { chayLuatLinh } from './noi-tai-linh';
import { racHatMoi, veKichHoat, veSetNhanh, veTanTro, veThuyMac, veTrangKhuyet, veTuKhi, veVatDat } from './noi-tai-them-ve';
import { game, napLinh } from './state';

/** Sổ trạng thái chiến thuật của một ván (reset tự động khi đổi ván game) */
interface SoThem {
  of: unknown;
  standT: number;
  lastX: number;
  lastY: number;
  lastDodgeT: number;
  lastPerfectT: number;
  lastSwapT: number;
  lastKhienHoanhT: number;
  lastTuFxT: number;
  swapCount: number;
  tang: Map<string, { n: number; v: number; t: number }>;
  nhanh: Map<string, { v: number; t: number }>;
  giam: { t: number; v: number }[];
  an: WeakMap<Foe, { id: string; v: number; t: number }[]>;
  baoCount: WeakMap<Foe, number>;
  vatDat: { x: number; y: number; r: number; het: number; he: ElementId }[];
  tuKhiXuyen: boolean;
}

const taoSo = (of: unknown): SoThem => ({
  of,
  standT: 0,
  lastX: 0,
  lastY: 0,
  lastDodgeT: -99,
  lastPerfectT: -99,
  lastSwapT: -99,
  lastKhienHoanhT: -99,
  lastTuFxT: -99,
  swapCount: 0,
  tang: new Map(),
  nhanh: new Map(),
  giam: [],
  an: new WeakMap(),
  baoCount: new WeakMap(),
  vatDat: [],
  tuKhiXuyen: false,
});

let soThem = taoSo(null);
const so = (): SoThem => (soThem.of === game ? soThem : (soThem = taoSo(game)));

/** Kiểm tra nhân vật có đang đánh từ sau lưng mục tiêu e hay không */
export function laSauLung(e: Foe): boolean {
  const p = game.p;
  const toPlayer = Math.atan2(p.y - e.y, p.x - e.x);
  // Quái có góc nhìn e.a hoặc hướng di chuyển; cọc luyện công quy ước quay sang trái (PI)
  const face =
    e.a !== undefined
      ? e.a
      : Math.hypot(e.vx, e.vy) > 4
        ? Math.atan2(e.vy, e.vx)
        : e.k === 'coc'
          ? Math.PI
          : Math.atan2(p.y - e.y, p.x - e.x);
  const cos = Math.cos(toPlayer - face);
  return cos < -0.15;
}

/** Kiểm tra điều kiện chiến thuật dk */
export function duDk(dk: DkChienThuat | undefined, e?: Foe, tuGiay = 1.0): boolean {
  if (!dk) {
    return true;
  }
  const s = so();
  const p = game.p;
  if (dk === 'giuXa') {
    const q = e && song(e) ? e : nearestFoe(p, 260);
    return !!q && dist(p, q) > 92;
  }
  if (dk === 'apSat') {
    const q = e && song(e) ? e : nearestFoe(p, 160);
    return !!q && dist(p, q) < 48 + q.r;
  }
  if (dk === 'tuKhi') {
    return s.standT >= tuGiay;
  }
  if (dk === 'duoiNua') {
    return p.max > 0 && p.hp < p.max * 0.5;
  }
  if (dk === 'sauLung') {
    const q = e && song(e) ? e : nearestFoe(p, 160);
    return !!q && laSauLung(q);
  }
  if (dk === 'donBay') {
    const tam: Point = e && song(e) ? e : p;
    return quanh(tam, 110).length >= 3;
  }
  if (dk === 'haTinhAnh') {
    return !!e && (e.k === 'boss' || !!QUAI[e.loai ?? '']?.elite);
  }
  if (dk === 'linhDay') {
    return p.mpMax > 0 && p.mp >= p.mpMax * 0.75;
  }
  if (dk === 'linhCan') {
    return p.mpMax > 0 && p.mp <= p.mpMax * 0.35;
  }
  if (dk === 'coKhien') {
    return p.shieldHp > 0;
  }
  if (dk === 'dichTrangThai') {
    const q = e && song(e) ? e : nearestFoe(p, 220);
    if (!q) return false;
    return q.slow > 0 || q.burn > 0 || q.stun > 0 || q.sunder > 0 || (s.an.get(q)?.some((m) => m.t > game.t) ?? false);
  }
  if (dk === 'luotKep') {
    return game.t - s.lastDodgeT <= 1.5;
  }
  if (dk === 'sauDoiVuKhi') {
    return game.t - s.lastSwapT <= 3.0;
  }
  if (dk === 'sauNeDung') {
    return game.t - s.lastPerfectT <= 3.0;
  }
  return false;
}

/** Ghi dấu thời điểm lướt để nhận diện lướt kép trong 1,5 giây */
export function noteLuotThem(): void {
  if (!game || game.mode !== 'world') return;
  so().lastDodgeT = game.t;
}

/** Ghi dấu vừa né đúng lúc, trả true nếu là lần mới (chống lặp nhiều đạn trong 0,25 giây) */
export function noteNeDungThem(): boolean {
  if (!game || game.mode !== 'world') return false;
  const s = so();
  if (game.t - s.lastPerfectT < 0.25) {
    return false;
  }
  s.lastPerfectT = game.t;
  return true;
}

/** Ghi dấu vừa đổi vũ khí */
export function noteDoiVuKhiThem(): void {
  if (!game || game.mode !== 'world') return;
  const s = so();
  s.lastSwapT = game.t;
  s.swapCount++;
}

/** Bước cập nhật mỗi 1/60s: đếm thời gian đứng yên tụ khí và tự dựng khiên tụ khí (khienHoanh) */
export function stepPassiveThem(dt: number, on: Map<PassiveId, number>): void {
  if (!game || game.mode !== 'world') return;
  const s = so();
  const p = game.p;
  const moved = Math.hypot(p.x - s.lastX, p.y - s.lastY);
  const dangDung = !p.moving && !p.dash && moved < 0.45;
  if (dangDung) {
    s.standT = Math.min(6, s.standT + dt);
  } else {
    // Nếu rời chỗ khi đang mang luật khienHoanh và có khiên thì phóng luân khí ra trước
    if (s.standT >= 0.9 && p.shieldHp > 0) {
      for (const [id, v] of on) {
        const m = PASSIVES[id]?.moi;
        if (m?.k === 'luatLinh' && m.luat === 'khienHoanh' && game.t - s.lastKhienHoanhT >= 2.5) {
          s.lastKhienHoanhT = game.t;
          chayTrangKhuyet(m.he, m.he2, v, m.r ?? 64, m.tt);
        }
      }
    }
    s.standT = 0;
  }
  s.lastX = p.x;
  s.lastY = p.y;

  // Dọn danh sách vật trên đất hết hạn
  if (s.vatDat.length) {
    s.vatDat = s.vatDat.filter((o) => o.het > game.t);
  }

  // Vẽ vòng tụ khí mảnh khi đang có món cần tụ khí và đã đứng yên đủ 1 giây
  if (s.standT >= 1.0 && game.t - s.lastTuFxT >= 0.45) {
    let heTu: ElementId | null = null;
    for (const [id, v] of on) {
      const m = PASSIVES[id]?.moi;
      if (!m) continue;
      if (m.dk === 'tuKhi' || (m.k === 'luatLinh' && (m.luat === 'tuKhiXuyen' || m.luat === 'khienHoanh'))) {
        heTu = m.he;
        if (m.k === 'luatLinh' && m.luat === 'khienHoanh' && game.t - s.lastKhienHoanhT >= 3.5) {
          addShield(p.max * 0.06, 3);
        }
        if (m.k === 'luatLinh' && m.luat === 'tuKhiXuyen') {
          s.tuKhiXuyen = true;
        }
        void v;
        break;
      }
    }
    if (heTu) {
      s.lastTuFxT = game.t;
      const he = heTu;
      addFx({
        lay: 0,
        l: 0.45,
        draw() {
          veTuKhi(he, game.p.x, game.p.y, game.t);
        },
      });
    }
  }
}

/** Đánh một mục tiêu kèm trạng thái phụ */
function danhCon(e: Foe, v: number, tt?: KhuonTrangThai, a?: number): void {
  if (!song(e)) return;
  if (tt?.cham) e.slow = Math.max(e.slow, tt.cham);
  if (tt?.dot) e.burn = Math.max(e.burn, tt.dot);
  const dir = a ?? Math.atan2(e.y - game.p.y, e.x - game.p.x);
  hitFoe(e, v, null, { ...NT, stun: tt?.choang, a: tt?.day ? dir : undefined, knockback: tt?.day });
}

/** Đánh vùng tròn kèm trạng thái phụ */
function danhVung(x: number, y: number, r: number, v: number, tt?: KhuonTrangThai): void {
  for (const e of quanh({ x, y }, r)) {
    if (tt?.cham) e.slow = Math.max(e.slow, tt.cham);
    if (tt?.dot) e.burn = Math.max(e.burn, tt.dot);
    if (tt?.day) {
      hitFoe(e, v, null, { ...NT, stun: tt.choang, a: Math.atan2(e.y - y, e.x - x), knockback: tt.day });
    }
  }
  if (!tt?.day) {
    hitArea(x, y, r, v, null, tt?.choang ? { ...NT, stun: tt.choang } : NT);
  }
}

/** Thực thi chém trăng khuyết hai màu */
function chayTrangKhuyet(he: ElementId, he2: ElementId | undefined, v: number, r = 58, tt?: KhuonTrangThai, tam?: Point): void {
  const p = game.p;
  const goc = tam ?? { x: p.x, y: p.y };
  const target = nearestFoe(goc, 220);
  const rot = target ? Math.atan2(target.y - goc.y, target.x - goc.x) : p.aim;
  const cx = goc.x + Math.cos(rot) * (r * 0.42);
  const cy = goc.y + Math.sin(rot) * (r * 0.34);
  danhVung(cx, cy, r * 0.76, v, tt);
  racHatMoi(he, cx, cy - 8, hatHe(he), 6);
  addFx({
    l: 0.42,
    draw() {
      veTrangKhuyet(he, he2, cx, cy, r, rot, this.t / 0.42);
    },
  });
  playSound('slash', 1.25, 0.3);
}

/** Thực thi nét thủy mặc đen viền trắng (quét + phá giáp nhẹ hoặc đóng ấn) */
function chayThuyMac(id: string, he: ElementId, v: number, r = 54, tt?: KhuonTrangThai, tam?: Point, anV = 0): void {
  const p = game.p;
  const goc = tam ?? { x: p.x, y: p.y };
  const rot = p.aim;
  for (const q of quanh(goc, r)) {
    danhCon(q, v, tt, Math.atan2(q.y - goc.y, q.x - goc.x));
    if (anV > 0) {
      datAnThem(id, q, anV, 4);
    }
  }
  addFx({
    l: 0.48,
    draw() {
      veThuyMac(he, goc.x, goc.y, r, rot, this.t / 0.48);
    },
  });
  playSound('slash', 0.95, 0.32);
}

/** Thực thi sét có nhánh nối qua tối đa n mục tiêu */
function chaySetNhanh(he: ElementId, v: number, n = 3, r = 150, tt?: KhuonTrangThai, e?: Foe): boolean {
  const p = game.p;
  const da = new Set<Foe>();
  const chain: { from: Point; to: Foe }[] = [];
  let tu: Point = { x: p.x, y: p.y - BODY_Y };
  if (e && song(e)) {
    da.add(e);
    chain.push({ from: tu, to: e });
    tu = { x: e.x, y: e.y - BODY_Y };
  }
  while (chain.length < clamp(n, 1, 6)) {
    let best: Foe | null = null;
    let bestD = Infinity;
    for (const q of game.foes) {
      if (!song(q) || da.has(q)) continue;
      const d = dist(q, tu);
      if (d <= r + q.r && d < bestD) {
        best = q;
        bestD = d;
      }
    }
    if (!best) break;
    da.add(best);
    chain.push({ from: tu, to: best });
    tu = { x: best.x, y: best.y - BODY_Y };
  }
  if (!chain.length) {
    return false;
  }
  for (let i = 0; i < chain.length; i++) {
    const seg = chain[i];
    const runSeg = () => {
      danhCon(seg.to, v, tt);
      racHatMoi(he, seg.to.x, seg.to.y - BODY_Y, LoaiHat.SET_CON, 5);
      addFx({
        l: 0.36,
        draw() {
          veSetNhanh(he, seg.from.x, seg.from.y, seg.to.x, seg.to.y - BODY_Y, this.t / 0.36);
        },
      });
    };
    if (i === 0) runSeg();
    else later(i * 0.06, runSeg);
  }
  playSound('magic_hit', 1.25, 0.32);
  return true;
}

/** Thực thi vùng tàn tro tan dần gây sát thương theo nhịp và đốt nhẹ */
function chayTanTro(he: ElementId, v: number, r = 46, l = 2.4, n = 4, tt?: KhuonTrangThai, tam?: Point): void {
  const { x, y } = tam ?? dich(200);
  const step = l / Math.max(1, n);
  let tick = 0;
  addFx({
    lay: 0,
    l,
    up() {
      while (tick < n && this.t >= tick * step + 0.08) {
        tick++;
        danhVung(x, y, r, v, tt ?? { dot: 1.5 });
        racHatMoi(he, x, y - 6, LoaiHat.TIA_LUA, 4);
      }
    },
    draw() {
      veTanTro(he, x, y, r, this.t, l);
    },
  });
  playSound('fireball', 1.05, 0.3);
}

/** Ghi ấn tăng sát thương nhận vào trên mục tiêu */
function datAnThem(id: string, q: Foe, v: number, l: number): void {
  const s = so();
  const list = (s.an.get(q) ?? []).filter((m) => m.t > game.t);
  const old = list.find((m) => m.id === id);
  if (old) {
    old.t = game.t + l;
    old.v = Math.max(old.v, v);
  } else {
    list.push({ id, v, t: game.t + l });
  }
  s.an.set(q, list);
}

/** Hỗ trợ bản thân kèm hiệu ứng gọn */
function chayHoTro(id: string, loai: NonNullable<KhuonMoi['hoTro']>, he: ElementId, v: number, l = 4, n = 1): void {
  const p = game.p;
  const s = so();
  if (loai === 'khien') {
    addShield(p.max * v, l);
    playSound('parry', 1.2, 0.28);
  } else if (loai === 'hoi') {
    healHero(p.max * v);
    playSound('magic_cast', 1.35, 0.24);
  } else if (loai === 'linh') {
    napLinh(p.mpMax * v);
    playSound('magic_cast', 1.5, 0.26);
  } else if (loai === 'giam') {
    s.giam = s.giam.filter((g) => g.t > game.t);
    s.giam.push({ t: game.t + l, v });
    playSound('parry', 1.05, 0.28);
  } else if (loai === 'nhanh') {
    s.nhanh.set(id, { v, t: game.t + l });
  } else if (loai === 'tang') {
    const cu = s.tang.get(id);
    const cnt = cu && cu.t > game.t ? Math.min(n, cu.n + 1) : 1;
    s.tang.set(id, { n: cnt, v, t: game.t + l });
  }
  const visL = Math.min(1.2, Math.max(0.55, l * 0.4));
  addFx({
    l: visL,
    draw() {
      veBuffCap(loai, he, p.x, p.y, this.t, ra(this.t, visL, 8, 3));
    },
  });
  banHatCap(he, p.x, p.y - 10, 5);
}

/** Khuôn Địa cấp: để lại vật trên đất tồn tại l giây */
function chayVatDat(id: string, m: KhuonMoi, v: number, e?: Foe): void {
  const p = game.p;
  const vat = m.vat ?? 'biaKiem';
  const phe = m.phe ?? 'danh';
  const r = m.r ?? 46;
  const l = m.l ?? 4;
  const n = clamp(m.n ?? 5, 1, 10);
  const tam = phe === 'hoTro' ? { x: p.x, y: p.y } : e && song(e) ? { x: e.x, y: e.y } : dich(180);
  const { x, y } = tam;
  so().vatDat.push({ x, y, r, het: game.t + l, he: m.he });

  const step = l / n;
  let tick = 0;
  let exploded = false;

  addFx({
    lay: 0,
    l,
    up() {
      if (phe === 'noKich') {
        if (!exploded && (this.t >= l - 0.12 || (this.t >= 0.45 && quanh({ x, y }, r * 0.85).length > 0))) {
          exploded = true;
          danhVung(x, y, r, v, m.tt);
          veNoVatDat(m.he, x, y, r);
          this.t = this.l;
        }
        return;
      }
      while (tick < n && this.t >= tick * step + 0.15) {
        tick++;
        if (phe === 'hoTro') {
          if (dist(game.p, { x, y }) <= r + 14) {
            const ht = m.hoTro ?? 'hoi';
            if (ht === 'hoi') healHero((game.p.max * v) / n);
            else if (ht === 'linh') napLinh((game.p.mpMax * v) / n);
            else if (ht === 'khien') addShield((game.p.max * v) / n, 3);
            else if (ht === 'tang') so().tang.set(id, { n: 1, v, t: game.t + step + 0.6 });
            else if (ht === 'nhanh') so().nhanh.set(id, { v, t: game.t + step + 0.6 });
          }
          if (m.hoTroV && m.hoTroV > 0) {
            danhVung(x, y, r, m.hoTroV, m.tt);
          }
        } else {
          danhVung(x, y, r, v, m.tt);
        }
        racHatMoi(m.he, x, y - 8, hatHe(m.he), 4);
      }
    },
    draw() {
      veVatDat(vat, m.he, x, y, r, this.t, l);
    },
  });
  playSound(tiengHe(m.he), 1.05, 0.3);
}

function veNoVatDat(he: ElementId, x: number, y: number, r: number): void {
  shakeScreen(3);
  playSound(tiengHe(he), 1.0, 0.35);
  racHatMoi(he, x, y - 8, hatHe(he), 8);
  addFx({
    l: 0.4,
    draw() {
      veTrangKhuyet(he, undefined, x, y, r * 0.9, this.t * 4, this.t / 0.4);
    },
  });
}

/** Chạy một nhịp con trong khuôn hai nhịp (Thiên cấp) */
function chayNhipCon(id: string, nc: NhipCon, baseV: number, e?: Foe): boolean {
  const v = baseV * (nc.tiLe ?? 1);
  if (nc.k === 'trangKhuyet') {
    chayTrangKhuyet(nc.he, nc.he2, v, nc.r ?? 58, nc.tt, e && song(e) ? e : undefined);
    return true;
  }
  if (nc.k === 'thuyMac') {
    chayThuyMac(id, nc.he, v, nc.r ?? 54, nc.tt, e && song(e) ? e : undefined);
    return true;
  }
  if (nc.k === 'setNhanh') {
    return chaySetNhanh(nc.he, v, nc.n ?? 3, nc.r ?? 150, nc.tt, e);
  }
  if (nc.k === 'tanTro') {
    chayTanTro(nc.he, v, nc.r ?? 46, nc.l ?? 2.0, nc.n ?? 4, nc.tt, e && song(e) ? e : undefined);
    return true;
  }
  if (nc.k === 'an') {
    const q = e && song(e) ? e : nearestFoe(game.p, 220);
    if (!q) return false;
    datAnThem(id, q, v, nc.l ?? 4);
    addFx({
      l: 0.38,
      draw() {
        veKichHoat('thuyMac', nc.he, nc.he2, q.x, q.y, 0, this.t / 0.38);
      },
    });
    return true;
  }
  chayHoTro(id, nc.k, nc.he, v, nc.l ?? 4, nc.n ?? 1);
  return true;
}

const NHIP_DANH = new Set<string>(['trangKhuyet', 'thuyMac', 'setNhanh', 'tanTro']);
/** Luật chơi tự trả giá bằng máu hay linh lực, hoặc chỉ giữ mình */
const LUAT_TU_TRA = new Set<string>(['huyetChuyenLinh', 'loiXaLinh', 'amDuongGioi', 'sauLungBao']);
/** Khuôn mới này có đánh ra ngoài không: có thì phải tốn linh lực, chỉ giữ mình thì không */
export function danhRaMoi(m: KhuonMoi): boolean {
  if (m.k === 'donThem') return false;
  if (m.k === 'vatDat') return m.phe !== 'hoTro' || !!m.hoTroV;
  if (m.k === 'hoTroMoi') return !!m.hoTroV;
  if (m.k === 'haiNhip') return [m.nhip1, m.nhip2].some((c) => !!c && NHIP_DANH.has(c.k));
  if (m.k === 'luatLinh') return !LUAT_TU_TRA.has(m.luat ?? '');
  return true;
}

/** Chạy khuôn nội tại mở rộng; trả false nếu thiếu điều kiện hoặc thiếu mục tiêu (không tính hồi chiêu) */
export function chayKhuonMoi(id: string, m: KhuonMoi, v: number, when: PassiveWhen, e?: Foe): boolean | void {
  if (m.k === 'donThem' || (m.k === 'luatLinh' && m.luat === 'sauLungBao')) {
    return;
  }
  if (!duDk(m.dk, e, m.tuGiay ?? 1.0)) {
    return false;
  }
  // Tiêu thụ trạng thái tụ khí khi đã kích hoạt
  if (m.dk === 'tuKhi') {
    so().standT = 0;
  }
  if (m.k === 'trangKhuyet') {
    chayTrangKhuyet(m.he, m.he2, v, m.r ?? 58, m.tt, when === 'bao' && e && song(e) ? e : undefined);
    return;
  }
  if (m.k === 'thuyMac') {
    chayThuyMac(id, m.he, v, m.r ?? 54, m.tt, when === 'bao' && e && song(e) ? e : undefined, m.hoTroV ?? 0);
    return;
  }
  if (m.k === 'setNhanh') {
    return chaySetNhanh(m.he, v, m.n ?? 3, m.r ?? 150, m.tt, e);
  }
  if (m.k === 'tanTro') {
    chayTanTro(m.he, v, m.r ?? 46, m.l ?? 2.4, m.n ?? 4, m.tt, e && song(e) ? e : undefined);
    return;
  }
  if (m.k === 'vatDat') {
    chayVatDat(id, m, v, e);
    return;
  }
  if (m.k === 'hoTroMoi') {
    chayHoTro(id, m.hoTro ?? 'khien', m.he, v, m.l ?? 4, m.n ?? 1);
    if (m.hoTroV && m.hoTroV > 0) {
      chayTrangKhuyet(m.he, m.he2, m.hoTroV, m.r ?? 52, m.tt);
    }
    return;
  }
  if (m.k === 'haiNhip') {
    if (!m.nhip1) return false;
    const ok = chayNhipCon(id, m.nhip1, v, e);
    if (!ok) return false;
    if (m.nhip2) {
      const nhip2 = m.nhip2;
      const run2 = () => {
        if (!m.dk2 || duDk(m.dk2, e, m.tuGiay ?? 1.0)) {
          chayNhipCon(id + '+', nhip2, v, e);
        }
      };
      if (m.cho && m.cho > 0) later(m.cho, run2);
      else run2();
    }
    return;
  }
  if (m.k === 'luatLinh') {
    return chayLuatLinh(
      {
        baoCount: so().baoCount,
        datTuKhiXuyen: (val) => void (so().tuKhiXuyen = val),
        danhCon,
        danhVung,
        chayTrangKhuyet,
        chayThuyMac,
        chaySetNhanh,
        chayTanTro,
        chayVatDat,
      },
      id,
      m,
      v,
      e,
    );
  }
}

/** Phần sát thương cộng thêm vào passiveDmg(e) từ khuôn mới (donThem, sauLungBao, tang, an) */
export function damThem(e: Foe, on: Map<PassiveId, number>): number {
  const s = so();
  let add = 0;

  for (const [id, slot] of s.tang) {
    if (slot.t > game.t) add += slot.n * slot.v;
    else s.tang.delete(id);
  }

  const list = s.an.get(e);
  if (list && list.length) {
    let best = 0;
    for (let i = 0; i < list.length; i++) {
      if (list[i].t > game.t && list[i].v > best) best = list[i].v;
    }
    add += best;
  }

  let veMau: { net: NonNullable<KhuonMoi['net']>; he: ElementId; he2?: ElementId } | null = null;
  for (const [id, v] of on) {
    const m = PASSIVES[id]?.moi;
    if (!m) continue;
    if (m.k === 'donThem') {
      if (duDk(m.dk, e, m.tuGiay ?? 1.0)) {
        add += v;
        veMau ??= { net: m.net ?? 'trangKhuyet', he: m.he, he2: m.he2 };
      }
    } else if (m.k === 'luatLinh' && m.luat === 'sauLungBao') {
      if (laSauLung(e)) {
        add += v;
        veMau ??= { net: 'trangKhuyet', he: m.he, he2: m.he2 };
      }
    }
  }

  if (veMau) {
    const chung = lay();
    const prev = chung.lanVe.get(e) ?? -9;
    if (game.t - prev >= VE_LAI || game.t < prev) {
      chung.lanVe.set(e, game.t);
      const { net: netV, he, he2 } = veMau;
      const rot = Math.atan2(e.y - game.p.y, e.x - game.p.x);
      addFx({
        l: 0.34,
        draw() {
          veKichHoat(netV, he, he2, e.x, e.y, rot, this.t / 0.34);
        },
      });
    }
  }
  return add;
}

/** Tốc chạy cộng thêm từ khuôn mới */
export function tocThem(): number {
  const s = so();
  let add = 0;
  for (const [id, slot] of s.nhanh) {
    if (slot.t > game.t) add += slot.v;
    else s.nhanh.delete(id);
  }
  return add;
}

/** Giảm sát thương nhận vào từ khuôn mới (nhân vào hurtHero) */
export function chiuThem(): number {
  const s = so();
  let best = 0;
  for (let i = 0; i < s.giam.length; i++) {
    if (s.giam[i].t > game.t && s.giam[i].v > best) {
      best = s.giam[i].v;
    }
  }
  return Math.max(0.25, 1 - best);
}

/** Cho bài kiểm luật kiểm tra trạng thái tụ khí hiện tại */
export const standTimeThem = (): number => so().standT;
