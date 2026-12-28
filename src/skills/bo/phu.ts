// Chín chiêu của bộ Phủ (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh chẻ đôi đất gỗ tóe dăm, lưỡi phủ cắm bật bay xoay về tay và đòn đốn hạ địch dưới 40% sinh lực.
import type { SkillCast } from '../../types';
import { batVeLuoiPhu, heSoDonHa } from '../../combat/an-bo-phu';
import { elementVerb } from '../../combat/element-verbs';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo, vungBinh } from './chung';
import { damGoVang, noKet4, ranhCheDoiPhu, vetBoPhu } from './chung-4';

export const PHU_CAST: Record<string, SkillCast> = {
  // 1. Khởi: bổ đứng từ trên xuống chẻ đôi đất gỗ tóe dăm, cắm 3 Lưỡi Phủ Cắm nghiêng rung quanh mục tiêu. Địch <40% máu +42%
  phu_k(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.56, a, jump: 0.4, fr: [5, 6, 8, 8] };
    playSound('chop', 0.72, 0.56);
    vungBinh('phu', p.x, p.y - BODY_Y, 78, a, el, 0.5, 1.05);
    later(0.16, () => {
      const { x, y } = T;
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = hien(this.t, 0.44, 0.05, 0.22);
          vetBoPhu(x, y, 86, a, u, el, { alpha: k, toe: true });
          gfx.light(x, y - 8, 120, c, 0.74 * k);
        },
      });
      for (const e of foesIn(x, y, 58)) {
        const m = heSoDonHa(e, 1.42);
        danhBo(e, 1.97 * m, el, { a, knockback: 75, stun: 0.22 });
        noTrung(e, 16, el, 0.88);
      }
      ranhCheDoiPhu(p.x, p.y, a, 102, el, 1.3);
      damGoVang(x, y - 6, el, 10, 130);
      dustFx(x, y, 8);
      for (let i = 0; i < 3; i++) {
        const z = a + 0.9 + (i * TAU) / 3;
        addSeal('phu', x + Math.cos(z) * 40, y + Math.sin(z) * 28, { a: z });
      }
      shakeScreen(6);
      playSound('explosion', 0.82, 0.48);
    });
  },

  // 2. Nối Linh: gọi mọi Lưỡi Phủ đang cắm bật lên bay xoay về tay, cắt xuyên quái trên đường về rồi chém đón quanh người. Địch <40% máu +44%
  phu_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('phu', 2, T);
    p.swing = { t: 0, d: 0.52, a, fr: [8, 7, 6, 5] };
    playSound('swing', 0.82, 0.54);
    vungBinh('phu', p.x, p.y - BODY_Y, 76, a, el, 0.48, -1.25);
    batVeLuoiPhu(0.48, el, { bonus: 1.44, giuAn: true });
    later(0.24, () => {
      const cx = p.x;
      const cy = p.y;
      addFx({
        l: 0.4,
        draw() {
          const u = this.t / 0.4;
          const k = hien(this.t, 0.4, 0.05, 0.2);
          vetBoPhu(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24, 78, a, u, el, { alpha: k, toe: true });
          gfx.light(cx, cy - 8, 125, c, 0.72 * k);
        },
      });
      const h = foesIn(cx, cy, 68);
      for (const e of h) {
        const m = heSoDonHa(e, 1.44);
        danhBo(e, 1.26 * m, el, { a: angleTo(p, e), knockback: 55, stun: 0.2 });
        noTrung(e, 16, el, 0.86);
      }
      damGoVang(cx + Math.cos(a) * 22, cy - 6, el, 10, 125);
      shakeScreen(6);
      playSound('chop', 0.85, 0.52);
      elementVerb(el, { t: 'arc', x: cx, y: cy, a, r: 62, arc: 2.8, w: 'dao', sm: 1 }, h);
    });
  },

  // 3. Nối Thể: khoác khiên 13%, chẻ ngang tóe dăm gỗ đẩy bầy quanh thân 4 nhịp rồi cắm thêm 1 Lưỡi Phủ. Địch <40% máu +42%
  phu_the(el, c, a) {
    const p = game.p;
    khienBo(0.13, 4.8);
    p.swing = { t: 0, d: 0.56, a, spin: 1, fr: [7] };
    playSound('parry', 0.86, 0.52);
    const L = 1.45;
    let m = 0;
    addFx({
      l: L,
      up() {
        if (m < 4 && this.t >= 0.08 + m * 0.32) {
          m++;
          for (const e of foesIn(p.x, p.y, 76)) {
            const he = heSoDonHa(e, 1.42);
            danhBo(e, 1.41 * he, el, { a: angleTo(p, e), knockback: 95 });
            noTrung(e, 15, el, 0.86);
          }
          if (m % 2 === 1) {
            damGoVang(p.x, p.y - 6, el, 8, 120);
            ringFx(p.x, p.y, 72, c, 0.28, 0);
            playSound('chop', 0.88 + m * 0.06, 0.42);
          }
        }
      },
      draw() {
        const k = hien(this.t, L, 0.08, 0.28);
        const q = this.t * 9.5;
        veBinhBo('phu', el, p.x + Math.cos(q) * 44, p.y - BODY_Y + Math.sin(q) * 30, q + 1.2, 58, 0.94 * k, 0.95);
        veBinhBo('phu', el, p.x - Math.cos(q) * 44, p.y - BODY_Y - Math.sin(q) * 30, q - 1.9, 54, 0.82 * k, 0.7, true);
        gfx.ring(0, c, p.x, p.y, 72, 48, 2.2, 0.65 * k);
        gfx.light(p.x, p.y - 6, 120, c, 0.72 * k);
      },
    });
    later(0.45, () => {
      addSeal('phu', p.x + Math.cos(a) * 44, p.y + Math.sin(a) * 32, { a });
      elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 66, arc: 6.2, w: 'dao', sm: 1 }, foesIn(p.x, p.y, 76));
    });
  },

  // 4. Nối Hồn: bổ đứng chẻ sâu gốc rễ dưới chân T, chậm 3s, khựng 0,55s và phá giáp 3s. Địch <40% máu +44%
  phu_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('phu', 2, T);
    const { x, y } = T;
    p.swing = { t: 0, d: 0.56, a, jump: 0.5, fr: [5, 6, 8, 8] };
    playSound('chop', 0.66, 0.56);
    addFx({
      l: 0.6,
      draw() {
        const u = this.t / 0.6;
        const k = hien(this.t, 0.6, 0.06, 0.24);
        const roi = clamp(u * 2.8, 0, 1);
        veBinhBo('phu', el, x, y - 16 - (1 - roi * roi) * 70, Math.PI * 0.5, 84, 0.96 * k);
        if (u > 0.3) {
          vetBoPhu(x, y, 82, a, (u - 0.3) / 0.7, el, { alpha: k, toe: true });
        }
        gfx.light(x, y - 8, 125, c, 0.76 * k);
      },
    });
    later(0.2, () => {
      const h = foesIn(x, y, 58);
      for (const e of h) {
        const m = heSoDonHa(e, 1.44);
        danhBo(e, 1.8 * m, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        e.sunder = Math.max(e.sunder, 3);
        noTrung(e, 16, el, 0.88);
      }
      ranhCheDoiPhu(x - Math.cos(a) * 44, y - Math.sin(a) * 44, a, 96, el, 1.4);
      damGoVang(x, y - 6, el, 12, 140);
      shakeScreen(7);
      playSound('hit_heavy', 0.76, 0.54);
      elementVerb(el, { t: 'pt', x, y, a, w: 'dao', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Lưỡi Phủ (>=3 ấn), thu xoay mọi lưỡi rồi giáng đại phủ chẻ đôi cả sân. Địch <40% máu hay >=4 ấn +45%
  phu_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('phu');
    const n = Math.max(3, l.length);
    const P = purePathBonus();
    const { x, y } = T;
    const bonusAn = n >= 4 ? 1.45 : 1;
    p.swing = { t: 0, d: 0.88, a, jump: 0.6, fr: [6, 6, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.6);
    playSound('portal', 0.54, 0.62);
    haSangCanh(1.6);
    addFx({
      l: 1.0,
      draw() {
        const t = this.t;
        const k = hien(t, 1.0, 0.08, 0.26);
        if (t < 0.36) {
          const u = t / 0.36;
          for (let i = 0; i < Math.min(6, n); i++) {
            const s = l[i];
            const sx = s ? s.x : x + Math.cos((i * TAU) / n) * 56;
            const sy = s ? s.y : y + Math.sin((i * TAU) / n) * 38;
            const bx = sx + (x - sx) * u;
            const by = sy + (y - sy) * u - 14;
            veBinhBo('phu', el, bx, by, t * 14 + i, 44, 0.9 * k);
          }
          veBinhBo('phu', el, x, y - 34 - (1 - u) * 66, Math.PI * 0.5, 112, 0.96 * k);
        } else {
          const ku = clamp((t - 0.36) / 0.64, 0, 1);
          vetBoPhu(x, y, 118, a, ku, el, { alpha: k, toe: true });
          veBinhBo('phu', el, x, y - 22, Math.PI * 0.5, 114, 0.92 * (1 - ku * 0.6), 1);
        }
        gfx.light(x, y - 10, 175, c, 0.92 * k);
      },
    });
    later(0.18, () => {
      for (const e of foesIn(x, y, 78)) {
        const m = Math.max(bonusAn, heSoDonHa(e, 1.45));
        danhBo(e, 0.62 * m * P, el, { a: angleTo({ x, y }, e) });
      }
    });
    later(0.38, () => {
      screenFlash(c, net.bat() ? 0.2 : 0.1);
      ranhCheDoiPhu(x - Math.cos(a) * 90, y - Math.sin(a) * 90, a, 180, el, 1.9);
      const h = foesIn(x, y, 88);
      for (const e of h) {
        const m = Math.max(bonusAn, heSoDonHa(e, 1.45));
        danhBo(e, (3.25 + 0.3 * n) * m * P, el, { a, stun: 0.55, knockback: 95 });
      }
      noKet4('phu', x, y, 88, el, 0.01, { rung: 15, khung: 0.09, dat: 'nut' });
      damGoVang(x, y - 8, el, 18, 165);
      dustFx(x, y, 12);
      later(0.36, () => rootsBurst(x, y, 54, 'dao', h));
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Liệt Mộc Song Phách: hai nhát bổ đứng liên hoàn chẻ đôi đất gỗ tóe dăm hai sườn, cắm 1 Lưỡi Phủ. Địch <40% máu +42%
  phu_che(el, c, a, T) {
    const p = game.p;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.56, a, fr: [5, 6, 8, 8] };
    playSound('chop', 0.74, 0.56);
    vungBinh('phu', p.x, p.y - BODY_Y, 84, a, el, 0.52, 1.15);
    addFx({
      l: 0.68,
      draw() {
        const u = this.t / 0.68;
        const k = hien(this.t, 0.68, 0.05, 0.24);
        vetBoPhu(x, y, 90, a - 0.22, clamp(u * 1.45, 0, 1), el, { alpha: k, toe: true });
        if (u > 0.32) {
          vetBoPhu(x, y, 102, a + 0.22, (u - 0.32) / 0.68, el, { alpha: k, toe: true });
        }
        gfx.light(x, y - 10, 150, c, 0.8 * k);
      },
    });
    later(0.12, () => {
      for (const e of foesIn(x, y, 78)) {
        const m = heSoDonHa(e, 1.42);
        danhBo(e, 2.15 * m, el, { a });
        noTrung(e, 16, el, 0.88);
      }
      damGoVang(x, y - 6, el, 10, 135);
      shakeScreen(5);
    });
    later(0.34, () => {
      const h = foesIn(x, y, 78);
      for (const e of h) {
        const m = heSoDonHa(e, 1.42);
        danhBo(e, 2.5 * m, el, { a, stun: 0.36, knockback: 80 });
        noTrung(e, 18, el, 0.92);
      }
      ranhCheDoiPhu(p.x, p.y, a, 140, el, 1.5);
      addSeal('phu', x + Math.cos(a) * 24, y + Math.sin(a) * 20, { a });
      damGoVang(x, y - 6, el, 14, 150);
      shakeScreen(8);
      playSound('explosion', 0.78, 0.55);
      elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 120, w: 'dao', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Đốn Sơn Phủ Lộ: mở đường rãnh chẻ thẳng 1,7s, dăm gỗ và lưỡi phủ bay hai mép rồi bổ sập chốt. Địch <40% máu +44%
  phu_don(el, c, a, T) {
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.6, a, jump: 0.4, fr: [5, 6, 8, 8] };
    playSound('chop', 0.68, 0.58);
    dauDat(x, y, 86, el, 'nut', 1.75);
    ranhCheDoiPhu(x - Math.cos(a) * 76, y - Math.sin(a) * 76, a, 152, el, 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.18 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            const m = heSoDonHa(e, 1.44);
            danhBo(e, 1.12 * m, el, { a });
            e.slow = Math.max(e.slow, 2.2);
            noTrung(e, 15, el, 0.86);
          }
          damGoVang(x, y - 6, el, 10, 135);
          shakeScreen(5);
          playSound('chop', 0.82 + tick * 0.08, 0.42);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.3);
        const pop = quaDa(clamp(t / 0.26, 0, 1));
        const nx = -Math.sin(a);
        const ny = Math.cos(a);
        for (const s of [-1, 1]) {
          const ox = x + nx * s * 48 * pop;
          const oy = y + ny * s * 34 * pop;
          veBinhBo('phu', el, ox, oy - 16, a + s * 0.5 + Math.sin(t * 9) * 0.2, 54 * pop, 0.92 * k, 0.9, s < 0);
        }
        vetBoPhu(x, y, 86 * pop, a, (t * 0.9) % 1, el, { alpha: 0.78 * k, toe: true });
        gfx.light(x, y - 10, 155, c, 0.8 * k);
      },
      end() {
        for (const e of foesIn(x, y, 86)) {
          const m = heSoDonHa(e, 1.44);
          danhBo(e, 2.65 * m, el, { a, stun: 0.42 });
        }
        noKet4('phu', x, y, 86, el, 0.01, { rung: 11, khung: 0.06, dat: 'nut' });
        damGoVang(x, y - 8, el, 14, 150);
        ketHe(el, 'dao', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Phá Lâm Chiến Phủ Vực: lĩnh vực đốn hạ 2,5s với 6 Lưỡi Phủ cắm viền, lưỡi bay xoay cắt rồi bổ chẻ đôi sân. Địch <40% máu +44%
  phu_lam(el, c, a, T) {
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.64, a, jump: 0.45, fr: [5, 6, 8, 8] };
    playSound('portal', 0.54, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'nut', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        const rung = Math.sin(t * 14 + i) * 0.08;
        veBinhBo('phu', el, vx, vy - 22 * u, Math.PI * 0.4 + rung, 60 * u, 0.94 * k, 0.95, i % 2 > 0);
        gfx.line(0, '#140e0a', vx - 14 * u, vy, vx + 14 * u, vy, 3.6, 0.7 * k);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            const m = heSoDonHa(e, 1.44);
            danhBo(e, 1.12 * m, el, { a: angleTo({ x, y }, e) });
            e.sunder = Math.max(e.sunder, 2.4);
          }
          damGoVang(x, y - 8, el, 12, 145);
          playSound('chop', 0.76 + tick * 0.08, 0.44);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        vetBoPhu(x, y, R * 0.88, a + (Math.floor(t * 2) % 2 ? 0.35 : -0.35), (t * 1.1) % 1, el, { alpha: 0.82 * k });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        ranhCheDoiPhu(x - Math.cos(a) * R, y - Math.sin(a) * R, a, R * 2, el, 1.85);
        for (const e of foesIn(x, y, R + 6)) {
          const m = heSoDonHa(e, 1.44);
          danhBo(e, 3.95 * m, el, { a, stun: 0.55 });
        }
        noKet4('phu', x, y, R + 6, el, 0.01, { rung: 14, khung: 0.08, dat: 'nut' });
        damGoVang(x, y - 10, el, 16, 160);
        ketHe(el, 'dao', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Khai Hoang Cự Phủ Giới: đại giới chẻ đất 3,4s với 8 cự phủ viền, nhịp lặng rồi một nhát phủ khổng lồ chẻ đôi trời đất. Địch <40% máu +45%
  phu_khai(el, c, a, T) {
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.72, a, jump: 0.5, fr: [5, 6, 8, 8] };
    playSound('portal', 0.44, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'nut', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const s = 64 * u * (1 + lang * 0.15);
        veBinhBo('phu', el, vx, vy - 26 * u, Math.PI * 0.42 + Math.sin(t * 10 + i) * 0.07, s, 0.95 * k, 1, i % 2 > 0);
        gfx.line(0, '#140e0a', vx - 16 * u, vy, vx + 16 * u, vy, 4, 0.72 * k);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            const m = heSoDonHa(e, 1.45);
            danhBo(e, 1.41 * m, el, { a: angleTo({ x, y }, e) });
            e.sunder = Math.max(e.sunder, 3);
          }
          if (tick % 2 === 0) {
            damGoVang(x, y - 10, el, 14, 155);
            playSound('chop', 0.68 + tick * 0.06, 0.48);
            shakeScreen(5);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          vetBoPhu(x, y, R * 0.92, a + (Math.floor(t * 2) % 2 ? 0.4 : -0.4), (t * 0.9) % 1, el, { alpha: 0.82 * k });
        } else {
          // Nhịp lặng: đại cự phủ giơ cao trên đường chẻ chuẩn bị bổ thẳng xuống
          gfx.line(0, c, x - R * 0.95, y, x + R * 0.95, y, 2.4 + lang * 2, 0.85);
          veBinhBo('phu', el, x, y - 58 - (1 - lang) * 34, Math.PI * 0.5, 134, 0.98, 1.15);
        }
      },
      end() {
        screenFlash('#fff6e6', net.bat() ? 0.22 : 0.11);
        ranhCheDoiPhu(x - Math.cos(a) * R * 1.1, y - Math.sin(a) * R * 1.1, a, R * 2.2, el, 2.2);
        for (const e of foesIn(x, y, R + 10)) {
          const m = heSoDonHa(e, 1.45);
          danhBo(e, 5.56 * m, el, { a, stun: 0.6 });
        }
        noKet4('phu', x, y, R + 10, el, 0.01, { rung: 17, khung: 0.11, dat: 'nut' });
        damGoVang(x, y - 12, el, 20, 175);
        tanTro(x, y - 16, el, 20, 165);
        ketHe(el, 'dao', x, y, a, 70);
      },
    });
  },
};
