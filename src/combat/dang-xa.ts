// Chuỗi đòn thường và trọng kích của 2 dạng binh khí tầm xa Đợt A (T87): nỏ và phiến.
import { playSound } from '../core/audio';
import { hitArea } from '../core/damage';
import { monEl } from '../core/dang-binh';
import { addFx, addShot, later, shakeScreen } from '../core/effects';
import { clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';
import type { ElementId } from '../types';
import type { DangHeavy, DangMove } from './dang-can';
import { elementVerb } from './element-verbs';
import { burstFx, ringFx, slashFx, thrustFX } from './fx';
import { heroBodyY, lunge, onHitFeel } from './hits';

/** Thời gian nạp tên sau 4 loạt liên châu của Nỏ */
export const NO_NAP_GIAY = 0.9;

interface NoState {
  /** Mũi đầu tiên sau khi nạp tên xuyên cả hàng */
  napXuyen: boolean;
  /** Thời điểm nạp tên xong (theo game.t) */
  napDen: number;
  /** Số lần đã nạp tên trong ván (cho bài kiểm xác minh) */
  lanNap: number;
}

let noGame: unknown = null;
let noSt: NoState = { napXuyen: false, napDen: 0, lanNap: 0 };

function layNo(): NoState {
  if (noGame !== game) {
    noGame = game;
    noSt = { napXuyen: false, napDen: 0, lanNap: 0 };
  }
  return noSt;
}

/** Đọc trạng thái nạp tên của Nỏ */
export function noTrangThai(): Readonly<NoState> {
  return layNo();
}

/** Bắn một mũi tên nỏ; xuyên = true là mũi đầu sau khi nạp xuyên cả hàng */
function banMuiNo(a: number, el: ElementId, ve: ElementId, co: number, xuyen: boolean, fin?: ElementId): void {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  addShot({
    x: p.x + Math.cos(a) * 20,
    y: heroBodyY() + Math.sin(a) * 18,
    a,
    v: xuyen ? 500 : 400,
    l: xuyen ? 0.85 : 0.72,
    co: xuyen ? co * 1.45 : co,
    el,
    ve,
    k: 'arrow',
    big: xuyen ? 1.55 : 1,
    pierce: xuyen ? 99 : 1,
    c: col,
    r: xuyen ? 8 : 5,
    st: 1,
    sweet: 0.19,
    ...(fin ? { fin } : {}),
  });
  if (xuyen) {
    thrustFX(a, 110, ve, { w: 0.7, l: 0.2 });
    playSound('arrow_shoot', 0.78, 0.52);
  } else {
    playSound('arrow_shoot', 1.18, 0.3);
  }
}

/** Bắn một loạt liên châu 3 mũi của Nỏ */
function banLoatNo(a: number, el: ElementId, co: number, laCuoi: boolean): void {
  const ve = monEl(el);
  const col = ELEMENTS[ve].c;
  const st = layNo();
  const xuyenDau = st.napXuyen;
  if (xuyenDau) {
    st.napXuyen = false;
  }
  for (let i = 0; i < 3; i++) {
    later(i * 0.06, () => {
      const lech = i === 0 ? 0 : i === 1 ? -0.045 : 0.045;
      banMuiNo(a + lech, el, ve, co, i === 0 && xuyenDau, laCuoi && i === 2 ? el : undefined);
    });
  }
  lunge(a + Math.PI, laCuoi ? 45 : 16);
  if (laCuoi) {
    // Sau loạt thứ 4 phải nạp tên 0,9 giây; xong thì mũi đầu loạt kế xuyên cả hàng
    later(0.18, () => {
      const s = layNo();
      s.napDen = game.t + NO_NAP_GIAY;
      s.napXuyen = true;
      s.lanNap++;
      const p = game.p;
      playSound('parry', 1.35, 0.3);
      addFx({
        l: NO_NAP_GIAY,
        draw() {
          const k = clamp(this.t / NO_NAP_GIAY, 0, 1);
          const r = 16 + (1 - k) * 10;
          if (net.bat()) {
            net.song(p.x, p.y - 4, r, k, { el: ve, alpha: 0.65, manh: 0.7 });
          } else {
            gfx.ring(0, col, p.x, p.y - 4, r, r * 0.68, 2, 0.75);
          }
        },
        end() {
          ringFx(p.x, heroBodyY(), 22, col, 0.25);
          playSound('unlock', 1.55, 0.35);
        },
      });
    });
  }
}

/** Phóng một lưỡi gió hình cánh cung của Phiến */
function quatLuoiGio(a: number, el: ElementId, ve: ElementId, co: number, fanDir: number, big = 1): void {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  addShot({
    x: p.x + Math.cos(a) * 24,
    y: heroBodyY() + Math.sin(a) * 22,
    a,
    v: 270,
    l: 0.62,
    co,
    el,
    ve,
    k: 'fan',
    fanDir,
    big,
    pierce: 4,
    r: 18 * big,
    c: col,
    knockback: 45,
    st: 1,
  });
  slashFx(a, 28 * big, fanDir, ve, 0.72 * big);
  playSound('swing', 1.15, 0.36);
}

/** Quạt lốc nhỏ đẩy quái ra ở nhịp cuối hoặc trọng kích của Phiến */
function quatLoc(a: number, el: ElementId, ve: ElementId, co: number, r: number, dur: number, hits: number, knock: number): void {
  const p = game.p;
  const col = ELEMENTS[ve].c;
  let lx = p.x + Math.cos(a) * 32;
  let ly = p.y + Math.sin(a) * 32;
  const spd = 120;
  let tick = 0;
  const step = dur / hits;
  const hitAll = new Set<(typeof game.foes)[number]>();
  playSound('magic_cast', 1.05, 0.45);
  addFx({
    l: dur,
    up(dt: number) {
      lx += Math.cos(a) * spd * dt;
      ly += Math.sin(a) * spd * dt;
      while (tick < hits && this.t >= tick * step + 0.05) {
        tick++;
        const near = game.foes.filter((e) => !e.dead && dist({ x: lx, y: ly }, e) < r + e.r);
        for (const e of near) {
          hitAll.add(e);
        }
        hitArea(lx, ly, r, co, el, { a, knockback: knock, st: 1 });
        onHitFeel(near, { stop: 0.025, quake: 2 });
      }
    },
    draw() {
      const k = this.t / dur;
      const fade = clamp((1 - k) * 2.5, 0, 1);
      if (net.bat()) {
        net.chem(lx, ly - 10, r * 1.05, this.t * 14, 0.35, { el: ve, cung: 4.4, alpha: 0.9 * fade, day: 1.05 });
        net.song(lx, ly, r, (this.t * 2.8) % 1, { el: ve, alpha: 0.72 * fade });
      } else {
        gfx.ring(1, col, lx, ly - 10, r * 0.9, r * 0.62, 2.5, 0.85 * fade);
        gfx.ring(0, col, lx, ly, r * 0.65, r * 0.45, 2, 0.65 * fade);
      }
      gfx.light(lx, ly - 8, r * 2.1, col, 0.8 * fade);
    },
    end() {
      elementVerb(el, { t: 'ring', x: lx, y: ly, a, r, w: 'truong' }, [...hitAll]);
    },
  });
}

export const DANG_XA_MOVES: Record<'no' | 'phien', DangMove[]> = {
  no: [
    (a, el, _c, co) => banLoatNo(a, el, co, false),
    (a, el, _c, co) => banLoatNo(a, el, co, false),
    (a, el, _c, co) => banLoatNo(a, el, co, false),
    (a, el, _c, co) => banLoatNo(a, el, co, true),
  ],

  phien: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      later(0.07, () => quatLuoiGio(a, el, ve, co, 1, 1));
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      later(0.07, () => quatLuoiGio(a, el, ve, co, -1, 1));
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      later(0.08, () => {
        quatLuoiGio(a - 0.16, el, ve, co, 1, 0.9);
        quatLuoiGio(a + 0.16, el, ve, co, -1, 0.9);
      });
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a + Math.PI, 35);
      later(0.12, () => {
        quatLoc(a, el, ve, co, 38, 0.66, 3, 150);
        burstFx(game.p.x + Math.cos(a) * 24, heroBodyY() + Math.sin(a) * 20, 14, ve);
      });
    },
  ],
};

