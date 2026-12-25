// Vùng báo đòn dưới đất (T66, docs/72): nền đỏ sẫm, mép sáng dịu, sóng cam lan theo thời gian báo. Hình vẽ ra trùng đúng vùng bị trúng.
import { TAU } from '../core/math';
import { reducedMotion } from '../core/env';
import { game } from '../core/state';
import type { Point } from '../types';
import { UNIT, gLow, toPxX, toPxY } from './view';

const NEN = 0xa31218;
const LUA = 0xff5a2e;
const VIEN = 0xffd2ac;

const T = () => (reducedMotion ? 0 : game.t);

/** Ba nét chồng nhau: quầng rộng mờ, quầng hẹp, nét sáng */
const NET: [number, number, number][] = [
  [8, LUA, 0.12],
  [4.5, LUA, 0.26],
  [1.6, VIEN, 0.95],
];

function vienKin(pts: Point[], k: number): void {
  for (const [w, c, a] of NET) {
    gLow.lineStyle(w, c, a * (0.7 + 0.3 * k));
    gLow.strokePoints(pts, true);
  }
}

function nenKin(pts: Point[], k: number): void {
  gLow.fillStyle(NEN, 0.2 + 0.14 * k);
  gLow.fillPoints(pts, true);
}

function lanKin(pts: Point[]): void {
  gLow.fillStyle(LUA, 0.24);
  gLow.fillPoints(pts, true);
}

const cung = (ox: number, oy: number, r: number, a0: number, a1: number, det = 1, nguoc = false, n = 28): Point[] => {
  const out: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const g = a0 + ((a1 - a0) * (nguoc ? n - i : i)) / n;
    out.push({ x: ox + Math.cos(g) * r, y: oy + Math.sin(g) * r * det });
  }
  return out;
};

/** Vạch nhọn chĩa vào tâm, xoay chậm quanh mép */
function vachQuanh(ox: number, oy: number, r: number, det: number, k: number): void {
  const n = Math.max(6, Math.round(r / 9));
  gLow.fillStyle(VIEN, 0.55 + 0.35 * k);
  for (let i = 0; i < n; i++) {
    const g = (i / n) * TAU + T() * 0.7;
    const q = (rr: number, d: number) => ({ x: ox + Math.cos(g + d) * rr, y: oy + Math.sin(g + d) * rr * det });
    const w = 3.2 / r;
    gLow.fillPoints([q(r - 1, -w), q(r - 1, w), q(r - 6.5, 0)], true);
  }
}

/** Vùng tròn (bầu dục dẹt `det`), k từ 0 tới 1 là đã báo bao lâu */
export function veVung(x: number, y: number, r: number, k: number, det = 0.75): void {
  const ox = toPxX(x);
  const oy = toPxY(y);
  const R = r * UNIT;
  const n = R > 60 ? 44 : 30;
  gLow.fillStyle(NEN, 0.18 + 0.14 * k);
  gLow.fillEllipse(ox, oy, R * 2, R * 2 * det, n);
  // mép trong sáng dần ra ngoài
  for (let i = 1; i < 6; i++) {
    gLow.lineStyle(R * 0.05 + 0.6, LUA, 0.2 * (1 - i / 6));
    gLow.strokeEllipse(ox, oy, 2 * R * (1 - i * 0.05), 2 * R * (1 - i * 0.05) * det, n);
  }
  gLow.fillStyle(LUA, 0.22);
  gLow.fillEllipse(ox, oy, R * 2 * k, R * 2 * k * det, n);
  gLow.lineStyle(2.4, 0xffa060, 0.75);
  gLow.strokeEllipse(ox, oy, R * 2 * k, R * 2 * k * det, n);
  for (const [w, c, a] of NET) {
    gLow.lineStyle(w, c, a * (0.7 + 0.3 * k));
    gLow.strokeEllipse(ox, oy, R * 2, R * 2 * det, n);
  }
  if (R > 22) {
    vachQuanh(ox, oy, R, det, k);
  }
}

