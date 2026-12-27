// Tám linh căn, mỗi linh căn một động từ, chạy trên hình của vũ khí.
// Vũ khí quyết định HÌNH, linh căn quyết định ĐỘNG TỪ. Xem docs/04-he-chieu-thuc.md
import type { ElementId, Foe, HitOptions, Point, VerbShape } from '../types';
import { boltFx, burstFx, dustFx, pillarFx, ringFx, spikeFx } from './fx';
import { GROUND_D, fxLite, hasVfx, playVfx } from './vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, healHero, hitArea, hitFoe, takeStacks } from '../core/damage';
import { addFx, addShot, addSparks, floatText, later, shakeScreen } from '../core/effects';
import { headHeight, nearestFoe } from '../core/foes';
import { napKhi } from '../core/linh-luc';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, drawSprite, gfx, toPxY } from '../render/view';

export function shapePts(q: VerbShape) {
  const P = [];
  const add = (x, y, d) =>
    P.push({
      x,
      y,
      d,
    });
  if (q.t == 'line') {
    const n = Math.max(3, Math.round(q.r / 17));
    for (let i = 1; i <= n; i++) {
      add(q.x + (Math.cos(q.a) * q.r * i) / n, q.y + (Math.sin(q.a) * q.r * i) / n, i * 0.035);
    }
  } else if (q.t == 'fan') {
    for (const s of [-0.5, 0, 0.5]) {
      for (let i = 1; i <= 3; i++) {
        add(
          q.x + Math.cos(q.a + s) * (14 + ((q.r - 14) * i) / 3),
          q.y + Math.sin(q.a + s) * (14 + ((q.r - 14) * i) / 3) * 0.9,
          i * 0.05,
        );
      }
    }
  } else if (q.t == 'arc') {
    const n = Math.max(5, Math.round((q.arc * q.r) / 15));
    for (let i = 0; i < n; i++) {
      const z = q.a - q.arc / 2 + (q.arc * (i + 0.5)) / n;
      add(q.x + Math.cos(z) * q.r, q.y + Math.sin(z) * q.r * 0.78, i * 0.025);
    }
  } else if (q.t == 'ring') {
    for (let i = 0; i < 9; i++) {
      const z = (i * TAU) / 9;
      add(q.x + Math.cos(z) * q.r, q.y + Math.sin(z) * q.r * 0.72, i * 0.02);
    }
  } else {
    add(q.x, q.y + 2, 0);
    for (let i = 0; i < 4; i++) {
      const z = q.a + (i * TAU) / 4 + 0.8;
      add(q.x + Math.cos(z) * 13, q.y + Math.sin(z) * 9, 0.05);
    }
  }
  return P;
}

export const nearPts = (P: Point[], r: number, co: number, el: ElementId, o: HitOptions = {}) => {
  const h = [];
  for (const e of game.foes) {
    if (!e.dead && !(e.born > 0) && P.some((q) => Math.hypot(e.x - q.x, (e.y - q.y) * 1.1) < r + e.r)) {
      h.push(e);
      hitFoe(e, co, el, {
        ...o,
        a: o.a ?? angleTo(game.p, e),
      });
    }
  }
  return h;
};

/** Sét nảy tối đa n lần, mỗi lần trong bán kính r */
export const chainTo = (e: Foe, el: ElementId, n: number, co: number, r = 100) => {
  const seen = new Set([e]);
  let c = e;
  for (let i = 0; i < n; i++) {
    let b = null;
    let d = r;
    for (const f of game.foes) {
      if (!f.dead && !seen.has(f) && dist(c, f) < d) {
        d = dist(c, f);
        b = f;
      }
    }
    if (!b) {
      break;
    }
    const x = c;
    const y = b;
    later(i * 0.07, () => {
      boltFx(x, y, ELEMENTS[el].c);
      if (!y.dead) {
        hitFoe(y, co, el, {
          stun: 0.12,
        });
      }
    });
    seen.add(b);
    c = b;
  }
  return seen.size - 1;
};

export const pullTo = (x: number, y: number, r: number, v: number) => {
  for (const e of game.foes) {
    if (!e.dead && e.k != 'coc' && e.k != 'boss') {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < r && d > 6) {
        e.vx += ((x - e.x) / d) * v;
        e.vy += ((y - e.y) / d) * v;
      }
    }
  }
};

