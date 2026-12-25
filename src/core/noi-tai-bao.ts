// Nội tại của đồ mặc và pháp bảo Huyền cấp (T46, docs/51): phần đánh và phần vẽ. Nội tại của vũ khí nằm ở core/noi-tai-huyen.ts.
import { burstFx, dustFx, ringFx } from '../combat/fx';
import { heroFrame } from '../render/hero-pose';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { Foe } from '../types';
import { playSound } from './audio';
import { addShield, hitArea, hitFoe } from './damage';
import { addFx, addSparks, later, shakeScreen } from './effects';
import { TAU, clamp } from './math';
import { NT, dich, lay, quanh, ra } from './noi-tai-chung';
import { game } from './state';

/** Hạ mấy con thì hồ lô mở nắp (Hồn Triều) */
export const HON = 5;

export const NOI_TAI_BAO = {
  dap_van(v) {
    const p = game.p;
    addShield(p.max * v, 4);
    addFx({
      l: 1.4,
      draw() {
        const k = ra(this.t, 1.4, 7, 2.4);
        for (let i = 0; i < 7; i++) {
          const a = this.t * 3 + (i * TAU) / 7;
          const X = p.x + Math.cos(a) * 21;
          const Y = p.y - 5 + Math.sin(a) * 9;
          const d = Math.sin(a) < 0 ? 90 : DEPTH_TOP + 4;
          gfx.glow(X, Y, 13, '#e8f4ff', 0.55 * k);
          drawSprite('glow', X, Y - 2, { sx: 0.13, sy: 0.08, t: '#ffffff', a: 0.75 * k, d });
          drawSprite('glow', X + 6, Y + 1, { sx: 0.1, sy: 0.06, t: '#cfe2f6', a: 0.7 * k, d });
        }
        gfx.ring(0, '#cfe2f6', p.x, p.y, 26, 17, 1.6, 0.6 * k);
      },
    });
    dustFx(p.x, p.y, 5);
    playSound('magic_cast', 1.6, 0.25);
  },

  phi_lan(v) {
    const p = game.p;
    const { x: x0, y: y0 } = p;
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + 0.2;
      const da = new Set<Foe>();
      addFx({
        l: 0.42,
        up() {
          const d = 10 + this.t * 330;
          const q = { x: x0 + Math.cos(a) * d, y: y0 + Math.sin(a) * d };
          for (const e of quanh(q, 11)) {
            if (!da.has(e)) {
              da.add(e);
              hitFoe(e, v, null, { ...NT, a, knockback: 60 });
            }
          }
        },
        draw() {
          const k = clamp((0.42 - this.t) * 8, 0, 1);
          const d = 10 + this.t * 330;
          const X = x0 + Math.cos(a) * d;
          const Y = y0 - 10 + Math.sin(a) * d;
          gfx.line(1, '#4a78c8', X - Math.cos(a) * 20, Y - Math.sin(a) * 20, X, Y, 4, 0.5 * k);
          drawSprite('px', X, Y, { sx: 3.2, sy: 1.9, r: a, t: '#22345e', a: k, d: DEPTH_TOP + 7 });
          drawSprite('px', X + Math.cos(a) * 2, Y + Math.sin(a) * 2, {
            sx: 1.8,
            sy: 0.9,
            r: a,
            t: '#a8d0ff',
            a: k,
            d: DEPTH_TOP + 8,
          });
        },
      });
    }
    ringFx(x0, y0, 30, '#7fb0f0', 0.3);
    playSound('parry', 0.9, 0.35);
  },

  ky_lan(v) {
    const p = game.p;
    // giậm ở chỗ đáp chân, sau khi lướt xong
    later(0.2, () => {
      const { x, y } = p;
      hitArea(x, y, 48, v, null, NT);
      for (const e of quanh({ x, y }, 48)) {
        e.burn = Math.max(e.burn, 3);
      }
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7;
        burstFx(x + Math.cos(a) * 34, y - 4 + Math.sin(a) * 22, 14, 'hoa');
      }
      addFx({
        lay: 0,
        l: 0.7,
        draw() {
          const k = 1 - this.t / 0.7;
          // dấu móng kỳ lân cháy trên đất
          for (const s of [-1, 1]) {
            gfx.ell(0, '#2e0c06', x + s * 6, y, 5, 8, 0.6 * k);
            gfx.ell(0, '#ff8a3a', x + s * 6, y, 3.4, 6, 0.8 * k);
          }
          gfx.ring(0, '#ffb45e', x, y, 50 * (1 - k * k), 34 * (1 - k * k), 3 * k + 0.6, k);
        },
      });
      dustFx(x, y, 8);
      shakeScreen(4);
      playSound('fireball', 0.9, 0.4);
    });
  },

  ngoc_lau(v) {
    const { x, y } = dich(220);
    const ROI = 0.34;
    const L = 1.15;
    playSound('portal', 1.1, 0.4);
    addFx({
      l: L,
      up() {
        if (!this.xong && this.t >= ROI) {
          this.xong = 1;
          hitArea(x, y, 54, v, null, { ...NT, stun: 1 });
          ringFx(x, y, 66, '#8ff0c4', 0.45, 0);
          dustFx(x, y, 14);
          addSparks(x, y - 6, '#c6f4dc', 18, 160, { up: 60, g: 240 });
          shakeScreen(8);
          playSound('explosion', 0.9, 0.5);
        }
      },
      draw() {
        const u = Math.min(1, this.t / ROI);
        const k = clamp((L - this.t) * 3, 0, 1);
        const lun = this.t > ROI ? Math.max(0, 1 - (this.t - ROI) * 8) : 0;
        gfx.ell(0, '#0c2e22', x, y, 34 * u, 21 * u, 0.4 * k);
        gfx.ring(0, '#8ff0c4', x, y, 54 * (1.4 - 0.4 * u), 36 * (1.4 - 0.4 * u), 2, 0.7 * k);
        drawSprite('i/thap_ngoc', x, y - 38 - (1 - u * u) * 190, {
          sx: 2.9 * (1 + 0.14 * lun),
          sy: 2.9 * (1 - 0.18 * lun),
          a: k,
          d: DEPTH_TOP + 9,
        });
        gfx.glow(x, y - 34 - (1 - u * u) * 190, 46, '#8ff0c4', 0.35 * k);
        gfx.light(x, y, 130, '#8ff0c4', 0.8 * k * u);
      },
    });
  },

  hon_trieu(v, e) {
    const p = game.p;
    const s = lay();
    s.hon++;
    const day = s.hon >= HON;
    if (day) {
      s.hon = 0;
    }
    // hồn của con vừa ngã bay vào hồ lô
    const goc = e ? { x: e.x, y: e.y - 12 } : { x: p.x, y: p.y - 40 };
    addFx({
      l: 0.45,
      draw() {
        const u = (this.t / 0.45) ** 1.6;
        const X = goc.x + (p.x + 7 - goc.x) * u + Math.sin(u * 9) * 7 * (1 - u);
        const Y = goc.y + (p.y - 9 - goc.y) * u;
        gfx.glow(X, Y, 11, '#c79bff', 0.8);
        drawSprite('px', X, Y, { s: 1.3, r: this.t * 9, t: '#f4e6ff', d: DEPTH_TOP + 5 });
      },
    });
    if (!day) {
      return;
    }
    later(0.45, () => {
      const { x, y } = p;
      const L = 0.8;
      const da = new Set<Foe>();
      addFx({
        l: L,
        up() {
          const R = 100 * Math.min(1, this.t / 0.5);
          for (const q of quanh({ x, y }, R)) {
            if (!da.has(q)) {
              da.add(q);
              hitFoe(q, v, null, { ...NT, a: Math.atan2(q.y - y, q.x - x), knockback: 90 });
            }
          }
        },
        draw() {
          const u = 1 - (1 - Math.min(1, this.t / 0.5)) ** 2;
          const k = clamp((L - this.t) * 3, 0, 1);
          const R = 100 * u;
          gfx.ring(0, '#9a5ce0', x, y, R, R * 0.68, 5, 0.6 * k);
          gfx.ring(0, '#ecd9ff', x, y, R * 0.94, R * 0.64, 1.4, 0.9 * k);
          for (let i = 0; i < 9; i++) {
            const a = (i * TAU) / 9 + this.t * 2.6;
            for (let j = 0; j < 4; j++) {
              const w = a - j * 0.13;
              const r = R * (1 - j * 0.05);
              gfx.glow(
                x + Math.cos(w) * r,
                y - 9 + Math.sin(w) * r * 0.68,
                13 - j * 2.4,
                j ? '#a86cf0' : '#f0dcff',
                (0.75 - j * 0.16) * k,
              );
            }
          }
          gfx.light(x, y, 160, '#b480f0', 0.8 * k);
        },
      });
      shakeScreen(5);
      playSound('portal', 0.7, 0.45);
    });
  },

  tan_tuong(v) {
    const p = game.p;
    const { x, y } = p;
    const f = heroFrame(p, 1, 0);
    const L = 0.75;
    addFx({
      l: L,
      draw() {
        const k = this.t / L;
        // càng gần nổ càng chớp nhanh
        const chop = Math.sin(this.t * (18 + 40 * k)) > 0;
        drawSprite(f, x + Math.sin(this.t * 60) * 1.2 * k, y, { a: 0.8, fill: chop ? '#ffffff' : '#8f9ad8' });
        drawSprite('i/mat_vo', x, y - 27, { s: 0.42, a: 0.95, d: DEPTH_TOP + 5 });
        gfx.ring(0, '#c8d0ff', x, y, 48 * k, 32 * k, 1.6, 0.7);
        gfx.glow(x, y - 14, 24, '#c8d0ff', 0.3 + 0.3 * k);
      },
      end() {
        hitArea(x, y, 50, v, null, { ...NT, knockback: 80 });
        burstFx(x, y - 10, 34, 'bang');
        ringFx(x, y, 58, '#e8ecff', 0.4);
        addSparks(x, y - 14, '#ffffff', 16, 150, { b: 1 });
        shakeScreen(4);
        playSound('break_pot', 1, 0.45);
      },
    });
  },

  huyen_am(v) {
    const p = game.p;
    const { x, y } = p;
    for (let i = 0; i < 3; i++) {
      later(i * 0.2, () => {
        const RM = 70 + i * 24;
        const da = new Set<Foe>();
        playSound('magic_cast', 0.8 + i * 0.25, 0.35);
        addFx({
          l: 0.55,
          up() {
            for (const e of quanh({ x, y }, RM * Math.min(1, this.t / 0.4))) {
              if (!da.has(e)) {
                da.add(e);
                e.slow = Math.max(e.slow, 2);
                hitFoe(e, v, null, NT);
              }
            }
          },
          draw() {
            const u = 1 - (1 - Math.min(1, this.t / 0.4)) ** 2;
            const k = clamp((0.55 - this.t) * 5, 0, 1);
            // vòng tiếng đàn gợn như dây vừa gảy
            const q = (j: number) => {
              const a = (j * TAU) / 40;
              const r = RM * u + Math.sin(j * 1.9 + this.t * 40) * 3.4 * (1 - u * 0.6);
              return [x + Math.cos(a) * r, y - 6 + Math.sin(a) * r * 0.68] as const;
            };
            for (let j = 0; j < 40; j++) {
              gfx.line(1, i % 2 ? '#8fe6c8' : '#9fc4ff', ...q(j), ...q(j + 1), 4, 0.45 * k);
              gfx.line(1, '#ffffff', ...q(j), ...q(j + 1), 1.4, 0.9 * k);
            }
          },
        });
      });
    }
    addFx({
      l: 0.9,
      draw() {
        drawSprite('i/cam', p.x, p.y - 44 - this.t * 6, { s: 0.9, a: ra(this.t, 0.9, 6, 4), d: DEPTH_TOP + 9 });
      },
    });
  },

  kinh_an(v, e) {
    const s = lay();
    const cu = s.kinh.get(e!);
    s.kinh.set(e!, { t: game.t + 4, v });
    // đang có dấu thì chỉ kéo dài hạn, không vẽ chồng
    if (cu && cu.t > game.t) {
      return;
    }
    const q = e!;
    addFx({
      l: 30,
      up() {
        if (q.dead || (s.kinh.get(q)?.t ?? 0) <= game.t) {
          this.t = this.l;
        }
      },
      draw() {
        const con = (s.kinh.get(q)?.t ?? 0) - game.t;
        const k = Math.min(1, this.t * 7) * clamp(con * 3, 0, 1);
        const y = q.y - (q.k == 'boss' ? 74 : 46) - 2 * Math.sin(this.t * 3);
        drawSprite('i/kinh', q.x, y, { s: 0.55 + 0.5 * Math.max(0, 1 - this.t * 5), a: k, d: DEPTH_TOP + 6 });
        gfx.line(1, '#bfe4ff', q.x, y + 8, q.x - q.r - 3, q.y, 1.4, 0.35 * k);
        gfx.line(1, '#bfe4ff', q.x, y + 8, q.x + q.r + 3, q.y, 1.4, 0.35 * k);
        gfx.ring(0, '#bfe4ff', q.x, q.y, q.r + 7, (q.r + 7) * 0.62, 1.8, 0.7 * k);
      },
    });
  },
} satisfies Record<string, (v: number, e?: Foe) => boolean | void>;
