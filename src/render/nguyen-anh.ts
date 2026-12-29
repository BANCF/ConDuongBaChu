// Vẽ Tiểu Nguyên Anh (T124, docs/120): đúng dáng, tóc, màu áo người chơi thu nhỏ, trong và sáng, vệt sáng kéo sau,
// thân xác tan thành bụi sáng, ngưng tụ lại từ chân lên, và ngồi xếp bằng trong đan điền lúc ngồi thiền hay ở trang Nhân vật.
import { reducedMotion } from '../core/env';
import { on } from '../core/events';
import { coNguyenAnh, isNguyenAnh, nguyenAnhState } from '../core/hoi-sinh';
import { TAU, clamp } from '../core/math';
import { rootAt } from '../core/rules';
import { game, running } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DANG, NGUOI, NGUOI_CAO, NGOI_THAP } from '../data/nguoi-net';
import type { Hero, SpriteOptions } from '../types';
import { heroPose } from './hero-pose';
import { FOOT_Y, outfitKey, type Outfit } from './ngoai-hinh';
import { nguoiNet, thanNet } from './nguoi-net';
import { heroFrameCanvas } from './than-nhan-vat';
import { DEPTH_TOP, UNIT, drawSprite, gfx, net as netVfx, toPxY } from './view';

/** Tỉ lệ thu nhỏ của Tiểu Nguyên Anh khi thoát thể và khi ngồi trong đan điền */
const SCALE_THOAT = 0.56;
const SCALE_DAN_DIEN = 0.42;

/** Bộ đệm tĩnh cho vệt sáng kéo sau Tiểu Nguyên Anh (không tạo rác mỗi khung) */
const TRAIL_MAX = 20;
const TRAIL_STEP_T = 0.025;
const TRAIL_TTL = 0.58;
interface TrailSlot {
  x: number;
  y: number;
  z: number;
  r: number;
  fx: boolean;
  i: number;
  age: number;
  active: boolean;
}
const trail: TrailSlot[] = Array.from({ length: TRAIL_MAX }, () => ({
  x: 0,
  y: 0,
  z: 12,
  r: 0,
  fx: false,
  i: 0,
  age: 0,
  active: false,
}));
let trailWrite = 0;
let trailWait = 0;

/** Bộ đệm tĩnh cho hạt bụi sáng khi thân xác tan hoặc ngưng tụ */
const DUST_MAX = 48;
interface DustSlot {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  s: number;
  age: number;
  life: number;
  c: string;
  active: boolean;
}
const dust: DustSlot[] = Array.from({ length: DUST_MAX }, () => ({
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  s: 0.4,
  age: 0,
  life: 1,
  c: '#fff4cc',
  active: false,
}));

/** Bóng thân xác đang tan thành bụi trong 0,65 giây đầu */
interface XacTan {
  x: number;
  y: number;
  fx: boolean;
  age: number;
  life: number;
  active: boolean;
}
const xacTan: XacTan = { x: 0, y: 0, fx: false, age: 0, life: 0.65, active: false };

// Tùy chọn tĩnh tái sử dụng mọi khung hình để không cấp phát rác
const OPT_VIEN_TOI: SpriteOptions = { lit: 0, bong: 0, fill: '#140f1e' };
const OPT_VIEN_SANG: SpriteOptions = { lit: 0, bong: 0, fill: '#fff4cc', add: 1 };
const OPT_THAN: SpriteOptions = { lit: 0, bong: 0, t: '#fff7e8' };
const OPT_HAO: SpriteOptions = { lit: 0, bong: 0, add: 1 };
const OPT_TRAIL: SpriteOptions = { lit: 0, bong: 0, add: 1 };
const OPT_DUST: SpriteOptions = { add: 1, d: DEPTH_TOP + 115 };
const OPT_GLOW: SpriteOptions = { add: 1, d: DEPTH_TOP + 112 };
const OPT_CROP_MAIN: SpriteOptions = { lit: 1, bong: 0, t: '#f6ead8' };
const OPT_CROP_GLOW: SpriteOptions = { lit: 0, bong: 0, add: 1, t: '#ffeeb8' };
const OPT_TU_BONG: SpriteOptions = { lit: 0, bong: 0, add: 1, t: '#ffe8a8' };

