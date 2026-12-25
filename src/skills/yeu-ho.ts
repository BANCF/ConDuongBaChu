// Bốn chiêu của mãnh hổ (T19, hình T51): vồ, gầm, xé đất, sơn quân giáng thế. Nặng, đỡ đòn, đánh bật quái.
import type { SkillCast } from '../types';
import { boomFx, dustFx, ringFx, spikeFx } from '../combat/fx';
import { hitArc } from '../combat/hits';
import { clawSweep, huAnh, nutDat, ranhDat, sauLung, vongGam } from '../combat/hu-anh';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { UNIT, gfx, toPxY } from '../render/view';
import { foesIn } from './shared';
import { giveSeal } from './yeu-ho-ly';

export const YEU_HO: Record<string, SkillCast> = {
  // nhảy vồ tới, đáp xuống làm nứt đất, được khiên
  yt_vo(el, c, a, T) {
    const p = game.p;
    const D = clamp(dist(p, T) - T.r - 6, 0, 130);
    p.dash = { t: 0.26, a, v: D / 0.26 };
    p.swing = { t: 0, d: 0.42, a, jump: 1.3 };
    p.invulnT = Math.max(p.invulnT, 0.34);
    giveSeal(T);
    playSound('boss_roar', 1.7, 0.35);
    // hư ảnh mãnh hổ chồm theo sau lưng
    addFx({
      l: 0.4,
      draw() {
        const u = this.t / 0.4;
        const o = { fx: Math.cos(a) < 0, s: 0.8, z: Math.sin(Math.min(1, u * 1.3) * Math.PI) * 20, d: 100 + toPxY(p.y) - 2 };
        huAnh(`y/ho_gam/${u < 0.7 ? 0 : 1}`, p.x - Math.cos(a) * 12, p.y - Math.sin(a) * 12, el, 0.6 * (1 - u * u), o);
      },
    });
    later(0.27, () => {
      const x = p.x + Math.cos(a) * 14;
      const y = p.y + Math.sin(a) * 14;
      hitArea(x, y, 40, 2.1, el, { sk: 1, stun: 0.5, knockback: 70 });
      addShield(p.max * 0.07, 4);
      clawSweep(a, 1, el, 1.1, 26, 0.32);
      nutDat(x, y, 46, el);
      dustFx(x, y, 12);
      ringFx(x, y, 48, c, 0.4, 0);
      shakeScreen(7);
      game.stop = Math.max(game.stop, 0.04);
      playSound('hit_heavy', 0.8, 0.55);
    });
  },

  // tiếng gầm: sóng âm tỏa ba lớp, hất và choáng quái, giảm giáp; người cứng như kim cương
  yt_khieu(el, c, a) {
    const p = game.p;
    p.swing = { t: 0, d: 0.6, a };
    p.steel = Math.max(p.steel, 3);
    playSound('boss_roar', 0.9, 0.7);
    shakeScreen(8);
    const R = 100;
    addFx({
      l: 0.95,
      draw() {
        const t = this.t;
        const k = clamp((0.95 - t) * 3, 0, 1);
        // hư ảnh mãnh hổ ngẩng đầu gầm sau lưng
        const s = 0.8 + 0.22 * Math.min(1, t * 6) + Math.sin(t * 46) * 0.01;
        huAnh('y/ho_gam/2', p.x, p.y - 5, el, 0.8 * k, { fx: Math.cos(a) < 0, s, d: 100 + toPxY(p.y) - 2 });
        for (let j = 0; j < 4; j++) {
          const u = t * 1.9 - j * 0.2;
          if (u <= 0 || u >= 1) {
            continue;
          }
          vongGam(p.x, p.y - 8, 14 + R * (1 - (1 - u) ** 2), el, 0.95 * (1 - u));
        }
        gfx.light(p.x, p.y - 10, 200, c, 0.9 * k);
      },
    });
    for (let j = 0; j < 3; j++) {
      later(0.1 + j * 0.16, () => {
        for (const e of foesIn(p.x, p.y, R)) {
          hitFoe(e, j ? 0.6 : 1, el, { sk: 1, a: angleTo(p, e), knockback: j ? 30 : 120, stun: j ? 0 : 0.8 });
          e.sunder = Math.max(e.sunder, 4);
        }
        dustFx(p.x + Math.cos(a + j * 2) * 40, p.y + Math.sin(a + j * 2) * 28, 6);
      });
    }
  },

  // ba nhát vuốt lớn, nhát cuối xé đất về phía trước
  yt_trao(el, c, a) {
    const p = game.p;
    [0, 0.2, 0.46].forEach((d, i) =>
      later(d, () => {
        const f = i % 2 ? -1 : 1;
        const last = i == 2;
        p.swing = { t: 0, d: last ? 0.34 : 0.18, a, jump: last ? 0.7 : 0 };
        const rg = last ? 74 : 56;
        hitArc(a, rg, last ? 1.9 : 2.4, last ? 1.8 : 0.95, el, {
          sk: 1,
          knockback: last ? 130 : 20,
          lifesteal: 0.05,
          stun: last ? 0.4 : 0,
          stop: last ? 0.06 : 0.03,
          quake: last ? 8 : 4,
        });
        clawSweep(a, f, el, last ? 1.5 : 1.15, last ? 42 : 34, last ? 0.36 : 0.26);
        playSound('slash', last ? 0.6 : 0.85, 0.5);
        if (!last) {
          return;
        }
        playSound('hit_heavy', 0.7, 0.45);
        // bốn rãnh vuốt còn hằn trên đất
        const x0 = p.x;
        const y0 = p.y;
        ranhDat(x0 + Math.cos(a) * 18, y0 + Math.sin(a) * 18, a, el, 1.2);
        for (let j = 1; j < 5; j++) {
          dustFx(x0 + Math.cos(a) * j * 20, y0 + Math.sin(a) * j * 20, 4);
        }
      }),
    );
  },

  // hư ảnh sơn quân từ trời giáng xuống mục tiêu rồi gầm lần nữa
  yt_nhac(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.7, a, jump: 0.6 };
    p.steel = Math.max(p.steel, 2);
    const at = { x: T.x, y: T.y };
    const FALL = 0.72;
    const L = 2.3;
    const left = Math.cos(a) < 0;
    playSound('boss_roar', 0.7, 0.6);
    addFx({
      lay: 0,
      l: FALL,
      up() {
        if (!T.dead && this.t < 0.45) {
          at.x = T.x;
          at.y = T.y;
        }
      },
      draw() {
        const k = this.t / FALL;
        gfx.ell(0, '#000000', at.x, at.y, 60 * k, 40 * k, 0.4 * k);
        gfx.ring(0, c, at.x, at.y, 86, 60, 2, 0.6 * k);
        gfx.ring(0, c, at.x, at.y, 86 * (1.5 - 0.5 * k), 60 * (1.5 - 0.5 * k), 1.5, 0.7 * k);
      },
    });
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const down = clamp((t - 0.42) / (FALL - 0.42), 0, 1);
        if (t < 0.42) {
          return;
        }
        const k = clamp((L - t) * 2.6, 0, 1);
        const roar = t > 1.28 && t < 1.8;
        const z = (1 - down * down) * 330;
        // bổ xuống, chạm đất, rồi ngẩng đầu
        const f = down < 1 ? 0 : t < FALL + 0.24 ? 1 : 2;
        const s = 1.25 + (roar ? Math.sin(t * 50) * 0.015 : 0);
        huAnh(
          `y/ho_gam/${f}`,
          at.x,
          at.y + 6,
          el,
          0.95 * k,
          { fx: left, s, z, d: sauLung(at.x, at.y, 100 + toPxY(at.y) - 8) },
          down < 1 ? 0.7 : 0.4,
        );
        if (down < 1) {
          for (let i = -2; i < 3; i++) {
            const y = at.y - z / UNIT;
            gfx.line(1, c, at.x + i * 14, y - 50, at.x + i * 14, y - 130, 3, 0.5);
          }
        }
        gfx.light(at.x, at.y - 20, 190, c, k);
      },
    });
    later(FALL, () => {
      hitArea(at.x, at.y, 86, 3.7, el, { sk: 1, stun: 1, knockback: 90 });
      boomFx(at.x, at.y, 66, el);
      nutDat(at.x, at.y, 96, el, 1.5);
      ringFx(at.x, at.y, 104, '#ffffff', 0.4, 0);
      for (let i = 0; i < 9; i++) {
        const q = (i * TAU) / 9;
        spikeFx(at.x + Math.cos(q) * 66, at.y + Math.sin(q) * 46, el, 0.85, 0.5);
        dustFx(at.x + Math.cos(q) * 78, at.y + Math.sin(q) * 54, 4);
      }
      addSparks(at.x, at.y - BODY_Y, c, 26, 240, { up: 90, g: 320 });
      shakeScreen(13);
      game.stop = 0.09;
      playSound('explosion', 0.55, 0.7);
      playSound('hit_heavy', 0.6, 0.6);
    });
    later(1.32, () => {
      playSound('boss_roar', 0.8, 0.65);
      hitArea(at.x, at.y, 104, 1.9, el, { sk: 1, stun: 0.5, knockback: 60 });
      for (const e of foesIn(at.x, at.y, 104)) {
        e.sunder = Math.max(e.sunder, 5);
      }
      [0, 0.09, 0.18].forEach((d) => later(d, () => ringFx(at.x, at.y - 6, 112, c, 0.45)));
      addFx({
        l: 0.5,
        draw() {
          for (let j = 0; j < 3; j++) {
            const u = this.t / 0.42 - j * 0.12;
            if (u > 0 && u < 1) {
              vongGam(at.x, at.y - 10, 20 + 100 * (1 - (1 - u) ** 2), el, 0.8 * (1 - u));
            }
          }
        },
      });
      shakeScreen(9);
    });
  },
};
