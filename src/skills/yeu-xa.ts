// Bốn chiêu của xà nhân (T19): quấn, sương độc, liên hoàn nanh, vạn xà triều tông. Gieo yêu độc rồi hút sinh lực.
import type { ElementId, Foe, SkillCast } from '../types';
import { boomFx, burstFx, ringFx } from '../combat/fx';
import { playVfx, toneOf, vfxIndex } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleDiff, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { addPoison, poisonOf } from '../core/yeu-than';
import { DEPTH_TOP, drawSprite, gfx, toPxY } from '../render/view';
import { foesIn } from './shared';
import { giveSeal } from './yeu-ho-ly';

/** Rắn linh khí bay từ (x0, y0) tới (x1, y1) trong l giây */
function snakeFly(x0: number, y0: number, x1: number, y1: number, l: number, el: ElementId, c: string, s = 1, end?: () => void) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      drawSprite('y/ran/' + (Math.floor(this.t * 22) % 3), x, y, {
        r: a,
        fy: Math.cos(a) < 0,
        s,
        t: toneOf(el),
        ov: 1,
        a: Math.min(1, u * 6),
        d: DEPTH_TOP + 6,
      });
      gfx.glow(x, y, 16 * s, c, 0.3);
    },
    end,
  });
}

/** Một đốt thân: lớp tối dưới làm viền, lớp sáng trên có vảy. Xếp dày thì thành ống liền. */
function segment(x: number, y: number, s: number, z: number, d: number, el: ElementId, a: number) {
  drawSprite('y/mang/than', x, y, { s: s * 1.16, z, fill: '#101820', a, d: d - 9 });
  drawSprite('y/mang/than', x, y, { s, z, t: toneOf(el), ov: 1, a, d });
}

/** Thân rắn quấn quanh một điểm, n đốt, cao dần lên */
function coil(at: { x: number; y: number }, r: number, el: ElementId, c: string, l: number, s = 0.42) {
  const n = 60;
  addFx({
    l,
    draw() {
      const t = this.t;
      const k = Math.min(1, t * 8) * clamp((l - t) * 5, 0, 1);
      const sq = 1 - 0.1 * Math.abs(Math.sin(t * 9));
      const N = Math.floor(n * Math.min(1, t * 5));
      for (let i = 0; i < N; i++) {
        const q = i * 0.3 + t * 5;
        const y = at.y + Math.sin(q) * r * 0.42 * sq;
        const w = s * (0.45 + 0.55 * Math.sin((i / n) * Math.PI));
        segment(
          at.x + Math.cos(q) * r * sq,
          y,
          w,
          3 + i * 0.62,
          100 + toPxY(at.y) + (Math.sin(q) > 0 ? 24 : -14) + i * 0.02,
          el,
          k,
        );
      }
      gfx.ring(0, c, at.x, at.y, r * 1.3, r * 0.8, 2, 0.6 * k);
      gfx.light(at.x, at.y, r * 3, c, 0.7 * k);
    },
  });
}

