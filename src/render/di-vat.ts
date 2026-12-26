// Vẽ dị tượng của dị vật (T58): cột sáng nhìn thấy từ xa, trận văn dưới đất, viên tinh hoa nhấp nhô; đã hóa hình thì chỉ còn quầng dưới chân.
import { clamp } from '../core/math';
import { diRun } from '../core/di-vat';
import { game } from '../core/state';
import { DI_VAT, LORDS_DI } from '../data/di-vat';
import type { Point } from '../types';
import { KieuDenLua, net } from './net';
import { DEPTH_TOP, drawSprite, gfx } from './view';

export function drawDi(see: (o: Point, m?: number) => boolean): void {
  const r = diRun();
  if (!r) {
    return;
  }
  const c = LORDS_DI[r.id].c;
  const T = game.t;
  const e = r.vua;
  if (e) {
    if (!e.dead && see(e, 140)) {
      const w = e.r + 18 + 3 * Math.sin(T * 3);
      if (net.bat()) {
        net.tran(e.x, e.y, w, 0.44, { el: c, alpha: 0.6, kieu: 0.75, det: 0.64 });
      } else {
        gfx.ring(0, c, e.x, e.y, w, w * 0.6, 2, 0.7);
      }
      gfx.light(e.x, e.y - 20, 110, c, 0.9);
    }
    return;
  }
  if (!see(r, 260)) {
    return;
  }
  const up = clamp(r.t / 0.9, 0, 1);
  const tho = 0.5 + 0.5 * Math.sin(T * 2.2);
  if (net.bat()) {
    net.tran(r.x, r.y, 46 * up, 0.46, { el: c, alpha: 0.75 * up, kieu: 0.55, det: 0.8 });
  } else {
    gfx.ring(0, c, r.x, r.y, 46 * up, 28 * up, 2, 0.7);
  }
  gfx.ell(0, c, r.x, r.y, 26 * up, 15 * up, 0.18 + 0.12 * tho);
  // cột sáng dựng từ mặt đất, càng lên càng nhạt
  if (net.bat()) {
    net.denLua(KieuDenLua.COT_DO, r.x, r.y - 78 * up, 0, 34 * up, 86 * up, r.x * 0.05, 0.7, 0, c, 0.9 * up);
  }
  for (let i = 0; i < 6; i++) {
    const cao = 26 * up;
    const o = { sx: 3.6 + tho, sy: cao * 0.45, t: c, a: 0.2 * (1 - i / 6), add: 1, d: DEPTH_TOP + 59 };
    drawSprite('px', r.x, r.y - cao * (i + 0.5), o);
    drawSprite('px', r.x, r.y - cao * (i + 0.5), { ...o, sx: 0.8, t: '#ffffff', a: 0.34 * (1 - i / 6) });
  }
  const z = 26 + Math.sin(T * 1.8) * 5;
  gfx.glow(r.x, r.y - z, 34, c, 0.34 + 0.16 * tho);
  drawSprite(DI_VAT[r.id].ic, r.x, r.y - z, { s: 0.85 * up, t: c, d: DEPTH_TOP + 61 });
  gfx.light(r.x, r.y - 20, 130, c, (0.8 + 0.4 * tho) * up);
}
