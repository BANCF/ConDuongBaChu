// Vẽ phần riêng của bí cảnh (T28): rương, linh quả, trăng máu, phiến đá, khe lửa, nước dâng, bọt khí, bụi trong hang.
import { TRAP_FLAT } from '../core/bay';
import { secretRun, type FireVent, type SecretRun } from '../core/bi-canh-goi';
import { VENT_BURN } from '../core/bi-canh-luat';
import { reducedMotion } from '../core/env';
import { TAU, clamp, mixRgb } from '../core/math';
import { game } from '../core/state';
import { world } from '../core/world';
import type { SecretRule } from '../data/bi-canh';
import { EMBER_SEC } from '../data/bi-canh-moi';
import type { Point } from '../types';
import { KieuDenLua, net } from './net';
import { drawSecretHoaThan } from './bi-canh-hoa-than';
import { DEPTH_TOP, PAD_X, PAD_Y, UNIT, cam, drawSprite, gLow, gfx, hasWebGL, scene, toPxX, toPxY, viewH, viewW } from './view';

type See = (o: Point, m?: number) => boolean;
type Rule<K extends SecretRule['k']> = Extract<SecretRule, { k: K }>;

const spot = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Rương giữa sân khi đã qua */
function drawChest(r: SecretRun) {
  const s = world.zone?.spots.find((q) => q.id === 'ruong');
  if (!s) {
    return;
  }
  const pulse = 0.6 + 0.4 * Math.sin(game.t * 3);
  if (net.bat()) {
    net.tran(s.x, s.y + 2, s.r, 0.42, {
      el: '#f4d873',
      alpha: r.chestOpen ? 0.25 : 0.74 * pulse,
      kieu: 0.65,
      det: 0.66,
    });
    if (!r.chestOpen) {
      net.denLua(KieuDenLua.MAN_CONG, s.x, s.y - 22, 0, s.r * 0.85, 28, s.x * 0.04, 0.85 * pulse, 0.7, '#f4d873', 0.65);
    }
  } else {
    gfx.glow(s.x, s.y - 8, 40, '#f4d873', r.chestOpen ? 0.15 : 0.35 * pulse);
    gfx.ring(0, '#f4d873', s.x, s.y + 2, s.r, s.r * 0.5, 2, r.chestOpen ? 0.2 : 0.7 * pulse);
  }
  drawSprite('p/vchest', s.x, s.y, { s: 1.1, a: r.chestOpen ? 0.6 : 1 });
  if (!r.chestOpen && !net.bat()) {
    drawSprite('glow', s.x, s.y - 10, { s: 0.3, t: '#f4d873', a: 0.6 * pulse, add: 1, d: DEPTH_TOP + 50 });
  }
}

/** Linh quả lơ lửng trên bệ rễ; còn yêu vật thì dây quấn quanh, chưa hái được */
function drawFruits(r: SecretRun, l: Rule<'qua'>, see: See, T: number) {
  const bound = game.foes.some((e) => e.secret && !e.dead);
  l.at.forEach(([x, y], i) => {
    if (r.qua[i] || !see({ x, y }, 90)) {
      return;
    }
    const up = 20 + (reducedMotion ? 0 : Math.sin(T * 2 + i) * 3);
    const c = bound ? '#7fae5a' : '#ffb0c8';
    if (net.bat()) {
      net.tran(x, y, 26, 0.4, {
        el: c,
        alpha: bound ? 0.5 : 0.74 + 0.18 * Math.sin(T * 3 + i),
        kieu: bound ? 0.35 : 0.75,
        det: 0.66,
      });
      net.denLua(KieuDenLua.DEN, x, y, up, bound ? 18 : 30, bound ? 18 : 30, i, bound ? 0.6 : 1.05, 0.7, c, bound ? 0.36 : 0.65);
    } else {
      gfx.ell(0, bound ? '#2c4a26' : '#7a3a52', x, y, 24, 15, 0.32);
      gfx.ring(0, c, x, y, 24, 15, 2, bound ? 0.5 : 0.65 + 0.25 * Math.sin(T * 3 + i));
      gfx.glow(x, y, bound ? 14 : 26, c, bound ? 0.2 : 0.45, up);
    }
    drawSprite('sh', x, y, { d: 20, a: 0.4, s: 0.5 });
    drawSprite('bc/qua', x, y, { z: up, lit: 1, a: bound ? 0.75 : 1 });
    gfx.light(x, y - 12, bound ? 40 : 78, c, bound ? 0.8 : 1.6);
    if (bound) {
      for (let k = 0; k < 5; k++) {
        const q = T * 0.7 + (k * TAU) / 5;
        gfx.ell(1, '#5f8f42', x + Math.cos(q) * 12, y - (up + 4) / UNIT + Math.sin(q) * 6, 2.2, 1.8, 0.85);
      }
    }
  });
}

