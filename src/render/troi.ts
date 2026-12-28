// Bầu trời (T26, docs/33 mục 6): ánh sáng theo giờ, mưa, bão tuyết, gió cát, đom đóm. Chỉ là cảnh, không đụng luật đánh.
// Giờ lấy theo đồng hồ thật để mọi người chơi cùng một thế giới thấy cùng một bầu trời.
import { reducedMotion } from '../core/env';
import { clamp, mixRgb } from '../core/math';
import { game } from '../core/state';
import { ambientOf, openSky, skyAt, skyLine, type Sky } from '../core/troi';
import { opts } from '../core/tuy-chon';
import { currentRegion, world } from '../core/world';
import { fxLite } from '../combat/vfx';
import { REGIONS } from '../data/regions';
import { DAY_MS, WEATHER } from '../data/troi';
import type { SpriteOptions } from '../types';
import { KieuDenLua, net } from './net';
import { DEPTH_TOP, PAD_X, PAD_Y, UNIT, drawSprite, gLow, gfx, hasWebGL, scene, viewH, viewW } from './view';

export interface SkyView {
  /** 0 là sáng như ban ngày, 1 là tối như trong hang: đèn, lửa, cửa sổ sáng theo số này */
  toi: number;
  amb: number;
  sky: Sky | null;
}

const view: SkyView = { toi: 0, amb: 0xffffff, sky: null };

/** Giữ yên một giờ và một kiểu trời: cho bài kiểm chụp ảnh và thử trong Console, null thì về đồng hồ thật */
let fixed: { h: number; n?: string } | null = null;
export function fixSky(f: { h: number; n?: string } | null): void {
  fixed = f;
}

/** Bầu trời lúc này ở nơi đang đứng; trong hang, bí cảnh hoặc đã tắt trong Cài đặt thì không có */
export function skyNow(): Sky | null {
  if (opts.troi == 'tat' || game?.mode != 'world' || !openSky(world.zone)) {
    return null;
  }
  const reg = currentRegion();
  const s = skyAt(fixed ? (fixed.h / 24) * DAY_MS : Date.now(), reg);
  if (fixed) {
    s.tiet = WEATHER[reg].find((q) => q.n == fixed!.n) ?? WEATHER[reg][0];
    s.k = s.tiet.s;
  }
  if (opts.troi == 'ngay') {
    s.tiet = WEATHER[reg][0];
    s.k = 0;
  }
  return s;
}

export const skyText = (): string => {
  const s = skyNow();
  return s ? skyLine(s) : '';
};

let flash = 0;
let nextFlash = 9;
let wasOpen = false;

/** Tính trời của khung hình này và đặt ánh sáng nền */
export function stepSky(dt: number): SkyView {
  const z = game.mode == 'world' ? world.zone : undefined;
  const reg = currentRegion();
  const base = z?.amb ?? REGIONS[reg].amb;
  const s = skyNow();
  view.sky = s;
  view.toi = z?.amb !== undefined ? 1 : (s?.dem ?? 0);
  view.amb = base;
  if (s) {
    view.amb = ambientOf(base, reg, s, z?.amb !== undefined);
    stepFlash(s, dt);
    if (flash > 0) {
      view.amb = mixRgb(view.amb, 0xf0f6ff, flash * 0.5);
    }
  }
  // Vấn Kiếp Đài và bí cảnh tự đặt ánh sáng của mình, chỉ trả màu gốc một lần lúc rời bầu trời
  if (hasWebGL && (s || (wasOpen && !z?.kiep && !z?.instance))) {
    scene.lights.setAmbientColor(view.amb);
  }
  wasOpen = !!s;
  return view;
}

/** Chớp xa lúc mưa giông: thưa, một nháy rồi thôi, tắt khi máy bật giảm chuyển động */
function stepFlash(s: Sky, dt: number) {
  flash = Math.max(0, flash - dt * 2.6);
  if (reducedMotion || s.tiet.k != 'mua' || s.k < 0.75) {
    return;
  }
  nextFlash -= dt;
  if (nextFlash <= 0) {
    nextFlash = 9 + ((s.h * 977) % 11);
    flash = 1;
  }
}

const DROP: SpriteOptions = { sx: 0.4, sy: 3, r: 0.22, t: '#c4e0f2', a: 0.5, d: DEPTH_TOP + 296 };
const SAND: SpriteOptions = { sx: 4, sy: 0.25, r: 0.08, t: '#ffe6b8', a: 0.5, d: DEPTH_TOP + 296 };
const VEIL: SpriteOptions = { t: '#d8a868', a: 0.1, d: DEPTH_TOP + 288 };
const BUG: SpriteOptions = { s: 0.5, t: '#e6ff9a', a: 1, add: 1, d: DEPTH_TOP + 205, z: 0 };

/** Đưa một điểm về trong khung nhìn, trôi theo camera như mọi hạt không khí khác */
const wrap = (v: number, cam: number, size: number) => ((((v - cam) % size) + size) % size) - 10;

const at = (x: number, y: number, o: SpriteOptions) =>
  drawSprite(o === VEIL ? 'px' : 'cham', (x - PAD_X) / UNIT, (y - PAD_Y) / UNIT, o);

