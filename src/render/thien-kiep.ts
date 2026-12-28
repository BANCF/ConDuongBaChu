// Vẽ Vấn Kiếp Đài (T03): trời tối dần theo đợt, mưa, chớp xa trên biển mây, vệt cháy, vòng giữa đài, và ánh sét ở cổng lên đài.
import { reducedMotion } from '../core/env';
import { TAU, clamp, mixRgb } from '../core/math';
import { build, game } from '../core/state';
import { atKiep, kiepDeny, kiepRunning } from '../core/thien-kiep';
import { world } from '../core/world';
import { KIEP_DAI, KIEP_INTRO, KIEP_SANG, KIEP_TAM_R, KIEP_TU } from '../data/thien-kiep';
import type { KiepRun, Point } from '../types';
import { KieuDenLua, net } from './net';
import { veThienKhi } from './thien-khi';
import { DEPTH_TOP, PAD_X, PAD_Y, UNIT, cam, drawSprite, gRays, gfx, hasWebGL, scene, viewH, viewW } from './view';

type See = (o: Point, m?: number) => boolean;

const FLAT = 0.72;
const spot = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Trời tối tới đâu: 0 lúc yên, 1 ở đợt cuối */
let dark = 0;
let lastAmb = -1;

function wantDark(r: KiepRun | null | undefined): number {
  if (!r) {
    return 0;
  }
  if (r.phase == 'tu') {
    return 0.35 * clamp(r.w / KIEP_TU, 0, 1);
  }
  if (r.phase == 'mo') {
    return 0.35 + 0.25 * clamp(r.w / KIEP_INTRO, 0, 1);
  }
  return r.phase == 'danh' ? 0.6 + (0.4 * r.wave) / Math.max(1, r.waves - 1) : 0;
}

/** Ánh sáng nền của đài: tối dần, sáng bật theo chớp */
function ambient(r: KiepRun | null | undefined, dt: number) {
  dark += (wantDark(r) - dark) * Math.min(1, dt * 1.6);
  let amb = mixRgb(KIEP_SANG[0], KIEP_SANG[1], dark);
  if (r?.flash && !reducedMotion) {
    amb = mixRgb(amb, 0xffffff, r.flash * 0.75);
  }
  if (amb != lastAmb && hasWebGL) {
    lastAmb = amb;
    scene.lights.setAmbientColor(amb);
  }
}

/** Chớp ngầm trong mây ở rìa khung, mỗi chỗ một nhịp riêng */
function farLightning(T: number) {
  for (let i = 0; i < 4; i++) {
    const beat = T * 0.31 + i * 0.27;
    const n = Math.floor(beat);
    const k = beat - n;
    if (k > 0.16) {
      continue;
    }
    const a = spot(n, i + 3) * TAU;
    const x = KIEP_DAI.x + Math.cos(a) * 390;
    const y = KIEP_DAI.y + Math.sin(a) * 300;
    const on = Math.sin((k / 0.16) * Math.PI) * (k > 0.06 && k < 0.09 ? 0.3 : 1);
    gfx.glow(x, y, 120, '#9fb4ff', 0.34 * on * (0.5 + dark));
    gfx.glow(x, y, 44, '#e8ecff', 0.3 * on * (0.5 + dark));
  }
}

/** Mưa xiên, dày theo độ tối (chế độ cũ khi tắt lớp nét cao) */
function rain(T: number) {
  if (net.bat()) {
    return;
  }
  const n = Math.round(110 * clamp(dark * 1.5 - 0.2, 0, 1));
  if (!n) {
    return;
  }
  gRays.lineStyle(1, 0xb9c8f0, 0.3);
  for (let i = 0; i < n; i++) {
    const sp = 420 + 160 * spot(i, 1);
    const h = viewH + 40;
    const y = (((spot(i, 2) * h + T * sp - cam.sy) % h) + h) % h;
    const x = (((spot(i, 5) * viewW - T * sp * 0.22 - cam.sx) % viewW) + viewW) % viewW;
    const len = 9 + 7 * spot(i, 7);
    gRays.lineBetween(cam.sx + x, cam.sy + y - 20, cam.sx + x - len * 0.22, cam.sy + y - 20 + len);
  }
}