/** Dải thẳng từ (x, y) theo góc a, nửa bề ngang hw: mũi tên chạy theo hướng đòn */
export function veDuong(x: number, y: number, a: number, len: number, hw: number, k: number, tu = 0): void {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const o = (l: number, w: number) => ({ x: toPxX(x + ca * l - sa * w), y: toPxY(y + sa * l + ca * w) });
  const hop = (l: number) => [o(tu, hw), o(l, hw), o(l + hw * 0.55, 0), o(l, -hw), o(tu, -hw)];
  const ngoai = hop(len - hw * 0.55);
  nenKin(ngoai, k);
  const di = tu + (len - tu) * k;
  if (di > tu + hw * 0.6) {
    lanKin(hop(di - hw * 0.55));
  }
  vienKin(ngoai, k);
  const buoc = Math.max(16, hw * 1.1);
  for (let l = tu + ((T() * 90) % buoc); l < len - hw * 0.7; l += buoc) {
    const sang = l < di;
    gLow.lineStyle(sang ? 3 : 2, sang ? VIEN : LUA, (sang ? 0.8 : 0.4) * Math.min(1, (l - tu) / buoc));
    gLow.strokePoints([o(l - hw * 0.34, hw * 0.56), o(l, 0), o(l - hw * 0.34, -hw * 0.56)], false);
  }
}

/** Quạt mở hai bên góc a, mỗi bên arc */
export function veQuat(x: number, y: number, r: number, a: number, arc: number, k: number): void {
  const ox = toPxX(x);
  const oy = toPxY(y);
  const R = r * UNIT;
  const tam = { x: ox, y: oy };
  const ngoai = [tam, ...cung(ox, oy, R, a - arc, a + arc)];
  nenKin(ngoai, k);
  for (let i = 1; i < 5; i++) {
    gLow.lineStyle(R * 0.045, LUA, 0.18 * (1 - i / 5));
    gLow.strokePoints(cung(ox, oy, R * (1 - i * 0.045), a - arc, a + arc), false);
  }
  lanKin([tam, ...cung(ox, oy, R * k, a - arc, a + arc)]);
  gLow.lineStyle(2.4, 0xffa060, 0.8);
  gLow.strokePoints(cung(ox, oy, R * k, a - arc, a + arc), false);
  vienKin(ngoai, k);
}

/** Vành từ bán kính trong tới ngoài, cung a0 tới a1; vao: sóng chạy từ ngoài vào trong */
export function veVanh(
  x: number,
  y: number,
  trong: number,
  ngoai: number,
  k: number,
  o: { a0?: number; a1?: number; det?: number; vao?: boolean } = {},
): void {
  const { a0 = 0, a1 = TAU, det = 1, vao = false } = o;
  const ox = toPxX(x);
  const oy = toPxY(y);
  const ro = ngoai * UNIT;
  const ri = trong * UNIT;
  const vong = (lon: number, nho: number) => [
    ...cung(ox, oy, lon, a0, a1, det, false, 44),
    ...cung(ox, oy, nho, a0, a1, det, true, 44),
  ];
  nenKin(vong(ro, ri), k);
  const di = vao ? ro - (ro - ri) * k : ri + (ro - ri) * k;
  lanKin(vao ? vong(ro, di) : vong(di, ri));
  gLow.lineStyle(2.4, 0xffa060, 0.8);
  gLow.strokePoints(cung(ox, oy, di, a0, a1, det, false, 44), false);
  if (a1 - a0 >= TAU) {
    for (const [w, c, a] of NET) {
      gLow.lineStyle(w, c, a * (0.7 + 0.3 * k));
      gLow.strokeEllipse(ox, oy, ro * 2, ro * 2 * det, 44);
      gLow.strokeEllipse(ox, oy, ri * 2, ri * 2 * det, 36);
    }
  } else {
    vienKin(vong(ro, ri), k);
  }
}