let moonK = 0;
let lastAmb = -1;

/** Trời và vũng nước đỏ dần theo từng bậc trăng */
function drawMoon(r: SecretRun, T: number, dt: number) {
  const z = world.zone!;
  const want = r.phase === 'thang' ? 0 : clamp((r.def.timeSec - r.t) / r.def.timeSec, 0, 1);
  moonK += (want - moonK) * Math.min(1, dt * 1.2);
  const amb = mixRgb(z.amb ?? 0xffffff, 0xe06a6a, moonK * 0.75);
  if (amb !== lastAmb && hasWebGL) {
    lastAmb = amb;
    scene.lights.setAmbientColor(amb);
  }
  const beat = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(T * (1.2 + r.trang * 0.8));
  gfx.glow(480, 350, 62 + 26 * moonK, '#ff5a52', 0.26 + 0.2 * moonK + 0.08 * beat);
  gfx.light(480, 340, 210, '#ff6a5a', 1 + 1.4 * moonK);
  gfx.ring(0, '#ff8a80', 480, 350, 46 + 8 * beat, (46 + 8 * beat) * 0.6, 1.5, 0.25 + 0.3 * moonK);
}

/** Phiến đá tắt bẫy: sáng khi giẫm được, mờ khi đang nghỉ, vòng cung chỉ giờ còn lại */
function drawSlabs(r: SecretRun, l: Rule<'cat'>, see: See, T: number) {
  l.phien.forEach(([x, y], i) => {
    if (!see({ x, y }, 60)) {
      return;
    }
    const rest = r.phien[i];
    const ready = rest <= 0 && r.tat <= 0;
    const c = ready ? '#ffd873' : '#9a8a68';
    if (net.bat()) {
      net.tran(x, y, 26, 0.4, {
        el: c,
        alpha: ready ? 0.76 + 0.18 * Math.sin(T * 3) : 0.38,
        kieu: ready ? 0.7 : 0.28,
        det: 0.68,
      });
      if (ready) {
        net.denLua(KieuDenLua.MAN_CONG, x, y - 14, 0, 22, 18, i, 0.78, 0.6, c, 0.52);
      }
    } else {
      gfx.ell(0, ready ? '#8a6a2a' : '#4a4030', x, y, 25, 18, 0.35);
      gfx.ring(0, c, x, y, 25, 18, 2.5, ready ? 0.75 + 0.2 * Math.sin(T * 3) : 0.4);
      if (ready) {
        gfx.glow(x, y, 30, c, 0.3 + 0.1 * Math.sin(T * 3));
      }
    }
    if (ready) {
      gfx.light(x, y - 4, 60, c, 1.4);
      return;
    }
    const k = clamp(rest / l.nghi, 0, 1);
    for (let j = 0; j < 12 * (1 - k); j++) {
      const q = -Math.PI / 2 + (j * TAU) / 12;
      gfx.ell(0, '#ffd873', x + Math.cos(q) * 20, y + Math.sin(q) * 14, 1.8, 1.4, 0.8);
    }
  });
  if (r.tat > 0) {
    // hố lặng: nắp cát phẳng, vòng xanh yếu dần theo giờ
    for (const [x, y, q] of l.ho) {
      gfx.ell(0, '#e0c088', x, y, q * 0.95, q * 0.95 * TRAP_FLAT, 0.42);
      gfx.ring(0, '#9be28a', x, y, q, q * TRAP_FLAT, 2, 0.25 + 0.5 * (r.tat / l.tat));
    }
  }
}

