// Lướt né, đổi vũ khí, uống thuốc.
import { boCam, boPhu } from './bo-binh';
import { ringFx } from '../combat/fx';
import { swapBurst } from '../combat/seals';
import { DAN_HOI } from '../data/dan-duoc';
import { playSound } from './audio';
import { BODY_Y, DODGE_SAFE } from './constants';
import { healHero } from './damage';
import { addDan, spareHeal } from './dan-duoc';
import { noteCt } from './cong-tich';
import { addSparks, floatText } from './effects';
import { emit } from './events';
import { DONG, ghiDong } from './ghi-dong';
import { isHoiSinhChan } from './hoi-sinh';
import { moveInput } from './input';
import { onDodgePassive, onSwapPassive } from './noi-tai';
import { refreshHeroStats } from './rules';
import { game } from './state';
import { TRUM } from '../data/canh-gioi';
import { duocLuc } from './uy-trum';
import { dodgeCd } from './yeu-than';
import { firePowers } from '../skills/than-thong';

export const dodgeRoll = () => {
  const p = game.p;
  if (p.dodgeT > 0 || p.dash || game.over || game.guc || isHoiSinhChan() || game.talk || game.gio) {
    return;
  }
  const m = moveInput();
  const a = m.x || m.y ? Math.atan2(m.y, m.x) : p.aim;
  ghiDong(DONG.luot, 0, a, p);
  p.dash = {
    t: 0.17,
    a,
    v: 380,
    g: 1,
    x: p.x,
    y: p.y,
  };
  p.swing = null;
  p.charging = null;
  p.invulnT = Math.max(p.invulnT, DODGE_SAFE);
  p.dodgeT = dodgeCd();
  for (let i = 0; i < 6; i++) {
    addSparks(p.x, p.y, '#d8d2c4', 1, 40, {
      a: a + Math.PI,
      up: 12,
      b: 1,
    });
  }
  playSound('swing', 1.5, 0.3);
  onDodgePassive();
  firePowers('luot', { a });
};

export const swapWeapon = () => {
  const p = game.p;
  const w0 = boCam();
  const w1 = boPhu();
  if (p.form > 0 || game.over || game.guc || isHoiSinhChan() || w0 == 'tay' || !w1) {
    return;
  }
  p.charging = null;
  p.step = 0;
  p.weaponIdx ^= 1;
  // mỗi vũ khí có món riêng nên chỉ số đổi theo món đang cầm (T31)
  refreshHeroStats();
  swapBurst(w0, w1);
  onSwapPassive();
  p.attackT = Math.max(p.attackT, 0.12);
  p.swing = null;
  p.combo = 0;
  emit('loadout');
  addSparks(p.x, p.y - BODY_Y, '#ffe6a0', 10, 80);
  playSound('unlock', 1.3, 0.35);
};

export const drinkPotion = () => {
  const p = game.p;
  // bình cạn thì uống Hồi Xuân Đan trong túi (T34)
  const pill = p.potions < 1 && spareHeal() > 0;
  if ((p.potions < 1 && !pill) || p.potionT > 0 || p.hp >= p.max || game.over || game.guc || isHoiSinhChan()) {
    return;
  }
  if (pill) {
    addDan(DAN_HOI, -1);
    noteCt('dan');
  } else if (game.mode != 'train') {
    p.potions--;
  }
  p.potionT = 6;
  const luc = duocLuc();
  healHero(p.max * luc);
  if (luc < TRUM.duoc) {
    floatText(p.x, p.y - 44, `dược lực còn ${Math.round((luc / TRUM.duoc) * 100)}%`, '#cfe8a0', 0.95);
  }
  ringFx(p.x, p.y, 24, '#9fe58a', 0.5);
  addSparks(p.x, p.y - 6, '#9fe58a', 14, 50, {
    up: 50,
    l: 1.6,
  });
  playSound('level_up', 1.4, 0.3);
};
