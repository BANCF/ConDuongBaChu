// Một bước mô phỏng 1/60 giây. Không vẽ gì ở đây.
import type { Foe } from '../types';
import { stepThien } from './thien';
import { heroAttack } from '../combat/attack';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx } from '../combat/fx';
import { stepCharge } from '../combat/heavy-attacks';
import { addSeal, stepSeals } from '../combat/seals';
import { playSound } from './audio';
import { BODY_Y, SLIDE_T, SLIDE_V } from './constants';
import { dodging, endGame, hitArea, hitFoe, hurtHero } from './damage';
import { stepDemo } from './demo';
import { addFx, addSparks, setSkillCtx, shakeScreen } from './effects';
import { emit } from './events';
import { nearestFoe, spawnFoe, stepFoe } from './foes';
import { heldPads, keys, mouse, moveInput } from './input';
import { TAU, angleTo, clamp, rand } from './math';
import { passiveSpeed } from './noi-tai';
import { stepPacks } from './packs';
import { terrainSpeed } from './bay';
import { stepGio, stepGioNhac } from './cot-gio';
import { stepSecret } from './bi-canh';
import { stepThap } from './thap';
import { stepKyNgo } from './ky-ngo';
import { stepKiep } from './thien-kiep';
import { rootAt } from './rules';
import { autoAim, game } from './state';
import { khiMul, settle, walkTo, world } from './world';
import { formMul } from './yeu-than';
import { WAVE_SUC, WAVES } from '../data/foes';
import { beastFrame, heroFrame, heroPose } from '../render/hero-pose';
import { drawSprite, gfx, toWorld } from '../render/view';
import { castSlot } from '../skills/index';
import { stepPowers } from '../skills/than-thong';
import { stepWeaponSpirit } from './ban-menh';
import { stepDan } from './dan-duoc';
import { stepGuide } from './chi-duong';
import { stepWalk } from './tu-di';
import { stepBeasts } from './do-giam';
import { noteDodge, stepQuests } from './nhiem-vu';
import { stepTalk } from './thoai';