/** Lốc di chuyển; seek = tự tìm quái */
export const twister = (x: number, y: number, a: number, v: number, l: number, co: number, s = 1, seek?: number) => {
  const c = ELEMENTS.phong.c;
  let n = 1;
  const at = {
    get x() {
      return x;
    },
    get y() {
      return y;
    },
  };
  const tw = playVfx('loc', x, y, { el: 'phong', at, s: 0.6 * s, l, light: 0 });
  addFx({
    l,
    up(dt) {
      if (seek) {
        const t = nearestFoe(
          this.q || {
            x,
            y,
          },
          150,
        );
        if (t) {
          const d = angleTo(
            {
              x,
              y,
            },
            t,
          );
          a += clamp(((d - a + Math.PI * 3) % TAU) - Math.PI, -4 * dt, 4 * dt);
        }
      }
      x += Math.cos(a) * v * dt;
      y += Math.sin(a) * v * dt;
      this.q = {
        x,
        y,
      };
      pullTo(x, y, 48 * s, 15);
      if (this.t > n * 0.22) {
        n++;
        for (const e of game.foes) {
          if (!e.dead && Math.hypot(e.x - x, e.y - y) < 20 * s + e.r) {
            hitFoe(e, co, 'phong', {
              noReact: 0,
            });
          }
        }
      }
      if (rand() < 0.6) {
        addSparks(x + rand(-9, 9), y, '#d8f5e2', 1, 20, {
          up: 70,
          l: 1.4,
        });
      }
    },
    draw() {
      const k = Math.min(1, this.t * 6) * clamp((l - this.t) * 4, 0, 1);
      const t = this.t;
      drawSprite('sh', x, y, {
        d: 20,
        a: 0.3 * k,
        s: 0.7 * s,
      });
      for (let i = 0; i < (tw ? 3 : 8); i++) {
        const w = Math.sin(t * 9 + i * 0.7) * 2.2 * s;
        gfx.ring(
          1,
          i % 3 == 1 ? '#ffffff' : c,
          x + w,
          y - i * 6 * s,
          (3.5 + i * 2.5) * s,
          (1.8 + i * 1.05) * s,
          i % 3 == 1 ? 1 : 2.4,
          0.85 * k,
        );
      }
      for (let i = 0; i < 5; i++) {
        const z = t * 13 + i * 1.25;
        const h = i * 9 * s;
        drawSprite('px', x + Math.cos(z) * (5 + i * 3.6) * s, y - h + Math.sin(z) * (2 + i) * s, {
          sx: 1.4,
          sy: 0.5,
          t: '#ffffff',
          a: k,
          d: DEPTH_TOP + 25,
        });
      }
      gfx.light(x, y - 14, 60 * s, c, 0.9 * k);
    },
  });
};

export const whirlpool = (x: number, y: number, r: number, l: number, co: number) => {
  const c = ELEMENTS.thuy.c;
  let n = 1;
  playSound('portal', 1.2, 0.3);
  const wp = playVfx('xoay_nuoc', x, y, { el: 'thuy', rad: r * 1.1, l, d: GROUND_D + 1 });
  addFx({
    lay: 0,
    l,
    up() {
      pullTo(x, y, r * 1.9, 17);
      if (this.t > n * 0.3) {
        n++;
        for (const e of game.foes) {
          if (!e.dead && Math.hypot(e.x - x, e.y - y) < r + e.r) {
            hitFoe(e, co, 'thuy');
          }
        }
      }
      if (rand() < 0.5) {
        const z = rand(TAU);
        addSparks(x + Math.cos(z) * r, y + Math.sin(z) * r * 0.7, '#bfe6ff', 1, 26, {
          a: z + 2,
        });
      }
    },
    draw() {
      const k = Math.min(1, this.t * 6) * clamp((l - this.t) * 4, 0, 1);
      const t = this.t;
      gfx.ell(0, '#173e6b', x, y, r, r * 0.68, (wp ? 0.35 : 0.6) * k);
      for (let i = 0; i < (wp ? 1 : 4); i++) {
        const u = 1 - ((t * 1.1 + i / 4) % 1);
        const R = r * u;
        for (let j = 0; j < 3; j++) {
          let px;
          let py;
          for (let m = 0; m <= 6; m++) {
            const z = t * 7 + (j * TAU) / 3 + m * 0.16 - u * 3;
            const X = x + Math.cos(z) * R;
            const Y = y + Math.sin(z) * R * 0.68;
            if (m) {
              gfx.line(0, i % 2 ? '#ffffff' : c, px, py, X, Y, 1 + u * 2.4, 0.85 * k);
            }
            px = X;
            py = Y;
          }
        }
      }
      gfx.light(x, y, r * 2, c, 0.9 * k);
    },
  });
};

