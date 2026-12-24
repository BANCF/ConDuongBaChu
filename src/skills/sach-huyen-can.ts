// Vũ kỹ Huyền cấp cho kiếm, đao, thương, quyền (T36, docs/39 mục 8). Đặt vào ô nối, dùng được khí ấn của vũ khí.
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, clawFx, dustFx, fistFX, ringFx, slashFx, spikeFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleDiff, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { AS_SKILL, fallFx, foesIn } from './shared';

const env = (t: number, l: number, up = 6, down = 4) => Math.min(1, t * up) * clamp((l - t) * down, 0, 1);

export const SACH_HUYEN_CAN: Record<string, SkillCast> = {
  // ===== KIẾM =====
  // kiếm khí nằm ngang như dòng sông, tràn tới ba lớp
  kiem_ha(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 7, 7] };
    playSound('slash', 0.55, 0.6);
    const x0 = p.x;
    const y0 = p.y;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    for (let w = 0; w < 3; w++) {
      const seen = new Set<Foe>();
      const LEN = 150 + w * 18;
      const HALF = 40 + w * 9;
      addFx({
        l: 0.9 + w * 0.16,
        up() {
          const t = this.t - w * 0.16;
          if (t < 0) {
            return;
          }
          const u = Math.min(1, t / 0.55) * LEN;
          for (const e of game.foes) {
            if (e.dead || e.born > 0 || seen.has(e)) {
              continue;
            }
            const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
            const v = Math.abs((e.x - x0) * nx + (e.y - y0) * ny);
            if (k > -6 && k < u + 12 && v < HALF + e.r) {
              seen.add(e);
              hitFoe(e, (w == 2 ? 2 : 1.28) + 0.07 * n, el, { sk: 1, a, knockback: w == 2 ? 130 : 30, stun: w == 2 ? 0.3 : 0 });
            }
          }
        },
        draw() {
          const t = this.t - w * 0.16;
          if (t < 0) {
            return;
          }
          const u = 1 - (1 - Math.min(1, t / 0.55)) ** 2;
          const k = clamp((0.74 - t) * 5, 0, 1);
          const d = 14 + u * LEN;
          // mặt sông cong như lưỡi kiếm lớn, sau lưng là bọt sáng
          let px = 0;
          let py = 0;
          for (let i = -7; i <= 7; i++) {
            const s = (i / 7) * HALF;
            const b = d - (i * i) / 3.2;
            const x = x0 + Math.cos(a) * b + nx * s;
            const y = y0 + Math.sin(a) * b + ny * s - 10;
            if (i > -7) {
              const thick = 13 - Math.abs(i) * 1.2;
              gfx.line(
                1,
                c,
                px - Math.cos(a) * 6,
                py - Math.sin(a) * 6,
                x - Math.cos(a) * 6,
                y - Math.sin(a) * 6,
                thick,
                0.45 * k,
              );
              gfx.line(1, c, px, py, x, y, thick * 0.6, 0.8 * k);
              gfx.line(1, '#ffffff', px, py, x, y, 2.6, 0.95 * k);
            }
            if (i % 2) {
              gfx.line(0, c, x - Math.cos(a) * 34 * u, y + 10 - Math.sin(a) * 34 * u, x, y + 10, 2, 0.4 * k);
            }
            px = x;
            py = y;
          }
          gfx.light(x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, 110, c, 0.55 * k);
        },
      });
      later(w * 0.16, () => {
        slashFx(a, 46 + w * 6, w % 2 ? -1 : 1, el, 1.7 + w * 0.2);
        shakeScreen(3 + w * 2);
        if (w) {
          playSound('slash', 0.7 + w * 0.12, 0.45);
        }
      });
    }
    later(0.6, () => elementVerb(el, { t: 'line', x: x0, y: y0, a, r: 150, w: 'kiem', sm: 1 }, foesIn(T.x, T.y, 40)));
  },

  // sông kiếm từ trời đổ nghiêng xuống, chảy dọc qua bầy
  kiem_lac(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 1.7;
    playSound('portal', 0.8, 0.5);
    addFx({
      l: L,
      draw() {
        const k = env(this.t, L, 4, 4);
        // dải ngân hà vắt qua trời
        for (let i = 0; i < 14; i++) {
          const u = i / 13;
          const X = x - 76 + u * 152;
          const Y = y - 118 - Math.sin(u * Math.PI) * 24 + Math.sin(this.t * 3 + i) * 2;
          gfx.glow(X, Y, 20, c, 0.3 * k);
          drawSprite('px', X + ((i * 7) % 11) - 5, Y + ((i * 5) % 9) - 4, {
            s: 1 + (i % 3) * 0.5,
            r: this.t + i,
            t: '#ffffff',
            a: k,
            d: DEPTH_TOP + 8,
          });
        }
        gfx.ring(0, c, x, y, 62 * k, 42 * k, 2.2, 0.75 * k);
        gfx.ell(0, c, x, y, 60 * k, 40 * k, 0.12 * k);
        gfx.light(x, y, 120, c, 0.55 * k);
      },
    });
    const cnt = 16 + 2 * n;
    for (let i = 0; i < cnt; i++) {
      later(0.2 + i * (1.1 / cnt), () => {
        const u = (i + 0.5) / cnt;
        const X = x + Math.cos(a) * (u - 0.5) * 110 + rand(-26, 26);
        const Y = y + Math.sin(a) * (u - 0.5) * 80 + rand(-20, 20);
        fallFx(
          'fly',
          X,
          Y,
          0.18,
          1.5,
          c,
          () => {
            hitArea(X, Y, 27, 0.44, el, AS_SKILL);
            burstFx(X, Y - 4, 15, el, 0.9);
            if (i % 4 == 0) {
              shakeScreen(3);
              playSound('slash', rand(1.1, 1.5), 0.3);
            }
          },
          { el, R: 15, h: 240 },
        );
      });
    }
    later(1.42, () => {
      boomFx(x, y, 52, el);
      ringFx(x, y, 74, '#ffffff', 0.4, 0);
      hitArea(x, y, 58, 1.9 + 0.12 * n, el, { sk: 1, stun: 0.35 });
      elementVerb(el, { t: 'ring', x, y, a, r: 38, w: 'kiem' }, foesIn(x, y, 56));
      shakeScreen(8);
      playSound('explosion', 1, 0.5);
      addSeal('kiem', x, y);
    });
  },

  // ===== ĐAO =====
  // bóng đao khổng lồ chém xuống, đất nứt thành rãnh lửa rồi nổ lần hai
  dao_son(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    p.swing = { t: 0, d: 0.62, a, fr: [5, 5, 8, 8], jump: 0.6 };
    playSound('swing', 0.5, 0.6);
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 178;
    addFx({
      l: 0.52,
      draw() {
        const u = clamp(this.t / 0.34, 0, 1);
        const k = env(this.t, 0.52, 12, 6);
        // lưỡi đao dựng sau lưng rồi quật về phía trước
        const z = -Math.PI / 2 + (Math.cos(a) < 0 ? -1 : 1) * (u * u * 1.5 - 0.35);
        const R = 96;
        const bx = x0 + Math.cos(a) * 10;
        const by = y0 - 12 + Math.sin(a) * 10 * u;
        for (let j = 3; j >= 0; j--) {
          const w = z - (Math.cos(a) < 0 ? -1 : 1) * j * 0.13;
          gfx.line(1, c, bx, by, bx + Math.cos(w) * R, by + Math.sin(w) * R, 15 - j * 3, (0.55 - j * 0.12) * k);
        }
        gfx.line(1, '#ffffff', bx, by, bx + Math.cos(z) * R, by + Math.sin(z) * R, 4.5, 0.95 * k);
        drawSprite('daoh', bx + Math.cos(z) * 58, by + Math.sin(z) * 58, { r: z + 0.3, s: 2.6, a: 0.9 * k, d: DEPTH_TOP + 9 });
        gfx.light(bx, by - 30, 130, c, 0.6 * k);
      },
    });
    later(0.34, () => {
      const hit = (co: number, o = {}) => {
        const seen: Foe[] = [];
        for (const e of game.foes) {
          if (e.dead || e.born > 0) {
            continue;
          }
          const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
          const v = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a));
          if (k > -8 && k < LEN + 10 && v < 30 + e.r) {
            hitFoe(e, co, el, { sk: 1, a, ...o });
            seen.push(e);
          }
        }
        return seen;
      };
      hit(3.9 + 0.18 * n, { stun: 0.45, knockback: 40, lifesteal: 0.03 });
      shakeScreen(10);
      game.stop = 0.06;
      playSound('explosion', 0.7, 0.6);
      for (let i = 0; i < 8; i++) {
        later(i * 0.02, () => {
          const d = 20 + i * 21;
          dustFx(x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, 4);
        });
      }
      addFx({
        lay: 0,
        l: 0.95,
        draw() {
          const u = Math.min(1, this.t * 7);
          const k = clamp((0.95 - this.t) * 5, 0, 1);
          let px = x0;
          let py = y0;
          for (let i = 1; i <= 11 * u; i++) {
            const d = (i * LEN) / 11;
            const s = (i % 2 ? 1 : -1) * (5 - i * 0.2);
            const x = x0 + Math.cos(a) * d - Math.sin(a) * s;
            const y = y0 + Math.sin(a) * d + Math.cos(a) * s;
            gfx.line(0, '#1a0f0c', px, py, x, y, 15 - i * 0.7, 0.75 * k);
            gfx.line(0, c, px, py, x, y, 8 - i * 0.4, (0.6 + 0.4 * this.t) * k);
            gfx.line(0, '#ffffff', px, py, x, y, 2.4, 0.8 * k);
            px = x;
            py = y;
          }
          gfx.light(x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, 130, c, 0.5 * k);
        },
      });
      later(0.62, () => {
        for (let i = 0; i < 6; i++) {
          const d = 26 + i * 29;
          const X = x0 + Math.cos(a) * d;
          const Y = y0 + Math.sin(a) * d;
          later(i * 0.035, () => {
            spikeFx(X, Y + 3, el, 0.95, 0.3);
            burstFx(X, Y - 10, 22, el);
          });
        }
        const h = hit(2.6 + 0.12 * n, { stun: 0.2 });
        elementVerb(el, { t: 'line', x: x0, y: y0, a, r: LEN * 0.8, w: 'dao', sm: 1 }, h);
        addSeal('dao', x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, { a });
        shakeScreen(7);
        playSound('explosion', 0.95, 0.5);
      });
    });
  },

  // ba vầng đao luân nở dần ra ngoài rồi khép lại
  dao_luan(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const L = 1.9;
    let m = 0;
    playSound('swing', 0.7, 0.55);
    const rad = (t: number) => 24 + 56 * Math.sin(Math.min(1, t / L) * Math.PI);
    addFx({
      l: L,
      up() {
        if (this.t > 0.12 + m * 0.24 && m < 7) {
          m++;
          const R = rad(this.t) + 20;
          for (const e of foesIn(p.x, p.y, R)) {
            hitFoe(e, 0.7 + 0.03 * n, el, { sk: 1, a: angleTo(p, e), knockback: 16, lifesteal: 0.03 });
          }
          playSound('chop', 0.9 + m * 0.06, 0.3);
          shakeScreen(2);
        }
      },
      draw() {
        const t = this.t;
        const k = env(t, L, 7, 5);
        const R = rad(t);
        gfx.ring(0, c, p.x, p.y, R, R * 0.68, 2, 0.45 * k);
        for (let i = 0; i < 3; i++) {
          const z = t * 6.5 + (i * TAU) / 3;
          const x = p.x + Math.cos(z) * R;
          const y = p.y - 10 + Math.sin(z) * R * 0.68;
          for (let j = 1; j < 7; j++) {
            const w = z - j * 0.16;
            gfx.glow(p.x + Math.cos(w) * R, p.y - 10 + Math.sin(w) * R * 0.68, 13 - j, c, (0.4 - j * 0.05) * k);
          }
          gfx.ring(1, c, x, y, 17, 13, 3.4, 0.85 * k);
          for (const s of [0, TAU / 3, (TAU * 2) / 3]) {
            drawSprite('daoh', x + Math.cos(t * 19 + s) * 8, y + Math.sin(t * 19 + s) * 7, {
              r: t * 19 + s,
              s: 0.85,
              a: k,
              d: DEPTH_TOP + 8,
            });
          }
          gfx.light(x, y, 50, c, 0.6 * k);
        }
      },
      end() {
        boomFx(p.x, p.y, 44, el);
        hitArea(p.x, p.y, 62, 1.5 + 0.09 * n, el, { sk: 1, stun: 0.35, knockback: 110 });
        elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 40, w: 'dao', sm: 1 }, foesIn(p.x, p.y, 60));
        shakeScreen(7);
        playSound('hit_heavy', 0.9, 0.5);
      },
    });
  },

  // ===== THƯƠNG =====
  // hóa chớp lao qua từng con, tới chín lần
  thuong_loi(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const home = { x: p.x, y: p.y };
    const used = new Map<Foe, number>();
    p.invulnT = Math.max(p.invulnT, 1.05);
    for (let i = 0; i < 9; i++) {
      later(0.05 + i * 0.1, () => {
        const from = { x: p.x, y: p.y };
        const list = game.foes
          .filter((e) => !e.dead && !(e.born > 0) && dist(e, home) < 180)
          .sort((q, r) => (used.get(q) ?? 0) - (used.get(r) ?? 0) || dist(q, from) - dist(r, from));
        const e = list[0];
        const z = e ? angleTo(from, e) : a;
        const x1 = e ? e.x : from.x + Math.cos(a) * 14;
        const y1 = e ? e.y : from.y + Math.sin(a) * 14;
        // chỉ có hình lao đi, người đứng yên chỗ cũ nên không lọt vào vách
        addFx({
          l: 0.24,
          draw() {
            const k = clamp((0.24 - this.t) * 7, 0, 1);
            const x0 = home.x + (i % 2 ? -12 : 12);
            let px = x0;
            let py = home.y - BODY_Y;
            for (let j = 1; j <= 5; j++) {
              const u = j / 5;
              const w = j < 5 ? (((i * 13 + j * 7) % 11) - 5) * 2.2 : 0;
              const x = x0 + (x1 - x0) * u - Math.sin(z) * w;
              const y = home.y - BODY_Y + (y1 - home.y) * u + Math.cos(z) * w;
              gfx.line(1, c, px, py, x, y, 8 * k, 0.6 * k);
              gfx.line(1, '#ffffff', px, py, x, y, 2.6 * k, 0.95 * k);
              px = x;
              py = y;
            }
            drawSprite('spr', x1 - Math.cos(z) * 14, y1 - BODY_Y - Math.sin(z) * 14, { r: z, s: 1.05, a: k, d: DEPTH_TOP + 8 });
            gfx.light(x1, y1, 70, c, 0.9 * k);
          },
        });
        p.swing = { t: 0.02, d: 0.1, a: z, fr: [i % 2 ? 7 : 8] };
        p.attackT = 0.12;
        if (e) {
          used.set(e, (used.get(e) ?? 0) + 1);
          hitFoe(e, 0.85 + 0.035 * n, el, { sk: 1, a: z, stun: 0.12, knockback: 10 });
          burstFx(e.x, e.y - BODY_Y, 17, el);
          for (const f of foesIn(e.x, e.y, 24)) {
            if (f !== e) {
              hitFoe(f, 0.3, el, AS_SKILL);
            }
          }
        }
        shakeScreen(2);
        playSound('swing', 1.2 + i * 0.07, 0.35);
      });
    }
    later(1.02, () => {
      const e = nearestFoe(p, 180);
      const q = e ?? T;
      boomFx(q.x, q.y, 34, el);
      hitArea(q.x, q.y, 40, 1.5 + 0.1 * n, el, { sk: 1, stun: 0.4 });
      elementVerb(el, { t: 'pt', x: q.x, y: q.y, a, w: 'thuong', sm: 1 }, foesIn(q.x, q.y, 40));
      shakeScreen(7);
      playSound('hit_heavy', 1.1, 0.5);
    });
  },

  // ném thương lên trời, trụ thương khổng lồ cắm xuống giữa tám ngọn thương nhỏ
  thuong_tru(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const { x, y } = T;
    p.swing = { t: 0, d: 0.4, a, fr: [5, 7, 7], jump: 0.4 };
    playSound('swing', 0.6, 0.55);
    addFx({
      l: 0.4,
      draw() {
        const k = this.t / 0.4;
        drawSprite('spr', p.x, p.y - 24 - k * 190, { r: -Math.PI / 2, s: 1.4, a: 1 - k * 0.4, d: DEPTH_TOP + 9 });
        gfx.line(1, c, p.x, p.y - 20, p.x, p.y - 24 - k * 190, 5 * (1 - k), 0.7 * (1 - k));
        gfx.ring(0, c, x, y, 54 * k, 36 * k, 2.4, 0.8 * k);
        gfx.ell(0, c, x, y, 54 * k, 36 * k, 0.15 * k);
      },
    });
    for (let i = 0; i < 8; i++) {
      const z = (i * TAU) / 8;
      const X = x + Math.cos(z) * 46;
      const Y = y + Math.sin(z) * 31;
      later(0.38 + i * 0.05, () =>
        fallFx(
          'spr',
          X,
          Y,
          0.16,
          0.95,
          c,
          () => {
            hitArea(X, Y, 27, 0.6, el, AS_SKILL);
            burstFx(X, Y - 5, 14, el, 0.8);
            playSound('hit_heavy', 1.4 + i * 0.05, 0.22);
            addFx({
              l: 1,
              draw() {
                drawSprite('spr', X, Y, { r: Math.PI / 2, s: 0.95, z: 14, a: clamp((1 - this.t) * 4, 0, 1) });
              },
            });
          },
          { el, R: 13, h: 210 },
        ),
      );
    }
    later(0.86, () =>
      fallFx(
        'spr',
        x,
        y,
        0.2,
        3.1,
        c,
        () => {
          boomFx(x, y, 58, el);
          ringFx(x, y, 86, '#ffffff', 0.45, 0);
          playVfx('song_chan', x, y, { el, rad: 76, v: 1.2, d: GROUND_D + 2 });
          hitArea(x, y, 62, 3.7 + 0.2 * n, el, { sk: 1, stun: 0.7, knockback: 80 });
          elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'thuong' }, foesIn(x, y, 60));
          addSeal('thuong', x, y, { a });
          addFx({
            l: 1.1,
            draw() {
              const k = clamp((1.1 - this.t) * 3, 0, 1);
              drawSprite('spr', x, y, { r: Math.PI / 2, s: 3, z: 46, a: k });
              gfx.line(1, c, x, y - 20, x, y - 190, 12 * k, 0.4 * k);
              gfx.line(1, '#ffffff', x, y - 20, x, y - 190, 3.5 * k, 0.6 * k);
              gfx.light(x, y - 30, 130, c, 0.6 * k);
            },
          });
          shakeScreen(12);
          game.stop = 0.06;
          playSound('explosion', 0.65, 0.65);
        },
        { el, R: 50, h: 260, z: 46, ts: 1.6 },
      ),
    );
  },

  // ===== QUYỀN =====
  // đầu hổ hiện ra gầm ba lần, sóng âm quét hình quạt
  quyen_ho(el, c, a) {
    const p = game.p;
    const n = sealCount('quyen');
    p.swing = { t: 0, d: 0.9, a, fr: [5, 7, 7, 7] };
    const left = Math.cos(a) < 0;
    playSound('boss_roar', 1.2, 0.5);
    addFx({
      l: 1.15,
      draw() {
        const k = env(this.t, 1.15, 7, 5);
        const beat = 1 + 0.07 * Math.sin(this.t * 24);
        drawSprite(`b/ho/${Math.floor(this.t * 6) % 2 ? 3 : 2}`, p.x + Math.cos(a) * 16, p.y + 6 + Math.sin(a) * 12, {
          fx: left,
          s: 0.7 * beat,
          a: 0.42 * k,
          fill: c,
          add: 1,
          d: DEPTH_TOP + 5,
        });
        drawSprite(`b/ho/${Math.floor(this.t * 6) % 2 ? 3 : 2}`, p.x + Math.cos(a) * 16, p.y + 6 + Math.sin(a) * 12, {
          fx: left,
          s: 0.66 * beat,
          a: 0.72 * k,
          d: DEPTH_TOP + 4,
        });
        gfx.light(p.x, p.y - 14, 110, c, 0.5 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.14 + i * 0.3, () => {
        const x0 = p.x;
        const y0 = p.y;
        const R = 104 + i * 20;
        const h: Foe[] = [];
        for (const e of foesIn(x0, y0, R)) {
          if (angleDiff(angleTo({ x: x0, y: y0 }, e), a) < 0.85 || dist(e, { x: x0, y: y0 }) < 26) {
            hitFoe(e, 1.35 + 0.09 * n + (i == 2 ? 0.7 : 0), el, { sk: 1, a, stun: 0.35, knockback: 60 + i * 50 });
            h.push(e);
          }
        }
        addFx({
          l: 0.42,
          draw() {
            const u = this.t / 0.42;
            for (let j = 0; j < 4; j++) {
              const r = R * clamp(u * 1.25 - j * 0.13, 0, 1);
              if (r < 8) {
                continue;
              }
              let px = 0;
              let py = 0;
              for (let q = -6; q <= 6; q++) {
                const z = a + q * 0.135;
                const w = r * (1 + 0.03 * Math.sin(q * 2.2 + this.t * 30));
                const x = x0 + Math.cos(z) * w;
                const y = y0 - 10 + Math.sin(z) * w * 0.85;
                if (q > -6) {
                  gfx.line(1, j % 2 ? '#ffffff' : c, px, py, x, y, j % 2 ? 1.6 : 4.5, (1 - u) * 0.85);
                }
                px = x;
                py = y;
              }
            }
          },
        });
        if (i == 2) {
          for (const f of [1, -1]) {
            clawFx(a, f, c, { x: x0 + Math.cos(a) * 44, y: y0 + Math.sin(a) * 44 }, 30);
          }
          elementVerb(el, { t: 'fan', x: x0, y: y0, a, r: 80, w: 'quyen', sm: 1 }, h);
          addSeal('quyen', p.x, p.y);
        }
        shakeScreen(5 + i * 2);
        playSound('boss_roar', 1.5 + i * 0.12, 0.35);
      });
    }
  },

  // băng quyền: mỗi quyền đục một hố, hố cuối nổ hết các hố trước
  quyen_bang(el, c, a, T) {
    const p = game.p;
    const n = sealCount('quyen');
    const pits: { x: number; y: number }[] = [];
    for (let i = 0; i < 6; i++) {
      later(0.06 + i * 0.13, () => {
        const e = nearestFoe(T, 90) ?? T;
        const z = angleTo(p, e);
        const w = i * 1.05;
        const X = e.x + Math.cos(w) * (i ? 22 : 0);
        const Y = e.y + Math.sin(w) * (i ? 15 : 0);
        p.swing = { t: 0.01, d: 0.12, a: z, fr: [i % 2 ? 7 : 8] };
        p.attackT = 0.14;
        fistFX(z, el, 26, 0.7, i % 2 ? 8 : -8);
        pits.push({ x: X, y: Y });
        fallFx(
          `bu/${el}/2`,
          X,
          Y,
          0.12,
          0.9,
          c,
          () => {
            hitArea(X, Y, 32, 0.66 + 0.04 * n, el, { sk: 1, stun: 0.12, knockback: 0 });
            burstFx(X, Y - 4, 20, el);
            dustFx(X, Y, 5);
            shakeScreen(4);
            playSound('punch', 0.8 + i * 0.06, 0.45);
          },
          { el, R: 20, h: 120, trail: 0 },
        );
      });
    }
    addFx({
      lay: 0,
      l: 1.35,
      draw() {
        const k = clamp((1.35 - this.t) * 6, 0, 1);
        for (const [i, q] of pits.entries()) {
          gfx.ell(0, '#120c10', q.x, q.y, 17, 11, 0.6 * k);
          gfx.ring(0, c, q.x, q.y, 18, 12, 2.4, (0.5 + 0.5 * Math.sin(this.t * 14 + i)) * k);
          for (let j = 0; j < 5; j++) {
            const z = (j * TAU) / 5 + i;
            gfx.line(
              0,
              c,
              q.x + Math.cos(z) * 16,
              q.y + Math.sin(z) * 10,
              q.x + Math.cos(z) * 27,
              q.y + Math.sin(z) * 18,
              2,
              0.6 * k,
            );
          }
        }
      },
    });
    later(1.12, () => {
      const mid = pits[0] ?? T;
      const seen = new Set<Foe>();
      for (const q of pits) {
        boomFx(q.x, q.y, 28, el);
        for (const e of foesIn(q.x, q.y, 36)) {
          seen.add(e);
        }
      }
      for (const e of seen) {
        hitFoe(e, 2.2 + 0.13 * n, el, { sk: 1, a: angleTo(mid, e), stun: 0.6, knockback: 130 });
      }
      elementVerb(
        el,
        { t: 'pt', x: mid.x, y: mid.y, a, w: 'quyen', sm: 1 },
        [...seen].filter((e) => !e.dead),
      );
      ringFx(mid.x, mid.y, 78, '#ffffff', 0.45, 0);
      addSparks(mid.x, mid.y - 10, c, 26, 190, { up: 90, g: 260 });
      addSeal('quyen', p.x, p.y);
      shakeScreen(11);
      game.stop = 0.06;
      playSound('explosion', 0.75, 0.65);
    });
  },
};
