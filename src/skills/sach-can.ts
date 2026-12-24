// Vũ kỹ học từ sách cho kiếm, đao, thương, quyền (T33, docs/39). Đặt vào ô nối, dùng được khí ấn của vũ khí.
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, dustFx, fistFX, ringFx, slashFx, spikeFx, thrustFX } from '../combat/fx';
import { hitArc, hitLine, lunge } from '../combat/hits';
import { addSeal, ensureSeals, sealCount, sealsOf } from '../combat/seals';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, clamp, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { AS_SKILL, fallFx, foesIn } from './shared';

export const SACH_CAN: Record<string, SkillCast> = {
  // ===== KIẾM =====
  kiem_vu(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const n = 8 + 2 * sealCount('kiem');
    const { x, y } = T;
    playSound('slash', 0.6, 0.5);
    addFx({
      lay: 0,
      l: 1.25,
      draw() {
        const k = Math.min(1, this.t * 6) * clamp((1.25 - this.t) * 4, 0, 1);
        gfx.ell(0, c, x, y, 46 * k, 32 * k, 0.14);
        gfx.ring(0, c, x, y, 46 * k, 32 * k, 2.4, 0.85 * k);
        gfx.ring(0, '#ffffff', x, y, 38 * k, 26 * k, 1, 0.6 * k);
        gfx.light(x, y, 90, c, 0.8 * k);
      },
    });
    for (let i = 0; i < n; i++) {
      later(0.1 + i * (0.8 / n), () => {
        const z = i * 2.4;
        const r = i % 4 ? 12 + ((i * 7) % 24) : 0;
        const X = x + Math.cos(z) * r;
        const Y = y + Math.sin(z) * r * 0.7;
        fallFx(
          'fly',
          X,
          Y,
          0.2,
          1.35,
          c,
          () => {
            hitArea(X, Y, 23, 0.27, el, AS_SKILL);
            burstFx(X, Y - 4, 13, el, 0.9);
            ringFx(X, Y, 16, c, 0.25, 0);
            // kiếm cắm lại một lúc rồi tan
            addFx({
              l: 0.6,
              draw() {
                drawSprite('fly', X, Y, { r: Math.PI / 2, s: 1.2, z: 9, a: clamp((0.6 - this.t) * 4, 0, 1) });
              },
            });
            if (i % 3 == 0) {
              shakeScreen(3);
              playSound('slash', rand(1.2, 1.6), 0.3);
            }
          },
          { el, R: 14, h: 220 },
        );
      });
    }
    later(1, () => elementVerb(el, { t: 'ring', x, y, a, r: 30, w: 'kiem', sm: 1 }, foesIn(x, y, 44)));
  },

  kiem_tran(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const R = 56;
    const L = 3.1;
    const at = (i: number, t: number) => {
      const z = (i * TAU) / 8 + t * 0.9;
      const k = Math.min(1, t * 5) * (t > L - 0.25 ? clamp((L - t) * 4, 0, 1) : 1);
      return { x: x + Math.cos(z) * R * k, y: y + Math.sin(z) * R * 0.68 * k, k };
    };
    let m = 0;
    playSound('portal', 1.2, 0.5);
    addFx({
      l: L,
      up() {
        if (this.t > 0.35 + m * 0.42 && m < 6) {
          m++;
          for (const e of foesIn(x, y, R)) {
            hitFoe(e, 0.36 + 0.03 * n, el, AS_SKILL);
            e.slow = Math.max(e.slow, 0.8);
          }
          playSound('slash', 1.2 + m * 0.06, 0.3);
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 5) * clamp((L - t) * 5, 0, 1);
        drawSprite('ciB', x, y, { s: 0.92 * k, r: 0, a: 0.55 * k, t: c, d: GROUND_D });
        gfx.ell(0, c, x, y, R * k, R * 0.68 * k, 0.12);
        // hai nửa âm dương quay ngược nhau
        for (const s of [0, Math.PI]) {
          const z = -t * 1.6 + s;
          gfx.ell(0, s ? '#ffffff' : c, x + Math.cos(z) * 20 * k, y + Math.sin(z) * 13 * k, 13 * k, 9 * k, 0.4);
        }
        const beat = clamp(1 - (((t - 0.35) % 0.42) + 0.42) * 3.2 + 0.35, 0, 1);
        for (let i = 0; i < 8; i++) {
          const q = at(i, t);
          const o = at((i + 3) % 8, t);
          gfx.line(0, c, q.x, q.y, o.x, o.y, 1.6 + 3 * beat, (0.3 + 0.6 * beat) * k);
          drawSprite('fly', q.x, q.y, { r: Math.PI / 2, s: 1.15, z: 12, a: k });
          gfx.glow(q.x, q.y - 9, 12, c, 0.5 * k);
        }
        gfx.light(x, y, 120, c, (0.7 + 0.8 * beat) * k);
      },
      end() {
        boomFx(x, y, 46, el);
        hitArea(x, y, R, 1.4 + 0.1 * n, el, { sk: 1, stun: 0.3 });
        elementVerb(el, { t: 'ring', x, y, a, r: 34, w: 'kiem' }, foesIn(x, y, R));
        shakeScreen(7);
        playSound('explosion', 1.1, 0.5);
      },
    });
    addSeal('kiem', x, y);
  },

  // ===== ĐAO =====
  dao_nguyet(el, c, a) {
    const p = game.p;
    p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
    playSound('chop', 0.7, 0.5);
    later(0.13, () => {
      slashFx(a, 50, 1, el, 2);
      shakeScreen(6);
      addShot({
        x: p.x + Math.cos(a) * 22,
        y: p.y - BODY_Y + Math.sin(a) * 22,
        a,
        v: 380,
        l: 1.6,
        back: 0.48,
        co: 2,
        el,
        k: 'wave',
        big: 2.1,
        pierce: 99,
        r: 27,
        c,
        sk: 1,
        knockback: 60,
        stun: 0.2,
      });
      const x0 = p.x;
      const y0 = p.y;
      // nguyệt nhận bay qua đâu thì rạch đất tới đó, gặp vết nứt cũ thì vết nứt nổ
      const old = new Set(sealsOf('dao').map((o) => o.id));
      for (const [i, d] of [48, 100].entries()) {
        later(0.12 + i * 0.16, () => {
          const X = x0 + Math.cos(a) * d;
          const Y = y0 + Math.sin(a) * d;
          spikeFx(X, Y + 3, el, 0.8, 0.3);
          dustFx(X, Y, 5);
          addSeal('dao', X, Y, { a: a + rand(-0.4, 0.4) });
        });
      }
      for (const o of sealsOf('dao')) {
        const u = (o.x - x0) * Math.cos(a) + (o.y - y0) * Math.sin(a);
        const v = Math.abs(-(o.x - x0) * Math.sin(a) + (o.y - y0) * Math.cos(a));
        if (old.has(o.id) && u > 0 && u < 160 && v < 34) {
          later(u / 380, () => {
            spikeFx(o.x, o.y + 3, el, 1.05, 0.3);
            burstFx(o.x, o.y - 10, 24, el);
            hitArea(o.x, o.y, 30, 0.65, el, AS_SKILL);
          });
        }
      }
    });
  },

  dao_cuong(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const n = sealCount('dao');
    const cut = (i: number, z: number) => {
      const p = game.p;
      p.swing = { t: 0, d: 0.15, a: z, fr: [i % 2 ? 6 : 7] };
      p.attackT = 0.2;
      lunge(z, 90);
      hitArc(z, 52, 2.5, 0.6 + 0.03 * n, el, { sk: 1, st: 0, knockback: 12, stop: 0.02, lifesteal: 0.04 });
      slashFx(z, 48, i % 2 ? -1 : 1, el, 1.75);
      addSparks(p.x + Math.cos(z) * 34, p.y - BODY_Y + Math.sin(z) * 34, c, 5, 150, { a: z });
      shakeScreen(3);
      playSound('chop', 1 + i * 0.07, 0.4);
    };
    for (let i = 0; i < 6; i++) {
      later(i * 0.13, () => cut(i, game.p.aim + (i % 2 ? 0.22 : -0.22)));
    }
    later(0.86, () => {
      const p = game.p;
      const z = p.aim;
      const X = p.x + Math.cos(z) * 38;
      const Y = p.y + Math.sin(z) * 38;
      p.swing = { t: 0, d: 0.4, a: z, fr: [5, 8, 8], jump: 0.5 };
      later(0.12, () => {
        playVfx('bo_chem', X, Y, { el, s: 1.1, v: 1.6, d: DEPTH_TOP + 9 });
        boomFx(X, Y, 44, el);
        hitArea(X, Y, 44, 1.7 + 0.12 * n, el, { sk: 1, stun: 0.5, knockback: 120, lifesteal: 0.05 });
        elementVerb(el, { t: 'fan', x: p.x, y: p.y, a: z, r: 60, w: 'dao', sm: 1 }, foesIn(X, Y, 44));
        shakeScreen(9);
        game.stop = 0.05;
        playSound('explosion', 0.8, 0.55);
      });
    });
  },

  // ===== THƯƠNG =====
  thuong_long(el, c, a) {
    const p = game.p;
    const n = sealCount('thuong');
    p.swing = { t: 0, d: 0.45, a, fr: [5, 7, 7, 7] };
    playSound('boss_roar', 1.6, 0.35);
    later(0.1, () => {
      const x0 = p.x;
      const y0 = p.y;
      const seen = new Set<Foe>();
      const len = 172;
      const left = Math.cos(a) < 0;
      thrustFX(a, 80, el, { w: 1.6, l: 0.3 });
      const pos = (u: number, w: number) => {
        const s = Math.sin(u / 21 + w) * 9 * Math.min(1, u / 40);
        return [x0 + Math.cos(a) * u - Math.sin(a) * s, y0 + Math.sin(a) * u + Math.cos(a) * s * 0.7];
      };
      let dust = 0;
      addFx({
        l: 0.62,
        up() {
          const u = Math.min(1, this.t / 0.42) * len;
          for (const e of game.foes) {
            if (e.dead || e.born > 0 || seen.has(e)) {
              continue;
            }
            const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
            const v = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a));
            if (k > -8 && k < u + 14 && v < 20 + e.r) {
              seen.add(e);
              hitFoe(e, 2.3 + 0.14 * n, el, { sk: 1, stun: 0.3, a, knockback: 110 });
              burstFx(e.x, e.y - BODY_Y, 20, el);
            }
          }
          if (dust * 26 < u) {
            dust++;
            const [X, Y] = pos(dust * 26, 0);
            dustFx(X, Y, 4);
            shakeScreen(3);
          }
        },
        draw() {
          const u = Math.min(1, this.t / 0.42) * len;
          const k = clamp((0.62 - this.t) * 6, 0, 1);
          // thân rồng là chuỗi khí uốn sóng, đầu rồng đi trước
          for (let i = 11; i > 0; i--) {
            const v = u - i * 10;
            if (v < 0) {
              continue;
            }
            const [X, Y] = pos(v, this.t * 9);
            const [X2, Y2] = pos(v + 10, this.t * 9);
            gfx.line(1, c, X, Y - BODY_Y, X2, Y2 - BODY_Y, 13 - i * 0.9, 0.55 * k);
            gfx.line(1, '#ffffff', X, Y - BODY_Y, X2, Y2 - BODY_Y, 4 - i * 0.25, 0.8 * k);
          }
          const [hx, hy] = pos(u, this.t * 9);
          gfx.glow(hx, hy - BODY_Y, 28, c, 0.35 * k);
          gfx.light(hx, hy, 100, c, 0.7 * k);
          drawSprite('b/long/2', hx, hy + 10, { fx: left, s: 0.5, a: 0.35 * k, fill: c, add: 1, d: DEPTH_TOP + 8 });
          drawSprite('b/long/2', hx, hy + 10, { fx: left, s: 0.5, a: 0.95 * k, d: DEPTH_TOP + 7 });
        },
      });
      later(0.4, () =>
        elementVerb(
          el,
          { t: 'line', x: x0, y: y0, a, r: len * 0.8, w: 'thuong', sm: 1 },
          [...seen].filter((e) => !e.dead),
        ),
      );
      addSeal('thuong', x0 + Math.cos(a) * 120, y0 + Math.sin(a) * 120, { a });
    });
  },

  thuong_vu(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const n = sealCount('thuong');
    for (let i = 0; i < 14; i++) {
      later(i * 0.055, () => {
        const p = game.p;
        const z = p.aim + [-0.3, 0.12, -0.12, 0.3, 0, -0.22, 0.22][i % 7];
        p.swing = { t: 0.02, d: 0.09, a: z, fr: [i % 2 ? 7 : 8] };
        p.attackT = 0.12;
        hitLine(z, 74, 9, 0.25 + 0.012 * n, el, { sk: 1, st: 0, knockback: 6, stop: 0 });
        thrustFX(z, 74, el, { w: 0.7, l: 0.13, side: (i % 3) * 5 - 5, sang: 0.3 });
        // cánh hoa lê bay theo mũi thương
        for (const s of [0.5, 0.8, 1]) {
          addSparks(p.x + Math.cos(z) * 74 * s, p.y - BODY_Y + Math.sin(z) * 74 * s, i % 2 ? '#ffffff' : c, 2, 70, {
            l: 1.8,
            g: 40,
          });
        }
        playSound('swing', 1.3 + (i % 5) * 0.08, 0.28);
      });
    }
    later(0.84, () => {
      const p = game.p;
      const z = p.aim;
      p.swing = { t: 0, d: 0.32, a: z, fr: [5, 7, 7] };
      lunge(z, 130);
      later(0.07, () => {
        const h = hitLine(z, 96, 16, 1.4 + 0.09 * n, el, { sk: 1, st: 0, stun: 0.35, knockback: 120, stop: 0.05 });
        thrustFX(z, 100, el, { w: 2, l: 0.32 });
        const X = p.x + Math.cos(z) * 78;
        const Y = p.y + Math.sin(z) * 78;
        boomFx(X, Y, 30, el);
        elementVerb(el, { t: 'pt', x: X, y: Y, a: z, w: 'thuong', sm: 1 }, h);
        addSparks(X, Y - BODY_Y, '#ffffff', 26, 170, { l: 1.7, g: 60 });
        shakeScreen(6);
        playSound('hit_heavy', 1.2, 0.45);
      });
    });
  },

  // ===== QUYỀN =====
  quyen_an(el, c, a, T) {
    const n = sealCount('quyen');
    const { x, y } = T;
    const p = game.p;
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 7, 7] };
    playSound('magic_cast', 0.6, 0.5);
    const S = 1 + 0.05 * n;
    // chưởng ấn khổng lồ ép từ trên xuống
    addFx({
      l: 0.42,
      draw() {
        const k = this.t / 0.42;
        const h = 130 * (1 - k * k);
        gfx.ell(0, c, x, y, 44 * S * k, 30 * S * k, 0.25);
        gfx.ring(0, c, x, y, 44 * S, 30 * S, 2.4, 0.35 + 0.6 * k);
        palm(x, y - 8 - h, 34 * S, c, 0.45 + 0.5 * k);
        gfx.light(x, y, 110, c, 1.2 * k);
      },
      end() {
        boomFx(x, y, 46 * S, el);
        ringFx(x, y, 70, '#ffffff', 0.4, 0);
        for (let i = 0; i < 8; i++) {
          const z = (i * TAU) / 8;
          spikeFx(x + Math.cos(z) * 36 * S, y + Math.sin(z) * 25 * S, el, 0.65, 0.3);
        }
        hitArea(x, y, 46 * S, 2.5 + 0.17 * n, el, { sk: 1, stun: 0.6, knockback: 60 });
        elementVerb(el, { t: 'pt', x, y, a, w: 'quyen', sm: 1 }, foesIn(x, y, 46));
        // dấu bàn tay in lại trên đất
        addFx({
          lay: 0,
          l: 1.1,
          draw() {
            palm(x, y, 34 * S, c, 0.6 * clamp((1.1 - this.t) * 2, 0, 1), 0);
          },
        });
        shakeScreen(9);
        game.stop = 0.05;
        playSound('explosion', 0.75, 0.6);
        addSeal('quyen', p.x, p.y);
      },
    });
  },

  quyen_anh(el, c) {
    const n = sealCount('quyen');
    const L = 1.05;
    const p = game.p;
    const own = p.aim;
    // hộ pháp nghìn tay đứng sau lưng
    addFx({
      l: L + 0.25,
      draw() {
        const k = Math.min(1, this.t * 6) * clamp((L + 0.25 - this.t) * 5, 0, 1);
        const left = Math.cos(own) < 0;
        for (let i = 0; i < 8; i++) {
          const z = -Math.PI / 2 + (i - 3.5) * 0.42 + Math.sin(this.t * 9 + i) * 0.06;
          const x = p.x + Math.cos(z) * 34;
          const y = p.y - 24 + Math.sin(z) * 30;
          gfx.line(1, c, p.x, p.y - 22, x, y, 4, 0.3 * k);
          drawSprite(`bu/${el}/2`, x, y, { s: 0.42, a: 0.8 * k, r: z, d: DEPTH_TOP + 2 });
        }
        drawSprite('atuB/0', p.x - Math.cos(own) * 6, p.y - 2, {
          fx: left,
          s: 0.4,
          a: 0.55 * k,
          t: c,
        });
        gfx.light(p.x, p.y, 90, c, 0.35 * k);
      },
    });
    for (let i = 0; i < 18; i++) {
      later(0.08 + i * 0.052, () => {
        const a = p.aim;
        p.swing = { t: 0.01, d: 0.08, a, fr: [i % 2 ? 7 : 8] };
        p.attackT = 0.12;
        const side = ((i * 11) % 34) - 17;
        if (i % 2) {
          burstFx(p.x + Math.cos(a) * 38 - Math.sin(a) * side, p.y - BODY_Y + Math.sin(a) * 38 + Math.cos(a) * side, 9, el);
        } else {
          fistFX(a, el, 24 + ((i * 5) % 22), 0.55, side);
          hitArc(a, 58, 1.7, 0.28 + 0.016 * n, el, { sk: 1, st: 0, stun: 0.1, knockback: 8, stop: 0 });
          playSound('punch', 1.1 + (i % 6) * 0.06, 0.32);
        }
      });
    }
    later(L, () => {
      const a = p.aim;
      p.swing = { t: 0, d: 0.35, a, fr: [5, 7, 7] };
      addShot({
        x: p.x + Math.cos(a) * 22,
        y: p.y - BODY_Y + Math.sin(a) * 22,
        a,
        v: 320,
        l: 0.4,
        co: 1.25 + 0.11 * n,
        el,
        sk: 1,
        k: 'fist',
        big: 1.9,
        pierce: 99,
        r: 25,
        c,
        knockback: 210,
        stun: 0.4,
      });
      const X = p.x + Math.cos(a) * 34;
      const Y = p.y + Math.sin(a) * 34;
      boomFx(X, Y, 34, el);
      elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 44, arc: 1.6, w: 'quyen', sm: 1 }, foesIn(X, Y, 40));
      shakeScreen(8);
      playSound('explosion', 1, 0.5);
    });
  },
};

/** Bàn tay bằng nét sáng: lòng bàn tay và năm ngón */
function palm(x: number, y: number, r: number, c: string, a: number, lay = 1) {
  gfx.ell(lay, c, x, y + r * 0.22, r * 0.62, r * 0.46, a * 0.75);
  gfx.ell(lay, '#ffffff', x, y + r * 0.22, r * 0.4, r * 0.28, a * 0.45);
  for (let i = 0; i < 5; i++) {
    const z = -Math.PI / 2 + (i - 2) * 0.4;
    const l = r * (i == 0 || i == 4 ? 0.82 : 1.08);
    const bx = x + Math.cos(z) * r * 0.42;
    const by = y + Math.sin(z) * r * 0.24;
    gfx.line(lay, c, bx, by, x + Math.cos(z) * l, y + Math.sin(z) * l * 0.74, r * 0.42, a);
    gfx.line(lay, '#ffffff', bx, by, x + Math.cos(z) * l * 0.94, y + Math.sin(z) * l * 0.7, r * 0.15, a * 0.8);
  }
}
