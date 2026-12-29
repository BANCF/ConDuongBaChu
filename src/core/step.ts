// Một bước mô phỏng 1/60 giây. Không vẽ gì ở đây.
import { stepThien } from './thien';
import { heroAttack } from '../combat/attack';
import { stepCharge } from '../combat/heavy-attacks';
import { stepSeals } from '../combat/seals';
import { playSound } from './audio';
import { BODY_Y, SLIDE_T, SLIDE_V } from './constants';
import { stepFxList, stepParticles, stepShots, stepTimers } from './buoc-chung';
import { endGame } from './damage';
import { stepDemo } from './demo';
import { addFx, addSparks, shakeScreen } from './effects';
import { emit } from './events';
import { nearestFoe, spawnFoe, stepFoe } from './foes';
import { heldPads, keys, mouse, moveInput } from './input';
import { angleTo, rand } from './math';
import { passiveSpeed, stepPassives } from './noi-tai';
import { stepPacks } from './packs';
import { terrainSpeed } from './bay';
import { noteCtBuoc, stepCt } from './cong-tich';
import { stepHieu } from './danh-hieu';
import { cuoiToc, stepThu } from './thu-cuoi';
import { stepLinhThu } from './than-thu-tran';
import { stepGio, stepGioNhac } from './cot-gio';
import { stepSecret } from './bi-canh';
import { stepThap } from './thap';
import { stepDi } from './di-vat';
import { stepKyNgo } from './ky-ngo';
import { stepKiep } from './thien-kiep';
import { autoAim, game, napLinh } from './state';
import { settle, walkTo, world } from './world';
import { khiDanh, khiHoi } from './linh-khi';
import { cuongHoi } from './linh-luc';
import { formMul } from './yeu-than';
import { HOI_LINH } from '../data/canh-gioi';
import { WAVE_SUC, WAVES } from '../data/foes';
import { beastFrame, heroFrame, heroPose } from '../render/hero-pose';
import { drawSprite, gfx, toWorld } from '../render/view';
import { castSlot } from '../skills/index';
import { stepPowers } from '../skills/than-thong';
import { stepWeaponSpirit } from './ban-menh';
import { stepCuu } from './cuu';
import { isBangHoiSinh, isHoiSinhChan, isNguyenAnhThoat, isNguyenAnhTu, nguyenAnhTocDo, stepHoiSinh } from './hoi-sinh';
import { stepSan } from './cung-san';
import { stepDan } from './dan-duoc';
import { stepGuide } from './chi-duong';
import { stepWalk } from './tu-di';
import { stepBeasts } from './do-giam';
import { stepQuests } from './nhiem-vu';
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
  stepTimers(dt);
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
  // ngoài thế giới hồi theo phần của linh lực tối đa và theo linh khí nơi đang đứng (T55); sân đấu cũ và sân tập giữ nhịp cũ để so vũ khí
  const hoi =
    game.mode == 'world'
      ? p.mpMax * (worldAggro ? HOI_LINH.danh * khiDanh() : HOI_LINH.yen * khiHoi())
      : game.mode == 'fight'
        ? 11
        : 26;
  napLinh(dt * hoi * (p.mpMul ?? 1) * cuongHoi());
  if (p.cho !== null && p.cho !== undefined && !(p.nghiT > 0)) {
    const i = p.cho;
    p.cho = null;
    castSlot(i);
  }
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
    game.over || game.guc || isBangHoiSinh() || isNguyenAnhTu() || fading || game.talk || bay
      ? {
          x: 0,
          y: 0,
        }
      : (stepWalk(dt) ?? moveInput());
  p.moving = Math.hypot(m.x, m.y) > 0.1;
  if (p.moving) {
    p.ma = Math.atan2(m.y, m.x);
  }
  stepThu(dt);
  stepLinhThu(dt);
  const sp =
    96 *
    (p.spdMul ?? 1) *
    passiveSpeed() *
    terrainSpeed() *
    cuoiToc() *
    nguyenAnhTocDo() *
    (p.haste > 0 ? 1.35 : 1) *
    formMul('spd') *
    (p.castT > 0 ? 0.55 : 1) *
    (p.charging ? 0.5 : 1);
  const ox = p.x;
  const oy = p.y;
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
    if (game.mode == 'world' && !fading) {
      noteCtBuoc(Math.hypot(p.x - ox, p.y - oy));
      stepCt();
      stepHieu();
    }
  }
  if (game.guc || isBangHoiSinh() || isNguyenAnhTu()) {
    // nằm lại chờ cứu hay đang mở bảng hồi sinh thì không quay ngang quay dọc
  } else if (isNguyenAnhThoat()) {
    if (p.moving) {
      p.aim = p.ma;
    }
  } else if (!autoAim && mouse.on && game.mode != 'menu') {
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
  } else if (!game.over && !game.guc && !isHoiSinhChan() && !fading && !game.talk && !bay) {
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
  stepShots(dt);
  stepFxList(dt);
  stepParticles(dt);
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
    stepSan();
    stepCuu(dt);
    stepHoiSinh(dt);
    stepGioNhac();
    stepSecret(dt);
    stepThap(dt);
    stepKyNgo(dt);
    stepDi(dt);
    stepKiep(dt);
    stepDan(dt);
    stepPassives(dt);
    stepPowers();
    stepWeaponSpirit();
    stepQuests(dt);
    stepGuide(dt);
    stepBeasts(dt);
    stepTalk();
  }
}
