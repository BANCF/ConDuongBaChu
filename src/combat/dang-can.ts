// Chuỗi đòn thường và trọng kích của 6 dạng binh khí cận chiến Đợt A (T87): song kiếm, trọng kiếm, phủ, liêm, côn, trảo.
import { boCam } from '../core/bo-binh';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { monEl } from '../core/dang-binh';
import { addFx, addShot, addSparks, later, shakeScreen } from '../core/effects';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { KHIEN_KINH } from '../data/weapons';
import { gfx, net } from '../render/view';
import type { ElementId, Foe, HitOptions, Target } from '../types';
import { khacHonRia } from './an-bo-liem';
import { elementVerb } from './element-verbs';
import { boomFx, burstFx, clawFx, dustFx, ringFx, slashFx, spikeFx, spinFX, thrustFX } from './fx';
import { heroBodyY, hitArc, hitLine, lunge, onHitFeel } from './hits';

export type DangMove = (a: number, el: ElementId, c: string, co: number) => void;
export type DangHeavy = (a: number, el: ElementId, c: string, lv: 1 | 2, T: Target) => void;

/** Trạng thái vết rách chảy máu của Trảo, tách theo từng ván game */
interface RachSlot {
  n: number;
  t: number;
  el: ElementId;
  ve: ElementId;
  fxOn: boolean;
}
let rachGame: unknown = null;
let rachMap = new WeakMap<Foe, RachSlot>();

function soRach(): WeakMap<Foe, RachSlot> {
  if (rachGame !== game) {
    rachGame = game;
    rachMap = new WeakMap<Foe, RachSlot>();
  }
  return rachMap;
}

/** Số tầng vết rách chảy máu đang còn hạn trên quái e (0..5) */
export function clawBleedCount(e: Foe): number {
  const s = soRach().get(e);
  return s && s.t > game.t && !e.dead ? s.n : 0;
}

/** Vẽ vệt chém phụ mảnh hơn cho song kiếm / liêm / côn trên lớp net hoặc fallback */
function vetSac(x: number, y: number, r: number, a: number, lat: number, ve: ElementId, cung = 2.4, day = 1): void {
  const col = ELEMENTS[ve].c;
  addFx({
    l: 0.22,
    draw() {
      const k = this.t / 0.22;
      if (net.bat()) {
        net.chem(x, y, r, a, k, { el: ve, cung, lat, day, alpha: 0.95 });
        return;
      }
      gfx.ring(1, col, x, y, r * (0.7 + 0.3 * k), r * 0.55, 2.5 * (1 - k) + 0.8, 0.85 * (1 - k));
    },
  });
}

/** Trúng theo cung của Liêm: kéo quái nhẹ vào trong, đánh từ rìa lưỡi mạnh hơn đánh sát */
function hitScythe(a: number, rg: number, arc: number, co: number, el: ElementId, pullForce: number, o: HitOptions = {}): Foe[] {
  const p = game.p;
  const h: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const d = dist(p, e) - e.r;
    if (d > rg) {
      continue;
    }
    if (arc > 6 || angleDiff(angleTo(p, e), a) < arc / 2 + Math.atan2(e.r, Math.max(8, dist(p, e)))) {
      h.push(e);
      const edge = d >= rg * 0.42;
      const mul = edge ? 1.28 : 0.86;
      const dir = angleTo(p, e);
      hitFoe(e, co * mul, el, {
        a: dir,
        st: 1,
        ...o,
        knockback: -pullForce,
      });
      if (boCam() === 'liem' && d > rg * 0.5 && !e.dead) {
        khacHonRia(e);
      }
      if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
        const pull = Math.min(12, Math.max(0, d - 16) * 0.24);
        if (pull > 0.5) {
          walkTo(e, e.x - Math.cos(dir) * pull, e.y - Math.sin(dir) * pull);
        }
      }
    }
  }
  onHitFeel(h, o);
  return h;
}

