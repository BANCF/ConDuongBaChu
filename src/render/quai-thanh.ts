// Vẽ thanh máu quái nét cao, ngọc nguyên tố/ấn hệ và dấu nhiệm vụ trên canvas độ phân giải thật #tx (T70).
// Tối ưu không gọi ctx.clip(), ctx.save()/restore() hay createGradient trong vòng lặp 30+ quái để giữ 144+ FPS.
import type { ElementId, Foe } from '../types';
import { reducedMotion } from '../core/env';
import { foeClass, foeSpriteInfo, headHeight } from '../core/foes';
import { clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { heTen, manNho } from './co-chu';
import { cam, dpr, toPxX, toPxY, zoom } from './view';

interface TrailSlot {
  ratio: number;
  hold: number;
}

const trailMap = new WeakMap<Foe, TrailSlot>();
const TAU = Math.PI * 2;

/** Hàm thuần tính bước tụt mượt của vệt trắng sau khi mất máu (xuất ra cho bài kiểm) */
export function buocVetMau(trail: number, hold: number, hpRatio: number, dt: number): { ratio: number; hold: number } {
  const target = clamp(hpRatio, 0, 1);
  if (target >= trail) {
    return { ratio: target, hold: 0 };
  }
  if (hold > 0) {
    return { ratio: trail, hold: Math.max(0, hold - dt) };
  }
  const next = trail + (target - trail) * (1 - Math.exp(-Math.max(0, dt) * 6.8));
  return { ratio: Math.abs(next - target) < 0.002 ? target : next, hold: 0 };
}

/** Lấy tỉ lệ vệt máu trắng hiện tại cho một con quái (không cấp phát mỗi khung) */
function layVetMau(e: Foe, hpRatio: number, dt: number): number {
  let slot = trailMap.get(e);
  if (!slot) {
    slot = { ratio: hpRatio, hold: 0 };
    trailMap.set(e, slot);
    return hpRatio;
  }
  if (hpRatio < slot.ratio - 0.015 && slot.hold <= 0) {
    slot.hold = 0.09;
  }
  const next = buocVetMau(slot.ratio, slot.hold, hpRatio, dt);
  slot.ratio = next.ratio;
  slot.hold = next.hold;
  return slot.ratio;
}

/** Vẽ một viên ngọc tròn phát sáng không dùng createRadialGradient hay save/restore (siêu nhẹ) */
function veNgocHe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rad: number,
  col: string,
  haloScale: number,
  pulse: number,
): void {
  // 1. Quầng sáng mềm quanh viên ngọc
  ctx.globalAlpha = 0.28 * pulse;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, rad * haloScale, 0, TAU);
  ctx.fill();

  // 2. Viền tối đậm bên ngoài cho nổi trên cả nền tuyết lẫn hang tối
  ctx.globalAlpha = 0.96;
  ctx.fillStyle = '#120d1a';
  ctx.beginPath();
  ctx.arc(x, y, rad + 1.3 * dpr, 0, TAU);
  ctx.fill();

  // 3. Thân ngọc màu hệ
  ctx.globalAlpha = 1;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, TAU);
  ctx.fill();

  // 4. Lõi sáng và chấm phản chiếu góc trên trái tạo khối cầu lung linh
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - rad * 0.2, y - rad * 0.22, rad * 0.56, 0, TAU);
  ctx.fill();

  ctx.globalAlpha = 0.94;
  ctx.beginPath();
  ctx.arc(x - rad * 0.34, y - rad * 0.34, Math.max(1, rad * 0.27), 0, TAU);
  ctx.fill();
}