let seed = 1;
const pseudo = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

function clearAllFx(): void {
  for (let i = 0; i < TRAIL_MAX; i++) {
    trail[i].active = false;
  }
  for (let i = 0; i < DUST_MAX; i++) {
    dust[i].active = false;
  }
  xacTan.active = false;
  trailWrite = 0;
  trailWait = 0;
}

/** Rải bụi sáng dọc theo dáng thân xác tại (x, y) khi Tiểu Nguyên Anh thoát thể */
function spawnBodyDissolve(x: number, y: number, fx: boolean): void {
  xacTan.x = x;
  xacTan.y = y;
  xacTan.fx = fx;
  xacTan.age = 0;
  xacTan.life = 0.65;
  xacTan.active = true;
  const elCol = ELEMENTS[rootAt(0)].c;
  for (let i = 0; i < DUST_MAX; i++) {
    const slot = dust[i];
    const hFrac = i / DUST_MAX;
    const ang = pseudo() * TAU;
    const spread = 6 + pseudo() * 14;
    slot.x = x + (pseudo() - 0.5) * 18;
    slot.y = y + (pseudo() - 0.5) * 8;
    slot.z = 2 + hFrac * (NGUOI_CAO - 2);
    slot.vx = Math.cos(ang) * spread;
    slot.vy = Math.sin(ang) * spread * 0.55;
    slot.vz = 16 + pseudo() * 34 + hFrac * 14;
    slot.s = 0.28 + pseudo() * 0.44;
    slot.age = 0;
    slot.life = 0.65 + pseudo() * 0.75;
    slot.c = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffe8a8' : elCol;
    slot.active = true;
  }
}

on('nguyenAnhThoat', () => {
  const na = nguyenAnhState();
  if (na) {
    for (let i = 0; i < TRAIL_MAX; i++) {
      trail[i].active = false;
    }
    trailWrite = 0;
    trailWait = 0;
    spawnBodyDissolve(na.xacX, na.xacY, na.xacFx);
  }
});
on('zone', clearAllFx);
on('mode', clearAllFx);

/** Khung hình tay không ứng với dáng hiện tại của người chơi */
function frameCuaNguoi(p: Hero, r: number, iNet: number, iCu: number): string {
  const net = nguoiNet();
  return net ? `${net}/${r}/${iNet}` : `h/0/${r}/${iCu}`;
}

/** Cập nhật và vẽ bụi sáng thân xác tan (gọi trong drawFrame mỗi khung) */
export function buocVaVeBuiNguyenAnh(dt: number): void {
  const step = running && !game.over ? dt : 0;
  if (xacTan.active) {
    xacTan.age += step;
    if (xacTan.age >= xacTan.life) {
      xacTan.active = false;
    } else {
      const k = xacTan.age / xacTan.life;
      const alpha = (1 - k) * (1 - k);
      const net = nguoiNet();
      const f = net ? `${net}/0/${DANG.dung}` : 'h/0/0/0';
      OPT_CROP_GLOW.fx = xacTan.fx;
      OPT_CROP_GLOW.a = alpha * 0.85;
      OPT_CROP_GLOW.z = k * 8;
      OPT_CROP_GLOW.sx = 1 + k * 0.08;
      OPT_CROP_GLOW.sy = 1 + k * 0.05;
      OPT_CROP_GLOW.d = 100 + toPxY(xacTan.y) - 0.5;
      const sp = drawSprite(f, xacTan.x, xacTan.y, OPT_CROP_GLOW);
      // thân xác tan từ trên xuống thành bụi sáng
      const fw = sp.frame.width;
      const fh = sp.frame.height;
      const topY = Math.round(fh * clamp(k * 0.85, 0, 0.92));
      if (topY > 0 && topY < fh) {
        sp.setCrop(0, topY, fw, fh - topY);
      }
      gfx.glow(xacTan.x, xacTan.y - 16, 30 * (1 - k * 0.35), '#ffe8a8', alpha * 0.45);
    }
  }
  for (let i = 0; i < DUST_MAX; i++) {
    const d = dust[i];
    if (!d.active) {
      continue;
    }
    d.age += step;
    if (d.age >= d.life) {
      d.active = false;
      continue;
    }
    d.x += d.vx * step;
    d.y += d.vy * step;
    d.z += d.vz * step;
    d.vx *= 0.96;
    d.vy *= 0.96;
    const u = d.age / d.life;
    const a = Math.sin(u * Math.PI) * 0.92;
    OPT_DUST.s = d.s * (1 - u * 0.45);
    OPT_DUST.t = d.c;
    OPT_DUST.a = a;
    OPT_DUST.z = d.z;
    drawSprite('cham', d.x, d.y, OPT_DUST);
  }
}

