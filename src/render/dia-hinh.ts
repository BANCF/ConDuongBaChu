// Vẽ địa hình sống của khu (T24): bọt vũng độc, cát lún xoáy, lốc cát, cột gió (T49), và vòng sáng Truyền Tống Trận. Nền tĩnh đã vẽ sẵn trong ảnh khu.
import type { Point, TerrainTrap, WindColumn } from '../types';
import { TRAP_FLAT, trapPos } from '../core/bay';
import { GIO_CAO, GIO_FLAT, GIO_R, gioCao } from '../core/cot-gio';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { TRAN_R, nearTran } from '../core/truyen-tong';
import { world } from '../core/world';
import { TAU } from '../core/math';
import { net } from './net';
import { veCongKhuNet } from './net/nhip';
import { veDaiTran } from './tran-dich';
import { drawSprite, gfx } from './view';

type See = (o: Point, m?: number) => boolean;

/** Số giả ngẫu nhiên đứng yên theo chỗ, để bọt không nhảy lung tung giữa các khung */
const spot = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function drawPoison(b: TerrainTrap, T: number, still: boolean): void {
  const pulse = still ? 0.5 : 0.5 + 0.5 * Math.sin(T * 1.6 + b.x);
  gfx.ell(0, '#9a5cd0', b.x, b.y, b.r * 0.94, b.r * TRAP_FLAT * 0.94, 0.1 + 0.05 * pulse);
  gfx.ring(0, '#c78cf0', b.x, b.y, b.r, b.r * TRAP_FLAT, 1.5, 0.28 + 0.14 * pulse);
  if (still) {
    return;
  }
  for (let i = 0; i < 9; i++) {
    const c = (T * (0.35 + 0.25 * spot(i, b.x)) + spot(i, b.y)) % 1;
    const n = Math.floor(T * (0.35 + 0.25 * spot(i, b.x)) + spot(i, b.y));
    const a = spot(i + n, b.x) * TAU;
    const d = Math.sqrt(spot(i + n, b.y)) * b.r * 0.84;
    const x = b.x + Math.cos(a) * d;
    const y = b.y + Math.sin(a) * d * TRAP_FLAT;
    // bọt phồng lên rồi vỡ, hơi độc bay lên
    if (c < 0.6) {
      gfx.ell(0, '#c78cf0', x, y, 1 + c * 5, 0.8 + c * 3.8, 0.55);
      gfx.ell(0, '#efd6ff', x - 0.8, y - 0.8, 0.6 + c * 1.6, 0.5 + c, 0.7);
    } else {
      const k = (c - 0.6) / 0.4;
      gfx.ring(0, '#c78cf0', x, y, 3.6 + k * 5, 2.6 + k * 3.6, 1, 0.5 * (1 - k));
      gfx.glow(x, y - 8 - k * 16, 10 + k * 7, '#a060d8', 0.2 * (1 - k));
    }
  }
}

function drawQuicksand(b: TerrainTrap, T: number, still: boolean): void {
  gfx.ring(0, '#ffe2a0', b.x, b.y, b.r, b.r * TRAP_FLAT, 1.5, 0.3);
  for (let i = 0; i < 4; i++) {
    const k = still ? (i + 0.5) / 4 : 1 - ((T * 0.32 + i / 4) % 1);
    gfx.ring(0, '#8a5c30', b.x, b.y, b.r * k, b.r * TRAP_FLAT * k, 2, 0.42 * (1 - Math.abs(k - 0.5)));
  }
  gfx.ell(0, '#5a3a20', b.x, b.y, 5, 3.4, 0.5);
}

/** Hố cát nuốt người ở Sa Táng Địa Cung: xoáy nhanh hơn cát lún, viền đỏ để thấy mà tránh */
function drawPit(b: TerrainTrap, T: number, still: boolean): void {
  gfx.ell(0, '#6a4622', b.x, b.y, b.r * 0.96, b.r * TRAP_FLAT * 0.96, 0.3);
  drawQuicksand(b, T * 2.2, still);
  gfx.ring(0, '#e8703a', b.x, b.y, b.r, b.r * TRAP_FLAT, 2, still ? 0.6 : 0.5 + 0.2 * Math.sin(T * 3 + b.x));
}