/** Mưa: hạt rơi xiên và gợn nước loang trên đất */
function drawRain(k: number, X: number, Y: number, RT: number) {
  const n = Math.round((fxLite ? 60 : 150) * k);
  const W = viewW + 40;
  const H = viewH + 40;
  DROP.a = 0.3 + 0.25 * k;
  DROP.sy = 2.2 + 1.8 * k;
  for (let i = 0; i < n; i++) {
    const z = 0.8 + (i % 4) * 0.12;
    const fall = RT * (420 + (i % 5) * 46) * z;
    at(X + wrap(i * 83.7 - fall * 0.22, X * z, W), Y + wrap(i * 57.3 + fall, Y * z, H), DROP);
  }
  const m = Math.round((fxLite ? 8 : 22) * k);
  for (let i = 0; i < m; i++) {
    const t = (RT * 1.7 + i * 0.37) % 1;
    const c = Math.floor(RT * 1.7 + i * 0.37);
    const x = X + wrap(i * 131.3 + c * 71.9, X, W);
    const y = Y + wrap(i * 47.9 + c * 113.1, Y, H);
    gLow.lineStyle(1, 0xdcf0fa, (1 - t) * 0.5);
    gLow.strokeEllipse(x, y, 3 + t * 11, 2 + t * 6, 12);
  }
}

/** Bão tuyết: bông tuyết lao xiên dày dần theo sức gió */
function drawBlizzard(k: number, X: number, Y: number, RT: number) {
  const n = Math.round((fxLite ? 60 : 200) * (k - 0.45) * 1.8);
  for (let i = 0; i < n; i++) {
    const z = 1 + (i % 3) * 0.5;
    const o = i % 3 ? FLAKE : FLAKE_BIG;
    at(
      X + wrap(i * 97.3 + RT * 120 * z + Math.sin(RT * 2.6 + i) * 14, X * z, viewW + 20),
      Y + wrap(i * 53.9 + RT * 66 * z, Y * z, viewH + 20),
      o,
    );
  }
}
const FLAKE: SpriteOptions = { sx: 1.7, sy: 0.3, r: 0.42, t: '#eef6fc', a: 0.7, d: DEPTH_TOP + 296 };
const FLAKE_BIG: SpriteOptions = { sx: 0.75, sy: 0.75, t: '#ffffff', a: 0.9, d: DEPTH_TOP + 296 };

/** Gió cát: vệt cát lướt ngang và một lớp bụi mỏng, bão thì dày hơn nhưng vẫn thấy rõ quái */
function drawSand(k: number, X: number, Y: number, RT: number) {
  VEIL.a = 0.15 * k;
  VEIL.sx = viewW / 4 + 4;
  VEIL.sy = viewH / 4 + 4;
  at(X + viewW / 2, Y + viewH / 2, VEIL);
  const n = Math.round((fxLite ? 50 : 150) * k);
  for (let i = 0; i < n; i++) {
    const z = 1 + (i % 3) * 0.45;
    SAND.sx = 3 + (i % 4) * 2;
    SAND.sy = i % 3 ? 0.25 : 0.5;
    SAND.a = 0.4 + (i % 3) * 0.12;
    at(
      X + wrap(i * 89.3 + RT * 260 * z, X * z, viewW + 60) - 20,
      Y + wrap(i * 61.7 + Math.sin(RT * 1.8 + i) * 10 + RT * 22 * z, Y * z, viewH + 20),
      SAND,
    );
  }
}

/** Đom đóm U Nguyên: bay lượn trong bụi cây khi trời tối, mưa thì nấp hết */
function drawBugs(k: number, X: number, Y: number, RT: number) {
  const n = fxLite ? 16 : 44;
  for (let i = 0; i < n; i++) {
    const blink = clamp(Math.sin(RT * (1.1 + (i % 5) * 0.17) + i * 2.4) * 1.5, 0, 1) * k;
    if (blink < 0.05) {
      continue;
    }
    const x = X + wrap(i * 151.7 + Math.sin(RT * 0.5 + i) * 26 + Math.sin(RT * 0.23 + i * 3) * 40, X, viewW + 60) - 20;
    const y = Y + wrap(i * 89.1 + Math.cos(RT * 0.43 + i * 1.7) * 22, Y, viewH + 60) - 20;
    BUG.a = blink;
    at(x, y, BUG);
    gfx.glow((x - PAD_X) / UNIT, (y - PAD_Y) / UNIT, 11, 0xb8e85a, 0.55 * blink);
  }
}

/** Vẽ thời tiết phủ trên cảnh (khi lớp nét cao bật thì hạt trời do GPU vẽ trong canh-khong-khi.ts) */
export function drawSky(X: number, Y: number, RT: number): void {
  if (net.bat()) {
    return;
  }
  const s = view.sky;
  if (!s || reducedMotion) {
    return;
  }
  if (s.k > 0.02) {
    if (s.tiet.k == 'mua') {
      drawRain(s.k, X, Y, RT);
    } else if (s.tiet.k == 'cat') {
      drawSand(s.k, X, Y, RT);
    } else if (s.tiet.k == 'tuyet' && s.k > 0.46) {
      drawBlizzard(s.k, X, Y, RT);
    }
  }
  if (currentRegion() == 'truc') {
    const k = Math.max(view.toi == 1 && s.dem < 1 ? 0.55 : 0, s.dem) * (1 - clamp(s.k * 2.5, 0, 1));
    if (k > 0.05) {
      drawBugs(k, X, Y, RT);
    }
  }
}

/** Ánh đèn hắt ra từ cửa nhà lúc trời tối */
export function houseLight(q: { x: number; y: number }, w: number): void {
  if (view.toi > 0.15 && view.sky) {
    if (net.bat()) {
      net.denLua(KieuDenLua.DEN, q.x, q.y, 20, w * 1.35, w * 1.15, q.x * 0.05, 0.72 * view.toi, 0.25, 0xffae58, 0.44 * view.toi);
    } else {
      gfx.glow(q.x, q.y, w, 0xffae58, 0.4 * view.toi, 20);
    }
  }
}