/** Vẽ một thân Tiểu Nguyên Anh thu nhỏ tại (x, y, z): trong, sáng, giữ đúng tóc/áo/dáng người chơi */
function veThanTieuNa(
  f: string,
  x: number,
  y: number,
  z: number,
  fx: boolean,
  rot: number,
  sc: number,
  alpha: number,
  depth: number,
  spiritCol: string,
): void {
  const pulse = reducedMotion ? 0.2 : 0.2 + 0.08 * Math.sin(game.t * 7);
  // Viền tối rất mỏng để tách rõ cả trên tuyết trắng và trước chiêu nổ sáng
  OPT_VIEN_TOI.fx = fx;
  OPT_VIEN_TOI.r = rot;
  OPT_VIEN_TOI.sx = sc * 1.1;
  OPT_VIEN_TOI.sy = sc * 1.07;
  OPT_VIEN_TOI.z = z;
  OPT_VIEN_TOI.a = alpha * 0.3;
  OPT_VIEN_TOI.d = depth - 0.16;
  drawSprite(f, x, y, OPT_VIEN_TOI);

  // Hào quang viền sáng ấm bao quanh Tiểu Nguyên Anh
  OPT_VIEN_SANG.fx = fx;
  OPT_VIEN_SANG.r = rot;
  OPT_VIEN_SANG.sx = sc * 1.06;
  OPT_VIEN_SANG.sy = sc * 1.04;
  OPT_VIEN_SANG.z = z;
  OPT_VIEN_SANG.a = alpha * 0.44;
  OPT_VIEN_SANG.d = depth - 0.08;
  drawSprite(f, x, y, OPT_VIEN_SANG);

  // Thân chính: giữ nguyên màu tóc, áo, da của người chơi, hơi trong và tự phát sáng (lit: 0)
  OPT_THAN.fx = fx;
  OPT_THAN.r = rot;
  OPT_THAN.sx = sc;
  OPT_THAN.sy = sc;
  OPT_THAN.z = z;
  OPT_THAN.a = alpha * 0.9;
  OPT_THAN.d = depth;
  drawSprite(f, x, y, OPT_THAN);

  // Lớp ánh sáng mỏng trong suốt lên thân để thấy rõ vẻ linh thể
  OPT_HAO.fx = fx;
  OPT_HAO.r = rot;
  OPT_HAO.sx = sc;
  OPT_HAO.sy = sc;
  OPT_HAO.z = z;
  OPT_HAO.t = spiritCol;
  OPT_HAO.a = alpha * pulse;
  OPT_HAO.d = depth + 0.06;
  drawSprite(f, x, y, OPT_HAO);
}

