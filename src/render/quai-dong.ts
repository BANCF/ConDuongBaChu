// Chuyển động tính từ hình sẵn có (neo ở chân) và bóng mờ khi lao của yêu thú và trùm (T70).
// Chỉ ở lớp vẽ, không đổi vị trí/luật chơi, không dùng bộ ngẫu nhiên của lõi, không cấp phát object mới mỗi khung.
import type { ElementId, Foe, SpriteOptions } from '../types';
import type { foeSpriteInfo } from '../core/foes';
import { clamp } from '../core/math';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, net } from './net';
import { drawSprite, hexToInt, toPxY } from './view';

export {
  MAX_XAC_QUAI,
  XAC_THUONG_DUR,
  XAC_TRUM_DUR,
  buocVaVeXacQuai,
  dangKyXacQuai,
  danhSachXacQuai,
  thuBatXacTuBurst,
  veHienRaQuai,
  veKhiTheQuai,
  veTrangThaiQuai,
  xoaBeXacQuai,
  type XacQuai,
} from './quai-xac';

export type KieuHienRa = 'bang' | 'dat' | 'nuoc' | 'trieu_hoi';

/** Trạng thái nội bộ lớp vẽ cho từng con quái (lưu trong WeakMap, tạo một lần khi thấy con quái) */
export interface QuaiDongState {
  px: number;
  py: number;
  vx: number;
  vy: number;
  spd: number;
  walkPh: number;
  dustT: number;
  fxT: number;
  auraT: number;
  wasWin: boolean;
  winElapsed: number;
  winTotal: number;
  prevFlash: number;
  prevFrozen: number;
  prevSt: Foe['st'];
  hitT: number;
  hitDur: number;
  hitDx: number;
  hitDy: number;
  hitEl: ElementId;
  bornBurst: boolean;
  lastFrame: string;
  lastFx: boolean;
  lastScale: number;
  lastBig: boolean;
  lastBoss: boolean;
  lastYOff: number;
  lastTint: string | undefined;
  lastEl: ElementId;
  lastR: number;
  lastAim: boolean;
  lastRot: number;
}

/** Kết quả biến đổi hình vẽ trong một khung hình (dùng lại struct, không cấp phát) */
export interface BienDoiQuai {
  ox: number;
  oy: number;
  z: number;
  sx: number;
  sy: number;
  rot: number;
  winProg: number;
  hitProg: number;
  hitEl: ElementId;
  ghostN: number;
  ghostDx: number;
  ghostDy: number;
  winTint: string | undefined;
  bossDropShadow: number;
}

const stateMap = new WeakMap<Foe, QuaiDongState>();
const GHOST_OPT: SpriteOptions = { lit: 0, diem: 1 };

let lastCpuMs = 0;
let avgCpuMs = 0;

export function quaiCpuMs(): number {
  return avgCpuMs;
}

export function ghiQuaiCpuMs(ms: number): void {
  lastCpuMs = ms;
  avgCpuMs = avgCpuMs === 0 ? ms : avgCpuMs * 0.9 + ms * 0.1;
}

export function lastQuaiCpuMs(): number {
  return lastCpuMs;
}

export function layTrangThaiHienCo(e: Foe): QuaiDongState | undefined {
  return stateMap.get(e);
}

export function taoBienDoiRong(): BienDoiQuai {
  return {
    ox: 0,
    oy: 0,
    z: 0,
    sx: 1,
    sy: 1,
    rot: 0,
    winProg: 0,
    hitProg: 0,
    hitEl: 'kim',
    ghostN: 0,
    ghostDx: 0,
    ghostDy: 0,
    winTint: undefined,
    bossDropShadow: 1,
  };
}