/** Vệt cháy còn đỏ rồi nguội dần. Nằm trong game.fx: {chay: bán kính, x, y, t, l} */
function scorch() {
  for (const o of game.fx) {
    if (!o.chay) {
      continue;
    }
    const k = clamp(o.t / o.l, 0, 1);
    const fade = 1 - k * k;
    gfx.ell(0, '#120d1c', o.x, o.y, o.chay, o.chay * FLAT, 0.42 * fade);
    gfx.ell(0, '#05030a', o.x, o.y, o.chay * 0.55, o.chay * 0.55 * FLAT, 0.4 * fade);
    const hot = clamp(1 - o.t / 0.9, 0, 1);
    if (hot > 0) {
      gfx.ring(0, '#c9b8ff', o.x, o.y, o.chay * 0.8, o.chay * 0.8 * FLAT, 1.5, 0.8 * hot);
      gfx.glow(o.x, o.y, o.chay * 1.3, '#8a7cff', 0.5 * hot);
    }
    // vài vết nứt tỏa ra, đứng yên theo chỗ
    for (let i = 0; i < 5; i++) {
      const a = spot(i, o.x + o.y) * TAU;
      const d = o.chay * (0.7 + 0.6 * spot(i, o.x));
      gfx.line(0, '#0a0712', o.x, o.y, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * FLAT, 1, 0.4 * fade);
    }
  }
}

/** Vòng giữa đài: chỗ đứng để ngưng tụ */
function center(T: number) {
  const { x, y } = KIEP_DAI;
  const on = atKiep();
  const pulse = reducedMotion ? 0.8 : 0.7 + 0.3 * Math.sin(T * 2.4);
  const c = kiepDeny() ? '#8f9bbd' : '#ffe2a0';
  if (net.bat()) {
    net.tran(x, y, KIEP_TAM_R, 0.44, {
      el: c,
      alpha: (on ? 0.95 : 0.65) * pulse,
      kieu: on ? 1.15 : 0.5,
      det: 0.72,
    });
    if (!kiepDeny()) {
      net.denLua(
        KieuDenLua.MAN_CONG,
        x,
        y - 28,
        0,
        KIEP_TAM_R * 0.92,
        34,
        0.5,
        (on ? 1.1 : 0.72) * pulse,
        on ? 1.1 : 0.4,
        c,
        0.68,
      );
    }
  } else {
    gfx.ell(0, c, x, y, KIEP_TAM_R, KIEP_TAM_R * FLAT, (on ? 0.16 : 0.07) * pulse);
    gfx.ring(0, c, x, y, KIEP_TAM_R, KIEP_TAM_R * FLAT, 2, (on ? 0.95 : 0.6) * pulse);
    gfx.ring(0, c, x, y, KIEP_TAM_R * 0.72, KIEP_TAM_R * 0.72 * FLAT, 1, 0.45 * pulse);
  }
  if (!kiepDeny()) {
    gfx.light(x, y - 6, 90, 0xffe2a0, on ? 1.1 : 0.6);
  }
}

/** Linh khí xoáy vào người lúc ngưng tụ */
function gather(r: KiepRun, T: number) {
  const p = game.p;
  const k = clamp(r.w / KIEP_TU, 0, 1);
  if (net.bat()) {
    net.tran(p.x, p.y, 72 + 24 * k, 0.45, {
      el: '#bfe4ff',
      el2: '#ffe9a8',
      alpha: 0.7 + 0.25 * k,
      kieu: 1.4 + k * 1.4,
      det: 0.72,
    });
    net.cot(p.x, p.y, 26 + 18 * k, 130 + 70 * k, 0.35 + 0.3 * k, { el: '#bfe4ff', alpha: 0.5 + 0.45 * k, manh: 1.15 });
    net.denLua(KieuDenLua.DEN, p.x, p.y, 14, 34 + 34 * k, 34 + 34 * k, 0.3, 0.9 + 0.8 * k, 0.9, '#cfe4ff', 0.78);
    // ngồi xếp bằng hút linh khí như lúc thiền, dày hơn hẳn
    veThienKhi(p.x, p.y, { t: r.w + 0.4, khi: 2 + k, el: build.root[0], el2: build.root[1] });
    gfx.light(p.x, p.y - 8, 120, 0xcfe4ff, 0.8 + 2 * k);
    return;
  }
  const n = reducedMotion ? 14 : 46;
  for (let i = 0; i < n; i++) {
    const c = reducedMotion ? spot(i, 9) : (spot(i, 9) + T * (0.5 + 0.5 * k)) % 1;
    const d = (1 - c) * 150;
    const a = spot(i, 4) * TAU + c * 4.2;
    drawSprite('cham', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * FLAT, {
      z: 8 + c * 18,
      s: 0.5 + c * 0.6,
      a: Math.sin(c * Math.PI) * 0.95,
      t: i % 3 ? '#bfe4ff' : '#ffe9a8',
      add: 1,
      d: DEPTH_TOP + 120,
    });
  }
  for (let i = 0; i < 3; i++) {
    const c = (r.w * 0.9 + i / 3) % 1;
    gfx.ring(0, '#cfe4ff', p.x, p.y, 110 * (1 - c), 110 * (1 - c) * FLAT, 2, 0.6 * c);
  }
  gfx.glow(p.x, p.y, 26 + 46 * k, '#cfe4ff', 0.2 + 0.5 * k, 14);
  gfx.light(p.x, p.y - 8, 120, 0xcfe4ff, 0.8 + 2 * k);
}

