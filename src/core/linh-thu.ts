// Trận linh thú giữ đại lục (T24, docs/40): ba giai đoạn, đòn nào cũng có vùng đỏ báo trước. Bạch Hổ có file riêng (bach-ho.ts).
import type { Foe, Point } from '../types';
import { boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { playSound } from './audio';
import { capBossRawAt, warnStrike } from './vung-do';
import { addSparks, floatText, later, shakeScreen } from './effects';
import { TAU, angleTo, dist, rand } from './math';
import { game } from './state';
import { collide, walkTo, world } from './world';
import { BEASTS, BEAST_PHASE, type BeastKit, type BeastMove } from '../data/linh-thu';
import { VFX_SPIKE } from '../data/vfx';

const INVULN = 1.5;
/** Lặn: biến mất bấy nhiêu giây rồi trồi lên */
export const DIVE_T = 1.35;
/** Xoáy hút: kéo người chơi vào giữa đài với tốc độ này */
export const VORTEX_T = 2.6;
export const VORTEX_PULL = 58;
const VORTEX_R = 96;

/** Đài đấu: vòng trấm của khu, thu vào một chút để linh thú không ra tới mép nước */
export function beastArena(): Point & { r: number } {
  const s = world.zone?.spots.find((q) => q.id === 'vong_tram');
  return s ? { x: s.x, y: s.y, r: s.r - 20 } : { x: world.w / 2, y: world.h / 2, r: 200 };
}

function clampTo(x: number, y: number, pad: number): Point {
  const A = beastArena();
  const d = Math.hypot(x - A.x, y - A.y);
  const m = A.r - pad;
  return d > m ? { x: A.x + ((x - A.x) / d) * m, y: A.y + ((y - A.y) / d) * m } : { x, y };
}

/** Một chùm vật chất hệ el trồi khỏi đất: gai hoặc cột tùy hệ có hình nào */
function erupt(k: BeastKit, x: number, y: number, s: number): void {
  if (VFX_SPIKE[k.el]) spikeFx(x, y, k.el, s, 0.2);
  else pillarFx(x, y, k.el, s * 0.9);
}

function boomAt(k: BeastKit, x: number, y: number, r: number): void {
  boomFx(x, y, r, k.el);
  addSparks(x, y, k.c, 16, 160, { up: 65, g: 250 });
  shakeScreen(7);
}

const MOVES: Record<BeastMove, (e: Foe, k: BeastKit, phase: number) => void> = {
  hoi(e, k, phase) {
    const a = angleTo(e, game.p);
    const gen = e.fightGen;
    e.a = a;
    e.st = 'win';
    e.t = phase > 1 ? 1.95 : 1.25;
    const breathe = (ang: number) => {
      const x = e.x;
      const y = e.y;
      warnStrike(e, { kind: 'fan', x, y, r: 192, a: ang, arc: 0.4 }, 0.95, 1.05, () => {
        e.strikeT = 0.4;
        for (let i = 0; i < 5; i++) {
          later(i * 0.05, () => {
            const d = 34 + i * 36;
            for (const s of i ? [-0.24, 0, 0.24] : [0]) {
              burstFx(x + Math.cos(ang + s) * d, y - 12 + Math.sin(ang + s) * d, 17 + i * 5, k.el);
            }
          });
        }
        addSparks(x + Math.cos(ang) * 70, y - 10 + Math.sin(ang) * 70, k.c, 22, 210);
        shakeScreen(6);
        playSound('magic_hit', 0.7, 0.55);
      });
    };
    breathe(a);
    if (phase > 1) {
      // giai đoạn sau thở thêm lượt nữa về phía người vừa né tới
      later(0.7, () => {
        if (!e.dead && e.fightGen === gen) breathe(angleTo(e, game.p));
      });
    }
  },

  quay(e, k) {
    e.st = 'win';
    e.t = 1.1;
    warnStrike(e, { kind: 'circle', x: e.x, y: e.y, r: 86 }, 0.9, 1, () => {
      e.strikeT = 0.35;
      for (let i = 0; i < 10; i++) {
        const q = (i * TAU) / 10;
        erupt(k, e.x + Math.cos(q) * 62, e.y + Math.sin(q) * 44, 0.8);
      }
      ringFx(e.x, e.y, 92, k.c, 0.4, 0);
      shakeScreen(6);
      playSound('swing', 0.6, 0.6);
    });
  },

  cot(e, k, phase) {
    const n = phase + 1;
    const gen = e.fightGen;
    e.st = 'win';
    e.t = 0.85 + n * 0.42;
    for (let i = 0; i < n; i++) {
      later(i * 0.42, () => {
        if (e.dead || e.fightGen !== gen) return;
        const q = clampTo(game.p.x, game.p.y, 24);
        warnStrike(e, { kind: 'circle', x: q.x, y: q.y, r: 46 }, 0.9, 1, () => {
          erupt(k, q.x, q.y, 1.15);
          for (let j = 0; j < 6; j++) {
            erupt(k, q.x + Math.cos((j * TAU) / 6) * 28, q.y + Math.sin((j * TAU) / 6) * 20, 0.8);
          }
          boomAt(k, q.x, q.y, 46);
          playSound('explosion', 0.84, 0.45);
        });
      });
    }
  },

  hang(e, k, phase) {
    // rễ (hoặc lửa, sóng) trồi thành các hàng song song, chừa khe đứng; giai đoạn 3 thêm lượt lệch nửa khe
    const A = beastArena();
    const a = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][Math.floor(rand(4)) % 4];
    const gen = e.fightGen;
    const step = 98;
    e.st = 'win';
    e.t = phase > 2 ? 2.3 : 1.5;
    const wave = (shift: number) => {
      for (let i = -2; i <= 2; i++) {
        const o = i * step + shift;
        const half = Math.sqrt(Math.max(0, A.r * A.r - o * o));
        if (half < 60) continue;
        const x = A.x - Math.sin(a) * o - Math.cos(a) * half;
        const y = A.y + Math.cos(a) * o - Math.sin(a) * half;
        warnStrike(e, { kind: 'line', x, y, r: 24, a, len: half * 2, halfW: 24 }, 1.05, 0.95, () => {
          const m = Math.round((half * 2) / 38);
          for (let j = 0; j <= m; j++) {
            later(j * 0.022, () =>
              erupt(k, x + (Math.cos(a) * (half * 2 * j)) / m, y + (Math.sin(a) * (half * 2 * j)) / m, 0.85),
            );
          }
          shakeScreen(5);
          playSound('hit_heavy', 0.7, 0.35);
        });
      }
    };
    wave(phase > 2 ? -step / 4 : rand(-20, 20));
    if (phase > 2) {
      later(0.95, () => {
        if (!e.dead && e.fightGen === gen) wave(step / 4);
      });
    }
  },

  dan(e, k, phase) {
    const gen = e.fightGen;
    e.st = 'win';
    e.t = phase > 1 ? 1.5 : 1.15;
    warnStrike(e, { kind: 'circle', x: e.x, y: e.y, r: 42 }, 0.85, 0, () => {
      const n = [13, 16, 18][phase - 1];
      e.strikeT = 0.5;
      for (let j = 0; j < (phase > 1 ? 2 : 1); j++) {
        later(j * 0.42, () => {
          if (e.dead || e.fightGen !== gen) return;
          for (let i = 0; i < n; i++) {
            const q = (i * TAU) / n + j * 0.21;
            game.shots.push({
              foe: 1,
              x: e.x,
              y: e.y - 26,
              vx: Math.cos(q) * 98,
              vy: Math.sin(q) * 98,
              t: 0,
              l: 4,
              r: 5,
              at: capBossRawAt(e.at * 0.68),
              k: 'stone',
            });
          }
          burstFx(e.x, e.y - 26, 36, k.el);
          playSound('fireball', 0.72, 0.45);
        });
      }
    });
  },

  lan(e, k, phase) {
    // lặn mất dạng rồi trồi lên ngay dưới chân người chơi
    const gen = e.fightGen;
    e.st = 'win';
    e.t = DIVE_T + 0.5;
    e.hideT = DIVE_T;
    e.invulnT = DIVE_T;
    boomAt(k, e.x, e.y, 54);
    playSound('portal', 0.6, 0.5);
    later(0.3, () => {
      if (e.dead || e.fightGen !== gen) return;
      const q = clampTo(game.p.x, game.p.y, 30);
      warnStrike(e, { kind: 'circle', x: q.x, y: q.y, r: 64 }, DIVE_T - 0.3, 1.1, () => {
        e.x = q.x;
        e.y = q.y;
        e.hideT = 0;
        e.strikeT = 0.45;
        for (let i = 0; i < 8; i++) {
          erupt(k, q.x + Math.cos((i * TAU) / 8) * 48, q.y + Math.sin((i * TAU) / 8) * 34, 0.95);
        }
        boomAt(k, q.x, q.y, 66);
        playSound('boss_roar', 1.1, 0.5);
        for (let i = 0; phase > 2 && i < 10; i++) {
          const w = (i * TAU) / 10;
          game.shots.push({
            foe: 1,
            x: q.x,
            y: q.y - 22,
            vx: Math.cos(w) * 92,
            vy: Math.sin(w) * 92,
            t: 0,
            l: 3.4,
            r: 5,
            at: capBossRawAt(e.at * 0.62),
            k: 'stone',
          });
        }
      });
    });
  },

  xoay(e, k) {
    const A = beastArena();
    e.st = 'win';
    e.t = VORTEX_T + 0.7;
    e.pullT = VORTEX_T;
    floatText(e.x, e.y - 96, 'Long Đàm Hấp Thủy', k.c, 1.25);
    playSound('boss_roar', 0.9, 0.55);
    warnStrike(e, { kind: 'circle', x: A.x, y: A.y, r: VORTEX_R }, VORTEX_T, 1.25, () => {
      for (let i = 0; i < 18; i++) {
        const q = i * 2.4;
        const d = VORTEX_R * Math.sqrt((i + 0.5) / 18);
        later(i * 0.018, () => erupt(k, A.x + Math.cos(q) * d, A.y + Math.sin(q) * d * 0.8, 1.05));
      }
      boomAt(k, A.x, A.y, VORTEX_R);
      shakeScreen(10);
      playSound('explosion', 0.7, 0.6);
    });
  },
};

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
      e.t = [1, 0.85, 0.7][phase - 1];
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