/** Ghi thêm một điểm vệt sáng kéo sau Tiểu Nguyên Anh và vẽ toàn bộ vệt */
function buocVaVeVet(p: Hero, z: number, r: number, fx: boolean, iNet: number, spiritCol: string, dt: number): void {
  const step = running && !game.over ? dt : 0;
  trailWait -= step;
  if (trailWait <= 0 && step > 0) {
    trailWait = TRAIL_STEP_T;
    const slot = trail[trailWrite];
    slot.x = p.x;
    slot.y = p.y;
    slot.z = z;
    slot.r = r;
    slot.fx = fx;
    slot.i = iNet;
    slot.age = 0;
    slot.active = true;
    trailWrite = (trailWrite + 1) % TRAIL_MAX;
  }
  // Cập nhật tuổi và vẽ dải sáng kéo sau từ cũ đến mới
  let prevX = 0;
  let prevY = 0;
  let hasPrev = false;
  const baseDepth = 100 + toPxY(p.y) - 0.6;
  for (let n = 0; n < TRAIL_MAX; n++) {
    const idx = (trailWrite + n) % TRAIL_MAX;
    const s = trail[idx];
    if (!s.active) {
      continue;
    }
    s.age += step;
    if (s.age >= TRAIL_TTL) {
      s.active = false;
      continue;
    }
    const fade = 1 - s.age / TRAIL_TTL;
    const wy = s.y - (s.z + 12) / UNIT;
    if (hasPrev && Math.hypot(s.x - prevX, wy - prevY) < 95) {
      // Nền tối rất dịu phía dưới để vệt sáng vẫn rõ rệt cả trên tuyết trắng sáng
      gfx.line(0, '#1e142e', prevX, prevY, s.x, wy, 4.2 + 7.2 * fade, fade * 0.28);
      gfx.line(1, '#ffcf6e', prevX, prevY, s.x, wy, 3.4 + 6.8 * fade, fade * 0.66);
      gfx.line(1, spiritCol, prevX, prevY, s.x, wy, 2.2 + 4.4 * fade, fade * 0.62);
      gfx.line(1, '#ffffff', prevX, prevY, s.x, wy, 1.0 + 2.2 * fade, fade * 0.88);
    }
    prevX = s.x;
    prevY = wy;
    hasPrev = true;
    // Bóng mờ thu nhỏ kéo theo phía sau (mỗi 2 nấc một bóng) và hạt sáng dọc vệt
    if (n % 2 === 0 && fade > 0.16) {
      const f = frameCuaNguoi(p, s.r, s.i, 2);
      const sc = SCALE_THOAT * (0.84 + 0.14 * fade);
      OPT_TRAIL.fx = s.fx;
      OPT_TRAIL.r = 0;
      OPT_TRAIL.sx = sc;
      OPT_TRAIL.sy = sc;
      OPT_TRAIL.z = s.z;
      OPT_TRAIL.t = '#ffe8a8';
      OPT_TRAIL.a = fade * 0.44;
      OPT_TRAIL.d = baseDepth - (1 - fade) * 0.5;
      drawSprite(f, s.x, s.y, OPT_TRAIL);

      OPT_DUST.s = 0.26 + 0.28 * fade;
      OPT_DUST.t = n % 4 === 0 ? '#ffffff' : '#ffe69a';
      OPT_DUST.a = fade * 0.82;
      OPT_DUST.z = s.z + 10 + Math.sin(idx * 2.1) * 5;
      drawSprite('cham', s.x + Math.cos(idx * 1.7) * 4, s.y, OPT_DUST);
    }
  }
  if (hasPrev) {
    const curY = p.y - (z + 12) / UNIT;
    if (Math.hypot(p.x - prevX, curY - prevY) < 95) {
      gfx.line(0, '#1e142e', prevX, prevY, p.x, curY, 10.5, 0.28);
      gfx.line(1, '#ffcf6e', prevX, prevY, p.x, curY, 9.2, 0.72);
      gfx.line(1, spiritCol, prevX, prevY, p.x, curY, 5.8, 0.66);
      gfx.line(1, '#ffffff', prevX, prevY, p.x, curY, 2.8, 0.92);
    }
  }
}