function drawWhirl(b0: TerrainTrap, T: number, still: boolean): void {
  const b = { ...trapPos(b0), r: b0.r };
  // trong Vấn Tâm Tháp là gió, ngoài Hoàng Sa là lốc cát
  const [dat, dam, nhat] = world.zone?.thap ? ['#7fe0c4', '#8fe8d0', '#eafff6'] : ['#d8a860', '#e8c07c', '#fff0c8'];
  gfx.ell(0, dat, b.x, b.y, b.r, b.r * TRAP_FLAT, 0.16);
  if (world.zone?.thap) {
    gfx.ring(0, nhat, b.x, b.y, b.r, b.r * TRAP_FLAT, 1.5, 0.5);
    gfx.light(b.x, b.y - 20, 70, dat, 0.9);
  }
  for (let i = 0; i < 26; i++) {
    const h = i / 26;
    const a = (still ? 0 : T * 7) + i * 0.9;
    const w = b.r * (0.24 + 0.76 * h);
    drawSprite('cham', b.x + Math.cos(a) * w, b.y + Math.sin(a) * w * 0.4, {
      z: h * 78,
      s: 0.7 + h * 1.1,
      a: 0.62 - h * 0.3,
      t: i % 3 ? dam : nhat,
    });
  }
}

/** Tơ nhện Thù Mẫu nhả ra: mười nan, ba vòng, tan dần lúc sắp hết */
function drawWeb(b: TerrainTrap, left: number): void {
  const a = 0.75 * Math.min(1, left);
  gfx.ell(0, '#d8d0e8', b.x, b.y, b.r, b.r * TRAP_FLAT, 0.12 * Math.min(1, left));
  for (let i = 0; i < 10; i++) {
    const q = (i * TAU) / 10 + b.x;
    const c = Math.cos(q) * b.r;
    const s = Math.sin(q) * b.r * TRAP_FLAT;
    gfx.line(0, '#eee8fa', b.x, b.y, b.x + c, b.y + s, 1, a);
    const n = q + TAU / 10;
    for (const k of [0.36, 0.64, 0.92]) {
      const x = b.x + Math.cos(n) * b.r * k;
      const y = b.y + Math.sin(n) * b.r * TRAP_FLAT * k;
      gfx.line(0, '#eee8fa', b.x + c * k, b.y + s * k, x, y, 1, a * 0.8);
    }
  }
}

/** Lưới vẽ sẵn trên nền: chỉ thêm viền mờ và vài chỗ óng lên cho dễ thấy */
function drawOldWeb(b: TerrainTrap, T: number, still: boolean): void {
  gfx.ring(0, '#f0eafc', b.x, b.y, b.r, b.r * TRAP_FLAT, 1.5, 0.3);
  for (let i = 0; i < 4 && !still; i++) {
    const k = Math.sin(T * 1.3 + i * 1.7 + b.x);
    if (k > 0.6) {
      const q = spot(i, b.y) * TAU;
      const d = b.r * (0.3 + 0.6 * spot(i, b.x));
      gfx.glow(b.x + Math.cos(q) * d, b.y + Math.sin(q) * d * TRAP_FLAT, 5, '#ffffff', (k - 0.6) * 1.4);
    }
  }
}

const LUA = ['#fff2b0', '#ffc24a', '#ff8a2c', '#e0481c', '#8a2418'];
/** Đất cháy: mép đỏ để biết đứng đâu là bỏng, lưỡi lửa liếm lên rồi tắt thành khói */
function drawFlame(b: TerrainTrap, T: number, still: boolean): void {
  gfx.ell(0, '#ff6a2a', b.x, b.y, b.r, b.r * TRAP_FLAT, 0.2 + (still ? 0 : 0.06 * Math.sin(T * 5 + b.x)));
  gfx.ring(0, '#ff9a4a', b.x, b.y, b.r, b.r * TRAP_FLAT, 1.5, 0.55);
  gfx.glow(b.x, b.y, b.r * 0.9, '#ff8a3c', 0.24);
  const n = Math.round(b.r / 3);
  for (let i = 0; i < n; i++) {
    const v = 0.9 + 0.7 * spot(i, b.y);
    const t = still ? spot(i, 5) : T * v + spot(i, b.x);
    const k = t % 1;
    // mỗi lần bùng lại thì nhảy sang chỗ khác
    const l = Math.floor(t);
    const a = spot(i + l * 7, b.x) * TAU;
    const d = Math.sqrt(spot(i + l * 3, b.y)) * b.r * 0.9;
    drawSprite('cham', b.x + Math.cos(a) * d + (still ? 0 : Math.sin(T * 9 + i) * 1.2), b.y + Math.sin(a) * d * TRAP_FLAT, {
      z: k * 20,
      s: 1.5 * (1 - k * 0.65),
      a: 0.95 * (1 - k * k),
      t: LUA[Math.min(4, Math.floor(k * 5))],
    });
  }
}

