// Mẻ 4a: Bảy vũ kỹ Thiên cấp (g 12..15, T91) cho kiếm, đao, thương và chung_kimho: pháp tướng hay thú khí lớn, vùng rộng biến đổi 2,4-2,7s, nhịp cuối bùng nổ.
import type { Foe, SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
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
  phapTuong,
  quaDa,
  tuoi,
  veAnh,
  veAnhDac,
  veBinh,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';
import { foesIn } from './shared';
import { coTrangThai, luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro, tayChung } from './sach-tan-chung';

export const SACH_TAN_THIEN_1: Record<string, SkillCast> = {
  // 34. Thanh Trúc Kiếm Lâm (kiem g=12): pháp tướng gọi rừng trúc kiếm rộng 2.4s đan chém -> bùng nổ; nối chiêu +40%
  kiem_truc(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const p = game.p;
    const n = sealCount('kiem');
    const mul = p.link >= 1 ? 1.4 : 1;
    const { x, y } = T;
    const R = 92;
    const L = 2.4;
    phapTuong(OAnh.KIM_THAN, el, 1.8, 66, 60, 0.14, 0.44);
    const truc = Array.from({ length: 10 }, (_, i) => vongTron(x, y, 42 + (i % 2) * 44, i, 10, a));
    dauDat(x, y, R, el, 'nut', L + 0.4);
    vung(
      x,
      y,
      R,
      L,
      6,
      (0.62 + 0.03 * n) * mul,
      el,
      {},
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 2, 0.32);
        for (let i = 0; i < 10; i++) {
          const [tx, ty] = truc[i];
          const u = quaDa(clamp((t - i * 0.04) / 0.24, 0, 1));
          if (u <= 0.02) {
            continue;
          }
          if (net.bat()) {
            net.cot(tx, ty + 3, 14, 58 * u, 0.3, { el: i % 2 ? 'moc' : el, alpha: 0.86 * k });
          } else {
            gfx.line(1, c, tx, ty + 2, tx, ty - 50 * u, 4.2, 0.82 * k);
          }
          veBinh('kiem', el, tx, ty - 34 * u, Math.PI / 2, 42 * u, 0.88 * k, 1.3);
        }
        if (Math.floor(t * 10) % 2 == 0) {
          luoiTrangKhuyet(X, Y - 14, R * 0.82, a + t * 3.8, (t * 2) % 1, el, { cung: 2.4, day: 1.5, alpha: 0.72 * k });
        }
      },
      () => {
        screenFlash(c, net.bat() ? 0.22 : 0.12);
        noLon(x, y, R + 8, el, (4.2 + 0.16 * n) * mul, { stun: 0.65, cot: 195, anh: OAnh.KIEM_KHI, nhuomAnh: 0.14 });
        tanTro(x, y - 10, el, 20, 130);
        ketHe(el, 'kiem', x, y, a, 58);
        addSeal('kiem', x, y);
      },
    );
  },

  // 35. Mặc Hải Phần Kiếm (kiem g=15): biển mực thủy mặc 2.7s + rồng nước lớn + cự kiếm chẻ đôi sân; >=3 ấn kiếm +45%
  kiem_thuy(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const mul = n >= 3 ? 1.45 : 1;
    const { x, y } = T;
    const R = 98;
    const L = 2.65;
    playSound('portal', 0.6, 0.62);
    haSangCanh(L);
    dauDat(x, y, R, el, 'nuoc', L + 0.4);
    bay(
      1.6,
      (u) => {
        const z = a + u * TAU * 1.4;
        return [x + Math.cos(z) * 76, y + Math.sin(z) * 52, Math.atan2(Math.cos(z) * 0.68, -Math.sin(z))];
      },
      42,
      (1.3 + 0.05 * n) * mul,
      el,
      { toiDa: 3, nhip: 0.36, keo: true },
      (X, Y, r, k) => {
        veThu(OAnh.RONG_NUOC, el, X, Y - 18, 72, r, k, 0.12, 0.54);
      },
    );
    vung(
      x,
      y,
      R,
      L - 0.35,
      6,
      (0.55 + 0.025 * n) * mul,
      el,
      { lay: 0 },
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 3, 0.32);
        gfx.ring(0, '#090812', X, Y, R * 0.94, R * 0.62, 5, 0.65 * k);
        gfx.ring(0, '#f0f5ff', X, Y, R * 0.88, R * 0.58, 1.6, 0.72 * k);
        netThuyMac(X, Y - 12, R * 0.76, a + t * 2.4, (t * 1.6) % 1, el, { cung: 2.5, day: 1.7, alpha: 0.72 * k });
      },
      () => {
        giang(
          x,
          y,
          R,
          el,
          { t: 0.36, h: 120, tran: false },
          (X, Y, k, u) => {
            veBinh('kiem', el, X, Y - 64, Math.PI / 2, 178 + 20 * u, k, 2);
            netThuyMac(X, Y - 14, 78, a, u, el, { cung: 2.6, day: 2.2, alpha: k });
          },
          () => {
            screenFlash('#ffffff', net.bat() ? 0.28 : 0.14);
            noLon(x, y, R + 8, el, (4.8 + 0.18 * n) * mul, { stun: 0.75, cot: 225, anh: OAnh.KIEM_KHI, nhuomAnh: 0.12 });
            ketHe(el, 'kiem', x, y, a, 62);
            addSeal('kiem', x, y);
          },
        );
      },
    );
  },

  // 36. Tử Lôi Bạo Đao (dao g=12): rồng sét lớn phủ lôi võng 2.4s + sét nhánh + cự đao bổ nổ; trạng thái/ấn +45%
  dao_loi(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const n = sealCount('dao');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const { x, y } = T;
    const R = 92;
    const L = 2.4;
    const cot = Array.from({ length: 6 }, (_, i) => vongTron(x, y, R * 0.9, i, 6, a));
    playSound('magic_hit', 0.8, 0.6);
    haSangCanh(L);
    dauDat(x, y, R, el, 'nut', L + 0.4);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        veTran(x, y, R, el, k, t, 3, 0.32);
        const z = t * 2.6;
        veThu(OAnh.RONG_SET, el, x + Math.cos(z) * 58, y - 34 + Math.sin(z) * 32, 70, z + Math.PI / 2, 0.9 * k, 0.14, 0.5);
        for (let i = 0; i < 6; i++) {
          const [ax, ay] = cot[i];
          const [bx, by] = cot[(i + 1) % 6];
          setCoNhanh(ax, ay - 10, bx, by - 10, (t * 2) % 1, el, {
            day: 1.5,
            seed: (i * 0.17 + Math.floor(t * 8) * 0.11) % 1,
            alpha: 0.85 * k,
          });
        }
        gfx.light(x, y - 16, 195, c, 0.86 * k);
      },
    });
    for (let i = 0; i < 5; i++) {
      later(0.28 + i * 0.36, () => {
        for (const e of foesIn(x, y, R + 6)) {
          hitFoe(e, (0.85 + 0.03 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.16 });
        }
        shakeScreen(4);
        playSound('magic_hit', 1 + i * 0.08, 0.35);
      });
    }
    later(L - 0.34, () =>
      giang(
        x,
        y,
        R,
        el,
        { t: 0.34, h: 115, tran: false },
        (X, Y, k, u) => {
          veBinh('dao', el, X, Y - 56, Math.PI / 2, 168 + 18 * u, k, 1.9);
          setCoNhanh(X, Y - 160, X, Y, u, el, { day: 2.6, seed: 0.53, alpha: k });
        },
        () => {
          for (const e of foesIn(x, y, R + 10)) {
            hitFoe(e, (4.2 + 0.16 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.65 });
          }
          screenFlash(c, net.bat() ? 0.24 : 0.12);
          noLon(x, y, R, el, 0.9, { cot: 210, anh: OAnh.SET_TIM, nhuomAnh: 0.12 });
          ketHe(el, 'dao', x, y, a, 58);
          addSeal('dao', x, y, { a });
        },
      ),
    );
  },

  // 37. Tu La Đoạn Hồn (dao g=15): Ma Thần dựng cao, huyết vực 2.7s hút máu + 3 đại trảm; dưới 70% máu/còn khiên +45%
  dao_tu(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const p = game.p;
    const n = sealCount('dao');
    const mul = p.hp < p.max * 0.7 || p.shieldHp > 0 ? 1.45 : 1;
    const { x, y } = T;
    const R = 96;
    const L = 2.65;
    phapTuong(OAnh.MA_THAN, el, 2.2, 72, 62, 0.08, 0.56);
    dauDat(x, y, R, el, 'mau', L + 0.4);
    vung(x, y, R, L, 6, (0.58 + 0.025 * n) * mul, el, { hut: 0.04, lay: 0 }, (X, Y, k, t) => {
      veTran(X, Y, R, el, k, t, 2, 0.3);
      if (net.bat()) {
        net.song(X, Y, 24 + R * ((t * 0.9) % 1), (t * 0.9) % 1, { el: 'huyet', el2: el, alpha: 0.62 * k });
      }
    });
    [0.55, 1.35, 2.25].forEach((luc, i) => {
      later(luc, () => {
        const cuoi = i == 2;
        playSound('slash', cuoi ? 0.44 : 0.68 + i * 0.1, 0.68);
        addFx({
          l: 0.5,
          draw() {
            const u = this.t / 0.5;
            const k = clamp((0.5 - this.t) / 0.25, 0, 1);
            luoiTrangKhuyet(x, y - 14, cuoi ? R * 1.12 : R * 0.9, a + (i - 1) * 0.55, u, el, {
              el2: 'huyet',
              lat: i % 2 ? -1 : 1,
              cung: 2.75,
              day: cuoi ? 2.4 : 1.8,
              alpha: k,
            });
            veBinh('dao', el, x + Math.cos(a) * 24, y - 16 + Math.sin(a) * 24, a + (i - 1) * 0.5, cuoi ? 128 : 92, 0.94 * k, 1.7);
          },
        });
        if (cuoi) {
          screenFlash('#ff8aa0', net.bat() ? 0.24 : 0.12);
          noLon(x, y, R + 8, el, (3.6 + 0.16 * n) * mul, {
            stun: 0.7,
            hut: 0.06,
            cot: 215,
            dat: 'mau',
            anh: OAnh.DUNG_NHAM,
            nhuomAnh: 0.3,
          });
          ketHe(el, 'dao', x, y, a, 60);
          addSeal('dao', x, y, { a });
        } else {
          for (const e of foesIn(x, y, R)) {
            hitFoe(e, (1.45 + 0.06 * n) * mul, el, { sk: 1, a, lifesteal: 0.04, stun: 0.2 });
            burstFx(e.x, e.y - 10, 22, el, 1);
          }
          shakeScreen(8);
        }
      });
    });
  },

  // 38. Băng Nguyên Phá Quân (thuong g=14): Bạch Hổ gầm mở băng nguyên 2.6s trồi thương băng rồi nổ vỡ; dồn >=3 quái +40%
  thuong_bang(el, c, a, T) {
    ensureSeals('thuong', 2, T);
    const n = sealCount('thuong');
    const { x, y } = T;
    const R = 94;
    const L = 2.55;
    const mul = foesIn(x, y, R + 8).length >= 3 ? 1.4 : 1;
    playSound('boss_roar', 1.15, 0.55);
    haSangCanh(L);
    dauDat(x, y, R, el, 'bang', L + 0.4);
    const mui = Array.from({ length: 10 }, (_, i) => vongTron(x, y, 36 + (i % 2) * 48, i, 10, a));
    vung(
      x,
      y,
      R,
      L,
      5,
      (0.75 + 0.03 * n) * mul,
      el,
      {},
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 3, 0.34);
        veThu(OAnh.BACH_HO, 'bang', X, Y - 46, 74 * quaDa(clamp(t / 0.28, 0, 1)), a, 0.86 * k, 0.22, 0.46);
        for (let i = 0; i < 10; i++) {
          const [mx, my] = mui[i];
          const u = quaDa(clamp((t - i * 0.05) / 0.22, 0, 1));
          if (u > 0.02) {
            veBinh('thuong', 'bang', mx, my - 22 * u, -Math.PI / 2, 54 * u, 0.9 * k, 1.4);
          }
        }
      },
      () => {
        screenFlash('#d8f8ff', net.bat() ? 0.26 : 0.12);
        const trung = noLon(x, y, R + 8, el, (4.4 + 0.16 * n) * mul, {
          stun: 0.7,
          cot: 210,
          dat: 'bang',
          anh: OAnh.BANG_NO,
          nhuomAnh: 0.08,
        });
        for (const e of trung) {
          e.slow = Math.max(e.slow, 3.5);
        }
        ketHe(el, 'thuong', x, y, a, 60);
        addSeal('thuong', x, y, { a });
      },
    );
  },

  // 39. Phần Thiên Phượng Thương (thuong g=15): Hỏa Phượng mở hỏa hải 2.7s -> cự thương lửa giáng tâm; cháy/ấn +45%
  thuong_hoa(el, c, a, T) {
    ensureSeals('thuong', 2, T);
    const n = sealCount('thuong');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && (e.burn > 0 || !!e.mark)));
    const { x, y } = T;
    const R = 98;
    const L = 2.65;
    playSound('fireball', 0.65, 0.65);
    haSangCanh(L);
    dauDat(x, y, R, el, 'chay', L + 0.4);
    addFx({
      l: L - 0.3,
      draw() {
        const t = this.t;
        const k = hien(t, L - 0.3, 0.22, 0.28);
        veTran(x, y, R, el, k, t, 2, 0.34);
        const z = a + t * 2.4;
        veThu(OAnh.PHUONG, el, x + Math.cos(z) * 64, y - 34 + Math.sin(z) * 34, 76, z + Math.PI / 2, 0.94 * k, 0.1, 0.5);
        veAnhDac(OAnh.DUNG_NHAM, el, x, y, R * 0.88, 0.6 * k, { det: 0.65, nhuom: 0.14, sang: 1.24, nen: 0.42 });
        gfx.light(x, y - 16, 205, c, 0.88 * k);
      },
    });
    for (let i = 0; i < 6; i++) {
      later(0.24 + i * 0.34, () => {
        for (const e of foesIn(x, y, R + 6)) {
          hitFoe(e, (0.78 + 0.03 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1 });
          e.burn = Math.max(e.burn, 3.5);
        }
        tanTro(x, y - 8, el, 6, 85);
      });
    }
    later(L - 0.36, () =>
      giang(
        x,
        y,
        R,
        el,
        { t: 0.36, h: 122, tran: false },
        (X, Y, k, u) => {
          veBinh('thuong', el, X, Y - 62, Math.PI / 2, 184 + 20 * u, k, 2.1);
          veAnh(OAnh.PHUONG, el, X, Y - 30, 74, 0.88 * k, { rot: 0.4, nhuom: 0.08, sang: 1.3 });
        },
        () => {
          for (const e of foesIn(x, y, R + 10)) {
            hitFoe(e, (4.5 + 0.18 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.72 });
            e.burn = Math.max(e.burn, 4);
          }
          screenFlash('#ffd8a0', net.bat() ? 0.28 : 0.14);
          noLon(x, y, R, el, 0.9, { cot: 225, dat: 'chay', anh: OAnh.DUNG_NHAM, nhuomAnh: 0.08 });
          ketHe(el, 'thuong', x, y, a, 62);
          addSeal('thuong', x, y, { a });
        },
      ),
    );
  },

  // 46. Kim Hổ Phá Hoang (chung g=13): Bạch Hổ khổng lồ mở kim vực 2.5s gầm 4 sóng rồi vồ xé chốt; trạng thái/ấn +45%
  chung_kimho(el, c, a, T) {
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const { x, y } = T;
    const R = 94;
    const L = 2.5;
    playSound('boss_roar', 1, 0.62);
    haSangCanh(L);
    dauDat(x, y, R, el, 'nut', L + 0.4);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        veTran(x, y, R, el, k, t, 2, 0.34);
        veThu(OAnh.BACH_HO, el, x, y - 48, 80 * quaDa(clamp(t / 0.28, 0, 1)), a, 0.92 * k, 0.1, 0.54);
        if (net.bat()) {
          net.song(x, y, 22 + R * ((t * 1.6) % 1), (t * 1.6) % 1, { el: 'kim', el2: el, alpha: 0.72 * k });
        } else {
          const rr = 22 + R * ((t * 1.6) % 1);
          gfx.ring(1, c, x, y, rr, rr * 0.66, 3, 0.75 * k);
        }
        gfx.light(x, y - 16, 195, c, 0.86 * k);
      },
    });
    for (let i = 0; i < 4; i++) {
      later(0.28 + i * 0.42, () => {
        for (const e of foesIn(x, y, R + 6)) {
          hitFoe(e, 1.05 * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.2 });
          e.sunder = Math.max(e.sunder, 4);
        }
        shakeScreen(5);
        playSound('boss_roar', 1.3 + i * 0.08, 0.38);
      });
    }
    later(L - 0.28, () => {
      for (const e of foesIn(x, y, R + 10)) {
        hitFoe(e, 4.4 * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.7 });
      }
      screenFlash('#fff2c4', net.bat() ? 0.26 : 0.14);
      noLon(x, y, R, el, 0.85, { cot: 205, anh: OAnh.CHEM_VANG, nhuomAnh: 0.12 });
      ketHe(el, tayChung(), x, y, a, 60);
    });
  },
};
