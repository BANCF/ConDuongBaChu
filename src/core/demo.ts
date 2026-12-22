// Nhân vật tự múa ở màn tạo nhân vật.
import { heroAttack } from '../combat/attack';
import { seedSeals } from '../combat/seals';
import { BODY_Y, STAGE_X, STAGE_Y } from './constants';
import { addSparks, later } from './effects';
import { pickTarget } from './foes';
import { build, game } from './state';
import { castNow } from '../skills/index';

// màn tạo nhân vật: nhân vật tự múa thử bộ đang chọn
export let demoRequest = null;

export const askDemo = (q: { k: string; w: number }) => {
  demoRequest = q;
};

export function stepDemo(dt: number) {
  const p = game.p;
  game.dt = (game.dt || 0) + dt;
  if (!p.dash) {
    p.x += (STAGE_X - p.x) * 0.12;
    p.y += (STAGE_Y - p.y) * 0.12;
  }
  if (demoRequest) {
    const { k, i, w } = demoRequest;
    demoRequest = null;
    if (w !== undefined) {
      p.weaponIdx = w;
    }
    p.cd = {};
    p.mp = 100;
    p.swing = null;
    p.charging = null;
    p.link = 0;
    game.seals = [];
    p.attackT = 0;
    p.step = 0;
    p.form = p.rage = 0;
    game.shots = [];
    game.fx = [];
    game.particles = [];
    p.shieldHp = p.haste = 0;
    p.aim = 0;
    if (k == 'combo') {
      game.dt = w ? 4.2 : 0;
      game.hush = 0;
      return;
    }
    game.hush = game.t + 2.6;
    if (k == 'heavy') {
      game.demoH = game.t + 0.95;
      p.charging = {
        t: 0,
      };
    } else if (k == 'dashA') {
      p.x = STAGE_X - 34;
      p.dash = {
        t: 0.12,
        a: 0,
        v: 260,
        g: 1,
        x: p.x,
        y: p.y,
      };
      game.demoD = game.t + 0.14;
    } else {
      const w2 = build.wp[p.weaponIdx];
      if (k.includes('_') && !k.endsWith('_k')) {
        game.hush = game.t + 3.4;
        seedSeals(w2, 4);
      }
      later(k.endsWith('_k') ? 0.05 : 0.5, () => castNow(k, game.foes[0] || pickTarget()));
    }
    return;
  }
  p.heavy = !!(game.demoH && game.t < game.demoH);
  if (game.demoH && game.t >= game.demoH) {
    game.demoH = 0;
  }
  if (game.demoD && game.t > game.demoD) {
    game.demoD = 0;
    p.after = 0.4;
    heroAttack();
  }
  if (game.t < (game.hush || 0.8)) {
    return;
  }
  const c = game.dt % 8.4;
  if (c < 3.6 || (c > 4.2 && c < 7.8)) {
    heroAttack();
  }
  const w = c < 4.2 ? 0 : 1;
  if (p.weaponIdx != w && !p.form && !p.swing) {
    p.weaponIdx = w;
    p.step = 0;
    addSparks(p.x, p.y - BODY_Y, '#ffe6a0', 10, 80);
    game.seals = [];
  }
}