/** Một khe: vạch đỏ sáng dần, rồi cả hàng cột lửa bùng lên */
function drawVent(v: FireVent, l: Rule<'lua'>, see: See, T: number) {
  const len = Math.hypot(v.x1 - v.x0, v.y1 - v.y0);
  const ux = (v.x1 - v.x0) / len;
  const uy = (v.y1 - v.y0) / len;
  const k = clamp(v.t / l.bao, 0, 1);
  const burn = v.t - l.bao;
  const n = Math.floor(len / 26);
  if (burn < 0) {
    const w = 3 + 9 * k;
    gfx.line(0, '#d8301c', v.x0, v.y0, v.x1, v.y1, w * 2.6, 0.22 + 0.2 * k);
    gfx.line(0, '#ff7a3a', v.x0, v.y0, v.x1, v.y1, w, 0.35 + 0.4 * k);
    for (let i = 0; i <= n; i += 2) {
      const x = v.x0 + ux * i * 26;
      const y = v.y0 + uy * i * 26;
      if (see({ x, y }, 40) && !reducedMotion) {
        const c = (T * 1.7 + spot(i, v.x0)) % 1;
        drawSprite('cham', x + (spot(i, 5) - 0.5) * 18, y, { z: c * 26 * k, s: 0.7, a: (1 - c) * k, t: '#ffb357', add: 1 });
      }
    }
    return;
  }
  const up = Math.sin(clamp(burn / VENT_BURN, 0, 1) * Math.PI);
  gfx.line(0, '#ffb35c', v.x0, v.y0, v.x1, v.y1, 26 * up, 0.5);
  for (let i = 0; i <= n; i++) {
    const x = v.x0 + ux * i * 26;
    const y = v.y0 + uy * i * 26;
    if (!see({ x, y }, 90)) {
      continue;
    }
    const f = Math.floor(T * 14 + i) % 2;
    drawSprite('bu/hoa/' + f, x, y + 2, { r: -Math.PI / 2, s: (0.7 + 0.35 * spot(i, 9)) * up, a: 0.95, d: 101 + toPxY(y) });
    if (i % 3 === 0) {
      gfx.glow(x, y, 26, '#ff7a2c', 0.4 * up, 16);
    }
    if (i % 5 === 0) {
      gfx.light(x, y - 10, 70, '#ff8a3c', 1.8 * up);
    }
  }
}

/** Nước dâng: ngoài vòng là màng nước xiết, mép có hai lượt bọt sóng chạy vào */
function drawTide(T: number) {
  const w = game.trieu;
  if (!w) {
    return;
  }
  const oval = (q: number, rev = false) => {
    const out: Point[] = [];
    for (let i = 0; i <= 48; i++) {
      const a = ((rev ? 48 - i : i) * TAU) / 48;
      const wob = reducedMotion ? 0 : Math.sin(a * 7 + T * 1.6) * 3 + Math.sin(a * 4 - T * 1.1) * 3;
      out.push({ x: toPxX(w.x + Math.cos(a) * (q + wob)), y: toPxY(w.y + Math.sin(a) * (q + wob) * TRAP_FLAT) });
    }
    return out;
  };
  gLow.fillStyle(0x1f6fa8, 0.42);
  gLow.fillPoints([...oval(560), ...oval(w.r, true)], true);
  gLow.fillStyle(0x7fd8f4, 0.2);
  gLow.fillPoints([...oval(w.r + 22), ...oval(w.r, true)], true);
  gLow.lineStyle(2.5, 0xd8f8ff, 0.8);
  gLow.strokePoints(oval(w.r), true);
  for (let j = 0; j < 2; j++) {
    const k = reducedMotion ? 0.5 : (T * 0.28 + j / 2) % 1;
    gLow.lineStyle(1.5, 0xbfeefc, 0.45 * (1 - k));
    gLow.strokePoints(oval(w.r + 60 - 56 * k), true);
  }
}

function drawBubbles(r: SecretRun, see: See, T: number) {
  for (const b of r.bot) {
    if (!see(b, 60)) {
      continue;
    }
    const a = clamp(b.t * 2, 0, 1) * clamp((b.l - b.t) * 2, 0, 1);
    const wob = reducedMotion ? 0 : Math.sin(T * 5 + b.x);
    const y = b.y - 12;
    gfx.ell(0, '#0c2c40', b.x, b.y, 9, 5, 0.3 * a);
    gfx.ell(1, '#a8ecff', b.x, y, 10 + wob * 0.6, 10 - wob * 0.6, 0.3 * a);
    gfx.ring(1, '#e4fbff', b.x, y, 10 + wob * 0.6, 10 - wob * 0.6, 1.8, 0.9 * a);
    gfx.ell(1, '#ffffff', b.x - 3.6, y - 3.8, 2.4, 1.8, 0.9 * a);
    gfx.glow(b.x, y, 20, '#9fe8ff', 0.35 * a);
    gfx.light(b.x, y, 44, '#9fe8ff', 0.9 * a);
  }
}