/** Vẽ Tiểu Nguyên Anh lúc đang thoát thể 6 giây hoặc đang ngưng tụ lại thân xác từ chân lên */
export function veNguyenAnh(p: Hero, dt: number): boolean {
  const na = nguyenAnhState();
  if (!na || game.khung) {
    return false;
  }
  const T = game.t;
  const spiritCol = ELEMENTS[rootAt(0)].c;
  const h = heroPose(p);
  const net = nguoiNet();

  if (na.phase === 'thoat') {
    const z = 11 + (reducedMotion ? 0 : Math.sin(T * 5.4) * 2.4);
    const stepIdx = p.moving ? (Math.floor(T * 11) % 2 === 0 ? DANG.trai : DANG.phai) : DANG.dung;
    const f = frameCuaNguoi(p, h.r, stepIdx, p.moving ? 1 + (Math.floor(T * 11) % 4) : 0);
    const dir = h.fx ? -1 : 1;
    const tilt = p.moving && h.r === 1 ? dir * 0.14 : 0;
    const depth = 100 + toPxY(p.y) + 0.4;

    // Vòng sáng dịu dưới chân thay cho bóng đen nặng
    netVfx.datThanNguoi(p.x, p.y, z + 14, 14, 18);
    gfx.ring(0, '#ffe8a8', p.x, p.y, 11, 6, 1.4, 0.65);
    gfx.glow(p.x, p.y - (z + 11) / UNIT, 26, '#ffe8a8', 0.36);
    gfx.light(p.x, p.y - 10, 82, '#fff0c0', 1.15);

    buocVaVeVet(p, z, h.r, h.fx, stepIdx, spiritCol, dt);
    veThanTieuNa(f, p.x, p.y, z, h.fx, tilt, SCALE_THOAT, 1, depth, spiritCol);
    return true;
  }

  // Pha 'tu': ngưng tụ lại thân xác từ chân lên (u = 0 -> 1)
  const u = clamp(na.t / Math.max(0.01, na.d), 0, 1);
  const f = net ? `${net}/0/${DANG.dung}` : 'h/0/0/0';
  const depth = 100 + toPxY(p.y);
  const bandZ = u * NGUOI_CAO;

  // Bóng chân dần rõ lại và vòng sáng dưới chân
  drawSprite('sh', p.x, p.y, { d: 21, a: 0.48 * u, sx: 0.64 * (0.5 + 0.5 * u), sy: 0.64 * (0.5 + 0.5 * u) });
  gfx.ring(0, '#ffe8a8', p.x, p.y, 15 + (1 - u) * 16, (15 + (1 - u) * 16) * 0.54, 2, 0.85 * (1 - u * 0.35));
  gfx.light(p.x, p.y - 14, 108, '#fff0c0', 1.25 * (1 - u * 0.35));

  // Hình bóng linh khí mờ của phần thân trên chưa ngưng tụ xong để thấy rõ đang hiện dần từ chân lên
  OPT_TU_BONG.fx = false;
  OPT_TU_BONG.a = (1 - u) * 0.24;
  OPT_TU_BONG.z = 0;
  OPT_TU_BONG.sx = 1;
  OPT_TU_BONG.sy = 1;
  OPT_TU_BONG.d = depth - 0.1;
  drawSprite(f, p.x, p.y, OPT_TU_BONG);

  // Thân xác thật hiện dần từ chân lên bằng crop của Phaser
  OPT_CROP_MAIN.fx = false;
  OPT_CROP_MAIN.a = 0.85 + 0.15 * u;
  OPT_CROP_MAIN.z = 0;
  OPT_CROP_MAIN.sx = 1;
  OPT_CROP_MAIN.sy = 1;
  OPT_CROP_MAIN.d = depth;
  const sp = drawSprite(f, p.x, p.y, OPT_CROP_MAIN);
  const fw = sp.frame.width;
  const fh = sp.frame.height;
  const footPx = net ? NGUOI.y : FOOT_Y;
  const headPx = net ? NGUOI.y - NGUOI.cao - 6 : 36;
  const cutY = Math.round(footPx - u * (footPx - headPx));
  if (cutY > 0 && cutY < fh) {
    sp.setCrop(0, cutY, fw, fh - cutY);
  }

  // Lớp ánh sáng ngưng tụ phủ theo đúng phần thân đã hiện
  OPT_CROP_GLOW.fx = false;
  OPT_CROP_GLOW.a = (1 - u) * 0.42;
  OPT_CROP_GLOW.z = 0;
  OPT_CROP_GLOW.sx = 1.03;
  OPT_CROP_GLOW.sy = 1.02;
  OPT_CROP_GLOW.d = depth + 0.1;
  const spGlow = drawSprite(f, p.x, p.y, OPT_CROP_GLOW);
  if (cutY > 0 && cutY < fh) {
    spGlow.setCrop(0, cutY, fw, fh - cutY);
  }

  // Vòng sáng ngang dẹt chạy đúng theo vạch ngưng tụ từ chân lên đầu (không che mờ mặt)
  const bandY = p.y - bandZ / UNIT;
  gfx.ring(1, '#fff8dc', p.x, bandY, 19, 5.2, 2.4, 0.96 * (1 - u * 0.25));
  gfx.ring(1, spiritCol, p.x, bandY, 24, 6.6, 1.5, 0.72 * (1 - u * 0.25));
  OPT_GLOW.s = undefined;
  OPT_GLOW.sx = 0.52 * (1 - u * 0.22);
  OPT_GLOW.sy = 0.095 * (1 - u * 0.22);
  OPT_GLOW.t = '#fff8dc';
  OPT_GLOW.a = 0.68 * (1 - u * 0.3);
  OPT_GLOW.z = bandZ;
  drawSprite('glow', p.x, p.y, OPT_GLOW);

  // Hạt ánh sáng dâng dọc quanh vạch ngưng tụ (tính bằng hàm lượng giác, không cấp phát mảng)
  for (let i = 0; i < 8; i++) {
    const ang = i * (TAU / 8) + u * 4.5;
    const rad = 12 + (i % 2) * 7;
    const lift = ((u * 2.2 + i * 0.19) % 1) * 14;
    OPT_DUST.s = 0.28 + (i % 3) * 0.1;
    OPT_DUST.t = i % 2 === 0 ? '#ffffff' : '#ffe69a';
    OPT_DUST.a = (1 - lift / 14) * (1 - u * 0.25) * 0.92;
    OPT_DUST.z = bandZ + lift - 2;
    drawSprite('cham', p.x + Math.cos(ang) * rad, p.y + Math.sin(ang) * rad * 0.35, OPT_DUST);
  }

  // Tiểu Nguyên Anh thu dần vào giữa đan điền trong nửa đầu pha ngưng tụ
  if (u < 0.65) {
    const fNa = net ? `${net}/0/${DANG.ngoi}` : 'h/0/0/0';
    const k = clamp(1 - u / 0.65, 0, 1);
    veThanTieuNa(fNa, p.x, p.y, 13 + (1 - u) * 5, false, 0, SCALE_DAN_DIEN + 0.1 * k, k, depth + 0.4, spiritCol);
  }
  return true;
}

