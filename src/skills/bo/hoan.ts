// Chín chiêu của bộ Hoàn (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh vòng nảy giữa quái và mép sân, bắt vòng về, vòng lớn khóa chậm và vòng lồng chặn đạn.
import type { ElementId, SkillCast } from '../../types';
import { chanDanHoan, dungTiepHoan, phongVongNay } from '../../combat/an-bo-hoan';
import { elementVerb } from '../../combat/element-verbs';
import { burstFx, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx, net } from '../../render/view';
import { bay, dauDat, hien, ketHe, quaDa, vongTron } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, noLonBo, veBinhBo, vongHoaVan, vungBinh } from './chung';

/** Vẽ bộ ba vòng kim loại lồng nhau đồng tâm quay ngược chiều */
function veVongLong(x: number, y: number, r: number, t: number, el: ElementId, k: number): void {
  vongHoaVan(x, y, r, t * 5.2, el, { alpha: 0.92 * k, khia: 6, long: true });
  vongHoaVan(x, y, r * 0.68, -t * 6.8, el, { alpha: 0.84 * k, khia: 4 });
  vongHoaVan(x, y, r * 0.42, t * 8.4, el, { alpha: 0.74 * k, khia: 4 });
}

export const HOAN_CAST: Record<string, SkillCast> = {
  // 1. Khởi: phóng đôi vòng nảy giữa 2 quái rồi quay về để bắt, tích 3 Hoàn Ảnh quanh thân. Vừa bắt được vòng +42%
  hoan_k(el, c, a, T) {
    const p = game.p;
    const mul = dungTiepHoan(1.42);
    p.swing = { t: 0, d: 0.46, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.28, 0.46);
    vungBinh('hoan', p.x, p.y - BODY_Y, 64, a, el, 0.42, 1.4);
    for (let i = 0; i < 3; i++) {
      later(0.06 + i * 0.08, () => addSeal('hoan', p.x, p.y, { a: i }));
    }
    for (const s of [-1, 1]) {
      const ang = a + s * 0.22;
      phongVongNay(p.x + Math.cos(ang) * 16, p.y + Math.sin(ang) * 16, ang, el, 1.18 * mul, {
        soNay: 2,
        toc: 310,
        r: 22,
        tam: 165,
        lechVe: s * 8,
      });
    }
    later(0.14, () => {
      for (const e of foesIn(T.x, T.y, 44)) {
        danhBo(e, 1.68 * mul, el, { a, stun: 0.16 });
      }
      ringFx(T.x, T.y, 34, c, 0.28, 0);
    });
  },

  // 2. Nối Linh: ném đại hoàn nảy liên tiếp qua 4 quái hoặc mép sân rồi quay về để bắt. Vừa bắt được vòng +44%
  hoan_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('hoan', 2, T);
    const mul = dungTiepHoan(1.44);
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.05, 0.52);
    vungBinh('hoan', p.x, p.y - BODY_Y, 72, a, el, 0.46, -1.6);
    phongVongNay(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, a, el, 1.4 * mul, {
      soNay: 4,
      toc: 345,
      r: 28,
      tam: 185,
      chanDan: true,
    });
    later(0.18, () => {
      const h = foesIn(T.x, T.y, 48);
      for (const e of h) {
        danhBo(e, 0.7 * mul, el, { a, knockback: 35 });
      }
      elementVerb(el, { t: 'pt', x: T.x, y: T.y, a, w: 'quyen', sm: 1 }, h);
      void c;
    });
  },

  // 3. Nối Thể: dựng ba vòng kim loại lồng nhau xoay quanh thân khoác khiên 14%, chặn đạn địch và đẩy quái. Chặn đạn hay bắt vòng +42%
  hoan_the(el, c, a) {
    const p = game.p;
    const daTiep = dungTiepHoan(1.42);
    khienBo(0.14, 4.8);
    const chan = chanDanHoan(p.x, p.y, 92, el);
    const mul = daTiep > 1 || chan > 0 ? 1.42 : 1;
    p.swing = { t: 0, d: 0.5, a, spin: 1, fr: [7] };
    playSound('parry', 1.05, 0.54);
    vungBinh('hoan', p.x, p.y - BODY_Y, 68, a, el, 0.65, 3.2);
    let m = 0;
    addFx({
      l: 1.8,
      lay: 0,
      up() {
        chanDanHoan(p.x, p.y, 76, el);
        if (m < 4 && this.t >= 0.08 + m * 0.42) {
          m++;
          for (const e of foesIn(p.x, p.y, 68)) {
            danhBo(e, 0.42 * mul, el, { a: angleTo(p, e), knockback: 110 });
          }
          if (m % 2 === 1) {
            ringFx(p.x, p.y, 66, c, 0.3, 0);
          }
        }
      },
      draw() {
        const k = hien(this.t, 1.8, 0.12, 0.34);
        veVongLong(p.x, p.y - BODY_Y * 0.8, 64, this.t, el, k);
        gfx.light(p.x, p.y, 115, c, 0.72 * k);
      },
    });
    later(0.32, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 54, w: 'quyen', sm: 1 }, foesIn(p.x, p.y, 68)));
  },

  // 4. Nối Hồn: ném vòng lớn trùm từ trên xuống khóa chậm 3,2s và khựng 0,55s rồi bật về để bắt. Bắt vòng hay quái chậm +44%
  hoan_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('hoan', 2, T);
    const { x, y } = T;
    const daTiep = dungTiepHoan(1.44);
    const coCham = foesIn(x, y, 72).some((e) => e.slow > 0);
    const mul = daTiep > 1 || coCham ? 1.44 : 1;
    p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.86, 0.5);
    const L = 0.85;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        const cao = (1 - clamp(u * 2.6, 0, 1)) * 78;
        const r = 68 * (1 - clamp((u - 0.38) * 1.4, 0, 0.35));
        vongHoaVan(x, y - 10 - cao, r, this.t * 6.2, el, { alpha: k, det: 0.64, khia: 8, long: true });
        veBinhBo('hoan', el, x, y - 18 - cao, this.t * 5, 64, 0.88 * k);
        gfx.light(x, y - 8, 130, c, 0.78 * k);
      },
    });
    later(0.18, () => {
      const h = foesIn(x, y, 66);
      for (const e of h) {
        danhBo(e, 1.9 * mul, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3.2);
      }
      ringFx(x, y, 66, c, 0.34, 0);
      shakeScreen(6);
      playSound('hit_heavy', 1.05, 0.5);
    });
    later(0.46, () => {
      const h = foesIn(x, y, 68);
      for (const e of h) {
        danhBo(e, 1.24 * mul, el, { a: angleTo(p, e) });
      }
      // Sau khi trùm khóa, vòng bật về phía người chơi để bắt!
      phongVongNay(x, y, angleTo({ x, y }, p), el, 0.4 * mul, { soNay: 0, toc: 280, r: 22, tam: 40 });
      elementVerb(el, { t: 'ring', x, y, a, r: 48, w: 'quyen', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Hoàn Ảnh (>=3 vòng) tung dàn vòng lồng đan chéo nảy khắp bầy rồi hội tâm ép nổ. Bắt vòng hay >=4 ấn +45%
  hoan_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('hoan');
    const n = Math.max(3, l.length);
    const daTiep = dungTiepHoan(1.45);
    const mul = daTiep > 1 || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.78, a, fr: [6, 6, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.55);
    playSound('portal', 0.6, 0.62);
    haSangCanh(1.65);
    vungBinh('hoan', p.x, p.y - BODY_Y, 96, a, el, 0.65, 2.4);
    const L = 1.35;
    let tick = 0;
    addFx({
      l: L,
      up() {
        chanDanHoan(x, y, 96, el);
        if (tick < 4 && this.t >= 0.14 + tick * 0.25) {
          tick++;
          for (const e of foesIn(x, y, 88)) {
            danhBo(e, (0.56 + 0.05 * n) * mul * P, el, { a: angleTo({ x, y }, e) + 1.2 });
            burstFx(e.x, e.y - 10, 14, el, 0.85);
          }
          playSound('swing', 1.0 + tick * 0.12, 0.4);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.24);
        const co = 1 - clamp(t / L, 0, 1) * 0.32;
        veVongLong(x, y - 12, 86 * co, t * 1.2, el, k);
        for (let i = 0; i < Math.min(6, n + 2); i++) {
          const z = t * 5 + (i * TAU) / Math.min(6, n + 2);
          const bx = x + Math.cos(z) * 62 * co;
          const by = y - 14 + Math.sin(z) * 42 * co;
          veBinhBo('hoan', el, bx, by, z * 2, 42, 0.9 * k);
        }
        gfx.light(x, y - 12, 170, c, 0.95 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        const h = noLonBo(x, y, 94, el, (2.06 + 0.14 * n) * mul * P, {
          stun: 0.55,
          knock: 80,
          cot: 175,
          rung: 13,
          khung: 0.08,
          anh: OAnh.KIEM_LUAN,
          nhuomAnh: 0.2,
          dat: 'nut',
        });
        tanTro(x, y - 14, el, 18, 150);
        rootsBurst(x, y, 56, 'quyen', h);
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Song Luân Hồi Toàn — hai vòng cắt số 8 ngược chiều quanh mục tiêu, chặn đạn rồi bay về để bắt. Bắt vòng hay >=4 ấn +42%
  hoan_song(el, c, a, T) {
    const p = game.p;
    const daTiep = dungTiepHoan(1.42);
    const mul = daTiep > 1 || sealsOf('hoan').length >= 4 ? 1.42 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.12, 0.55);
    vungBinh('hoan', p.x, p.y - BODY_Y, 76, a, el, 0.46, 1.8);
    const L = 0.88;
    for (const s of [-1, 1]) {
      bay(
        L,
        (u) => {
          const z = u * TAU * s;
          return [x + Math.sin(z) * 64, y + Math.sin(z * 2) * 30, z * 2];
        },
        44,
        1.03 * mul,
        el,
        { toiDa: 2, nhip: 0.34 },
        (X, Y, rot, k, t) => {
          chanDanHoan(X, Y, 38, el);
          vongHoaVan(X, Y - 10, 32, rot + t * 10 * s, el, { alpha: k, khia: 6, long: true });
          veBinhBo('hoan', el, X, Y - 10, rot + t * 8, 44, 0.92 * k);
        },
        s > 0
          ? () => {
              const h = foesIn(x, y, 72);
              for (const e of h) {
                danhBo(e, 1.25 * mul, el, { stun: 0.35 });
              }
              ringFx(x, y, 70, c, 0.32, 0);
              phongVongNay(x, y, angleTo({ x, y }, p), el, 0.42 * mul, { soNay: 0, toc: 290, r: 22, tam: 40 });
              elementVerb(el, { t: 'ring', x, y, a, r: 48, w: 'quyen', sm: 1 }, h);
            }
          : undefined,
      );
    }
  },

  // 7. Vũ kỹ Địa thượng (g=10): Ngũ Hoàn Khóa Ảnh — năm vòng lồng tầng quay 1,7s cắt chặn đạn rồi nổ tâm và bật vòng về. Bắt vòng hay >=4 ấn +44%
  hoan_long(el, c, a, T) {
    const p = game.p;
    const daTiep = dungTiepHoan(1.44);
    const mul = daTiep > 1 || sealsOf('hoan').length >= 4 ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.7;
    p.swing = { t: 0, d: 0.54, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 0.95, 0.56);
    dauDat(x, y, 86, el, 'nut', 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        chanDanHoan(x, y, 92, el);
        if (tick < 5 && this.t >= 0.16 + tick * 0.28) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 0.9 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.2);
          }
          playSound('swing', 1.05 + tick * 0.1, 0.35);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        const co = 1 - clamp((t - 1.25) / 0.45, 0, 1) * 0.38;
        veVongLong(x, y - 12, 82 * pop * co, t, el, k);
        for (let i = 0; i < 5; i++) {
          const [ox, oy] = vongTron(x, y, 56 * pop * co, i, 5, t * 2.4);
          veBinhBo('hoan', el, ox, oy - 12, t * 7 + i, 38, 0.9 * k);
        }
        gfx.light(x, y - 12, 155, c, 0.82 * k);
      },
      end() {
        noLonBo(x, y, 86, el, 2.5 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.KIEM_LUAN,
          nhuomAnh: 0.2,
        });
        phongVongNay(x, y, angleTo({ x, y }, p), el, 0.45 * mul, { soNay: 0, toc: 290, r: 22, tam: 40 });
        ketHe(el, 'quyen', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Kim Luân Toàn Vực — vực hoàn 2,5s với 6 đại hoàn dựng viền, vòng nảy liên hoàn rồi lồng khép nổ. Bắt vòng hay >=4 ấn +44%
  hoan_vuc(el, c, a, T) {
    const daTiep = dungTiepHoan(1.44);
    const mul = daTiep > 1 || sealsOf('hoan').length >= 4 ? 1.44 : 1;
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.58, 0.64);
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
        veBinhBo('hoan', el, vx, vy - 22 * u, t * 3.5 + i, 56 * u, 0.92 * k);
        vongHoaVan(vx, vy - 18 * u, 24 * u, t * 4.5 + i, el, { alpha: 0.78 * k, khia: 6 });
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        chanDanHoan(x, y, R + 12, el);
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.24 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.2);
          }
          playSound('swing', 0.95 + tick * 0.1, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        veVongLong(x, y - 14, R * 0.82, t * 1.1, el, 0.86 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        noLonBo(x, y, R + 6, el, 4.05 * mul, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.KIEM_LUAN,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'quyen', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Vạn Hoàn Quy Nhất Giới — đại giới 3,4s với 8 vòng hoa văn viền, chặn đạn, nhịp lặng rồi chín vòng ép sập. Bắt vòng hay >=4 ấn +45%
  hoan_gioi(el, c, a, T) {
    const daTiep = dungTiepHoan(1.45);
    const mul = daTiep > 1 || sealsOf('hoan').length >= 4 ? 1.45 : 1;
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.48, 0.7);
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
        const s = (58 + lang * 14) * u;
        veBinhBo('hoan', el, vx, vy - 26 * u, t * 4 + i, s, 0.94 * k);
        vongHoaVan(vx, vy - 20 * u, 26 * u, -t * 5 + i, el, { alpha: 0.82 * k, khia: 6, long: true });
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        chanDanHoan(x, y, R + 18, el);
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.56 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.5);
          }
          if (tick % 2 === 0) {
            playSound('swing', 0.88 + tick * 0.09, 0.42);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          veVongLong(x, y - 14, R * 0.86, t * 1.2, el, 0.86 * k);
        } else {
          // Nhịp lặng: chín vòng đồng tâm xếp tầng trên không ép dần xuống tâm
          for (let i = 0; i < 4; i++) {
            const r = R * (0.95 - i * 0.18) * (1 - lang * 0.4);
            vongHoaVan(x, y - 16 - (3 - i) * 18 * (1 - lang), r, t * (6 + i * 2) * (i % 2 ? -1 : 1), el, {
              alpha: 0.9,
              det: 0.62,
              khia: 8,
            });
          }
        }
      },
      end() {
        screenFlash('#fff8ec', net.bat() ? 0.22 : 0.11);
        addFx({
          l: 0.5,
          draw() {
            const u = this.t / 0.5;
            veVongLong(x, y - 14, R * (0.45 + 0.65 * u), this.t * 2, el, 1 - u * 0.35);
          },
        });
        noLonBo(x, y, R + 10, el, 6.12 * mul, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.KIEM_LUAN,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'quyen', x, y, a, 70);
      },
    });
  },
};
