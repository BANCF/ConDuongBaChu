// Trận linh thú giữ đại lục (T24, docs/40): ba giai đoạn, thứ tự đòn theo bảng ở data/linh-thu.ts, đòn viết ở linh-thu-don.ts. Bạch Hổ có file riêng (bach-ho.ts).
import type { Foe } from '../types';
import { burstFx, ringFx } from '../combat/fx';
import { playSound } from './audio';
import { addSparks, floatText, shakeScreen } from './effects';
import { MOVES, VORTEX_PULL, beastArena, clampTo } from './linh-thu-don';
import { TAU, angleTo, dist, rand } from './math';
import { game } from './state';
import { collide, walkTo } from './world';
import { BEASTS, BEAST_PHASE, type BeastKit } from '../data/linh-thu';

export { DIVE_T, VORTEX_T, beastArena } from './linh-thu-don';

const INVULN = 1.5;

function shiftPhase(e: Foe, k: BeastKit, next: number): void {
  const p = game.p;
  e.phase = next;
  e.rg = 1;
  e.invulnT = INVULN;
  e.hideT = 0;
  e.pullT = 0;
  e.st = 'go';
  e.t = 0.3;
  e.n = 0;
  e.fightGen = (e.fightGen ?? 0) + 1;
  game.dangerZones = [];
  ringFx(e.x, e.y, 130, k.c, 0.85);
  burstFx(e.x, e.y - 30, 72, k.el);
  addSparks(e.x, e.y - 24, k.c, 28, 190, { up: 70, g: 220 });
  shakeScreen(10);
  playSound('boss_roar', next === 3 ? 0.72 : 0.8, 0.7);
  floatText(e.x, e.y - 98, k.cry[next - 2], k.c, 1.4);
  const d = dist(e, p);
  if (d < 185) {
    const a = d > 1 ? angleTo(e, p) : Math.PI / 2;
    p.vx += Math.cos(a) * 260;
    p.vy += Math.sin(a) * 260;
  }
}

/** Kéo người chơi về giữa đài khi xoáy đang quay */
function pullHero(e: Foe, k: BeastKit, dt: number): void {
  const A = beastArena();
  const p = game.p;
  e.pullT = Math.max(0, (e.pullT ?? 0) - dt);
  const d = dist(p, A);
  if (d > 8 && !p.dash) {
    const a = angleTo(p, A);
    walkTo(p, p.x + Math.cos(a) * VORTEX_PULL * dt, p.y + Math.sin(a) * VORTEX_PULL * dt);
  }
  if (rand() < 0.55) {
    // bụi nước cuộn vào tâm
    const q = rand(TAU);
    const r = rand(70, A.r);
    addSparks(A.x + Math.cos(q) * r, A.y + Math.sin(q) * r * 0.85, k.c, 1, 20, { up: 26 });
  }
}

/** Con thú do đồng đội giữ đang quay xoáy: mình đứng trong đài thì cũng bị hút (O07B) */
export function keoVaoGiua(e: Foe, dt: number): void {
  const k = BEASTS[e.loai ?? ''];
  if (k && dist(game.p, beastArena()) < beastArena().r + 40) {
    pullHero(e, k, dt);
  }
}

/** Một bước AI của linh thú */
export function stepBeast(e: Foe, dt: number): void {
  const k = BEASTS[e.loai!];
  const p = game.p;
  e.phase ??= 1;
  e.invulnT = Math.max(0, (e.invulnT ?? 0) - dt);
  e.hideT = Math.max(0, (e.hideT ?? 0) - dt);
  const ratio = e.hp / e.max;
  for (const n of [2, 3]) {
    if (e.phase < n && ratio <= BEAST_PHASE[n - 2]) {
      shiftPhase(e, k, n);
      collide(e, e.r);
      return;
    }
  }
  walkTo(e, e.x + e.vx * dt, e.y + e.vy * dt);
  e.vx *= 0.86;
  e.vy *= 0.86;
  if ((e.pullT ?? 0) > 0) pullHero(e, k, dt);
  if (e.stun > 0 && e.st === 'go') {
    e.stun -= dt;
    collide(e, e.r);
    return;
  }
  const s = e.slow > 0 ? 0.65 : 1;
  const d = dist(e, p);
  const phase = e.phase;
  e.t -= dt * (e.st === 'go' ? s : 1);
  e.ph += dt * s;
  if (e.st !== 'go') {
    if (e.t <= 0) {
      e.st = 'go';
      e.t = [1, 0.85, 0.7][phase - 1] * (e.nhip ?? 1);
    }
  } else if (e.invulnT <= 0) {
    if (d > 74) {
      // lượn vòng tới gần, không lao thẳng
      const a = angleTo(e, p) + Math.sin(e.ph * 1.7) * 0.45;
      const v = e.sp * [1.1, 1.3, 1.45][phase - 1] * s;
      walkTo(e, e.x + Math.cos(a) * v * dt, e.y + Math.sin(a) * v * dt);
    }
    if (e.t <= 0) {
      const list = k.moves[phase - 1];
      const n = e.n ?? 0;
      e.n = n + 1;
      const near = d < 92 && n % 2 === 1;
      MOVES[near ? k.near : list[n % list.length]](e, k, phase);
    }
  }
  collide(e, e.r);
}

export function keepBeastInArena(e: Foe): void {
  const q = clampTo(e.x, e.y, 0);
  e.x = q.x;
  e.y = q.y;
}
