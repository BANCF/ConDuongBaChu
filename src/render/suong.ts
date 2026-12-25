// Sương mù khu Hàn Vụ Lâm (T24, docs/32): chừa vòng nhìn rõ quanh nhân vật, ra xa sương dày dần, ngoài cùng phủ kín.
import { game } from '../core/state';
import { world } from '../core/world';
import { net } from './net';
import { UNIT, cam, fogImg, gFog, toPxX, toPxY, viewH, viewW } from './view';

/** Màu và độ đặc của phần sương phủ kín, khớp với mép ảnh 'suong' tạo trong scene.ts */
const FOG_COL = 0xb4c4d2;
const FOG_A = 0.82;
/** Vòng trong suốt chiếm 55% bán kính ảnh 'suong' (256 điểm ảnh) */
const CLEAR_FRAC = 0.55;
const TEX_HALF = 128;
/** sương dẹt theo chiều dọc như mặt đất nhìn nghiêng */
const FLAT = 0.84;

export function drawFog(rt: number) {
  const r0 = game.suong ?? world.zone?.fog;
  if (!r0 || game.mode !== 'world' || !fogImg || !gFog) {
    return;
  }
  // Tăng nhẹ lớp sương trôi sát đất ở vùng có sương mù (vẫn kẹp cứng <= 0.22 trong shader)
  const cfg = net.khongKhi();
  if (cfg) {
    cfg.fogAmt = Math.min(0.22, Math.max(cfg.fogAmt, 0.19));
  }
  const p = game.p;
  const cx = toPxX(p.x);
  const cy = toPxY(p.y) - 14;
  // sương thở nhẹ cho đỡ đứng
  const R = r0 * UNIT * (1 + 0.03 * Math.sin(rt * 0.7));
  const s = R / (CLEAR_FRAC * TEX_HALF);
  const hw = TEX_HALF * s;
  const hh = TEX_HALF * s * FLAT;
  fogImg
    .setVisible(true)
    .setPosition(cx, cy)
    .setScale(s, s * FLAT);
  // phủ kín phần màn hình nằm ngoài ảnh vòng sương
  const x0 = cam.sx - 8;
  const y0 = cam.sy - 8;
  const x1 = cam.sx + viewW + 8;
  const y1 = cam.sy + viewH + 8;
  gFog.fillStyle(FOG_COL, FOG_A);
  if (cy - hh > y0) {
    gFog.fillRect(x0, y0, x1 - x0, cy - hh - y0);
  }
  if (cy + hh < y1) {
    gFog.fillRect(x0, cy + hh, x1 - x0, y1 - cy - hh);
  }
  const top = Math.max(y0, cy - hh);
  const bot = Math.min(y1, cy + hh);
  if (cx - hw > x0) {
    gFog.fillRect(x0, top, cx - hw - x0, bot - top);
  }
  if (cx + hw < x1) {
    gFog.fillRect(cx + hw, top, x1 - cx - hw, bot - top);
  }
}
