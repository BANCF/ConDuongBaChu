// Nội tại riêng của bộ Huyền cấp (T46, docs/51): phần đánh và phần vẽ. core/noi-tai.ts gọi đúng lúc bạo kích, hạ quái, bị đánh, lướt, tung chiêu.
// Trả về false là không có mục tiêu, lần đó không tính giây nghỉ.
import { boltFx, burstFx, dustFx, ringFx, spikeFx } from '../combat/fx';
import { GROUND_D, playVfx } from '../combat/vfx';
import { QUAI } from '../data/quai';
import type { PASSIVES_HUYEN } from '../data/trang-bi-huyen';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { Foe, Point } from '../types';
import { playSound } from './audio';
import { BODY_Y } from './constants';
import { healHero, hitArea, hitFoe } from './damage';
import { addFx, addSparks, later, shakeScreen } from './effects';
import { TAU, clamp, dist } from './math';
import { NOI_TAI_BAO } from './noi-tai-bao';
import { NT, VE_LAI, dich, lay, quanh, ra, song } from './noi-tai-chung';
import { game } from './state';

type HuyenId = keyof typeof PASSIVES_HUYEN;

/** Quái xa quá chừng này thì tính là bắn xa (Nhật Diệu) */
export const XA = 96;

export const NOI_TAI_HUYEN: Record<Exclude<HuyenId, 'nhat_dieu' | 'toa_yeu'>, (v: number, e?: Foe) => boolean | void> = {
  van_tinh(v, e) {
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + e!.x;
      const x = e!.x + Math.cos(a) * 20;
      const y = e!.y + Math.sin(a) * 14;
      const cho = i * 0.11;
      addFx({
        l: cho + 0.3,
        draw() {
          const u = (this.t - cho) / 0.3;
          if (u < 0) {
            return;
          }
          const X = x + (1 - u) * 54;
          const Y = y - 8 - (1 - u) * 128;
          gfx.line(1, '#7fa8ff', X + 17, Y - 40, X, Y, 7, 0.4);
          gfx.line(1, '#ffffff', X + 9, Y - 21, X, Y, 2.4, 0.9);
          drawSprite('nt/sao', X, Y, { s: 1.5, r: u * 5, d: DEPTH_TOP + 9 });
          gfx.glow(X, Y, 17, '#9fc4ff', 0.6);
          gfx.ring(0, '#9fc4ff', x, y, 24 * u, 16 * u, 1.6, 0.6);
        },
        end() {
          hitArea(x, y, 24, v, null, NT);
          burstFx(x, y - 6, 17, 'kim');
          ringFx(x, y, 26, '#bcd4ff', 0.3, 0);
        },
      });
    }
    playSound('magic_cast', 1.5, 0.3);
  },

  loi_xich(v) {
    const p = game.p;
    const da = new Set<Foe>();
    let tu: Point = { x: p.x, y: p.y };
    for (let i = 0; i < 3; i++) {
      const e = quanh(tu, 150)
        .filter((q) => !da.has(q))
        .sort((a, b) => dist(a, tu) - dist(b, tu))[0];
      if (!e) {
        break;
      }
      da.add(e);
      const a = tu;
      later(i * 0.08, () => {
        boltFx(a, e, '#9a6cf2');
        boltFx(a, e, '#e6d4ff');
        burstFx(e.x, e.y - BODY_Y, 20, 'loi');
        hitFoe(e, v, null, NT);
      });
      tu = { x: e.x, y: e.y };
    }
    if (!da.size) {
      return false;
    }
    ringFx(p.x, p.y, 26, '#cfa8ff', 0.3);
    playSound('magic_hit', 1.4, 0.35);
  },

  du_hoa(v) {
    const { x, y } = dich();
    const L = 3;
    let n = 0;
    burstFx(x, y - 6, 26, 'hoa');
    playVfx('lua_dat', x, y, { el: 'hoa', rad: 36, l: L, d: GROUND_D + 2, light: 80 });
    addFx({
      lay: 0,
      l: L,
      up() {
        if (n < 6 && this.t > 0.2 + n * 0.5) {
          n++;
          for (const e of quanh({ x, y }, 34)) {
            e.burn = Math.max(e.burn, 1);
            hitFoe(e, v, null, NT);
          }
        }
      },
      draw() {
        const k = ra(this.t, L, 5, 2);
        gfx.ell(0, '#2e0c06', x, y, 37 * k, 25 * k, 0.42);
        gfx.ell(0, '#ff6a2a', x, y, 32 * k, 21 * k, 0.24);
        for (let i = 0; i < 7; i++) {
          const a = (i * TAU) / 7 + 0.4;
          const h = 10 + 6 * Math.sin(this.t * 11 + i * 2);
          const X = x + Math.cos(a) * 24 * k;
          const Y = y + Math.sin(a) * 15 * k;
          gfx.line(1, '#ff7a2a', X, Y, X + Math.sin(this.t * 8 + i) * 3, Y - h, 6, 0.6 * k);
          gfx.line(1, '#ffe08a', X, Y, X, Y - h * 0.6, 2.6, 0.9 * k);
        }
      },
    });
    playSound('fireball', 1.1, 0.35);
  },

  thach_thu(v, e) {
    const { x, y } = e!;
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      later(i * 0.03, () => spikeFx(x + Math.cos(a) * 25, y + Math.sin(a) * 17, 'tho', 0.8, 0.35));
    }
    later(0.08, () => hitArea(x, y, 38, v, null, { ...NT, stun: 0.6 }));
    ringFx(x, y, 44, '#cfa468', 0.4, 0);
    dustFx(x, y, 10);
    shakeScreen(4);
    playSound('explosion', 1.2, 0.35);
  },

  giao_xung(v) {
    const p = game.p;
    const { x: x0, y: y0, aim: a } = p;
    const LEN = 230;
    const L = 0.85;
    const da = new Set<Foe>();
    const trai = Math.cos(a) < 0;
    const xa = (t: number) => Math.min(1, t / 0.6) * LEN;
    /** Thân rồng uốn sóng quanh đường lao */
    const cho = (d: number, t: number) => {
      const s = Math.sin(d / 22 + t * 9) * 9;
      return { x: x0 + Math.cos(a) * d - Math.sin(a) * s, y: y0 - 12 + Math.sin(a) * d + Math.cos(a) * s };
    };
    playSound('boss_roar', 1.7, 0.4);
    addFx({
      l: L,
      up() {
        const d = xa(this.t);
        for (const e of game.foes) {
          const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
          const n = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a));
          if (song(e) && !da.has(e) && k > -10 && k < d + 18 && n < 27 + e.r) {
            da.add(e);
            burstFx(e.x, e.y - BODY_Y, 24, 'kim');
            hitFoe(e, v, null, { ...NT, a, knockback: 110 });
          }
        }
      },
      draw() {
        const d = xa(this.t);
        const k = ra(this.t, L, 12, 5);
        for (let j = 11; j > 0; j--) {
          const b = d - j * 10;
          if (b < -6) {
            continue;
          }
          const q = cho(b, this.t);
          const w = cho(b + 4, this.t);
          const r = Math.atan2(w.y - q.y, w.x - q.x);
          drawSprite(j > 9 ? 'ro/kim/duoi' : `ro/kim/than${j > 7 ? 3 : j > 5 ? 2 : j > 3 ? 1 : 0}`, q.x, q.y, {
            r: trai ? r + Math.PI : r,
            fx: trai,
            s: 1.15,
            a: k,
            d: DEPTH_TOP + 8,
          });
          if (j % 3 == 0) {
            gfx.glow(q.x, q.y, 16, '#ffd76a', 0.4 * k);
          }
        }
        const h = cho(d, this.t);
        drawSprite(`ro/kim/dau${Math.floor(this.t * 9) % 2}`, h.x, h.y, {
          r: trai ? a + Math.PI : a,
          fx: trai,
          s: 1.15,
          a: k,
          d: DEPTH_TOP + 9,
        });
        gfx.glow(h.x, h.y, 34, '#ffd76a', 0.5 * k);
        gfx.light(h.x, h.y, 120, '#ffd76a', 0.8 * k);
      },
    });
    later(0.6, () => {
      const q = { x: x0 + Math.cos(a) * LEN, y: y0 + Math.sin(a) * LEN };
      burstFx(q.x, q.y - 8, 34, 'kim');
      ringFx(q.x, q.y, 46, '#ffd76a', 0.4, 0);
    });
  },

  nguyet_ngan(v) {
    const p = game.p;
    const a = p.dash?.a ?? p.aim;
    const { x: x0, y: y0 } = p;
    const L = 0.6;
    const da = new Set<Foe>();
    const [cx, cy] = [x0 + Math.cos(a) * 34, y0 + Math.sin(a) * 34];
    addFx({
      l: L,
      up() {
        if (this.t > 0.34) {
          return;
        }
        for (const e of game.foes) {
          const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
          const n = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a));
          if (song(e) && !da.has(e) && k > -14 && k < 92 && n < 34 + e.r) {
            da.add(e);
            hitFoe(e, v, null, { ...NT, a, knockback: 40 });
          }
        }
      },
      draw() {
        const k = ra(this.t, L, 14, 4);
        const R = 40 + this.t * 26;
        // vầng trăng khuyết dựng ngang đường lướt, lưng dày bụng mỏng
        for (let i = -9; i < 9; i++) {
          const z = (q: number) => a + (q / 9) * 1.75;
          const day = 9 * Math.cos((i / 9) * 1.5);
          const q = (j: number, r: number) => [cx + Math.cos(z(j)) * r, cy - 9 + Math.sin(z(j)) * r * 0.85] as const;
          gfx.line(1, '#8fd8ff', ...q(i, R - day / 2), ...q(i + 1, R - day / 2), day + 3, 0.5 * k);
          gfx.line(1, '#ffffff', ...q(i, R), ...q(i + 1, R), 2.6, 0.95 * k);
        }
        gfx.glow(cx, cy, 34, '#bfe8ff', 0.3 * k);
        gfx.light(cx, cy, 90, '#bfe8ff', 0.7 * k);
      },
    });
    playSound('slash', 1.3, 0.35);
  },

  kim_giap(v) {
    const p = game.p;
    const s = lay();
    const L = 3;
    s.giapT = game.t + L;
    s.giapV = v;
    addFx({
      l: L,
      draw() {
        const k = ra(this.t, L, 8, 3);
        const y = p.y - 13;
        gfx.ring(1, '#ffd76a', p.x, y, 17, 21, 2, 0.55 * k);
        gfx.ring(1, '#fff4c8', p.x, y, 15.5, 19.5, 1, 0.5 * k);
        for (let i = 0; i < 6; i++) {
          const a = this.t * 2.2 + (i * TAU) / 6;
          const sau = Math.sin(a) < 0;
          drawSprite('px', p.x + Math.cos(a) * 18, y + Math.sin(a) * 7, {
            sx: 1.7 + 0.8 * Math.abs(Math.sin(a)),
            sy: 3.6,
            t: sau ? '#a8742a' : i % 2 ? '#ffe08a' : '#f0b848',
            a: 0.92 * k,
            d: DEPTH_TOP + (sau ? -40 : 5),
          });
        }
        gfx.glow(p.x, y, 26, '#ffd76a', 0.22 * k);
      },
    });
    ringFx(p.x, p.y, 30, '#ffd76a', 0.35);
    addSparks(p.x, p.y - 12, '#ffe08a', 10, 90);
    playSound('parry', 1.1, 0.35);
  },

  phong_loi(v, e) {
    const p = game.p;
    const a = Math.atan2(e!.y - p.y, e!.x - p.x);
    burstFx(e!.x, e!.y - BODY_Y, 30, 'phong');
    for (const q of quanh(e!, 50)) {
      const to = { x: q.x, y: q.y - BODY_Y };
      boltFx({ x: q.x + 14, y: q.y - 104 }, to, '#cfa8ff', 0);
      boltFx({ x: q.x + 14, y: q.y - 104 }, to, '#ffffff', 0);
      hitFoe(q, v, null, { ...NT, a: Math.atan2(q.y - p.y, q.x - p.x), knockback: 170 });
    }
    const { x, y } = e!;
    addFx({
      l: 0.4,
      draw() {
        const k = 1 - this.t / 0.4;
        for (let i = -1; i < 2; i++) {
          const n = i * 13;
          const d = -34 + (1 - k) * 70;
          const X = x + Math.cos(a) * d - Math.sin(a) * n;
          const Y = y - 10 + Math.sin(a) * d + Math.cos(a) * n;
          gfx.line(1, '#c4f2cc', X - Math.cos(a) * 34, Y - Math.sin(a) * 34, X, Y, 4 - Math.abs(i), 0.7 * k);
          gfx.line(1, '#ffffff', X - Math.cos(a) * 18, Y - Math.sin(a) * 18, X, Y, 1.4, 0.9 * k);
        }
      },
    });
    playSound('magic_hit', 1.1, 0.35);
  },

  loan_linh(v, e) {
    const goc = e ? { x: e.x, y: e.y } : { x: game.p.x, y: game.p.y };
    if (!quanh(goc, 210).some((q) => q !== e)) {
      return false;
    }
    for (const s of [-1, 1]) {
      let x = goc.x;
      let y = goc.y - 14;
      let z = -Math.PI / 2 + s * 0.9;
      let v0 = 150;
      addFx({
        l: 1.5,
        up(dt: number) {
          const q = quanh({ x, y }, 240)
            .filter((f) => f !== e)
            .sort((a, b) => dist(a, { x, y }) - dist(b, { x, y }));
          const to = q[s > 0 && q.length > 1 && this.t < 0.6 ? 1 : 0];
          if (!to) {
            return;
          }
          const want = Math.atan2(to.y - 12 - y, to.x - x);
          const lech = Math.atan2(Math.sin(want - z), Math.cos(want - z));
          z += clamp(lech, -9 * dt, 9 * dt) * (1 + this.t * 2);
          v0 = Math.min(330, v0 + 260 * dt);
          x += Math.cos(z) * v0 * dt;
          y += Math.sin(z) * v0 * dt;
          if (Math.hypot(to.x - x, to.y - 12 - y) < to.r + 6) {
            hitFoe(to, v, null, { ...NT, a: z });
            burstFx(to.x, to.y - BODY_Y, 18, 'phong');
            this.t = this.l;
          }
        },
        draw() {
          const k = ra(this.t, 1.5, 10, 6);
          const q = (d: number, n: number) =>
            [x - Math.cos(z) * d - Math.sin(z) * n, y - Math.sin(z) * d + Math.cos(z) * n] as const;
          // sống lông, hai mép xanh ngọc, mắt lông vàng ở đuôi
          gfx.line(1, '#2f9c94', ...q(0, 0), ...q(22, 3), 6, 0.6 * k);
          gfx.line(1, '#7fe6d0', ...q(0, 0), ...q(20, -2), 4, 0.8 * k);
          gfx.line(1, '#ffffff', ...q(-3, 0), ...q(24, 0), 1.3, k);
          gfx.glow(...q(20, 0), 9, '#ffe08a', 0.7 * k);
        },
      });
    }
    playSound('arrow_shoot', 1.3, 0.3);
  },

  tinh_tran(v) {
    const { x, y } = dich();
    const L = 3;
    let n = 0;
    addFx({
      lay: 0,
      l: L,
      up() {
        for (const e of quanh({ x, y }, 42)) {
          e.slow = Math.max(e.slow, 0.3);
        }
        if (n < 6 && this.t > 0.25 + n * 0.5) {
          n++;
          for (const e of quanh({ x, y }, 42)) {
            hitFoe(e, v, null, NT);
          }
          ringFx(x, y, 44, '#b48aff', 0.3, 0);
        }
      },
      draw() {
        const k = ra(this.t, L, 4, 3);
        const R = 43 * Math.min(1, this.t * 4);
        const dinh = (i: number, z: number) => {
          const a = z + (i * TAU) / 3;
          return [x + Math.cos(a) * R, y + Math.sin(a) * R * 0.68] as const;
        };
        gfx.ell(0, '#3a1c6e', x, y, R, R * 0.68, 0.3 * k);
        gfx.ring(0, '#b48aff', x, y, R, R * 0.68, 2.4, 0.85 * k);
        gfx.ring(0, '#e6d4ff', x, y, R * 0.55, R * 0.37, 1.2, 0.6 * k);
        for (const [z, c] of [
          [this.t * 0.7, '#b48aff'],
          [Math.PI - this.t * 0.7, '#e6d4ff'],
        ] as const) {
          for (let i = 0; i < 3; i++) {
            gfx.line(0, c, ...dinh(i, z), ...dinh(i + 1, z), 1.8, 0.75 * k);
            const [X, Y] = dinh(i, z);
            drawSprite('nt/sao', X, Y - 3 - 3 * Math.sin(this.t * 5 + i), { s: 1.1, r: this.t * 2 + i, a: k, d: DEPTH_TOP + 4 });
          }
        }
        gfx.light(x, y, 90, '#b48aff', 0.7 * k);
      },
    });
    playSound('portal', 1.4, 0.3);
  },

  lien_duong(v) {
    const p = game.p;
    const { x, y } = p;
    const L = 3;
    let n = 0;
    addFx({
      lay: 0,
      l: L,
      up() {
        if (n < 6 && this.t > 0.3 + n * 0.5) {
          n++;
          if (dist(p, { x, y }) < 40) {
            healHero((p.max * v) / 6);
            addSparks(p.x, p.y - 4, '#c6f4dc', 4, 40, { up: 60 });
          }
        }
      },
      draw() {
        const k = ra(this.t, L, 4, 3);
        const no = Math.min(1, this.t * 2.4);
        gfx.ell(0, '#1c5c46', x, y, 42 * no, 28 * no, 0.22 * k);
        drawSprite('nt/sen', x, y, { s: 0.35 + 0.8 * no, a: 0.95 * k, t: '#9ff0cc', d: GROUND_D + 3 });
        for (let i = 0; i < 6; i++) {
          const u = (this.t * 0.7 + i / 6) % 1;
          const a = i * 2.4 + this.t;
          drawSprite('px', x + Math.cos(a) * 26, y + Math.sin(a) * 15 - u * 30, {
            s: 1.1,
            r: a,
            t: i % 2 ? '#c6f4dc' : '#ffd9ec',
            a: (1 - u) * k,
            d: DEPTH_TOP + 3,
          });
        }
        gfx.light(x, y, 80, '#7fe6b8', 0.6 * k);
      },
    });
    playSound('magic_cast', 1.2, 0.3);
  },

  ...NOI_TAI_BAO,
};

