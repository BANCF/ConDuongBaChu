// Chín chiêu của bộ Trọng kiếm (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh Thạch Trụ vỡ bắn mảnh đá xuyên sau và chịu đòn rồi trả trong 2 giây.
import type { SkillCast } from '../../types';
import { voThachTru, vuaBiDanhTrongKiem } from '../../combat/an-bo-trongkiem';
import { elementVerb } from '../../combat/element-verbs';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa, veAnhDac } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo, vungBinh } from './chung';
import { boNuiTrongKiem, buiDaBay, ranhNutTrongKiem, veTruDa } from './chung-2';
import { noKet } from './chung-3';

export const TRONGKIEM_CAST: Record<string, SkillCast> = {
  // 1. Khởi: vung chậm bổ một nhát nặng nứt đất, dựng 3 Thạch Trụ khe sáng quanh mục tiêu. Vừa bị đánh/đỡ đòn 2s +42%
  trongkiem_k(el, c, a, T) {
    const p = game.p;
    const mul = vuaBiDanhTrongKiem() ? 1.42 : 1;
    p.swing = { t: 0, d: 0.62, a, jump: 0.45, fr: [5, 6, 6, 8] };
    playSound('chop', 0.68, 0.56);
    vungBinh('trongkiem', p.x, p.y - BODY_Y, 82, a, el, 0.56, 1.05);
    later(0.18, () => {
      const { x, y } = T;
      addFx({
        l: 0.46,
        draw() {
          const u = this.t / 0.46;
          const k = hien(this.t, 0.46, 0.05, 0.22);
          boNuiTrongKiem(p.x, p.y - BODY_Y, 76, a, u, el, { cung: 2.1, alpha: k });
          gfx.light(x, y - 8, 120, c, 0.72 * k);
        },
      });
      for (const e of foesIn(x, y, 56)) {
        danhBo(e, 2.42 * mul, el, { a, knockback: 85, stun: 0.25 });
        noTrung(e, 16, el, 0.88);
      }
      ranhNutTrongKiem(p.x, p.y, a, 96, el, 1.3);
      dustFx(x, y, 10);
      buiDaBay(x, y - 4, el, 10, 120, 48);
      for (let i = 0; i < 3; i++) {
        const z = a + 1.1 + (i * TAU) / 3;
        addSeal('trong_kiem', x + Math.cos(z) * 40, y + Math.sin(z) * 28, { a: z });
      }
      shakeScreen(7);
      playSound('explosion', 0.78, 0.52);
    });
  },

  // 2. Nối Linh: vung ngang nặng đập vỡ mọi Thạch Trụ trước mặt, mảnh đá văng xuyên quái phía sau. Vừa bị đánh/đỡ đòn 2s +44%
  trongkiem_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('trong_kiem', 2, T);
    const mul = vuaBiDanhTrongKiem() ? 1.44 : 1;
    p.swing = { t: 0, d: 0.64, a, fr: [5, 6, 8, 8] };
    playSound('swing', 0.64, 0.58);
    vungBinh('trongkiem', p.x, p.y - BODY_Y, 88, a, el, 0.58, -1.25);
    later(0.2, () => {
      const { x, y } = T;
      addFx({
        l: 0.5,
        draw() {
          const u = this.t / 0.5;
          const k = hien(this.t, 0.5, 0.05, 0.24);
          boNuiTrongKiem(p.x, p.y - BODY_Y, 84, a, u, el, { cung: 2.35, lat: -1, alpha: k });
          gfx.light(x, y - 10, 140, c, 0.78 * k);
        },
      });
      const h = foesIn(x, y, 60);
      for (const e of h) {
        danhBo(e, 3.25 * mul, el, { a, knockback: 95, stun: 0.25 });
        noTrung(e, 18, el, 0.9);
      }
      voThachTru(x, y, a, 76, 1.18 * mul, el, { sunder: 2.5 });
      ranhNutTrongKiem(p.x, p.y, a, 118, el, 1.4);
      dustFx(x, y, 12);
      shakeScreen(9);
      playSound('explosion', 0.72, 0.58);
      elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 96, w: 'kiem', sm: 1 }, h);
    });
  },

  // 3. Nối Thể: dựng khiên 15% vững như đá rồi nện một nhát sóng đá quanh thân đẩy bật bầy. Vừa bị đánh/đỡ đòn 2s +42%
  trongkiem_the(el, c, a) {
    const p = game.p;
    const mul = vuaBiDanhTrongKiem() ? 1.42 : 1;
    khienBo(0.15, 5);
    p.swing = { t: 0, d: 0.58, a, jump: 0.35, fr: [5, 6, 8, 8] };
    playSound('parry', 0.78, 0.56);
    vungBinh('trongkiem', p.x, p.y - BODY_Y, 80, a, el, 0.52, 1.1);
    later(0.16, () => {
      const cx = p.x;
      const cy = p.y;
      addFx({
        l: 0.54,
        draw() {
          const u = this.t / 0.54;
          const k = hien(this.t, 0.54, 0.06, 0.24);
          veTruDa(cx, cy, 24 * quaDa(clamp(u * 3.2, 0, 1)), el, 0.65 * k, this.t * 4);
          boNuiTrongKiem(cx, cy - BODY_Y, 76, a, u, el, { cung: 3.1, alpha: k });
          gfx.light(cx, cy - 8, 125, c, 0.74 * k);
        },
      });
      const h = foesIn(cx, cy, 74);
      for (const e of h) {
        danhBo(e, 1.88 * mul, el, { a: angleTo({ x: cx, y: cy }, e), knockback: 120, stun: 0.25 });
        noTrung(e, 16, el, 0.88);
      }
      dauDat(cx, cy, 74, el, 'dat', 1.4);
      ringFx(cx, cy, 74, c, 0.34, 0);
      dustFx(cx, cy, 12);
      shakeScreen(8);
      playSound('hit_heavy', 0.75, 0.56);
      elementVerb(el, { t: 'ring', x: cx, y: cy, a, r: 54, w: 'kiem', sm: 1 }, h);
    });
  },

  // 4. Nối Hồn: nhấc trọng kiếm giáng thẳng ép lún đất làm chậm 3s, khựng 0,55s và phá giáp. Vừa bị đánh/đỡ đòn 2s +44%
  trongkiem_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('trong_kiem', 2, T);
    const mul = vuaBiDanhTrongKiem() ? 1.44 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.64, a, jump: 0.55, fr: [5, 6, 6, 8] };
    playSound('chop', 0.62, 0.58);
    addFx({
      l: 0.66,
      draw() {
        const u = this.t / 0.66;
        const k = hien(this.t, 0.66, 0.06, 0.26);
        const roi = clamp(u * 2.8, 0, 1);
        const cao = (1 - roi * roi) * 76;
        veBinhBo('trongkiem', el, x, y - 18 - cao, Math.PI * 0.5, 86, 0.96 * k);
        if (u > 0.32) {
          veAnhDac(OAnh.NUI, 'tho', x, y - 16, 42 * quaDa(clamp((u - 0.32) * 3.5, 0, 1)), 0.78 * k, {
            nhuom: 0.1,
            sang: 1.05,
            nen: 0.4,
          });
        }
        gfx.light(x, y - 10, 130, c, 0.78 * k);
      },
    });
    later(0.22, () => {
      const h = foesIn(x, y, 56);
      for (const e of h) {
        danhBo(e, 1.56 * mul, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        e.sunder = Math.max(e.sunder, 3);
        noTrung(e, 16, el, 0.88);
      }
      dauDat(x, y, 64, el, 'nut', 1.4);
      ringFx(x, y, 60, c, 0.34, 0);
      dustFx(x, y, 12);
      shakeScreen(8);
      playSound('hit_heavy', 0.7, 0.58);
      elementVerb(el, { t: 'pt', x, y, a, w: 'kiem', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Thạch Trụ (>=3 ấn), nện đại trảm chẻ sâu mặt đất, mảnh đá văng tỏa. Vừa bị đánh (đỡ đòn) 2s hay >=4 ấn +45%
  trongkiem_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('trong_kiem');
    const n = Math.max(3, l.length);
    const mul = vuaBiDanhTrongKiem() || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.92, a, jump: 0.65, fr: [6, 6, 6, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.6);
    playSound('portal', 0.52, 0.64);
    haSangCanh(1.6);
    addFx({
      l: 1.05,
      draw() {
        const t = this.t;
        const k = hien(t, 1.05, 0.1, 0.28);
        if (t < 0.36) {
          const u = t / 0.36;
          veBinhBo('trongkiem', el, x, y - 30 - (1 - u) * 70, Math.PI * 0.5, 118, 0.96 * k);
          if (net.bat()) {
            net.toiNen(x, y, 92, u, 0.35 * u);
          }
        } else {
          const ku = clamp((t - 0.36) / 0.69, 0, 1);
          boNuiTrongKiem(x, y - BODY_Y, 108, a, ku, el, { cung: 2.6, alpha: k });
          veBinhBo('trongkiem', el, x, y - 24, Math.PI * 0.5, 116, 0.92 * (1 - ku * 0.6), 1);
        }
        gfx.light(x, y - 12, 175, c, 0.92 * k);
      },
    });
    later(0.38, () => {
      screenFlash(c, net.bat() ? 0.22 : 0.11);
      ranhNutTrongKiem(p.x, p.y, a, 150, el, 1.8);
      const h = noKet('trongkiem', x, y, 84, el, (2.15 + 0.25 * n) * mul * P, {
        stun: 0.55,
        knock: 105,
        cot: 175,
        rung: 15,
        khung: 0.1,
        anh: OAnh.NUI,
        nhuomAnh: 0.14,
        dat: 'dat',
      });
      buiDaBay(x, y - 10, el, 18, 165, 70);
      dustFx(x, y, 14);
      later(0.36, () => rootsBurst(x, y, 54, 'kiem', h));
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Trọng Nhẫn Liệt Nham: tụ lực bổ rãnh đá dài, đập vỡ Thạch Trụ bắn mảnh đá xuyên sau. Vừa bị đánh/đỡ đòn 2s +42%
  trongkiem_bo(el, c, a, T) {
    const p = game.p;
    const mul = vuaBiDanhTrongKiem() ? 1.42 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.62, a, jump: 0.45, fr: [5, 6, 6, 8] };
    playSound('chop', 0.64, 0.58);
    vungBinh('trongkiem', p.x, p.y - BODY_Y, 92, a, el, 0.58, 1.15);
    later(0.2, () => {
      addFx({
        l: 0.54,
        draw() {
          const u = this.t / 0.54;
          const k = hien(this.t, 0.54, 0.05, 0.26);
          boNuiTrongKiem(p.x, p.y - BODY_Y, 92, a, u, el, { cung: 2.3, alpha: k });
          veAnhDac(OAnh.NUI, 'tho', x, y - 18, 48 * quaDa(clamp(u * 3.2, 0, 1)), 0.78 * k, {
            nhuom: 0.1,
            sang: 1.05,
            nen: 0.36,
          });
          gfx.light(x, y - 10, 150, c, 0.82 * k);
        },
      });
      const h = foesIn(x, y, 78);
      for (const e of h) {
        danhBo(e, 4.1 * mul, el, { a, knockback: 95, stun: 0.38 });
        noTrung(e, 18, el, 0.92);
      }
      voThachTru(x, y, a, 80, 0.72 * mul, el);
      ranhNutTrongKiem(p.x, p.y, a, 138, el, 1.5);
      buiDaBay(x, y - 6, el, 14, 145, 58);
      dustFx(x, y, 12);
      shakeScreen(10);
      playSound('explosion', 0.7, 0.6);
      elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 120, w: 'kiem', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Cự Nham Phá Địa: nện mở khe nứt phát sáng 1,7s, đá trồi liên tiếp rồi nổ vỡ. Vừa bị đánh/đỡ đòn 2s +44%
  trongkiem_nham(el, c, a, T) {
    const mul = vuaBiDanhTrongKiem() ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.62, a, jump: 0.4, fr: [5, 6, 8, 8] };
    playSound('explosion', 0.72, 0.58);
    dauDat(x, y, 86, el, 'dat', 1.75);
    ranhNutTrongKiem(x - Math.cos(a) * 60, y - Math.sin(a) * 60, a, 120, el, 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 3 && this.t >= 0.22 + tick * 0.44) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 1.45 * mul, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.4);
            noTrung(e, 16, el, 0.88);
          }
          buiDaBay(x, y - 6, el, 10, 125, 52);
          shakeScreen(6);
          playSound('hit_heavy', 0.76 + tick * 0.08, 0.44);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        for (let i = 0; i < 3; i++) {
          const z = a + (i * TAU) / 3;
          veTruDa(x + Math.cos(z) * 52 * pop, y + Math.sin(z) * 34 * pop, 18 * pop, el, 0.9 * k, t * 3 + i);
        }
        veBinhBo('trongkiem', el, x, y - 24, Math.PI * 0.5, 76 * pop, 0.9 * k);
        gfx.light(x, y - 10, 155, c, 0.8 * k);
      },
      end() {
        noKet('trongkiem', x, y, 86, el, 2.55 * mul, {
          stun: 0.45,
          cot: 145,
          rung: 11,
          khung: 0.06,
          anh: OAnh.NUI,
          nhuomAnh: 0.16,
          dat: 'dat',
        });
        ketHe(el, 'kiem', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Thiên Sơn Trọng Vực: lĩnh vực thạch sơn 2,5s với 6 Thạch Trụ viền, giáng nặng nhiều hồi rồi chẻ vỡ sân. Vừa bị đánh/đỡ đòn 2s +44%
  trongkiem_son(el, c, a, T) {
    const mul = vuaBiDanhTrongKiem() ? 1.44 : 1;
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.68, a, jump: 0.45, fr: [5, 6, 8, 8] };
    playSound('portal', 0.52, 0.66);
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
        veTruDa(vx, vy, 20 * u, el, 0.92 * k, t * 2.5 + i);
        if (i % 2 === 0) {
          veBinhBo('trongkiem', el, vx, vy - 26 * u, Math.PI * 0.5, 58 * u, 0.9 * k);
        }
      },
      0.36,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 4 && this.t >= 0.34 + tick * 0.48) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.55 * mul, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.4);
          }
          buiDaBay(x, y - 8, el, 12, 140, 58);
          shakeScreen(6);
          playSound('hit_heavy', 0.72 + tick * 0.06, 0.46);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        boNuiTrongKiem(x, y - BODY_Y, R * 0.78, a + t * 1.4, (t * 0.75) % 1, el, { cung: 2.3, alpha: 0.72 * k });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        ranhNutTrongKiem(x - Math.cos(a) * R, y - Math.sin(a) * R, a, R * 2, el, 1.8);
        noKet('trongkiem', x, y, R + 6, el, 3.85 * mul, {
          stun: 0.55,
          cot: 190,
          rung: 15,
          khung: 0.09,
          anh: OAnh.NUI,
          nhuomAnh: 0.14,
          dat: 'dat',
        });
        ketHe(el, 'kiem', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Sơn Áp Đỉnh Giới: đại giới núi đá 3,4s với 8 trụ núi viền, nhịp lặng rồi một nhát cự kiếm chẻ thiên sơn. Vừa bị đánh/đỡ đòn 2s +45%
  trongkiem_nhac(el, c, a, T) {
    const mul = vuaBiDanhTrongKiem() ? 1.45 : 1;
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.74, a, jump: 0.5, fr: [5, 6, 8, 8] };
    playSound('portal', 0.44, 0.72);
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
        veTruDa(vx, vy, 22 * u * (1 + lang * 0.12), el, 0.94 * k, t * 2.8 + i);
        if (i % 2 === 0) {
          veBinhBo('trongkiem', el, vx, vy - 30 * u, Math.PI * 0.5, 66 * u * (1 + lang * 0.14), 0.92 * k);
        }
      },
      0.44,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.4 + tick * 0.5) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.88 * mul, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.5);
          }
          buiDaBay(x, y - 10, el, 14, 155, 64);
          shakeScreen(6);
          playSound('hit_heavy', 0.68 + tick * 0.06, 0.48);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.44 ? clamp((t - (L - 0.44)) / 0.44, 0, 1) : 0;
        if (lang < 0.05) {
          boNuiTrongKiem(x, y - BODY_Y, R * 0.84, a + t * 1.1, (t * 0.65) % 1, el, { cung: 2.4, alpha: 0.72 * k });
        } else {
          // Nhịp lặng: cự trọng kiếm dựng thẳng trên đỉnh núi mờ chuẩn bị bổ xuống một nhát
          veAnhDac(OAnh.NUI, 'tho', x, y - 34, 68 * (0.8 + lang * 0.28), 0.86, { nhuom: 0.1, sang: 1.08, nen: 0.45 });
          veBinhBo('trongkiem', el, x, y - 62 - (1 - lang) * 34, Math.PI * 0.5, 134, 0.98, 1.15);
        }
      },
      end() {
        screenFlash('#fff6e6', net.bat() ? 0.22 : 0.11);
        ranhNutTrongKiem(x - Math.cos(a) * R * 1.1, y - Math.sin(a) * R * 1.1, a, R * 2.2, el, 2.2);
        addFx({
          l: 0.52,
          draw() {
            const u = this.t / 0.52;
            boNuiTrongKiem(x, y - BODY_Y, R * 1.05, a, u, el, { cung: 2.5, alpha: 1 - u * 0.35 });
          },
        });
        noKet('trongkiem', x, y, R + 10, el, 5.65 * mul, {
          stun: 0.6,
          cot: 235,
          rung: 17,
          khung: 0.11,
          anh: OAnh.NUI,
          nhuomAnh: 0.12,
          dat: 'dat',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'kiem', x, y, a, 70);
      },
    });
  },
};
