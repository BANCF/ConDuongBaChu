// Chuỗi đòn thường và trọng kích của 4 dạng tầm xa/ném Đợt B (T87): hoàn, phi đao, cầm, phất trần.
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { monEl } from '../core/dang-binh';
import { addFx, addShot, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { gfx } from '../render/view';
import type { ElementId, Foe } from '../types';
import type { DangHeavy, DangMove } from './dang-can';
import { KHAC_HE, vetNutDat, vetRoiMem, vetTrangKhuyet } from './dang-can-b';
import { elementVerb } from './element-verbs';
import { burstFx, pillarFx, ringFx, thrustFX } from './fx';
import { heroBodyY, hitArc, hitLine, lunge } from './hits';

// ===== 1. HOÀN (cặp vòng kim cương ném đập nảy 2 con rồi về tay; vòng chưa về thì đánh tay gần) =====
let hoanGame: unknown = null;
let hoanSt = { soLanNay: 0, soLanDanhGan: 0 };
function layHoan() {
  if (hoanGame !== game) {
    hoanGame = game;
    hoanSt = { soLanNay: 0, soLanDanhGan: 0 };
  }
  return hoanSt;
}

/** Đọc trạng thái Hoàn cho bài kiểm */
export const hoanTrangThai = (): Readonly<{ soLanNay: number; soLanDanhGan: number; dangBay: boolean }> => ({
  ...layHoan(),
  dangBay: game.shots.some((s) => s.k === 'ring'),
});

/** Phóng một vòng kim cương đập nảy qua 2 mục tiêu rồi tự quay về tay */
function nemVongHoan(a: number, el: ElementId, ve: ElementId, co: number, big = 1): void {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  addShot({
    x: p.x + Math.cos(a) * 18,
    y: heroBodyY() + Math.sin(a) * 18,
    a,
    v: 330,
    l: 2.2,
    back: 0.48,
    co,
    el,
    ve,
    k: 'ring',
    big,
    pierce: 99,
    r: 14 * big,
    c: col,
    knockback: 42,
    st: 1,
  });
  const o = game.shots[game.shots.length - 1];
  let lastCount = 0;
  let bounced = 0;
  addFx({
    l: 2.2,
    up() {
      if (o.t >= o.l || !game.shots.includes(o)) {
        this.t = this.l;
        return;
      }
      if (!o.ret && o.seen && o.seen.size > lastCount) {
        lastCount = o.seen.size;
        if (bounced < 1) {
          // Tìm mục tiêu thứ hai gần điểm va chạm để vòng đập nảy sang
          let best: Foe | null = null;
          let bd = 165;
          for (const f of game.foes) {
            if (!f.dead && !(game.mode === 'world' && f.born > 0) && !o.seen.has(f)) {
              const d = dist(o, f);
              if (d < bd) {
                bd = d;
                best = f;
              }
            }
          }
          if (best) {
            bounced++;
            layHoan().soLanNay++;
            o.a = Math.atan2(best.y - BODY_Y - o.y, best.x - o.x);
            o.v = 360;
            o.back = Math.max(o.back ?? 0.48, o.t + 0.34);
            ringFx(o.x, o.y, 18, ELEMENTS[KHAC_HE[ve]].c, 0.2);
          } else {
            // Không còn con thứ 2 gần đó thì quay về tay ngay
            o.ret = 1;
            o.seen = new Set<Foe>();
            o.co = (o.co ?? co) * 0.55;
          }
        } else {
          // Đã đập nảy qua 2 con: bật quay về tay, xóa seen để đường về trúng tiếp
          o.ret = 1;
          o.seen = new Set<Foe>();
          o.co = (o.co ?? co) * 0.55;
        }
      }
    },
  });
  vetTrangKhuyet(p.x + Math.cos(a) * 14, heroBodyY() + Math.sin(a) * 14, 34 * big, a, 1, ve, 2.2, 0.18, 0.95);
  playSound('swing', 1.32, 0.42);
}

/** Đánh tay gần của Hoàn khi vòng vẫn đang bay chưa về tay */
function danhGanHoan(a: number, el: ElementId, ve: ElementId, co: number, lat: number): Foe[] {
  layHoan().soLanDanhGan++;
  lunge(a, 52);
  const h = hitArc(a, 36, 2.1, co * 1.12, el, { knockback: 32, stop: 0.03 });
  vetTrangKhuyet(game.p.x + Math.cos(a) * 12, heroBodyY() + Math.sin(a) * 12, 36, a, lat, ve, 2.5, 0.18, 1.05);
  playSound('hit_heavy', 1.45, 0.36);
  return h;
}

// ===== 2. PHI ĐAO (cắm tối đa 6 dao trên quái, nhịp cuối thu hồi hết dao xuyên qua lưng quái) =====
interface DaoSlot {
  n: number;
  t: number;
  ve: ElementId;
  fxOn: boolean;
}
let daoGame: unknown = null;
let daoMap = new WeakMap<Foe, DaoSlot>();
let daoFoes = new Set<Foe>();
let daoThuCount = 0;

function soDao() {
  if (daoGame !== game) {
    daoGame = game;
    daoMap = new WeakMap<Foe, DaoSlot>();
    daoFoes = new Set<Foe>();
    daoThuCount = 0;
  }
  return daoMap;
}

/** Đếm số phi đao đang cắm trên quái e (tối đa 6) */
export function phiDaoCamCount(e: Foe): number {
  const s = soDao().get(e);
  return s && s.t > game.t ? s.n : 0;
}

/** Số lượt thu hồi phi đao trong ván (cho bài kiểm) */
export function phiDaoThuCount(): number {
  soDao();
  return daoThuCount;
}

function camPhiDao(e: Foe, ve: ElementId): void {
  if (e.dead) {
    return;
  }
  const map = soDao();
  const cur = map.get(e);
  const slot: DaoSlot = cur && cur.t > game.t ? cur : { n: 0, t: 0, ve, fxOn: false };
  slot.n = Math.min(6, slot.n + 1);
  slot.t = game.t + 6;
  slot.ve = ve;
  map.set(e, slot);
  daoFoes.add(e);
  if (!slot.fxOn) {
    slot.fxOn = true;
    addFx({
      l: 6.2,
      up() {
        if (e.dead || slot.n <= 0 || slot.t <= game.t) {
          slot.fxOn = false;
          daoFoes.delete(e);
          this.t = this.l;
          return;
        }
        if (this.l - this.t < 0.8 && slot.t > game.t) {
          this.l = this.t + Math.min(6, slot.t - game.t + 0.2);
        }
      },
      draw() {
        if (e.dead || slot.n <= 0) {
          return;
        }
        const col = ELEMENTS[slot.ve].c;
        const cy = e.y - BODY_Y;
        for (let i = 0; i < slot.n; i++) {
          const ang = -1.2 + i * 0.48;
          const x1 = e.x + Math.cos(ang) * 7;
          const y1 = cy + Math.sin(ang) * 6;
          const x2 = e.x + Math.cos(ang) * 15;
          const y2 = cy + Math.sin(ang) * 13;
          gfx.line(1, col, x1, y1, x2, y2, 2.6, 0.95);
          gfx.line(1, '#ffffff', x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5, 1.2, 0.95);
        }
      },
    });
  }
}

function phongPhiDao(a: number, el: ElementId, ve: ElementId, co: number, count: number, spread: number): void {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  for (let i = 0; i < count; i++) {
    const off = count === 1 ? 0 : -spread * 0.5 + (spread * i) / (count - 1);
    addShot({
      x: p.x + Math.cos(a + off) * 16,
      y: heroBodyY() + Math.sin(a + off) * 16,
      a: a + off,
      v: 430,
      l: 0.62,
      co,
      el,
      ve,
      k: 'knf',
      pierce: 0,
      r: 6,
      c: col,
      knockback: 16,
      st: 1,
    });
    const o = game.shots[game.shots.length - 1];
    let cam = false;
    addFx({
      l: 0.65,
      up() {
        if (!cam && o.seen && o.seen.size > 0) {
          cam = true;
          for (const e of o.seen) {
            camPhiDao(e, ve);
          }
          this.t = this.l;
        } else if (o.t >= o.l) {
          this.t = this.l;
        }
      },
    });
  }
  vetTrangKhuyet(p.x + Math.cos(a) * 14, heroBodyY() + Math.sin(a) * 14, 30, a, 1, ve, 1.8, 0.16, 0.85);
  playSound('arrow_shoot', 1.38, 0.34);
}

/** Thu hồi toàn bộ phi đao đang cắm trên quái bay xuyên lưng về tay người chơi */
function thuHoiPhiDao(a: number, el: ElementId, ve: ElementId, co: number): Foe[] {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  const map = soDao();
  const hitAll: Foe[] = [];
  let pulled = 0;
  for (const e of [...daoFoes]) {
    const slot = map.get(e);
    if (e.dead || !slot || slot.n <= 0 || slot.t <= game.t) {
      daoFoes.delete(e);
      continue;
    }
    if (dist(p, e) > 290) {
      continue;
    }
    const n = slot.n;
    slot.n = 0;
    slot.t = 0;
    daoFoes.delete(e);
    pulled += n;
    hitAll.push(e);
    const backAng = angleTo(e, p);
    // Đòn giật rút dao xuyên qua lưng quái + phóng dao thu hồi bay về tay xuyên hàng
    hitFoe(e, co * (0.42 + 0.24 * n), el, { a: backAng, knockback: 35, stop: 0.05, quake: 4 });
    burstFx(e.x, e.y - BODY_Y, 18 + n * 2.5, ve, 1.0);
    ringFx(e.x, e.y - BODY_Y, 24 + n * 3, col, 0.28);
    // Phóng dao thu hồi từ phía sau lưng quái bay xuyên qua về tay người chơi
    const bx = e.x - Math.cos(backAng) * 18;
    const by = e.y - BODY_Y - Math.sin(backAng) * 18;
    addShot({
      x: bx,
      y: by,
      a: backAng,
      v: 470,
      l: Math.min(0.75, (dist(p, e) + 28) / 470),
      co: co * (0.18 + 0.08 * n),
      el,
      ve,
      k: 'knf',
      big: 1.35,
      pierce: 99,
      r: 9,
      c: col,
      knockback: 22,
      noReact: 1,
    });
    thrustFX(backAng, dist(p, e) + 22, KHAC_HE[ve], { w: 0.55, l: 0.22 });
  }
  if (pulled > 0) {
    daoThuCount++;
    ringFx(p.x, heroBodyY(), 30, col, 0.28);
    playSound('explosion', 1.25, 0.52);
  } else {
    // Chưa có dao cắm thì phóng chùm 4 dao xòe mạnh
    phongPhiDao(a, el, ve, co * 0.72, 4, 0.52);
  }
  return hitAll;
}

// ===== 3. CẦM (sóng âm cong hình quạt; bấm đúng khoảng nốt sáng sóng kế rộng hơn; nhịp cuối ba dây cùng rung) =====
interface CamState {
  notTu: number;
  notDen: number;
  soLanDung: number;
}
let camGame: unknown = null;
let camSt: CamState = { notTu: -1, notDen: -1, soLanDung: 0 };

function layCam(): CamState {
  if (camGame !== game) {
    camGame = game;
    camSt = { notTu: -1, notDen: -1, soLanDung: 0 };
  }
  return camSt;
}

/** Đọc trạng thái nốt sáng của Cầm cho bài kiểm */
export const camTrangThai = (): Readonly<CamState> => layCam();

/** Mở cửa sổ nốt sáng sau mỗi nhịp gảy đàn để nhịp kế bấm đúng nhịp mở rộng sóng âm */
function moNotSang(dur: number, ve: ElementId): void {
  const st = layCam();
  st.notTu = game.t + dur - 0.03;
  st.notDen = game.t + dur + 0.38;
  const col = ELEMENTS[ve].c;
  const col2 = ELEMENTS[KHAC_HE[ve]].c;
  const startT = game.t;
  const total = dur + 0.38;
  addFx({
    l: total,
    draw() {
      const now = startT + this.t;
      const p = game.p;
      const inWin = now >= st.notTu && now <= st.notDen;
      const k = clamp((now - startT) / dur, 0, 1);
      const r = inWin ? 24 : 38 - k * 14;
      gfx.ring(1, inWin ? '#ffffff' : col, p.x, p.y - 6, r, r * 0.7, inWin ? 2.6 : 1.4, inWin ? 0.92 : 0.45);
      if (inWin) {
        gfx.ring(1, col2, p.x, p.y - 6, r + 4, (r + 4) * 0.7, 1.6, 0.75);
      }
    },
  });
}

function gaySongAm(a: number, el: ElementId, ve: ElementId, co: number, dur: number, laCuoi: boolean): void {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  const st = layCam();
  const dungNhip = game.t >= st.notTu && game.t <= st.notDen;
  if (dungNhip) {
    st.soLanDung++;
    ringFx(p.x, heroBodyY(), 34, '#ffffff', 0.24);
  }
  const big = dungNhip ? 1.42 : 1.0;
  const mul = dungNhip ? 1.18 : 1.0;
  if (!laCuoi) {
    addShot({
      x: p.x + Math.cos(a) * 20,
      y: heroBodyY() + Math.sin(a) * 20,
      a,
      v: 255,
      l: 0.66,
      co: co * mul,
      el,
      ve,
      k: 'note',
      big,
      pierce: 6,
      r: 20 * big,
      c: col,
      knockback: 35,
      st: 1,
    });
    vetTrangKhuyet(p.x + Math.cos(a) * 16, heroBodyY() + Math.sin(a) * 16, 34 * big, a, 1, ve, 2.4, 0.2, 0.95);
    playSound('magic_cast', dungNhip ? 1.45 : 1.15, 0.42);
    moNotSang(dur, ve);
    return;
  }
  // Nhịp cuối: ba dây cùng rung (3 làn sóng âm hình quạt + cột cộng hưởng!)
  st.notTu = -1;
  st.notDen = -1;
  for (const off of [-0.32, 0, 0.32]) {
    addShot({
      x: p.x + Math.cos(a + off) * 20,
      y: heroBodyY() + Math.sin(a + off) * 20,
      a: a + off,
      v: 265,
      l: 0.72,
      co: co * mul,
      el,
      ve,
      k: 'note',
      big: big * 1.15,
      pierce: 8,
      r: 22 * big,
      c: col,
      knockback: 55,
      st: 1,
    });
  }
  const ex = p.x + Math.cos(a) * 76;
  const ey = p.y + Math.sin(a) * 76;
  vetTrangKhuyet(p.x + Math.cos(a) * 16, heroBodyY() + Math.sin(a) * 16, 56 * big, a, 1, ve, 3.2, 0.3, 1.4);
  pillarFx(ex, ey, ve, 1.0);
  ringFx(ex, ey, 46, col, 0.36, 0);
  playSound('magic_cast', 0.88, 0.56);
  later(0.18, () => {
    const near = game.foes.filter((e) => !e.dead && dist(p, e) < 170);
    elementVerb(el, { t: 'fan', x: p.x, y: p.y, a, r: 95, w: 'truong' }, near);
  });
}

// ===== 4. PHẤT TRẦN (tơ trắng quất dài như roi mềm; nhịp 3 cuốn đạn địch trả lại; nhịp cuối xoay khiên tơ đẩy quái ra) =====
let phatGame: unknown = null;
let phatSt = { soDanDaTra: 0 };
function layPhat() {
  if (phatGame !== game) {
    phatGame = game;
    phatSt = { soDanDaTra: 0 };
  }
  return phatSt;
}

/** Đọc trạng thái Phất trần cho bài kiểm */
export const phatTranTrangThai = (): Readonly<{ soDanDaTra: number }> => layPhat();

/** Cuốn toàn bộ đạn địch trong bán kính r trả ngược về phía quái */
function cuonTraDanDich(r: number, a: number, el: ElementId, ve: ElementId, co: number): number {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  let n = 0;
  for (const o of game.shots) {
    if (!o.foe) {
      continue;
    }
    if (Math.hypot(o.x - p.x, o.y - heroBodyY()) <= r) {
      const target = nearestFoe(o, 260);
      const backA = target ? Math.atan2(target.y - BODY_Y - o.y, target.x - o.x) : Math.atan2(-(o.vy ?? 0), -(o.vx ?? -1));
      o.foe = 0;
      o.a = Number.isFinite(backA) ? backA : a;
      o.v = 350;
      o.t = 0;
      o.l = 1.1;
      o.co = Math.max(0.9, co * 1.1);
      o.el = el;
      o.ve = ve;
      o.k = 'orb';
      o.c = col;
      o.r = Math.max(8, o.r);
      o.pierce = 2;
      o.seen = new Set<Foe>();
      n++;
      layPhat().soDanDaTra++;
      ringFx(o.x, o.y, 18, '#ffffff', 0.24);
    }
  }
  if (n > 0) {
    playSound('parry', 1.32, 0.5);
  }
  return n;
}

/** Đòn thường từng nhịp của 4 dạng tầm xa/ném Đợt B */
export const DANG_XA_B_MOVES: Record<'hoan' | 'phi_dao' | 'cam' | 'phat_tran', DangMove[]> = {
  hoan: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      if (game.shots.some((s) => s.k === 'ring')) {
        danhGanHoan(a, el, ve, co, 1);
      } else {
        nemVongHoan(a, el, ve, co);
      }
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      if (game.shots.some((s) => s.k === 'ring')) {
        danhGanHoan(a, el, ve, co, -1);
      } else {
        nemVongHoan(a, el, ve, co);
      }
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      if (game.shots.some((s) => s.k === 'ring')) {
        danhGanHoan(a, el, ve, co * 1.08, 1);
      } else {
        nemVongHoan(a, el, ve, co * 1.06, 1.1);
      }
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      const p = game.p;
      if (game.shots.some((s) => s.k === 'ring')) {
        const h = danhGanHoan(a, el, ve, co * 1.15, 1);
        vetTrangKhuyet(p.x, heroBodyY(), 46, a, 1, ve, 4.4, 0.26, 1.3);
        ringFx(p.x, p.y - 4, 44, col, 0.3, 0);
        elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 32, y: p.y + Math.sin(a) * 32, a, w: 'quyen' }, h);
      } else {
        nemVongHoan(a, el, ve, co * 1.15, 1.25);
        vetTrangKhuyet(p.x, heroBodyY(), 48, a, -1, ve, 4.0, 0.28, 1.3);
        ringFx(p.x, p.y - 4, 42, col, 0.3, 0);
        later(0.24, () => {
          const near = game.foes.filter((e) => !e.dead && dist(p, e) < 130);
          elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 40, y: p.y + Math.sin(a) * 40, a, w: 'quyen' }, near);
        });
      }
    },
  ],

  phi_dao: [
    (a, el, _c, co) => phongPhiDao(a, el, monEl(el), co, 2, 0.22),
    (a, el, _c, co) => phongPhiDao(a, el, monEl(el), co, 3, 0.34),
    (a, el, _c, co) => phongPhiDao(a, el, monEl(el), co, 3, 0.36),
    (a, el, _c, co) => phongPhiDao(a, el, monEl(el), co, 4, 0.48),
    (a, el, _c, co) => {
      const ve = monEl(el);
      const p = game.p;
      lunge(a + Math.PI, 34);
      later(0.06, () => {
        const h = thuHoiPhiDao(a, el, ve, co);
        vetTrangKhuyet(p.x, heroBodyY(), 44, a, 1, ve, 3.2, 0.26, 1.25);
        elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 60, y: p.y + Math.sin(a) * 60, a, w: 'cung' }, h);
      });
    },
  ],

  cam: [
    (a, el, _c, co) => gaySongAm(a, el, monEl(el), co, 0.42, false),
    (a, el, _c, co) => gaySongAm(a, el, monEl(el), co, 0.42, false),
    (a, el, _c, co) => gaySongAm(a, el, monEl(el), co, 0.44, false),
    (a, el, _c, co) => gaySongAm(a, el, monEl(el), co, 0.64, true),
  ],

  phat_tran: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 32);
      later(0.06, () => {
        hitLine(a, 82, 13, co, el, { knockback: 32, stop: 0.03 });
        vetRoiMem(game.p.x, heroBodyY(), a, 86, ve, 11, 0, true, 0.22);
        vetTrangKhuyet(game.p.x + Math.cos(a) * 28, heroBodyY() + Math.sin(a) * 28, 36, a, 1, ve, 2.0, 0.2, 0.95);
      });
      playSound('swing', 1.25, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 32);
      later(0.06, () => {
        hitLine(a, 82, 13, co, el, { knockback: 32, stop: 0.03 });
        vetRoiMem(game.p.x, heroBodyY(), a, 86, ve, 11, 2.6, true, 0.22);
        vetTrangKhuyet(game.p.x + Math.cos(a) * 28, heroBodyY() + Math.sin(a) * 28, 36, a, -1, ve, 2.0, 0.2, 0.95);
      });
      playSound('swing', 1.32, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const p = game.p;
      // Nhịp 3: quất vòng tơ trắng cuốn đạn địch trong tầm trả ngược lại!
      later(0.07, () => {
        cuonTraDanDich(110, a, el, ve, co);
        hitArc(a, 66, 3.4, co, el, { knockback: 55, stop: 0.04 });
        vetRoiMem(p.x, heroBodyY(), a, 92, ve, 14, 1.4, true, 0.26);
        vetTrangKhuyet(p.x, heroBodyY(), 66, a, 1, ve, 3.6, 0.26, 1.25);
        ringFx(p.x, p.y - 4, 64, '#f4f8ff', 0.28, 0);
      });
      playSound('swing', 1.05, 0.44);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      const p = game.p;
      // Nhịp cuối: xoay thành khiên tơ trắng đẩy quái ra + điểm nhấn sóng lớn
      later(0.11, () => {
        addShield(p.max * 0.08, 3.2);
        const h = hitArc(a, 64, 9, co, el, { knockback: 145, stop: 0.075, quake: 6, stun: 0.22 });
        vetTrangKhuyet(p.x, heroBodyY(), 66, a, 1, ve, 5.4, 0.34, 1.45);
        vetTrangKhuyet(p.x, heroBodyY(), 52, a + Math.PI, -1, KHAC_HE[ve], 4.8, 0.32, 0.9);
        vetNutDat(p.x, p.y, a, 58, ve, 3);
        ringFx(p.x, p.y - 4, 68, '#f4f8ff', 0.36, 0);
        ringFx(p.x, p.y - 4, 54, col, 0.32, 0);
        playSound('magic_cast', 0.92, 0.54);
        elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 62, arc: 3.2, w: 'truong' }, h);
      });
    },
  ],
};