/** Ghi vết rách chảy máu lên quái khi Trảo trúng; đủ 5 vết thì nhịp kế xé bùng */
function apVetRach(e: Foe, co: number, el: ElementId, ve: ElementId, a: number): void {
  if (e.dead) {
    return;
  }
  const map = soRach();
  const col = ELEMENTS[ve].c;
  const cur = map.get(e);
  const alive = cur && cur.t > game.t ? cur : null;
  if (alive && alive.n >= 5) {
    // Vết đã đầy 5 tầng: xé bùng ngay ở nhịp kế
    alive.n = 0;
    alive.t = 0;
    hitFoe(e, 0.55 + co * 0.85, el, { a, knockback: 90, noReact: 1, stop: 0.06, quake: 5 });
    clawFx(a + 0.5, 1, col, e, 4);
    clawFx(a - 0.5, -1, '#ff5a5a', e, 4);
    burstFx(e.x, e.y - BODY_Y, 26, ve, 1.1);
    ringFx(e.x, e.y - BODY_Y, 32, '#ff6858', 0.3);
    addSparks(e.x, e.y - BODY_Y, '#ff4d4d', 12, 160);
    playSound('explosion', 1.35, 0.45);
    return;
  }
  const slot: RachSlot = alive ?? { n: 0, t: 0, el, ve, fxOn: false };
  slot.n = Math.min(5, slot.n + 1);
  slot.t = game.t + 5;
  slot.el = el;
  slot.ve = ve;
  map.set(e, slot);
  if (!slot.fxOn) {
    slot.fxOn = true;
    let tick = 0.5;
    addFx({
      l: 5.5,
      up(dt: number) {
        if (e.dead || slot.n <= 0 || slot.t <= game.t) {
          slot.fxOn = false;
          this.t = this.l;
          return;
        }
        // Gia hạn vòng đời hiệu ứng theo hạn mới nhất của vết rách
        if (this.l - this.t < 0.6 && slot.t > game.t) {
          this.l = this.t + Math.min(5.2, slot.t - game.t + 0.2);
        }
        tick -= dt;
        if (tick <= 0) {
          tick += 0.5;
          hitFoe(e, 0.048 * slot.n, slot.el, { noReact: 1 });
          addSparks(e.x, e.y - BODY_Y, '#ff5858', 2 + slot.n, 60);
        }
      },
      draw() {
        if (e.dead || slot.n <= 0) {
          return;
        }
        const y = e.y - BODY_Y - 12;
        for (let i = 0; i < slot.n; i++) {
          const x = e.x + (i - (slot.n - 1) * 0.5) * 5;
          gfx.line(1, '#ff5a52', x - 1.5, y - 3, x + 1.5, y + 3, 2, 0.85);
        }
      },
    });
  }
}

