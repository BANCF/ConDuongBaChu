// Tám vũ kỹ Thiên cấp: mỗi vũ khí một quyển, hai quyển dùng chung (T56 đợt 2, T74).
// Căn trọn hình lớn (kiếm luân, vầng trăng, kim thân) trong khung 1920x1080 lẫn 1366x768, nhịp lấy đà bung nhanh tan chậm.
import type { ElementId, Foe, SkillCast, WeaponId } from '../types';
import { burstFx, slashFx } from '../combat/fx';
import { ranhDat } from '../combat/hu-anh';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist } from '../core/math';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import {
  bay,
  dauDat,
  giang,
  hien,
  ketHe,
  muaRoi,
  muot,
  noLon,
  phapTuong,
  quaDa,
  raiDeu,
  tuoi,
  veAnh,
  veAnhDac,
  veBinh,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';
import { danhMoi, trongDai } from './tran-phai-chung';

/** Vũ kỹ dùng chung mượn vũ khí đang cầm để linh căn bộc phát */
const tay = (): WeaponId => {
  const w = heldWeapon();
  return w == 'tay' ? 'kiem' : w;
};

export const SACH_THIEN: Record<string, SkillCast> = {
  // kiếm luân quay trọn trong khung trời trút mưa kiếm, rồi cả vòng gom lại thành cự kiếm cắm xuống
  kiem_luan(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 2;
    const CAO = 64;
    playSound('portal', 0.8, 0.6);
    haSangCanh(2.15);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.25, 0.24);
        const pop = quaDa(clamp(t / 0.3, 0, 1));
        const thu = 1 - muot(clamp((t - L + 0.34) / 0.34, 0, 1)) * 0.72;
        veAnhDac(OAnh.KIEM_LUAN, el, x, y - CAO, 64 * thu * pop, k, {
          rot: t * 1.7,
          det: 0.56,
          nhuom: el === 'bang' || el === 'thuy' ? 0.08 : 0.52,
          sang: 1.22,
          nen: 0.6,
        });
        for (let i = 0; i < 10; i++) {
          const z = (i * TAU) / 10 + t * 2.6;
          const r = 56 * thu * Math.min(1.06, pop);
          veBinh('kiem', el, x + Math.cos(z) * r, y - CAO + Math.sin(z) * r * 0.52, z, 32, 0.92 * k, 1.15);
        }
        veTran(x, y, 72, el, k, t, 2, 0.3);
        gfx.light(x, y - CAO, 185, c, 0.88 * k);
      },
    });
    later(0.3, () =>
      muaRoi(
        26 + n,
        1.45,
        (i) => raiDeu(x, y, 70, (26 + n - 1 - i) % (26 + n), 26 + n, a),
        25,
        0.46,
        el,
        { t: 0.2, h: CAO + 18, no: 16 },
        (X, Y, k) => veBinh('kiem', el, X, Y - 10, Math.PI / 2, 36, k, 1.2),
      ),
    );
    later(L, () =>
      giang(
        x,
        y,
        82,
        el,
        { t: 0.36, h: 112, tran: false },
        (X, Y, k, u) => {
          veBinh('kiem', el, X, Y - 56, Math.PI / 2, 158 + 20 * u, k, 1.9);
          veAnh(OAnh.KIEM_KHI, el, X, Y - 24, 62, 0.82 * k, { rot: Math.PI / 2, nhuom: 0.14, sang: 1.25 });
        },
        () => {
          noLon(x, y, 82, el, 5 + 0.2 * n, {
            stun: 0.6,
            cot: 220,
            rung: 15,
            khung: 0.09,
            anh: OAnh.KIEM_KHI,
            nhuomAnh: 0.12,
          });
          ketHe(el, 'kiem', x, y, a, 60);
          addSeal('kiem', x, y);
          addFx({
            l: 0.9,
            draw() {
              const fade = clamp((0.9 - this.t) / 0.42, 0, 1);
              veBinh('kiem', el, x, y - 54, Math.PI / 2, 174, fade, 1.45);
            },
          });
        },
      ),
    );
  },

  // trời đất lặng đi nén khí một nhịp, một đường đao kiếm khí vắt ngang trời rồi dọc vết chém nổ tung dung nham
  dao_khai(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const LEN = 420;
    const x0 = T.x - Math.cos(a) * LEN * 0.5;
    const y0 = T.y - Math.sin(a) * LEN * 0.5;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // dải hình chỉ dài trong tầm chiêu quanh T (190 đơn vị), mờ dần hai đầu và né người chơi
    const VLEN = 190;
    const veVetDao = (day: number, k: number, tiLe = 1) => {
      const SEG = 6;
      for (let i = 0; i < SEG; i++) {
        const s0 = (i / SEG - 0.5) * tiLe;
        const s1 = ((i + 1) / SEG - 0.5) * tiLe;
        const sm = (s0 + s1) * 0.5;
        const dau = Math.sin(((i + 0.5) / SEG) * Math.PI) ** 1.25;
        const mx = T.x + ca * sm * VLEN;
        const my = T.y - 8 + sa * sm * VLEN;
        const ne = clamp((Math.hypot(mx - p.x, my - (p.y - 14)) - 20) / 22, 0.14, 1);
        const ax = T.x + ca * s0 * VLEN;
        const ay = T.y - 8 + sa * s0 * VLEN;
        const bx = T.x + ca * s1 * VLEN;
        const by = T.y - 8 + sa * s1 * VLEN;
        if (net.bat()) {
          net.doanTia(ax, ay, bx, by, day * dau + 1.2, { el, alpha: 0.92 * k * dau * ne });
          net.doanTia(ax, ay, bx, by, day * 0.38 * dau + 0.6, { el: 'trang', alpha: 0.86 * k * dau * ne });
        } else {
          gfx.line(1, c, ax, ay, bx, by, Math.max(2.6, day * 0.9 * dau), 0.72 * k * dau * ne);
          gfx.line(1, '#ffffff', ax, ay, bx, by, Math.max(1.2, day * 0.36 * dau), 0.68 * k * dau * ne);
        }
      }
    };
    p.swing = { t: 0, d: 0.55, a, fr: [5, 5, 5, 8] };
    haSangCanh(1.6, 1.4);
    playSound('magic_cast', 0.4, 0.5);
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        if (net.bat()) {
          net.toiNen(T.x, T.y - 8, 128, u, 0.44 * Math.min(1, u * 2.5));
          veAnh(OAnh.HO_DEN, el, T.x, T.y - 10, 54 * (1 - u * 0.65), 0.72 * u, { rot: -this.t * 4, nhuom: 0.2 });
        } else {
          veAnhDac(OAnh.HO_DEN, el, T.x, T.y - 10, 54 * (1 - u * 0.65), 0.72 * u, { rot: -this.t * 4, nhuom: 0.2 });
        }
        veVetDao(2.4, 0.85, muot(u));
        gfx.light(p.x, p.y, 100 * u, c, u);
      },
    });
    later(0.42, () => {
      screenFlash('#ffffff', net.bat() ? 0.34 : 0.14);
      game.stop = 0.12;
      shakeScreen(14);
      playSound('slash', 0.42, 0.9);
      slashFx(a, 110, 1, el, 3);
      for (const e of trongDai(x0, y0, a, LEN, 36)) {
        hitFoe(e, 4.6 + 0.2 * n, el, { sk: 1, a: a + Math.PI / 2, stun: 0.7, crit: 1, lifesteal: 0.04 });
      }
      addFx({
        l: 0.54,
        draw() {
          const u = this.t / 0.54;
          const k = clamp((0.54 - this.t) / 0.32, 0, 1);
          if (net.bat()) {
            net.toiNen(T.x, T.y - 8, 126, u, 0.38 * k);
          }
          veVetDao(10 * (1 - u * 0.45), k, 1);
          veAnhDac(OAnh.KIEM_KHI, el, T.x, T.y - 10, 112 * quaDa(clamp(u * 4, 0, 1)), k, {
            rot: a,
            nhuom: el === 'bang' || el === 'thuy' ? 0.14 : 0.74,
            sang: 1.22,
            nen: 0.54,
            tuoi: 0.28 + u * 0.65,
          });
        },
      });
      ranhDat(T.x - ca * 70, T.y - sa * 70, a, el, 1.5, 1.8);
    });
    later(0.92, () => {
      for (let i = 0; i < 7; i++) {
        const d = (i + 0.5) * (LEN / 7);
        const X = x0 + Math.cos(a) * d;
        const Y = y0 + Math.sin(a) * d;
        later(Math.abs(i - 3) * 0.05, () => {
          if (i == 3) {
            noLon(X, Y, 60, el, 3.2 + 0.14 * n, {
              rung: 12,
              cot: 175,
              hut: 0.03,
              anh: OAnh.DUNG_NHAM,
              nhuomAnh: el === 'hoa' ? 0.08 : 0.32,
              dat: 'chay',
            });
            ketHe(el, 'dao', X, Y, a);
            addSeal('dao', X, Y, { a });
          } else {
            noLon(X, Y, 40, el, 1.6, {
              rung: 6,
              khung: 0.02,
              cot: 95,
              nut: false,
              anh: i % 2 == 0 ? OAnh.DUNG_NHAM : undefined,
              nhuomAnh: el === 'hoa' ? 0.1 : 0.35,
            });
          }
        });
      }
    });
  },

  // vầng dương mọc sau lưng, ngọn thương hóa tia nắng xuyên qua cả hàng, để lại ba mặt trời nổ lần lượt
  thuong_nhat(el, c, a, T) {
    ensureSeals('thuong', 2, T);
    const p = game.p;
    const n = sealCount('thuong');
    const LEN = 270;
    // đẩy vầng dương cao hẳn trên đầu người (cao = 68, co = 44) để không che nhân vật
    phapTuong(OAnh.NHAT, el, 1.1, 44, 68, 0.06, 0.44);
    later(0.62, () => {
      p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
      const x0 = p.x;
      const y0 = p.y - 8;
      playSound('swing', 0.42, 0.8);
      screenFlash(c, net.bat() ? 0.2 : 0.14);
      shakeScreen(10);
      ranhDat(x0 + Math.cos(a) * 20, y0 + 8 + Math.sin(a) * 20, a, el, 1.35, 1.6);
      bay(
        0.34,
        (u) => [x0 + Math.cos(a) * LEN * u, y0 + Math.sin(a) * LEN * u, a],
        36,
        4.2 + 0.18 * n,
        el,
        { stun: 0.5, knock: 30 },
        (X, Y, r, k) => {
          if (net.bat()) {
            net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 50, 74, r, 0.28, { el, day: 2.2, alpha: k });
            net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 40, 26, r, 0.28, { el: 'trang', day: 1.4, alpha: 0.85 * k });
          }
          veAnh(OAnh.KIEM_KHI, el, X, Y, 70, 0.86 * k, { rot: r, nhuom: 0.14, sang: 1.28 });
          veBinh('thuong', el, X, Y, r, 152, 1, 1.9);
        },
      );
      for (let i = 0; i < 3; i++) {
        const d = LEN * (0.34 + i * 0.3);
        const X = x0 + Math.cos(a) * d;
        const Y = y0 + 8 + Math.sin(a) * d;
        const cho = 0.5 + i * 0.22;
        later(0.12 + i * 0.09, () =>
          addFx({
            l: cho,
            draw() {
              const u = this.t / cho;
              const pop = quaDa(clamp(this.t / 0.18, 0, 1));
              veAnhDac(OAnh.NHAT, el, X, Y - 16 - 5 * u, (26 + 22 * u) * pop, 0.98, {
                rot: this.t * 1.5,
                nhuom: 0.06,
                sang: 1.2 + u * 0.3,
                nen: 0.44,
              });
              gfx.light(X, Y, 130, c, 0.8 + 0.3 * u);
            },
            end() {
              noLon(X, Y, 52, el, 2 + 0.08 * n, {
                stun: 0.25,
                rung: 8,
                cot: 120,
                anh: OAnh.DUNG_NHAM,
                nhuomAnh: 0.1,
                dat: 'chay',
              });
              if (i == 1) {
                ketHe(el, 'thuong', X, Y, a);
                addSeal('thuong', X, Y);
              }
            },
          }),
        );
      }
    });
  },

  // kim thân nhiều tay hiện trọn khung sau lưng, quyền ấn mưa xuống, kết bằng hai bàn tay khổng lồ khép lại
  quyen_kim(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const p = game.p;
    const n = sealCount('quyen');
    const { x, y } = T;
    phapTuong(OAnh.KIM_THAN, el, 2.2, 74, 54, 0.06, 0.5);
    addShield(p.max * 0.12, 5);
    for (let i = 0; i < 5; i++) {
      later(0.4 + i * 0.27, () => (p.swing = { t: 0, d: 0.24, a, fr: [6, 7, 7, 8] }));
    }
    later(0.4, () =>
      muaRoi(
        14,
        1.4,
        (i) => raiDeu(x, y, 56, (i * 5) % 14, 14, a),
        30,
        0.72 + 0.025 * n,
        el,
        { t: 0.2, h: 122, no: 26, tieng: 'explosion', nghieng: Math.cos(a) * 0.5 },
        (X, Y, k) => {
          veBinh('quyen', el, X, Y - 8, Math.PI / 2 - Math.cos(a) * 0.45, 48, k, 1.5);
          if (net.bat()) {
            net.cau(X, Y - 8, 18, Math.PI / 2 - Math.cos(a) * 0.45, { el, alpha: 0.72 * k, duoi: 3 });
          }
        },
      ),
    );
    later(2, () =>
      giang(
        x,
        y,
        80,
        el,
        { t: 0.4, h: 108, tran: false },
        (X, Y, k, u) => {
          const pop = quaDa(clamp(u * 3, 0, 1));
          for (const s of [-1, 1]) {
            veAnhDac(OAnh.CHUONG_AP, el, X + s * (52 - 28 * u), Y - 30, 62 * pop, k, {
              lat: s < 0,
              rot: s * 0.16,
              nhuom: 0.08,
              sang: 1.3,
              nen: 0.48,
            });
          }
        },
        () => {
          noLon(x, y, 80, el, 4.6 + 0.2 * n, {
            stun: 0.8,
            rung: 15,
            khung: 0.09,
            cot: 175,
            dat: 'an',
          });
          ketHe(el, 'quyen', x, y, a, 58);
          addSeal('quyen', x, y);
        },
      ),
    );
  },

  // vầng trăng tròn hiện trọn trong khung trên đầu bầy quái, tên ánh trăng trút xuống rồi cả vầng trăng hạ xuống
  cung_trang(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const n = sealCount('cung');
    const { x, y } = T;
    const L = 2.2;
    const CAO = 58;
    playSound('portal', 1.3, 0.5);
    haSangCanh(2.15);
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.32, 0.08);
        const moc = quaDa(clamp(this.t / 0.42, 0, 1));
        const my = y - CAO + 18 * (1 - Math.min(1, moc));
        veAnhDac(OAnh.TRANG, el, x, my, 46 * moc, k, { nhuom: 0.06, sang: 1.24, nen: 0.58 });
        if (net.bat()) {
          for (let i = 0; i < 5; i++) {
            const s = (i - 2) * 22;
            net.tia(x + s * 0.35, my + 24, CAO + 8, 18, Math.PI / 2 - s * 0.004, 0.3, { el, alpha: 0.24 * k });
          }
        }
        veTran(x, y, 74, el, k, this.t, 2, 0.3);
        gfx.light(x, y - 34, 220, c, 0.82 * k);
      },
    });
    later(0.45, () =>
      muaRoi(
        24 + n,
        1.5,
        (i) => raiDeu(x, y, 74, (i * 7) % (24 + n), 24 + n, a),
        24,
        0.5,
        el,
        { t: 0.18, h: CAO + 22, no: 16 },
        (X, Y, k) => {
          if (net.bat()) {
            net.tia(X, Y - 42, 48, 11, Math.PI / 2, 0.25, { el, day: 1.4, alpha: k });
          }
          gfx.line(1, '#ffffff', X, Y - 24, X, Y - 4, 2.2, 0.9 * k);
        },
      ),
    );
    later(L, () =>
      giang(
        x,
        y,
        84,
        el,
        { t: 0.42, h: CAO + 8, tran: false },
        (X, Y, k, u) => veAnhDac(OAnh.TRANG, el, X, Y - 10 * (1 - u), 48 + 20 * u, 1, { nhuom: 0.06, sang: 1.32, nen: 0.56 }),
        () => {
          noLon(x, y, 84, el, 4.6 + 0.2 * n, {
            stun: 0.6,
            rung: 14,
            khung: 0.08,
            anh: OAnh.TRANG,
            nhuomAnh: 0.06,
            dat: 'bang',
          });
          ketHe(el, 'cung', x, y, a, 60);
          addSeal('cung', x, y);
        },
      ),
    );
  },

  // một điểm tối nuốt hết ánh sáng quanh nó, kéo cả bầy vào tâm rồi sụp xuống và bung ra
  truong_khu(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const n = sealCount('truong');
    const { x, y } = T;
    playSound('portal', 0.45, 0.7);
    haSangCanh(2.15, 1.45);
    vung(
      x,
      y,
      74,
      2.2,
      9,
      0.52 + 0.025 * n,
      el,
      { keo: true },
      (X, Y, k, t) => {
        const pop = quaDa(clamp(t / 0.45, 0, 1));
        const co = 64 * pop * (t > 1.96 ? Math.max(0.14, 1 - (t - 1.96) * 4.2) : 1);
        if (net.bat()) {
          net.toiNen(X, Y, 134, 0.35, 0.62 * k);
          for (let i = 0; i < 2; i++) {
            const v = 1 - ((t * 0.95 + i * 0.5) % 1);
            net.song(X, Y, 40 + 95 * v, 0.35, { el, alpha: 0.5 * k * (1 - v) });
          }
          net.chem(X, Y, co * 1.32, -t * 5, 0.32, { el, cung: 4.4, alpha: 0.72 * k });
        }
        if (net.bat()) {
          gfx.ell(1, '#05030a', X, Y - 6, co * 0.4, co * 0.36, 0.96 * k);
        } else {
          gfx.ell(1, '#05030a', X, Y - 6, co * 0.42, co * 0.38, 0.28 * k);
          gfx.ell(1, '#05030a', X, Y - 6, co * 0.32, co * 0.28, 0.55 * k);
          gfx.ell(1, '#05030a', X, Y - 6, co * 0.22, co * 0.2, 0.85 * k);
        }
        veAnh(OAnh.HO_DEN, el, X, Y - 6, co * 1.25, k, { rot: -t * 2.3, nhuom: 0.16, sang: 1.28 });
        for (let i = 0; i < 14; i++) {
          const v = (t * 1.1 + i * 0.37) % 1;
          const z = i * 2.4 - t * 3;
          const r = 118 * (1 - v);
          gfx.line(
            1,
            c,
            X + Math.cos(z) * r,
            Y + Math.sin(z) * r * 0.7,
            X + Math.cos(z + 0.14) * r * 0.9,
            Y + Math.sin(z + 0.14) * r * 0.63,
            2,
            v * k,
          );
        }
      },
      () => {
        screenFlash(c, net.bat() ? 0.24 : 0.14);
        noLon(x, y, 88, el, 4.7 + 0.2 * n, {
          stun: 0.6,
          knock: 120,
          rung: 15,
          khung: 0.1,
          cot: 130,
          tieng: 0.6,
          anh: OAnh.HO_DEN,
          nhuomAnh: 0.14,
        });
        ketHe(el, 'truong', x, y, a, 62);
        addSeal('truong', x, y);
      },
    );
  },

  // năm con rồng ngũ hành sắc nét trồi lên quanh trận bát quái, xoắn vào giữa rồi cùng ngoạm
  chung_ngulong(el, c, a, T) {
    const { x, y } = T;
    const HE: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    const L = 1.7;
    playSound('portal', 0.6, 0.6);
    haSangCanh(2.1);
    HE.forEach((he, i) => {
      const goc = (i * TAU) / 5 - Math.PI / 2;
      const cho = (u: number): [number, number, number] => {
        const v = Math.max(0, (u - 0.18) / 0.82);
        const r = 96 * (1 - v * v * 0.92);
        const z = goc + v * 4.4;
        const X = x + Math.cos(z) * r;
        const Y = y + Math.sin(z) * r * 0.68;
        return [X, Y, Math.atan2(Math.cos(z) * 0.68, -Math.sin(z))];
      };
      addFx({
        l: 0.5,
        draw() {
          const [X, Y] = cho(0);
          if (net.bat()) {
            net.cot(X, Y + 4, 34, 118, this.t / 0.5, { el: he, manh: 1.3 });
            net.song(X, Y, 34, this.t / 0.5, { el: he });
          }
        },
      });
      bay(L, cho, 30, 0.72, he, { toiDa: 3, nhip: 0.36, keo: true }, (X, Y, r, k, t) => {
        const u = t / L;
        if (net.bat()) {
          for (let j = 7; j > 0; j--) {
            const v = u - j * 0.022;
            if (v > 0) {
              const [bx, by, br] = cho(v);
              net.cau(bx, by - 10, 14 - j, br, { el: he, alpha: (0.92 - j * 0.09) * k, duoi: 1.8, seed: j * 0.1 });
            }
          }
        }
        const anhRong = he === 'thuy' ? OAnh.RONG_NUOC : OAnh.RONG_SET;
        veThu(anhRong, he, X, Y - 14, 48, r, k, he === 'thuy' ? 0.1 : 0.85, 0.64);
      });
    });
    addFx({
      lay: 0,
      l: L,
      draw() {
        const k = hien(this.t, L, 0.22, 0.28);
        veAnhDac(OAnh.BAT_QUAI, el, x, y, 78 * quaDa(clamp(this.t / 0.32, 0, 1)), 0.78 * k, {
          det: 0.66,
          rot: this.t,
          nhuom: 0.12,
          sang: 1.2,
          nen: 0.5,
        });
      },
    });
    later(L, () => {
      HE.forEach((he, i) => {
        const [X, Y] = vongTron(x, y, 24, i, 5);
        later(i * 0.05, () => {
          if (net.bat()) {
            addFx({
              l: 0.6,
              draw() {
                net.cot(X, Y, 40, 168, this.t / 0.6, { el: he, manh: 1.4 });
              },
            });
          }
          burstFx(X, Y, 26, he, 1.2);
        });
      });
      noLon(x, y, 84, el, 4.4, { stun: 0.7, rung: 15, khung: 0.09, anh: OAnh.BAT_QUAI, nhuomAnh: 0.12 });
      ketHe(el, tay(), x, y, a, 60);
    });
  },

  // ba lớp sóng thần dựng cao trước mặt rồi đổ ập, cuốn quái dạt về cuối bờ kèm vũng nước lan
  chung_hai(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const LEN = clamp(dist(p, T) + 80, 170, 250);
    playSound('swing', 0.4, 0.7);
    haSangCanh(1.85);
    dauDat(T.x, T.y, 76, el, 'nuoc', 2.0);
    for (let w = 0; w < 3; w++) {
      const da = new Set<Foe>();
      const HALF = 50 + w * 14;
      const L = 0.85;
      later(w * 0.36, () => {
        playSound('explosion', 0.6 + w * 0.08, 0.45);
        addFx({
          l: L,
          up() {
            const d = LEN * muot(clamp(this.t / 0.7, 0, 1));
            danhMoi(trongDai(x0, y0, a, d, HALF, d - 60), da, 1.9 + w * 0.8, el, {
              a,
              knockback: 60 + w * 40,
              stun: w == 2 ? 0.5 : 0.15,
            });
          },
          draw() {
            const t = this.t;
            const d = 20 + LEN * muot(clamp(t / 0.7, 0, 1));
            const k = hien(t, L, 0.12, 0.24);
            const X = x0 + Math.cos(a) * d;
            const Y = y0 + Math.sin(a) * d;
            for (let i = -2; i <= 2; i++) {
              const s = (i / 2) * HALF;
              const bx = X - Math.sin(a) * s;
              const by = Y + Math.cos(a) * s;
              if (net.bat()) {
                net.cot(bx, by + 6, 42, 58 + w * 14 - Math.abs(i) * 9, 0.32, {
                  el,
                  bienThe: 2,
                  alpha: 0.82 * k,
                  seed: (i + 3) * 0.13,
                });
              } else {
                gfx.glow(bx, by - 12, 22, c, 0.26 * k);
              }
            }
            veAnhDac(OAnh.SONG_THAN, el, X, Y - 24 - w * 5, (64 + w * 14) * quaDa(clamp(t / 0.18, 0, 1)), k, {
              lat: Math.cos(a) < 0,
              nhuom: 0.12,
              sang: 1.24,
              nen: 0.42,
              seed: 0.2 + w * 0.2,
            });
            if (net.bat()) {
              net.song(X, Y, HALF * 1.25, 0.35, { el, alpha: 0.55 * k });
            }
          },
          end() {
            const X = x0 + Math.cos(a) * LEN;
            const Y = y0 + Math.sin(a) * LEN;
            if (w == 2) {
              noLon(X, Y, 74, el, 2.6, { rung: 12, cot: 125, dat: 'nuoc', anh: OAnh.SONG_THAN, nhuomAnh: 0.12 });
              ketHe(el, tay(), T.x, T.y, a, 56);
            } else {
              burstFx(X, Y, 40, el, 1.3);
              shakeScreen(6);
            }
          },
        });
      });
    }
    addFx({
      l: 0.52,
      draw() {
        const k = hien(this.t, 0.52, 0.1, 0.22);
        veAnhDac(OAnh.RONG_NUOC, el, p.x, p.y - 38, 52 * quaDa(clamp(this.t / 0.16, 0, 1)), 0.84 * k, {
          lat: Math.cos(a) >= 0,
          nhuom: 0.08,
          sang: 1.24,
          nen: 0.42,
        });
      },
    });
  },
};
