// Mẻ 3b: Bảy vũ kỹ Địa cấp (g 8, 10, 11, T91) cho quyền, cung, trượng và chung_long: ba nhịp tụ-đánh-tan, vùng đất 1,5-1,8s, binh khí hoặc thú khí.
import type { Foe, SkillCast } from '../types';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { bay, dauDat, giang, hien, ketHe, noLon, quaDa, tuoi, veAnh, veAnhDac, veThu, veTran, vongTron, vung } from './dai-chieu';
import { foesIn } from './shared';
import { coTrangThai, sauLuot, tanTro, tayChung, vongTuKhi } from './sach-tan-chung';

export const SACH_TAN_DIA_2: Record<string, SkillCast> = {
  // 26. Huyền Quy Trấn Nhạc (quyen g=8): tụ -> bóng Huyền Quy ép tạo khiên -> vùng giáp đá chấn 1.5s; còn khiên/dưới 65% máu +40%
  quyen_quy(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const mul = p.shieldHp > 0 || p.hp < p.max * 0.65 ? 1.4 : 1;
    addShield(p.max * 0.14, 5);
    const { x, y } = T;
    const R = 70;
    p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
    playSound('parry', 0.65, 0.6);
    haSangCanh(1.45);
    giang(
      x,
      y,
      R,
      el,
      { t: 0.34, h: 98 },
      (X, Y, k, u) => {
        veAnhDac(OAnh.HUYEN_QUY, el, X, Y - 18, (60 + 16 * u) * quaDa(clamp(u * 3, 0, 1)), k, {
          nhuom: 0.1,
          sang: 1.28,
          nen: 0.56,
        });
      },
      () => {
        noLon(x, y, R, el, (2.2 + 0.08 * n) * mul, { stun: 0.45, dat: 'dat', anh: OAnh.HUYEN_QUY, nhuomAnh: 0.1 });
        vung(
          x,
          y,
          R,
          1.34,
          3,
          (0.68 + 0.03 * n) * mul,
          el,
          { lay: 0 },
          (X, Y, k, t) => {
            veTran(X, Y, R, el, k, t, 1, 0.44);
            veAnhDac(OAnh.HUYEN_QUY, el, X, Y - 10, 48, 0.72 * k, { det: 0.78, nhuom: 0.12, sang: 1.22, nen: 0.44 });
          },
          () => {
            noLon(x, y, R + 8, el, (2 + 0.08 * n) * mul, { stun: 0.4, cot: 145, dat: 'dat', anh: OAnh.NUI });
            ketHe(el, 'quyen', x, y, a, 44);
            addSeal('quyen', x, y);
          },
        );
      },
    );
  },

  // 27. Nộ Long Phá Đỉnh (quyen g=10): tụ -> quyền kình hóa rồng húc xuyên -> hố khí nổ sau 1.7s; áp sát <=55 tăng 40%
  quyen_long(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const mul = dist(p, T) <= 58 ? 1.4 : 1;
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 135;
    p.swing = { t: 0, d: 0.46, a, fr: [5, 7, 8, 8] };
    playSound('boss_roar', 1.25, 0.5);
    haSangCanh(1.55);
    vongTuKhi(x0 + Math.cos(a) * 24, y0 + Math.sin(a) * 24, 48, el, 0.24);
    later(0.24, () => {
      bay(
        0.52,
        (u) => [x0 + Math.cos(a) * (16 + LEN * u), y0 + Math.sin(a) * (16 + LEN * u), a],
        38,
        (2.1 + 0.08 * n) * mul,
        el,
        { toiDa: 1, stun: 0.3, knock: 40 },
        (X, Y, r, k, t) => {
          veThu(OAnh.RONG_SET, el, X, Y - 14, 62 * quaDa(clamp(t / 0.18, 0, 1)), r, k, el == 'loi' ? 0.1 : 0.72, 0.52);
          veAnh(OAnh.CHUONG_VANG, el, X + Math.cos(r) * 14, Y - 10 + Math.sin(r) * 14, 42, 0.85 * k, { rot: r, nhuom: 0.14 });
        },
        (X, Y) => {
          dauDat(X, Y, 68, el, 'an', 1.65);
          vung(
            X,
            Y,
            68,
            1.45,
            3,
            (0.65 + 0.03 * n) * mul,
            el,
            { keo: true, lay: 0 },
            (vx, vy, k, t) => {
              veTran(vx, vy, 68, el, k, t, 2, 0.42);
              if (net.bat()) {
                net.song(vx, vy, 24 + 48 * ((t * 1.4) % 1), (t * 1.4) % 1, { el, alpha: 0.65 * k });
              }
            },
            () => {
              noLon(X, Y, 72, el, (2.6 + 0.1 * n) * mul, { stun: 0.5, cot: 155, dat: 'an', anh: OAnh.CHUONG_VANG });
              ketHe(el, 'quyen', X, Y, a, 48);
              addSeal('quyen', X, Y);
            },
          );
        },
      );
    });
  },

  // 28. Thanh Trúc Tiễn Lâm (cung g=8): tụ -> mũi tên hóa khóm trúc sắc trồi vùng gai 1.6s; đứng yên bắn xa >=75 +45%
  cung_truc(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const xa = !p.moving && dist(p, T) >= 75;
    const mul = xa ? 1.45 : 1;
    const { x, y } = T;
    const R = 68;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 0.85, 0.58);
    haSangCanh(1.45);
    vongTuKhi(x, y, R, el, 0.24);
    const khom = Array.from({ length: 8 }, (_, i) => vongTron(x, y, 24 + (i % 2) * 34, i, 8, a));
    later(0.24, () => {
      dauDat(x, y, R, el, 'nut', 1.6);
      vung(
        x,
        y,
        R,
        1.55,
        4,
        (0.7 + 0.03 * n) * mul,
        el,
        {},
        (X, Y, k, t) => {
          veTran(X, Y, R, el, k, t, 1, 0.36);
          for (let i = 0; i < 8; i++) {
            const [gx, gy] = khom[i];
            const pop = quaDa(clamp((t - i * 0.04) / 0.2, 0, 1));
            if (pop <= 0.02) {
              continue;
            }
            if (net.bat()) {
              net.cot(gx, gy + 3, 14, 46 * pop, 0.3, { el: i % 2 ? el : 'moc', alpha: 0.9 * k });
            } else {
              gfx.line(1, c, gx, gy + 2, gx, gy - 38 * pop, 4, 0.85 * k);
              gfx.line(1, '#ffffff', gx, gy, gx, gy - 34 * pop, 1.4, 0.85 * k);
            }
          }
          veAnhDac(OAnh.LOC_LA, el, X, Y - 14, 52 * quaDa(clamp(t / 0.24, 0, 1)), 0.82 * k, {
            rot: t * 1.4,
            nhuom: 0.2,
            sang: 1.22,
            nen: 0.38,
          });
        },
        () => {
          noLon(x, y, R, el, (2.2 + 0.09 * n) * mul, { stun: 0.35, cot: 135, anh: OAnh.LOC_LA, nhuomAnh: 0.16 });
          tanTro(x, y - 10, el, 14, 110);
          ketHe(el, 'cung', x, y, a, 46);
          const e0 = foesIn(x, y, R)[0];
          if (e0) {
            addSeal('cung', e0.x, e0.y, { e: e0 });
          }
        },
      );
    });
  },

  // 29. Hàn Nguyệt Đoạn Hồn (cung g=10): tụ -> 3 tia trăng hội tụ mở vùng nguyệt ảnh 1.7s -> sập; trạng thái/ấn +45%
  cung_nguyet(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const n = sealCount('cung');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const { x, y } = T;
    const R = 72;
    const dinh = Array.from({ length: 3 }, (_, i) => vongTron(x, y, R, i, 3, a - Math.PI / 2));
    game.p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
    playSound('portal', 1.15, 0.55);
    haSangCanh(1.65);
    vongTuKhi(x, y, R, el, 0.26);
    later(0.24, () => {
      dauDat(x, y, R, el, 'bang', 1.7);
      addFx({
        l: 1.65,
        draw() {
          const t = this.t;
          const k = hien(t, 1.65, 0.18, 0.32);
          veTran(x, y, R, el, k, t, 2, 0.38);
          veAnhDac(OAnh.TRANG, el, x, y - 14, 52 * quaDa(clamp(t / 0.26, 0, 1)), 0.88 * k, {
            det: 0.72,
            rot: t * 0.9,
            tuoi: tuoi(t, 1.65, 0.32),
            nhuom: 0.14,
            sang: 1.28,
            nen: 0.48,
          });
          for (let i = 0; i < 3; i++) {
            const [ax, ay] = dinh[i];
            const [bx, by] = dinh[(i + 1) % 3];
            if (net.bat()) {
              net.doanTia(ax, ay - 10, bx, by - 10, 3.2, { el: 'trang', el2: el, alpha: 0.88 * k });
            } else {
              gfx.line(1, '#ffffff', ax, ay - 10, bx, by - 10, 2.4, 0.85 * k);
            }
          }
          gfx.light(x, y - 12, 165, c, 0.84 * k);
        },
      });
      // 3 nhịp cắt từ tam giác trăng
      for (let i = 0; i < 3; i++) {
        later(0.14 + i * 0.36, () => {
          for (const e of foesIn(x, y, R + 6)) {
            hitFoe(e, (1.1 + 0.04 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1 });
            e.slow = Math.max(e.slow, 2.4);
          }
          shakeScreen(4);
        });
      }
      later(1.36, () => {
        for (const e of foesIn(x, y, R + 10)) {
          hitFoe(e, (2.6 + 0.1 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.45 });
        }
        noLon(x, y, R, el, 0.75, { cot: 150, anh: OAnh.TRANG, nhuomAnh: 0.1, dat: 'bang' });
        ketHe(el, 'cung', x, y, a, 48);
        const e0 = foesIn(x, y, R)[0];
        if (e0) {
          addSeal('cung', e0.x, e0.y, { e: e0 });
        }
      });
    });
  },

  // 30. Thanh Liên Dưỡng Sát (truong g=8): tụ -> đài sen mộc khí mở vùng 1.6s hút máu -> bung cánh; dồn >=3 quái +40% và hồi máu
  truong_lien(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const R = 70;
    const dong = foesIn(x, y, R + 8).length >= 3;
    const mul = dong ? 1.4 : 1;
    game.p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 7, 7] };
    playSound('portal', 1.1, 0.52);
    haSangCanh(1.5);
    vongTuKhi(x, y, R, el, 0.24);
    later(0.24, () => {
      if (dong) {
        healHero(game.p.max * 0.07);
      }
      dauDat(x, y, R, el, 'nut', 1.6);
      vung(
        x,
        y,
        R,
        1.55,
        4,
        (0.72 + 0.03 * n) * mul,
        el,
        { hut: 0.04, keo: true },
        (X, Y, k, t) => {
          veTran(X, Y, R, el, k, t, 2, 0.36);
          veAnhDac(OAnh.SEN, el, X, Y - 10, 56 * quaDa(clamp(t / 0.26, 0, 1)), 0.94 * k, {
            det: 0.84,
            rot: t * 0.65,
            tuoi: tuoi(t, 1.55, 0.3),
            nhuom: 0.14,
            sang: 1.24,
            nen: 0.46,
          });
        },
        () => {
          noLon(x, y, R + 6, el, (2.2 + 0.09 * n) * mul, { stun: 0.38, hut: 0.05, cot: 135, anh: OAnh.SEN, nhuomAnh: 0.12 });
          tanTro(x, y - 10, el, 14, 110);
          ketHe(el, 'truong', x, y, a, 46);
          addSeal('truong', x, y);
        },
      );
    });
  },

  // 31. Thạch Đỉnh Trấn Ma (truong g=10): tụ -> đỉnh đá úp nứt đất giữ vùng 1.7s -> phun nổ; đứng yên tụ chiêu +35% và choáng lâu
  truong_dinh(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const dungYen = !game.p.moving;
    const mul = dungYen ? 1.35 : 1;
    const { x, y } = T;
    const R = 74;
    game.p.swing = { t: 0, d: 0.48, a, fr: [5, 7, 7, 7] };
    playSound('magic_cast', 0.65, 0.58);
    haSangCanh(1.65);
    giang(
      x,
      y,
      R,
      el,
      { t: 0.36, h: 108 },
      (X, Y, k, u) => {
        veAnhDac(OAnh.NUI, el, X, Y - 20, (56 + 16 * u) * quaDa(clamp(u * 3, 0, 1)), k, {
          nhuom: 0.14,
          sang: 1.26,
          nen: 0.56,
        });
      },
      () => {
        noLon(x, y, R, el, (2.1 + 0.08 * n) * mul, { stun: dungYen ? 0.7 : 0.35, dat: 'dat', anh: OAnh.NUI });
        vung(
          x,
          y,
          R,
          1.62,
          3,
          (0.66 + 0.03 * n) * mul,
          el,
          { lay: 0 },
          (X, Y, k, t) => {
            veTran(X, Y, R, el, k, t, 1, 0.4);
            veAnhDac(OAnh.NUI, el, X, Y - 14, 46, 0.72 * k, { nhuom: 0.14, sang: 1.2, nen: 0.46 });
          },
          () => {
            noLon(x, y, R + 6, el, (2.5 + 0.1 * n) * mul, { stun: dungYen ? 0.6 : 0.35, cot: 155, dat: 'dat' });
            ketHe(el, 'truong', x, y, a, 50);
            addSeal('truong', x, y);
          },
        );
      },
    );
  },

  // 33. Bàn Long Thổ Châu (chung g=11): tụ -> rồng khí lượn thả linh châu tạo vùng xoáy 1.8s -> nổ; sau lướt né +40%
  chung_long(el, c, a, T) {
    const mul = sauLuot() ? 1.4 : 1;
    const { x, y } = T;
    const R = 74;
    playSound('portal', 0.75, 0.58);
    haSangCanh(1.7);
    vongTuKhi(x, y, R, el, 0.24);
    later(0.24, () => {
      bay(
        0.72,
        (u) => {
          const z = a + u * TAU;
          return [x + Math.cos(z) * 62, y + Math.sin(z) * 42, Math.atan2(Math.cos(z) * 0.68, -Math.sin(z))];
        },
        36,
        1.45 * mul,
        el,
        { toiDa: 2, nhip: 0.32, keo: true },
        (X, Y, r, k, t) => {
          veThu(OAnh.RONG_NUOC, el, X, Y - 16, 62 * quaDa(clamp(t / 0.18, 0, 1)), r, k, 0.16, 0.48);
        },
      );
      dauDat(x, y, R, el, 'nuoc', 1.8);
      vung(
        x,
        y,
        R,
        1.7,
        4,
        0.65 * mul,
        el,
        { keo: true },
        (X, Y, k, t) => {
          veTran(X, Y, R, el, k, t, 3, 0.4);
          veAnhDac(OAnh.HO_DEN, el, X, Y - 10, 42 * quaDa(clamp(t / 0.25, 0, 1)), 0.86 * k, {
            rot: -t * 3.2,
            nhuom: 0.24,
            sang: 1.28,
            nen: 0.48,
          });
        },
        () => {
          noLon(x, y, R + 8, el, 3 * mul, { stun: 0.5, cot: 165, dat: 'nuoc', anh: OAnh.SONG_THAN, nhuomAnh: 0.12 });
          tanTro(x, y - 10, el, 16, 120);
          ketHe(el, tayChung(), x, y, a, 50);
        },
      );
    });
  },
};