/** Cột gió: vòng xoáy dưới chân, từng dải gió trắng cuộn lên cao, mũi tên nhỏ chỉ hướng sẽ bay tới */
function drawWind(g: WindColumn, T: number, still: boolean): void {
  const { x, y } = g;
  const a = Math.atan2(g.toi[1] - y, g.toi[0] - x);
  const R = GIO_R;
  gfx.ell(0, '#dff4ff', x, y, R, R * GIO_FLAT, 0.16);
  for (let i = 0; i < 3; i++) {
    const k = still ? (i + 1) / 3 : 1 - ((T * 0.7 + i / 3) % 1);
    gfx.ring(0, '#ffffff', x, y, R * k, R * GIO_FLAT * k, 1.5, 0.5 * (1 - Math.abs(k - 0.6)));
  }
  gfx.light(x, y - 26, 74, '#cfeaff', world.zone?.amb !== undefined ? 0.8 : 0.3);
  // sáu dải gió xoắn quanh cột: đầu dải to và trắng, đuôi nhỏ dần rồi tan, càng lên cao càng thắt lại
  for (let j = 0; j < 6; j++) {
    const h0 = still ? 0.35 + j * 0.1 : (T * 0.55 + j / 6) % 1.25;
    const q0 = j * 2.3 + (still ? 0 : T * 5.6);
    for (let i = 0; i < 16; i++) {
      const h = h0 - i * 0.016;
      if (h < 0 || h > 1) {
        continue;
      }
      const q = q0 - i * 0.17;
      const w = R * (0.96 - 0.42 * h);
      drawSprite('cham', x + Math.cos(q) * w, y + Math.sin(q) * w * 0.44, {
        z: h * 92,
        s: 2 - i * 0.1,
        a: (0.8 - i * 0.045) * Math.min(1, h * 6) * Math.min(1, (1 - h) * 3),
        t: j % 2 ? '#ffffff' : '#c4e8ff',
      });
    }
  }
  // ba mũi tên chạy dần ra xa theo hướng bay
  for (let i = 0; i < 3; i++) {
    const k = still ? i / 3 : (T * 0.8 + i / 3) % 1;
    const d = R + 5 + k * 22;
    const [mx, my] = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.86];
    for (const s of [-1, 1]) {
      const b = a + s * 2.5;
      gfx.line(0, '#ffffff', mx, my, mx + Math.cos(b) * 7, my + Math.sin(b) * 7 * 0.86, 2, 0.75 * Math.sin(k * Math.PI));
    }
  }
}

/** Đang bay: gió cuốn quanh chân người, vẽ theo độ cao lúc này */
function drawFlight(T: number): void {
  const p = game.p;
  const z = gioCao() * GIO_CAO;
  for (let i = 0; i < 22; i++) {
    const h = i / 22;
    const q = T * 9 + i * 0.8;
    const w = 15 - h * 7;
    drawSprite('cham', p.x + Math.cos(q) * w, p.y + Math.sin(q) * w * 0.4, {
      z: z * (0.25 + 0.75 * h),
      s: 0.8 + h * 0.7,
      a: 0.25 + 0.5 * h,
      t: i % 3 ? '#cfeaff' : '#ffffff',
      add: 1,
    });
  }
}

