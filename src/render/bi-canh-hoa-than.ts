// Vẽ bốn luật riêng của bí cảnh Tinh Không Cổ Chiến Trường (T97, docs/104): nét dày, viền sáng, lõi sáng hơn viền, không vẽ chữ, tối đa 40 lệnh vẽ mỗi luật.
import {
  DU_ANH_CHAY,
  NAM_CHAM_NO_R,
  htRuleState,
  type DenTuyState,
  type DuAnhLoiState,
  type NamChamState,
  type NghiengKhoangState,
} from '../core/bi-canh-luat-hoa-than';
import type { SecretRuleHoaThan } from '../data/bi-canh-hoa-than';
import { clamp } from '../core/math';
import type { Point } from '../types';
import { veVung } from './bao-don';
import { KieuDenLua, net } from './net';
import { gfx } from './view';

type See = (o: Point, m?: number) => boolean;
type RuleHt<K extends SecretRuleHoaThan['k']> = Extract<SecretRuleHoaThan, { k: K }>;

/** Vẽ vòng tròn nét dày viền sáng + lõi trắng sáng hơn viền (2 lệnh vẽ) */
function drawBrightRing(x: number, y: number, r: number, col: string, w: number, alpha: number, det = 0.72): void {
  if (net.bat()) {
    net.song(x, y, r, 0.3, { el: col, det, alpha, manh: 1.15 });
    return;
  }
  gfx.ring(0, col, x, y, r, r * det, w, alpha * 0.85);
  gfx.ring(0, '#ffffff', x, y, r * 0.96, r * det * 0.96, Math.max(1.5, w * 0.38), alpha);
}

/** Vẽ đoạn tia nét dày viền sáng + lõi trắng (2 lệnh vẽ) */
function drawBrightLine(x0: number, y0: number, x1: number, y1: number, col: string, w: number, alpha: number): void {
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, w * 0.55, { el: col, alpha });
    return;
  }
  gfx.line(1, col, x0, y0, x1, y1, w, alpha * 0.85);
  gfx.line(1, '#ffffff', x0, y0, x1, y1, Math.max(1.5, w * 0.36), alpha);
}

function drawNamCham(st: NamChamState, l: RuleHt<'nam_cham'>, see: See, T: number): void {
  const [tx, ty] = l.tam;
  const col = st.cuc === 1 ? '#e8d090' : '#ff8a4a';
  const pulse = 0.65 + 0.35 * Math.sin(T * 4);
  // 4 mép lò nóng (tối đa 12 lệnh)
  for (const [lx, ly, lr] of l.loNong) {
    if (!see({ x: lx, y: ly }, lr + 30)) {
      continue;
    }
    if (net.bat()) {
      net.tran(lx, ly, lr, 0.35, { el: '#ff7a3a', alpha: 0.7, kieu: 0.4, det: 0.72 });
    } else {
      gfx.ell(0, '#a82a14', lx, ly, lr, lr * 0.72, 0.25);
      drawBrightRing(lx, ly, lr, '#ff8a4a', 4, 0.82);
    }
  }
  // tâm cực từ (3 lệnh)
  if (net.bat()) {
    net.tran(tx, ty, 52, 0.4, { el: col, alpha: 0.78 * pulse, kieu: st.cuc === 1 ? 0.7 : 0.3, det: 0.72 });
  } else {
    drawBrightRing(tx, ty, 44 + 8 * pulse, col, 4.5, 0.88);
  }
  // pha báo trước 1,5 giây trước khi nổ đảo cực
  if (st.bao) {
    const k = clamp(1 - st.t / l.bao, 0, 1);
    veVung(tx, ty, NAM_CHAM_NO_R, k, 0.75);
    drawBrightRing(tx, ty, NAM_CHAM_NO_R * (0.4 + 0.6 * k), col, 5.5, 0.95, 0.75);
  }
}

const HUONG_XY: readonly [number, number][] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

function drawNghiengKhoang(st: NghiengKhoangState, l: RuleHt<'nghieng_khoang'>, see: See, T: number): void {
  const active = st.pha !== 'yen';
  // 4 cọc xích bám (tối đa 12 lệnh)
  for (const [cx, cy] of l.coc) {
    if (!see({ x: cx, y: cy }, l.bam + 20)) {
      continue;
    }
    const c = active ? '#78f0ff' : '#96c8e0';
    if (net.bat()) {
      net.tran(cx, cy, l.bam, 0.35, { el: c, alpha: active ? 0.85 : 0.45, kieu: 0.55, det: 0.72 });
    } else {
      drawBrightRing(cx, cy, l.bam, c, active ? 4.5 : 3, active ? 0.9 : 0.5);
    }
  }
  if (!active) {
    return;
  }
  // 4 vệt dòng sương chạy dọc hướng nghiêng (8 lệnh)
  const [vx, vy] = HUONG_XY[st.huong];
  const px = -vy;
  const py = vx;
  const k = st.pha === 'bao' ? clamp(1 - st.t / l.bao, 0, 1) : 1;
  const shift = ((T * 180) % 90) - 45;
  for (let i = -1; i <= 2; i++) {
    const off = (i - 0.5) * 110;
    const x0 = 480 + px * off - vx * (210 - shift);
    const y0 = 350 + py * off - vy * (150 - shift * 0.7);
    const x1 = x0 + vx * (150 + 60 * k);
    const y1 = y0 + vy * (110 + 45 * k);
    drawBrightLine(x0, y0, x1, y1, '#78d0ff', st.pha === 'nghieng' ? 6.5 : 4.5, 0.45 + 0.5 * k);
  }
}

