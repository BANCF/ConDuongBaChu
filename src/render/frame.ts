// Vẽ một khung: camera, cảnh, nhân vật, dân làng, thú, hiệu ứng và không khí của vùng.
import { isNarrow, reducedMotion } from '../core/env';
import { isNguyenAnh } from '../core/hoi-sinh';
import { drawThien } from '../core/thien';
import { clamp, mixRgb, rand } from '../core/math';
import { GATE_R, gateDeny, gateStandT } from '../core/packs';
import { prog } from '../core/progress';
import { build, game, running } from '../core/state';
import { currentRegion, world } from '../core/world';
import { REGIONS } from '../data/regions';
import type { SpriteOptions } from '../types';
import { moBong } from './bong-do';
import { drawAura } from './aura';
import { drawSpirit } from './ban-menh';
import { drawSecret } from './bi-canh';
import { drawDi } from './di-vat';
import { drawKyNgo } from './ky-ngo';
import { drawSteps } from './ngoai-trang';
import { updateAndDrawZonePeople } from './dan-lang';
import { drawFoe } from './foes';
import { coAnhNhe } from './hu-anh-nhe';
import { buocVaVeXacQuai, ghiQuaiCpuMs } from './quai-dong';
import { drawDongDao } from './dong-dao';
import { drawVongCuu } from './dong-doi';
import { drawHero } from './hero';
import { buocVaVeBuiNguyenAnh } from './nguyen-anh';
import { drawSeals } from './seals';
import { drawShot } from './shots';
import { drawTerrain } from './dia-hinh';
import { drawQuestGround } from './nhiem-vu';
import { drawFog } from './suong';
import { drawThap } from './thap';
import { drawKiep } from './thien-kiep';
import { drawText } from './text';
import { drawSky, houseLight, stepSky } from './troi';
import { veNuoc } from './nuoc';
import { gocLacCay, gocRungCo, net } from './net';
import { CO_HOA_SPRITES, capNhatKhongKhiCanh, tinhGioCanh, veDenVatNet, veKhoiBepNet } from './net/canh-khong-khi';
import { buocNhipTheGioi, veCongKhuNet } from './net/nhip';
import { veDaiTran } from './tran-dich';
import {
  DEPTH_TOP,
  PAD_X,
  PAD_Y,
  UNIT,
  beginFrame,
  cam,
  doNet,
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
const DECO_OPT: SpriteOptions = { lit: 1, fx: false, r: 0 };
const WATER_OPT: SpriteOptions = { d: 12, z: 0, lit: 1 };
const SMOKE_OPT: SpriteOptions = { s: 1.1, t: 0xe6eff6, a: 0.24, d: DEPTH_TOP + 120, z: 0 };
const EMBER_OPT: SpriteOptions = { s: 0.45, t: 0xffb357, a: 0.85, add: 1, d: DEPTH_TOP + 140, z: 0 };
const SNOW_OPT: SpriteOptions = { sx: 0.5, sy: 0.5, t: '#ffffff', a: 0.8, add: 0, d: DEPTH_TOP + 300 };

let lastFrameRt = 0;
let prevHeroX = 0;
let prevHeroY = 0;
let heroSpeed = 0;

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

/** Khu tối nhẹ (trại đêm có đèn) thì hạ đèn động, kẻo nền đá sáng cháy trắng; hang tối giữ nguyên đủ sáng */
function nightLight(amb: number) {
  const lum = (((amb >> 16) & 255) * 0.3 + ((amb >> 8) & 255) * 0.59 + (amb & 255) * 0.11) / 255;
  return clamp((1 - lum) / 0.43, 0.4, 1) ** 2;
}

export function drawFrame() {
  const p = game.p;
  const r = REGIONS[currentRegion()];
  const darkZone = game.mode === 'world' && world.zone?.amb !== undefined;
  const RT = performance.now() / 1000;
  const dtFrame = lastFrameRt > 0 ? clamp(RT - lastFrameRt, 0, 0.05) : 1 / 60;
  lastFrameRt = RT;
  const sky = stepSky(dtFrame);
  // độ tối: khu tối sẵn là 1, ngoài trời thì theo giờ (T26); đèn, lửa sáng dần theo số này
  const nd = sky.toi;
  const darkK = nd > 0 ? nightLight(sky.amb) : 1;
  const toi = (day: number, dark: number) => day + (dark - day) * nd;
  // nền tuyết, cát sáng sẵn: đèn đêm chỉ cần chừng này, mạnh hơn là cháy trắng
  const nen = !darkZone && r.pk !== 'leaf' ? 0.55 : 1;
  const menu = game.mode == 'menu';
  beginFrame();
  moBong(scene, sky.sky?.h ?? 9.5, nd, sky.sky?.k ?? 0, darkZone);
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
  X = Math.round((X + rand(-1, 1) * game.shake) * doNet) / doNet;
  Y = Math.round((Y + rand(-1, 1) * game.shake) * doNet) / doNet;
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

  // Tốc độ chạy của nhân vật và cơn gió tức thời (dùng cho hạt trời và cây cỏ)
  const dp = Math.hypot(p.x - prevHeroX, p.y - prevHeroY);
  heroSpeed = dp > 80 || dtFrame <= 0 ? 0 : heroSpeed * 0.7 + (dp / dtFrame) * 0.3;
  prevHeroX = p.x;
  prevHeroY = p.y;
  const onCloud = game.mode === 'world' && (!!world.zone?.kiep || !!world.zone?.lang);
  const wind = tinhGioCanh(sky, darkZone, onCloud, RT);
  const netOn = net.bat();
  if (!netOn) {
    coAnhNhe(); // tải sẵn tranh hư ảnh cho mức Gọn, để chiêu đầu tiên đã có hình
  }
  // mặt nước, dung nham, biển mây sống ngay trên nền (T73)
  const nuocMoi = veNuoc(
    game.mode === 'world' && world.zone?.kiep ? '' : (world.bg ?? currentRegion()),
    worldPxW(world.w),
    worldPxH(world.h),
    reducedMotion ? 40 : RT,
    sky.sky?.tiet.k === 'mua' ? sky.sky.k : 0,
    darkZone ? 0.5 : nd,
  );
  if (netOn) {
    capNhatKhongKhiCanh(sky, nd, darkZone, onCloud, RT, reducedMotion, wind, nuocMoi);
  }

  // nước lấp lánh, dung nham sáng (chế độ cũ khi tắt lớp nét cao)
  if (!netOn && !nuocMoi) {
    for (let i = onCloud ? world.sp.length : 0; i < world.sp.length; i++) {
      const [a, b, ph, w] = world.sp[i];
      const q = Math.sin(RT * 1.6 + ph * 7);
      if (q > 0.2 && a > X - 9 && a < X + viewW && b > Y && b < Y + viewH) {
        gLow.fillStyle(r.pk == 'ember' ? 0xffe08a : 0xe8fbff, (q - 0.2) * 0.8);
        gLow.fillRect(Math.round(a + Math.sin(RT + ph) * 2), Math.round(b), w, 1);
      }
    }
  }

  // dấu chân trên tuyết 4 giây (nằm dưới chân, không tính vào 22 đèn động)
  updateAndDrawFootprints(dtFrame, r.pk === 'snow' && !darkZone, X, Y);

  // Tận dụng lưới ô không gian world.grid để bỏ qua vật ngoài khung nhìn rất rẻ (O(ô trong khung))
  const grid = world.grid;
  let gc0 = 0;
  let gc1 = -1;
  let gr0 = 0;
  let gr1 = -1;
  if (grid) {
    const lx0 = (X - 96 - PAD_X) / UNIT;
    const lx1 = (X + viewW + 96 - PAD_X) / UNIT;
    const ly0 = (Y - 36 - PAD_Y) / UNIT;
    const ly1 = (Y + viewH + 145 - PAD_Y) / UNIT;
    gc0 = clamp(Math.floor(lx0 / grid.cell), 0, grid.cols - 1);
    gc1 = clamp(Math.floor(lx1 / grid.cell), 0, grid.cols - 1);
    gr0 = clamp(Math.floor(ly0 / grid.cell), 0, grid.rows - 1);
    gr1 = clamp(Math.floor(ly1 / grid.cell), 0, grid.rows - 1);
  }

  if (grid) {
    for (let gy = gr0; gy <= gr1; gy++) {
      const rowOff = gy * grid.cols;
      for (let gx = gc0; gx <= gc1; gx++) {
        const wCell = grid.water[rowOff + gx];
        for (let i = 0; i < wCell.length; i++) {
          const q = wCell[i];
          if (see(q)) {
            WATER_OPT.z = Math.sin(RT * 1.3 + q.x) * 1;
            WATER_OPT.fx = q.fx;
            drawSprite(q.f, q.x, q.y, WATER_OPT);
          }
        }
        const dCell = grid.deco[rowOff + gx];
        for (let i = 0; i < dCell.length; i++) {
          const q = dCell[i];
          if (see(q)) {
            DECO_OPT.fx = q.fx;
            DECO_OPT.r = !reducedMotion && CO_HOA_SPRITES.has(q.f) ? gocRungCo(RT, q.x, q.y, p.x, p.y, heroSpeed, wind) : 0;
            drawSprite(q.f, q.x, q.y, DECO_OPT);
          }
        }
      }
    }
  } else {
    for (let i = 0; i < world.water.length; i++) {
      const q = world.water[i];
      if (see(q)) {
        WATER_OPT.z = Math.sin(RT * 1.3 + q.x) * 1;
        WATER_OPT.fx = q.fx;
        drawSprite(q.f, q.x, q.y, WATER_OPT);
      }
    }
    for (let i = 0; i < world.deco.length; i++) {
      const q = world.deco[i];
      if (see(q)) {
        DECO_OPT.fx = q.fx;
        DECO_OPT.r = !reducedMotion && CO_HOA_SPRITES.has(q.f) ? gocRungCo(RT, q.x, q.y, p.x, p.y, heroSpeed, wind) : 0;
        drawSprite(q.f, q.x, q.y, DECO_OPT);
      }
    }
  }

  // nền sáng (tuyết, cát, bãi biển): hạ đèn kẻo cháy trắng
  const snowWorld = game.mode === 'world' && r.pk !== 'leaf' && !darkZone;
  if (darkZone) {
    gfx.light(p.x, p.y - 8, 120, 0xfff0d8, 0.75 * darkK);
    gfx.glow(p.x, p.y - 10, 24, 0xffe4b8, 0.2);
  } else if (snowWorld) {
    // Trên nền tuyết sáng của thế giới mở, hạ nhẹ đèn quanh nhân vật để giữ vân tuyết không cháy trắng
    gfx.light(p.x, p.y - 8, toi(66, 110), 0xffe8c6, toi(0.05, 1.1 * darkK));
  } else {
    gfx.light(p.x, p.y - 8, toi(menu ? 95 : 78, 116), 0xfff0d8, toi(r.pk == 'snow' ? 0.12 : 0.34, 1.9 * darkK));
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
      const locked = !!gateDeny(g);
      const standFrac = tr && tr.gateId === g.id && tr.standT > 0 ? clamp(tr.standT / gateStandT(), 0, 1) : 0;
      if (veDaiTran('dai/cong_khu', g.x, g.y, GATE_R, locked, standFrac, RT)) {
        // bệ đá đã vẽ cả xoáy và màn sáng
      } else if (netOn) {
        veCongKhuNet(g.x, g.y, GATE_R, locked, standFrac, RT, reducedMotion);
      } else {
        const col = locked ? '#d98a4e' : '#7ae3ff';
        const pulse = 0.85 + 0.15 * Math.sin(RT * 3.4 + g.x);
        gfx.ell(0, col, g.x, g.y, GATE_R * 0.92, GATE_R * 0.62, locked ? 0.12 : 0.16 * pulse);
        gfx.ring(0, col, g.x, g.y, GATE_R, GATE_R * 0.68, 2, locked ? 0.55 : 0.85 * pulse);
        if (standFrac > 0) {
          gfx.ell(0, '#c8f8ff', g.x, g.y, GATE_R * standFrac, GATE_R * 0.68 * standFrac, 0.38);
        }
      }
      gfx.light(g.x, g.y - 6, 50, locked ? 0xd98a4e : 0x7ae3ff, toi(snowWorld ? 0.22 : 0.7, 0.55));
    }
  }

  drawTerrain(see, RT, reducedMotion);
  drawQuestGround(see, RT);
  drawKiep(see, RT, dtFrame);
  if (game.mode === 'world') {
    drawSecret(see, RT, dtFrame);
    drawThap(see, RT);
    drawKyNgo(see);
    drawDi(see);
    drawSteps(game.p, dtFrame);
  }

  // Vẽ cảnh vật trong khung và gom ứng viên đèn động để lấy tối đa 22 cái gần khung nhất
  let candCount = 0;
  const drawOneProp = (q: any) => {
    if (q.broken || !see(q)) {
      return;
    }
    if (q.r || q.t) {
      PROP_SH_OPT.sx = q.big ? 2.3 : q.stall ? 1.55 : q.t ? 1.25 : 0.8;
      PROP_SH_OPT.sy = q.big ? 1.6 : q.stall ? 1.15 : 1;
      drawSprite('sh', q.x, q.y, PROP_SH_OPT);
    }
    const thap = q.f === 'p/van_tam_thap';
    const hid =
      (thap || q.t || q.big || q.gate || q.stall) &&
      !menu &&
      Math.abs(p.x - q.x) < (thap ? 48 : q.big || q.gate ? 40 : q.stall ? 28 : 22) &&
      p.y < q.y &&
      p.y > q.y - (thap ? 168 : q.big || q.gate ? 72 : 52);
    q.a = (q.a ?? 1) + ((hid ? 0.38 : 1) - (q.a ?? 1)) * 0.15;
    PROP_OPT.fx = q.fx;
    PROP_OPT.a = q.a;
    PROP_OPT.r = q.sway && !reducedMotion ? gocLacCay(RT, q.x, q.y, wind, q.t ? 0.045 : 0.068) : 0;
    drawSprite(q.f, q.x, q.y, PROP_OPT);

    if (nd > 0 && (q.big || q.stall)) {
      houseLight(q, q.big ? 34 : 20);
    }

    // Khói bếp từ nóc nhà (không tính vào 22 đèn động, tắt khi máy bật giảm chuyển động)
    if (q.chimney && !reducedMotion) {
      if (netOn) {
        veKhoiBepNet(q, RT, wind);
      } else {
        for (let s = 0; s < 3; s++) {
          const cyc = (RT * 0.28 + s * 0.333 + ((q.x * 0.017) % 1)) % 1;
          const rise = 66 + cyc * 32;
          const drift = Math.sin(RT * 1.4 + s * 2.1 + q.x) * 3.5 + cyc * 8;
          SMOKE_OPT.s = 0.85 + cyc * 0.75;
          SMOKE_OPT.a = Math.sin(cyc * Math.PI) * 0.28;
          SMOKE_OPT.z = rise;
          drawSprite('cham', q.x + 12 + drift * 0.6, q.y, SMOKE_OPT);
        }
      }
    }

    // Nguồn sáng (đèn đá, đèn lồng, lửa trại, tinh thạch và nấm/rêu phát sáng)
    if (q.l) {
      const fl = reducedMotion ? 1 : 1 + Math.sin(RT * 7 + q.x) * 0.05 + Math.sin(RT * 17 + q.y) * 0.03;
      let lx = q.x;
      let ly = q.y - 6;
      let lr = toi(snowWorld ? 48 : 66, 96) * fl;
      let lcol = snowWorld ? mixRgb(0xe09438, r.lamp, nd) : r.lamp;
      let lint = toi(snowWorld ? 0.38 : 2, 2.4 * darkK * nen);
      let gh = 25;
      let gr = toi(snowWorld ? 13 : 17, 22) * fl;
      let ga = toi(snowWorld ? 0.18 : 0.42, 0.52);

      if (q.f === 'p/vlantern') {
        gh = 38;
        lx = q.x + (q.fx ? -5 : 5);
        if (snowWorld) {
          gr = toi(11, 20) * fl;
          ga = toi(0.16, 0.5);
        }
        if (!darkZone) {
          lint *= clamp((nd - 0.2) * 1.6, 0, 1);
        }
      } else if (q.f === 'p/vcamp') {
        gh = 14;
        lcol = snowWorld ? mixRgb(0xe07824, 0xff9a44, nd) : 0xff9a44;
        lr = (darkZone ? 76 : toi(snowWorld ? 56 : 76, 104)) * fl;
        gr = toi(snowWorld ? 16 : 24, 24) * fl;
        ga = toi(snowWorld ? 0.22 : 0.52, 0.52);
        lint = toi(snowWorld ? 0.46 : 2.3, 2.3 * darkK * nen);
        if (!netOn && !reducedMotion) {
          for (let s = 0; s < 3; s++) {
            const cyc = (RT * 0.9 + s * 0.33 + q.x * 0.05) % 1;
            EMBER_OPT.z = 10 + cyc * 24;
            EMBER_OPT.a = (1 - cyc) * 0.82;
            EMBER_OPT.s = 0.35 + (1 - cyc) * 0.2;
            drawSprite('cham', q.x + Math.sin(RT * 5 + s * 2.2) * 4, q.y, EMBER_OPT);
          }
        }
      } else if (q.l === 2) {
        // Mọi cụm tinh thạch và cột băng trong Băng Phách Động đều có quầng cộng sáng tím/lam (chỉ cụm q.dyn mới thêm đèn động)
        const isCyan = q.f === 'p/cot_bang' || !!q.dyn || (((Math.round(q.x) * 3 + Math.round(q.y)) % 5) + 5) % 5 < 2;
        gh = q.f === 'p/cot_bang' ? 24 : 16;
        lcol = isCyan ? 0x5cd8ff : 0xb474ff;
        lr = 124 * fl;
        gr = (q.f === 'p/cot_bang' ? 30 : q.dyn ? 26 : 21) * fl;
        ga = q.dyn ? 0.5 : isCyan ? 0.38 : 0.42;
        lint = 2.1;
      } else if (q.l === 3) {
        // Mọi nấm sáng, linh chi, rêu sáng đều có quầng cộng sáng lam/tím/lục (không thêm đèn động)
        if (q.f === 'p/mushroom') {
          gh = 8;
          lcol = 0x4ae6d4;
          gr = 15 * fl;
          ga = 0.38;
        } else if (q.f === 'p/lingzhi') {
          gh = 8;
          lcol = 0xd27cff;
          gr = 15 * fl;
          ga = 0.38;
        } else {
          gh = 4;
          lcol = 0x54e686;
          gr = 14 * fl;
          ga = 0.32;
        }
      }

      if (netOn) {
        veDenVatNet(q, lx, gh, gr, ga, lcol, nd, snowWorld, RT, wind, reducedMotion);
      } else {
        gfx.glow(lx, q.y, gr, lcol, ga, gh);
      }
      const needDynLight = darkZone ? !!q.dyn : q.l === 1 && (q.f !== 'p/vlantern' || nd > 0.2);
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
  };

  if (grid) {
    for (let gy = gr0; gy <= gr1; gy++) {
      const rowOff = gy * grid.cols;
      for (let gx = gc0; gx <= gc1; gx++) {
        const pCell = grid.props[rowOff + gx];
        for (let i = 0; i < pCell.length; i++) {
          drawOneProp(pCell[i]);
        }
      }
    }
  } else {
    for (let i = 0; i < world.props.length; i++) {
      drawOneProp(world.props[i]);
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
  const tQuai0 = performance.now();
  buocVaVeXacQuai(dtFrame, see, p.x, p.y, r.el, reducedMotion);
  for (let i = 0; i < game.foes.length; i++) {
    const e = game.foes[i];
    if (see(e, 120)) {
      drawFoe(e, dtFrame, RT);
    }
  }
  ghiQuaiCpuMs(performance.now() - tQuai0);
  if (game.mode === 'world') {
    drawVongCuu();
    drawDongDao(see);
  }
  if (!game.hideP) {
    drawThien();
    drawSpirit();
    if (!isNguyenAnh()) {
      drawAura(p);
    }
    buocVaVeBuiNguyenAnh(dtFrame);
    drawHero(p, undefined, dtFrame);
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
    drawSprite('cham', q.x, q.y, {
      s: q.s / 4,
      a: 1 - (q.t / q.l) ** 2,
      t: q.c,
      d: DEPTH_TOP + 100,
      add: q.b ? 0 : 1,
    });
  }
  // không khí của vùng và tia nắng chế độ cũ (khi lớp nét cao tắt)
  if (!netOn) {
    const nhaiStorm = game.mode === 'world' && world.zone?.id === 'bt_nhai';
    const n =
      reducedMotion || onCloud
        ? 0
        : darkZone
          ? world.zone?.vien
            ? 34
            : 18
          : nhaiStorm
            ? 128
            : r.pk == 'snow'
              ? sky.sky && sky.sky.k < 0.1
                ? 26
                : 70
              : 40;
    for (let i = 0; i < n; i++) {
      const z = 1 + (i % 3);
      const kk = i * 97.3;
      let x;
      let y;
      if (r.pk == 'ember') {
        x = kk * 3 + Math.sin(RT + i) * 14;
        y = -kk * 5 - RT * 17 * z;
      } else if (nhaiStorm) {
        // Gió núi thổi tuyết quét xiên mạnh qua Bạch Hổ Nhai
        x = kk * 3 + RT * 54 * z + Math.sin(RT * 3.2 + i) * 12;
        y = kk * 5 + RT * 36 * z;
      } else {
        x = kk * 3 + RT * (r.pk == 'snow' ? 11 : 15) * z + Math.sin(RT * 1.4 + i) * 9;
        y = kk * 5 + RT * (r.pk == 'snow' ? 24 : 16) * z;
      }
      x = ((((x - X * (0.6 + z * 0.2)) % (viewW + 20)) + viewW + 20) % (viewW + 20)) - 10;
      y = ((((y - Y * (0.6 + z * 0.2)) % (viewH + 20)) + viewH + 20) % (viewH + 20)) - 10;
      const f = r.pk;
      if (nhaiStorm) {
        SNOW_OPT.sx = z > 1 ? 1.15 : 0.7;
        SNOW_OPT.sy = 0.28;
        SNOW_OPT.t = '#d8ebf5';
        SNOW_OPT.a = z > 2 ? 0.76 : 0.56;
        SNOW_OPT.add = 0;
      } else {
        SNOW_OPT.sx = f == 'snow' ? (z > 2 ? 0.5 : 0.25) : Math.sin(RT * 3 + i) > 0 ? 0.75 : 0.5;
        SNOW_OPT.sy = f == 'snow' ? (z > 2 ? 0.5 : 0.25) : Math.sin(RT * 3 + i) > 0 ? 0.25 : 0.5;
        SNOW_OPT.t = r.p;
        SNOW_OPT.a = f == 'ember' ? 0.5 + 0.5 * Math.sin(RT * 5 + i) : 0.8;
        SNOW_OPT.add = f == 'ember';
      }
      drawSprite('cham', (x + X - PAD_X) / UNIT, (y + Y - PAD_Y) / UNIT, SNOW_OPT);
    }
    const sun = (1 - nd) * (1 - (sky.sky?.k ?? 0));
    if (!reducedMotion && !onCloud && sun > 0.05 && r.pk != 'ember' && r.pk != 'snow') {
      const c = r.pk == 'leaf' ? 0xf4ffc0 : 0xffd9b8;
      for (let i = 0; i < 5; i++) {
        const b = ((((i * 150 + RT * 5 - X * 0.35) % (viewW + 260)) + viewW + 260) % (viewW + 260)) - 130;
        const w = 26 + (i % 3) * 16;
        const a = (0.03 + 0.016 * Math.sin(RT * 0.7 + i * 2)) * sun;
        gRays.fillStyle(c, a);
        gRays.fillPoints(
          [
            { x: X + b + 70, y: Y - 5 },
            { x: X + b + 70 + w, y: Y - 5 },
            { x: X + b - 90 + w * 1.5, y: Y + viewH + 5 },
            { x: X + b - 90, y: Y + viewH + 5 },
          ],
          true,
        );
      }
    }
  }
  drawSky(X, Y, RT);
  drawFog(RT);
  if (r.pk == 'ember' && !onCloud) {
    drawSprite('glow', (X + viewW / 2 - PAD_X) / UNIT, (Y + viewH - PAD_Y) / UNIT, {
      sx: viewW / 90,
      sy: 1.3,
      t: '#ff5a1c',
      a: 0.16 + 0.03 * Math.sin(RT * 2),
      add: 1,
      d: DEPTH_TOP + 290,
    });
  }
  buocNhipTheGioi(game, prog, r.el, build.root[0], RT, reducedMotion);
  endFrame();
  drawText(dtFrame, RT);
}
