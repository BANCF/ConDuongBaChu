// Hình và tác dụng của từng thần thông (T33, docs/39). Lúc nào chạy, hồi bao lâu nằm ở than-thong.ts.
import type { ElementId, Foe, HitOptions, Point, Shot } from '../types';
import { boltFx, boomFx, burstFx, clawFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, healHero, hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { rootAt } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { heroFrame, heroPose } from '../render/hero-pose';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { fallFx, foesIn, threadFx } from './shared';

/** Chuyện vừa xảy ra: quái liên quan, chỗ và góc */
export interface PowerCtx {
  e?: Foe;
  x: number;
  y: number;
  a: number;
  /** đã chạy mấy lần trong ván */
  n: number;
}

export const color = (el: ElementId) => ELEMENTS[el].c;

/** Đòn của thần thông: có hệ để cộng sát thương hệ, không để lại ấn, không kích phản ứng */
const hurt = (e: Foe, v: number, el: ElementId | null, o: HitOptions = {}) => hitFoe(e, v, el, { noReact: 1, ...o });
const area = (x: number, y: number, r: number, v: number, el: ElementId | null, o: HitOptions = {}) =>
  hitArea(x, y, r, v, el, { noReact: 1, ...o });

/** Đạn của thần thông, cũng không để lại ấn */
const shot = (o: Partial<Shot>) => addShot({ noReact: 1, ...o });

/** Các quái gần một điểm nhất, tối đa n con */
const closest = (q: Point, r: number, n: number) =>
  foesIn(q.x, q.y, r)
    .sort((a, b) => dist(a, q) - dist(b, q))
    .slice(0, n);

/** Điểm nhắm: quái gần nhất trước mặt, không có thì một chỗ phía trước để vẫn thấy hình */
function aimPoint(a: number, r = 70): Point {
  const p = game.p;
  const q = { x: p.x + Math.cos(a) * r * 0.7, y: p.y + Math.sin(a) * r * 0.7 };
  const e = nearestFoe(q, 90) ?? nearestFoe(p, 170);
  return e ? { x: e.x, y: e.y } : { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
}

/** Đốm sáng bay cong từ một chỗ về người */
function mote(x0: number, y0: number, c: string, i: number, end: () => void) {
  const p = game.p;
  const l = 0.5 + i * 0.09;
  const bend = (i - 1) * 30;
  let px = x0;
  let py = y0;
  addFx({
    l,
    draw() {
      const k = clamp(this.t / l, 0, 1);
      const u = k * k * (3 - 2 * k);
      const x = x0 + (p.x - x0) * u + Math.sin(u * Math.PI) * bend;
      const y = y0 + (p.y - BODY_Y - y0) * u - Math.sin(u * Math.PI) * 24;
      gfx.line(1, c, px, py, x, y, 4, 0.75);
      gfx.glow(x, y, 10, c, 0.55);
      gfx.light(x, y, 26, c, 0.45);
      drawSprite('px', x, y, { s: 1.1, r: this.t * 9, t: '#ffffff', d: DEPTH_TOP + 9 });
      px = x;
      py = y;
    },
    end,
  });
}

/** Năm hệ của Hỗn Nguyên, theo vòng tương sinh */
export const FIVE: ElementId[] = ['kim', 'thuy', 'moc', 'hoa', 'tho'];

/** Hình và tác dụng của từng thần thông. Trả về false thì coi như chưa chạy, không tính hồi. */
export const POWER_RUN: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  dan_khi(v, q) {
    for (let i = 0; i < 3; i++) {
      mote(q.x, q.y - BODY_Y, '#a9e4ff', i, () => {
        game.p.mp = Math.min(100, game.p.mp + (100 * v) / 3);
        addSparks(game.p.x, game.p.y - BODY_Y, '#a9e4ff', 4, 50, { up: 20 });
        if (i == 2) {
          ringFx(game.p.x, game.p.y, 20, '#a9e4ff', 0.3);
        }
      });
    }
  },

  thiet_cot(v) {
    const p = game.p;
    addShield(p.max * v, 5);
    ringFx(p.x, p.y, 40, color('tho'), 0.4, 0);
    addSparks(p.x, p.y, '#d8b27a', 14, 120, { up: 60, g: 260, b: 1 });
    playSound('parry', 0.7, 0.4);
    // sáu khối đá trồi lên rồi bay quanh, còn khiên thì còn đá
    addFx({
      l: 5,
      up() {
        if (p.shieldHp <= 0 && this.t < 4.6) {
          this.t = 4.6;
        }
      },
      draw() {
        const k = Math.min(1, this.t * 5) * clamp((5 - this.t) * 3, 0, 1);
        for (let i = 0; i < 6; i++) {
          const z = this.t * 1.5 + (i * TAU) / 6;
          const f = Math.sin(z) > 0;
          drawSprite('sp/tho/2', p.x + Math.cos(z) * 23, p.y + 3 + Math.sin(z) * 13 - (1 - k) * 8, {
            s: 0.42 + 0.06 * (i % 2),
            fx: i % 2,
            a: k,
            z: 4 + Math.sin(this.t * 4 + i) * 3,
            d: f ? DEPTH_TOP + 3 : undefined,
          });
        }
        gfx.ring(1, '#f0cf82', p.x, p.y - 8, 21, 17, 1.6, 0.45 * k);
      },
    });
  },

  phong_anh(v, q) {
    const p = game.p;
    const h = heroPose(p);
    const fr = heroFrame(p, h.r, 7);
    const c = color('phong');
    [6, 40].forEach((d, i) => {
      const x = q.x + Math.cos(q.a) * d;
      const y = q.y + Math.sin(q.a) * d;
      const wait = 0.2 + i * 0.13;
      addFx({
        l: wait + 0.32,
        draw() {
          const a = this.t < wait ? 0.75 : 0.75 * (1 - (this.t - wait) / 0.32);
          // bóng người nhuộm xanh gió, viền mờ phía sau cho giống tàn ảnh
          drawSprite(fr, x - Math.cos(q.a) * 4, y - Math.sin(q.a) * 4, { fx: h.fx, a: a * 0.4, fill: c, d: DEPTH_TOP + 3 });
          drawSprite(fr, x, y, { fx: h.fx, a, t: c, d: DEPTH_TOP + 4 });
          gfx.light(x, y, 34, c, a * 0.4);
        },
      });
      later(wait, () => {
        const e = nearestFoe({ x, y }, 70);
        const a = e ? Math.atan2(e.y - y, e.x - x) : q.a;
        playVfx('chem_song', x + Math.cos(a) * 16, y - BODY_Y + Math.sin(a) * 16, {
          el: 'phong',
          r: a,
          fy: i,
          rad: 34,
          v: 1.6,
          add: 1,
          d: DEPTH_TOP + 8,
        });
        drawSlash(x, y, a, 'phong', 1.25, i ? -1 : 1);
        area(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 36, v, 'phong', { a, knockback: 60 });
        playSound('slash', 1.5, 0.3);
      });
    });
  },

  liet_hoa(v, q) {
    const p = game.p;
    const c = color('hoa');
    playVfx('chop_sang', p.x + Math.cos(q.a) * 14, p.y - BODY_Y + Math.sin(q.a) * 14, { el: 'hoa', rad: 16, v: 2 });
    shot({
      x: p.x + Math.cos(q.a) * 14,
      y: p.y - BODY_Y - 6 + Math.sin(q.a) * 14,
      a: q.a,
      v: 230,
      l: 0.9,
      co: v,
      el: 'hoa',
      k: 'orb',
      home: 7,
      boom: 26,
      r: 9,
      c,
    });
    playSound('fireball', 1.3, 0.25);
  },

  bich_ba(v, q) {
    for (const s of [-0.28, 0.28]) {
      shot({
        x: q.x + Math.cos(q.a + s) * 8,
        y: q.y - BODY_Y + Math.sin(q.a + s) * 8,
        a: q.a + s,
        v: 230,
        l: 0.6,
        co: v / 2,
        el: 'thuy',
        k: 'tide',
        big: 1.25,
        pierce: 99,
        r: 20,
        c: color('thuy'),
        knockback: 200,
      });
    }
    playVfx('no_thuy', q.x, q.y, { el: 'thuy', rad: 26, v: 1.5 });
    playSound('magic_cast', 1.1, 0.35);
  },

  tuyet_tam(v) {
    const p = game.p;
    playVfx('vong_bang', p.x, p.y, { el: 'bang', rad: 62, v: 1.1, d: GROUND_D + 3, light: 90 });
    ringFx(p.x, p.y, 62, color('bang'), 0.45, 0);
    for (let i = 0; i < 7; i++) {
      const z = (i * TAU) / 7;
      later(0.03 * i, () => spikeFx(p.x + Math.cos(z) * 38, p.y + Math.sin(z) * 26, 'bang', 0.7, 0.5));
    }
    for (const e of foesIn(p.x, p.y, 62)) {
      hurt(e, v, 'bang', { a: angleTo(p, e), knockback: 90 });
      e.slow = Math.max(e.slow, 3);
    }
    playSound('freeze', 1, 0.4);
  },

  thanh_moc(v) {
    const p = game.p;
    if (p.hp >= p.max * 0.7) {
      return false;
    }
    healHero(p.max * v);
    playVfx('hoi_moc', p.x, p.y, { el: 'moc', s: 1.1, v: 1.1, at: p, dy: 0, light: 50 });
    addFx({
      l: 1.3,
      draw() {
        const k = this.t / 1.3;
        for (let i = 0; i < 9; i++) {
          const z = this.t * 6 + i * 0.7;
          const x = p.x + Math.cos(z) * (24 - 10 * k);
          const y = p.y - 2 - ((k * 40 + i * 5) % 44) + Math.sin(z) * 6;
          drawSprite('px', x, y, {
            sx: 1.9,
            sy: 1,
            r: z,
            t: i % 3 ? '#7fdc5a' : '#d9ffb0',
            a: 1 - k * k,
            d: Math.sin(z) > 0 ? DEPTH_TOP + 8 : undefined,
          });
        }
        gfx.ring(0, color('moc'), p.x, p.y, 26 * (0.6 + k * 0.4), 17 * (0.6 + k * 0.4), 2, 0.7 * (1 - k));
      },
    });
  },

  thuy_nguyet(v) {
    const p = game.p;
    const c = color('thuy');
    p.mp = Math.min(100, p.mp + 6);
    addFx({
      l: 0.9,
      draw() {
        const k = Math.min(1, this.t * 7) * clamp((0.9 - this.t) * 4, 0, 1);
        // vầng trăng treo sau lưng, bóng trăng nằm dưới chân
        const y = p.y - 44;
        gfx.glow(p.x, y, 24, '#8fc4f0', 0.35 * k);
        gfx.ell(1, '#eef8ff', p.x, y, 12 * k, 12 * k, 0.9 * k);
        gfx.ell(1, '#5f9ed8', p.x + 5, y - 2, 10 * k, 10 * k, 0.5 * k);
        gfx.ell(0, '#d8efff', p.x, p.y + 2, 15 * k, 8 * k, 0.4 * k);
        gfx.light(p.x, p.y, 80, c, 0.35 * k);
      },
    });
    for (const i of [0, 1]) {
      later(0.08 + i * 0.24, () => {
        const R = 48 + i * 24;
        ringFx(p.x, p.y, R, c, 0.5, 0);
        ringFx(p.x, p.y, R * 0.75, '#d8efff', 0.45, 0);
        for (let j = 0; j < 8; j++) {
          const z = (j * TAU) / 8 + i * 0.4;
          addSparks(p.x + Math.cos(z) * R * 0.8, p.y + Math.sin(z) * R * 0.55, '#bfe4ff', 2, 50, { up: 60, g: 240 });
        }
        for (const e of foesIn(p.x, p.y, R)) {
          hurt(e, v, 'thuy', { a: angleTo(p, e), knockback: 70 });
        }
      });
    }
    playSound('magic_cast', 1.3, 0.3);
  },

  canh_kim(v, q) {
    const p = game.p;
    const c = color('kim');
    playVfx('chem_x', p.x + Math.cos(q.a) * 18, p.y - BODY_Y + Math.sin(q.a) * 18, { el: 'kim', r: q.a, s: 0.9, v: 1.6, add: 1 });
    shot({
      x: p.x + Math.cos(q.a) * 12,
      y: p.y - BODY_Y + Math.sin(q.a) * 12,
      a: q.a,
      v: 340,
      l: 0.55,
      co: v,
      el: 'kim',
      k: 'wave',
      big: 1.35,
      pierce: 99,
      r: 18,
      c,
      knockback: 40,
    });
    playSound('slash', 1.1, 0.35);
  },

  xich_diem(v) {
    const p = game.p;
    const x = p.x;
    const y = p.y;
    for (let i = 0; i < 9; i++) {
      const z = (i * TAU) / 9;
      later(i * 0.022, () =>
        playVfx('lua_dat', x + Math.cos(z) * 44, y + Math.sin(z) * 30, { el: 'hoa', s: 0.75, l: 0.75, v: 1.5, light: 26 }),
      );
    }
    ringFx(x, y, 54, color('hoa'), 0.4, 0);
    burstFx(x, y - 4, 26, 'hoa');
    for (const e of foesIn(x, y, 54)) {
      hurt(e, v, 'hoa', { a: angleTo(p, e), knockback: 40 });
      e.burn = Math.max(e.burn, 2);
    }
    playSound('fireball', 1, 0.3);
  },

  loi_am(v, q) {
    const e = q.e;
    if (!e) {
      return false;
    }
    const c = color('loi');
    pillarFx(e.x, e.y, 'loi', 0.9);
    hurt(e, v, 'loi');
    let from: Point = { x: e.x, y: e.y };
    closest(e, 120, 4)
      .filter((f) => f !== e)
      .slice(0, 3)
      .forEach((f, i) => {
        const a = from;
        later(0.07 * (i + 1), () => {
          boltFx(a, f, c);
          burstFx(f.x, f.y - BODY_Y, 16, 'loi');
          hurt(f, v, 'loi', { stun: 0.15 });
        });
        from = { x: f.x, y: f.y };
      });
    playSound('magic_hit', 1.4, 0.35);
  },

  truy_phong(v, q) {
    const p = game.p;
    for (const s of [-0.38, 0, 0.38]) {
      const a = q.a + s;
      shot({
        x: p.x + Math.cos(a) * 14,
        y: p.y - BODY_Y + Math.sin(a) * 14,
        a,
        v: 300,
        l: 0.6,
        co: v,
        el: 'phong',
        k: 'wave',
        big: 1.05,
        pierce: 99,
        r: 13,
        c: color('phong'),
        knockback: 70,
      });
    }
    playVfx('no_phong', p.x, p.y - BODY_Y, { el: 'phong', rad: 40, v: 2, a: 0.8 });
    playSound('swing', 1.2, 0.35);
  },

  hau_tho(v, q) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const seen = new Set<Foe>();
    for (let i = 0; i < 6; i++) {
      later(0.045 * i, () => {
        const d = 24 + i * 17;
        const x = x0 + Math.cos(q.a) * d;
        const y = y0 + Math.sin(q.a) * d;
        spikeFx(x, y + 3, 'tho', 0.75 + i * 0.09, 0.4);
        addSparks(x, y, '#c9a26a', 4, 100, { up: 80, g: 280, b: 1 });
        for (const e of foesIn(x, y, 19)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, 'tho', { stun: 0.35, a: q.a, knockback: 50 });
          }
        }
        shakeScreen(2);
      });
    }
    playSound('explosion', 0.8, 0.35);
  },

  han_tinh(v, q) {
    const e = q.e;
    if (!e) {
      return false;
    }
    const x = e.x;
    const y = e.y;
    const c = color('bang');
    fallFx(
      'sp/bang/2',
      x,
      y,
      0.32,
      0.8,
      c,
      () => {
        boomFx(x, y, 34, 'bang');
        for (let i = 0; i < 4; i++) {
          spikeFx(x + Math.cos(i * 1.6) * 18, y + Math.sin(i * 1.6) * 12, 'bang', 0.6, 0.4);
        }
        for (const f of foesIn(x, y, 36)) {
          hurt(f, v, 'bang');
          f.slow = Math.max(f.slow, 2.5);
        }
        playSound('freeze', 1.3, 0.35);
      },
      { el: 'bang', r: Math.PI, R: 26, ts: 0.8 },
    );
  },

  huyen_bang(v) {
    const p = game.p;
    burstFx(p.x, p.y - BODY_Y, 40, 'bang');
    playVfx('vong_bang', p.x, p.y, { el: 'bang', rad: 76, v: 1, d: GROUND_D + 3, light: 120 });
    ringFx(p.x, p.y, 78, color('bang'), 0.5);
    addSparks(p.x, p.y - BODY_Y, '#e4fbff', 26, 220);
    for (const e of foesIn(p.x, p.y, 78)) {
      hurt(e, v, 'bang', { a: angleTo(p, e) });
      if (!e.dead) {
        e.frozen = e.k == 'boss' ? 0.4 : 1.5;
        e.stun = Math.max(e.stun, e.frozen);
        spikeFx(e.x, e.y + 2, 'bang', 0.8, 1);
      }
    }
    shakeScreen(4);
    playSound('break_pot', 1, 0.5);
  },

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

  kiem_y(v, q) {
    const p = game.p;
    const el = rootAt(0);
    const c = '#e6ecff';
    for (let i = 0; i < 3; i++) {
      const z = q.a + Math.PI + (i - 1) * 0.6;
      const wait = 0.22 + i * 0.08;
      // kiếm hiện sau lưng, chỉ lên trời rồi mới lao đi
      addFx({
        l: wait,
        draw() {
          const k = Math.min(1, this.t / 0.14);
          const x = p.x + Math.cos(z) * 22;
          const y = p.y - BODY_Y - 12 * k + Math.sin(z) * 14;
          drawSprite('fly', x, y, { r: -Math.PI / 2, s: 0.7 + 0.5 * k, a: k, d: DEPTH_TOP + 7 });
          gfx.glow(x, y, 13, c, 0.3 * k);
          gfx.light(x, y, 34, c, 0.35 * k);
        },
        end() {
          const x = p.x + Math.cos(z) * 22;
          const y = p.y - BODY_Y - 12 + Math.sin(z) * 14;
          const e = nearestFoe(p, 190);
          shot({
            x,
            y,
            a: e ? Math.atan2(e.y - BODY_Y - y, e.x - x) : q.a,
            v: 260,
            l: 0.85,
            co: v,
            el,
            k: 'blade',
            pierce: 2,
            home: 10,
            c,
            r: 8,
          });
          playSound('slash', 1.4 + i * 0.1, 0.22);
        },
      });
    }
  },

  phan_thien(v, q) {
    const T = aimPoint(q.a, 90);
    for (let i = 0; i < 4; i++) {
      const z = i * 1.7 + rand(0.6);
      const r = i ? rand(16, 38) : 0;
      later(0.12 * i, () => emberFall(T.x + Math.cos(z) * r, T.y + Math.sin(z) * r * 0.7, v));
    }
    addFx({
      lay: 0,
      l: 0.9,
      draw() {
        const k = Math.min(1, this.t * 6) * clamp((0.9 - this.t) * 4, 0, 1);
        gfx.ell(0, '#ff6a2a', T.x, T.y, 46 * k, 32 * k, 0.16);
        gfx.ring(0, '#ffb060', T.x, T.y, 46 * k, 32 * k, 2, 0.8 * k);
      },
    });
    playSound('fireball', 0.8, 0.4);
  },

  van_moc(v) {
    const p = game.p;
    const list = closest(p, 150, 3);
    if (!list.length) {
      return false;
    }
    for (const e of list) {
      playVfx('gai_moc', e.x, e.y + 2, { el: 'moc', s: 1.15, v: 0.8, light: 40 });
      threadFx(p.x, p.y - 4, e, '#7fdc5a', 1.1);
      for (let i = 0; i < 5; i++) {
        const z = (i * TAU) / 5;
        later(0.04 * i, () => spikeFx(e.x + Math.cos(z) * 13, e.y + Math.sin(z) * 9, 'moc', 0.55, 0.7));
      }
      hurt(e, v, 'moc', { stun: 1, lifesteal: 0.1 });
      mote(e.x, e.y - BODY_Y, '#a6f07a', 1, () => addSparks(p.x, p.y - BODY_Y, '#a6f07a', 5, 50, { up: 20 }));
    }
    playSound('chop', 1.2, 0.35);
  },

  than_loi(v, q) {
    const T = aimPoint(q.a);
    const list: Point[] = closest(T, 90, 3).map((e) => ({ x: e.x, y: e.y }));
    while (list.length < 3) {
      const z = list.length * 2.2;
      list.push({ x: T.x + Math.cos(z) * 24, y: T.y + Math.sin(z) * 16 });
    }
    list.forEach((o, i) =>
      later(0.09 * i, () => {
        pillarFx(o.x, o.y, 'loi', 1.35);
        ringFx(o.x, o.y, 34, color('loi'), 0.35, 0);
        area(o.x, o.y, 27, v, 'loi', { stun: 0.25 });
        shakeScreen(5);
        playSound('magic_hit', 1 + i * 0.12, 0.4);
      }),
    );
  },

  trong_thuy(v, q) {
    const T = aimPoint(q.a, 80);
    const R = 62;
    let n = 0;
    playVfx('xoay_nuoc', T.x, T.y, { el: 'thuy', rad: R * 0.9, l: 1.9, v: 1.5, d: GROUND_D + 4, light: 80 });
    addFx({
      lay: 0,
      l: 1.85,
      up() {
        if (n < 6 && this.t > 0.15 + n * 0.28) {
          n++;
          for (const e of foesIn(T.x, T.y, R)) {
            hurt(e, v, 'thuy');
            if (!e.dead && e.k != 'boss' && e.k != 'coc') {
              e.pull = { x: T.x + rand(-6, 6), y: T.y + rand(-5, 5), t: 0.25 };
            }
            e.slow = Math.max(e.slow, 1);
          }
          addSparks(T.x, T.y, '#bfe4ff', 7, 120, { up: 60, g: 220 });
        }
      },
      draw() {
        const k = Math.min(1, this.t * 5) * clamp((1.85 - this.t) * 4, 0, 1);
        gfx.ell(0, '#16324f', T.x, T.y, R * k, R * 0.68 * k, 0.4);
        for (let i = 0; i < 3; i++) {
          const u = 1 - ((this.t * 0.9 + i / 3) % 1);
          gfx.ring(0, i ? '#7cc0f2' : '#e6f6ff', T.x, T.y, R * u * k, R * 0.68 * u * k, 2.4, 0.75 * k * u);
        }
      },
      end() {
        burstFx(T.x, T.y - 6, 34, 'thuy');
        ringFx(T.x, T.y, R, color('thuy'), 0.4, 0);
      },
    });
    playSound('magic_cast', 0.7, 0.45);
  },

  u_minh(v, q) {
    const p = game.p;
    const x = q.x;
    const y = q.y;
    const c = '#b58cff';
    // hồn rời xác bốc lên rồi mới bay đi
    addFx({
      l: 0.35,
      draw() {
        const k = this.t / 0.35;
        gfx.glow(x, y - BODY_Y - k * 20, 20, c, 0.8);
        drawSprite('i/trophies10', x, y - BODY_Y - k * 20, { s: 0.6 + 0.4 * k, a: 0.9, fill: c, add: 1, d: DEPTH_TOP + 9 });
        gfx.light(x, y, 60, c, 1);
      },
      end() {
        const e = nearestFoe({ x, y }, 210);
        if (!e) {
          mote(x, y - 30, c, 1, () => healHero(p.max * 0.01));
          return;
        }
        shot({
          x,
          y: y - 30,
          a: Math.atan2(e.y - BODY_Y - y + 30, e.x - x),
          v: 200,
          l: 1.3,
          co: v,
          el: 'loi',
          k: 'soul',
          home: 11,
          c,
          r: 9,
          lifesteal: 0.12,
        });
      },
    });
    playSound('portal', 1, 0.3);
  },

  hon_nguyen(v, q) {
    const p = game.p;
    const e = nearestFoe(p, 165);
    if (!e) {
      return false;
    }
    const el = FIVE[q.n % FIVE.length];
    const z = game.t * 2.2 + (FIVE.indexOf(el) * TAU) / 5;
    const x = p.x + Math.cos(z) * 27;
    const y = p.y - BODY_Y + Math.sin(z) * 11;
    burstFx(x, y, 12, el);
    shot({
      x,
      y,
      a: Math.atan2(e.y - BODY_Y - y, e.x - x),
      v: 280,
      l: 0.9,
      co: v,
      el,
      k: 'orb',
      home: 9,
      c: color(el),
      r: 9,
      boom: 22,
    });
    playSound('magic_cast', 1.6, 0.18);
  },
};

