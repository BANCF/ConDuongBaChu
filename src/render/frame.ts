// Vẽ một khung: camera, cảnh, nhân vật, hiệu ứng, không khí của vùng.
import { isNarrow, reducedMotion } from '../core/env';
import { clamp, rand } from '../core/math';
import { GATE_R, GATE_STAND_T, checkGateNeed } from '../core/packs';
import { game } from '../core/state';
import { currentRegion, world } from '../core/world';
import { REGIONS } from '../data/regions';
import { drawAura } from './aura';
import { drawFoe } from './foes';
import { drawHero } from './hero';
import { drawSeals } from './seals';
import { drawShot } from './shots';
import { drawText } from './text';
import {
  DEPTH_TOP,
  PAD_X,
  PAD_Y,
  UNIT,
  beginFrame,
  cam,
  drawSprite,
  endFrame,
  gLow,
  gRays,
  gfx,
  scene,
  stageMid,
  toPxX,
  toPxY,
  viewH,
  viewW,
  worldPxH,
  worldPxW,
} from './view';

export function drawFrame() {
  const p = game.p;
  const r = REGIONS[currentRegion()];
  const darkZone = game.mode === 'world' && world.zone?.amb !== undefined;
  const T = game.t;
  const RT = performance.now() / 1000;
  const menu = game.mode == 'menu';
  beginFrame();
  let tx = toPxX(p.x);
  let ty = toPxY(p.y) - 18;
  let sx = viewW / 2;
  let sy = viewH / 2;
  if (menu) {
    tx += 26;
    ty -= isNarrow() ? 6 : 46;
    const q = stageMid();
    sx = q.x;
    sy = q.y + 6;
  } else {
    tx += Math.cos(p.aim) * 18;
    ty += Math.sin(p.aim) * 14;
  }
  const k = menu ? 1 : 0.12;
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
  let X = cam.x - sx;
  let Y = cam.y - sy;
  if (!menu) {
    const mb = isNarrow() ? 70 : 20;
    const worldW = worldPxW(world.w);
    const worldH = worldPxH(world.h);
    const padX = Math.min(40, Math.max(0, Math.floor((worldW - viewW) / 2)));
    const padY = Math.min(30, Math.max(0, Math.floor((worldH - viewH) / 2)));
    const maxY = Math.max(padY, Math.min(worldH - viewH, worldH - viewH - 30 + mb));
    X = worldW > viewW ? clamp(X, padX, Math.max(padX, worldW - viewW - padX)) : (worldW - viewW) / 2;
    Y = worldH > viewH ? clamp(Y, padY, maxY) : (worldH - viewH) / 2;
  }
  X = Math.round(X + rand(-1, 1) * game.shake);
  Y = Math.round(Y + rand(-1, 1) * game.shake);
  if (!menu) {
    const worldW = worldPxW(world.w);
    const worldH = worldPxH(world.h);
    if (worldW >= viewW) {
      X = clamp(X, 0, worldW - viewW);
    }
    if (worldH >= viewH) {
      Y = clamp(Y, 0, worldH - viewH);
    }
  }
  cam.sx = X;
  cam.sy = Y;
  scene.cameras.main.setScroll(X, Y);
  const see = (o, m = 80) => {
    const a = toPxX(o.x) - X;
    const b = toPxY(o.y) - Y;
    return a > -m && a < viewW + m && b > -20 && b < viewH + m + 50;
  };
  // nước lấp lánh, dung nham sáng
  for (const [a, b, ph, w] of world.sp) {
    const q = Math.sin(RT * 1.6 + ph * 7);
    if (q > 0.2 && a > X - 9 && a < X + viewW && b > Y && b < Y + viewH) {
      gLow.fillStyle(r.pk == 'ember' ? 0xffe08a : 0xe8fbff, (q - 0.2) * 0.8);
      gLow.fillRect(Math.round(a + Math.sin(RT + ph) * 2), Math.round(b), w, 1);
    }
  }
  for (const q of world.water) {
    if (see(q)) {
      drawSprite(q.f, q.x, q.y, {
        d: 12,
        z: Math.sin(RT * 1.3 + q.x) * 1,
        lit: 1,
      });
    }
  }
  for (const q of world.deco) {
    if (see(q)) {
      drawSprite(q.f, q.x, q.y, {
        lit: 1,
        fx: q.fx,
      });
    }
  }
  if (darkZone) {
    gfx.light(p.x, p.y - 8, 120, 0xfff0d8, 2.4);
    gfx.glow(p.x, p.y - 10, 26, 0xffe4b8, 0.22);
  } else {
    gfx.light(p.x, p.y - 8, menu ? 95 : 78, 0xfff0d8, r.pk == 'snow' ? 0.12 : 0.34);
  }
  // Vẽ vòng cổng qua khu khi ở chế độ thế giới
  if (game.mode === 'world' && world.zone) {
    const tr = game.travel;
    for (const g of world.zone.gates) {
      if (!see(g, 90)) {
        continue;
      }
      const locked = !!checkGateNeed(g.need);
      const col = locked ? '#d98a4e' : '#7ae3ff';
      const pulse = 0.85 + 0.15 * Math.sin(RT * 3.4 + g.x);
      gfx.ell(0, col, g.x, g.y, GATE_R * 0.92, GATE_R * 0.62, locked ? 0.12 : 0.16 * pulse);
      gfx.ring(0, col, g.x, g.y, GATE_R, GATE_R * 0.68, 2, locked ? 0.55 : 0.85 * pulse);
      gfx.light(g.x, g.y - 6, 54, locked ? 0xd98a4e : 0x7ae3ff, darkZone ? 1.5 : 0.7);
      if (tr && tr.gateId === g.id && tr.standT > 0) {
        const k = clamp(tr.standT / GATE_STAND_T, 0, 1);
        gfx.ell(0, '#c8f8ff', g.x, g.y, GATE_R * k, GATE_R * 0.68 * k, 0.38);
      }
    }
  }
  for (const q of world.props) {
    if (!see(q)) {
      continue;
    }
    if (q.r || q.t) {
      drawSprite('sh', q.x, q.y, {
        d: 20,
        a: 0.38,
        sx: q.big ? 2.3 : q.t ? 1.25 : 0.8,
        sy: q.big ? 1.6 : 1,
      });
    }
    const hid =
      (q.t || q.big || q.gate) &&
      !menu &&
      Math.abs(p.x - q.x) < (q.big || q.gate ? 40 : 22) &&
      p.y < q.y &&
      p.y > q.y - (q.big || q.gate ? 72 : 52);
    q.a = (q.a ?? 1) + ((hid ? 0.38 : 1) - (q.a ?? 1)) * 0.15;
    drawSprite(q.f, q.x, q.y, {
      fx: q.fx,
      a: q.a,
      lit: 1,
    });
    if (q.l) {
      const fl = 1 + Math.sin(RT * 7 + q.x) * 0.06 + Math.sin(RT * 17 + q.y) * 0.04;
      const h = q.f == 'p/lamp' ? 25 : 38;
      gfx.light(q.x + (h > 30 ? (q.fx ? -5 : 5) : 0), q.y - 6, (darkZone ? 98 : 66) * fl, r.lamp, darkZone ? 2.6 : 2);
      gfx.glow(q.x + (h > 30 ? (q.fx ? -5 : 5) : 0), q.y, (darkZone ? 22 : 17) * fl, r.lamp, darkZone ? 0.56 : 0.42, h);
    }
  }
  for (const o of game.fx) {
    if (!o.lay && o.draw) {
      o.draw();
    }
  }
  drawSeals();
  for (const e of game.foes) {
    drawFoe(e);
  }
  if (!game.hideP) {
    drawAura(p);
    drawHero(p);
  }
  for (const o of game.shots) {
    drawShot(o);
  }
  for (const o of game.fx) {
    if (o.lay && o.draw) {
      o.draw();
    }
  }
  for (const q of game.particles) {
    drawSprite('px', q.x, q.y, {
      s: q.s / 4,
      a: 1 - (q.t / q.l) ** 2,
      t: q.c,
      d: DEPTH_TOP + 100,
      add: q.b ? 0 : 1,
    });
  }
  // không khí của vùng
  const n = reducedMotion ? 14 : darkZone ? 18 : r.pk == 'snow' ? 70 : 40;
  for (let i = 0; i < n; i++) {
    const z = 1 + (i % 3);
    const k = i * 97.3;
    const a = reducedMotion ? 0 : RT;
    let x;
    let y;
    if (r.pk == 'ember') {
      x = k * 3 + Math.sin(a + i) * 14;
      y = -k * 5 - a * 17 * z;
    } else {
      x = k * 3 + a * (r.pk == 'snow' ? 11 : 15) * z + Math.sin(a * 1.4 + i) * 9;
      y = k * 5 + a * (r.pk == 'snow' ? 24 : 16) * z;
    }
    x = ((((x - X * (0.6 + z * 0.2)) % (viewW + 20)) + viewW + 20) % (viewW + 20)) - 10;
    y = ((((y - Y * (0.6 + z * 0.2)) % (viewH + 20)) + viewH + 20) % (viewH + 20)) - 10;
    const f = r.pk;
    drawSprite('px', (x + X - PAD_X) / UNIT, (y + Y - PAD_Y) / UNIT, {
      sx: f == 'snow' ? (z > 2 ? 0.5 : 0.25) : Math.sin(a * 3 + i) > 0 ? 0.75 : 0.5,
      sy: f == 'snow' ? (z > 2 ? 0.5 : 0.25) : Math.sin(a * 3 + i) > 0 ? 0.25 : 0.5,
      t: r.p,
      a: f == 'ember' ? 0.5 + 0.5 * Math.sin(a * 5 + i) : 0.8,
      add: f == 'ember',
      d: DEPTH_TOP + 300,
    });
  }
  if (!reducedMotion && r.pk != 'ember' && r.pk != 'snow') {
    const c = r.pk == 'leaf' ? 0xf4ffc0 : 0xffd9b8;
    for (let i = 0; i < 5; i++) {
      const b = ((((i * 150 + RT * 5 - X * 0.35) % (viewW + 260)) + viewW + 260) % (viewW + 260)) - 130;
      const w = 26 + (i % 3) * 16;
      const a = 0.03 + 0.016 * Math.sin(RT * 0.7 + i * 2);
      gRays.fillStyle(c, a);
      gRays.fillPoints(
        [
          {
            x: X + b + 70,
            y: Y - 5,
          },
          {
            x: X + b + 70 + w,
            y: Y - 5,
          },
          {
            x: X + b - 90 + w * 1.5,
            y: Y + viewH + 5,
          },
          {
            x: X + b - 90,
            y: Y + viewH + 5,
          },
        ],
        true,
      );
    }
  }
  if (r.pk == 'ember') {
    drawSprite('glow', (X + viewW / 2 - PAD_X) / UNIT, (Y + viewH - PAD_Y) / UNIT, {
      sx: viewW / 90,
      sy: 1.3,
      t: '#ff5a1c',
      a: 0.16 + 0.03 * Math.sin(RT * 2),
      add: 1,
      d: DEPTH_TOP + 290,
    });
  }
  endFrame();
  drawText();
}
