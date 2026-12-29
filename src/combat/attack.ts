// Chọn nhịp kế tiếp của chuỗi đòn thường.
import { anKieu, boCam } from '../core/bo-binh';
import { COMBO_MOVES } from './combos';
import { DANG_CAN_MOVES, songKiemDash } from './dang-can';
import { DANG_CAN_B_MOVES } from './dang-can-b';
import { DANG_XA_MOVES } from './dang-xa';
import { DANG_XA_B_MOVES } from './dang-xa-b';
import { DASH_ATTACK } from './dash-attacks';
import { elementVerb } from './element-verbs';
import { clawFx, ringFx } from './fx';
import { foxStrike, lunge } from './hits';
import { addSeal } from './seals';
import { playSound } from '../core/audio';
import { dangCam } from '../core/dang-binh';
import { DONG, NHIP_LUOT, ghiDong } from '../core/ghi-dong';
import { isHoiSinhChan } from '../core/hoi-sinh';
import { hitArea } from '../core/damage';
import { later, shakeScreen } from '../core/effects';
import { nearestFoe, pickTarget } from '../core/foes';
import { napKhi } from '../core/linh-luc';
import { angleTo, dist } from '../core/math';
import { noteFeat } from '../core/nhiem-vu';
import { heldWeapon, rootAt } from '../core/rules';
import { autoAim, game } from '../core/state';
import { COMBOS } from '../data/combos';
import { DANG_BINH, type DangId } from '../data/dang-binh';
import { ELEMENTS } from '../data/elements';
import { beastAttack } from './yeu-hinh';
import { firePowers, onAttackPower } from '../skills/than-thong';

const DANG_MOVES = { ...DANG_CAN_MOVES, ...DANG_XA_MOVES, ...DANG_CAN_B_MOVES, ...DANG_XA_B_MOVES };
let lastDang: DangId | null = null;

export function heroAttack() {
  const p = game.p;
  if (p.attackT > 0 || p.dash || p.castT > 0.1 || p.charging || isHoiSinhChan()) {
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
    ghiDong(DONG.danh, 0, a, T);
    beastAttack(a, el);
    return;
  }
  const dang = dangCam();
  const C = dang ? DANG_BINH[dang].buoc : COMBOS[w];
  if (p.comboWeapon != w || lastDang != dang || p.step >= C.length || game.t > (p.last || 0) + 0.75) {
    p.step = 0;
  }
  p.comboWeapon = w;
  lastDang = dang;
  if (p.after > 0 && w != 'tay') {
    if (dang === 'song_kiem') {
      p.after = 0;
      p.step = 2;
      p.attackT = 0.28;
      p.last = game.t + 0.42;
      p.swing = {
        t: 0,
        d: 0.26,
        a,
        fr: [5, 6, 7, 8],
      };
      ghiDong(DONG.danh, NHIP_LUOT, a, T);
      songKiemDash(a, el, c, C[0].coef, C[1].coef);
      onAttackPower(a);
      game.dashAttacks = (game.dashAttacks || 0) + 1;
      return;
    }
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
    ghiDong(DONG.danh, NHIP_LUOT, a, T);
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
  ghiDong(DONG.danh, p.step, a, T);
  (dang ? DANG_MOVES[dang] : COMBO_MOVES[w])[p.step](a, el, c, s.coef);
  onAttackPower(a);
  const bo = boCam();
  if (p.step == C.length - 1 && bo != 'tay') {
    later(dang ? DANG_BINH[dang].anTre : w == 'dao' ? 0.34 : w == 'truong' ? 0.28 : w == 'cung' ? 0.3 : 0.2, () => {
      const X = w == 'truong' || w == 'cung' ? T.x : p.x + Math.cos(a) * (w == 'thuong' ? 66 : 32);
      const Y = w == 'truong' || w == 'cung' ? T.y : p.y + Math.sin(a) * (w == 'thuong' ? 66 : 32);
      if (anKieu(bo) != 'quai') {
        addSeal(bo, X, Y, {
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
          addSeal(bo, X, Y, {
            e,
          });
        }
      }
      napKhi('ket');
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