/** Đòn thường từng nhịp của 6 dạng cận chiến */
export const DANG_CAN_MOVES: Record<'song_kiem' | 'trong_kiem' | 'phu' | 'liem' | 'con' | 'trao', DangMove[]> = {
  song_kiem: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 55);
      later(0.03, () => {
        hitArc(a, 34, 1.9, co, el, { knockback: 18, stop: 0.02 });
        slashFx(a, 34, 1, ve, 0.96);
      });
      playSound('slash', 1.25, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 55);
      later(0.03, () => {
        hitArc(a, 34, 1.9, co, el, { knockback: 18, stop: 0.02 });
        slashFx(a, 34, -1, ve, 0.96);
      });
      playSound('slash', 1.38, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 70);
      later(0.03, () => {
        hitArc(a, 36, 2.0, co * 0.52, el, { knockback: 16, stop: 0.02 });
        slashFx(a + 0.14, 36, 1, ve, 1.0);
      });
      later(0.09, () => {
        hitArc(a, 36, 2.0, co * 0.48, el, { knockback: 20, stop: 0.025 });
        slashFx(a - 0.14, 36, -1, ve, 1.0);
      });
      playSound('slash', 1.32, 0.4);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 95);
      later(0.04, () => {
        hitLine(a, 48, 10, co, el, { knockback: 28, stop: 0.028 });
        thrustFX(a, 50, ve, { side: -5, w: 0.65, l: 0.17 });
        thrustFX(a, 50, ve, { side: 5, w: 0.65, l: 0.17 });
      });
      playSound('swing', 1.45, 0.38);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 65);
      later(0.04, () => {
        hitArc(a, 38, 2.3, co, el, { knockback: 30, stop: 0.03 });
        slashFx(a, 38, 1, ve, 1.15);
        vetSac(game.p.x + Math.cos(a) * 10, heroBodyY() + Math.sin(a) * 10, 38, a, -1, ve, 2.3, 0.9);
      });
      playSound('slash', 1.18, 0.42);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      // Nhịp cuối xoay người hai vòng
      later(0.06, () => {
        hitArc(a, 42, 9, co, el, { knockback: 35, stop: 0.035, quake: 2 });
        spinFX(42, ve, 0.22, 1.0);
        playSound('slash', 1.05, 0.45);
      });
      later(0.2, () => {
        const h = hitArc(a, 44, 9, co * 1.1, el, { knockback: 85, stop: 0.075, quake: 4 });
        spinFX(46, ve, 0.28, 1.15);
        ringFx(game.p.x, game.p.y - 6, 46, col, 0.28);
        playSound('slash', 0.88, 0.52);
        elementVerb(el, { t: 'arc', x: game.p.x, y: game.p.y, a, r: 38, arc: 2.6, w: 'kiem' }, h);
      });
    },
  ],

  trong_kiem: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      // Đang vung khó bị ngắt: tạo lớp kiên cố ngắn
      addShield(game.p.max * 0.025, 0.65);
      lunge(a, 65);
      later(0.18, () => {
        hitArc(a, 48, 2.7, co, el, { knockback: 95, stop: 0.065, quake: 4 });
        slashFx(a, 50, 1, ve, 1.85);
        vetSac(game.p.x + Math.cos(a) * 14, heroBodyY() + Math.sin(a) * 14, 52, a, 1, ve, 2.7, 1.35);
      });
      playSound('chop', 0.78, 0.5);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      addShield(game.p.max * 0.035, 0.85);
      lunge(a, 110);
      playSound('swing', 0.65, 0.55);
      later(0.26, () => {
        const p = game.p;
        const x = p.x + Math.cos(a) * 28;
        const y = p.y + Math.sin(a) * 28;
        const h = hitArc(a, 52, 2.2, co * 0.65, el, { knockback: 115, stop: 0.1, quake: 8, stun: 0.3 });
        slashFx(a, 50, -1, ve, 2.0);
        ringFx(x, y, 42, col, 0.38, 0);
        dustFx(x, y, 14);
        playSound('explosion', 0.82, 0.52);
        // Sóng đất chạy thẳng về phía trước
        later(0.05, () => {
          hitLine(a, 96, 17, co * 0.42, el, { knockback: 95, stun: 0.22, stop: 0.04, quake: 5 });
          for (let i = 1; i <= 3; i++) {
            const sx = p.x + Math.cos(a) * (24 + i * 24);
            const sy = p.y + Math.sin(a) * (24 + i * 24);
            later(i * 0.035, () => {
              spikeFx(sx, sy, ve, 0.85 + i * 0.12, 0.18);
              ringFx(sx, sy, 18 + i * 5, col, 0.28, 0);
            });
          }
          addFx({
            lay: 0,
            l: 1.1,
            draw() {
              const k = clamp(1.1 - this.t, 0, 1) * 0.7;
              gfx.line(0, '#140f1e', x, y, p.x + Math.cos(a) * 96, p.y + Math.sin(a) * 96, 4, k);
            },
          });
        });
        elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 38, arc: 2.6, w: 'kiem' }, h);
      });
    },
  ],

  phu: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 65);
      later(0.11, () => {
        hitArc(a, 42, 2.2, co, el, { knockback: 80, stop: 0.055, quake: 3 });
        slashFx(a, 42, 1, ve, 1.55);
      });
      playSound('chop', 0.9, 0.48);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 70);
      later(0.12, () => {
        hitArc(a, 45, 3.0, co, el, { knockback: 105, stop: 0.065, quake: 4 });
        slashFx(a, 45, -1, ve, 1.75);
      });
      playSound('chop', 0.78, 0.52);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 40);
      playSound('swing', 0.72, 0.55);
      later(0.12, () => {
        const p = game.p;
        // Quăng rìu bay ra rồi quay về tay; buoc-chung.ts tự đảo hướng, xóa seen để đường về trúng lần hai
        addShot({
          x: p.x + Math.cos(a) * 18,
          y: heroBodyY() + Math.sin(a) * 18,
          a,
          v: 340,
          l: 2.0,
          back: 0.34,
          co,
          el,
          ve,
          k: 'axe',
          pierce: 99,
          r: 17,
          c: col,
          knockback: 70,
          st: 1,
        });
        slashFx(a, 38, 1, ve, 1.3);
        later(0.32, () => {
          const near = game.foes.filter((e) => !e.dead && dist(p, e) < 130);
          elementVerb(el, { t: 'fan', x: p.x, y: p.y, a, r: 78, w: 'dao' }, near);
        });
      });
    },
  ],

  liem: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 45);
      later(0.09, () => {
        hitScythe(a, 50, 3.3, co, el, 48, { stop: 0.04, quake: 2 });
        slashFx(a, 50, 1, ve, 1.55);
      });
      playSound('slash', 0.92, 0.44);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 45);
      later(0.09, () => {
        hitScythe(a, 50, 3.3, co, el, 48, { stop: 0.04, quake: 2 });
        slashFx(a, 50, -1, ve, 1.55);
      });
      playSound('slash', 0.86, 0.44);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 55);
      later(0.1, () => {
        hitScythe(a, 54, 4.0, co, el, 58, { stop: 0.05, quake: 3 });
        slashFx(a, 54, 1, ve, 1.75);
        vetSac(game.p.x, heroBodyY(), 54, a, 1, ve, 3.8, 1.1);
      });
      playSound('slash', 0.78, 0.48);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      later(0.12, () => {
        const h = hitScythe(a, 58, 9, co, el, 68, { stop: 0.075, quake: 5 });
        spinFX(58, ve, 0.36, 1.25);
        vetSac(game.p.x, heroBodyY(), 60, a, 1, ve, 3.6, 1.15);
        vetSac(game.p.x, heroBodyY(), 54, a + Math.PI, -1, ve, 3.2, 1.05);
        playSound('slash', 0.7, 0.55);
        elementVerb(el, { t: 'arc', x: game.p.x, y: game.p.y, a, r: 58, arc: 3.0, w: 'dao' }, h);
      });
    },
  ],

  con: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 40);
      later(0.05, () => {
        hitArc(a, 46, 2.3, co, el, { knockback: 45, stop: 0.03 });
        hitArc(a + Math.PI, 42, 2.0, co * 0.82, el, { knockback: 45, stop: 0.02 });
        slashFx(a, 46, 1, ve, 1.25);
        vetSac(game.p.x - Math.cos(a) * 10, heroBodyY() - Math.sin(a) * 10, 42, a + Math.PI, -1, ve, 2.1, 0.95);
      });
      playSound('swing', 1.1, 0.4);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 40);
      later(0.05, () => {
        hitArc(a, 46, 2.3, co, el, { knockback: 45, stop: 0.03 });
        hitArc(a + Math.PI, 42, 2.0, co * 0.82, el, { knockback: 45, stop: 0.02 });
        slashFx(a, 46, -1, ve, 1.25);
        vetSac(game.p.x - Math.cos(a) * 10, heroBodyY() - Math.sin(a) * 10, 42, a + Math.PI, 1, ve, 2.1, 0.95);
      });
      playSound('swing', 1.2, 0.4);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 50);
      later(0.06, () => {
        hitArc(a, 52, 2.6, co, el, { knockback: 60, stop: 0.035, quake: 2 });
        hitArc(a + Math.PI, 46, 2.4, co * 0.88, el, { knockback: 60, stop: 0.02 });
        slashFx(a, 52, 1, ve, 1.45);
        vetSac(game.p.x, heroBodyY(), 46, a + Math.PI, -1, ve, 2.5, 1.05);
      });
      playSound('swing', 0.96, 0.44);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      lunge(a, 45);
      later(0.06, () => {
        hitArc(a, 50, 2.6, co, el, { knockback: 55, stop: 0.035, quake: 2 });
        hitArc(a + Math.PI, 48, 2.6, co * 0.9, el, { knockback: 55, stop: 0.02 });
        slashFx(a, 50, -1, ve, 1.45);
        vetSac(game.p.x, heroBodyY(), 48, a + Math.PI, 1, ve, 2.6, 1.05);
      });
      playSound('swing', 0.88, 0.45);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 80);
      later(0.11, () => {
        const p = game.p;
        const h = hitArc(a, 54, 9, co, el, { knockback: 125, stop: 0.075, quake: 5, stun: 0.22 });
        spinFX(54, ve, 0.36, 1.18);
        dustFx(p.x, p.y, 10);
        // Côn chống tâm giữa vòng đá xoay
        addFx({
          l: 0.32,
          draw() {
            const k = 1 - this.t / 0.32;
            gfx.line(1, col, p.x, p.y + 4, p.x, p.y - 34, 3.5, k);
            gfx.ring(0, col, p.x, p.y, 48 * (1 - k * 0.2), 32, 2, k);
          },
        });
        playSound('hit_heavy', 1.0, 0.5);
        elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 104, w: 'thuong' }, h);
      });
    },
  ],

  trao: [
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 45);
      const h = hitArc(a, 29, 1.7, co, el, { knockback: 12, stop: 0.02 });
      for (const e of h) {
        apVetRach(e, co, el, ve, a);
      }
      clawFx(a, 1, col, game.p, 20);
      playSound('slash', 1.5, 0.32);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 45);
      const h = hitArc(a, 29, 1.7, co, el, { knockback: 12, stop: 0.02 });
      for (const e of h) {
        apVetRach(e, co, el, ve, a);
      }
      clawFx(a, -1, col, game.p, 20);
      playSound('slash', 1.6, 0.32);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 55);
      const h = hitArc(a, 31, 1.85, co, el, { knockback: 18, stop: 0.028 });
      for (const e of h) {
        apVetRach(e, co, el, ve, a);
      }
      clawFx(a, 1, col, game.p, 22);
      playSound('slash', 1.38, 0.36);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      lunge(a, 90);
      later(0.05, () => {
        const h = hitArc(a, 33, 1.9, co, el, { knockback: 26, stop: 0.035, quake: 2 });
        for (const e of h) {
          apVetRach(e, co, el, ve, a);
        }
        clawFx(a, -1, col, game.p, 24);
        dustFx(game.p.x, game.p.y, 4);
      });
      playSound('slash', 1.22, 0.4);
    },
    (a, el, _c, co) => {
      const ve = monEl(el);
      const col = ELEMENTS[ve].c;
      later(0.1, () => {
        const p = game.p;
        const h = hitArc(a, 38, 2.2, co, el, { knockback: 85, stop: 0.075, quake: 5 });
        for (const e of h) {
          apVetRach(e, co, el, ve, a);
        }
        clawFx(a + 0.16, 1, col, p, 24);
        clawFx(a - 0.16, -1, col, p, 24);
        if (h.length) {
          addShield(p.max * KHIEN_KINH.phan, 3);
        }
        playSound('hit_heavy', 1.15, 0.45);
        elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 28, y: p.y + Math.sin(a) * 28, a, w: 'quyen' }, h);
      });
    },
  ],
};

