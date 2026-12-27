// Mẻ 5a: Bảy vũ kỹ Linh cấp (g 16..19, T91) cho kiếm, đao, thương và chung_thien: lĩnh vực 3,3-3,6s, viền mọc vật, cột đỉnh trời, một nhịp lặng trước cú chốt.
import type { ElementId, Foe, SkillCast } from '../types';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitFoe } from '../core/damage';
import { addFx, later } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx } from '../render/view';
import { bay, dauDat, hien, ketHe, noLon, phapTuong, quaDa, veAnhDac, veBinh, veThu, vongTron, vung } from './dai-chieu';
import { foesIn } from './shared';
import {
  coTrangThai,
  cotTuDinh,
  luoiTrangKhuyet,
  netThuyMac,
  sauLuot,
  setCoNhanh,
  tanTro,
  tayChung,
  vienLinhVuc,
} from './sach-tan-chung';
import { trongDai } from './tran-phai-chung';

export const SACH_TAN_LINH_1: Record<string, SkillCast> = {
  // 48. Vạn Kiếm Thần Vực (kiem g=16): lĩnh vực 3.3s, 10 bia kiếm viền, lặng 0.34s rồi cột quang trời + cự kiếm; >=3 ấn kiếm +45%
  kiem_vuc(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const mul = n >= 3 ? 1.45 : 1;
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    playSound('portal', 0.5, 0.68);
    haSangCanh(L, 1.4);
    vienLinhVuc(x, y, R, L, el, 'kiem', 10, 0.34);
    dauDat(x, y, R * 0.9, el, 'nut', L + 0.5);
    vung(x, y, R, L - 0.36, 7, (0.75 + 0.03 * n) * mul, el, { lay: 0 }, (X, Y, k, t) => {
      if (Math.floor(t * 9) % 2 == 0) {
        luoiTrangKhuyet(X, Y - 14, R * 0.78, a + t * 3.4, (t * 2) % 1, el, { cung: 2.3, day: 1.5, alpha: 0.65 * k });
      }
    });
    // sau nhịp lặng 0.34s: cột quang từ đỉnh trời + cự kiếm giáng chốt
    later(L, () => {
      screenFlash('#ffffff', 0.14);
      cotTuDinh(x, y, el, false, 0.78, 62);
      addFx({
        l: 0.72,
        draw() {
          const k = clamp((0.72 - this.t) / 0.36, 0, 1);
          veBinh('kiem', el, x, y - 64, Math.PI / 2, 215, k, 2.2);
        },
      });
      noLon(x, y, R + 8, el, (6.8 + 0.24 * n) * mul, { stun: 0.9, cot: 260, rung: 18, khung: 0.11, anh: OAnh.KIEM_KHI });
      tanTro(x, y - 10, el, 24, 145);
      ketHe(el, 'kiem', x, y, a, 68);
      addSeal('kiem', x, y);
    });
  },

  // 49. Thái Hư Đoạn Giới (kiem g=19): lĩnh vực thủy mặc tinh không 3.6s, cột đá viền, lặng 0.36s rồi chém rách sân; nối chiêu +45%
  kiem_khai(el, c, a, T) {
    ensureSeals('kiem', 3, T);
    const p = game.p;
    const n = sealCount('kiem');
    const mul = p.link >= 1 ? 1.45 : 1;
    const { x, y } = T;
    const R = 108;
    const L = 3.3;
    playSound('portal', 0.44, 0.72);
    haSangCanh(L, 1.5);
    vienLinhVuc(x, y, R, L, el, 'sao', 8, 0.34);
    dauDat(x, y, R * 0.92, el, 'nut', L + 0.7);
    vung(x, y, R, L - 0.38, 7, (0.84 + 0.03 * n) * mul, el, { lay: 0 }, (X, Y, k, t) => {
      netThuyMac(X, Y - 16, R * 0.86, a + t * 2.2, (t * 1.4) % 1, el, { cung: 2.6, day: 1.9, alpha: 0.72 * k });
      veAnhDac(OAnh.TINH_VAN, el, X, Y - 56, 78 * quaDa(clamp(t / 0.36, 0, 1)), 0.78 * k, {
        det: 0.48,
        rot: t * 0.8,
        nhuom: 0.1,
        sang: 1.3,
        nen: 0.56,
      });
    });
    later(L, () => {
      screenFlash('#ffffff', 0.15);
      cotTuDinh(x, y, el, true, 0.82, 68);
      addFx({
        l: 0.65,
        draw() {
          const u = this.t / 0.65;
          const k = clamp((0.65 - this.t) / 0.32, 0, 1);
          netThuyMac(x, y - 14, R * 1.18, a, u, el, { cung: 2.9, day: 2.6, alpha: k });
          veBinh('kiem', el, x, y - 24, a, 210, k, 2.2);
        },
      });
      noLon(x, y, R + 12, el, (8.2 + 0.28 * n) * mul, { stun: 0.95, cot: 270, rung: 18, khung: 0.12, anh: OAnh.TINH_VAN });
      ketHe(el, 'kiem', x, y, a, 70);
      addSeal('kiem', x, y);
    });
  },

  // 50. U Minh Đao Ngục (dao g=17): lĩnh vực u ngục 3.4s hút máu, 8 cự đao viền, cột sét đỏ, lặng rồi khép chém; <70% máu/khiên +45%
  dao_nguc(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const p = game.p;
    const n = sealCount('dao');
    const mul = p.hp < p.max * 0.7 || p.shieldHp > 0 ? 1.45 : 1;
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    phapTuong(OAnh.MA_THAN, el, 2.5, 74, 62, 0.08, 0.56);
    vienLinhVuc(x, y, R, L, el, 'dao', 8, 0.34);
    dauDat(x, y, R * 0.9, el, 'mau', L + 0.7);
    vung(x, y, R, L - 0.36, 7, (0.8 + 0.03 * n) * mul, el, { hut: 0.04, lay: 0 }, (X, Y, k, t) => {
      if (Math.floor(t * 7) % 2 == 0) {
        luoiTrangKhuyet(X, Y - 14, R * 0.85, a - t * 3, (t * 1.8) % 1, el, {
          el2: 'huyet',
          cung: 2.5,
          day: 1.8,
          alpha: 0.68 * k,
        });
      }
    });
    later(L, () => {
      screenFlash('#ff8ca2', 0.14);
      cotTuDinh(x, y, el, true, 0.78, 64);
      addFx({
        l: 0.62,
        draw() {
          const u = this.t / 0.62;
          const k = clamp((0.62 - this.t) / 0.3, 0, 1);
          luoiTrangKhuyet(x, y - 14, R * 1.12, a - 0.4, u, el, { el2: 'huyet', cung: 2.6, day: 2.4, alpha: k });
          luoiTrangKhuyet(x, y - 14, R * 1.12, a + 0.4, u, el, { el2: 'huyet', lat: -1, cung: 2.6, day: 2.4, alpha: k });
        },
      });
      noLon(x, y, R + 10, el, (7.4 + 0.25 * n) * mul, { stun: 0.9, hut: 0.06, cot: 260, rung: 18, khung: 0.11, dat: 'mau' });
      ketHe(el, 'dao', x, y, a, 68);
      addSeal('dao', x, y, { a });
    });
  },

  // 51. Hồng Hoang Phá Nhật (dao g=19): lĩnh vực dung nham 3.6s, trụ đá lửa viền, lặng 0.36s rồi cột lửa trời bổ; trạng thái/ấn +45%
  dao_hoang(el, c, a, T) {
    ensureSeals('dao', 3, T);
    const n = sealCount('dao');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const { x, y } = T;
    const R = 108;
    const L = 3.3;
    playSound('fireball', 0.52, 0.72);
    haSangCanh(L, 1.5);
    vienLinhVuc(x, y, R, L, el, 'den', 8, 0.34);
    dauDat(x, y, R * 0.92, el, 'chay', L + 0.7);
    addFx({
      l: L - 0.36,
      draw() {
        const t = this.t;
        const k = hien(t, L - 0.36, 0.26, 0.32);
        veAnhDac(OAnh.NHAT, el, x, y - 58, 56 * quaDa(clamp(t / 0.36, 0, 1)), 0.92 * k, {
          rot: t * 1.1,
          nhuom: 0.08,
          sang: 1.32,
          nen: 0.52,
        });
        gfx.light(x, y - 24, 225, c, 0.88 * k);
      },
    });
    for (let i = 0; i < 7; i++) {
      later(0.32 + i * 0.4, () => {
        for (const e of foesIn(x, y, R + 6)) {
          hitFoe(e, (0.9 + 0.03 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1 });
          e.burn = Math.max(e.burn, 4);
        }
        tanTro(x, y - 8, el, 8, 95);
      });
    }
    later(L, () => {
      screenFlash('#ffe4a8', 0.15);
      cotTuDinh(x, y, el, false, 0.84, 72);
      for (const e of foesIn(x, y, R + 12)) {
        hitFoe(e, (7.6 + 0.26 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.95 });
        e.burn = Math.max(e.burn, 4);
      }
      noLon(x, y, R + 10, el, 1.1, { cot: 270, rung: 18, khung: 0.12, dat: 'chay', anh: OAnh.DUNG_NHAM });
      ketHe(el, 'dao', x, y, a, 70);
      addSeal('dao', x, y, { a });
    });
  },

  // 52. Cửu Thiên Lôi Thương (thuong g=16): lĩnh vực lôi trì 3.3s, 8 thương sét viền nối nhánh, lặng 0.34s rồi cột sét trời; >=2 thẳng hàng +45%
  thuong_trien(el, c, a, T) {
    ensureSeals('thuong', 2, T);
    const p = game.p;
    const n = sealCount('thuong');
    const mul = trongDai(p.x, p.y, a, 220, 48, 0).length >= 2 ? 1.45 : 1;
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    const vong = Array.from({ length: 8 }, (_, i) => vongTron(x, y, R, i, 8, 0.2));
    playSound('magic_hit', 0.65, 0.68);
    haSangCanh(L, 1.4);
    vienLinhVuc(x, y, R, L, el, 'thuong', 8, 0.34);
    dauDat(x, y, R * 0.9, el, 'nut', L + 0.5);
    vung(x, y, R, L - 0.36, 7, (0.76 + 0.03 * n) * mul, el, { stun: 0.12 }, (X, Y, k, t) => {
      const idx = Math.floor(t * 7) % 8;
      const [ax, ay] = vong[idx];
      const [bx, by] = vong[(idx + 3) % 8];
      setCoNhanh(ax, ay - 14, bx, by - 14, (t * 2.5) % 1, el, { day: 1.8, seed: (idx * 0.13) % 1, alpha: 0.88 * k });
    });
    later(L, () => {
      screenFlash('#e2d4ff', 0.15);
      cotTuDinh(x, y, el, true, 0.8, 66);
      addFx({
        l: 0.7,
        draw() {
          const k = clamp((0.7 - this.t) / 0.34, 0, 1);
          veBinh('thuong', el, x, y - 66, Math.PI / 2, 210, k, 2.2);
        },
      });
      noLon(x, y, R + 8, el, (6.8 + 0.24 * n) * mul, { stun: 0.9, cot: 265, rung: 18, khung: 0.11, anh: OAnh.SET_TIM });
      ketHe(el, 'thuong', x, y, a, 68);
      addSeal('thuong', x, y, { a });
    });
  },

  // 53. Thương Khung Long Vực (thuong g=19): lĩnh vực long uyên 3.6s, trụ nước viền, đôi rồng quấn cột trời, lặng rồi xuyên nổ; sau lướt +45%
  thuong_khung(el, c, a, T) {
    ensureSeals('thuong', 3, T);
    const n = sealCount('thuong');
    const mul = sauLuot() ? 1.45 : 1;
    const { x, y } = T;
    const R = 108;
    const L = 3.3;
    playSound('boss_roar', 0.9, 0.68);
    haSangCanh(L, 1.5);
    vienLinhVuc(x, y, R, L, el, 'bang', 8, 0.34);
    dauDat(x, y, R * 0.92, el, 'nuoc', L + 0.7);
    bay(
      L - 0.4,
      (u) => {
        const z = a + u * TAU * 2.2;
        return [x + Math.cos(z) * 82, y + Math.sin(z) * 54, Math.atan2(Math.cos(z) * 0.66, -Math.sin(z))];
      },
      44,
      (1.25 + 0.04 * n) * mul,
      el,
      { toiDa: 4, nhip: 0.5, keo: true },
      (X, Y, r, k) => {
        veThu(OAnh.RONG_NUOC, el, X, Y - 20, 74, r, k, 0.12, 0.52);
        veThu(OAnh.RONG_SET, el, x * 2 - X, y * 2 - Y - 20, 68, r + Math.PI, k * 0.9, 0.18, 0.46);
      },
    );
    vung(x, y, R, L - 0.38, 6, (0.65 + 0.025 * n) * mul, el, { lay: 0 }, () => undefined);
    later(L, () => {
      screenFlash('#c8f4ff', 0.15);
      cotTuDinh(x, y, el, true, 0.84, 70);
      noLon(x, y, R + 12, el, (7.8 + 0.28 * n) * mul, {
        stun: 0.95,
        cot: 270,
        rung: 18,
        khung: 0.12,
        dat: 'nuoc',
        anh: OAnh.SONG_THAN,
      });
      ketHe(el, 'thuong', x, y, a, 70);
      addSeal('thuong', x, y, { a });
    });
  },

  // 60. Hỗn Nguyên Thần Vực (chung g=18): lĩnh vực ngũ hành 3.5s, 8 cột ngũ sắc viền, Kỳ Lân và Phượng bay vòng, lặng 0.35s rồi cột trời giáng; trạng thái/ấn +45%
  chung_thien(el, c, a, T) {
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const { x, y } = T;
    const R = 106;
    const L = 3.3;
    const HE: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    playSound('portal', 0.46, 0.72);
    haSangCanh(L, 1.48);
    vienLinhVuc(x, y, R, L, el, 'sao', 8, 0.34);
    dauDat(x, y, R * 0.92, el, 'nut', L + 0.7);
    addFx({
      l: L - 0.35,
      draw() {
        const t = this.t;
        const k = hien(t, L - 0.35, 0.24, 0.3);
        const z = a + t * 2.1;
        veThu(OAnh.KY_LAN, el, x + Math.cos(z) * 76, y - 22 + Math.sin(z) * 48, 66, z + Math.PI / 2, 0.92 * k, 0.08, 0.5);
        veThu(OAnh.PHUONG, el, x - Math.cos(z) * 76, y - 28 - Math.sin(z) * 48, 64, z - Math.PI / 2, 0.92 * k, 0.08, 0.5);
        gfx.light(x, y - 16, 220, c, 0.88 * k);
      },
    });
    for (let i = 0; i < 7; i++) {
      later(0.3 + i * 0.4, () => {
        const he = HE[i % 5];
        for (const e of foesIn(x, y, R + 6)) {
          hitFoe(e, 0.92 * (coLucRa.has(e) ? 1.45 : 1), he, { sk: 1 });
        }
      });
    }
    later(L, () => {
      screenFlash('#ffffff', 0.15);
      cotTuDinh(x, y, el, true, 0.84, 72);
      for (const e of foesIn(x, y, R + 12)) {
        hitFoe(e, 7.2 * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.95 });
      }
      addFx({
        lay: 0,
        l: 0.72,
        draw() {
          const k = clamp((0.72 - this.t) / 0.36, 0, 1);
          veAnhDac(OAnh.BAT_QUAI, el, x, y, 74, 0.85 * k, { det: 0.72, rot: this.t * 1.4, nhuom: 0.12, sang: 1.24, nen: 0.36 });
        },
      });
      noLon(x, y, R + 10, el, 1.1, { cot: 270, rung: 18, khung: 0.12 });
      ketHe(el, tayChung(), x, y, a, 70);
    });
  },
};
