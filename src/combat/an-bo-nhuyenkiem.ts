// Khí ấn Ngân Xà Ấn của bộ Nhuyễn kiếm (T111, docs/117): dải kiếm mềm quấn thân quái, đường kiếm uốn chữ S luồn nhiều con, giật kéo các con bị quấn tụ lại và cường hóa 1,5 giây sau lướt né.
import type { ElementId, Foe, Seal } from '../types';
import { noTrung, ringFx } from './fx';
import { addSeal, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';
import { dodgeCd } from '../core/yeu-than';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';

/** Vẽ dải cong hình chữ S ghép từ cung net.chem mảnh ngược chiều (tranh: 0, không chuỗi hạt) */
function veChuSMem(
  x0: number,
  y0: number,
  len: number,
  a: number,
  age: number,
  el: ElementId,
  soCung: number,
  bien: number,
  day: number,
  alpha: number,
  lat0: number,
): void {
  if (alpha <= 0.02 || len < 14) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const buoc = len / soCung;
  const r = Math.max(16, bien);
  if (net.bat()) {
    for (let i = 0; i < soCung; i++) {
      const s = i % 2 === 0 ? lat0 : -lat0;
      const mx = x0 + dx * buoc * (i + 0.5);
      const my = y0 + dy * buoc * (i + 0.5);
      const cx = mx + nx * s * r * 0.46;
      const cy = my + ny * s * r * 0.46;
      const goc = Math.atan2(-ny * s, -nx * s);
      net.chem(cx, cy, r * 0.86, goc, clamp(age + i * 0.06, 0, 1), {
        el,
        el2: 'trang',
        lat: s,
        cung: 2.35,
        day,
        alpha: 0.9 * alpha,
        tranh: 0,
      });
    }
    return;
  }
  const segs = soCung * 6;
  let px = x0;
  let py = y0;
  for (let i = 1; i <= segs; i++) {
    const u = i / segs;
    const w = Math.sin(u * Math.PI * soCung) * r * 0.42 * lat0;
    const bx = x0 + dx * len * u + nx * w;
    const by = y0 + dy * len * u + ny * w;
    gfx.line(1, c, px, py, bx, by, 2.6, 0.86 * alpha);
    gfx.line(1, '#f4fbff', px, py, bx, by, 1.1, 0.94 * alpha);
    px = bx;
    py = by;
  }
}

interface NhuyenKiemBoState {
  lucLuot: number;
  soLuonS: number;
  soKeoTu: number;
}

let nkGame: unknown = null;
let nkSt: NhuyenKiemBoState = { lucLuot: -9, soLuonS: 0, soKeoTu: 0 };

function layNk(): NhuyenKiemBoState {
  if (nkGame !== game) {
    nkGame = game;
    nkSt = { lucLuot: -9, soLuonS: 0, soKeoTu: 0 };
  }
  return nkSt;
}

/** Số liệu theo dõi của bộ Nhuyễn kiếm cho bài kiểm luật */
export function nhuyenKiemThongKe(): Readonly<NhuyenKiemBoState & { sauLuot: boolean }> {
  const s = layNk();
  return { ...s, sauLuot: vuaLuotNhuyenKiem() };
}

/** Có đang trong cửa sổ 1,5 giây ngay sau khi lướt né không (lấy mềm thắng cứng) */
export function vuaLuotNhuyenKiem(): boolean {
  const s = layNk();
  const p = game.p;
  if (p.dash?.g || p.after > 0) {
    s.lucLuot = game.t;
    return true;
  }
  if (p.dodgeT > 0) {
    const daQua = dodgeCd() - p.dodgeT;
    if (daQua >= 0 && daQua <= 1.5) {
      return true;
    }
  }
  return s.lucLuot >= 0 && game.t >= s.lucLuot && game.t - s.lucLuot <= 1.5;
}

/** Quái e đang bị quấn Ngân Xà Ấn không */
export function coNganXa(e: Foe): boolean {
  return game.seals.some((o) => o.w === 'nhuyen_kiem' && o.e === e && o.t > 0);
}

/** Quấn thêm Ngân Xà Ấn quanh thân con mồi e */
export function quanNganXa(e: Foe): void {
  if (e.dead || e.born > 0) {
    return;
  }
  addSeal('nhuyen_kiem', e.x, e.y, { e });
}

/**
 * Quất đường kiếm mềm đi CONG hình chữ S từ (x0, y0) theo hướng a dài len, biên độ bien,
 * luồn qua nhiều mục tiêu và không có vết chém thẳng nào.
 */
export function danhCongChuS(
  x0: number,
  y0: number,
  a: number,
  len: number,
  bien: number,
  rong: number,
  co: number,
  el: ElementId,
  o: { lat?: number; khac?: boolean; slow?: number; stun?: number; noReact?: boolean; soCung?: number } = {},
): Foe[] {
  const st = layNk();
  const lat = o.lat ?? 1;
  const soCung = o.soCung ?? 2;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const pts: [number, number][] = [];
  for (let i = 1; i <= 10; i++) {
    const u = i / 10;
    const w = Math.sin(u * Math.PI * soCung) * bien * lat;
    pts.push([x0 + dx * len * u + nx * w, y0 + dy * len * u + ny * w]);
  }
  const trung: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    if (pts.some(([px, py]) => Math.hypot(e.x - px, e.y - py) <= rong + e.r)) {
      trung.push(e);
      const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : undefined;
      hitFoe(e, co, el, o.noReact ? { noReact: 1, a, stun } : { sk: 1, a, stun });
      if (o.slow) {
        e.slow = Math.max(e.slow, o.slow);
      }
      if (o.khac) {
        quanNganXa(e);
      }
      noTrung(e, 14, el, 0.84);
    }
  }
  st.soLuonS++;
  const L = 0.36;
  addFx({
    l: L,
    draw() {
      const u = clamp(this.t / L, 0, 1);
      veChuSMem(x0, y0 - BODY_Y, len, a, u, el, soCung, bien * 1.45, 0.22, 1 - u * 0.45, lat);
    },
  });
  return trung;
}

