// Mẻ 5b: Sáu vũ kỹ Linh cấp (g 16..19, T91) cho quyền, cung, trượng: lĩnh vực 3,3-3,6s, viền mọc vật, cột đỉnh trời, một nhịp lặng trước cú chốt.
import type { Foe, SkillCast } from '../types';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero, hitFoe } from '../core/damage';
import { addFx, later } from '../core/effects';
import { clamp, dist } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { dauDat, hien, ketHe, muaRoi, noLon, phapTuong, quaDa, raiDeu, veAnhDac, vung } from './dai-chieu';
import { foesIn } from './shared';
import { cotTuDinh, tanTro, vienLinhVuc } from './sach-tan-chung';

export const SACH_TAN_LINH_2: Record<string, SkillCast> = {
  // 54. Bất Hủ Kim Vực (quyen g=16): lĩnh vực kim đài 3.3s tạo khiên, 8 chuông viền, lặng 0.34s rồi cột quang giáng; áp sát <=60 +45%
  quyen_de(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const p = game.p;
    const n = sealCount('quyen');
    const mul = dist(p, T) <= 62 ? 1.45 : 1;
    addShield(p.max * 0.22, 6);
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    phapTuong(OAnh.KIM_THAN, el, 2.5, 76, 62, 0.08, 0.54);
    vienLinhVuc(x, y, R, L, el, 'chuong', 8, 0.34);
    dauDat(x, y, R * 0.9, el, 'an', L + 0.5);
    vung(x, y, R, L - 0.36, 7, (0.76 + 0.03 * n) * mul, el, { lay: 0 }, (X, Y, k, t) => {
      if (net.bat()) {
        net.song(X, Y, 24 + R * ((t * 1.1) % 1), (t * 1.1) % 1, { el: 'kim', el2: el, alpha: 0.62 * k });
      }
    });
    later(L, () => {
      screenFlash('#fff0b8', 0.14);
      cotTuDinh(x, y, el, false, 0.8, 66);
      noLon(x, y, R + 8, el, (6.8 + 0.24 * n) * mul, {
        stun: 0.95,
        cot: 260,
        rung: 18,
        khung: 0.11,
        dat: 'an',
        anh: OAnh.CHUONG_AP,
      });
      ketHe(el, 'quyen', x, y, a, 68);
      addSeal('quyen', x, y);
    });
  },

  // 55. Băng Sơn Khai Địa (quyen g=19): lĩnh vực sơn hải 3.6s, 10 đỉnh núi viền, cột quang đỉnh trời, lặng 0.36s rồi sụp chấn; dồn >=3 quái +45%
  quyen_thien(el, c, a, T) {
    ensureSeals('quyen', 3, T);
    const n = sealCount('quyen');
    const { x, y } = T;
    const R = 108;
    const L = 3.3;
    const mul = foesIn(x, y, R + 10).length >= 3 ? 1.45 : 1;
    playSound('magic_cast', 0.42, 0.72);
    haSangCanh(L, 1.5);
    vienLinhVuc(x, y, R, L, el, 'nui', 10, 0.34);
    dauDat(x, y, R * 0.92, el, 'dat', L + 0.7);
    vung(x, y, R, L - 0.38, 7, (0.84 + 0.03 * n) * mul, el, { keo: true, lay: 0 }, (X, Y, k, t) => {
      if (Math.floor(t * 10) % 5 == 0) {
        tanTro(X, Y - 6, el, 3, 70);
      }
    });
    later(L, () => {
      screenFlash('#ffe8c0', 0.15);
      cotTuDinh(x, y, el, false, 0.84, 72);
      noLon(x, y, R + 12, el, (8.2 + 0.28 * n) * mul, { stun: 1.0, cot: 270, rung: 18, khung: 0.12, dat: 'dat', anh: OAnh.NUI });
      ketHe(el, 'quyen', x, y, a, 70);
      addSeal('quyen', x, y);
    });
  },

  // 56. Vạn Lý Sương Vực (cung g=16): lĩnh vực băng nguyên 3.3s, 10 trụ băng viền, mưa tên băng, lặng 0.34s rồi cột băng trời; chậm/đóng băng +45%
  cung_suong(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const n = sealCount('cung');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && (e.slow > 0 || e.frozen > 0)));
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    playSound('freeze', 0.6, 0.68);
    haSangCanh(L, 1.42);
    vienLinhVuc(x, y, R, L, el, 'bang', 10, 0.34);
    dauDat(x, y, R * 0.9, el, 'bang', L + 0.5);
    muaRoi(
      24,
      L - 0.55,
      (i) => raiDeu(x, y, R * 0.86, (i * 7) % 24, 24, a),
      28,
      0.5 + 0.02 * n,
      el,
      { t: 0.2, h: 135, no: 18 },
      (X, Y, k) => {
        if (net.bat()) {
          net.tia(X, Y - 42, 46, 11, Math.PI / 2, 0.25, { el: 'bang', el2: 'trang', alpha: k });
        } else {
          gfx.line(1, '#d4f6ff', X, Y - 24, X, Y - 4, 2.2, 0.9 * k);
        }
      },
    );
    for (let i = 0; i < 6; i++) {
      later(0.32 + i * 0.42, () => {
        for (const e of foesIn(x, y, R + 6)) {
          hitFoe(e, (0.48 + 0.02 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1 });
          e.slow = Math.max(e.slow, 3.2);
        }
      });
    }
    later(L, () => {
      screenFlash('#d8f8ff', 0.14);
      cotTuDinh(x, y, el, false, 0.8, 66);
      for (const e of foesIn(x, y, R + 10)) {
        hitFoe(e, (6.2 + 0.24 * n) * (coLucRa.has(e) ? 1.45 : 1), el, { sk: 1, stun: 0.9 });
        e.frozen = Math.max(e.frozen ?? 0, e.k == 'boss' ? 0.5 : 1.3);
      }
      noLon(x, y, R + 8, el, 1.0, { cot: 260, rung: 18, khung: 0.11, dat: 'bang', anh: OAnh.BANG_NO });
      ketHe(el, 'cung', x, y, a, 68);
      const e0 = foesIn(x, y, R)[0];
      if (e0) {
        addSeal('cung', e0.x, e0.y, { e: e0 });
      }
    });
  },

  // 57. Ngân Hà Xạ Nhật (cung g=17): lĩnh vực tinh hà 3.4s, trụ sao viền, vầng nhật mọc cao, lặng 0.34s rồi thần tiễn bắn vỡ mặt trời; đứng yên xa >=75 +45%
  cung_ngan(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const p = game.p;
    const n = sealCount('cung');
    const mul = !p.moving && dist(p, T) >= 75 ? 1.45 : 1;
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    playSound('portal', 0.65, 0.68);
    haSangCanh(L, 1.45);
    vienLinhVuc(x, y, R, L, el, 'sao', 8, 0.34);
    dauDat(x, y, R * 0.9, el, 'chay', L + 0.7);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.26, 0.16);
        veAnhDac(OAnh.NHAT, el, x, y - 62, 54 * quaDa(clamp(t / 0.36, 0, 1)), 0.92 * k, {
          rot: t * 1.2,
          nhuom: 0.08,
          sang: 1.32,
          nen: 0.54,
        });
        gfx.light(x, y - 34, 220, c, 0.88 * k);
      },
    });
    vung(x, y, R, L - 0.36, 7, (0.78 + 0.03 * n) * mul, el, { lay: 0 }, () => undefined);
    later(L, () => {
      screenFlash('#fff2c4', 0.15);
      cotTuDinh(x, y, el, false, 0.82, 68);
      addFx({
        lay: 0,
        l: 0.7,
        draw() {
          const k = clamp((0.7 - this.t) / 0.35, 0, 1);
          veAnhDac(OAnh.NHAT, el, x, y - 24, 68, 0.86 * k, { rot: this.t * 1.6, nhuom: 0.1, sang: 1.24, nen: 0.38 });
        },
      });
      noLon(x, y, R + 10, el, (7.4 + 0.26 * n) * mul, { stun: 0.92, cot: 265, rung: 18, khung: 0.12, dat: 'chay' });
      ketHe(el, 'cung', x, y, a, 68);
      const e0 = foesIn(x, y, R)[0];
      if (e0) {
        addSeal('cung', e0.x, e0.y, { e: e0 });
      }
    });
  },

  // 58. Kiến Mộc Thần Vực (truong g=17): lĩnh vực rừng thần 3.4s hồi máu, 10 cột mộc viền, lặng 0.34s rồi cột sinh quang nổ; dồn >=3 quái +45%
  truong_lam(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const R = 104;
    const L = 3.3;
    const dong = foesIn(x, y, R + 10).length >= 3;
    const mul = dong ? 1.45 : 1;
    if (dong) {
      healHero(game.p.max * 0.1);
    }
    playSound('portal', 0.6, 0.68);
    haSangCanh(L, 1.44);
    vienLinhVuc(x, y, R, L, el, 'moc', 10, 0.34);
    dauDat(x, y, R * 0.9, el, 'nut', L + 0.7);
    vung(x, y, R, L - 0.36, 7, (0.8 + 0.03 * n) * mul, el, { hut: 0.05, keo: true, lay: 0 }, (X, Y, k, t) => {
      veAnhDac(OAnh.SEN, el, X, Y - 8, 62 * quaDa(clamp(t / 0.34, 0, 1)), 0.78 * k, {
        det: 0.76,
        rot: t * 0.7,
        nhuom: 0.16,
        sang: 1.24,
        nen: 0.4,
      });
    });
    later(L, () => {
      screenFlash('#d8ff9c', 0.14);
      cotTuDinh(x, y, el, false, 0.82, 68);
      noLon(x, y, R + 10, el, (7.4 + 0.26 * n) * mul, { stun: 0.92, hut: 0.06, cot: 265, rung: 18, khung: 0.12, anh: OAnh.SEN });
      ketHe(el, 'truong', x, y, a, 68);
      addSeal('truong', x, y);
    });
  },

  // 59. Huyền Cơ Tinh Vực (truong g=18): lĩnh vực bát quái tinh vân 3.5s hút tâm, 8 bia phù viền, lặng 0.35s rồi sụp nổ; nối chiêu +45%
  truong_diep(el, c, a, T) {
    ensureSeals('truong', 3, T);
    const p = game.p;
    const n = sealCount('truong');
    const mul = p.link >= 1 ? 1.45 : 1;
    const { x, y } = T;
    const R = 106;
    const L = 3.25;
    playSound('portal', 0.48, 0.72);
    haSangCanh(L, 1.48);
    vienLinhVuc(x, y, R, L, el, 'den', 8, 0.34);
    dauDat(x, y, R * 0.92, el, 'nut', L + 0.7);
    vung(x, y, R, L - 0.36, 7, (0.82 + 0.03 * n) * mul, el, { keo: true, lay: 0 }, (X, Y, k, t) => {
      veAnhDac(OAnh.HO_DEN, el, X, Y - 12, 54 * quaDa(clamp(t / 0.34, 0, 1)), 0.82 * k, {
        rot: -t * 2.4,
        nhuom: 0.16,
        sang: 1.28,
        nen: 0.46,
      });
      veAnhDac(OAnh.TINH_VAN, el, X, Y - 58, 76 * quaDa(clamp(t / 0.36, 0, 1)), 0.8 * k, {
        det: 0.48,
        rot: t * 0.9,
        nhuom: 0.1,
        sang: 1.3,
        nen: 0.54,
      });
    });
    later(L, () => {
      screenFlash('#e8d8ff', 0.15);
      cotTuDinh(x, y, el, true, 0.84, 70);
      noLon(x, y, R + 12, el, (7.8 + 0.27 * n) * mul, { stun: 0.95, cot: 270, rung: 18, khung: 0.12, anh: OAnh.HO_DEN });
      ketHe(el, 'truong', x, y, a, 70);
      addSeal('truong', x, y);
    });
  },
};