export const DANG_XA_HEAVY: Record<'no' | 'phien', DangHeavy> = {
  no(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    const count = lv > 1 ? 5 : 3;
    const co = lv > 1 ? 0.64 : 0.56;
    lunge(a + Math.PI, 120);
    shakeScreen(lv * 2);
    for (let i = 0; i < count; i++) {
      later(i * 0.055, () => {
        const lech = (i - (count - 1) * 0.5) * 0.035;
        addShot({
          x: p.x + Math.cos(a) * 20,
          y: heroBodyY() + Math.sin(a) * 18,
          a: a + lech,
          v: 580,
          l: 0.55,
          co,
          el,
          ve,
          k: 'arrow',
          big: 1.5,
          pierce: 99,
          r: 8,
          c: col,
          knockback: 90,
          st: 1,
        });
        playSound('arrow_shoot', 0.8 + i * 0.06, 0.45);
      });
    }
    thrustFX(a, lv > 1 ? 180 : 120, ve, { w: 0.9, l: 0.32 });
    later(0.22, () => {
      const m = game.foes.filter((e) => !e.dead && dist(p, e) < (lv > 1 ? 240 : 170));
      elementVerb(el, { t: 'line', x: p.x + Math.cos(a) * 35, y: p.y + Math.sin(a) * 35, a, r: 140, w: 'cung' }, m);
    });
  },

  phien(a, el, _c, lv, _T) {
    const p = game.p;
    const ve = monEl(el);
    p.swing!.fr = [5, 6, 8, 8];
    lunge(a + Math.PI, 45);
    shakeScreen(lv * 3);
    later(0.08, () => {
      quatLuoiGio(a - 0.22, el, ve, lv > 1 ? 0.65 : 0.42, 1, 1.15);
      quatLuoiGio(a + 0.22, el, ve, lv > 1 ? 0.65 : 0.42, -1, 1.15);
      quatLoc(a, el, ve, lv > 1 ? 0.52 : 0.34, lv > 1 ? 56 : 42, lv > 1 ? 0.95 : 0.68, 4, 175);
    });
  },
};