/** Dấu theo trùm: vòng đếm giờ hợp lại của Hỏa Linh, bóng ảo của Ảnh Long */
function drawBossMarks(T: number) {
  for (const e of game.foes) {
    if (e.dead || !e.secret) {
      continue;
    }
    if (e.tach === 2) {
      const k = clamp((e.phaT ?? 0) / EMBER_SEC, 0, 1);
      gfx.ell(0, '#ff6a2a', e.x, e.y, 52, 36, 0.14 + 0.1 * Math.sin(T * 6));
      gfx.ring(0, '#ffb35c', e.x, e.y, 52 * k, 36 * k, 3, 0.8);
      gfx.ring(0, '#ff6a2a', e.x, e.y, 52, 36, 1.5, 0.6);
      gfx.glow(e.x, e.y - 10, 20 + 26 * (1 - k), '#ff7a2c', 0.35 + 0.3 * (1 - k));
    } else if (e.loai === 'anh_long' && e.pha === 'mo') {
      // hai bóng ảo đứng quanh người, chỉ để đánh lừa mắt
      const p = game.p;
      for (let j = 1; j < 3; j++) {
        const q = Math.atan2(e.y - p.y, e.x - p.x) + (j * TAU) / 3;
        const d = Math.max(90, Math.hypot(e.x - p.x, e.y - p.y));
        const x = p.x + Math.cos(q) * d;
        const y = p.y + Math.sin(q) * d * 0.8;
        drawSprite('b/thuong_long/' + (Math.floor(T * 2 + j) % 2 ? 0 : 1), x, y + 6, {
          fx: p.x < x,
          s: 0.6,
          a: 0.16 + 0.06 * Math.sin(T * 5 + j * 2),
          t: '#b48cff',
        });
      }
    }
  }
}

/** Bụi, tàn lửa, bọt nhỏ bay trong lòng hang, đốm sáng dưới tán lá: mỗi nơi một kiểu */
const AIR: Record<SecretRule['k'], { t: string; n: number; vx: number; vy: number; s: number; add: number; a: number }> = {
  qua: { t: '#c8f08a', n: 26, vx: 5, vy: -5, s: 0.5, add: 1, a: 0.7 },
  trang: { t: '#ff8a80', n: 30, vx: 8, vy: -9, s: 0.5, add: 1, a: 0.7 },
  cat: { t: '#e8c98c', n: 34, vx: 10, vy: 9, s: 0.4, add: 0, a: 0.55 },
  lua: { t: '#ffa04e', n: 44, vx: 4, vy: -26, s: 0.55, add: 1, a: 0.85 },
  trieu: { t: '#c8f4ff', n: 34, vx: 3, vy: -20, s: 0.5, add: 0, a: 0.6 },
  xuong: { t: '#a8dcf0', n: 26, vx: 4, vy: -7, s: 0.45, add: 1, a: 0.6 },
  nam_cham: { t: '#ffd088', n: 30, vx: 6, vy: -14, s: 0.5, add: 1, a: 0.75 },
  nghieng_khoang: { t: '#8ce0ff', n: 30, vx: 12, vy: -6, s: 0.45, add: 1, a: 0.65 },
  den_tuy: { t: '#a8f4d4', n: 28, vx: 4, vy: -10, s: 0.5, add: 1, a: 0.7 },
  du_anh_loi: { t: '#c8a8ff', n: 32, vx: 6, vy: -18, s: 0.5, add: 1, a: 0.8 },
};

function drawAir(k: SecretRule['k'], T: number) {
  if (reducedMotion || net.bat()) {
    return;
  }
  const A = AIR[k];
  for (let i = 0; i < A.n; i++) {
    const z = 0.7 + (i % 3) * 0.35;
    const wrap = (v: number, m: number) => ((v % m) + m) % m;
    const x = wrap(i * 97.3 * 3 + T * A.vx * z + Math.sin(T * 0.9 + i) * 10 - cam.sx * (0.7 + z * 0.15), viewW + 20) - 10;
    const y = wrap(i * 97.3 * 5 + T * A.vy * z - cam.sy * (0.7 + z * 0.15), viewH + 20) - 10;
    drawSprite('cham', (x + cam.sx - PAD_X) / UNIT, (y + cam.sy - PAD_Y) / UNIT, {
      s: A.s * z,
      t: A.t,
      a: A.a * (0.45 + 0.55 * Math.sin(T * 2.2 + i * 1.7) ** 2),
      add: A.add,
      d: DEPTH_TOP + 300,
    });
  }
}

/** Gọi mỗi khung khi đang ở thế giới, trước lúc vẽ quái và nhân vật */
export function drawSecret(see: See, T: number, dt: number) {
  const r = secretRun();
  if (!r) {
    moonK = 0;
    lastAmb = -1;
    return;
  }
  const l = r.def.luat;
  if (l?.k === 'qua') drawFruits(r, l, see, T);
  else if (l?.k === 'trang') drawMoon(r, T, dt);
  else if (l?.k === 'cat') drawSlabs(r, l, see, T);
  else if (l?.k === 'lua') r.khe.forEach((v) => drawVent(v, l, see, T));
  else if (l?.k === 'trieu') {
    drawTide(T);
    drawBubbles(r, see, T);
  } else if (l && (l.k === 'nam_cham' || l.k === 'nghieng_khoang' || l.k === 'den_tuy' || l.k === 'du_anh_loi')) {
    drawSecretHoaThan(l, see, T);
  }
  drawBossMarks(T);
  if (l) {
    drawAir(l.k, T);
  }
  if (r.phase === 'thang') {
    drawChest(r);
  }
}
