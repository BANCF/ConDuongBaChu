// Bốn chiêu của linh hồ (T19): vồ tới, phân thân, hồ hỏa, cửu vĩ. Màu theo linh căn của ô chiêu.
import type { Foe, SkillCast, Target } from '../types';
import { boomFx, burstFx, pillarFx, ringFx } from '../combat/fx';
import { clawSweep, huAnh } from '../combat/hu-anh';
import { SEAL_MAX, ensureSeals, sealCount } from '../combat/seals';
import { playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist, rand } from '../core/math';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';
import { CHOT_DUOI } from '../data/yeu-tam';
import type { WeaponId } from '../types';
import { DEPTH_TOP, UNIT, drawSprite, gfx, toPxY } from '../render/view';

/** Chiêu áp sát của yêu thân tặng thêm một khí ấn cho lúc trở lại hình người */
export function giveSeal(T: Target) {
  const w = heldWeapon();
  if (w != 'tay') {
    ensureSeals(w as WeaponId, Math.min(SEAL_MAX, sealCount(w) + 1), T);
  }
}

const TAILS = 9;

export const YEU_HO_LY: Record<string, SkillCast> = {
  leap(el, c, a, T) {
    const p = game.p;
    const seen = new Set<Foe>();
    p.dash = { t: 0.2, a, v: 480 };
    p.invulnT = Math.max(p.invulnT, 0.3);
    p.swing = { t: 0, d: 0.3, a };
    giveSeal(T);
    addFx({
      l: 0.24,
      up() {
        for (const e of game.foes) {
          if (!e.dead && !seen.has(e) && dist(p, e) < 24 + e.r) {
            seen.add(e);
            hitFoe(e, 1.8, el, { sk: 1, a, stun: 0.4 });
            clawSweep(a, 1, el, 1.3, 30, 0.24, 'cao');
            clawSweep(a, -1, el, 1.3, 30, 0.24, 'cao');
            playVfx('chem_x', e.x, e.y - BODY_Y, { el, s: 0.7, v: 1.6, d: DEPTH_TOP + 9 });
          }
        }
      },
      draw() {
        const k = 1 - this.t / 0.24;
        for (let i = 1; i < 5; i++) {
          gfx.glow(p.x - Math.cos(a) * i * 9, p.y - 10 - Math.sin(a) * i * 9, 22 - i * 3, c, 0.5 * k);
        }
      },
    });
    playSound('swing', 1.2, 0.5);
  },

  // ba bóng hồ vây quanh mục tiêu, thay nhau lao xuyên qua
  yt_ao(el, c, a, T) {
    const p = game.p;
    p.invulnT = Math.max(p.invulnT, 0.5);
    p.swing = { t: 0, d: 0.3, a };
    playSound('magic_cast', 1.4, 0.5);
    const L = 1.75;
    const CYC = 0.42;
    const at = { x: T.x, y: T.y };
    const seen: Set<Foe>[] = [new Set(), new Set(), new Set()];
    const turn = [-1, -1, -1];
    /** góc đứng của bóng i trước lần lao thứ n: mỗi lần lao sang phía đối diện, hơi lệch */
    const ang = (i: number, n: number) => a + Math.PI + (i * TAU) / 3 + n * (Math.PI + 0.5);
    const spot = (i: number, t: number) => {
      const u = Math.max(0, t - 0.12 - i * 0.13) / CYC;
      const n = Math.min(3, Math.floor(u));
      const f = Math.min(1, u - n);
      // nửa đầu nhịp thu mình, nửa sau lao qua
      const k = clamp((f - 0.42) / 0.58, 0, 1);
      const q0 = ang(i, n);
      const q1 = ang(i, n + 1);
      const R = 46;
      return {
        x: at.x + Math.cos(q0) * R * (1 - k) + Math.cos(q1) * R * k,
        y: at.y + (Math.sin(q0) * R * (1 - k) + Math.sin(q1) * R * k) * 0.72,
        k,
        n,
        left: Math.cos(q1) < Math.cos(q0),
      };
    };
    for (let i = 0; i < 3; i++) {
      const s = spot(i, 0);
      playVfx('khoi', s.x, s.y - 4, { el, s: 0.8, v: 1.8, a: 0.6 });
    }
    addFx({
      l: L,
      up() {
        if (!T.dead) {
          at.x += (T.x - at.x) * 0.14;
          at.y += (T.y - at.y) * 0.14;
        }
        for (let i = 0; i < 3; i++) {
          const s = spot(i, this.t);
          if (s.n != turn[i]) {
            turn[i] = s.n;
            seen[i].clear();
            if (s.n && i == 0) {
              playSound('slash', 1.3 + s.n * 0.1, 0.35);
            }
          }
          if (s.k <= 0 || s.k >= 1) {
            continue;
          }
          for (const e of game.foes) {
            if (!e.dead && !(e.born > 0) && !seen[i].has(e) && Math.hypot(e.x - s.x, e.y - s.y) < 15 + e.r) {
              seen[i].add(e);
              hitFoe(e, 0.44, el, { sk: 1, a: s.left ? Math.PI : 0 });
            }
          }
        }
      },
      draw() {
        const q = Math.min(1, this.t * 6) * clamp((L - this.t) * 5, 0, 1);
        gfx.ring(0, c, at.x, at.y, 48, 34, 1.5, 0.4 * q);
        for (let i = 0; i < 3; i++) {
          const s = spot(i, this.t);
          const z = Math.sin(s.k * Math.PI) * 16;
          const run = s.k > 0 && s.k < 1;
          const f = `y/anh_ho/${run ? Math.floor(s.k * 6) % 6 : 0}`;
          if (run) {
            for (let j = 1; j < 4; j++) {
              const b = spot(i, this.t - j * 0.035);
              drawSprite(f, b.x, b.y, { fx: s.left, z, t: c, add: 1, a: (0.5 - j * 0.12) * q });
            }
          }
          huAnh(f, s.x, s.y, el, 0.95 * q, { fx: s.left, z });
          gfx.light(s.x, s.y, 40, c, 0.5 * q);
        }
      },
    });
  },

  // hồ hỏa bay ra từ chóp đuôi, lượn vòng rồi đuổi theo quái
  yt_chau(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.45, a };
    playSound('fireball', 1.3, 0.5);
    const near = game.foes.filter((e) => !e.dead && !(e.born > 0) && dist(p, e) < 185).sort((u, v) => dist(p, u) - dist(p, v));
    const n = 8;
    for (let i = 0; i < n; i++) {
      const w = a + Math.PI + (i - (n - 1) / 2) * 0.36;
      const D = near.length ? near[i % near.length] : T;
      const end = { x: D.x, y: D.y };
      const wait = 0.1 + i * 0.065;
      const fly = 0.42;
      const side = i % 2 ? 1 : -1;
      const s0 = { x: 0, y: 0 };
      const trail: [number, number][] = [];
      const pos = (t: number): [number, number] => {
        if (t < wait) {
          const k = Math.min(1, t / 0.16);
          s0.x = p.x + Math.cos(w) * 24 * k;
          s0.y = p.y - 18 + Math.sin(w) * 15 * k - 8 * k;
          return [s0.x, s0.y];
        }
        const u = Math.min(1, (t - wait) / fly);
        const mx = (s0.x + end.x) / 2 - Math.sin(a) * 40 * side + Math.cos(w) * 22;
        const my = (s0.y + end.y) / 2 + Math.cos(a) * 34 * side - 26;
        const v = 1 - u;
        return [v * v * s0.x + 2 * v * u * mx + u * u * end.x, v * v * s0.y + 2 * v * u * my + u * u * (end.y - BODY_Y)];
      };
      addFx({
        l: wait + fly,
        up() {
          if (!D.dead) {
            end.x = D.x;
            end.y = D.y;
          }
        },
        draw() {
          const [x, y] = pos(this.t);
          trail.push([x, y]);
          if (trail.length > 7) {
            trail.shift();
          }
          for (let j = 1; j < trail.length; j++) {
            gfx.line(1, c, ...trail[j - 1], ...trail[j], (j / trail.length) * 7, 0.55 * (j / trail.length));
          }
          drawSprite('bu/' + el + '/1', x, y, {
            r: this.t < wait ? -Math.PI / 2 : Math.atan2(y - (trail[0]?.[1] ?? y), x - (trail[0]?.[0] ?? x)),
            s: 0.55 + 0.06 * Math.sin(this.t * 30 + i),
            d: DEPTH_TOP + 8,
          });
          drawSprite('glow', x, y, { s: 0.12, t: '#ffffff', add: 1, a: 0.9, d: DEPTH_TOP + 9 });
          gfx.light(x, y, 34, c, 0.6);
        },
        end() {
          hitArea(end.x, end.y, 20, 0.52, el, { sk: 1 });
          burstFx(end.x, end.y - BODY_Y, 18, el, 0.95);
          if (i % 2 == 0) {
            playSound('magic_hit', rand(1, 1.3), 0.35);
            shakeScreen(2);
          }
        },
      });
    }
  },

  // cửu vĩ hư ảnh dựng sau lưng, chín chóp đuôi bừng lửa rồi trút xuống
  yt_cuuvi(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.7, a };
    const L = 2.7;
    /** nhịp vẫy đuôi lúc t */
    const vay = (t: number) => Math.floor(t * 6) % 4;
    /** chót đuôi thứ i lúc t, hư ảnh phóng s lần */
    const tip = (i: number, s: number, t: number): [number, number] => {
      const [x, y] = CHOT_DUOI[vay(t)][i];
      return [p.x + (x * s) / UNIT, p.y - 5 + (y * s) / UNIT];
    };
    const size = (t: number) => 0.45 + 0.6 * (1 - (1 - Math.min(1, t / 0.35)) ** 3);
    playSound('boss_roar', 2, 0.4);
    playSound('fireball', 0.7, 0.5);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const s = size(t) + Math.sin(t * 5) * 0.012;
        const k = Math.min(1, t * 5) * clamp((L - t) * 2.4, 0, 1);
        const d = 100 + toPxY(p.y) - 1;
        huAnh('y/cuu_vi/' + vay(t), p.x, p.y - 5, el, 0.9 * k, { s, d }, 0.4 + 0.12 * Math.sin(t * 9));
        for (let i = 0; i < TAILS; i++) {
          const on = clamp((t - 0.35 - i * 0.055) * 8, 0, 1) * (t < 0.95 + i * 0.09 ? 1 : 0);
          if (on) {
            const [x, y] = tip(i, s, t);
            drawSprite(`bo/${el}/${Math.floor(t * 14 + i) % 4}`, x, y + 7, { s: 0.42 * on, d: DEPTH_TOP + 7 });
            gfx.glow(x, y, 15, c, 0.5 * on);
            gfx.light(x, y, 40, c, 0.7 * on);
          }
        }
        gfx.light(p.x, p.y - 30, 170, c, 0.45 * k);
      },
    });
    const at = { x: T.x, y: T.y };
    for (let i = 0; i < TAILS; i++) {
      later(0.95 + i * 0.09, () => {
        if (!T.dead) {
          at.x = T.x;
          at.y = T.y;
        }
        const q = i * 2.4;
        const r = 8 + i * 7;
        const X = at.x + Math.cos(q) * r;
        const Y = at.y + Math.sin(q) * r * 0.72;
        const [sx, sy] = tip(i, size(1), 0.95 + i * 0.09);
        // đốm lửa vọt lên trời rồi giáng thành cột
        addFx({
          l: 0.2,
          draw() {
            const u = this.t / 0.2;
            const x = sx + (X - sx) * u;
            const y = sy + (Y - sy) * u - Math.sin(u * Math.PI) * 60;
            drawSprite('bu/' + el + '/1', x, y, { s: 0.7, r: Math.atan2(Y - sy, X - sx), d: DEPTH_TOP + 8 });
            gfx.glow(x, y, 20, c, 0.5);
          },
          end() {
            pillarFx(X, Y, el, 0.95);
            hitArea(X, Y, 30, 0.72, el, { sk: 1 });
            addSparks(X, Y, c, 6, 150, { up: 60, g: 260 });
            shakeScreen(4);
            playSound(i % 3 ? 'fireball' : 'explosion', rand(0.9, 1.2), 0.35);
          },
        });
      });
    }
    later(2.05, () => {
      boomFx(at.x, at.y, 72, el);
      ringFx(at.x, at.y, 100, '#ffffff', 0.45, 0);
      ringFx(at.x, at.y, 84, c, 0.5, 0);
      hitArea(at.x, at.y, 84, 2.3, el, { sk: 1, stun: 0.6, knockback: 60 });
      for (let i = 0; i < 6; i++) {
        pillarFx(at.x + Math.cos((i * TAU) / 6) * 56, at.y + Math.sin((i * TAU) / 6) * 40, el, 0.8);
      }
      shakeScreen(11);
      game.stop = 0.06;
      playSound('explosion', 0.6, 0.6);
    });
  },
};
