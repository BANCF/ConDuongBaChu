// Chiêu của ba xuất thân và chiêu khi ở yêu hình.
import type { Foe, SkillCast, WeaponId } from '../types';
import { boomFx, clawFx, ringFx } from '../combat/fx';
import { SEAL_MAX, ensureSeals, sealCount } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { healHero, hitFoe } from '../core/damage';
import { addFx, addSparks, shakeScreen } from '../core/effects';
import { emit } from '../core/events';
import { TAU, dist } from '../core/math';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';

// chiêu xuất thân chỉ ra được khi đã có vũ khí nên ở đây không bao giờ là tay không
const heldSealWeapon = () => heldWeapon() as WeaponId;

export const ORIGIN_SKILLS: Record<string, SkillCast> = {
  // ===== XUẤT THÂN =====
  tien(el, c, a, T) {
    const p = game.p;
    const w = heldSealWeapon();
    healHero(p.max * 0.2);
    p.haste = 5;
    for (const k in p.cd) {
      if (k != 'tien') {
        p.cd[k] -= 3;
      }
    }
    for (let i = 0; i < 2; i++) {
      ensureSeals(w, Math.min(SEAL_MAX, sealCount(w) + 1), w == 'kiem' || w == 'quyen' ? p : T);
    }
    ringFx(p.x, p.y, 36, '#c4f2cc', 0.6);
    playSound('level_up', 1, 0.45);
    addFx({
      l: 1.1,
      draw() {
        const t = this.t;
        for (let i = 0; i < 22; i++) {
          const q = i * 0.8 + t * 8;
          const k = (i / 22 + t) % 1;
          const z = Math.sin(q);
          drawSprite('px', p.x + Math.cos(q) * (20 - k * 6), p.y + 4 - k * 50 + z * 5, {
            sx: 1.1,
            sy: 0.5,
            t: i % 3 ? '#a8f0c0' : '#ffffff',
            a: 1.1 - t,
            add: 1,
            d: z > 0 ? DEPTH_TOP + 12 : undefined,
          });
        }
        drawSprite('sl/phong/2', p.x, p.y - 14, {
          s: 0.8,
          r: t * 12,
          a: 0.7 * (1 - t),
          d: DEPTH_TOP + 11,
        });
        gfx.light(p.x, p.y, 90, '#a8f0c0', 1.2 * (1.1 - t));
      },
    });
  },
  ma() {
    const p = game.p;
    p.hp = Math.max(1, p.hp - p.max * 0.1);
    p.rage = 7;
    addSparks(p.x, p.y - BODY_Y, '#ff4a30', 30, 190);
    boomFx(p.x, p.y, 40, 'hoa');
    for (let i = 0; i < 6; i++) {
      addFx({
        l: 0.7,
        draw() {
          const k = this.t / 0.7;
          const q = (i * TAU) / 6;
          drawSprite('bu/hoa/1', p.x + Math.cos(q) * 20, p.y + Math.sin(q) * 12 - k * 26, {
            r: -1.57,
            s: 0.7 * (1 - k) + 0.2,
            a: 1 - k,
            t: '#ff8a8a',
          });
        },
      });
    }
    shakeScreen(6);
    playSound('fireball', 0.6, 0.6);
    playSound('boss_roar', 1.5, 0.3);
  },
  yeu() {
    const p = game.p;
    p.form = 9 + 0.5 * sealCount(heldSealWeapon());
    boomFx(p.x, p.y, 44, 'hoa');
    addSparks(p.x, p.y - BODY_Y, '#fff3dc', 26, 180);
    shakeScreen(6);
    playSound('boss_roar', 1.8, 0.4);
    playSound('fireball', 1.2, 0.4);
    if (game.mode != 'menu') {
      emit('loadout');
    }
  },
  leap(el, c, a, T) {
    const p = game.p;
    const seen = new Set<Foe>();
    p.dash = {
      t: 0.2,
      a,
      v: 480,
    };
    p.invulnT = 0.3;
    p.swing = {
      t: 0,
      d: 0.3,
      a,
    };
    ensureSeals(heldSealWeapon(), Math.min(SEAL_MAX, sealCount(heldSealWeapon()) + 1), T);
    addFx({
      l: 0.24,
      up() {
        for (const e of game.foes) {
          if (!e.dead && !seen.has(e) && dist(p, e) < 24 + e.r) {
            seen.add(e);
            hitFoe(e, 1.8, el, {
              sk: 1,
              a,
              stun: 0.4,
            });
            clawFx(a, 1, '#ffb65e');
          }
        }
      },
      draw() {
        gfx.glow(p.x - Math.cos(a) * 12, p.y - 10 - Math.sin(a) * 12, 26, '#ff9a40', 0.6);
      },
    });
    playSound('swing', 1.2, 0.5);
  },
};