export const YEU_XA: Record<string, SkillCast> = {
  // rắn linh khí phóng tới quấn chặt mục tiêu, siết ba lần
  yt_quan(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.34, a };
    giveSeal(T);
    playSound('swing', 0.9, 0.5);
    const at = { x: T.x, y: T.y };
    snakeFly(p.x + Math.cos(a) * 10, p.y - BODY_Y, T.x, T.y - BODY_Y, 0.18, el, c, 1.3, () => {
      if (!T.dead) {
        at.x = T.x;
        at.y = T.y;
      }
      coil(at, 17, el, c, 1.1);
      const bind = () => foesIn(at.x, at.y, 26);
      for (const e of bind()) {
        hitFoe(e, 0.7, el, { sk: 1, stun: 1, lifesteal: 0.05 });
        addPoison(e, 2, el);
      }
      playSound('magic_hit', 0.8, 0.5);
      for (let i = 0; i < 3; i++) {
        later(0.3 + i * 0.27, () => {
          for (const e of bind()) {
            hitFoe(e, 0.42, el, { sk: 1, lifesteal: 0.05, noReact: 1 });
          }
          ringFx(at.x, at.y - 8, 20, c, 0.24);
          addSparks(at.x, at.y - BODY_Y, c, 5, 90);
          playSound('punch', 0.8, 0.3);
        });
      }
    });
  },

  // phun sương độc phủ một vùng bốn giây
  yt_doc(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.5, a };
    playSound('magic_cast', 0.7, 0.5);
    const x = T.x;
    const y = T.y;
    const R = 54;
    const L = 4.2;
    // luồng hơi từ miệng tới chỗ đặt sương
    addFx({
      l: 0.4,
      draw() {
        const u = this.t / 0.4;
        for (let i = 0; i < 8; i++) {
          const v = clamp(u * 1.5 - i * 0.07, 0, 1);
          const X = p.x + (x - p.x) * v;
          const Y = p.y - BODY_Y + (y - p.y + 4) * v + Math.sin(i * 2 + u * 12) * 5 * v;
          gfx.glow(X, Y, 8 + v * 16, c, 0.35 * (1 - u * 0.6));
        }
      },
    });
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 3) * clamp((L - t) * 1.6, 0, 1);
        gfx.ell(0, c, x, y, R * k, R * 0.7 * k, 0.16 * k);
        gfx.ring(0, c, x, y, R * k, R * 0.7 * k, 2, 0.45 * k);
        for (let i = 0; i < 11; i++) {
          const q = i * 2.4 + t * (i % 2 ? 0.5 : -0.4);
          const r = R * (0.2 + 0.75 * ((i * 0.37) % 1));
          const f = vfxIndex('khoi', (t * 0.55 + i * 0.09) % 0.62) ?? 0;
          drawSprite('v/khoi/' + (2 + (f % 7)), x + Math.cos(q) * r, y + Math.sin(q) * r * 0.66 - 6, {
            s: 0.85 + 0.25 * Math.sin(t * 2 + i),
            r: q * 0.3,
            t: toneOf(el),
            ov: 1,
            a: 0.42 * k,
            d: DEPTH_TOP + 2,
          });
        }
        // hai bóng rắn lượn trong sương
        for (let i = 0; i < 2; i++) {
          const q = t * 1.7 + i * Math.PI;
          drawSprite('y/ran/' + (Math.floor(t * 9 + i) % 3), x + Math.cos(q) * R * 0.6, y + Math.sin(q) * R * 0.42 - 4, {
            r: q + Math.PI / 2,
            fy: Math.sin(q) > 0,
            s: 0.85,
            t: toneOf(el),
            ov: 1,
            a: 0.8 * k,
            d: DEPTH_TOP + 3,
          });
        }
        gfx.light(x, y, 110, c, 0.5 * k);
      },
    });
    for (let i = 0; i < 8; i++) {
      later(0.35 + i * 0.47, () => {
        for (const e of foesIn(x, y, R)) {
          hitFoe(e, 0.3, el, { sk: 1 });
          addPoison(e, 1, el);
          e.slow = Math.max(e.slow, 0.8);
        }
        addSparks(x + rand(-34, 34), y + rand(-20, 20), c, 3, 20, { up: 46, l: 2 });
      });
    }
  },

  // đầu mãng xà phóng ra cắn năm lần, kẻ trúng độc càng nhiều tầng càng đau
  yt_nha(el, c, a) {
    const p = game.p;
    const RG = 98;
    playSound('slash', 1.2, 0.4);
    const pick = (i: number): Foe | undefined => {
      const L = game.foes
        .filter((e) => !e.dead && !(e.born > 0) && dist(p, e) - e.r < RG && angleDiff(angleTo(p, e), a) < 1.3)
        .sort((u, v) => dist(p, u) - dist(p, v));
      return L[i % Math.max(1, Math.min(3, L.length))];
    };
    for (let i = 0; i < 5; i++) {
      later(i * 0.12, () => {
        const e = pick(i);
        const w = e ? angleTo(p, e) : a + (i - 2) * 0.16;
        const D = e ? Math.min(RG, dist(p, e)) : 70;
        const side = (i - 2) * 7;
        p.swing = { t: 0, d: 0.2, a: w };
        addFx({
          l: 0.3,
          draw() {
            const u = this.t < 0.11 ? (this.t / 0.11) ** 0.6 : 1 - ((this.t - 0.11) / 0.19) ** 1.6;
            const x0 = p.x - Math.sin(w) * side * 0.4;
            const y0 = p.y - BODY_Y - 4 + Math.cos(w) * side * 0.4;
            const hx = x0 + Math.cos(w) * D * u - Math.sin(w) * side * u;
            const hy = y0 + Math.sin(w) * D * u + Math.cos(w) * side * u;
            const k = clamp((0.3 - this.t) * 12, 0, 1);
            for (let j = 0; j < 16; j++) {
              const v = j / 16;
              const b = Math.sin(v * Math.PI) * side * 0.7;
              segment(
                x0 + (hx - x0) * v - Math.sin(w) * b,
                y0 + (hy - y0) * v + Math.cos(w) * b,
                0.26 + v * 0.16,
                0,
                DEPTH_TOP + 5 + v,
                el,
                k,
              );
            }
            drawSprite('y/mang/' + (this.t < 0.09 ? 2 : 0), hx, hy, {
              r: w,
              fy: Math.cos(w) < 0,
              s: 0.5,
              t: toneOf(el),
              ov: 1,
              a: k,
              d: DEPTH_TOP + 6,
            });
            gfx.light(hx, hy, 50, c, 0.7 * k);
          },
        });
        later(0.09, () => {
          if (e && !e.dead) {
            hitFoe(e, 0.62 + 0.07 * poisonOf(e), el, { sk: 1, a: w, lifesteal: 0.05, stop: 0.02 });
            addPoison(e, 1, el);
            playVfx('trung', e.x, e.y - BODY_Y, { el, s: 0.8, v: 1.8, d: DEPTH_TOP + 9 });
            shakeScreen(3);
          }
          playSound('hit_heavy', 1.3 + i * 0.05, 0.35);
        });
      });
    }
  },

  // cự mãng trồi lên quấn quanh bầy, vạn xà bơi về, cuối cùng đầu mãng xà bổ xuống
  yt_van(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.7, a };
    playSound('boss_roar', 1.2, 0.5);
    playSound('portal', 0.6, 0.5);
    const at = { x: T.x, y: T.y };
    const L = 3;
    const BITE = 2.2;
    const N = 74;
    const R = (t: number) => 74 - 16 * clamp((t - 0.4) / 1.4, 0, 1);
    addFx({
      l: L,
      up() {
        if (!T.dead && this.t < 0.4) {
          at.x = T.x;
          at.y = T.y;
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 4) * clamp((L - t) * 3, 0, 1);
        const r = R(t);
        const turn = Math.min(t, BITE) * 3.4 + a;
        const show = Math.floor(N * Math.min(1, t * 2.2));
        gfx.ell(0, c, at.x, at.y, r, r * 0.7, 0.14 * k);
        gfx.ring(0, c, at.x, at.y, r * 1.22, r * 0.86, 2, 0.5 * k);
        // thân: đuôi thon ở cuối, đốt phía trước che người, phía sau bị che
        for (let i = show - 1; i >= 0; i--) {
          const q = turn - i * 0.074;
          const y = at.y + Math.sin(q) * r * 0.7;
          const w = (1.08 - (i / N) ** 1.6 * 0.86) * (1 + 0.05 * Math.sin(t * 8 + i * 0.35));
          segment(at.x + Math.cos(q) * r, y, w, 9 + 3 * Math.sin(i * 0.24 + t * 6), 100 + toPxY(y), el, k);
        }
        // đầu: chạy theo vòng, tới lúc thì vươn cao rồi bổ xuống giữa
        const up = clamp((t - BITE + 0.5) / 0.3, 0, 1);
        const down = clamp((t - BITE + 0.14) / 0.14, 0, 1);
        const hx = at.x + Math.cos(turn) * r * (1 - down);
        const hy = at.y + Math.sin(turn) * r * 0.7 * (1 - down);
        const z = 14 + 84 * Math.sin((up * Math.PI) / 2) * (1 - down * down);
        const left = up ? Math.cos(turn) > 0 : Math.sin(turn) > 0;
        for (let j = 1; j < 14 && up > 0; j++) {
          const v = j / 14;
          const far = r * (1 - v * down * 0.8);
          segment(at.x + Math.cos(turn) * far, at.y + Math.sin(turn) * far * 0.7, 1.05, 10 + z * v, DEPTH_TOP + 3 + v, el, k);
        }
        drawSprite('y/mang/' + (up > 0 && down < 1 ? 2 : t % 0.7 < 0.2 ? 1 : 0), hx, hy, {
          fx: left,
          r: down > 0 ? (left ? -0.7 : 0.7) : 0,
          s: 1.05,
          z,
          t: toneOf(el),
          ov: 1,
          a: k,
          d: up > 0 ? DEPTH_TOP + 10 : 102 + toPxY(hy),
        });
        gfx.light(at.x, at.y, 200, c, 0.8 * k);
      },
    });
    // vạn xà: rắn nhỏ bơi từ ngoài vào
    for (let i = 0; i < 14; i++) {
      later(0.35 + i * 0.11, () => {
        const q = i * 2.4;
        const X = at.x + Math.cos(q) * 12;
        const Y = at.y + Math.sin(q) * 9;
        snakeFly(at.x + Math.cos(q) * 150, at.y + Math.sin(q) * 105, X, Y - 6, 0.36, el, c, 0.9, () => {
          hitArea(X, Y, 22, 0.24, el, { sk: 1, noReact: 1 });
          burstFx(X, Y - 6, 11, el, 0.8);
        });
      });
    }
    for (let i = 0; i < 6; i++) {
      later(0.45 + i * 0.27, () => {
        for (const e of foesIn(at.x, at.y, R(1) + 6)) {
          hitFoe(e, 0.42, el, { sk: 1, lifesteal: 0.03 });
          addPoison(e, 1, el);
          if (e.k != 'boss' && e.k != 'coc') {
            e.pull = { x: at.x + rand(-14, 14), y: at.y + rand(-10, 10), t: 0.26 };
          }
        }
        shakeScreen(3);
        playSound('punch', 0.6, 0.3);
      });
    }
    later(BITE, () => {
      hitArea(at.x, at.y, 72, 2.5, el, { sk: 1, stun: 0.9 });
      for (const e of foesIn(at.x, at.y, 72)) {
        addPoison(e, 5, el);
      }
      boomFx(at.x, at.y, 60, el);
      ringFx(at.x, at.y, 96, '#ffffff', 0.4, 0);
      addSparks(at.x, at.y - BODY_Y, c, 24, 210, { up: 80, g: 300 });
      shakeScreen(12);
      game.stop = 0.07;
      playSound('explosion', 0.7, 0.6);
      playSound('hit_heavy', 0.6, 0.6);
    });
  },
};
