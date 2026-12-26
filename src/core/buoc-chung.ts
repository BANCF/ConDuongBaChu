// Phần của một bước mô phỏng mà ván của mình và ván dựng lại của người chơi khác (O07A) cùng dùng: đồng hồ của nhân vật, đạn, hiệu ứng, hạt.
// Tất cả làm việc trên `game` đang trỏ.
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx } from '../combat/fx';
import { addSeal } from '../combat/seals';
import type { Foe } from '../types';
import { playSound } from './audio';
import { BODY_Y } from './constants';
import { dodging, hitArea, hitFoe, hurtHero } from './damage';
import { setSkillCtx } from './effects';
import { emit } from './events';
import { nearestFoe } from './foes';
import { TAU, clamp, rand } from './math';
import { noteDodge } from './nhiem-vu';
import { rootAt } from './rules';
import { game } from './state';
import { world } from './world';

/** Hồi chiêu, choáng, khiên, hóa hình... đếm ngược */
export function stepTimers(dt: number) {
  const p = game.p;
  for (const k in p.cd) {
    p.cd[k] -= dt;
  }
  for (const k of [
    'attackT',
    'after',
    'heavyT',
    'buf',
    'streakT',
    'linkT',
    'steel',
    'castT',
    'dodgeT',
    'invulnT',
    'haste',
    'rage',
    'form',
    'potionT',
    'flash',
    'shieldT',
    'truotT',
    'cuonT',
    'phanT',
    'doiT',
  ]) {
    if (p[k] > 0) {
      p[k] -= dt;
      if (k == 'form' && p.form <= 0) {
        burstFx(p.x, p.y - BODY_Y, 28, rootAt(0));
        if (game.mode != 'menu') {
          emit('loadout');
        }
      }
    }
  }
}

/** Đạn bay, đuổi, quay về, trúng */
export function stepShots(dt: number) {
  const p = game.p;
  for (const o of game.shots) {
    o.t += dt;
    setSkillCtx(o.foe ? null : (o.ctx ?? null));
    if (o.foe) {
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      if (Math.hypot(o.x - p.x, o.y - p.y + BODY_Y) < o.r + 7) {
        if (p.invulnT <= 0) {
          hurtHero(o.at);
          o.t = 9;
          burstFx(o.x, o.y, 10, 'hoa');
        } else if (dodging() && !o.ne) {
          // đạn bay xuyên qua lúc đang lướt: mỗi viên tính một lần (việc của Hệ Thống)
          o.ne = 1;
          noteDodge();
        }
      }
    } else {
      if (o.home && o.t > (o.hd || 0)) {
        const t = nearestFoe(o, 220);
        if (t) {
          let d = ((Math.atan2(t.y - BODY_Y - o.y, t.x - o.x) - o.a + Math.PI * 3) % TAU) - Math.PI;
          o.a += clamp(d, -o.home * dt, o.home * dt);
        }
        if (o.k == 'blade') {
          o.v = Math.min(380, o.v + 500 * dt);
        }
      }
      if (o.back) {
        if (o.t > o.back && !o.ret) {
          o.ret = 1;
          o.seen = new Set<Foe>();
          o.co *= 0.35;
        }
        if (o.ret) {
          o.a = Math.atan2(p.y - BODY_Y - o.y, p.x - o.x);
          o.v = Math.min(420, o.v + 900 * dt);
          if (Math.hypot(p.x - o.x, p.y - BODY_Y - o.y) < 14) {
            o.t = 99;
            playSound('unlock', 1.6, 0.3);
          }
        } else {
          o.v = Math.max(30, o.v - 560 * dt);
        }
      }
      o.x += Math.cos(o.a) * o.v * dt;
      o.y += Math.sin(o.a) * o.v * dt;
      if (rand() < 0.5) {
        game.particles.push({
          x: o.x + rand(-2, 2),
          y: o.y + rand(-2, 2),
          vx: 0,
          vy: 0,
          c: o.c,
          t: 0,
          l: 0.3,
          s: 2,
          g: 0,
        });
      }
      for (const e of game.foes) {
        if (
          !e.dead &&
          !(game.mode === 'world' && e.born > 0) &&
          !o.seen.has(e) &&
          Math.hypot(e.x - o.x, (e.y - (e.k == 'boss' ? 22 : BODY_Y) - o.y) * 0.85) < e.r + o.r
        ) {
          o.seen.add(e);
          if (o.mark && !e.dead) {
            addSeal('cung', e.x, e.y, {
              e,
            });
          }
          if (o.boom) {
            hitArea(o.x, o.y + BODY_Y, o.boom, o.co, o.el, {
              a: o.a,
              knockback: 50,
              noReact: o.noReact,
            });
            boomFx(o.x, o.y + BODY_Y, o.boom, o.el);
            playSound('magic_hit', 1, 0.35);
          } else {
            hitFoe(e, o.co * (o.sweet && o.t > o.sweet ? 1.25 : 1), o.el, {
              a: o.a,
              knockback: o.knockback ?? 30,
              sk: o.sk,
              lifesteal: o.lifesteal,
              st: o.st,
              stun: o.stun,
              noReact: o.noReact,
            });
            if (!['wave', 'tide', 'spr'].includes(o.k)) {
              burstFx(o.x, o.y, 9, o.el, 0.9);
            }
            if (o.fin && !o.fd) {
              o.fd = 1;
              elementVerb(
                o.fin,
                {
                  t: 'pt',
                  x: e.x,
                  y: e.y,
                  a: o.a,
                  w: 'cung',
                },
                [e],
              );
            }
          }
          if (o.pierce-- <= 0) {
            o.t = 99;
            break;
          }
        }
      }
    }
    if (o.x < 14 || o.y < 14 || o.x > world.w - 14 || o.y > world.h - 14) {
      o.t = 99;
    }
  }
  setSkillCtx(null);
  game.shots = game.shots.filter((o) => o.t < (o.l || 4));
}

/** Hiệu ứng và việc hẹn giờ */
export function stepFxList(dt: number) {
  for (const o of [...game.fx]) {
    o.t += dt;
    const was = setSkillCtx(o.ctx ?? null);
    if (o.up) {
      o.up(dt);
    }
    if (o.t >= o.l && o.end) {
      const f = o.end;
      o.end = null;
      f.call(o);
    }
    setSkillCtx(was);
  }
  // việc hẹn 0 giây do một việc khác vừa gọi ra thì chưa kịp chạy: giữ lại cho nhịp sau, đừng bỏ mất
  game.fx = game.fx.filter((o) => o.t < o.l || o.end);
}

export function stepParticles(dt: number) {
  for (const q of game.particles) {
    q.t += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 0.93;
    q.vy = q.vy * 0.93 + q.g * dt;
  }
  game.particles = game.particles.filter((q) => q.t < q.l);
}
