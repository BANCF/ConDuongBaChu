// Thần thông của bốn quyển công pháp do linh thú trấn giữ các đại lục để lại (T24, docs/40).
import type { Foe } from '../types';
import { burstFx, clawFx, ringFx, spikeFx } from '../combat/fx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later, shakeScreen } from '../core/effects';
import { clamp, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { foesIn } from './shared';
import { area, hurt, type PowerCtx } from './than-thong-chung';

export const BEAST_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  bach_ho(v, q) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const left = Math.cos(q.a) < 0;
    // bóng Bạch Hổ nhảy từ sau lưng tới trước mặt
    addFx({
      l: 0.5,
      draw() {
        const k = clamp(this.t / 0.34, 0, 1);
        const d = -30 + 96 * k;
        const a = Math.min(1, this.t * 12) * clamp((0.5 - this.t) * 6, 0, 1);
        const x = x0 + Math.cos(q.a) * d;
        const y = y0 + Math.sin(q.a) * d;
        drawSprite(`b/bach_ho/${k < 0.75 ? 2 : 3}`, x, y + 8, {
          fx: left,
          s: 0.62,
          z: Math.sin(k * Math.PI) * 26,
          a: 0.78 * a,
          t: '#ffdf8c',
          d: DEPTH_TOP + 5,
        });
        // vệt khí kim kéo theo sau lưng hổ
        for (const s of [-9, 0, 9]) {
          const w = 34 * k;
          gfx.line(
            1,
            '#ffd873',
            x - Math.cos(q.a) * 16,
            y - 20 + s,
            x - Math.cos(q.a) * (16 + w),
            y - 20 + s - Math.sin(q.a) * w,
            2,
            0.5 * a,
          );
        }
        gfx.light(x, y - 10, 70, '#ffd873', 0.4 * a);
      },
    });
    later(0.26, () => {
      const c = { x: x0 + Math.cos(q.a) * 46, y: y0 + Math.sin(q.a) * 46 };
      for (const [i, f] of [
        [0, 1],
        [1, -1],
      ]) {
        later(i * 0.07, () => {
          clawFx(q.a, f, '#ffd873', { x: c.x - Math.cos(q.a) * 18, y: c.y - Math.sin(q.a) * 18 }, 22);
          clawFx(q.a + 0.2 * f, f, '#ffffff', c, 12);
        });
      }
      burstFx(c.x, c.y - BODY_Y, 34, 'kim');
      area(c.x, c.y, 50, v, 'kim', { a: q.a, knockback: 130, stun: 0.25 });
      shakeScreen(5);
    });
    playSound('boss_roar', 1.5, 0.3);
  },

  thuong_long(v, q) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const ca = Math.cos(q.a);
    const sa = Math.sin(q.a);
    const LEN = 210;
    const FLY = 0.62;
    const hitSet = new Set<Foe>();
    let mark = 0;
    // bóng Thương Long uốn mình bay thẳng, quét từng con nó lướt qua
    addFx({
      l: FLY + 0.16,
      draw() {
        const k = clamp(this.t / FLY, 0, 1);
        const d = -24 + LEN * k;
        const a = Math.min(1, this.t * 10) * clamp((FLY + 0.16 - this.t) * 7, 0, 1);
        const x = x0 + ca * d;
        const y = y0 + sa * d;
        const w = Math.sin(this.t * 16) * 5;
        drawSprite('b/thuong_long/2', x - sa * w, y + 10 + ca * w, {
          fx: ca < 0,
          s: 0.62,
          z: 10 + Math.sin(k * Math.PI) * 10,
          a: 0.8 * a,
          t: '#b8ffd8',
          d: DEPTH_TOP + 5,
        });
        // thân rồng bằng khí kéo dài phía sau
        for (let i = 1; i < 9; i++) {
          const b = d - i * 11;
          if (b < -26) break;
          const u = Math.sin(this.t * 16 - i * 0.75) * 9;
          gfx.glow(x0 + ca * b - sa * u, y0 + sa * b + ca * u - 12, 15 - i * 1.2, '#6fe8a8', 0.34 * a * (1 - i / 10));
        }
        gfx.light(x, y - 12, 78, '#7ff0b0', 0.4 * a);
        if (d - mark > 34) {
          mark = d;
          spikeFx(x + rand(-10, 10), y + rand(-8, 8), 'moc', 0.7);
        }
      },
    });
    for (let i = 0; i <= 7; i++) {
      later((FLY * i) / 7, () => {
        const d = -10 + ((LEN - 14) * i) / 7;
        for (const e of foesIn(x0 + ca * d, y0 + sa * d, 40)) {
          if (!hitSet.has(e)) {
            hitSet.add(e);
            hurt(e, v, 'moc', { a: q.a, knockback: 90 });
            burstFx(e.x, e.y - BODY_Y, 26, 'moc');
          }
        }
      });
    }
    ringFx(x0, y0, 40, '#7ff0b0', 0.4);
    playSound('boss_roar', 1.35, 0.3);
  },
};