export const tideShot = (x: number, y: number, a: number, o: any = {}) =>
  addShot({
    x: x + Math.cos(a) * 14,
    y: y - BODY_Y + Math.sin(a) * 14,
    a,
    v: o.v || 190,
    l: o.l || 0.55,
    co: o.co || 0.32,
    el: 'thuy',
    k: 'tide',
    big: o.s || 1.2,
    pierce: 99,
    r: 17 * (o.s || 1),
    c: ELEMENTS.thuy.c,
    knockback: o.knockback || 190,
  });

/** Chạy hiệu ứng linh căn el theo hình q lên các quái h vừa trúng */
export function elementVerb(el: ElementId, q: VerbShape, h: Foe[]) {
  const p = game.p;
  const c = ELEMENTS[el].c;
  const P = shapePts(q);
  const m = (q.sm ? 0.55 : 1) * (q.w == 'cung' && q.t == 'pt' ? 0.5 : 1);
  const live = h.filter((e) => !e.dead);
  const x = q.x;
  const y = q.y;
  const a = q.a;
  const ends = P[P.length - 1];
  game.verbs = (game.verbs || 0) + 1;
  let st = 0;
  const N = new Map<any, number>();
  for (const e of live) {
    const n = takeStacks(e, el);
    N.set(e, n);
    st += n;
  }
  if (el == 'hoa') {
    for (const [e, n] of N) {
      if (n >= 2) {
        const X = e.x;
        const Y = e.y;
        later(0.1, () => {
          burstFx(X, Y - BODY_Y, 16 + n * 4, 'hoa');
          hitArea(X, Y, 26, 0.075 * n * m, 'hoa', {
            noReact: 1,
          });
          playSound('explosion', 1.4, 0.35);
        });
      }
    }
    let n = 1;
    playSound('fireball', 0.9, 0.35);
    const lua = hasVfx('lua_dat');
    if (lua) {
      P.forEach((o, i) => {
        if (fxLite && i % 2) {
          return;
        }
        later(o.d, () =>
          playVfx('lua_dat', o.x, o.y + 2, { el: 'hoa', s: 0.52, l: Math.max(0.3, 2 - o.d), light: i % 2 ? 0 : 36 }),
        );
      });
    }
    addFx({
      l: 2,
      lay: 1,
      up() {
        if (this.t > n * 0.4) {
          n++;
          nearPts(P, 10, 0.08 * m, 'hoa');
        }
      },
      draw() {
        const k = clamp((2 - this.t) * 2.5, 0, 1);
        P.forEach((o, i) => {
          if (this.t < o.d) {
            return;
          }
          const g = Math.min(1, (this.t - o.d) * 8);
          const f = Math.floor(this.t * 11 + i * 1.7) % 2;
          if (lua) {
            return;
          }
          drawSprite('bu/hoa/' + (1 - f), o.x, o.y - 5, {
            r: -Math.PI / 2,
            s: (0.5 + 0.08 * Math.sin(this.t * 13 + i * 2)) * g * k,
            fy: (i + Math.floor(this.t * 7)) % 2,
            d: 101 + toPxY(o.y),
          });
          if (i % 2 == 0) {
            gfx.glow(o.x, o.y - 5, 15, '#ff6a20', 0.3 * k);
            gfx.light(o.x, o.y, 36, c, 0.7 * k);
          }
        });
      },
    });
  } else if (el == 'bang') {
    P.forEach((o, i) =>
      later(o.d, () => spikeFx(o.x + rand(-3, 3), o.y + 3, 'bang', (q.t == 'pt' ? 0.85 : 0.66) * (i % 3 ? 0.85 : 1.05), 0.5)),
    );
    playSound('freeze', 1.2, 0.45);
    later(0.06, () => {
      for (const e of live) {
        if (e.dead) {
          continue;
        }
        if (e.frozen > 0) {
          e.frozen = 0;
          hitFoe(e, 0.75 * m, 'bang', {
            stop: 1,
          });
          burstFx(e.x, e.y - BODY_Y, 30, 'bang');
          hitArea(e.x, e.y, 34, 0.3 * m, 'bang');
          addSparks(e.x, e.y - BODY_Y, '#e8fbff', 18, 190, {
            g: 200,
          });
          floatText(e.x, e.y - headHeight(e) - 10, 'vỡ băng', '#b2eef6', 1.15);
          playSound('freeze', 0.7, 0.6);
        } else if ((N.get(e) || 0) >= 3) {
          e.frozen = e.k == 'boss' ? 0.35 : 1.3;
          e.stun = Math.max(e.stun, e.frozen);
        }
      }
      nearPts(P, 10, 0.32 * m, 'bang', {
        knockback: 0,
      });
    });
  } else if (el == 'loi') {
    playSound('explosion', 1.7, 0.35);
    if (q.t == 'line') {
      const X = x + Math.cos(a) * q.r * 1.6;
      const Y = y + Math.sin(a) * q.r * 1.6;
      for (let i = 0; i < 2; i++) {
        later(i * 0.06, () =>
          boltFx(
            {
              x,
              y,
            },
            {
              x: X,
              y: Y,
            },
            c,
          ),
        );
      }
      for (const e of game.foes) {
        if (!e.dead) {
          const dx = e.x - x;
          const dy = e.y - y;
          const u = dx * Math.cos(a) + dy * Math.sin(a);
          if (u > 0 && u < q.r * 1.6 && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 10 + e.r) {
            hitFoe(e, 0.45 * m, 'loi', {
              stun: 0.2,
            });
          }
        }
      }
      pillarFx(X, Y, 'loi', 0.8);
    } else if (q.t == 'ring') {
      for (let i = 0; i < 5; i++) {
        later(i * 0.09, () => {
          const o = P[(i * 2 + 1) % P.length];
          const t = i < live.length && !live[i].dead ? live[i] : o;
          pillarFx(t.x, t.y, 'loi', 0.85);
          hitArea(t.x, t.y, 16, 0.3 * m, 'loi', {
            stun: 0.15,
          });
        });
      }
    } else if (q.w == 'cung') {
      for (const e of live) {
        pillarFx(e.x, e.y, 'loi', 0.7);
        hitFoe(e, 0.25 * m, 'loi', {
          stun: 0.12,
        });
        for (const o of game.links || []) {
          if (Math.hypot(o.x - e.x, o.y - e.y) > 12) {
            boltFx(o, e, c);
          }
        }
        (game.links ??= []).push({
          x: e.x,
          y: e.y,
        });
      }
    } else {
      live.slice(0, 4).forEach((e, i) =>
        later(i * 0.05, () => {
          if (q.t == 'fan' || i == 0) {
            pillarFx(e.x, e.y, 'loi', 0.95);
          }
          if (!e.dead) {
            hitFoe(e, 0.24 * m, 'loi', {
              stun: 0.15 + 0.03 * (N.get(e) || 0),
            });
          }
        }),
      );
      if (live[0]) {
        chainTo(live[live.length - 1], 'loi', q.t == 'fan' ? 1 : 3, 0.34 * m);
      } else {
        pillarFx(P[P.length >> 1].x, P[P.length >> 1].y, 'loi', 0.8);
      }
    }
  } else if (el == 'kim') {
    for (const e of live) {
      e.sunder = Math.max(e.sunder, 1 + 0.2 * (N.get(e) || 0));
    }
    const K = (X, Y, A, o = {}) =>
      addShot({
        x: X,
        y: Y - BODY_Y,
        a: A,
        v: 330,
        l: 0.42,
        co: 0.13 * m,
        el: 'kim',
        k: 'blade',
        pierce: 3,
        r: 7,
        c,
        knockback: 20,
        ...o,
      });
    playSound('parry', 1.4, 0.35);
    if (q.t == 'line') {
      for (const s of [-1, 0, 1]) {
        later(0.05 + Math.abs(s) * 0.05, () =>
          K(x + Math.cos(a) * q.r * 0.5 - Math.sin(a) * s * 13, y + Math.sin(a) * q.r * 0.5 + Math.cos(a) * s * 13, a, {
            v: 430,
            co: 0.18 * m,
          }),
        );
      }
    } else if (q.t == 'ring') {
      for (let i = 0; i < 10; i++) {
        const z = (i * TAU) / 10;
        K(x + Math.cos(z) * 8, y + Math.sin(z) * 6, z, {
          co: 0.1 * m,
        });
      }
    } else if (q.t == 'pt') {
      const t = live[0];
      const z0 = q.w == 'cung' ? a : 0;
      for (let i = 0; i < (q.w == 'cung' ? 3 : 6); i++) {
        const z = q.w == 'cung' ? a + (i - 1) * 0.45 : (i * TAU) / 6;
        const s = K(x, y, z, {
          co: 0.12 * m,
        });
        if (t) {
          game.shots[game.shots.length - 1].seen.add(t);
        }
      }
      burstFx(x, y - BODY_Y, 24, 'kim');
      hitArea(x, y, 24, 0.1 * m, 'kim');
    } else {
      const n = q.t == 'fan' ? 7 : 5;
      const w = q.t == 'fan' ? 1.5 : Math.min(q.arc, 2.2);
      for (let i = 0; i < n; i++) {
        const z = a - w / 2 + (w * i) / (n - 1);
        later(i * 0.018, () => K(x + Math.cos(z) * 20, y + Math.sin(z) * 16, z));
      }
    }
  } else if (el == 'moc') {
    P.forEach((o, i) =>
      later(o.d, () => spikeFx(o.x, o.y + 3, 'moc', i % 2 ? 0.5 : 0.66, q.t == 'fan' || q.t == 'ring' ? 1.1 : 0.5)),
    );
    playSound('magic_hit', 0.7, 0.35);
    healHero(p.max * (0.006 * Math.min(4, live.length) + 0.002 * st) * m * (q.w == 'quyen' ? 2 : 1));
    later(0.05, () =>
      nearPts(P, 10, 0.3 * m, 'moc', {
        stun: 0.55 * m,
      }),
    );
    if (q.t == 'line') {
      for (const e of live) {
        if (!e.dead && e.k != 'coc' && e.k != 'boss') {
          e.pull = {
            x: p.x + Math.cos(a) * 30,
            y: p.y + Math.sin(a) * 30,
            t: 0.35,
          };
          addFx({
            l: 0.4,
            draw() {
              const k = 1 - this.t / 0.4;
              for (let i = 0; i < 2; i++) {
                let X = p.x;
                let Y = p.y - BODY_Y;
                for (let j = 1; j <= 6; j++) {
                  const u = j / 6;
                  const nx = p.x + (e.x - p.x) * u - Math.sin(a) * Math.sin(u * 9 + i * 3 + this.t * 10) * 4;
                  const ny = p.y - BODY_Y + (e.y - p.y) * u + Math.cos(a) * Math.sin(u * 9 + i * 3 + this.t * 10) * 4;
                  gfx.line(1, i ? '#a8e070' : '#3a7a35', X, Y, nx, ny, 2.5, k);
                  X = nx;
                  Y = ny;
                }
              }
            },
          });
        }
      }
    }
    if (q.t == 'fan' || q.t == 'ring') {
      let n = 1;
      addFx({
        lay: 0,
        l: 2.4,
        up() {
          for (const e of game.foes) {
            if (!e.dead && P.some((o) => Math.hypot(e.x - o.x, e.y - o.y) < 16 + e.r)) {
              e.slow = Math.max(e.slow, 0.3);
            }
          }
          if (q.t == 'ring' && this.t > n * 0.5) {
            n++;
            if (Math.hypot(p.x - x, p.y - y) < q.r + 14) {
              healHero(p.max * 0.012);
            }
          }
          if (rand() < 0.3) {
            const o = P[Math.floor(rand(P.length))];
            addSparks(o.x, o.y, '#a8e070', 1, 10, {
              up: 30,
              l: 2,
            });
          }
        },
        draw() {
          const k = clamp(2.4 - this.t, 0, 1);
          for (const o of P) {
            gfx.ell(0, '#2c6b34', o.x, o.y, 13, 8, 0.35 * k);
          }
          if (q.t == 'ring') {
            gfx.ring(0, c, x, y, q.r + 10, (q.r + 10) * 0.72, 1.5, 0.6 * k);
          }
        },
      });
    }
  } else if (el == 'thuy') {
    napKhi('trung', 2.5 + live.length);
    if (q.t == 'line') {
      later(0.12, () => whirlpool(ends.x, ends.y, 30 * (q.sm ? 0.75 : 1), 1.2 * (q.sm ? 0.7 : 1), 0.13 * m));
    } else if (q.t == 'ring') {
      whirlpool(x, y, q.r, 1.3 * (q.sm ? 0.6 : 1), 0.15 * m);
    } else if (q.t == 'fan') {
      for (const s of [-0.55, 0, 0.55]) {
        tideShot(x, y, a + s, {
          co: 0.2 * m,
          s: 1.05,
        });
      }
    } else if (q.t == 'arc') {
      tideShot(x, y, a, {
        co: 0.42 * m,
        s: 1.9,
        v: 210,
      });
    } else if (q.w == 'cung') {
      tideShot(x, y, a, {
        co: 0.2 * m,
        s: 0.85,
        l: 0.3,
        knockback: 130,
      });
    } else {
      tideShot(x, y, a, {
        co: 0.35 * m,
        s: 1.3,
        v: 300,
        l: 0.32,
        knockback: 340,
      });
    }
    playSound('portal', 1.6, 0.25);
  } else if (el == 'phong') {
    p.haste = Math.max(p.haste, q.w == 'quyen' ? 1.8 : 0.9);
    if (q.w == 'quyen') {
      p.dodgeT = 0;
      ringFx(p.x, p.y, 24, c, 0.3);
    }
    playSound('swing', 0.6, 0.45);
    if (q.t == 'line') {
      twister(x + Math.cos(a) * 24, y + Math.sin(a) * 24, a, q.sm ? 100 : 125, q.sm ? 0.7 : 1.15, 0.15 * m, 1);
    } else if (q.t == 'fan') {
      twister(x + Math.cos(a) * 42, y + Math.sin(a) * 42, a, 14, 1.4 * (q.sm ? 0.6 : 1), 0.16 * m, 1.35);
    } else if (q.t == 'ring') {
      twister(x, y, a, 62, 1.7 * (q.sm ? 0.6 : 1), 0.15 * m, 1.1, 1);
    } else if (q.t == 'arc') {
      for (const s of [-0.3, 0, 0.3]) {
        addShot({
          x: x + Math.cos(a + s) * 16,
          y: y - BODY_Y + Math.sin(a + s) * 16,
          a: a + s,
          v: 380,
          l: 0.45,
          co: 0.24 * m,
          el,
          k: 'wave',
          big: 0.75,
          pierce: 99,
          r: 11,
          c,
          knockback: 70,
        });
      }
    } else if (q.w == 'cung') {
      twister(x, y, a, 20, 0.8, 0.12 * m, 0.7);
    } else {
      for (const s of [-0.35, 0.35]) {
        addShot({
          x,
          y: y - BODY_Y,
          a: a + s,
          v: 340,
          l: 0.3,
          co: 0.22 * m,
          el,
          k: 'wave',
          big: 0.7,
          pierce: 9,
          r: 10,
          c,
          knockback: 160,
        });
      }
    }
  } else if (el == 'tho') {
    addShield(p.max * (0.012 * Math.min(4, live.length) + 0.003 * st) * m, 4);
    P.forEach((o, i) =>
      later(o.d, () => {
        spikeFx(o.x, o.y + 4, 'tho', q.t == 'pt' ? (i ? 0.55 : 1.15) : 0.68 + (q.t == 'line' ? i * 0.04 : 0), 0.6);
        if (i % 2 == 0) {
          dustFx(o.x, o.y, 5);
        }
      }),
    );
    shakeScreen(q.sm ? 3 : 6);
    playSound('hit_heavy', 0.7, 0.45);
    later(0.07, () =>
      nearPts(P, 11, 0.36 * m, 'tho', {
        stun: 0.4 * m + 0.05 * Math.min(4, st),
        knockback: 40,
      }),
    );
  }
}
