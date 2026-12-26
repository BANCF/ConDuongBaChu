// Mẻ 3a: Bảy vũ kỹ Địa cấp (g 9 và 11, T91) cho kiếm, đao, thương và chung_kiem: ba nhịp tụ-đánh-tan, vùng đất 1,5-1,8s, binh khí hoặc thú khí.
import type { ElementId, Foe, SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { ranhDat } from '../combat/hu-anh';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import {
  bay,
  dauDat,
  giang,
  hien,
  ketHe,
  noLon,
  quaDa,
  veAnh,
  veAnhDac,
  veBinh,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';
import { foesIn } from './shared';
import { coTrangThai, luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro, tayChung, tuSauLung, vongTuKhi } from './sach-tan-chung';
import { trongDai } from './tran-phai-chung';

export const SACH_TAN_DIA_1: Record<string, SkillCast> = {
  // 20. Thủy Mặc Đoạn Giang (kiem g=9): tụ -> 3 cự kiếm thủy mặc chém giao nhau -> vùng mực sáng 1.6s; nối chiêu +40%
  kiem_mac(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    const mul = p.link >= 1 ? 1.4 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 7, 7] };
    playSound('portal', 0.9, 0.52);
    haSangCanh(1.4);
    vongTuKhi(x, y, 64, el, 0.28);
    // nhịp đánh: ba cự kiếm thủy mặc chém giao góc
    const goc = [a - 0.55, a + 0.55, a];
    goc.forEach((z, i) => {
      later(0.26 + i * 0.16, () => {
        playSound('slash', 0.72 + i * 0.14, 0.58);
        addFx({
          l: 0.46,
          draw() {
            const u = this.t / 0.46;
            const k = clamp((0.46 - this.t) / 0.22, 0, 1);
            netThuyMac(x, y - 10, 74 + i * 6, z, u, el, { lat: i % 2 ? -1 : 1, cung: 2.35, day: 1.9, alpha: k });
            veBinh('kiem', el, x + Math.cos(z) * 28, y - 14 + Math.sin(z) * 20, z, 78 + i * 10, 0.94 * k, 1.55);
            gfx.light(x, y - 10, 145, c, 0.8 * k);
          },
        });
        for (const e of foesIn(x, y, 74)) {
          hitFoe(e, (1.1 + 0.04 * n) * mul, el, { sk: 1, a: z, stun: i == 2 ? 0.35 : 0.12 });
        }
        shakeScreen(6);
      });
    });
    // nhịp tan: vùng mực sáng trên đất 1.6s rồi nổ chốt
    later(0.45, () => {
      dauDat(x, y, 66, el, 'nut', 1.6);
      vung(
        x,
        y,
        66,
        1.55,
        4,
        (0.48 + 0.02 * n) * mul,
        el,
        { lay: 0 },
        (X, Y, k, t) => {
          veTran(X, Y, 66, el, k, t, 1, 0.42);
          gfx.ring(0, '#0c0a14', X, Y, 62, 42, 4, 0.65 * k);
          gfx.ring(0, '#eef4ff', X, Y, 58, 39, 1.4, 0.72 * k);
        },
        () => {
          noLon(x, y, 68, el, (2.2 + 0.1 * n) * mul, { stun: 0.35, cot: 130, anh: OAnh.KIEM_KHI, nhuomAnh: 0.16 });
          tanTro(x, y - 8, el, 14, 105);
          ketHe(el, 'kiem', x, y, a, 46);
          addSeal('kiem', x, y);
        },
      );
    });
  },

  // 21. Hàn Sương Kiếm Trủng (kiem g=11): tụ -> 6 kiếm băng mọc bia + chém ngang -> vùng sương 1.8s; chậm/ấn +45%
  kiem_tuyet(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && (e.slow > 0 || e.frozen > 0 || !!e.mark)));
    const { x, y } = T;
    const R = 68;
    const bia = Array.from({ length: 6 }, (_, i) => vongTron(x, y, R, i, 6, a));
    playSound('freeze', 0.85, 0.55);
    haSangCanh(1.6);
    vongTuKhi(x, y, R, el, 0.28);
    later(0.26, () => {
      dauDat(x, y, R, el, 'bang', 1.8);
      addFx({
        l: 1.75,
        draw() {
          const t = this.t;
          const k = hien(t, 1.75, 0.18, 0.36);
          const pop = quaDa(clamp(t / 0.26, 0, 1));
          veTran(x, y, R, el, k, t, 3, 0.36);
          for (let i = 0; i < 6; i++) {
            const [bx, by] = bia[i];
            veBinh('kiem', el, bx, by - 18 * Math.min(1, pop), Math.PI / 2, 48 * pop, 0.92 * k, 1.35);
          }
          if (t > 0.35 && t < 0.82) {
            const u = (t - 0.35) / 0.47;
            luoiTrangKhuyet(x, y - 12, R * 1.08, a, u, el, { cung: 2.8, day: 2, alpha: 1 - u * 0.4 });
          }
          gfx.light(x, y - 10, 165, c, 0.82 * k);
        },
      });
      // nhịp đánh: kiếm trủng mọc và chém ngang
      later(0.12, () => {
        for (const e of foesIn(x, y, R + 8)) {
          hitFoe(e, (1.6 + 0.06 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.24 });
          e.slow = Math.max(e.slow, 3);
        }
        shakeScreen(6);
      });
      later(0.45, () => {
        playSound('slash', 0.72, 0.6);
        for (const e of foesIn(x, y, R + 12)) {
          hitFoe(e, (2.2 + 0.08 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, a, stun: 0.3 });
          burstFx(e.x, e.y - BODY_Y, 22, el, 1);
        }
        shakeScreen(8);
      });
      // nhịp tan: băng kiếm vỡ đồng loạt sau 1.4s
      later(1.4, () => {
        for (const e of foesIn(x, y, R + 12)) {
          hitFoe(e, (2.5 + 0.1 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.45 });
        }
        noLon(x, y, R, el, 0.8, { nut: false, cot: 145, anh: OAnh.BANG_NO, nhuomAnh: 0.1, dat: 'bang' });
        tanTro(x, y - 10, el, 16, 120);
        ketHe(el, 'kiem', x, y, a, 50);
        addSeal('kiem', x, y);
      });
    });
  },

  // 22. Bạch Hổ Liệt Đao (dao g=9): tụ -> Bạch Hổ lao theo cự đao -> rãnh nứt 1.6s nổ nhịp cuối; sau lưng hay phá giáp +45%
  dao_ho(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const kheoLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && (tuSauLung(e) || e.sunder > 0)));
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 158;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('boss_roar', 1.35, 0.45);
    haSangCanh(1.45);
    vongTuKhi(x0 + Math.cos(a) * 32, y0 + Math.sin(a) * 32, 52, el, 0.24);
    later(0.24, () => {
      ranhDat(x0 + Math.cos(a) * 20, y0 + Math.sin(a) * 20, a, el, 1.25, 1.65);
      playSound('slash', 0.6, 0.65);
      bay(
        0.54,
        (u) => [x0 + Math.cos(a) * (18 + LEN * u), y0 + Math.sin(a) * (18 + LEN * u), a],
        38,
        1.4 + 0.06 * n,
        el,
        { toiDa: 1, stun: 0.25 },
        (X, Y, r, k, t) => {
          veThu(OAnh.BACH_HO, el, X, Y - 14, 62 * quaDa(clamp(t / 0.18, 0, 1)), r, k, 0.14, 0.48);
          veBinh('dao', el, X + Math.cos(r) * 18, Y - 10 + Math.sin(r) * 18, r + 0.35, 76, 0.92 * k, 1.55);
          luoiTrangKhuyet(X, Y - 12, 58, r, t / 0.54, el, { cung: 2.2, day: 1.7, alpha: 0.85 * k });
        },
        (X, Y) => {
          for (const e of trongDai(x0, y0, a, LEN + 16, 44, -8)) {
            hitFoe(e, (2.2 + 0.09 * n) * (kheoLucRa.has(e) ? 1.45 : 1), el, { sk: 1, a, stun: 0.3 });
            e.sunder = Math.max(e.sunder, 4);
          }
          // vùng rãnh nứt giữ 1.3s rồi bùng nổ cuối
          dauDat(X, Y, 62, el, 'nut', 1.45);
          later(0.95, () => {
            for (const e of trongDai(x0, y0, a, LEN + 18, 46, -8)) {
              hitFoe(e, (1.8 + 0.08 * n) * (kheoLucRa.has(e) ? 1.45 : 1), el, { sk: 1, a, stun: 0.35 });
            }
            noLon(X, Y, 64, el, 0.7, { cot: 135, anh: OAnh.CHEM_VANG, nhuomAnh: 0.16 });
            tanTro(X, Y - 8, el, 14, 115);
            ketHe(el, 'dao', X, Y, a, 44);
            addSeal('dao', X, Y, { a });
          });
        },
      );
    });
  },

  // 23. Nghiệp Hỏa Phá Ngục (dao g=11): tụ -> cự đao bổ mở vũng dung nham sôi 1.8s -> bùng cột lửa; dồn >=3 quái +40%
  dao_nghiep(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const n = sealCount('dao');
    const { x, y } = T;
    const R = 74;
    const mul = foesIn(x, y, R + 10).length >= 3 ? 1.4 : 1;
    game.p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 8, 8], jump: 0.45 };
    playSound('fireball', 0.75, 0.58);
    haSangCanh(1.7);
    giang(
      x,
      y,
      R,
      el,
      { t: 0.36, h: 105 },
      (X, Y, k, u) => {
        veBinh('dao', el, X, Y - 42, Math.PI / 2, 126 + 18 * u, k, 1.75);
        veAnh(OAnh.DUNG_NHAM, el, X, Y - 14, 46 * u, 0.8 * k, { nhuom: 0.16, sang: 1.25 });
      },
      () => {
        noLon(x, y, R, el, (2.3 + 0.09 * n) * mul, { stun: 0.35, dat: 'chay', anh: OAnh.DUNG_NHAM, nhuomAnh: 0.14 });
        vung(
          x,
          y,
          R,
          1.75,
          4,
          (0.62 + 0.03 * n) * mul,
          el,
          { lay: 0 },
          (X, Y, k, t) => {
            veTran(X, Y, R, el, k, t, 2, 0.38);
            veAnhDac(OAnh.DUNG_NHAM, el, X, Y, R * 0.85, 0.65 * k, { det: 0.65, nhuom: 0.16, sang: 1.2, nen: 0.4 });
            if (net.bat() && Math.floor(t * 20) % 4 == 0) {
              tanTro(X + Math.cos(t * 9) * 32, Y + Math.sin(t * 7) * 20, el, 2, 55);
            }
          },
          () => {
            noLon(x, y, R + 6, el, (2.4 + 0.1 * n) * mul, { stun: 0.45, cot: 165, dat: 'chay', anh: OAnh.DUNG_NHAM });
            ketHe(el, 'dao', x, y, a, 50);
            addSeal('dao', x, y, { a });
          },
        );
      },
    );
  },

  // 24. Hỏa Phượng Xuyên Vân (thuong g=9): tụ -> thương hóa phượng bay vòng rải tro 1.6s -> đâm chéo; cháy/ấn +45%
  thuong_phuong(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const n = sealCount('thuong');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && (e.burn > 0 || !!e.mark)));
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
    playSound('fireball', 0.9, 0.55);
    haSangCanh(1.5);
    vongTuKhi(x, y, 60, el, 0.24);
    later(0.24, () => {
      dauDat(x, y, 64, el, 'chay', 1.65);
      const L = 0.95;
      bay(
        L,
        (u) => {
          const z = a + u * TAU;
          return [x + Math.cos(z) * 56, y + Math.sin(z) * 38, Math.atan2(Math.cos(z) * 0.68, -Math.sin(z))];
        },
        36,
        1.15 + 0.05 * n,
        el,
        { toiDa: 2, nhip: 0.34 },
        (X, Y, r, k, t) => {
          veThu(OAnh.PHUONG, el, X, Y - 16, 56 * quaDa(clamp(t / 0.18, 0, 1)), r, k, 0.12, 0.44);
          veBinh('thuong', el, X + Math.cos(r) * 20, Y - 10 + Math.sin(r) * 20, r, 58, 0.9 * k, 1.45);
        },
        () => {
          // nhịp chốt: đâm chéo qua tâm bùng nổ
          for (const e of foesIn(x, y, 72)) {
            hitFoe(e, (3.2 + 0.12 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, a, stun: 0.4 });
            e.burn = Math.max(e.burn, 3);
          }
          noLon(x, y, 68, el, 0.8, { cot: 150, anh: OAnh.PHUONG, nhuomAnh: 0.12, dat: 'chay' });
          tanTro(x, y - 10, el, 16, 115);
          ketHe(el, 'thuong', x, y, a, 46);
          addSeal('thuong', x, y, { a });
        },
      );
    });
  },

  // 25. Phích Lịch Định Hải (thuong g=11): tụ -> cự thương cắm kéo sét nhánh xuống vùng nước 1.8s; >=2 ấn thương +40% và choáng
  thuong_set(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const n = sealCount('thuong');
    const mul = n >= 2 ? 1.4 : 1;
    const { x, y } = T;
    const R = 74;
    game.p.swing = { t: 0, d: 0.46, a, fr: [5, 7, 7, 7] };
    playSound('magic_hit', 0.9, 0.55);
    haSangCanh(1.7);
    giang(
      x,
      y,
      R,
      el,
      { t: 0.34, h: 112 },
      (X, Y, k, u) => {
        veBinh('thuong', el, X, Y - 46, Math.PI / 2, 134 + 16 * u, k, 1.8);
        setCoNhanh(X, Y - 140, X, Y, u, el, { day: 2.2, seed: 0.33, alpha: k });
      },
      () => {
        noLon(x, y, R, el, (2.2 + 0.08 * n) * mul, { stun: n >= 2 ? 0.55 : 0.3, dat: 'nuoc', anh: OAnh.SET_TIM });
        vung(
          x,
          y,
          R,
          1.75,
          4,
          (0.65 + 0.03 * n) * mul,
          el,
          { stun: n >= 2 ? 0.25 : 0.1 },
          (X, Y, k, t) => {
            veTran(X, Y, R, el, k, t, 3, 0.38);
            veBinh('thuong', el, X, Y - 44, Math.PI / 2, 128, 0.88 * k, 1.45);
            const z = t * 4.5;
            setCoNhanh(X, Y - 60, X + Math.cos(z) * 58, Y + Math.sin(z) * 40, (t * 2) % 1, el, {
              day: 1.7,
              seed: (Math.floor(t * 10) * 0.17) % 1,
              alpha: 0.85 * k,
            });
          },
          () => {
            noLon(x, y, R + 6, el, (2.3 + 0.1 * n) * mul, { stun: 0.45, cot: 160, dat: 'nuoc', anh: OAnh.SET_TIM });
            ketHe(el, 'thuong', x, y, a, 50);
            addSeal('thuong', x, y, { a });
          },
        );
      },
    );
  },

  // 32. Ngũ Hành Linh Kiếm (chung g=9): tụ -> 5 binh khí ngũ sắc cắm thành vùng 1.6s -> cùng nổ; nối chiêu +40%
  chung_kiem(el, c, a, T) {
    const p = game.p;
    const mul = p.link >= 1 ? 1.4 : 1;
    const { x, y } = T;
    const R = 66;
    const HE: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    const diem = Array.from({ length: 5 }, (_, i) => vongTron(x, y, R * 0.88, i, 5, a));
    playSound('portal', 1, 0.55);
    haSangCanh(1.5);
    vongTuKhi(x, y, R, el, 0.26);
    later(0.24, () => {
      dauDat(x, y, R, el, 'nut', 1.6);
      vung(
        x,
        y,
        R,
        1.55,
        4,
        0.72 * mul,
        el,
        {},
        (X, Y, k, t) => {
          veTran(X, Y, R, el, k, t, 2, 0.36);
          for (let i = 0; i < 5; i++) {
            const [kx, ky] = diem[i];
            const pop = quaDa(clamp((t - i * 0.05) / 0.2, 0, 1));
            if (pop > 0.02) {
              veBinh('kiem', HE[i], kx, ky - 18 * Math.min(1, pop), Math.PI / 2, 52 * pop, 0.94 * k, 1.45);
            }
          }
          gfx.light(X, Y - 10, 160, c, 0.82 * k);
        },
        () => {
          noLon(x, y, R + 6, el, 3.1 * mul, { stun: 0.45, cot: 145, anh: OAnh.BAT_QUAI, nhuomAnh: 0.14 });
          tanTro(x, y - 10, el, 16, 115);
          ketHe(el, tayChung(), x, y, a, 46);
        },
      );
    });
  },
};