/** Trọng kích của 4 dạng tầm xa/ném Đợt B */
export const DANG_XA_B_HEAVY: Record<'hoan' | 'phi_dao' | 'cam' | 'phat_tran', DangHeavy> = {
  hoan(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    lunge(a, 45);
    nemVongHoan(a - 0.16, el, ve, tier > 1 ? 0.95 : 0.72, tier > 1 ? 1.35 : 1.15);
    nemVongHoan(a + 0.16, el, ve, tier > 1 ? 0.95 : 0.72, tier > 1 ? 1.35 : 1.15);
    vetTrangKhuyet(p.x, heroBodyY(), 56, a, 1, ve, 4.6, 0.3, 1.4);
    ringFx(p.x, p.y - 4, 52, c, 0.34, 0);
    shakeScreen(tier > 1 ? 8 : 4);
    playSound('explosion', 1.18, 0.54);
    if (tier > 1) {
      later(0.28, () => {
        const near = game.foes.filter((e) => !e.dead && dist(p, e) < 160);
        elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 52, y: p.y + Math.sin(a) * 52, a, w: 'quyen' }, near);
      });
    }
  },

  phi_dao(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    const n = tier > 1 ? 6 : 4;
    phongPhiDao(a, el, ve, tier > 1 ? 0.32 : 0.28, n, 0.72);
    ringFx(p.x, heroBodyY(), 36, c, 0.26);
    later(0.24, () => {
      const h = thuHoiPhiDao(a, el, ve, tier > 1 ? 0.85 : 0.62);
      vetTrangKhuyet(p.x, heroBodyY(), 54, a, -1, ve, 3.8, 0.3, 1.35);
      shakeScreen(tier > 1 ? 8 : 4);
      if (tier > 1) {
        elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 76, y: p.y + Math.sin(a) * 76, a, w: 'cung' }, h);
      }
    });
  },

  cam(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    const waves = tier > 1 ? 3 : 2;
    for (let i = 0; i < waves; i++) {
      later(i * 0.1, () => {
        for (const off of [-0.28, 0, 0.28]) {
          addShot({
            x: p.x + Math.cos(a + off) * 20,
            y: heroBodyY() + Math.sin(a + off) * 20,
            a: a + off,
            v: 280,
            l: 0.76,
            co: tier > 1 ? 0.38 : 0.32,
            el,
            ve,
            k: 'note',
            big: tier > 1 ? 1.5 : 1.25,
            pierce: 8,
            r: 24 * (tier > 1 ? 1.3 : 1.1),
            c,
            knockback: 65,
            st: 1,
          });
        }
        vetTrangKhuyet(
          p.x + Math.cos(a) * 18,
          heroBodyY() + Math.sin(a) * 18,
          56 + i * 10,
          a,
          i % 2 ? -1 : 1,
          ve,
          3.4,
          0.28,
          1.35,
        );
        playSound('magic_cast', 0.92 + i * 0.15, 0.48);
      });
    }
    pillarFx(p.x + Math.cos(a) * 84, p.y + Math.sin(a) * 84, ve, tier > 1 ? 1.2 : 0.85);
    ringFx(p.x + Math.cos(a) * 84, p.y + Math.sin(a) * 84, 56, c, 0.38, 0);
    shakeScreen(tier > 1 ? 9 : 5);
    if (tier > 1) {
      later(0.24, () => {
        const near = game.foes.filter((e) => !e.dead && dist(p, e) < 185);
        elementVerb(el, { t: 'fan', x: p.x, y: p.y, a, r: 105, w: 'truong' }, near);
      });
    }
  },

  phat_tran(a, el, c, tier) {
    const p = game.p;
    const ve = monEl(el);
    addShield(p.max * (tier > 1 ? 0.14 : 0.09), 4);
    cuonTraDanDich(145, a, el, ve, 1.1);
    const h = hitArc(a, tier > 1 ? 78 : 64, 9, tier > 1 ? 1.55 : 1.05, el, {
      knockback: 165,
      stop: 0.09,
      quake: 8,
      stun: tier > 1 ? 0.35 : 0.2,
    });
    for (let i = 0; i < 4; i++) {
      vetRoiMem(p.x, heroBodyY(), a + (i * Math.PI) / 2, 86, ve, 13, i * 1.4, true, 0.32);
    }
    vetTrangKhuyet(p.x, heroBodyY(), 76, a, 1, ve, 5.6, 0.36, 1.6);
    vetNutDat(p.x, p.y, a, 70, ve, 4);
    ringFx(p.x, p.y - 4, 78, '#f4f8ff', 0.38, 0);
    ringFx(p.x, p.y - 4, 62, c, 0.34, 0);
    shakeScreen(tier > 1 ? 9 : 5);
    playSound('explosion', 0.96, 0.58);
    if (tier > 1) {
      elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 74, arc: 3.4, w: 'truong' }, h);
    }
  },
};