/** Vẽ thanh máu nét cao và dấu nguyên tố (ngọc tròn) trên đầu mọi quái trong tầm nhìn */
export function drawFoeBarsAndMarks(ctx: CanvasRenderingContext2D, cw: number, ch: number, dt: number, rt: number): void {
  const foes = game.foes;
  if (!foes || foes.length === 0) {
    return;
  }
  const camX = cam.sx ?? 0;
  const camY = cam.sy ?? 0;
  const gon = manNho();
  // Tỉ lệ mềm theo zoom để khi camera phóng số thực thanh máu và ngọc nguyên tố vẫn cân đối (điện thoại không bị ngọc to che thân)
  const zScale = gon ? clamp(zoom * 0.5, 0.45 * dpr, 1.25 * dpr) : clamp(zoom / (2 * dpr), 0.78, 1.42) * dpr;
  const pad1 = Math.max(1, Math.round(dpr));

  for (let i = 0; i < foes.length; i++) {
    const e = foes[i];
    if (e.dead || e.born > 0 || (e.hideT ?? 0) > 0 || (e.mo ?? 1) < 0.05) {
      continue;
    }
    const isCoc = e.k === 'coc';
    const isBoss = e.k === 'boss';
    const sx = (toPxX(e.x) - camX) * zoom;
    const headYWorld = e.y - headHeight(e) - (isBoss ? 14 : 0);
    const syHead = (toPxY(headYWorld) - camY) * zoom;
    if (sx < -120 || sx > cw + 120 || syHead < -90 || syHead > ch + 90) {
      continue;
    }

    const info = foeSpriteInfo(e);
    const isElite = !isBoss && (info.elite || foeClass(e) === 'tinhAnh');
    const hpRatio = clamp(e.hp / Math.max(1, e.max), 0, 1);
    const trailRatio = isCoc ? hpRatio : layVetMau(e, hpRatio, dt);

    const showBar =
      !isCoc &&
      (isBoss
        ? e.hp < e.max || e.aggro || dist(game.p, e) < 280
        : isElite
          ? e.hp < e.max || e.aggro || dist(game.p, e) < 230
          : e.hp < e.max || (gon && !!e.aggro && dist(game.p, e) < 170));

    let markBaseY = syHead - 4 * zScale;

    if (showBar) {
      const barW = Math.round((isBoss ? 72 : isElite ? 58 : gon ? 30 : 42) * zScale);
      const barH = Math.round((isBoss ? 6.8 : isElite ? 7.2 : gon ? 3.8 : 5.6) * zScale);
      const rad = barH * 0.5;
      const bx = Math.round(sx - barW / 2);
      const by = Math.round(syHead - barH - 4 * zScale);
      markBaseY = by - 5 * zScale;

      // Nền lòng tối bo tròn (giảm tối đa số lần roundRect mỗi khung cho 30+ quái)
      ctx.globalAlpha = 0.96;
      ctx.fillStyle = '#140e1f';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, rad);
      ctx.fill();

      const ix = bx + pad1;
      const iy = by + pad1;
      const innerW = Math.max(1, barW - pad1 * 2);
      const innerH = Math.max(2, barH - pad1 * 2);

      // Vệt trắng tụt theo sau khi mất máu
      if (trailRatio > hpRatio + 0.004) {
        const tw = Math.max(2, innerW * trailRatio);
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = '#fff3dc';
        ctx.fillRect(ix, iy, tw, innerH);
      }

      // Lòng máu chính có chiều sâu (tầng dưới đậm + tầng trên tươi + ánh sáng mép trên)
      if (hpRatio > 0) {
        const fillW = Math.max(2 * dpr, innerW * hpRatio);
        ctx.globalAlpha = 1;
        ctx.fillStyle = isBoss ? '#9e1514' : isElite ? '#a82612' : '#96191a';
        ctx.fillRect(ix, iy, fillW, innerH);

        const topH = Math.max(1, innerH * 0.62);
        ctx.fillStyle = isBoss ? '#e84422' : isElite ? '#f26a2c' : '#e43d2c';
        ctx.fillRect(ix, iy, fillW, topH);

        const sheenH = Math.max(1, innerH * 0.28);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#fff8e8';
        ctx.fillRect(ix, iy, fillW, sheenH);
      }

      // Vạch giai đoạn nhỏ cho trùm có phase
      if (isBoss && e.phase !== undefined) {
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = '#fff5d6';
        ctx.fillRect(ix + innerW * 0.65, iy, Math.max(1, 1.3 * dpr), innerH);
        ctx.fillRect(ix + innerW * 0.3, iy, Math.max(1, 1.3 * dpr), innerH);
      }

      // Viền ngoài bo tròn tối, tinh anh và trùm dùng viền vàng chạm sắc nét
      ctx.globalAlpha = 1;
      ctx.lineWidth = (isBoss ? 1.6 : isElite ? 1.4 : 1.3) * dpr;
      ctx.strokeStyle = isBoss ? '#ffe28a' : isElite ? '#f4c55c' : '#120b1a';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, rad);
      ctx.stroke();
    }

    // 2. Bốn dấu nguyên tố (e.sk): hàng ngọc tròn phát sáng
    if (e.sk && e.sk.n > 0) {
      const col = ELEMENTS[e.sk.el as ElementId]?.c ?? '#ffffff';
      const n = Math.min(4, e.sk.n);
      const gemR = 3.8 * zScale;
      const gap = gemR * 2.75;
      const startX = sx - ((n - 1) * gap) / 2;
      const gy = markBaseY - gemR;
      const pulse = reducedMotion ? 0.9 : 0.78 + 0.22 * Math.sin(rt * 4.5 + e.ph);
      for (let j = 0; j < n; j++) {
        veNgocHe(ctx, startX + j * gap, gy, gemR, col, 1.92, pulse);
      }
      markBaseY = gy - gemR - 4 * zScale;
    }

    // 3. Ấn hệ (e.mark): viên ngọc lớn phát sáng có vòng thở phía trên
    if (e.mark) {
      const col = ELEMENTS[e.mark.el as ElementId]?.c ?? '#ffe08a';
      const bob = reducedMotion ? 0 : Math.sin(rt * 4.2 + e.ph) * 2.2 * zScale;
      const gemR = 5.4 * zScale;
      const gy = markBaseY - gemR + bob;
      const pulse = reducedMotion ? 0.95 : 0.8 + 0.2 * Math.sin(rt * 5.2 + e.ph);

      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.65 * pulse;
      ctx.lineWidth = 1.3 * dpr;
      ctx.beginPath();
      ctx.arc(sx, gy, gemR * (1.42 + 0.1 * pulse), 0, TAU);
      ctx.stroke();

      veNgocHe(ctx, sx, gy, gemR, col, 2.05, pulse);
    }
  }
  ctx.globalAlpha = 1;
}

