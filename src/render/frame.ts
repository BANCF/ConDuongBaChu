// Vẽ một khung: camera, cảnh, nhân vật, dân làng, thú, hiệu ứng và không khí của vùng.
import { isNarrow, reducedMotion } from '../core/env';
import { clamp, rand } from '../core/math';
import { GATE_R, GATE_STAND_T, checkGateNeed } from '../core/packs';
import { game, running } from '../core/state';
import { currentRegion, world } from '../core/world';
import { REGIONS } from '../data/regions';
import type { SpriteOptions } from '../types';
import { drawAura } from './aura';
import { updateAndDrawZonePeople } from './dan-lang';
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
  lightCount,
  lightPool,
  scene,
  stageMid,
  toPxX,
  toPxY,
  viewH,
  viewW,
  worldPxH,
  worldPxW,
} from './view';

const FOOTPRINT_TTL = 4.0;
const MAX_FOOTPRINTS = 96;
const MAX_LIGHT_CANDS = 64;

interface FootprintSlot {
  x: number;
  y: number;
  age: number;
  active: boolean;
}

interface LightCand {
  x: number;
  y: number;
  r: number;
  color: number;
  intensity: number;
  dist2: number;
}

// Bộ đệm tĩnh tái sử dụng mỗi khung để không tạo object mới trong vòng lặp vẽ
const footprints: FootprintSlot[] = Array.from({ length: MAX_FOOTPRINTS }, () => ({ x: 0, y: 0, age: 0, active: false }));
let fpWrite = 0;
let fpLastX = 0;
let fpLastY = 0;
let fpSide = 1;
let fpZoneKey = '';

const lightCands: LightCand[] = Array.from({ length: MAX_LIGHT_CANDS }, () => ({
  x: 0,
  y: 0,
  r: 0,
  color: 0xffffff,
  intensity: 0,
  dist2: 0,
}));

const PROP_SH_OPT: SpriteOptions = { d: 20, a: 0.38, sx: 1, sy: 1 };
const PROP_OPT: SpriteOptions = { fx: false, a: 1, r: 0, lit: 1 };
const DECO_OPT: SpriteOptions = { lit: 1, fx: false };
const WATER_OPT: SpriteOptions = { d: 12, z: 0, lit: 1 };
const SMOKE_OPT: SpriteOptions = { s: 1.1, t: 0xe6eff6, a: 0.24, d: DEPTH_TOP + 120, z: 0 };
const EMBER_OPT: SpriteOptions = { s: 0.45, t: 0xffb357, a: 0.85, add: 1, d: DEPTH_TOP + 140, z: 0 };
const SNOW_OPT: SpriteOptions = { sx: 0.5, sy: 0.5, t: '#ffffff', a: 0.8, add: 0, d: DEPTH_TOP + 300 };

// Vết cào của Bạch Hổ quanh đài trùm và lối vào ở Bạch Hổ Nhai (x, y, góc)
const CLAW_MARKS: readonly [number, number, number][] = [
  [318, 224, -0.45],
  [404, 232, 0.52],
  [352, 294, 0.18],
  [298, 344, -0.35],
  [422, 346, 0.36],
  [360, 412, -0.14],
];

let lastFrameRt = 0;

function resetFootprints(zoneKey: string, px: number, py: number): void {
  fpZoneKey = zoneKey;
  fpWrite = 0;
  fpLastX = px;
  fpLastY = py;
  for (let i = 0; i < MAX_FOOTPRINTS; i++) {
    footprints[i].active = false;
  }
}

function isOnBridge(x: number, y: number): boolean {
  const bridges = world.zone?.bridges;
  if (!bridges) {
    return false;
  }
  for (let i = 0; i < bridges.length; i++) {
    const br = bridges[i];
    if (x >= br.x0 && x <= br.x1 && Math.abs(y - br.y) <= br.r) {
      return true;
    }
  }
  return false;
}