export function taoTrangThaiMacDinh(e: Foe, el: ElementId): QuaiDongState {
  return {
    px: e.x,
    py: e.y,
    vx: e.vx || 0,
    vy: e.vy || 0,
    spd: Math.hypot(e.vx || 0, e.vy || 0),
    walkPh: e.ph * 2.5,
    dustT: 0,
    fxT: (e.ph % 1) * 0.2,
    auraT: (e.ph % 1) * 0.35,
    wasWin: false,
    winElapsed: 0,
    winTotal: 0.55,
    prevFlash: e.flash,
    prevFrozen: e.frozen,
    prevSt: e.st,
    hitT: 0,
    hitDur: 0.16,
    hitDx: 1,
    hitDy: 0,
    hitEl: el,
    bornBurst: false,
    lastFrame: 'px',
    lastFx: false,
    lastScale: 1,
    lastBig: e.k === 'boss',
    lastBoss: e.k === 'boss',
    lastYOff: e.k === 'boss' ? 6 : 2,
    lastTint: undefined,
    lastEl: el,
    lastR: e.r,
    lastAim: false,
    lastRot: 0,
  };
}

export function layTrangThaiQuai(e: Foe, el: ElementId): QuaiDongState {
  let st = stateMap.get(e);
  if (!st) {
    st = taoTrangThaiMacDinh(e, el);
    stateMap.set(e, st);
  }
  return st;
}

