// Vẽ kỳ ngộ theo giờ (T41): đốm linh khí, vòng giữ bãi, sao rơi và khối đá trời, khí tức Thú Vương.
import { drawCircleDanger } from '../core/vung-do';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { knRun, type DaTroi, type DomSang, type KnRun } from '../core/ky-ngo-lich';
import { KN_SAO, KN_THU, KY_NGO, type KnId } from '../data/ky-ngo';
import type { Point } from '../types';
import { KieuDenLua, net } from './net';
import { DEPTH_TOP, drawSprite, gfx } from './view';

type See = (o: Point, m?: number) => boolean;

/** Một đốm linh khí: lõi sáng nhấp nhô, vệt sáng mảnh đứng lên để thấy từ xa */
function drawMote(m: DomSang, T: number, c: string) {
  const up = clamp(m.t / 0.5, 0, 1);
  const bob = 12 + Math.sin(T * 2.6 + m.x) * 3;
  if (net.bat()) {
    net.denLua(KieuDenLua.COT_DO, m.x, m.y - 16 * up, 0, 12 * up, 22 * up, m.x * 0.05, 0.85, 0, c, 0.82 * up);
    net.denLua(KieuDenLua.DEN, m.x, m.y, bob, 14 * up, 14 * up, m.x * 0.07, 1.05, 0.8, c, 0.9 * up);
    return;
  }
  gfx.ell(0, c, m.x, m.y, 11 * up, 6 * up, 0.28);
  drawSprite('px', m.x, m.y - 22, { sx: 0.7, sy: 13 * up, t: c, a: 0.22, add: 1, d: DEPTH_TOP + 60 });
  drawSprite('glow', m.x, m.y, { s: 0.2 * up, t: c, a: 0.85, add: 1, z: bob, d: DEPTH_TOP + 61 });
  drawSprite('glow', m.x, m.y, { s: 0.08 * up, t: '#ffffff', a: 0.9, add: 1, z: bob, d: DEPTH_TOP + 62 });
}

/** Sao đang rơi: vệt lửa từ góc phải trên xuống; chạm đất thì thành khối đá còn cháy trong kẽ */
function drawStar(m: DaTroi, T: number, see: See) {
  const c = KY_NGO.sao.c;
  if (m.roi > 0) {
    if (m.roi > KN_SAO.bao || !see(m, 160)) {
      return;
    }
    const k = 1 - m.roi / KN_SAO.bao;
    drawCircleDanger(m.x, m.y, KN_SAO.r, k);
    const far = (1 - k) * 420;
    for (let i = 0; i < 7; i++) {
      const b = far + i * 13;
      drawSprite('glow', m.x + b * 0.5, m.y - b, {
        s: 0.3 - i * 0.034,
        t: i < 2 ? '#fff3c4' : i < 4 ? '#ffb45a' : '#e0502c',
        a: 0.95 - i * 0.12,
        add: 1,
        d: DEPTH_TOP + 80,
      });
    }
    return;
  }
  if (m.lay || !see(m, 90)) {
    return;
  }
  const pulse = 0.5 + 0.5 * Math.sin(T * 3 + m.x);
  gfx.ell(0, '#2a1c22', m.x, m.y + 2, 32, 16, 0.4);
  drawSprite('p/da_sao', m.x, m.y + 6, { lit: 1 });
  gfx.glow(m.x, m.y - 12, 34, c, 0.22 + 0.16 * pulse);
  gfx.light(m.x, m.y - 12, 80, c, 0.9 + 0.4 * pulse);
  if (m.dao > 0) {
    const k = clamp(m.dao / KN_SAO.dao, 0, 1);
    gfx.ring(0, '#fff3c4', m.x, m.y, KN_SAO.tam, KN_SAO.tam * 0.7, 2, 0.5);
    gfx.ell(0, c, m.x, m.y, KN_SAO.tam * k, KN_SAO.tam * 0.7 * k, 0.34);
  }
}

const DRAW: Record<KnId, (r: KnRun, see: See, T: number) => void> = {
  linh(r, see, T) {
    for (const m of r.dom) {
      if (see(m)) {
        drawMote(m, T, KY_NGO.linh.c);
      }
    }
  },
  thu(r, see, T) {
    if (!see(r, KN_THU.tam * 1.8)) {
      return;
    }
    const c = KY_NGO.thu.c;
    const pulse = 0.55 + 0.25 * Math.sin(T * 2.4);
    if (net.bat()) {
      net.tran(r.x, r.y, KN_THU.tam, 0.42, { el: c, alpha: 0.72 * pulse, kieu: 0.55, det: 0.72 });
    } else {
      gfx.ring(0, c, r.x, r.y, KN_THU.tam, KN_THU.tam * 0.72, 2, pulse);
      // mười hai vạch chạy quanh vòng cho dễ thấy mép
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12 + T * 0.25;
        gfx.ell(0, c, r.x + Math.cos(a) * KN_THU.tam, r.y + Math.sin(a) * KN_THU.tam * 0.72, 5, 3, 0.7);
      }
    }
    drawSprite('p/vbanner', r.x, r.y, { lit: 1, t: '#ffb8a0' });
  },
  sao(r, see, T) {
    for (const m of r.da) {
      drawStar(m, T, see);
    }
  },
  vuong(r, see, T) {
    const e = r.vua;
    if (!e || e.dead || !see(e, 120)) {
      return;
    }
    const c = KY_NGO.vuong.c;
    const w = e.r + 16 + 3 * Math.sin(T * 3);
    if (net.bat()) {
      net.tran(e.x, e.y, w, 0.44, { el: c, alpha: 0.62, kieu: 0.75, det: 0.64 });
    } else {
      gfx.ell(0, c, e.x, e.y, w, w * 0.6, 0.2);
      gfx.ring(0, c, e.x, e.y, w, w * 0.6, 2, 0.75);
    }
    gfx.light(e.x, e.y - 20, 110, c, 1);
  },
};

export function drawKyNgo(see: See): void {
  const r = knRun();
  if (r) {
    DRAW[r.id](r, see, game.t);
  }
}
