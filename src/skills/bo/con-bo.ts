// Chín chiêu của bộ Côn (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh côn hoa múa kín thân thành đĩa mờ, đầu côn điểm chấm tròn sóng khí, côn dài quét ngang và đánh nhịp ba không ngắt quá 5 giây; tuyệt đối không có lưỡi sắc nào.
// Đặt tên file con-bo.ts thay vì con.ts để tránh tên thiết bị dành riêng CON trên Windows.
import type { SkillCast } from '../../types';
import { chuyenNhipCon, gatDanCon } from '../../combat/an-bo-con';
import { elementVerb } from '../../combat/element-verbs';
import { noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa, vongTron } from '../dai-chieu';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo } from './chung';
import { chamSongCon, conDaiQuet, diaConHoa, noKet4 } from './chung-4';

export const CON_CAST: Record<string, SkillCast> = {
  // 1. Khởi: xoay côn hoa thành đĩa mờ tròn đều quanh thân, điểm ba chấm sóng khí, dựng 3 Côn Ảnh Hộ Thân. Chiêu thứ 3 trong 5s +42%
  con_k(el, c, a) {
    const p = game.p;
    const { he } = chuyenNhipCon(1.42);
    p.swing = { t: 0, d: 0.46, a, spin: 1, fr: [7] };
    playSound('swing', 1.12, 0.48);
    const cx = p.x;
    const cy = p.y;
    addFx({
      l: 0.52,
      draw() {
        const u = this.t / 0.52;
        const k = hien(this.t, 0.52, 0.05, 0.22);
        diaConHoa(cx, cy - BODY_Y * 0.7, 62, a + this.t * 14, el, { alpha: k, soCay: 2, coCon: 82 });
        for (let i = 0; i < 3; i++) {
          const z = a + (i - 1) * 0.55;
          chamSongCon(cx + Math.cos(z) * 44, cy - 8 + Math.sin(z) * 32, 18, clamp(u * 1.4 - i * 0.14, 0, 1), el, k);
        }
        gfx.light(cx, cy - 8, 105, c, 0.72 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.06 + i * 0.15, () => {
        for (const e of foesIn(cx, cy, 66)) {
          danhBo(e, 0.71 * he, el, { a: angleTo({ x: cx, y: cy }, e), knockback: 45, stun: i === 1 ? 0.18 : 0 });
          noTrung(e, 14, el, 0.84);
        }
        playSound('swing', 1.2 + i * 0.12, 0.36);
      });
    }
    for (let i = 0; i < 3; i++) {
      later(0.06 + i * 0.08, () => addSeal('con', p.x, p.y, { a: i }));
    }
  },

  // 2. Nối Linh: đầu côn phóng dài điểm liên tiếp sáu chấm tròn sóng khí đều tay xuyên qua bầy quanh T. Chiêu thứ 3 trong 5s +44%
  con_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('con', 2, T);
    const { he } = chuyenNhipCon(1.44);
    const { x, y } = T;
    const L = 0.96;
    p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 7, 8] };
    playSound('swing', 1.18, 0.5);
    const diem: [number, number][] = Array.from({ length: 6 }, (_, i) => vongTron(x, y, 40, i, 6, a));
    let m = 0;
    addFx({
      l: L,
      up() {
        if (m < 6 && this.t >= 0.06 + m * 0.13) {
          m++;
          for (const e of foesIn(x, y, 76)) {
            danhBo(e, 0.52 * he, el, { a: angleTo(p, e), knockback: 18 });
            noTrung(e, 13, el, 0.82);
          }
          if (m % 2 === 1) {
            playSound('punch', 1.15 + m * 0.06, 0.34);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.06, 0.24);
        const idx = Math.min(5, Math.floor(t / 0.14));
        const [tx, ty] = diem[idx];
        conDaiQuet(p.x, p.y - BODY_Y, tx, ty - BODY_Y * 0.8, el, 0.92 * k, 4.0);
        for (let i = 0; i <= idx; i++) {
          const [dx, dy] = diem[i];
          const u = clamp((t - i * 0.12) / 0.34, 0, 1);
          if (u < 1) {
            chamSongCon(dx, dy - 8, 22, u, el, k);
          }
        }
        gfx.light(x, y - 8, 125, c, 0.75 * k);
      },
    });
    later(0.62, () => elementVerb(el, { t: 'ring', x, y, a, r: 52, w: 'thuong', sm: 1 }, foesIn(x, y, 76)));
  },

  // 3. Nối Thể: múa côn hoa kín thân thành đĩa mờ khoác khiên 14%, gạt sạch đạn địch và đẩy đều bầy 3 nhịp. Chiêu thứ 3 trong 5s +42%
  con_the(el, c, a) {
    const p = game.p;
    const { he } = chuyenNhipCon(1.42);
    khienBo(0.14, 5);
    gatDanCon(p.x, p.y, 92, el);
    p.swing = { t: 0, d: 0.56, a, spin: 1, fr: [7] };
    playSound('parry', 1.12, 0.52);
    const L = 1.45;
    let m = 0;
    addFx({
      l: L,
      up() {
        gatDanCon(p.x, p.y, 78, el);
        if (m < 3 && this.t >= 0.08 + m * 0.42) {
          m++;
          for (const e of foesIn(p.x, p.y, 74)) {
            danhBo(e, 0.5 * he, el, { a: angleTo(p, e), knockback: 115 });
            noTrung(e, 14, el, 0.84);
          }
          ringFx(p.x, p.y, 70, c, 0.28, 0);
          playSound('swing', 1.08 + m * 0.08, 0.38);
        }
      },
      draw() {
        const k = hien(this.t, L, 0.08, 0.28);
        diaConHoa(p.x, p.y - BODY_Y * 0.75, 68, a + this.t * 16, el, { alpha: k, soCay: 3, coCon: 88 });
        gfx.light(p.x, p.y - 6, 120, c, 0.74 * k);
      },
    });
    later(0.42, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 58, w: 'thuong', sm: 1 }, foesIn(p.x, p.y, 74)));
  },

  // 4. Nối Hồn: đầu côn phóng dài điểm tròn sóng khí khóa tại T, chậm 3s, khựng 0,55s và phá giáp 3s. Chiêu thứ 3 trong 5s +44%
  con_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('con', 2, T);
    const { he } = chuyenNhipCon(1.44);
    const { x, y } = T;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('swing', 0.96, 0.5);
    addFx({
      l: 0.56,
      draw() {
        const u = this.t / 0.56;
        const k = hien(this.t, 0.56, 0.05, 0.22);
        const tien = quaDa(clamp(u * 2.8, 0, 1));
        const tx = p.x + (x - p.x) * tien;
        const ty = p.y + (y - p.y) * tien;
        conDaiQuet(p.x, p.y - BODY_Y, tx, ty - BODY_Y * 0.8, el, 0.95 * k, 4.6);
        if (u > 0.22) {
          const su = (u - 0.22) / 0.78;
          chamSongCon(x, y - 10, 48, su, el, k);
          chamSongCon(x, y - 10, 28, clamp(su * 1.25, 0, 1), el, k);
        }
        gfx.light(x, y - 8, 125, c, 0.78 * k);
      },
    });
    later(0.16, () => {
      const h = foesIn(x, y, 58);
      for (const e of h) {
        danhBo(e, 2.1 * he, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        e.sunder = Math.max(e.sunder, 3);
        noTrung(e, 16, el, 0.88);
      }
      ringFx(x, y, 56, c, 0.32, 0);
      shakeScreen(6);
      playSound('hit_heavy', 1.12, 0.48);
      elementVerb(el, { t: 'pt', x, y, a, w: 'thuong', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Côn Ảnh (>=3 ấn), dựng đại đĩa côn hoa xoay tròn quét dài 3 nhịp rồi điểm chấn tâm. Nhịp ba trong 5s hay >=4 ấn +45%
  con_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('con');
    const n = Math.max(3, l.length);
    const { he } = chuyenNhipCon(1.45, n);
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.84, a, spin: 1, fr: [7] };
    p.invulnT = Math.max(p.invulnT, 0.55);
    playSound('portal', 0.62, 0.6);
    haSangCanh(1.55);
    const L = 1.08;
    let tick = 0;
    addFx({
      l: L,
      up() {
        gatDanCon(x, y, 96, el);
        if (tick < 3 && this.t >= 0.14 + tick * 0.28) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 0.72 * he * P, el, { a: angleTo({ x, y }, e) + 1.2 });
            noTrung(e, 15, el, 0.85);
          }
          playSound('swing', 1.0 + tick * 0.12, 0.42);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.1, 0.24);
        diaConHoa(x, y - 10, 88, a + t * 14, el, { alpha: k, soCay: 3, coCon: 118 });
        for (let i = 0; i < 4; i++) {
          const [ox, oy] = vongTron(x, y, 64, i, 4, t * 3.5);
          chamSongCon(ox, oy - 8, 20, (t * 1.6 + i * 0.25) % 1, el, 0.85 * k);
        }
        gfx.light(x, y - 10, 170, c, 0.9 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        const h = noKet4('con', x, y, 90, el, (2.26 + 0.27 * n) * he * P, {
          stun: 0.55,
          knock: 85,
          rung: 13,
          khung: 0.08,
          dat: 'dat',
        });
        later(0.36, () => rootsBurst(x, y, 54, 'thuong', h));
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Song Hoa Quét Địa: côn dài ra quét ngang hai vòng tròn đều đối xứng, điểm sóng khí và gạt đạn. Chiêu thứ 3 trong 5s +42%
  con_hoa(el, c, a, T) {
    const p = game.p;
    const { he } = chuyenNhipCon(1.42);
    const { x, y } = T;
    p.swing = { t: 0, d: 0.52, a, spin: 1, fr: [7] };
    playSound('swing', 1.06, 0.54);
    gatDanCon(x, y, 90, el);
    addFx({
      l: 0.68,
      draw() {
        const u = this.t / 0.68;
        const k = hien(this.t, 0.68, 0.05, 0.24);
        const g = a - 1.1 + u * 2.8;
        conDaiQuet(x - Math.cos(g) * 72, y - 10 - Math.sin(g) * 48, x + Math.cos(g) * 72, y - 10 + Math.sin(g) * 48, el, k, 4.4);
        diaConHoa(x, y - 10, 74, g * 2.4, el, { alpha: 0.82 * k, soCay: 2, coCon: 96 });
        if (u > 0.25) {
          chamSongCon(x + Math.cos(a) * 34, y - 8, 28, (u - 0.25) / 0.75, el, k);
          chamSongCon(x - Math.cos(a) * 34, y - 8, 28, (u - 0.25) / 0.75, el, k);
        }
        gfx.light(x, y - 8, 145, c, 0.78 * k);
      },
    });
    later(0.12, () => {
      for (const e of foesIn(x, y, 78)) {
        danhBo(e, 2.15 * he, el, { a: angleTo({ x, y }, e) + 1.1 });
        noTrung(e, 16, el, 0.86);
      }
      shakeScreen(5);
    });
    later(0.36, () => {
      const h = foesIn(x, y, 78);
      for (const e of h) {
        danhBo(e, 2.5 * he, el, { a: angleTo({ x, y }, e), stun: 0.36, knockback: 75 });
        noTrung(e, 17, el, 0.9);
      }
      gatDanCon(x, y, 92, el);
      ringFx(x, y, 76, c, 0.3, 0);
      shakeScreen(7);
      playSound('hit_heavy', 1.1, 0.5);
      elementVerb(el, { t: 'ring', x, y, a, r: 60, w: 'thuong', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Trường Côn Hoành Tảo: xoay côn dài mở vòng sóng khí 1,7s, điểm ba hồi chấm tròn đều rồi quét ngang chốt. Nhịp 3 trong 5s +44%
  con_dai(el, c, a, T) {
    const { he } = chuyenNhipCon(1.44);
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.56, a, spin: 1, fr: [7] };
    playSound('swing', 0.92, 0.56);
    dauDat(x, y, 86, el, 'dat', 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        gatDanCon(x, y, 90, el);
        if (tick < 4 && this.t >= 0.18 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 1.12 * he, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.2);
            noTrung(e, 15, el, 0.86);
          }
          playSound('punch', 1.05 + tick * 0.08, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        const g = a + t * 5.2;
        conDaiQuet(
          x - Math.cos(g) * 80 * pop,
          y - 10 - Math.sin(g) * 52 * pop,
          x + Math.cos(g) * 80 * pop,
          y - 10 + Math.sin(g) * 52 * pop,
          el,
          0.9 * k,
          4.6,
        );
        diaConHoa(x, y - 10, 82 * pop, g * 2, el, { alpha: 0.85 * k, soCay: 2, coCon: 108 });
        for (let i = 0; i < 3; i++) {
          const [ox, oy] = vongTron(x, y, 58 * pop, i, 3, g);
          chamSongCon(ox, oy - 8, 22, (t * 1.4 + i * 0.33) % 1, el, 0.85 * k);
        }
        gfx.light(x, y - 10, 155, c, 0.8 * k);
      },
      end() {
        noKet4('con', x, y, 86, el, 2.65 * he, { stun: 0.42, rung: 10, khung: 0.05, dat: 'dat' });
        ketHe(el, 'thuong', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Viên Mãn Côn Hoa Vực: lĩnh vực tròn đều 2,5s với 6 hàng rào côn viền, đĩa mờ xoay đều và điểm sóng khí. Nhịp 3 trong 5s +44%
  con_vien(el, c, a, T) {
    const { he } = chuyenNhipCon(1.44);
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, spin: 1, fr: [7] };
    playSound('portal', 0.58, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'dat', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        veBinhBo('con', el, vx, vy - 24 * u, Math.PI * 0.5, 60 * u, 0.94 * k, 0.9);
        chamSongCon(vx, vy - 10 * u, 16 * u, (t * 1.2 + i * 0.16) % 1, el, 0.78 * k);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        gatDanCon(x, y, R + 10, el);
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.24 * he, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.4);
          }
          playSound('swing', 0.98 + tick * 0.08, 0.4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        diaConHoa(x, y - 12, R * 0.84, t * 7.5, el, { alpha: 0.88 * k, soCay: 3, coCon: R * 1.25 });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        noKet4('con', x, y, R + 6, el, 3.95 * he, { stun: 0.55, rung: 13, khung: 0.08, dat: 'dat' });
        ketHe(el, 'thuong', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Hỗn Nguyên Côn Hoa Giới: đại giới côn hoa 3,4s với 8 trụ côn viền, gạt đạn, nhịp lặng rồi cự côn dài quét tròn sân. Nhịp 3 trong 5s +45%
  con_thien(el, c, a, T) {
    const { he } = chuyenNhipCon(1.45);
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, spin: 1, fr: [7] };
    playSound('portal', 0.46, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'dat', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const s = 66 * u * (1 + lang * 0.14);
        veBinhBo('con', el, vx, vy - 28 * u, Math.PI * 0.5, s, 0.95 * k, 1);
        chamSongCon(vx, vy - 12 * u, 18 * u, (t * 1.3 + i * 0.12) % 1, el, 0.82 * k);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        gatDanCon(x, y, R + 14, el);
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.54 * he, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.5);
          }
          if (tick % 2 === 0) {
            playSound('swing', 0.9 + tick * 0.08, 0.44);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          diaConHoa(x, y - 12, R * 0.88, t * 8.5, el, { alpha: 0.88 * k, soCay: 3, coCon: R * 1.32 });
        } else {
          // Nhịp lặng: đại trường côn phóng dài hai đầu ngang sân chuẩn bị quét tròn một vòng
          const dai = R * (0.65 + 0.5 * lang);
          conDaiQuet(x - dai, y - 14, x + dai, y - 14, el, 0.96, 6.2);
          chamSongCon(x, y - 14, R * (0.55 - lang * 0.22), lang, el, 0.92);
        }
      },
      end() {
        screenFlash('#f4faff', net.bat() ? 0.22 : 0.11);
        noKet4('con', x, y, R + 10, el, 5.56 * he, { stun: 0.6, rung: 16, khung: 0.1, dat: 'dat' });
        ketHe(el, 'thuong', x, y, a, 70);
      },
    });
  },
};