/** Vòng trận: khắc phù mờ khi chưa mở, sáng xanh và xoay chậm khi đã nhớ */
function drawTran(at: Point, on: boolean, T: number, still: boolean): void {
  const lit = game.tranLit !== undefined ? Math.max(0, 1 - (game.t - game.tranLit) / 1.4) : 0;
  const dung = on ? Math.max(lit, nearTran() ? 0.35 : 0) : 0;
  const coDai = veDaiTran('dai/tran_dich', at.x, at.y, TRAN_R, !on, dung, T);
  if (coDai || net.bat()) {
    if (!coDai) {
      veCongKhuNet(at.x, at.y, TRAN_R, !on, dung, T, still);
    }
    if (on) {
      gfx.light(at.x, at.y - 6, 84, 0x7ae3ff, world.zone?.amb !== undefined ? 0.7 : 0.4);
    }
    return;
  }
  const c = on ? '#7ae3ff' : '#c8d2d8';
  const a = on ? 0.62 + (still ? 0 : 0.2 * Math.sin(T * 2.4)) : 0.24;
  const F = 0.72;
  gfx.ell(0, on ? '#2f7fa8' : '#4a5058', at.x, at.y, TRAN_R, TRAN_R * F, on ? 0.26 : 0.2);
  gfx.ring(0, c, at.x, at.y, TRAN_R, TRAN_R * F, 2.5, a);
  gfx.ring(0, c, at.x, at.y, TRAN_R * 0.74, TRAN_R * 0.74 * F, 1.5, a * 0.8);
  gfx.ring(0, c, at.x, at.y, TRAN_R * 0.34, TRAN_R * 0.34 * F, 1.5, a * 0.9);
  // tám nét phù giữa hai vòng, xoay khi trận đã mở
  const spin = on && !still ? T * 0.35 : 0;
  for (let i = 0; i < 8; i++) {
    const q = spin + (i * TAU) / 8;
    const x = Math.cos(q);
    const y = Math.sin(q) * F;
    gfx.line(
      0,
      c,
      at.x + x * TRAN_R * 0.4,
      at.y + y * TRAN_R * 0.4,
      at.x + x * TRAN_R * 0.7,
      at.y + y * TRAN_R * 0.7,
      1.5,
      a * 0.75,
    );
    gfx.ell(0, c, at.x + x * TRAN_R * 0.87, at.y + y * TRAN_R * 0.87, 2.2, 1.6, a);
  }
  if (!on) {
    return;
  }
  gfx.light(at.x, at.y - 6, 84, 0x7ae3ff, world.zone?.amb !== undefined ? 0.7 : 0.4);
  gfx.glow(at.x, at.y, 30 + 40 * lit, '#7ae3ff', 0.2 + 0.4 * lit);
  if (still) {
    return;
  }
  // hạt sáng bay lên từ vòng ngoài, dày hơn khi có người đứng trong trận
  const n = nearTran() ? 14 : 7;
  for (let i = 0; i < n; i++) {
    const k = (T * 0.5 + spot(i, 3)) % 1;
    const q = spot(i, 7) * TAU + T * 0.5;
    drawSprite('cham', at.x + Math.cos(q) * TRAN_R * 0.86, at.y + Math.sin(q) * TRAN_R * 0.86 * F, {
      z: k * 46,
      s: 0.55,
      a: (1 - k) * 0.85,
      t: '#b8f2ff',
      add: 1,
    });
  }
}

export function drawTerrain(see: See, T: number, still: boolean): void {
  const z = world.zone;
  if (!z || game.mode !== 'world') {
    return;
  }
  for (const b of z.bay ?? []) {
    if (!see(b, 120)) {
      continue;
    }
    if (b.k === 'doc') drawPoison(b, T, still);
    else if (b.k === 'lun') drawQuicksand(b, T, still);
    else if (b.k === 'loc') drawWhirl(b, T, still);
    else if (b.k === 'to') drawOldWeb(b, T, still);
    else drawFlame(b, T, still);
  }
  for (const b of game.bayTam ?? []) {
    if (b.het <= game.t || !see(b, 230)) continue;
    if (b.k === 'ho') drawPit(b, T, still);
    else if (b.k === 'to') drawWeb(b, b.het - game.t);
    else if (b.k === 'doc') drawPoison(b, T, still);
    else if (b.k === 'loc') drawWhirl(b, T, still);
    else drawFlame(b, T, still);
  }
  for (const g of z.gio ?? []) {
    if (see(g, 120)) drawWind(g, T, still);
  }
  if (game.gio) drawFlight(T);
  if (z.tran && see(z.tran, 120)) {
    drawTran(z.tran, prog.tran.includes(z.id), T, still);
  }
}
