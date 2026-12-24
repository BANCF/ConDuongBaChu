// Chọn nhịp kế tiếp của chuỗi đòn thường.
import { COMBO_MOVES } from './combos';
import { DASH_ATTACK } from './dash-attacks';
import { elementVerb } from './element-verbs';
import { clawFx, ringFx } from './fx';
import { foxStrike, lunge } from './hits';
import { addSeal } from './seals';
import { playSound } from '../core/audio';
import { hitArea } from '../core/damage';
import { later, shakeScreen } from '../core/effects';
import { nearestFoe, pickTarget } from '../core/foes';
import { angleTo, dist } from '../core/math';
import { noteFeat } from '../core/nhiem-vu';
import { heldWeapon, rootAt } from '../core/rules';
import { autoAim, game } from '../core/state';
import { COMBOS } from '../data/combos';
import { ELEMENTS } from '../data/elements';
import { firePowers, onAttackPower } from '../skills/than-thong';

export function heroAttack() {
  const p = game.p;
  if (p.attackT > 0 || p.dash || p.castT > 0.1 || p.charging) {
    return;
  }
  p.buf = 0;
  const el = rootAt(0);
  const c = ELEMENTS[el].c;
  const w = heldWeapon();
  const T = pickTarget(w == 'cung' || w == 'truong' ? 190 : 130);
  if (autoAim && !T.none) {
    p.aim = angleTo(p, T);
  }
  const a = p.aim;
  if (p.form > 0) {
    p.attackT = 0.32;
    p.combo++;
    const f = p.combo % 2 ? 1 : -1;
    p.swing = {
      t: 0,
      d: 0.2,
      a,
    };
    lunge(a, 120);
    foxStrike(a, 34, 2, 0.72, el, {
      knockback: 40,
      st: 1,
    });
    clawFx(a, f, '#ffb65e');
    if (p.combo % 4 == 0) {
      elementVerb(
        el,
        {
          t: 'arc',
          x: p.x,
          y: p.y,
          a,
          r: 30,
          arc: 1.8,
          w: 'kiem',
          sm: 1,
        },
        game.foes.filter((e) => !e.dead && dist(p, e) < 40 + e.r),
      );
    }
    playSound('slash', 1.4, 0.35);
    return;
  }
  const C = COMBOS[w];
  if (p.comboWeapon != w || game.t > (p.last || 0) + 0.75) {
    p.step = 0;
  }
  p.comboWeapon = w;
  if (p.after > 0 && w != 'tay') {
    p.after = 0;
    p.step = 1;
    p.attackT = 0.38;
    p.last = game.t + 0.38;
    p.swing = {
      t: 0,
      d: 0.3,
      a,
      fr: [7],
    };
    DASH_ATTACK[w](a, rootAt(2), ELEMENTS[rootAt(2)].c);
    game.dashAttacks = (game.dashAttacks || 0) + 1;
    return;
  }
  const s = C[p.step];
  const k = w == 'quyen' ? 1 - 0.02 * p.streak : 1;
  p.attackT = s.duration * k;
  p.last = game.t + s.duration;
  p.swing = {
    t: 0,
    d: Math.min(0.42, s.duration * 0.92),
    a,
    fr: s.frames,
    spin: s.spin,
    jump: s.jump,
  };
  COMBO_MOVES[w][p.step](a, el, c, s.coef);
  onAttackPower(a);
  if (p.step == C.length - 1 && w != 'tay') {
    later(w == 'dao' ? 0.34 : w == 'truong' ? 0.28 : w == 'cung' ? 0.3 : 0.2, () => {
      const X = w == 'truong' || w == 'cung' ? T.x : p.x + Math.cos(a) * (w == 'thuong' ? 66 : 32);
      const Y = w == 'truong' || w == 'cung' ? T.y : p.y + Math.sin(a) * (w == 'thuong' ? 66 : 32);
      if (w != 'cung') {
        addSeal(w, X, Y, {
          a,
        });
      } else {
        const e = nearestFoe(
          {
            x: X,
            y: Y,
          },
          60,
        );
        if (e) {
          addSeal(w, X, Y, {
            e,
          });
        }
      }
      p.mp = Math.min(100, p.mp + 6);
      firePowers('ket', { a });
      if (nearestFoe(p, 90)) {
        noteFeat('don_ket');
      }
      if (p.steel > 0) {
        hitArea(p.x, p.y, 50, 0.6, el, {
          knockback: 80,
          stun: 0.2,
        });
        ringFx(p.x, p.y, 54, '#f0dc9a', 0.4, 0);
        shakeScreen(5);
      }
    });
  }
  p.step = (p.step + 1) % C.length;
}