/** Cổng đá lên đài: đĩa ngọc sáng lên khi đã đủ điều kiện */
function gates(see: See, T: number) {
  for (const g of world.zone!.gates) {
    if (!g.need?.kiep || !see(g, 120)) {
      continue;
    }
    const open = !kiepDeny();
    const y = g.y - 16;
    const k = reducedMotion ? 0.8 : 0.72 + 0.28 * Math.sin(T * 2.1 + g.x);
    if (net.bat()) {
      net.denLua(
        KieuDenLua.DEN,
        g.x,
        y,
        62,
        open ? 34 : 18,
        open ? 34 : 18,
        g.x * 0.05,
        (open ? 1.1 : 0.55) * k,
        open ? 0.9 : 0.2,
        open ? '#b9a8ff' : '#7f8cc0',
        open ? 0.85 : 0.45,
      );
      if (open && !reducedMotion) {
        net.denLua(KieuDenLua.MAN_CONG, g.x, y - 24, 0, 28, 36, g.x * 0.03, 0.95 * k, 0.8, '#b9a8ff', 0.72);
      }
    } else {
      gfx.glow(g.x, y, open ? 30 : 15, open ? '#b9a8ff' : '#7f8cc0', (open ? 0.6 : 0.26) * k, 62);
    }
    if (!open || reducedMotion) {
      continue;
    }
    gfx.light(g.x, g.y - 8, 80, 0xb9a8ff, 0.5);
    if (net.bat()) {
      continue;
    }
    for (let i = 0; i < 7; i++) {
      const c = (T * 0.45 + spot(i, 2)) % 1;
      drawSprite('cham', g.x + (spot(i, 6) - 0.5) * 46 + Math.sin(T * 3 + i) * 3, y, {
        z: 12 + c * 58,
        s: 0.5,
        a: Math.sin(c * Math.PI) * 0.9,
        t: i % 2 ? '#d8ccff' : '#a8d8ff',
        add: 1,
        d: DEPTH_TOP + 60,
      });
    }
  }
}

/** Gọi mỗi khung, sau lớp địa hình và trước vật cao */
export function drawKiep(see: See, T: number, dt: number) {
  const z = world.zone;
  if (!z || game.mode != 'world') {
    lastAmb = -1;
    return;
  }
  if (!z.kiep) {
    lastAmb = -1;
    dark = 0;
    gates(see, T);
    return;
  }
  const r = game.kiep;
  ambient(r, dt);
  if (!kiepRunning()) {
    center(T);
  }
  scorch();
  if (r?.phase == 'tu') {
    gather(r, T);
  }
  if (r?.flash && !reducedMotion) {
    gRays.fillStyle(0xdfe4ff, 0.3 * r.flash);
    gRays.fillRect(cam.sx - 4, cam.sy - 4, viewW + 8, viewH + 8);
  }
  if (!reducedMotion) {
    farLightning(T);
    rain(T);
  }
  // viền mây tối ép dần vào mặt đài
  if (dark > 0.05) {
    drawSprite('glow', (cam.sx + viewW / 2 - PAD_X) / UNIT, (cam.sy - 10 - PAD_Y) / UNIT, {
      sx: viewW / 70,
      sy: 1.7,
      t: '#0c0a1c',
      a: 0.6 * dark,
      d: DEPTH_TOP + 280,
    });
  }
}