export function stepGame(dt: number) {
  const p = game.p;
  game.t += dt;
  if (game.over) {
    game.over.t += dt;
    if (game.over.t > 1.4 && !game.over.shown) {
      game.over.shown = 1;
      emit('over');
    }
  }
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
  if (p.streakT <= 0) {
    p.streak = 0;
  }
  if (p.linkT <= 0) {
    p.link = 0;
  }
  stepSeals(dt);
  stepCharge(dt);
  if (p.shieldT <= 0) {
    p.shieldHp = 0;
  }
  const worldAggro = game.mode == 'world' && game.foes.some((e) => !e.dead && e.aggro);
  p.mp = Math.min(100, p.mp + dt * (game.mode == 'fight' || worldAggro ? 11 : 26 * khiMul()) * (p.mpMul ?? 1));
  if (game.mode != 'fight' && game.mode != 'world') {
    p.hp = Math.min(p.max, p.hp + dt * 4);
  }
  if (p.swing && (p.swing.t += dt) > p.swing.d) {
    p.swing = null;
  }
  stepThien(dt);
  const fading = !!game.travel?.fade && (game.travel.fade.phase === 'out' || !!game.travel.loading);
  const bay = stepGio(dt);
  const m =
    game.over || fading || game.talk || bay
      ? {
          x: 0,
          y: 0,
        }
      : (stepWalk(dt) ?? moveInput());
  p.moving = Math.hypot(m.x, m.y) > 0.1;
  if (p.moving) {
    p.ma = Math.atan2(m.y, m.x);
  }
  const sp =
    96 *
    (p.spdMul ?? 1) *
    passiveSpeed() *
    terrainSpeed() *
    (p.haste > 0 ? 1.35 : 1) *
    formMul('spd') *
    (p.castT > 0 ? 0.55 : 1) *
    (p.charging ? 0.5 : 1);
  if (bay) {
    p.moving = false;
  } else if (p.dash) {
    const nx = p.x + Math.cos(p.dash.a) * p.dash.v * dt;
    const ny = p.y + Math.sin(p.dash.a) * p.dash.v * dt;
    walkTo(p, nx, ny);
    if (p.dash.g && Math.floor(p.dash.t * 30) != p.dash.n) {
      p.dash.n = Math.floor(p.dash.t * 30);
      const x = p.x;
      const y = p.y;
      const h = p.form > 0 ? beastFrame(p) : { f: heroFrame(p, heroPose(p).r, 2), fx: heroPose(p).fx };
      addFx({
        lay: 0,
        l: 0.26,
        draw() {
          drawSprite(h.f, x, y, {
            fx: h.fx,
            a: 0.55 * (1 - this.t / 0.26),
            fill: '#8fe0ff',
            add: 1,
          });
        },
      });
    }
    if ((p.dash.t -= dt) <= 0) {
      if (p.dash.g) {
        p.after = 0.45;
        p.from = {
          x: p.dash.x,
          y: p.dash.y,
        };
        if (game.mode == 'world' && (game.truot || world.zone?.truot)) {
          p.truotT = SLIDE_T;
          p.vx += Math.cos(p.dash.a) * SLIDE_V;
          p.vy += Math.sin(p.dash.a) * SLIDE_V;
        }
      }
      p.dash = null;
    }
  } else {
    walkTo(p, p.x + (m.x * sp + p.vx) * dt, p.y + (m.y * sp + p.vy) * dt);
    // sàn băng: vừa lướt xong thì trôi thêm một đoạn rồi mới đứng lại (T28, Băng Tinh Quật)
    const ice = (p.truotT ?? 0) > 0;
    p.vx *= ice ? 0.955 : 0.86;
    p.vy *= ice ? 0.955 : 0.86;
    if (p.moving && rand() < 0.12) {
      addSparks(p.x, p.y + 1, '#b8a98c', 1, 14, {
        up: 8,
        b: 1,
      });
    }
  }
  if (!bay) {
    settle(p, 7);
  }
  if (!autoAim && mouse.on && game.mode != 'menu') {
    const w = toWorld(mouse.x, mouse.y);
    p.aim = Math.atan2(w.y - p.y + BODY_Y, w.x - p.x);
  } else if ((!p.swing || p.swing.spin) && !(p.castT > 0)) {
    const t = nearestFoe(p, 150);
    if (t) {
      p.aim = angleTo(p, t);
    } else if (p.moving) {
      p.aim = p.ma;
    }
  }
  if (game.mode == 'menu') {
    stepDemo(dt);
  } else if (!game.over && !fading && !game.talk && !bay) {
    p.heavy = keys.KeyK || mouse.r || heldPads.hv;
    if (keys.KeyJ || mouse.down || heldPads.atk || p.buf > 0) {
      heroAttack();
    }
    for (let i = 0; i < 6; i++) {
      if (keys['Digit' + (i + 1)] || keys['Numpad' + (i + 1)] || heldPads['s' + i]) {
        castSlot(i);
      }
    }
  }
  if (p.rage > 0 && rand() < 0.5) {
    addSparks(p.x + rand(-8, 8), p.y - rand(26), '#ff5a42', 1, 14, {
      up: 46,
    });
  }
  if (p.haste > 0 && p.moving && rand() < 0.5) {
    addSparks(p.x, p.y - rand(16), '#c4f2cc', 1, 20);
  }
  for (const e of game.foes) {
    stepFoe(e, dt);
  }
  game.foes = game.foes.filter((e) => !e.dead);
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
  game.fx = game.fx.filter((o) => o.t < o.l);
  for (const q of game.particles) {
    q.t += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 0.93;
    q.vy = q.vy * 0.93 + q.g * dt;
  }
  game.particles = game.particles.filter((q) => q.t < q.l);
  for (const t of game.texts) {
    t.t += dt;
  }
  game.texts = game.texts.filter((t) => t.t < 0.8);
  if (game.texts.length > 60) {
    game.texts.splice(0, game.texts.length - 60);
  }
  game.shake *= 0.88;
  if (game.shake < 0.3) {
    game.shake = 0;
  }
  while (game.dmgLog.length && game.dmgLog[0][0] < game.t - 5) {
    game.dmgLog.shift();
  }
  if (game.mode == 'fight' && !game.over && !game.foes.length) {
    game.next -= dt;
    if (game.next <= 0) {
      game.wave++;
      if (game.wave >= WAVES.length) {
        endGame(true);
      } else {
        game.next = 1.6;
        const w = WAVES[game.wave];
        for (let i = 0; i < w.length; i += 2) {
          for (let j = 0; j < w[i + 1]; j++) {
            let x;
            let y;
            let n = 0;
            do {
              x = rand(80, world.w - 80);
              y = rand(110, world.h - 70);
            } while (
              (Math.hypot(x - p.x, y - p.y) < 130 ||
                world.wet(x, y) ||
                world.obs.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 16)) &&
              n++ < 60
            );
            if (w[i] == 'boss') {
              x = world.w / 2;
              y = 170;
              playSound('boss_roar', 1, 0.7);
              shakeScreen(8);
            }
            const e = spawnFoe(w[i], x, y);
            const suc = WAVE_SUC[game.wave] ?? 1;
            e.hp = e.max = Math.round(e.max * suc);
            e.at = Math.round(e.at * suc);
            const X = x;
            const Y = y;
            addFx({
              lay: 0,
              l: 0.7,
              draw() {
                const k = this.t / 0.7;
                drawSprite('ci/1', X, Y, {
                  s: 0.7 + k * 0.3,
                  a: 1 - k,
                  t: '#ff6a5a',
                  d: 14,
                });
                gfx.light(X, Y, 60, '#ff5a42', 1 - k);
              },
            });
          }
        }
        playSound('portal', 0.9, 0.4);
      }
    }
  } else if (game.mode == 'world') {
    stepPacks(dt);
    stepGioNhac();
    stepSecret(dt);
    stepThap(dt);
    stepKyNgo(dt);
    stepKiep(dt);
    stepDan(dt);
    stepPowers();
    stepWeaponSpirit();
    stepQuests(dt);
    stepGuide(dt);
    stepBeasts(dt);
    stepTalk();
  }
}