function updateAndDrawFootprints(dt: number, isSnowGround: boolean, X: number, Y: number): void {
  const key = game.mode === 'world' ? (world.zone?.id ?? '') : game.mode;
  const p = game.p;
  if (key !== fpZoneKey) {
    resetFootprints(key, p.x, p.y);
  }
  if (!isSnowGround || game.mode === 'menu') {
    return;
  }
  if (running && !game.over) {
    const dx = p.x - fpLastX;
    const dy = p.y - fpLastY;
    const stepD = Math.hypot(dx, dy);
    if (stepD > 80) {
      // Vừa dịch chuyển tức thời: cập nhật mốc mà không rải dấu
      fpLastX = p.x;
      fpLastY = p.y;
    } else if (stepD >= 13 && !isOnBridge(p.x, p.y) && !world.wet?.(p.x, p.y)) {
      const nx = -dy / stepD;
      const ny = dx / stepD;
      const slot = footprints[fpWrite];
      slot.x = p.x + nx * 2.4 * fpSide;
      slot.y = p.y + ny * 2.4 * fpSide;
      slot.age = 0;
      slot.active = true;
      fpWrite = (fpWrite + 1) % MAX_FOOTPRINTS;
      fpSide = -fpSide;
      fpLastX = p.x;
      fpLastY = p.y;
    }
  }

  for (let i = 0; i < MAX_FOOTPRINTS; i++) {
    const fp = footprints[i];
    if (!fp.active) {
      continue;
    }
    if (running) {
      fp.age += dt;
      if (fp.age >= FOOTPRINT_TTL) {
        fp.active = false;
        continue;
      }
    }
    const sx = toPxX(fp.x);
    const sy = toPxY(fp.y);
    if (sx < X - 8 || sx > X + viewW + 8 || sy < Y - 8 || sy > Y + viewH + 8) {
      continue;
    }
    const alpha = (1 - fp.age / FOOTPRINT_TTL) * 0.42;
    gLow.fillStyle(0x4a5e74, alpha);
    gLow.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 3, 2);
  }
}

function drawNhaiClawMarks(X: number, Y: number): void {
  if (game.mode !== 'world' || world.zone?.id !== 'bt_nhai') {
    return;
  }
  for (let i = 0; i < CLAW_MARKS.length; i++) {
    const [cx, cy, ang] = CLAW_MARKS[i];
    const px = toPxX(cx);
    const py = toPxY(cy);
    if (px < X - 50 || px > X + viewW + 50 || py < Y - 50 || py > Y + viewH + 50) {
      continue;
    }
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const nx = -sa;
    const ny = ca;
    for (let k = -1; k <= 1; k++) {
      const off = k * 7;
      const half = k === 0 ? 18 : 14;
      const x0 = px - ca * half + nx * off;
      const y0 = py - sa * half + ny * off;
      const x1 = px + ca * half + nx * off;
      const y1 = py + sa * half + ny * off;
      gLow.lineStyle(2.5, 0x3b4d63, 0.55);
      gLow.lineBetween(x0, y0, x1, y1);
      gLow.lineStyle(1, 0xdbe9f2, 0.45);
      gLow.lineBetween(x0 + nx, y0 + ny, x1 + nx, y1 + ny);
    }
  }
}