/** Pha màu trắng với màu đích theo t (0..1) để làm sáng mượt lúc lấy đà, bỏ hẳn chớp nhấp nháy */
export function phaMauTrang(hex: string, t: number): string {
  const k = clamp(t, 0, 1);
  if (k <= 0.01) {
    return '#ffffff';
  }
  const n = hexToInt(hex);
  const r = Math.round(255 + (((n >> 16) & 255) - 255) * k);
  const g = Math.round(255 + (((n >> 8) & 255) - 255) * k);
  const b = Math.round(255 + ((n & 255) - 255) * k);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Xác định kiểu hiện ra theo vùng đất và loại yêu thú */
export function kieuHienRaCua(
  e: Pick<Foe, 'k' | 'loai' | 'bong'>,
  regionPk: string,
  isDat: boolean,
  isWaterZone: boolean,
): KieuHienRa {
  if (e.bong || e.loai === 'u_hon' || e.loai === 'chieu_hon' || e.loai === 'kiem_hon' || e.loai === 'kiem_hon_co') {
    return 'trieu_hoi';
  }
  if (isWaterZone || regionPk === 'petal') {
    return 'nuoc';
  }
  if (e.k === 'den' && !isDat) {
    return 'trieu_hoi';
  }
  if (regionPk === 'snow') {
    return 'bang';
  }
  return 'dat';
}

/** Xác định quái có bay lơ lửng không (đèn, hồn, ong, phi kiếm...) */
export function laQuaiBay(e: Pick<Foe, 'k' | 'loai'>, info: { dat?: boolean; aim?: boolean; big?: boolean }): boolean {
  if (info.big) {
    return false;
  }
  return (e.k === 'den' && !info.dat) || !!info.aim || e.loai === 'phi_yeu' || e.loai === 'u_hon' || e.loai === 'chieu_hon';
}

/**
 * Hàm thuần tính toàn bộ biến đổi dáng hình của yêu thú trong khung hình hiện tại.
 * Neo ở chân (pivot atlas ở chân), KHÔNG thay đổi e.x hay e.y.
 */
export function tinhBienDoiQuai(
  e: Foe,
  st: QuaiDongState,
  rt: number,
  heroX: number,
  heroY: number,
  isBig: boolean,
  isFly: boolean,
  el: ElementId,
  reducedMotion: boolean,
  out: BienDoiQuai,
): BienDoiQuai {
  out.ox = 0;
  out.oy = 0;
  out.z = 0;
  out.sx = 1;
  out.sy = 1;
  out.rot = 0;
  out.winProg = 0;
  out.hitProg = 0;
  out.hitEl = st.hitEl;
  out.ghostN = 0;
  out.ghostDx = 0;
  out.ghostDy = 0;
  out.winTint = undefined;
  out.bossDropShadow = 1;

  const isFrozen = e.frozen > 0;
  const isStun = e.stun > 0 && !isFrozen;
  const bornDur = e.bornDur || 0.6;
  const born = e.born > 0 ? clamp(1 - e.born / bornDur, 0, 1) : 1;

  if (born < 1) {
    if (isBig) {
      const drop = clamp((born - 0.18) / 0.52, 0, 1);
      const easeDrop = drop * drop;
      out.z += (1 - easeDrop) * 135;
      out.bossDropShadow = 0.25 + 0.75 * easeDrop;
      if (born > 0.68) {
        const land = (born - 0.68) / 0.32;
        const squash = Math.sin(land * Math.PI);
        out.sx *= 1 + 0.14 * squash;
        out.sy *= 1 - 0.12 * squash;
      }
    } else {
      out.z -= (1 - born) * 14;
      const stretch = Math.sin(born * Math.PI);
      out.sx *= 0.85 + 0.15 * born;
      out.sy *= 0.65 + 0.35 * born + 0.08 * stretch;
    }
  } else if (isFrozen) {
    if (!reducedMotion && e.frozen < 0.35) {
      out.ox += Math.sin(rt * 65 + e.ph) * 0.9;
    }
  } else if (isStun) {
    if (!reducedMotion) {
      const sway = Math.sin(rt * 7.2 + e.ph * 2.1);
      out.rot += sway * (isBig ? 0.07 : 0.13);
      out.ox += sway * (isBig ? 1.1 : 1.8);
      out.sy *= 1 - Math.abs(sway) * 0.04;
      out.sx *= 1 + Math.abs(sway) * 0.03;
    }
  } else if (e.st === 'win' || e.st === 'aim') {
    const prog = clamp(st.winElapsed / Math.max(0.18, st.winTotal), 0, 1);
    const p2 = prog * prog;
    out.winProg = prog;
    const ang = e.a ?? Math.atan2(heroY - e.y, heroX - e.x);
    const pull = (isBig ? 3.8 : 5.2) * prog;
    out.ox -= Math.cos(ang) * pull;
    out.oy -= Math.sin(ang) * pull * 0.68;
    out.sy *= 1 - (isBig ? 0.11 : 0.16) * prog;
    out.sx *= 1 + (isBig ? 0.08 : 0.13) * prog;
    out.rot -= clamp(Math.cos(ang), -1, 1) * (isBig ? 0.06 : 0.1) * prog;
    if (!reducedMotion && prog > 0.18) {
      const amp = (isBig ? 1.5 : 2.3) * p2;
      out.ox += Math.sin(rt * 58 + e.ph * 11) * amp;
      out.oy += Math.cos(rt * 49 + e.ph * 7) * amp * 0.4;
    }
    const elCol = ELEMENTS[el]?.c ?? '#ffd088';
    out.winTint = phaMauTrang(elCol, (isBig ? 0.5 : 0.72) * (0.35 + 0.65 * prog));
  } else if (e.st === 'run' || e.strikeT > 0) {
    const ang = e.a ?? Math.atan2(heroY - e.y, heroX - e.x);
    const lunge = e.st === 'run' ? 1 : clamp(e.strikeT / 0.24, 0, 1);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    out.sx *= 1 + (isBig ? 0.12 : 0.17) * lunge;
    out.sy *= 1 - (isBig ? 0.07 : 0.1) * lunge;
    out.ox += cosA * (isBig ? 3.5 : 4.5) * lunge;
    out.oy += sinA * (isBig ? 2.2 : 2.8) * lunge;
    out.rot += clamp(cosA, -1, 1) * (isBig ? 0.08 : 0.14) * lunge;
    if (isFly) {
      out.z += 7 + Math.sin(rt * 4.5 + e.ph * 2) * 2;
    }
    if (!reducedMotion && (e.st === 'run' || st.spd > 88)) {
      out.ghostN = isBig ? 3 : 2;
      const dirX = st.spd > 20 ? st.vx / st.spd : cosA;
      const dirY = st.spd > 20 ? st.vy / st.spd : sinA;
      out.ghostDx = -dirX * (isBig ? 9.5 : 7.0);
      out.ghostDy = -dirY * (isBig ? 6.5 : 4.8);
    }
  } else if (isFly) {
    out.z += 9 + Math.sin(rt * 3.1 + e.ph * 2.3) * 3.4;
    const breath = Math.sin(rt * 2.8 + e.ph * 1.9);
    out.sy *= 1 + breath * 0.025;
    out.sx *= 1 - breath * 0.015;
    if (st.spd > 8) {
      out.rot += clamp(st.vx / 130, -0.22, 0.22);
    } else {
      out.rot += Math.sin(rt * 1.6 + e.ph * 3.1) * 0.04;
    }
  } else if (st.spd >= 10) {
    const step = Math.abs(Math.sin(st.walkPh));
    const speedK = clamp(st.spd / 90, 0.35, 1.35);
    out.z += step * (isBig ? 3.2 : 4.2) * speedK;
    const squash = (step - 0.5) * 2;
    out.sy *= 1 + squash * (isBig ? 0.032 : 0.046);
    out.sx *= 1 - squash * (isBig ? 0.024 : 0.035);
    out.rot += clamp(st.vx / 110, -1, 1) * (isBig ? 0.065 : 0.115);
  } else {
    const breath = Math.sin(rt * 2.6 + e.ph * 2.3);
    out.sy *= 1 + breath * (isBig ? 0.024 : 0.028);
    out.sx *= 1 - breath * (isBig ? 0.014 : 0.016);
    const nodCycle = Math.sin(rt * 0.85 + e.ph * 3.7);
    if (nodCycle > 0.76) {
      const k = (nodCycle - 0.76) / 0.24;
      const side = Math.sin(e.ph * 13) >= 0 ? 1 : -1;
      out.rot += side * (isBig ? 0.025 : 0.042) * k;
      out.sy *= 1 - 0.022 * k;
      out.sx *= 1 + 0.014 * k;
    }
    if (e.waitChase) {
      out.z += Math.abs(Math.sin(rt * 5.2 + e.ph * 2)) * 2.4;
    }
  }

  if (st.hitT > 0) {
    const k = clamp(st.hitT / Math.max(0.06, st.hitDur), 0, 1);
    const curve = Math.sin(k * Math.PI);
    out.hitProg = k;
    if (!reducedMotion) {
      const recoil = isBig ? 1.15 : 4.8;
      out.ox += st.hitDx * recoil * curve;
      out.oy += st.hitDy * recoil * 0.7 * curve;
      out.sx *= 1 + (isBig ? 0.06 : 0.13) * curve;
      out.sy *= 1 - (isBig ? 0.05 : 0.11) * curve;
    }
  }

  return out;
}

/** Cập nhật trạng thái và tính biến đổi cho một con quái đang vẽ trong khung hiện tại */
export function capNhatVaTinhQuai(
  e: Foe,
  dt: number,
  rt: number,
  heroX: number,
  heroY: number,
  info: ReturnType<typeof foeSpriteInfo>,
  regionEl: ElementId,
  regionPk: string,
  heroEl: ElementId,
  reducedMotion: boolean,
  out: BienDoiQuai,
): QuaiDongState {
  const st = layTrangThaiQuai(e, regionEl);
  const safeDt = clamp(dt, 0.001, 0.05);
  const dx = e.x - st.px;
  const dy = e.y - st.py;
  const stepDist = Math.hypot(dx, dy);
  if (stepDist > 90) {
    st.vx = e.vx || 0;
    st.vy = e.vy || 0;
  } else {
    const instVx = dx / safeDt;
    const instVy = dy / safeDt;
    st.vx = st.vx * 0.55 + instVx * 0.45;
    st.vy = st.vy * 0.55 + instVy * 0.45;
  }
  st.px = e.x;
  st.py = e.y;
  st.spd = Math.hypot(st.vx, st.vy);

  const isFly = laQuaiBay(e, info);
  const isBig = info.big;
  if (!isFly && st.spd >= 10 && e.st === 'go' && e.frozen <= 0 && e.stun <= 0) {
    st.walkPh += safeDt * clamp(st.spd * 0.145, 5.5, 16);
    st.dustT -= safeDt;
    if (!reducedMotion && st.spd > 50 && st.dustT <= 0 && e.born <= 0) {
      st.dustT = isBig ? 0.14 : 0.18;
      if (net.bat()) {
        const dustCol = regionPk === 'snow' ? '#d8eefc' : regionPk === 'ember' ? '#c8946a' : '#b8b09c';
        net.khoi(e.x, e.y + 1, isBig ? 14 : 8.5, 0.25, { el: dustCol, alpha: 0.34 });
      }
    }
  }

  const inWin = e.st === 'win' || e.st === 'aim';
  if (inWin) {
    if (!st.wasWin) {
      st.wasWin = true;
      st.winElapsed = 0;
      st.winTotal = clamp(e.t > 0.12 ? e.t : 0.55, 0.22, 1.4);
    } else {
      st.winElapsed += safeDt;
    }
  } else {
    st.wasWin = false;
    st.winElapsed = 0;
  }

  if (e.flash > st.prevFlash + 0.015) {
    const rx = e.x - heroX;
    const ry = e.y - heroY;
    const rd = Math.hypot(rx, ry);
    st.hitDx = rd > 0.5 ? rx / rd : 1;
    st.hitDy = rd > 0.5 ? ry / rd : 0;
    st.hitDur = isBig ? 0.13 : 0.16;
    st.hitT = st.hitDur;
    st.hitEl = e.mark?.el ?? e.sk?.el ?? heroEl;
  } else if (st.hitT > 0) {
    st.hitT = Math.max(0, st.hitT - safeDt);
  }
  st.prevFlash = e.flash;

  if (st.prevFrozen > 0 && e.frozen <= 0 && !e.dead && net.bat() && !reducedMotion) {
    net.no(e.x, e.y - info.headH * 0.4, e.r + 12, 0.22, { el: 'bang', alpha: 0.72, manh: 0.9 });
    net.song(e.x, e.y, e.r + 14, 0.25, { el: 'bang', alpha: 0.65 });
    net.hat({
      x: e.x,
      y: e.y - info.headH * 0.45,
      el: 'bang',
      loai: LoaiHat.MANH_BANG,
      soLuong: isBig ? 16 : 9,
      tocDo: isBig ? 115 : 85,
      co: isBig ? 4.4 : 3.2,
      doi: 0.48,
      bayLen: 60,
    });
  }
  st.prevFrozen = e.frozen;
  st.prevSt = e.st;

  tinhBienDoiQuai(e, st, rt, heroX, heroY, isBig, isFly, regionEl, reducedMotion, out);
  return st;
}

/** Vẽ bóng mờ phía sau khi yêu thú lao nhanh */
export function veBongMoLao(
  frame: string,
  x: number,
  y: number,
  z: number,
  baseOpt: SpriteOptions,
  bd: BienDoiQuai,
  el: ElementId,
): void {
  if (bd.ghostN <= 0) {
    return;
  }
  const elCol = ELEMENTS[el]?.c ?? '#9fd4ff';
  const baseA = baseOpt.a ?? 1;
  for (let g = bd.ghostN; g >= 1; g--) {
    const k = g / (bd.ghostN + 1);
    GHOST_OPT.fx = baseOpt.fx;
    GHOST_OPT.sx = baseOpt.sx;
    GHOST_OPT.sy = baseOpt.sy;
    GHOST_OPT.r = baseOpt.r;
    GHOST_OPT.z = z;
    GHOST_OPT.t = elCol;
    GHOST_OPT.a = baseA * (0.52 - k * 0.32);
    GHOST_OPT.d = 98 + toPxY(y + bd.ghostDy * g);
    drawSprite(frame, x + bd.ghostDx * g, y + bd.ghostDy * g, GHOST_OPT);
  }
}

/** Ghi nhớ khung vừa vẽ của con quái sống để lúc chết dựng xác ngã nghiêng khớp 100% */
export function luuKhungQuai(
  st: QuaiDongState,
  frame: string,
  fx: boolean,
  scale: number,
  big: boolean,
  boss: boolean,
  yOff: number,
  tint: string | undefined,
  el: ElementId,
  r: number,
  aim: boolean,
  rot: number,
): void {
  st.lastFrame = frame;
  st.lastFx = fx;
  st.lastScale = scale;
  st.lastBig = big;
  st.lastBoss = boss;
  st.lastYOff = yOff;
  st.lastTint = tint;
  st.lastEl = el;
  st.lastR = r;
  st.lastAim = aim;
  st.lastRot = rot;
}
