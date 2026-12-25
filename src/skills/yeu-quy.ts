// Bốn chiêu của quy nhân (T48, docs/53): cuộn mai lao tới, thủy vực quanh mình, giáp phản chấn, cự quy đội núi. Chậm, lì, đánh lại kẻ đánh mình.
import type { ElementId, Foe, SkillCast } from '../types';
import { boomFx, burstFx, dustFx, ringFx, spikeFx } from '../combat/fx';
import { toneOf } from '../combat/vfx';
import { ngonSong, song } from '../combat/yeu-hinh';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, UNIT, drawSprite, gfx, toPxY } from '../render/view';
import { foesIn } from './shared';
import { giveSeal } from './yeu-ho-ly';

/** Một ô lục giác vẽ bằng nét */
function lucGiac(lay: number, x: number, y: number, r: number, c: string, w: number, a: number, det = 0.86) {
  for (let i = 0; i < 6; i++) {
    const z = (i * TAU) / 6 + 0.52;
    const q = z + TAU / 6;
    gfx.line(lay, c, x + Math.cos(z) * r, y + Math.sin(z) * r * det, x + Math.cos(q) * r, y + Math.sin(q) * r * det, w, a);
  }
}

export const YEU_QUY: Record<string, SkillCast> = {
  // thu mình vào mai, xoay tít lao xuyên qua bầy quái rồi đập xuống
  yt_mai(el, c, a, T) {
    const p = game.p;
    const L = 0.5;
    const D = clamp(dist(p, T) + 26, 70, 150);
    p.dash = { t: L, a, v: D / L };
    p.cuonT = L;
    p.invulnT = Math.max(p.invulnT, L + 0.08);
    addShield(p.max * 0.08, 4);
    giveSeal(T);
    playSound('swing', 0.6, 0.6);
    const da = new Set<Foe>();
    const vet: [number, number][] = [];
    addFx({
      l: L,
      up() {
        vet.push([p.x, p.y]);
        if (vet.length > 14) {
          vet.shift();
        }
        for (const e of foesIn(p.x, p.y, 26)) {
          if (!da.has(e)) {
            da.add(e);
            const phai = Math.sin(angleTo(p, e) - a) > 0 ? 1 : -1;
            hitFoe(e, 1.15, el, { sk: 1, a: a + phai * 0.9, knockback: 110, stun: 0.35, stop: 0.03 });
            burstFx(e.x, e.y - BODY_Y, 14, el);
            playSound('parry', 0.7, 0.4);
          }
        }
      },
      draw() {
        vet.forEach(([x, y], i) => {
          const u = (i + 1) / vet.length;
          gfx.ell(0, c, x, y, 17 * u, 11 * u, 0.12 * u);
          if (i % 3 == 0) {
            drawSprite('y/mai', x, y - 9, { s: 0.7, sy: 0.56, r: i, t: toneOf(el), ov: 1, a: 0.24 * u, d: 100 + toPxY(y) - 3 });
          }
        });
        for (let i = 0; i < 4; i++) {
          const q = this.t * 26 + (i * TAU) / 4;
          const r = 25;
          gfx.line(
            1,
            i % 2 ? '#ffffff' : c,
            p.x + Math.cos(q) * r,
            p.y - 9 + Math.sin(q) * r * 0.62,
            p.x + Math.cos(q + 0.8) * r,
            p.y - 9 + Math.sin(q + 0.8) * r * 0.62,
            3,
            0.8,
          );
        }
        gfx.light(p.x, p.y - 8, 90, c, 0.9);
      },
    });
    later(L + 0.01, () => {
      const { x, y } = p;
      hitArea(x, y, 44, 1.35, el, { sk: 1, stun: 0.5, knockback: 40 });
      boomFx(x, y, 32, el);
      song(x, y, 56, c, 0.45);
      dustFx(x, y, 12);
      shakeScreen(7);
      playSound('hit_heavy', 0.6, 0.6);
    });
  },

  // mở thủy vực quanh mình bốn giây, đi tới đâu theo tới đó
  yt_dia(el, c) {
    const p = game.p;
    const L = 4.2;
    const R = 62;
    p.swing = { t: 0, d: 0.5, a: p.aim };
    addShield(p.max * 0.06, 4);
    playSound('magic_cast', 0.5, 0.6);
    song(p.x, p.y, R, c);
    addFx({
      lay: 0,
      l: L,
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 4) * clamp((L - t) * 2, 0, 1);
        const r = R * Math.min(1, t * 5);
        const { x, y } = p;
        gfx.ell(0, c, x, y, r, r * 0.68, 0.2 * k);
        gfx.ell(0, '#ffffff', x, y, r * 0.55, r * 0.37, 0.07 * k);
        gfx.ring(0, c, x, y, r, r * 0.68, 3, 0.8 * k);
        // gợn nước tỏa ra không dứt
        for (let j = 0; j < 3; j++) {
          const u = (t * 0.55 + j / 3) % 1;
          gfx.ring(0, '#ffffff', x, y, r * u, r * 0.68 * u, 1.6, 0.5 * (1 - u) * k);
        }
        // vân mai lục giác nằm trên mặt nước
        lucGiac(0, x, y, r * 0.34, c, 2, 0.75 * k, 0.68);
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6;
          lucGiac(
            0,
            x + Math.cos(z) * r * 0.59,
            y + Math.sin(z) * r * 0.4,
            r * 0.3,
            c,
            1.4,
            (0.3 + 0.3 * Math.sin(t * 5 + i)) * k,
            0.68,
          );
        }
        // sóng bạc đầu chạy quanh mép
        ngonSong(x, y, r, c, 8, t * 6, k);
        gfx.light(x, y - 6, 130, c, 0.8 * k);
      },
    });
    for (let i = 0; i < 8; i++) {
      later(0.2 + i * 0.5, () => {
        for (const e of foesIn(p.x, p.y, R)) {
          hitFoe(e, 0.36, el, { sk: 1, noReact: i % 2 });
          e.slow = Math.max(e.slow, 0.9);
        }
        if (i % 2 == 0) {
          song(p.x, p.y, R * 0.96, c, 0.5);
          playSound('magic_hit', 0.6, 0.25);
        }
        for (let j = 0; j < 3; j++) {
          const q = rand(TAU);
          const r = R * Math.sqrt(rand());
          addSparks(p.x + Math.cos(q) * r, p.y + Math.sin(q) * r * 0.68, c, 3, 22, { up: 60, g: 150 });
        }
      });
    }
  },

  // sáu phiến giáp xoay quanh người: bị đánh thì dội lại, hết giờ thì bung ra
  yt_phan(el, c) {
    const p = game.p;
    const L = 3.2;
    p.swing = { t: 0, d: 0.4, a: p.aim };
    p.phanT = L;
    p.phanN = 0;
    p.phanEl = el;
    addShield(p.max * 0.12, L);
    playSound('parry', 0.6, 0.6);
    ringFx(p.x, p.y - BODY_Y, 40, c, 0.3);
    /** đang đứng yên hay đang bung */
    const phien = (R: number, quay: number, k: number, s: number) => {
      for (let i = 0; i < 6; i++) {
        const q = quay + (i * TAU) / 6;
        const X = p.x + Math.cos(q) * R;
        const Y = p.y - 15 + Math.sin(q) * R * 0.5;
        const truoc = Math.sin(q) > 0;
        const O = { sx: s * (0.45 + 0.4 * Math.abs(Math.sin(q))), sy: s, d: 100 + toPxY(p.y) + (truoc ? 6 : -6) };
        drawSprite('y/mai', X, Y, { ...O, t: toneOf(el), ov: 1, a: 0.94 * k });
        drawSprite('y/mai', X, Y, { ...O, fill: c, add: 1, a: (0.12 + 0.12 * Math.sin(game.t * 9 + i)) * k, d: O.d + 1 });
      }
    };
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 6);
        phien(30 - 8 * Math.min(1, t * 5) + 3 * Math.sin(t * 4), t * 2.6, k, 0.44);
        gfx.ell(1, c, p.x, p.y - 16, 27, 25, 0.08 * k);
        lucGiac(1, p.x, p.y - 16, 27, c, 2.2, 0.5 * k, 0.94);
        // mỗi lần đỡ được thì vòng dưới chân sáng thêm một bậc
        for (let j = 0; j < Math.min(4, p.phanN ?? 0); j++) {
          gfx.ring(0, j % 2 ? '#ffffff' : c, p.x, p.y, 20 + j * 6, 13 + j * 4, 2, 0.75);
        }
        gfx.light(p.x, p.y - 14, 90, c, 0.8 * k);
      },
    });
    for (let i = 0; i < 4; i++) {
      later(0.5 + i * 0.72, () => {
        hitArea(p.x, p.y, 54, 0.42, el, { sk: 1, knockback: 24, noReact: i ? 1 : 0 });
        song(p.x, p.y, 54, c, 0.4);
      });
    }
    later(L, () => {
      const n = Math.min(4, p.phanN ?? 0);
      const { x, y } = p;
      hitArea(x, y, 72, 1.7 + 0.4 * n, el, { sk: 1, knockback: 90, stun: 0.4 });
      addFx({
        l: 0.34,
        draw() {
          const u = this.t / 0.34;
          phien(22 + 62 * u, this.t * 9, 1 - u, 0.44 + 0.2 * u);
        },
      });
      boomFx(x, y, 44, el);
      song(x, y, 80, c, 0.5);
      shakeScreen(7 + n);
      playSound('explosion', 1, 0.5);
      playSound('parry', 0.5, 0.5);
    });
  },

  // cự quy đội núi trồi lên dưới chân mục tiêu, rồi giậm hai lần rung cả vùng
  yt_huyen(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.7, a, jump: 0.5 };
    p.steel = Math.max(p.steel, 3);
    const at = { x: T.x, y: T.y };
    const LEN = 0.7;
    const GIAM = [1.35, 1.95];
    const L = 2.7;
    const R = 96;
    const trai = Math.cos(a) < 0;
    playSound('boss_roar', 0.5, 0.65);
    playSound('magic_cast', 0.4, 0.5);
    addFx({
      lay: 0,
      l: LEN,
      up() {
        if (!T.dead && this.t < 0.4) {
          at.x = T.x;
          at.y = T.y;
        }
      },
      draw() {
        const k = this.t / LEN;
        gfx.ell(0, c, at.x, at.y, R * 0.8 * k, R * 0.54 * k, 0.3 * k);
        for (let j = 0; j < 3; j++) {
          const u = 1 - ((this.t * 1.4 + j / 3) % 1);
          gfx.ring(0, j ? c : '#ffffff', at.x, at.y, R * u, R * 0.68 * u, 2.4, 0.8 * k * (1 - u));
        }
        for (let i = 0; i < 3; i++) {
          addSparks(at.x + rand(-50, 50), at.y + rand(-24, 24), c, 1, 20, { up: 50, g: 120 });
        }
      },
    });
    addFx({
      l: L,
      draw() {
        const t = this.t;
        if (t < LEN - 0.12) {
          return;
        }
        const len = clamp((t - LEN + 0.12) / 0.2, 0, 1);
        const k = len * clamp((L - t) * 2.6, 0, 1);
        // chồm lên trước mỗi lần giậm
        let nhac = 0;
        for (const g of GIAM) {
          const d = t - (g - 0.32);
          if (d > 0 && d < 0.32) {
            nhac = Math.sin((d / 0.32) * Math.PI) * 20;
          }
        }
        const s = 0.88;
        const O = {
          fx: trai,
          sx: s,
          sy: s * (0.25 + 0.75 * len) * (nhac ? 1.03 : 1),
          z: nhac,
          r: ((trai ? 1 : -1) * nhac) / 260,
          // đứng sau bầy quái, quái ngang chân nó vẫn thấy rõ
          d: 100 + toPxY(at.y) - 34,
        };
        gfx.ell(0, '#000000', at.x, at.y - 4, 70, 22, 0.4 * k);
        drawSprite('y/cu_quy', at.x, at.y + 2, { ...O, t: toneOf(el), ov: 1, a: 0.95 * k });
        drawSprite('y/cu_quy', at.x, at.y + 2, { ...O, fill: c, add: 1, a: (0.1 + 0.3 * (1 - len)) * k, d: O.d + 1 });
        // thác đổ từ ba ngọn núi trên lưng
        for (let i = 0; i < 9; i++) {
          const u = (t * 1.6 + i * 0.31) % 1;
          const X = at.x + (i - 4) * 7;
          const Y = at.y - (54 + (4 - Math.abs(i - 4)) * 5) + u * 28 - nhac / UNIT;
          gfx.line(1, i % 2 ? '#ffffff' : c, X, Y, X, Y + 8, 1.8, 0.6 * k * (1 - u));
        }
        gfx.light(at.x, at.y - 30, 210, c, k);
      },
    });
    later(LEN, () => {
      hitArea(at.x, at.y, 82, 2.9, el, { sk: 1, stun: 1, knockback: 80 });
      boomFx(at.x, at.y, 60, el);
      song(at.x, at.y, 104, c, 0.6);
      for (let i = 0; i < 8; i++) {
        const q = (i * TAU) / 8 + 0.2;
        spikeFx(at.x + Math.cos(q) * 78, at.y + Math.sin(q) * 50, el, 0.8, 0.5);
        dustFx(at.x + Math.cos(q) * 84, at.y + Math.sin(q) * 56, 3);
      }
      addShield(p.max * 0.12, 5);
      shakeScreen(12);
      game.stop = 0.08;
      playSound('explosion', 0.45, 0.75);
    });
    GIAM.forEach((g, i) =>
      later(g, () => {
        hitArea(at.x, at.y, R + 6 * i, 1.35, el, { sk: 1, stun: 0.45, knockback: 34 });
        song(at.x, at.y, R + 14 * i, c, 0.55);
        song(at.x, at.y, (R + 14 * i) * 0.6, '#ffffff', 0.4);
        for (const f of [-1, 1]) {
          dustFx(at.x + f * 46, at.y + 8, 9);
        }
        for (const e of foesIn(at.x, at.y, R)) {
          e.slow = Math.max(e.slow, 1.2);
        }
        shakeScreen(10);
        playSound('hit_heavy', 0.45, 0.7);
      }),
    );
  },
};