/** Tia nắng lóe trên con vừa trúng (Nhật Diệu), vòng khóa vàng trên tinh anh và trùm (Tỏa Yếu) */
function ve(e: Foe, kieu: 'nang' | 'khoa') {
  const s = lay();
  const truoc = s.lanVe.get(e) ?? -9;
  if (game.t - truoc < VE_LAI && game.t >= truoc) {
    return;
  }
  s.lanVe.set(e, game.t);
  const L = kieu == 'nang' ? 0.32 : 0.42;
  addFx({
    l: L,
    draw() {
      const u = this.t / L;
      const y = e.y - (e.k == 'boss' ? 26 : BODY_Y);
      if (kieu == 'nang') {
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8 + 0.3;
          const [r0, r1] = [7 + u * 9, 13 + u * 21 * (i % 2 ? 0.7 : 1)];
          gfx.line(
            1,
            i % 2 ? '#ffb83a' : '#fff0a8',
            e.x + Math.cos(a) * r0,
            y + Math.sin(a) * r0,
            e.x + Math.cos(a) * r1,
            y + Math.sin(a) * r1,
            2.6,
            1 - u,
          );
        }
        gfx.glow(e.x, y, 20, '#ffd35a', 0.7 * (1 - u));
        return;
      }
      const r = e.r + 15 - 9 * Math.min(1, u * 2.4);
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + Math.PI / 4;
        const [X, Y] = [e.x + Math.cos(a) * r, y + Math.sin(a) * r];
        gfx.line(1, '#ffd35a', X, Y, X - Math.sign(Math.cos(a)) * 7, Y, 2, 1 - u * u);
        gfx.line(1, '#ffd35a', X, Y, X, Y - Math.sign(Math.sin(a)) * 7, 2, 1 - u * u);
      }
      drawSprite('px', e.x, y, { s: 1.6, r: Math.PI / 4, t: '#fff0a8', a: 1 - u, d: DEPTH_TOP + 6 });
    },
  });
}

/** Phần sát thương thêm lên con này: bắn xa, khóa chỗ yếu, dấu gương */
export function damHuyen(e: Foe, on: Map<string, number>): number {
  let k = 0;
  const xa = on.get('nhat_dieu');
  if (xa && dist(e, game.p) > XA) {
    k += xa;
    ve(e, 'nang');
  }
  const yeu = on.get('toa_yeu');
  if (yeu && (e.k == 'boss' || QUAI[e.loai ?? '']?.elite)) {
    k += yeu;
    ve(e, 'khoa');
  }
  const kinh = lay().kinh.get(e);
  return kinh && kinh.t > game.t ? k + kinh.v : k;
}

/** Đòn phải chịu còn chừng này khi Kim Giáp Hộ hoặc khuôn giảm đòn cấp cao đang bật (lấy mức cao nhất) */
export const chiuHuyen = (): number => {
  const s = lay();
  let best = s.giapT > game.t ? s.giapV : 0;
  for (let i = 0; i < s.giamCap.length; i++) {
    const g = s.giamCap[i];
    if (g.t > game.t && g.v > best) {
      best = g.v;
    }
  }
  return Math.max(0, 1 - best);
};