/** Vẽ dấu chấm than / chấm hỏi nhiệm vụ nét cao trên đầu NPC: nảy nhẹ, quầng vàng ấm */
export function drawQuestMarkerHiRes(ctx: CanvasRenderingContext2D, wx: number, wy: number, chu: string, rt: number): void {
  const camX = cam.sx ?? 0;
  const camY = cam.sy ?? 0;
  const x = (toPxX(wx) - camX) * zoom;
  const bob = reducedMotion ? 0 : Math.sin(rt * 4.2 + wx * 0.08) * 3.4 * dpr;
  const y = (toPxY(wy - 35) - camY) * zoom + bob;
  const pulse = reducedMotion ? 0.9 : 0.78 + 0.22 * Math.sin(rt * 3.6 + wx * 0.1);
  const isTurnIn = chu === '?';
  const mainTop = isTurnIn ? '#fff7d0' : '#f4ffe0';
  const mainBot = isTurnIn ? '#ffa51e' : '#ffe848';
  const haloCol = isTurnIn ? 'rgba(255, 186, 46,' : 'rgba(255, 232, 86,';

  ctx.save();
  const glowR = 20 * dpr * (0.94 + 0.08 * pulse);
  const g = ctx.createRadialGradient(x, y - 9 * dpr, 2 * dpr, x, y - 9 * dpr, glowR);
  g.addColorStop(0, `${haloCol} ${0.58 * pulse})`);
  g.addColorStop(0.55, `${haloCol} ${0.22 * pulse})`);
  g.addColorStop(1, `${haloCol} 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y - 9 * dpr, glowR, 0, TAU);
  ctx.fill();

  ctx.globalAlpha = 0.7 * pulse;
  ctx.strokeStyle = '#fff5be';
  ctx.lineWidth = 1.4 * dpr;
  const spY = y - 10 * dpr;
  const arm = 12 * dpr * pulse;
  ctx.beginPath();
  ctx.moveTo(x - arm, spY);
  ctx.lineTo(x + arm, spY);
  ctx.moveTo(x, spY - arm);
  ctx.lineTo(x, spY + arm);
  ctx.stroke();

  const fontSize = Math.round(25 * dpr * heTen());
  ctx.globalAlpha = 1;
  ctx.font = `900 ${fontSize}px "Be Vietnam Pro",system-ui,sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5 * dpr;
  ctx.strokeStyle = '#24140a';
  ctx.strokeText(chu, x, y);

  const fg = ctx.createLinearGradient(0, y - fontSize, 0, y);
  fg.addColorStop(0.15, mainTop);
  fg.addColorStop(1, mainBot);
  ctx.fillStyle = fg;
  ctx.fillText(chu, x, y);
  ctx.restore();
}
