// Chín chiêu của bộ Kích (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh thế xung trận của chiến tướng, lưỡi liềm ngạnh móc kéo con mồi về rồi đâm xuyên, bóng chiến kỳ phất sau lưng và vệt lửa bụi; đánh con mang cờ từ cách 90 đơn vị trở lên hoặc ngay sau khi lao tới mạnh thêm.
import type { Foe, SkillCast } from '../../types';
import { ghiXungPhongKich, heSoXungTran, khacChienKy, mocKeoChienKy, vuaLaoToiKich } from '../../combat/an-bo-kich';
import { elementVerb } from '../../combat/element-verbs';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp, dist } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo } from './chung';
import { damNganhKich, noKet4, veChienKy, vetLuaBuiKich } from './chung-4';

/** Gom toàn bộ quái quanh tâm T hoặc dọc đường đâm từ goc tới T (đảm bảo đánh tới được cả con đứng cách >= 90 đơn vị) */
function mucKich(x: number, y: number, r: number): Foe[] {
  return foesIn(x, y, r);
}

export const KICH_CAST: Record<string, SkillCast> = {
  // 1. Khởi: phất chiến kỳ đâm dài kèm lưỡi ngạnh móc kéo quái về, cắm 3 Chiến Kỳ Ấn lên con mồi. Cách >=90 hay vừa lao tới +42%
  kich_k(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const lao0 = vuaLaoToiKich();
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const dai = clamp(dist(goc0, T) + 38, 92, 165);
    p.swing = { t: 0, d: 0.48, a: dir, fr: [5, 6, 7, 8] };
    playSound('swing', 0.96, 0.52);
    addFx({
      l: 0.48,
      draw() {
        const u = this.t / 0.48;
        const k = hien(this.t, 0.48, 0.05, 0.22);
        veChienKy(p.x - Math.cos(dir) * 14, p.y, 44, el, this.t * 10, 0.9 * k, Math.cos(dir) >= 0 ? -1 : 1);
        damNganhKich(goc0.x, goc0.y - BODY_Y, dir, dai, u, el, { alpha: k, day: 3.6, mocNguoc: true });
        gfx.light(x, y - 10, 115, c, 0.72 * k);
      },
    });
    later(0.14, () => {
      const h = mucKich(x, y, 58);
      for (const e of h) {
        const m = heSoXungTran(e, 1.42, goc0, lao0);
        danhBo(e, 1.8 * m, el, { a: dir, knockback: -26, stun: 0.2 });
        if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
          const d = dist(goc0, e);
          if (d > 26) {
            const keo = Math.min(d - 24, 34);
            const g = angleTo(e, goc0);
            walkTo(e, e.x + Math.cos(g) * keo, e.y + Math.sin(g) * keo);
          }
        }
        noTrung(e, 15, el, 0.86);
      }
      const muc = h.length ? h : foesIn(x, y, 90);
      for (let i = 0; i < Math.min(3, Math.max(2, muc.length)); i++) {
        const f = muc[i % Math.max(1, muc.length)];
        if (f && !f.dead) {
          addSeal('kich', f.x, f.y, { e: f });
        }
      }
      shakeScreen(5);
      playSound('slash', 1.12, 0.44);
    });
  },

  // 2. Nối Linh: lưỡi ngạnh móc kéo mọi con mang Chiến Kỳ Ấn về hàng trước rồi đâm xuyên liên hoàn 3 nhịp. Cách >=90 hay vừa lao tới +44%
  kich_linh(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const lao0 = vuaLaoToiKich();
    ensureSeals('kich', 2, T);
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const dai = clamp(dist(goc0, T) + 46, 102, 175);
    p.swing = { t: 0, d: 0.56, a: dir, fr: [5, 6, 7, 8] };
    playSound('swing', 0.9, 0.54);
    const keoToiX = goc0.x + Math.cos(dir) * Math.min(dist(goc0, T), 54);
    const keoToiY = goc0.y + Math.sin(dir) * Math.min(dist(goc0, T), 54);
    mocKeoChienKy(keoToiX, keoToiY, 0.62, el, { bonus: 1.44, goc: goc0, vuaLao: lao0 });
    const L = 0.78;
    let m = 0;
    addFx({
      l: L,
      up() {
        if (m < 3 && this.t >= 0.14 + m * 0.2) {
          m++;
          for (const e of mucKich(x, y, 76)) {
            const he = heSoXungTran(e, 1.44, goc0, lao0);
            danhBo(e, 0.83 * he, el, { a: dir, stun: m === 3 ? 0.22 : 0 });
            noTrung(e, 15, el, 0.86);
          }
          playSound('slash', 1.16 + m * 0.1, 0.4);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.06, 0.22);
        veChienKy(p.x - Math.cos(dir) * 16, p.y, 48, el, t * 11, 0.92 * k, Math.cos(dir) >= 0 ? -1 : 1);
        const buoc = Math.min(2, Math.floor(t / 0.24));
        const su = clamp((t - buoc * 0.24) / 0.28, 0, 1);
        damNganhKich(goc0.x, goc0.y - BODY_Y, dir + (buoc - 1) * 0.14, dai, su, el, {
          alpha: k,
          day: 3.8,
          mocNguoc: buoc === 0,
        });
        gfx.light(x, y - 10, 130, c, 0.78 * k);
      },
    });
    later(0.62, () =>
      elementVerb(el, { t: 'line', x: goc0.x, y: goc0.y, a: dir, r: Math.min(130, dai), w: 'thuong', sm: 1 }, foesIn(x, y, 76)),
    );
  },

  // 3. Nối Thể: khoác khiên 13%, phất chiến kỳ sau lưng lao xung phong để lại vệt lửa bụi, móc đẩy bầy và mở 1,5s xung phong. Cách >=90 hay vừa lao tới +42%
  kich_the(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const lao0 = vuaLaoToiKich();
    khienBo(0.13, 5);
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const kc = dist(goc0, T);
    // Lao xung phong về phía mục tiêu (không xuyên tường, giữ an toàn ở tầm gần)
    const buocLao = kc > 48 ? Math.min(kc - 26, 95) : 22;
    for (let i = 1; i <= 4; i++) {
      const u = i / 4;
      walkTo(p, goc0.x + Math.cos(dir) * buocLao * u, goc0.y + Math.sin(dir) * buocLao * u);
    }
    p.aim = dir;
    // Mở cửa sổ 1,5s xung phong cho CHIÊU KẾ TIẾP (không tự buff cho chính kich_the)
    ghiXungPhongKich();
    p.swing = { t: 0, d: 0.48, a: dir, fr: [5, 7, 8, 8] };
    playSound('parry', 1.06, 0.5);
    vetLuaBuiKich(goc0.x, goc0.y, p.x + Math.cos(dir) * 28, p.y + Math.sin(dir) * 28, el, 0.85);
    addFx({
      l: 0.56,
      draw() {
        const u = this.t / 0.56;
        const k = hien(this.t, 0.56, 0.05, 0.24);
        veChienKy(p.x - Math.cos(dir) * 16, p.y, 50, el, this.t * 12, 0.94 * k, Math.cos(dir) >= 0 ? -1 : 1);
        damNganhKich(goc0.x, goc0.y - BODY_Y, dir, Math.max(84, kc + 24), u, el, { alpha: k, day: 3.8, mocNguoc: false });
        gfx.light(p.x, p.y - 8, 125, c, 0.76 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.08 + i * 0.18, () => {
        for (const e of mucKich(x, y, 76)) {
          const m = heSoXungTran(e, 1.42, goc0, lao0);
          danhBo(e, 0.72 * m, el, { a: dir, knockback: i === 1 ? 85 : -24, stun: i === 1 ? 0.22 : 0 });
          noTrung(e, 15, el, 0.86);
        }
        if (i === 0) {
          dustFx(p.x, p.y, 8);
          ringFx(x, y, 66, c, 0.28, 0);
        }
      });
    }
    later(0.36, () => elementVerb(el, { t: 'line', x: goc0.x, y: goc0.y, a: dir, r: 96, w: 'thuong', sm: 1 }, foesIn(x, y, 76)));
  },

  // 4. Nối Hồn: giật lưỡi ngạnh móc con mang Chiến Kỳ Ấn về gần, chậm 3s, khựng 0,55s và phá giáp 3s. Cách >=90 hay vừa lao tới +44%
  kich_hon(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const lao0 = vuaLaoToiKich();
    ensureSeals('kich', 2, T);
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const dai = clamp(dist(goc0, T) + 38, 96, 170);
    p.swing = { t: 0, d: 0.5, a: dir, fr: [5, 6, 8, 8] };
    playSound('swing', 0.88, 0.52);
    addFx({
      l: 0.56,
      draw() {
        const u = this.t / 0.56;
        const k = hien(this.t, 0.56, 0.05, 0.22);
        veChienKy(p.x - Math.cos(dir) * 14, p.y, 46, el, this.t * 10, 0.9 * k, Math.cos(dir) >= 0 ? -1 : 1);
        damNganhKich(goc0.x, goc0.y - BODY_Y, dir, dai, u, el, { alpha: k, day: 4.0, mocNguoc: true });
        gfx.light(x, y - 10, 128, c, 0.78 * k);
      },
    });
    later(0.16, () => {
      const h = mucKich(x, y, 58);
      for (const e of h) {
        const m = heSoXungTran(e, 1.44, goc0, lao0);
        danhBo(e, 1.98 * m, el, { a: dir, stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        e.sunder = Math.max(e.sunder, 3);
        if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
          const d = dist(goc0, e);
          if (d > 26) {
            const keo = Math.min(d - 24, 42);
            const g = angleTo(e, goc0);
            walkTo(e, e.x + Math.cos(g) * keo, e.y + Math.sin(g) * keo);
          }
        }
        noTrung(e, 16, el, 0.88);
      }
      ringFx(x, y, 56, c, 0.32, 0);
      shakeScreen(6);
      playSound('hit_heavy', 1.05, 0.5);
      elementVerb(el, { t: 'pt', x, y, a: dir, w: 'thuong', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Chiến Kỳ Ấn (>=3 ấn), dựng bóng chiến kỳ phất mạnh sau lưng, móc tụ cả bầy rồi đại kích đâm xuyên. Cách >=90, vừa lao tới hay >=4 ấn +45%
  kich_h(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const lao0 = vuaLaoToiKich();
    const l = spendSeals('kich');
    const n = Math.max(3, l.length);
    const coXa90 = l.some((o) => !!o.e && !o.e.dead && dist(goc0, o.e) >= 90);
    const mul = lao0 || coXa90 || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    p.swing = { t: 0, d: 0.86, a: dir, fr: [6, 7, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.58);
    playSound('portal', 0.56, 0.62);
    haSangCanh(1.6);
    vetLuaBuiKich(goc0.x, goc0.y, x + Math.cos(dir) * 44, y + Math.sin(dir) * 44, el, 1.2);
    const L = 1.04;
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.08, 0.26);
        veChienKy(
          p.x - Math.cos(dir) * 18,
          p.y,
          68 * quaDa(clamp(t * 4, 0, 1)),
          el,
          t * 12,
          0.96 * k,
          Math.cos(dir) >= 0 ? -1 : 1,
        );
        if (t < 0.36) {
          const u = t / 0.36;
          damNganhKich(goc0.x, goc0.y - BODY_Y, dir, Math.max(120, dist(goc0, T) + 46), u, el, {
            alpha: k,
            day: 4.4,
            mocNguoc: true,
          });
        } else {
          const ku = clamp((t - 0.36) / 0.68, 0, 1);
          damNganhKich(x - Math.cos(dir) * 76, y - BODY_Y - Math.sin(dir) * 76, dir, 168, ku, el, {
            alpha: k,
            day: 5.0,
            mocNguoc: false,
          });
        }
        gfx.light(x, y - 10, 175, c, 0.92 * k);
      },
    });
    later(0.18, () => {
      for (const e of foesIn(x, y, 82)) {
        danhBo(e, 0.65 * mul * P, el, { a: angleTo(e, { x, y }) });
      }
      playSound('swing', 0.92, 0.5);
    });
    later(0.38, () => {
      screenFlash(c, net.bat() ? 0.2 : 0.1);
      const h = noKet4('kich', x, y, 88, el, (3.67 + 0.3 * n) * mul * P, {
        stun: 0.55,
        knock: 85,
        rung: 14,
        khung: 0.09,
        dat: 'chay',
      });
      dustFx(x, y, 12);
      tanTro(x, y - 12, el, 16, 155);
      later(0.36, () => rootsBurst(x, y, 54, 'thuong', h));
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Nguyệt Ngạnh Hồi Câu: đâm dài thẳng rồi giật lưỡi liềm ngạnh móc ngược kéo bầy về trước mũi, cắm 1 Chiến Kỳ Ấn. Cách >=90 hay vừa lao tới +42%
  kich_moc(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const lao0 = vuaLaoToiKich();
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const dai = clamp(dist(goc0, T) + 46, 108, 180);
    p.swing = { t: 0, d: 0.52, a: dir, fr: [5, 6, 8, 8] };
    playSound('swing', 0.94, 0.56);
    addFx({
      l: 0.68,
      draw() {
        const u = this.t / 0.68;
        const k = hien(this.t, 0.68, 0.05, 0.24);
        veChienKy(p.x - Math.cos(dir) * 14, p.y, 48, el, this.t * 10, 0.92 * k, Math.cos(dir) >= 0 ? -1 : 1);
        damNganhKich(goc0.x, goc0.y - BODY_Y, dir, dai, clamp(u * 1.45, 0, 1), el, { alpha: k, day: 3.9, mocNguoc: false });
        if (u > 0.32) {
          damNganhKich(x + Math.cos(dir) * 32, y - BODY_Y + Math.sin(dir) * 32, dir + Math.PI, 86, (u - 0.32) / 0.68, el, {
            alpha: k,
            day: 3.6,
            mocNguoc: true,
          });
        }
        gfx.light(x, y - 10, 150, c, 0.8 * k);
      },
    });
    later(0.12, () => {
      for (const e of mucKich(x, y, 78)) {
        const m = heSoXungTran(e, 1.42, goc0, lao0);
        danhBo(e, 2.05 * m, el, { a: dir });
        noTrung(e, 16, el, 0.88);
      }
      shakeScreen(5);
    });
    later(0.34, () => {
      const h = mucKich(x, y, 78);
      for (const e of h) {
        const m = heSoXungTran(e, 1.42, goc0, lao0);
        danhBo(e, 2.4 * m, el, { a: dir + Math.PI, stun: 0.36, knockback: -30 });
        noTrung(e, 17, el, 0.9);
      }
      if (h[0]) {
        khacChienKy(h[0]);
      }
      vetLuaBuiKich(goc0.x, goc0.y, x, y, el, 0.72);
      shakeScreen(7);
      playSound('slash', 1.24, 0.5);
      elementVerb(el, { t: 'line', x: goc0.x, y: goc0.y, a: dir, r: Math.min(130, dai), w: 'thuong', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Phong Hỏa Xung Kỳ: đường xung phong lửa bụi 1,7s kèm bóng chiến kỳ phất, móc kéo rồi đâm xuyên chốt. Cách >=90 hay vừa lao tới +44%
  kich_xung(el, c, a, T) {
    const goc0 = { x: game.p.x, y: game.p.y };
    const lao0 = vuaLaoToiKich();
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.56, a: dir, fr: [5, 6, 8, 8] };
    playSound('swing', 0.82, 0.58);
    dauDat(x, y, 86, el, 'chay', 1.75);
    vetLuaBuiKich(x - Math.cos(dir) * 76, y - Math.sin(dir) * 76, x + Math.cos(dir) * 76, y + Math.sin(dir) * 76, el, 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.18 + tick * 0.34) {
          tick++;
          for (const e of mucKich(x, y, 86)) {
            const m = heSoXungTran(e, 1.44, goc0, lao0);
            danhBo(e, 1.07 * m, el, { a: dir });
            e.slow = Math.max(e.slow, 2.2);
            noTrung(e, 15, el, 0.86);
          }
          playSound('slash', 1.04 + tick * 0.08, 0.4);
          shakeScreen(5);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.3);
        const pop = quaDa(clamp(t / 0.26, 0, 1));
        for (const s of [-1, 1]) {
          veChienKy(
            x - Math.cos(dir) * 44 + Math.sin(dir) * s * 36,
            y - Math.sin(dir) * 44 - Math.cos(dir) * s * 28,
            52 * pop,
            el,
            t * 10 + s,
            0.9 * k,
            s,
          );
        }
        damNganhKich(x - Math.cos(dir) * 68, y - BODY_Y - Math.sin(dir) * 68, dir, 146 * pop, (t * 0.95) % 1, el, {
          alpha: 0.84 * k,
          day: 3.8,
          mocNguoc: Math.floor(t * 2.5) % 2 === 0,
        });
        gfx.light(x, y - 10, 155, c, 0.82 * k);
      },
      end() {
        for (const e of mucKich(x, y, 86)) {
          const m = heSoXungTran(e, 1.44, goc0, lao0);
          danhBo(e, 2.55 * m, el, { a: dir, stun: 0.42 });
        }
        noKet4('kich', x, y, 86, el, 0.01, { rung: 11, khung: 0.06, dat: 'chay' });
        ketHe(el, 'thuong', x, y, dir, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Bá Tướng Chiến Kỳ Vực: chiến trận 2,5s với 6 chiến kỳ phất viền, lưỡi ngạnh móc kéo nhiều hồi rồi đại kích xung xuyên. Cách >=90 hay vừa lao tới +44%
  kich_tran(el, c, a, T) {
    const goc0 = { x: game.p.x, y: game.p.y };
    const lao0 = vuaLaoToiKich();
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a: dir, fr: [5, 6, 8, 8] };
    playSound('portal', 0.56, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'chay', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        veChienKy(vx, vy, 54 * u, el, t * 9 + i, 0.94 * k, i % 2 ? -1 : 1);
        if (i % 2 === 0) {
          veBinhBo('kich', el, vx, vy - 24 * u, angleTo({ x: vx, y: vy }, { x, y }), 56 * u, 0.9 * k);
        }
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (const e of mucKich(x, y, R)) {
            const m = heSoXungTran(e, 1.44, goc0, lao0);
            danhBo(e, 1.07 * m, el, { a: dir });
            e.sunder = Math.max(e.sunder, 2.5);
          }
          playSound('slash', 0.98 + tick * 0.08, 0.42);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        const g = dir + (Math.floor(t * 2) % 2 ? 0.35 : -0.35);
        damNganhKich(x - Math.cos(g) * R * 0.72, y - BODY_Y - Math.sin(g) * R * 0.52, g, R * 1.48, (t * 0.95) % 1, el, {
          alpha: 0.84 * k,
          day: 4.0,
          mocNguoc: true,
        });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        vetLuaBuiKich(x - Math.cos(dir) * R, y - Math.sin(dir) * R, x + Math.cos(dir) * R, y + Math.sin(dir) * R, el, 1.4);
        for (const e of mucKich(x, y, R + 6)) {
          const m = heSoXungTran(e, 1.44, goc0, lao0);
          danhBo(e, 3.78 * m, el, { a: dir, stun: 0.55 });
        }
        noKet4('kich', x, y, R + 6, el, 0.01, { rung: 14, khung: 0.08, dat: 'chay' });
        ketHe(el, 'thuong', x, y, dir, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Cổ Chiến Tướng Giới: đại giới 3,4s với 8 chiến kỳ phất viền, nhịp lặng rồi đại kích kèm ngạnh xuyên sân. Cách >=90 hay vừa lao tới +45%
  kich_tuong(el, c, a, T) {
    const goc0 = { x: game.p.x, y: game.p.y };
    const lao0 = vuaLaoToiKich();
    const { x, y } = T;
    const dir = angleTo(goc0, T);
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a: dir, fr: [5, 6, 8, 8] };
    playSound('portal', 0.46, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'chay', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        veChienKy(vx, vy, 62 * u * (1 + lang * 0.14), el, t * 10 + i, 0.95 * k, i % 2 ? -1 : 1);
        if (i % 2 === 0) {
          veBinhBo('kich', el, vx, vy - 28 * u, angleTo({ x: vx, y: vy }, { x, y }), 64 * u * (1 + lang * 0.12), 0.92 * k);
        }
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of mucKich(x, y, R + 4)) {
            const m = heSoXungTran(e, 1.45, goc0, lao0);
            danhBo(e, 1.35 * m, el, { a: dir });
            e.sunder = Math.max(e.sunder, 3);
          }
          if (tick % 2 === 0) {
            playSound('slash', 0.9 + tick * 0.08, 0.44);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          damNganhKich(x - Math.cos(dir) * R * 0.75, y - BODY_Y - Math.sin(dir) * R * 0.54, dir, R * 1.56, (t * 0.85) % 1, el, {
            alpha: 0.84 * k,
            day: 4.4,
            mocNguoc: true,
          });
        } else {
          // Nhịp lặng: đại chiến kỳ phất cao giữa sân, cự kích nạp lửa bụi sẵn sàng đâm xuyên
          veChienKy(x, y + 6, 88 * (0.85 + lang * 0.24), el, t * 14, 0.98, 1);
          veBinhBo('kich', el, x - Math.cos(dir) * 44 * (1 - lang * 0.5), y - 22, dir, 128, 0.98, 1.15);
        }
      },
      end() {
        screenFlash('#fff6e4', net.bat() ? 0.22 : 0.11);
        vetLuaBuiKich(
          x - Math.cos(dir) * R * 1.1,
          y - Math.sin(dir) * R * 1.1,
          x + Math.cos(dir) * R * 1.1,
          y + Math.sin(dir) * R * 1.1,
          el,
          1.8,
        );
        for (const e of mucKich(x, y, R + 10)) {
          const m = heSoXungTran(e, 1.45, goc0, lao0);
          danhBo(e, 5.3 * m, el, { a: dir, stun: 0.6 });
        }
        noKet4('kich', x, y, R + 10, el, 0.01, { rung: 16, khung: 0.1, dat: 'chay' });
        tanTro(x, y - 16, el, 20, 170);
        ketHe(el, 'thuong', x, y, dir, 70);
      },
    });
  },
};
