// Vũ kỹ học từ sách cho cung, trượng, và các vũ kỹ ai cầm vũ khí gì cũng dùng được (T33, docs/39).
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, dustFx, pillarFx, ringFx, slashFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { BO_COT, GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { anKieu, boCam } from '../core/bo-binh';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { AS_SKILL, foesIn } from './shared';

/** Đại ấn bằng đồng: thân vuông, bậc, núm tròn, chữ triện màu linh căn khắc trên mặt trước */
function bigSeal(x: number, y: number, c: string, a: number) {
  const bar = (col: string, w: number, dy: number, h: number) => gfx.line(1, col, x - w, y - dy, x + w, y - dy, h, a);
  bar('#2c1a0c', 37, 15, 50);
  bar('#a06c28', 36, 15, 46);
  bar('#6b4315', 36, 3, 7);
  bar('#e6b955', 36, 27, 7);
  bar('#2c1a0c', 26, 35, 18);
  bar('#c08a36', 25, 35, 14);
  bar('#f0cd74', 25, 38, 4);
  gfx.ell(1, '#2c1a0c', x, y - 48, 15, 11, a);
  gfx.ell(1, '#b07a2c', x, y - 48, 13.5, 9.5, a);
  gfx.ell(1, '#f0cd74', x - 3, y - 51, 6, 3.5, a);
  // chữ triện: ba cột nét gấp khúc
  for (const [i, m] of [0b10111, 0b11101, 0b10111].entries()) {
    const X = x + (i - 1) * 21;
    for (let j = 0; j < 5; j++) {
      if ((m >> j) & 1) {
        gfx.line(1, c, X - 7, y - 6 - j * 4, X + 7, y - 6 - j * 4, 2.6, a);
      }
    }
    gfx.line(1, '#ffffff', X, y - 5, X, y - 23, 2, 0.8 * a);
  }
}

/** Đại ấn nện xuống đất: bóng to dần, tới nơi thì gọi end */
const slam = (x: number, y: number, t: number, c: string, R: number, end: () => void) =>
  addFx({
    l: t,
    draw() {
      const k = this.t / t;
      const h = 190 * (1 - k * k * k);
      gfx.ell(0, c, x, y, R * k, R * 0.68 * k, 0.24);
      gfx.ring(0, c, x, y, R, R * 0.68, 2.4, 0.3 + 0.6 * k);
      bigSeal(x, y + 10 - h, c, Math.min(1, this.t * 8));
      gfx.light(x, y, 110, c, 0.7 * k);
    },
    end,
  });

export const SACH_XA: Record<string, SkillCast> = {
  // ===== CUNG =====
  cung_van(el, c, a) {
    const p = game.p;
    p.swing = { t: 0, d: 0.4, a, fr: [5, 6, 7, 7] };
    playVfx('phu_van', p.x + Math.cos(a) * 20, p.y - BODY_Y + Math.sin(a) * 20, {
      el,
      mul: true,
      s: 0.6,
      v: 3,
      d: DEPTH_TOP + 4,
      doi: BO_COT,
    });
    playSound('arrow_shoot', 0.7, 0.55);
    later(0.14, () => {
      [-0.2, 0, 0.2].forEach((s, i) => {
        const z = a + s;
        addShot({
          x: p.x + Math.cos(z) * 16,
          y: p.y - BODY_Y + Math.sin(z) * 16,
          a: z,
          v: 470,
          l: 0.6,
          co: 1.4,
          el,
          sk: 1,
          k: 'arrow',
          big: 1.6,
          pierce: 99,
          r: 11,
          c,
          knockback: 60,
          mark: i == 1,
        });
        // vệt mây bị xé dọc đường tên
        const x0 = p.x;
        const y0 = p.y - BODY_Y;
        addFx({
          l: 0.55,
          draw() {
            const k = this.t / 0.55;
            const u = Math.min(1, this.t / 0.3) * 230;
            for (const q of [-1, 1]) {
              const w = q * (3 + 13 * k);
              const nx = -Math.sin(z) * w;
              const ny = Math.cos(z) * w;
              gfx.line(
                1,
                '#ffffff',
                x0 + Math.cos(z) * 24,
                y0 + Math.sin(z) * 24,
                x0 + Math.cos(z) * u + nx,
                y0 + Math.sin(z) * u + ny,
                2,
                0.55 * (1 - k),
              );
              gfx.line(
                1,
                c,
                x0 + Math.cos(z) * 24,
                y0 + Math.sin(z) * 24,
                x0 + Math.cos(z) * u + nx * 0.5,
                y0 + Math.sin(z) * u + ny * 0.5,
                3.4,
                0.45 * (1 - k),
              );
            }
          },
        });
      });
      ringFx(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, 30, c, 0.3);
      shakeScreen(5);
      playSound('arrow_shoot', 1.1, 0.5);
    });
    later(0.42, () => {
      const e = nearestFoe({ x: p.x + Math.cos(a) * 90, y: p.y + Math.sin(a) * 90 }, 110);
      if (e) {
        elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 150, w: 'cung', sm: 1 }, [e]);
      }
    });
  },

  cung_phuong(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const n = sealCount('cung');
    const p = game.p;
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 6, 7] };
    playSound('boss_roar', 2, 0.3);
    playVfx('chop_sang', p.x, p.y - BODY_Y, { el, rad: 30, v: 1.7 });
    later(0.18, () => {
      const x0 = p.x;
      const y0 = p.y;
      const seen = new Set<Foe>();
      const l = 0.55;
      const to = { x: T.x, y: T.y };
      const left = to.x < x0;
      playSound('fireball', 0.8, 0.5);
      addFx({
        l,
        up() {
          const k = Math.min(1, this.t / l) ** 1.4;
          const x = x0 + (to.x - x0) * k;
          const y = y0 + (to.y - y0) * k;
          for (const e of foesIn(x, y, 26)) {
            if (!seen.has(e)) {
              seen.add(e);
              hitFoe(e, 0.9, el, { sk: 1, a: Math.atan2(to.y - y0, to.x - x0), knockback: 30 });
            }
          }
          addSparks(x, y - 20, c, 2, 60, { l: 1.6 });
        },
        draw() {
          const k = Math.min(1, this.t / l) ** 1.4;
          const h = Math.sin(k * Math.PI) * 26;
          const x = x0 + (to.x - x0) * k;
          const y = y0 + (to.y - y0) * k;
          const flap = Math.sin(this.t * 26);
          // hai cánh lửa vỗ hai bên thân phượng
          for (const s of [-1, 1]) {
            drawSprite(`sl/${el}/2`, x + s * 20, y - 26 - h - flap * 5, {
              fx: s < 0,
              s: 0.95,
              r: s * (0.5 + 0.35 * flap),
              a: 0.85,
              d: DEPTH_TOP + 7,
            });
          }
          drawSprite(k < 0.5 ? 'b/tuoc/1' : 'b/tuoc/2', x, y + 6, {
            fx: left,
            s: 0.62,
            z: h * 2,
            a: 0.3,
            fill: c,
            add: 1,
            d: DEPTH_TOP + 9,
          });
          drawSprite(k < 0.5 ? 'b/tuoc/1' : 'b/tuoc/2', x, y + 6, { fx: left, s: 0.62, z: h * 2, d: DEPTH_TOP + 8 });
          drawSprite('th/' + el, x - Math.cos(a) * 40, y - 20 - h - Math.sin(a) * 40, {
            r: a,
            sx: 0.8,
            sy: 1.6,
            a: 0.7,
            d: DEPTH_TOP + 6,
          });
          gfx.glow(x, y - 20 - h, 38, c, 0.28);
          gfx.light(x, y, 120, c, 0.55);
        },
        end() {
          boomFx(to.x, to.y, 54, el);
          pillarFx(to.x, to.y, el, 1.4);
          ringFx(to.x, to.y, 78, '#ffffff', 0.45, 0);
          hitArea(to.x, to.y, 60, 3 + 0.17 * n, el, { sk: 1, stun: 0.4, knockback: 120 });
          elementVerb(el, { t: 'ring', x: to.x, y: to.y, a, r: 42, w: 'cung' }, foesIn(to.x, to.y, 60));
          const e = nearestFoe(to, 80);
          if (e) {
            addSeal('cung', e.x, e.y, { e });
          }
          // lông vũ rơi lả tả
          addFx({
            l: 1.1,
            draw() {
              const k = this.t / 1.1;
              for (let i = 0; i < 9; i++) {
                const z = i * 0.7;
                drawSprite('px', to.x + Math.cos(z) * (18 + i * 5) + Math.sin(this.t * 5 + i) * 6, to.y - 50 * (1 - k) - i * 3, {
                  sx: 2.6,
                  sy: 0.9,
                  r: Math.sin(this.t * 6 + i),
                  t: i % 2 ? '#ffffff' : c,
                  a: 1 - k * k,
                  d: DEPTH_TOP + 10,
                });
              }
            },
          });
          shakeScreen(9);
          game.stop = 0.05;
          playSound('explosion', 0.9, 0.6);
        },
      });
    });
  },

  // ===== TRƯỢNG =====
  truong_cau(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const p = game.p;
    const x0 = p.x + Math.cos(a) * 18;
    const y0 = p.y + Math.sin(a) * 18;
    const to = { x: T.x, y: T.y };
    const l = 0.85;
    let m = 0;
    playSound('portal', 0.9, 0.45);
    const spot = (t: number) => {
      const k = Math.min(1, t / l);
      const u = 1 - (1 - k) ** 2;
      return { x: x0 + (to.x - x0) * u, y: y0 + (to.y - y0) * u, r: 8 + 15 * k };
    };
    addFx({
      l,
      up() {
        const q = spot(this.t);
        if (this.t > m * 0.12) {
          m++;
          for (const e of foesIn(q.x, q.y, 50)) {
            hitFoe(e, 0.09, el, AS_SKILL);
            if (!e.dead && e.k != 'boss' && e.k != 'coc') {
              e.pull = { x: q.x, y: q.y, t: 0.18 };
            }
          }
        }
      },
      draw() {
        const q = spot(this.t);
        const y = q.y - BODY_Y - 4;
        gfx.ell(0, '#000000', q.x, q.y, q.r, q.r * 0.6, 0.25);
        gfx.glow(q.x, y, q.r * 2.2, c, 0.45);
        drawSprite(`bu/${el}/2`, q.x, y, { s: q.r / 15, r: this.t * 5, a: 0.9, d: DEPTH_TOP + 7 });
        gfx.ell(1, c, q.x, y, q.r * 0.8, q.r * 0.8, 0.5);
        gfx.ell(1, '#ffffff', q.x - q.r * 0.15, y - q.r * 0.15, q.r * 0.4, q.r * 0.4, 0.75);
        for (let i = 0; i < 3; i++) {
          const z = this.t * 7 + (i * TAU) / 3;
          gfx.ring(1, i ? c : '#ffffff', q.x, y, q.r * (1.25 + 0.2 * Math.sin(z)), q.r * (0.6 + 0.35 * Math.cos(z)), 1.8, 0.8);
        }
        gfx.light(q.x, q.y, 50 + q.r * 3, c, 0.6);
      },
      end() {
        boomFx(to.x, to.y, 52, el);
        ringFx(to.x, to.y, 74, '#ffffff', 0.4, 0);
        playVfx('song_chan', to.x, to.y, { el, rad: 62, v: 1.4, d: GROUND_D + 2 });
        hitArea(to.x, to.y, 54, 2 + 0.15 * n, el, { sk: 1, stun: 0.35, knockback: 90 });
        elementVerb(el, { t: 'pt', x: to.x, y: to.y, a, w: 'truong' }, foesIn(to.x, to.y, 54));
        addSeal('truong', to.x, to.y);
        shakeScreen(7);
        playSound('explosion', 1, 0.55);
      },
    });
  },

  truong_cung(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const cells = [4, 0, 8, 2, 6, 1, 7, 3, 5].map((i) => ({ x: x + ((i % 3) - 1) * 37, y: y + (Math.floor(i / 3) - 1) * 26 }));
    playSound('portal', 0.7, 0.5);
    for (const e of foesIn(x, y, 52)) {
      e.stun = Math.max(e.stun, e.k == 'boss' ? 0.3 : 1);
      e.slow = Math.max(e.slow, 2);
    }
    const fired = cells.map(() => 0);
    addFx({
      lay: 0,
      l: 1.75,
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 6) * clamp((1.75 - t) * 4, 0, 1);
        // chín ô cung kẻ sẵn, ô nào sắp nổ thì sáng lên
        for (const [i, q] of cells.entries()) {
          const w = 17.5 * k;
          const h = 12 * k;
          const hot = fired[i] ? 0 : clamp(1 - (0.35 + i * 0.1 - t) * 4, 0, 1);
          gfx.line(0, c, q.x - w, q.y - h, q.x + w, q.y - h, 2, 0.85 * k);
          gfx.line(0, c, q.x + w, q.y - h, q.x + w, q.y + h, 2, 0.85 * k);
          gfx.line(0, c, q.x + w, q.y + h, q.x - w, q.y + h, 2, 0.85 * k);
          gfx.line(0, c, q.x - w, q.y + h, q.x - w, q.y - h, 2, 0.85 * k);
          gfx.ell(0, hot > 0.5 ? '#ffffff' : c, q.x, q.y, 12 * k, 8 * k, 0.14 + 0.5 * hot);
          drawSprite(`ci/${i % 5}`, q.x, q.y, { s: 0.42 * k, a: 0.7 * k, t: c, d: GROUND_D + 1 });
        }
        gfx.light(x, y, 130, c, k);
      },
    });
    cells.forEach((q, i) =>
      later(0.35 + i * 0.1, () => {
        fired[i] = 1;
        pillarFx(q.x, q.y, el, i ? 0.95 : 1.4);
        burstFx(q.x, q.y - 8, i ? 20 : 30, el);
        hitArea(q.x, q.y, i ? 24 : 34, i ? 1.05 : 1.8 + 0.17 * n, el, { sk: 1, knockback: 0 });
        ringFx(q.x, q.y, 24, c, 0.25, 0);
        shakeScreen(i ? 3 : 6);
        playSound('magic_hit', 0.9 + i * 0.07, 0.4);
        if (i == 8) {
          elementVerb(el, { t: 'ring', x, y, a, r: 40, w: 'truong' }, foesIn(x, y, 52));
        }
      }),
    );
  },

  // ===== DÙNG CHUNG =====
  chung_dan(el, c, a, T) {
    const p = game.p;
    playSound('magic_cast', 1.3, 0.4);
    for (let i = 0; i < 3; i++) {
      const s = (i - 1) * 0.55;
      later(i * 0.09, () => {
        const z = a + s;
        const x = p.x + Math.cos(z) * 15;
        const y = p.y - BODY_Y - 4 + Math.sin(z) * 15;
        burstFx(x, y, 12, el);
        addShot({ x, y, a: z, v: 250, l: 1, co: 0.62, el, sk: 1, k: 'orb', home: 8, hd: 0.08, boom: 24, r: 9, c });
        playSound('magic_cast', 1.4 + i * 0.15, 0.3);
      });
    }
    later(0.5, () => elementVerb(el, { t: 'pt', x: T.x, y: T.y, a, w: 'truong', sm: 1 }, foesIn(T.x, T.y, 22)));
  },

  chung_bo(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const far = clamp(dist(p, T) + 22, 60, 165);
    const z = dist(p, T) > 6 ? angleTo(p, T) : a;
    const blink = (x: number, y: number) => {
      playVfx('loc', x, y, { el, s: 1, l: 0.5, v: 2 });
      ringFx(x, y, 30, c, 0.35, 0);
      addSparks(x, y - BODY_Y, c, 12, 120, { up: 50 });
    };
    blink(x0, y0);
    hitArea(x0, y0, 40, 0.7, el, { sk: 1, knockback: 80 });
    p.invulnT = Math.max(p.invulnT, 0.4);
    p.dash = { t: 0.12, a: z, v: far / 0.12 };
    playSound('swing', 0.7, 0.5);
    // đất rút ngắn lại dưới chân: các vạch chạy dồn vào nhau
    addFx({
      lay: 0,
      l: 0.4,
      draw() {
        const k = this.t / 0.4;
        for (let i = 0; i < 7; i++) {
          const u = (far * (i + 0.5)) / 7;
          const q = u + (far - u) * k * 0.7;
          const X = x0 + Math.cos(z) * q;
          const Y = y0 + Math.sin(z) * q;
          const w = 13 * (1 - k * 0.5);
          gfx.line(
            0,
            i % 2 ? '#ffffff' : c,
            X - Math.sin(z) * w,
            Y + Math.cos(z) * w * 0.7,
            X + Math.sin(z) * w,
            Y - Math.cos(z) * w * 0.7,
            3,
            0.85 * (1 - k),
          );
        }
      },
    });
    later(0.14, () => {
      const p1 = game.p;
      const e = nearestFoe(p1, 70);
      p1.aim = e ? angleTo(p1, e) : z + Math.PI;
      p1.swing = { t: 0, d: 0.3, a: p1.aim, fr: [7, 7] };
      blink(p1.x, p1.y);
      slashFx(p1.aim, 44, 1, el, 1.6);
      boomFx(p1.x, p1.y, 40, el);
      hitArea(p1.x, p1.y, 50, 1.6, el, { sk: 1, stun: 0.5, knockback: 60 });
      elementVerb(el, { t: 'ring', x: p1.x, y: p1.y, a: z, r: 34, w: 'kiem', sm: 1 }, foesIn(p1.x, p1.y, 50));
      const w = boCam();
      const quai = w != 'tay' && anKieu(w) == 'quai';
      if (w != 'tay' && (!quai || e)) {
        addSeal(w, p1.x, p1.y, quai ? { e: e! } : { a: z });
      }
      shakeScreen(5);
      playSound('hit_heavy', 1.2, 0.45);
    });
  },

  chung_thuan(el, c) {
    const p = game.p;
    const L = 3.2;
    let m = 0;
    addShield(p.max * 0.22, 6);
    playSound('parry', 0.6, 0.55);
    playVfx('song_chan', p.x, p.y, { el, rad: 50, v: 1.3, d: GROUND_D + 2 });
    addFx({
      l: L,
      up() {
        if (this.t > 0.1 + m * 0.75 && m < 5) {
          m++;
          ringFx(p.x, p.y, 58, c, 0.45, 0);
          for (const e of foesIn(p.x, p.y, 56)) {
            hitFoe(e, 0.3, el, { sk: 1, a: angleTo(p, e), knockback: 130 });
          }
          playSound('parry', 1 + m * 0.08, 0.25);
        }
      },
      draw() {
        const k = Math.min(1, this.t * 6) * clamp((L - this.t) * 4, 0, 1);
        const y = p.y - BODY_Y - 2;
        const beat = 1 + 0.04 * Math.sin(this.t * 8);
        gfx.ell(1, c, p.x, y, 25 * beat * k, 27 * beat * k, 0.16);
        gfx.ring(1, c, p.x, y, 25 * beat * k, 27 * beat * k, 2.6, 0.85 * k);
        gfx.ring(1, '#ffffff', p.x, y, 23 * beat * k, 25 * beat * k, 1, 0.6 * k);
        // phù văn chạy quanh vỏ thuẫn
        for (let i = 0; i < 6; i++) {
          const z = this.t * 2.4 + (i * TAU) / 6;
          drawSprite('px', p.x + Math.cos(z) * 25 * k, y + Math.sin(z) * 27 * k, {
            s: 1.7,
            r: z,
            t: '#ffffff',
            a: k,
            d: DEPTH_TOP + 9,
          });
        }
        gfx.light(p.x, p.y, 90, c, k);
      },
    });
  },

  chung_an(el, c, a, T) {
    const { x, y } = T;
    const p = game.p;
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 7, 7] };
    playSound('portal', 0.6, 0.55);
    slam(x, y, 0.55, c, 60, () => {
      boomFx(x, y, 58, el);
      ringFx(x, y, 92, '#ffffff', 0.5, 0);
      playVfx('song_chan', x, y, { el, rad: 88, v: 1.1, d: GROUND_D + 2 });
      hitArea(x, y, 62, 3.7, el, { sk: 1, stun: 0.9, knockback: 70 });
      elementVerb(el, { t: 'ring', x, y, a, r: 46, w: 'truong' }, foesIn(x, y, 62));
      for (let i = 0; i < 8; i++) {
        const z = (i * TAU) / 8;
        dustFx(x + Math.cos(z) * 50, y + Math.sin(z) * 34, 5);
      }
      // ấn nằm lại, chữ triện cháy sáng trên đất
      addFx({
        l: 1.2,
        draw() {
          const k = clamp((1.2 - this.t) * 2.5, 0, 1);
          bigSeal(x, y + 10, c, clamp((0.55 - this.t) * 4, 0, 1));
          gfx.ring(0, c, x, y, 58, 40, 3, k);
          for (let i = 0; i < 12; i++) {
            const z = (i * TAU) / 12;
            gfx.line(
              0,
              i % 2 ? c : '#ffffff',
              x + Math.cos(z) * 46,
              y + Math.sin(z) * 31,
              x + Math.cos(z) * 58,
              y + Math.sin(z) * 40,
              3,
              k,
            );
          }
          gfx.light(x, y, 130, c, 0.6 * k);
        },
      });
      shakeScreen(12);
      game.stop = 0.07;
      playSound('explosion', 0.65, 0.7);
    });
  },
};