/** Vẽ Tiểu Nguyên Anh ngồi xếp bằng sáng dịu trong đan điền lúc ngồi thiền (từ Nguyên Anh Sơ kỳ) */
export function veNguyenAnhDanDien(p: Hero, z: number): void {
  if (game.khung || p.dead || game.mode === 'menu' || !coNguyenAnh() || isNguyenAnh()) {
    return;
  }
  const T = game.t;
  const pulse = reducedMotion ? 0.88 : 0.8 + 0.2 * Math.sin(T * 2.4);
  const net = nguoiNet();
  const f = net ? `${net}/0/${DANG.ngoi}` : 'h/0/0/0';
  const zDan = z + (net ? 9 - NGOI_THAP * 0.35 : 8);
  const d = 100 + toPxY(p.y) + 1.6;
  const orbY = p.y - (zDan + 8) / UNIT;
  const spiritCol = ELEMENTS[rootAt(0)].c;

  // Quầng đan điền tròn ấm sáng giữa bụng nhân vật đang ngồi thiền
  gfx.ring(0, '#1e142c', p.x, orbY, 10.5, 8.2, 2.2, 0.45);
  gfx.glow(p.x, orbY, 18, '#ffe69a', 0.44 * pulse);
  gfx.ring(1, '#fff5cc', p.x, orbY, 9.8, 7.6, 1.4, 0.72 * pulse);
  veThanTieuNa(f, p.x, p.y, zDan, false, 0, SCALE_DAN_DIEN, 0.96, d, spiritCol);
}

// ===== Ảnh tĩnh (data URL) của Tiểu Nguyên Anh ngồi xếp bằng cho trang Nhân vật và biểu tượng cạnh ảnh đại diện =====

const ddCache = new Map<string, string>();
on('hinhNet', () => ddCache.clear());