/** Vệt chém đứng một chỗ, cho tàn ảnh */
function drawSlash(x: number, y: number, a: number, el: ElementId, s: number, f: number) {
  addFx({
    l: 0.22,
    draw() {
      const i = Math.min(4, Math.floor((this.t + 0.02) * 21));
      drawSprite(`sl/${el}/${i}`, x + Math.cos(a) * 16, y - BODY_Y + Math.sin(a) * 16, {
        r: a + f * (this.t / 0.22 - 0.5) * 0.5,
        fy: f < 0,
        s,
        d: DEPTH_TOP + 7,
      });
      gfx.light(x, y, 60, color(el), 1 - this.t / 0.22);
    },
  });
}

/** Hỏa thạch nhỏ rơi chéo từ trời xuống */
function emberFall(x: number, y: number, v: number) {
  addFx({
    l: 0.4,
    draw() {
      const k = 1 - this.t / 0.4;
      const X = x + k * 70;
      const Y = y - k * 170;
      const r = Math.atan2(170, -70);
      drawSprite('bu/hoa/1', X + 7, Y - 15, { r, s: 0.7, a: 0.5, d: DEPTH_TOP + 6 });
      drawSprite('bu/hoa/1', X, Y, { r, s: 0.95, d: DEPTH_TOP + 7 });
      gfx.glow(X, Y, 24, '#ff8a3c', 0.6);
      gfx.ring(0, '#ff8a3c', x, y, 18 * (1 - k), 12 * (1 - k), 2, 0.8);
    },
    end() {
      boomFx(x, y, 26, 'hoa');
      playVfx('lua_dat', x, y, { el: 'hoa', s: 0.8, l: 1, v: 1.4, light: 30 });
      for (const e of foesIn(x, y, 28)) {
        hurt(e, v, 'hoa', { stun: 0.12 });
        e.burn = Math.max(e.burn, 2);
      }
      shakeScreen(3);
      playSound('explosion', rand(1.1, 1.4), 0.25);
    },
  });
}