export function drawFrame() {
  const p = game.p;
  const r = REGIONS[currentRegion()];
  const darkZone = game.mode === 'world' && world.zone?.amb !== undefined;
  const RT = performance.now() / 1000;
  const dtFrame = lastFrameRt > 0 ? clamp(RT - lastFrameRt, 0, 0.05) : 1 / 60;
  lastFrameRt = RT;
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

  const camMidX = (X + viewW / 2 - PAD_X) / UNIT;
  const camMidY = (Y + viewH / 2 - PAD_Y) / UNIT;
  const see = (o: { x: number; y: number }, m = 80) => {
    const a = toPxX(o.x) - X;
    const b = toPxY(o.y) - Y;
    return a > -m && a < viewW + m && b > -20 && b < viewH + m + 50;
  };

  // nước lấp lánh, dung nham sáng
  for (let i = 0; i < world.sp.length; i++) {
    const [a, b, ph, w] = world.sp[i];
    const q = Math.sin(RT * 1.6 + ph * 7);
    if (q > 0.2 && a > X - 9 && a < X + viewW && b > Y && b < Y + viewH) {
      gLow.fillStyle(r.pk == 'ember' ? 0xffe08a : 0xe8fbff, (q - 0.2) * 0.8);
      gLow.fillRect(Math.round(a + Math.sin(RT + ph) * 2), Math.round(b), w, 1);
    }
  }

  // vết cào Bạch Hổ Nhai và dấu chân trên tuyết 4 giây (nằm dưới chân, không tính vào 22 đèn động)
  drawNhaiClawMarks(X, Y);
  updateAndDrawFootprints(dtFrame, r.pk === 'snow' && !darkZone, X, Y);

  for (let i = 0; i < world.water.length; i++) {
    const q = world.water[i];
    if (see(q)) {
      WATER_OPT.z = Math.sin(RT * 1.3 + q.x) * 1;
      drawSprite(q.f, q.x, q.y, WATER_OPT);
    }
  }
  for (let i = 0; i < world.deco.length; i++) {
    const q = world.deco[i];
    if (see(q)) {
      DECO_OPT.fx = q.fx;
      drawSprite(q.f, q.x, q.y, DECO_OPT);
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
    const gates = world.zone.gates;
    for (let i = 0; i < gates.length; i++) {
      const g = gates[i];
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
        const kk = clamp(tr.standT / GATE_STAND_T, 0, 1);
        gfx.ell(0, '#c8f8ff', g.x, g.y, GATE_R * kk, GATE_R * 0.68 * kk, 0.38);
      }
    }
  }

  // Vẽ cảnh vật trong khung và gom ứng viên đèn động để lấy 22 cái gần khung nhất
  let candCount = 0;
  for (let i = 0; i < world.props.length; i++) {
    const q = world.props[i];
    if (!see(q)) {
      continue;
    }
    if (q.r || q.t) {
      PROP_SH_OPT.sx = q.big ? 2.3 : q.stall ? 1.55 : q.t ? 1.25 : 0.8;
      PROP_SH_OPT.sy = q.big ? 1.6 : q.stall ? 1.15 : 1;
      drawSprite('sh', q.x, q.y, PROP_SH_OPT);
    }
    const hid =
      (q.t || q.big || q.gate || q.stall) &&
      !menu &&
      Math.abs(p.x - q.x) < (q.big || q.gate ? 40 : q.stall ? 28 : 22) &&
      p.y < q.y &&
      p.y > q.y - (q.big || q.gate ? 72 : q.stall ? 52 : 52);
    q.a = (q.a ?? 1) + ((hid ? 0.38 : 1) - (q.a ?? 1)) * 0.15;
    PROP_OPT.fx = q.fx;
    PROP_OPT.a = q.a;
    PROP_OPT.r = q.sway && !reducedMotion ? Math.sin(RT * 2.5 + q.x * 0.09 + q.y * 0.04) * 0.055 : 0;
    drawSprite(q.f, q.x, q.y, PROP_OPT);

    // Khói bếp từ nóc nhà (không tính vào 22 đèn động, tắt khi máy bật giảm chuyển động)
    if (q.chimney && !reducedMotion) {
      for (let s = 0; s < 3; s++) {
        const cyc = (RT * 0.28 + s * 0.333 + ((q.x * 0.017) % 1)) % 1;
        const rise = 66 + cyc * 32;
        const drift = Math.sin(RT * 1.4 + s * 2.1 + q.x) * 3.5 + cyc * 8;
        SMOKE_OPT.s = 0.85 + cyc * 0.75;
        SMOKE_OPT.a = Math.sin(cyc * Math.PI) * 0.28;
        SMOKE_OPT.z = rise;
        drawSprite('px', q.x + 12 + drift * 0.6, q.y, SMOKE_OPT);
      }
    }

    // Nguồn sáng (đèn đá, đèn lồng, lửa trại, hoặc tinh thạch phát sáng trong Băng Phách Động)
    if (q.l) {
      const fl = reducedMotion ? 1 : 1 + Math.sin(RT * 7 + q.x) * 0.06 + Math.sin(RT * 17 + q.y) * 0.04;
      let lx = q.x;
      let ly = q.y - 6;
      let lr = (darkZone ? 98 : 66) * fl;
      let lcol = r.lamp;
      let lint = darkZone ? 2.6 : 2;
      let gh = 25;
      let gr = (darkZone ? 22 : 17) * fl;
      let ga = darkZone ? 0.56 : 0.42;

      if (q.f === 'p/vlantern') {
        gh = 38;
        lx = q.x + (q.fx ? -5 : 5);
      } else if (q.f === 'p/vcamp') {
        gh = 14;
        lcol = 0xff9a44;
        lr = 76 * fl;
        gr = 24 * fl;
        ga = 0.52;
        lint = 2.3;
        if (!reducedMotion) {
          for (let s = 0; s < 3; s++) {
            const cyc = (RT * 0.9 + s * 0.33 + q.x * 0.05) % 1;
            EMBER_OPT.z = 10 + cyc * 24;
            EMBER_OPT.a = (1 - cyc) * 0.85;
            EMBER_OPT.s = 0.35 + (1 - cyc) * 0.2;
            drawSprite('px', q.x + Math.sin(RT * 5 + s * 2.2) * 4, q.y, EMBER_OPT);
          }
        }
      } else if (q.l === 2) {
        // Tinh thạch băng lam trong Băng Phách Động
        gh = 20;
        lcol = 0x6ce0ff;
        lr = 106 * fl;
        gr = 28 * fl;
        ga = 0.54;
        lint = 2.5;
      }

      gfx.glow(lx, q.y, gr, lcol, ga, gh);
      // Ban ngày sáng chỉ bật đèn động WebGL cho nguồn sáng chính; trong hang tối gom cặp tinh thạch sát nhau (<70 đv) dùng chung 1 đèn động
      let needDynLight = darkZone || q.f !== 'p/vlantern';
      if (needDynLight && q.l === 2) {
        lr = 118 * fl;
        for (let k = 0; k < candCount; k++) {
          const prev = lightCands[k];
          if (prev.color === lcol) {
            const dx = prev.x - lx;
            const dy = prev.y - ly;
            if (dx * dx + dy * dy < 70 * 70) {
              needDynLight = false;
              break;
            }
          }
        }
      }
      if (needDynLight && candCount < MAX_LIGHT_CANDS) {
        const slot = lightCands[candCount++];
        slot.x = lx;
        slot.y = ly;
        slot.r = lr;
        slot.color = lcol;
        slot.intensity = lint;
        const ddx = lx - camMidX;
        const ddy = ly - camMidY;
        slot.dist2 = ddx * ddx + ddy * ddy;
      }
    }
  }

  // Phát tối đa 22 đèn động, luôn lấy các đèn gần khung nhìn nhất
  if (candCount > 0) {
    const budget = Math.max(0, lightPool.length - lightCount);
    if (candCount <= budget) {
      for (let i = 0; i < candCount; i++) {
        const c = lightCands[i];
        gfx.light(c.x, c.y, c.r, c.color, c.intensity);
      }
    } else {
      // Chọn top `budget` ứng viên có dist2 nhỏ nhất bằng selection cục bộ không cấp phát mảng mới
      for (let i = 0; i < budget; i++) {
        let best = i;
        for (let j = i + 1; j < candCount; j++) {
          if (lightCands[j].dist2 < lightCands[best].dist2) {
            best = j;
          }
        }
        if (best !== i) {
          const tmp = lightCands[i];
          lightCands[i] = lightCands[best];
          lightCands[best] = tmp;
        }
        const c = lightCands[i];
        gfx.light(c.x, c.y, c.r, c.color, c.intensity);
      }
    }
  }

  // Dân làng, trẻ con, thú và nhân vật có tên (xếp lớp theo y chân chung với nhà & nhân vật)
  updateAndDrawZonePeople(dtFrame, X, Y, RT, running && !game.over);

  for (let i = 0; i < game.fx.length; i++) {
    const o = game.fx[i];
    if (!o.lay && o.draw) {
      o.draw();
    }
  }
  drawSeals();
  for (let i = 0; i < game.foes.length; i++) {
    drawFoe(game.foes[i]);
  }
  if (!game.hideP) {
    drawAura(p);
    drawHero(p);
  }
  for (let i = 0; i < game.shots.length; i++) {
    drawShot(game.shots[i]);
  }
  for (let i = 0; i < game.fx.length; i++) {
    const o = game.fx[i];
    if (o.lay && o.draw) {
      o.draw();
    }
  }
  for (let i = 0; i < game.particles.length; i++) {
    const q = game.particles[i];
    drawSprite('px', q.x, q.y, {
      s: q.s / 4,
      a: 1 - (q.t / q.l) ** 2,
      t: q.c,
      d: DEPTH_TOP + 100,
      add: q.b ? 0 : 1,
    });
  }
  // không khí của vùng (tắt tuyết rơi khi máy bật "giảm chuyển động" theo docs/30)
  const n = reducedMotion ? 0 : darkZone ? 18 : r.pk == 'snow' ? 70 : 40;
  for (let i = 0; i < n; i++) {
    const z = 1 + (i % 3);
    const kk = i * 97.3;
    let x;
    let y;
    if (r.pk == 'ember') {
      x = kk * 3 + Math.sin(RT + i) * 14;
      y = -kk * 5 - RT * 17 * z;
    } else {
      x = kk * 3 + RT * (r.pk == 'snow' ? 11 : 15) * z + Math.sin(RT * 1.4 + i) * 9;
      y = kk * 5 + RT * (r.pk == 'snow' ? 24 : 16) * z;
    }
    x = ((((x - X * (0.6 + z * 0.2)) % (viewW + 20)) + viewW + 20) % (viewW + 20)) - 10;
    y = ((((y - Y * (0.6 + z * 0.2)) % (viewH + 20)) + viewH + 20) % (viewH + 20)) - 10;
    const f = r.pk;
    SNOW_OPT.sx = f == 'snow' ? (z > 2 ? 0.5 : 0.25) : Math.sin(RT * 3 + i) > 0 ? 0.75 : 0.5;
    SNOW_OPT.sy = f == 'snow' ? (z > 2 ? 0.5 : 0.25) : Math.sin(RT * 3 + i) > 0 ? 0.25 : 0.5;
    SNOW_OPT.t = r.p;
    SNOW_OPT.a = f == 'ember' ? 0.5 + 0.5 * Math.sin(RT * 5 + i) : 0.8;
    SNOW_OPT.add = f == 'ember';
    drawSprite('px', (x + X - PAD_X) / UNIT, (y + Y - PAD_Y) / UNIT, SNOW_OPT);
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