function drawDenTuy(st: DenTuyState, l: RuleHt<'den_tuy'>, see: See, T: number): void {
  const pulse = 0.7 + 0.3 * Math.sin(T * 3.5);
  // 3 trụ đèn (tối đa 9 lệnh)
  l.den.forEach(([x, y], i) => {
    if (!see({ x, y }, l.am + 30)) {
      return;
    }
    const lit = i === st.dang;
    if (lit) {
      if (net.bat()) {
        net.tran(x, y, l.am, 0.4, { el: '#9af4c8', alpha: 0.65 * pulse, kieu: 0.6, det: 0.72 });
        net.denLua(KieuDenLua.DEN, x, y, 22, 26, 26, i, 1.0, 0.7, '#9af4c8', 0.75);
      } else {
        drawBrightRing(x, y, l.am, '#9af4c8', 4.5, 0.85 * pulse);
        gfx.glow(x, y - 10, 32, '#9af4c8', 0.45 * pulse);
      }
    } else {
      drawBrightRing(x, y, 24, '#5a8880', 2.5, 0.4);
    }
  });
  // báo trước 2,5 giây trước khi ngọn đèn nhảy sang trụ mới (4 lệnh)
  if (st.t <= l.bao) {
    const k = clamp(1 - st.t / l.bao, 0, 1);
    const [x0, y0] = l.den[st.dang];
    const [x1, y1] = l.den[st.sap];
    drawBrightLine(x0, y0 - 12, x1, y1 - 12, '#9af4c8', 4.5 + 3 * k, 0.5 + 0.5 * k);
    drawBrightRing(x1, y1, 24 + (l.am - 24) * k, '#9af4c8', 4.5, 0.6 + 0.4 * k);
  }
}

function drawDuAnhLoi(st: DuAnhLoiState, l: RuleHt<'du_anh_loi'>, see: See, T: number): void {
  const pulse = 0.7 + 0.3 * Math.sin(T * 5);
  // 3 trụ thu lôi (tối đa 9 lệnh)
  for (const tru of st.tru) {
    if (!see(tru, 50)) {
      continue;
    }
    if (tru.hoi <= 0) {
      drawBrightRing(tru.x, tru.y, 28, '#c8a8ff', 4.5, 0.88 * pulse);
      drawBrightLine(tru.x, tru.y - 34, tru.x, tru.y, '#c8a8ff', 5, 0.9);
    } else {
      const k = clamp(1 - tru.hoi / l.hoiTru, 0, 1);
      drawBrightRing(tru.x, tru.y, 22 * k + 6, '#6e6290', 2.2, 0.4);
    }
  }
  // tối đa 6 vòng báo / nổ dư ảnh sét (tối đa 18 lệnh)
  for (const o of st.no) {
    if (!see(o, o.r + 30)) {
      continue;
    }
    if (o.t < o.bao) {
      const k = clamp(o.t / o.bao, 0, 1);
      veVung(o.x, o.y, o.r, k, 0.75);
      drawBrightRing(o.x, o.y, o.r * (0.45 + 0.55 * k), o.duAnh ? '#d6b4ff' : '#a88cff', 5, 0.92, 0.75);
    } else {
      const a = clamp(1 - (o.t - o.bao) / DU_ANH_CHAY, 0, 1);
      if (net.bat()) {
        net.set(o.x, o.y - 110, o.x, o.y, 1 - a, { el: '#c8a8ff', day: 1.2, alpha: a });
      } else {
        drawBrightLine(o.x, o.y - 110, o.x, o.y, '#c8a8ff', 6, a);
      }
    }
  }
}

/** Gọi từ drawSecret trong src/render/bi-canh.ts */
export function drawSecretHoaThan(l: SecretRuleHoaThan, see: See, T: number): void {
  const st = htRuleState();
  if (!st || st.k !== l.k) {
    return;
  }
  if (l.k === 'nam_cham' && st.k === 'nam_cham') drawNamCham(st, l, see, T);
  else if (l.k === 'nghieng_khoang' && st.k === 'nghieng_khoang') drawNghiengKhoang(st, l, see, T);
  else if (l.k === 'den_tuy' && st.k === 'den_tuy') drawDenTuy(st, l, see, T);
  else if (l.k === 'du_anh_loi' && st.k === 'du_anh_loi') drawDuAnhLoi(st, l, see, T);
}