/** Song kiếm sau lướt né: hai nhịp đầu ra liền tay */
export function songKiemDash(a: number, el: ElementId, c: string, co0: number, co1: number): void {
  lunge(a, 150);
  game.p.invulnT = Math.max(game.p.invulnT, 0.12);
  DANG_CAN_MOVES.song_kiem[0](a, el, c, co0);
  later(0.09, () => {
    DANG_CAN_MOVES.song_kiem[1](a, el, c, co1);
  });
}

/** Trọng kích riêng của 6 dạng cận chiến, sức ngang trọng kích loại mẹ */
export const DANG_CAN_HEAVY: Record<'song_kiem' | 'trong_kiem' | 'phu' | 'liem' | 'con' | 'trao', DangHeavy> = {
  song_kiem(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    p.swing!.fr = [5, 6, 7, 8];
    lunge(a, 90);
    const n = lv > 1 ? 1.5 : 1.1;
    later(0.06, () => {
      // Hai luồng kiếm khí chéo chữ X
      for (const s of [-1, 1]) {
        const ang = a + s * 0.1;
        addShot({
          x: p.x + Math.cos(ang) * 18,
          y: heroBodyY() + Math.sin(ang) * 18,
          a: ang,
          v: 320,
          l: 0.72,
          co: lv > 1 ? 1.18 : 0.7,
          el,
          ve,
          k: 'wave',
          big: n,
          pierce: 99,
          r: 14 * n,
          c: col,
          knockback: 75,
          st: 1,
        });
        slashFx(ang, 40, s, ve, 1.4);
      }
      shakeScreen(lv * 3);
      later(0.24, () => {
        const m = game.foes.filter((e) => !e.dead && dist(p, e) < (lv > 1 ? 160 : 105) && angleDiff(angleTo(p, e), a) < 0.6);
        if (m.length) {
          elementVerb(el, { t: 'line', x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, a, r: 120, w: 'kiem' }, m);
        }
      });
    });
    playSound('slash', 0.9, 0.58);
  },

  trong_kiem(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    p.swing!.fr = [5, 6, 8, 8];
    addShield(p.max * 0.05, 0.7);
    lunge(a, 60);
    const len = lv > 1 ? 156 : 108;
    const co = lv > 1 ? 2.3 : 1.38;
    later(0.12, () => {
      const h = hitLine(a, len, 22, co, el, { knockback: 140, stun: lv > 1 ? 0.5 : 0.3, stop: 0.09, quake: lv * 4 });
      slashFx(a, 54, 1, ve, 2.1);
      const count = lv > 1 ? 5 : 3;
      for (let i = 1; i <= count; i++) {
        const sx = p.x + Math.cos(a) * (i * (len / count));
        const sy = p.y + Math.sin(a) * (i * (len / count));
        later(i * 0.04, () => {
          spikeFx(sx, sy, ve, 1.0 + i * 0.08, 0.25);
          ringFx(sx, sy, 22 + i * 4, col, 0.32, 0);
          dustFx(sx, sy, 6);
        });
      }
      playSound('explosion', 0.75, 0.6);
      elementVerb(el, { t: 'line', x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, a, r: len, w: 'kiem' }, h);
    });
  },

  phu(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    p.swing!.fr = [5, 6, 7, 8];
    shakeScreen(lv * 3);
    playSound('swing', 0.62, 0.65);
    later(0.08, () => {
      addShot({
        x: p.x + Math.cos(a) * 20,
        y: heroBodyY() + Math.sin(a) * 20,
        a,
        v: 400,
        l: 2.5,
        back: lv > 1 ? 0.48 : 0.36,
        co: lv > 1 ? 2.15 : 1.3,
        el,
        ve,
        k: 'axe',
        big: lv > 1 ? 1.55 : 1.2,
        pierce: 99,
        r: lv > 1 ? 24 : 19,
        c: col,
        knockback: 90,
        stun: lv > 1 ? 0.3 : 0.15,
        st: 1,
      });
      slashFx(a, 44, 1, ve, 1.6);
      later(0.4, () => {
        const m = game.foes.filter((e) => !e.dead && dist(p, e) < 160 && angleDiff(angleTo(p, e), a) < 0.6);
        elementVerb(el, { t: 'fan', x: p.x, y: p.y, a, r: 90, w: 'dao' }, m);
      });
    });
  },

  liem(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    const rg = lv > 1 ? 74 : 58;
    p.swing = { t: 0, d: 0.55, a, spin: 1, fr: [7] };
    playSound('slash', 0.68, 0.6);
    later(0.08, () => {
      hitScythe(a, rg, 9, lv > 1 ? 0.95 : 0.65, el, 95, { stop: 0.05, quake: 3 });
      spinFX(rg, ve, 0.3, 1.25);
    });
    later(0.28, () => {
      const h = hitScythe(a, rg + 6, 9, lv > 1 ? 1.55 : 0.9, el, 40, { stop: 0.08, quake: 6, stun: lv > 1 ? 0.3 : 0 });
      spinFX(rg + 6, ve, 0.36, 1.45);
      ringFx(p.x, p.y, rg, col, 0.36, 0);
      playSound('explosion', 1.05, 0.45);
      elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: rg, arc: 6.2, w: 'dao' }, h);
    });
  },

  con(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    const dur = lv > 1 ? 0.64 : 0.44;
    p.attackT = dur + 0.1;
    p.swing = { t: 0, d: dur, a, spin: 1, fr: [7] };
    if (lv > 1) {
      p.dash = { t: 0.24, a, v: 360 };
      p.invulnT = Math.max(p.invulnT, 0.24);
    }
    let n = 0;
    const hits = lv > 1 ? 3 : 2;
    const step = dur / hits;
    addFx({
      l: dur,
      up() {
        if (this.t >= n * step) {
          n++;
          const h = hitArc(a, 54, 9, lv > 1 ? 0.72 : 0.72, el, { knockback: 105, stop: 0.04, quake: 3 });
          spinFX(54, ve, 0.24, 1.15);
          playSound('swing', 0.8 + n * 0.12, 0.45);
          if (n === hits) {
            elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 52, arc: 6.2, w: 'thuong' }, h);
          }
        }
      },
      draw() {
        const q = this.t * 22;
        const x1 = p.x + Math.cos(q) * 44;
        const y1 = heroBodyY() + Math.sin(q) * 32;
        const x2 = p.x - Math.cos(q) * 44;
        const y2 = heroBodyY() - Math.sin(q) * 32;
        gfx.line(1, col, x1, y1, x2, y2, 3.5, 0.85);
        gfx.light(p.x, p.y, 90, col, 0.9);
      },
    });
  },

  trao(a, el, _c, lv) {
    const p = game.p;
    const ve = monEl(el);
    const col = ELEMENTS[ve].c;
    const seen = new Set<Foe>();
    p.swing = { t: 0, d: 0.4, a, fr: [7] };
    p.dash = { t: lv > 1 ? 0.2 : 0.14, a, v: 460 };
    p.invulnT = Math.max(p.invulnT, 0.28);
    playSound('slash', 0.75, 0.6);
    addFx({
      l: 0.24,
      up() {
        for (const e of game.foes) {
          if (!e.dead && !seen.has(e) && dist(p, e) < 28 + e.r) {
            seen.add(e);
            const st = clawBleedCount(e);
            const bonus = st > 0 ? st * 0.26 : 0;
            if (st > 0) {
              soRach().delete(e);
              burstFx(e.x, e.y - BODY_Y, 24, ve);
            }
            hitFoe(e, (lv > 1 ? 1.95 : 1.25) + bonus, el, { a, knockback: 160, stun: 0.35, st: 1 });
            clawFx(a + 0.25, 1, col, e, 4);
            clawFx(a - 0.25, -1, col, e, 4);
            game.stop = 0.07;
            shakeScreen(6);
          }
        }
      },
      draw() {
        const x = p.x + Math.cos(a) * 18;
        const y = heroBodyY() + Math.sin(a) * 18;
        gfx.glow(x, y, 28, col, 0.55);
        gfx.light(x, y, 76, col, 1.2);
      },
      end() {
        const h = [...seen].filter((e) => !e.dead);
        onHitFeel(h, {});
        boomFx(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 24, lv > 1 ? 36 : 24, ve);
        elementVerb(el, { t: 'pt', x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24, a, w: 'quyen' }, h);
      },
    });
  },
};
