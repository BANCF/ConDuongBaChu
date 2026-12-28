// Các đòn của ba linh thú T24 (docs/40): đòn nào cũng hiện vùng đỏ trước rồi mới tính trúng. Trình tự ra đòn ở linh-thu.ts.
import type { Foe, Point } from '../types';
import { boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { playVfx } from '../combat/vfx';
import { playSound } from './audio';
import { addFire } from './bay';
import { capBossRawAt, warnStrike } from './vung-do';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { TAU, angleTo, rand } from './math';
import { game } from './state';
import { world } from './world';
import type { BeastKit, BeastMove } from '../data/linh-thu';
import { VFX_SPIKE } from '../data/vfx';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';

/** Lặn: biến mất bấy nhiêu giây rồi trồi lên */
export const DIVE_T = 1.35;
/** Xoáy hút: kéo người chơi vào giữa đài với tốc độ này */
export const VORTEX_T = 2.6;
export const VORTEX_PULL = 58;
export const VORTEX_R = 96;

/** Đài đấu: vòng trấm của khu, thu vào một chút để linh thú không ra tới mép nước */
export function beastArena(): Point & { r: number } {
  const s = world.zone?.spots.find((q) => q.id === 'vong_tram');
  return s ? { x: s.x, y: s.y, r: s.r - 20 } : { x: world.w / 2, y: world.h / 2, r: 200 };
}

export function clampTo(x: number, y: number, pad: number): Point {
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

/** Từ một chỗ đi theo góc a thì tới mép đài còn bao xa, bớt lại `pad` */
function toEdge(x: number, y: number, a: number, pad: number): number {
  const A = beastArena();
  const b = (x - A.x) * Math.cos(a) + (y - A.y) * Math.sin(a);
  const c = (x - A.x) ** 2 + (y - A.y) ** 2 - (A.r - pad) ** 2;
  return Math.max(60, -b + Math.sqrt(Math.max(0, b * b - c)));
}

/** Lông lửa rơi chéo xuống trong 0,45 giây */
function featherFall(k: BeastKit, x: number, y: number): void {
  addFx({
    l: 0.45,
    draw() {
      const u = 1 - this.t / 0.45;
      const X = x + u * 46;
      const Y = y - u * 150;
      drawSprite(`bu/${k.el}/1`, X, Y, { r: 2, s: 0.8, d: DEPTH_TOP + 7 });
      drawSprite(`bu/${k.el}/1`, X + 7, Y - 20, { r: 2, s: 0.55, a: 0.5, d: DEPTH_TOP + 6 });
      gfx.glow(X, Y, 22, k.c, 0.55);
    },
  });
}

export const MOVES: Record<BeastMove, (e: Foe, k: BeastKit, phase: number) => void> = {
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
              at: capBossRawAt(e.at * 0.68, e.ap),
              k: 'stone',
              cua: e,
              cong: 0.68,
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
            at: capBossRawAt(e.at * 0.62, e.ap),
            k: 'stone',
            cua: e,
            cong: 0.62,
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
    floatText(e.x, e.y - 96, k.xoay ?? '', k.c, 1.25);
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

  lao(e, k, phase) {
    // sà dọc đài xuyên qua chỗ người đứng, để lại một dải lửa cháy
    const n = phase > 2 ? 2 : 1;
    const gen = e.fightGen;
    e.st = 'win';
    e.t = 0.2 + 1.4 * n;
    const swoop = () => {
      if (e.dead || e.fightGen !== gen) return;
      const a = angleTo(e, game.p);
      const x0 = e.x;
      const y0 = e.y;
      const len = toEdge(x0, y0, a, 30);
      e.a = a;
      warnStrike(e, { kind: 'line', x: x0, y: y0, r: 32, a, len, halfW: 32 }, 0.95, 1.1, () => {
        const m = Math.max(4, Math.round(len / 40));
        e.strikeT = 0.5;
        for (let i = 1; i <= m; i++) {
          later((0.34 * i) / m, () => {
            if (e.dead || e.fightGen !== gen) return;
            const x = x0 + (Math.cos(a) * len * i) / m;
            const y = y0 + (Math.sin(a) * len * i) / m;
            e.x = x;
            e.y = y;
            burstFx(x, y - 14, 26, k.el);
            if (k.el === 'hoa') {
              addFire(x, y, 21, 3.4);
              playVfx('lua_dat', x, y, { el: 'hoa', s: 1, l: 3.4, v: 1.1, light: 30 });
            }
          });
        }
        shakeScreen(6);
        playSound('fireball', 0.7, 0.6);
      });
    };
    for (let i = 0; i < n; i++) later(i * 1.4, swoop);
  },

  mua(e, k, phase) {
    // lông lửa rơi khắp đài, cứ ba chiếc thì một chiếc nhắm đúng chỗ người đứng
    const n = [7, 9, 12][phase - 1];
    const gen = e.fightGen;
    e.st = 'win';
    e.t = 1.1 + n * 0.1;
    playSound('magic_cast', 0.7, 0.4);
    for (let i = 0; i < n; i++) {
      later(i * 0.1, () => {
        if (e.dead || e.fightGen !== gen) return;
        const p = game.p;
        const aim = i % 3 === 0;
        const w = rand(TAU);
        const d = aim ? rand(8) : rand(46, 150);
        const q = clampTo(p.x + Math.cos(w) * d, p.y + Math.sin(w) * d, 26);
        warnStrike(e, { kind: 'circle', x: q.x, y: q.y, r: 34 }, 1, 0.85, () => {
          erupt(k, q.x, q.y, 0.9);
          boomAt(k, q.x, q.y, 34);
          playSound('explosion', rand(1, 1.3), 0.25);
        });
        later(0.55, () => featherFall(k, q.x, q.y));
      });
    }
  },

  niet(e, k) {
    // Niết Bàn: về giữa đài rồi bung lửa kín đài, chỉ chừa một khe; lượt hai xoay khe đi chỗ khác
    const A = beastArena();
    const gen = e.fightGen;
    e.st = 'win';
    e.t = 3.1;
    e.x = A.x;
    e.y = A.y;
    ringFx(A.x, A.y, 120, k.c, 0.6, 0);
    if (k.niet) floatText(e.x, e.y - 96, k.niet, k.c, 1.25);
    playSound('boss_roar', 0.95, 0.55);
    const bung = (gap: number, warn: number) =>
      warnStrike(e, { kind: 'ring_gap', x: A.x, y: A.y, r: A.r + 24, innerR: 30, a: gap, arc: 0.52 }, warn, 1.15, () => {
        e.strikeT = 0.5;
        for (let i = 1; i <= 4; i++) {
          later(i * 0.05, () => {
            for (let j = 0; j < 9; j++) {
              const w = gap + 0.62 + ((TAU - 1.24) * j) / 8;
              erupt(k, A.x + Math.cos(w) * i * 48, A.y + Math.sin(w) * i * 48, 0.85);
            }
          });
        }
        boomAt(k, A.x, A.y, 70);
        shakeScreen(9);
        playSound('explosion', 0.7, 0.55);
      });
    const g0 = angleTo(A, game.p) + rand(-0.9, 0.9);
    bung(g0, 1.35);
    later(1.4, () => {
      if (!e.dead && e.fightGen === gen) bung(g0 + (rand() < 0.5 ? -1 : 1) * rand(0.9, 1.4), 1.25);
    });
  },

  lon(e, k, phase) {
    // rụt vào mai rồi lăn nhiều lượt, lượt sau nhắm lại chỗ người vừa né tới
    const n = Math.min(3, phase + 1);
    const gen = e.fightGen;
    e.st = 'win';
    e.t = 0.3 + n * 1.25;
    for (let i = 0; i < n; i++) {
      later(i * 1.25, () => {
        if (e.dead || e.fightGen !== gen) return;
        const a = angleTo(e, game.p);
        const x0 = e.x;
        const y0 = e.y;
        const len = Math.min(toEdge(x0, y0, a, 34), 250);
        e.a = a;
        warnStrike(e, { kind: 'line', x: x0, y: y0, r: 32, a, len, halfW: 32 }, 0.95, 1, () => {
          e.strikeT = 0.32;
          for (let j = 1; j <= 7; j++) {
            later(0.26 * (j / 7), () => {
              if (e.dead || e.fightGen !== gen) return;
              e.x = x0 + (Math.cos(a) * len * j) / 7;
              e.y = y0 + (Math.sin(a) * len * j) / 7;
              addSparks(e.x, e.y, k.c, 5, 120, { up: 50, g: 240 });
              if (j % 2) ringFx(e.x, e.y, 34, k.c, 0.3, 0);
            });
          }
          later(0.27, () => {
            if (e.fightGen === gen) boomAt(k, e.x, e.y, 40);
          });
          playSound('hit_heavy', 0.6, 0.5);
        });
      });
    }
  },

  dam(e, k, phase) {
    // giậm đất: sóng lan ra từng vòng, vòng trong vừa nổ xong thì thành chỗ đứng được; giai đoạn 3 dội ngược vào
    const gen = e.fightGen;
    const x = e.x;
    const y = e.y;
    const R = [0, 64, 128, 196];
    const order = phase > 2 ? [0, 1, 2, 1, 0] : [0, 1, 2];
    e.st = 'win';
    e.t = 1.15 + order.length * 0.46;
    order.forEach((b, i) => {
      later(i * 0.46, () => {
        if (e.dead || e.fightGen !== gen) return;
        warnStrike(e, { kind: 'vanh', x, y, r: R[b + 1], innerR: R[b] }, 0.92, 1, () => {
          const mid = (R[b] + R[b + 1]) / 2;
          const m = 6 + b * 5;
          e.strikeT = 0.25;
          for (let j = 0; j < m; j++) {
            const w = (j * TAU) / m + b;
            erupt(k, x + Math.cos(w) * mid, y + Math.sin(w) * mid * 0.75, 0.85);
          }
          ringFx(x, y, R[b + 1], k.c, 0.35, 0);
          shakeScreen(7);
          playSound('hit_heavy', 0.62 + b * 0.08, 0.5);
        });
      });
    });
  },
};