/** Vẽ phần thân Tiểu Nguyên Anh ngồi xếp bằng vào giữa canvas */
function veAnhNgoiVaoCanvas(g: CanvasRenderingContext2D, o: Outfit, size: number, ratioH: number, yShift: number): void {
  const cx = size / 2;
  const cy = size / 2;
  const t = thanNet(o);
  if (t) {
    const sx = DANG.ngoi * NGUOI.w;
    const drawH = size * ratioH;
    const sc = drawH / NGUOI.cao;
    const dw = NGUOI.w * sc;
    const dh = NGUOI.h * sc;
    const dx = cx - NGUOI.x * sc;
    const dy = cy + drawH * yShift - NGUOI.y * sc;
    g.save();
    g.globalAlpha = 0.96;
    g.drawImage(t, sx, 0, NGUOI.w, NGUOI.h, dx, dy, dw, dh);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.24;
    g.drawImage(t, sx, 0, NGUOI.w, NGUOI.h, dx, dy, dw, dh);
    g.restore();
    return;
  }
  const fr = heroFrameCanvas(o, 0, 0, 0);
  if (!fr) {
    return;
  }
  const sc = (size * ratioH) / 48;
  const dw = fr.body.width * sc;
  const dh = fr.body.height * sc;
  const dx = cx - dw / 2;
  const dy = cy + size * (yShift - 0.08) - FOOT_Y * sc;
  g.save();
  g.globalAlpha = 0.96;
  g.drawImage(fr.body, dx, dy, dw, dh);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.24;
  g.drawImage(fr.body, dx, dy, dw, dh);
  g.restore();
}

/** Tạo ảnh Tiểu Nguyên Anh ngồi xếp bằng (đúng dáng, tóc, màu áo người chơi) kèm quầng đan điền cho trang Nhân vật */
export function nguyenAnhNgoiUrl(o: Outfit, size = 128): string {
  const key = `dd|${outfitKey(o)}|${size}`;
  const hit = ddCache.get(key);
  if (hit) {
    return hit;
  }
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) {
    return '';
  }
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  // Vầng đan điền tròn trong suốt ánh vàng ngọc, có nền sẫm rất nhẹ ở viền để tách rõ trên cả áo sáng lẫn áo tối
  const bg = g.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
  bg.addColorStop(0, 'rgba(255, 248, 214, 0.72)');
  bg.addColorStop(0.56, 'rgba(255, 224, 140, 0.36)');
  bg.addColorStop(0.84, 'rgba(34, 24, 48, 0.32)');
  bg.addColorStop(1, 'rgba(34, 24, 48, 0)');
  g.fillStyle = bg;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();

  veAnhNgoiVaoCanvas(g, o, size, 0.84, 0.44);

  // Viền đan điền đôi mảnh sáng
  g.strokeStyle = 'rgba(255, 242, 188, 0.88)';
  g.lineWidth = Math.max(1.8, size * 0.024);
  g.beginPath();
  g.arc(cx, cy, r * 0.92, 0, TAU);
  g.stroke();

  const url = c.toDataURL() + '#net';
  if (ddCache.size > 48) {
    ddCache.clear();
  }
  ddCache.set(key, url);
  return url;
}

/** Tạo ảnh biểu tượng Tiểu Nguyên Anh sáng rõ, cắt khít cỡ tròn cạnh ảnh đại diện (rõ cả ở 24-34px và lúc hồi đầy dần) */
export function nguyenAnhIconUrl(o: Outfit, size = 72): string {
  const key = `ic|${outfitKey(o)}|${size}`;
  const hit = ddCache.get(key);
  if (hit) {
    return hit;
  }
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) {
    return '';
  }
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.49;

  // Đĩa sáng vàng ngọc rực để ở cỡ nhỏ 24-34px và lúc hồi từ dưới lên nhìn thấy ngay độ đầy
  const bg = g.createRadialGradient(cx, cy * 0.92, r * 0.08, cx, cy, r);
  bg.addColorStop(0, '#fff7d4');
  bg.addColorStop(0.58, '#e3ba6a');
  bg.addColorStop(0.88, '#6a4a2e');
  bg.addColorStop(1, '#312036');
  g.fillStyle = bg;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();

  veAnhNgoiVaoCanvas(g, o, size, 0.98, 0.46);

  const url = c.toDataURL() + '#net';
  if (ddCache.size > 48) {
    ddCache.clear();
  }
  ddCache.set(key, url);
  return url;
}