/**
 * Giật dải kiếm mềm: kéo mọi con mồi đang bị quấn Ngân Xà Ấn lại gần nhau về điểm tụ (tx, ty)
 * (dùng walkTo để không xuyên tường, không kéo trùm và cọc gỗ), gây sát thương và vẽ dải cong uốn nối.
 */
export function giatKeoNganXa(
  tx: number,
  ty: number,
  co: number,
  el: ElementId,
  o: { slow?: number; stun?: number; noReact?: boolean; giu?: boolean } = {},
): Foe[] {
  const st = layNk();
  const list = sealsOf('nhuyen_kiem');
  const muc = [...new Set(list.map((s) => s.e).filter((e): e is Foe => !!e && !e.dead && e.born <= 0))];
  if (!muc.length) {
    return [];
  }
  // Tâm tụ là trung bình vị trí các con bị quấn và điểm mục tiêu để chúng kéo xích lại gần nhau
  let cx = tx;
  let cy = ty;
  if (muc.length >= 2) {
    let sx = 0;
    let sy = 0;
    for (const f of muc) {
      sx += f.x;
      sy += f.y;
    }
    cx = sx / muc.length;
    cy = sy / muc.length;
  }
  const doan: { ax: number; ay: number; dir: number; len: number }[] = [];
  for (const e of muc) {
    const d = dist(e, { x: cx, y: cy });
    const dir = angleTo(e, { x: cx, y: cy });
    doan.push({ ax: e.x, ay: e.y, dir, len: Math.max(22, d) });
    if (e.k !== 'boss' && e.k !== 'coc' && d > 12) {
      const keo = Math.min(d - 10, 44);
      walkTo(e, e.x + Math.cos(dir) * keo, e.y + Math.sin(dir) * keo);
      e.pull = { x: cx, y: cy, t: 0.24 };
    }
    if (co > 0) {
      const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : undefined;
      hitFoe(e, co, el, o.noReact ? { noReact: 1, a: dir, stun } : { sk: 1, a: dir, stun });
    }
    if (o.slow) {
      e.slow = Math.max(e.slow, o.slow);
    }
    noTrung(e, 14, el, 0.85);
  }
  st.soKeoTu += muc.length;
  const L = 0.34;
  addFx({
    l: L,
    draw() {
      const u = clamp(this.t / L, 0, 1);
      for (let i = 0; i < doan.length; i++) {
        const q = doan[i];
        veChuSMem(q.ax, q.ay - BODY_Y, q.len, q.dir, u, el, 2, 18, 0.16, 0.9 * (1 - u * 0.5), i % 2 ? -1 : 1);
      }
    },
  });
  ringFx(cx, cy, 42, ELEMENTS[el].c, 0.28, 0);
  playSound('swing', 1.38, 0.44);
  void o.giu;
  return muc;
}

/** Bước khung hình của Ngân Xà Ấn: ghi nhận mốc vừa lướt né và xoay dải kiếm mềm quanh thân con mồi */
export function anNhuyenKiemBuoc(dt: number, l: Seal[]): void {
  const s = layNk();
  const p = game.p;
  if (p.dash?.g || p.after > 0) {
    s.lucLuot = game.t;
  }
  for (const o of l) {
    o.a += dt * 3.8;
  }
}
