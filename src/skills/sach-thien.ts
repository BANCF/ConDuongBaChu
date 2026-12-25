// Tám vũ kỹ Thiên cấp: mỗi vũ khí một quyển, hai quyển dùng chung (T56 đợt 2, docs/77).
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
import { ELEMENTS } from '../data/elements';
import { OAnh, gfx, net } from '../render/view';
import {
  bay,
  giang,
  hien,
  ketHe,
  muaRoi,
  muot,
  noLon,
  phapTuong,
  raiDeu,
  tuoi,
  veAnh,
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
  // kiếm luân quay trên trời, kiếm trút xuống theo hình xoắn ốc, rồi cả vòng nhập thành một cự kiếm
  kiem_luan(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 2;
    const CAO = 118;
    playSound('portal', 0.8, 0.6);
    haSangCanh(L + 0.6);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.3, 0.24);
        const thu = 1 - muot(clamp((t - L + 0.32) / 0.32, 0, 1)) * 0.75;
        veAnh(OAnh.KIEM_LUAN, el, x, y - CAO, 92 * thu * (0.6 + 0.4 * k), k, { rot: t * 1.7, det: 0.5, nhuom: 0.2, sang: 1.2 });
        for (let i = 0; i < 10; i++) {
          const z = (i * TAU) / 10 + t * 2.6;
          const r = 74 * thu;
          veBinh('kiem', el, x + Math.cos(z) * r, y - CAO + Math.sin(z) * r * 0.5, z, 36, 0.9 * k, 1);
        }
        veTran(x, y, 74, el, k, t, 2);
        gfx.light(x, y - CAO, 190, c, 0.9 * k);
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
        { t: 0.2, h: CAO, no: 16 },
        (X, Y, k) => veBinh('kiem', el, X, Y - 10, Math.PI / 2, 38, k),
      ),
    );
    later(L, () =>
      giang(
        x,
        y,
        82,
        el,
        { t: 0.36, h: 190 },
        (X, Y, k, u) => veBinh('kiem', el, X, Y - 72, Math.PI / 2, 165 + 20 * u, k, 1.8),
        () => {
          noLon(x, y, 82, el, 5 + 0.2 * n, { stun: 0.6, cot: 230, rung: 15, khung: 0.09 });
          ketHe(el, 'kiem', x, y, a, 60);
          addSeal('kiem', x, y);
          // cự kiếm còn cắm lại một nhịp
          addFx({
            l: 0.8,
            draw() {
              veBinh('kiem', el, x, y - 66, Math.PI / 2, 185, clamp((0.8 - this.t) * 3, 0, 1), 1.4);
            },
          });
        },
      ),
    );
  },

  // trời đất lặng đi một nhịp, một đường chém mảnh vắt qua cả màn hình, rồi đường ấy nổ tung
  dao_khai(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const LEN = 420;
    const x0 = T.x - Math.cos(a) * LEN * 0.5;
    const y0 = T.y - Math.sin(a) * LEN * 0.5;
    p.swing = { t: 0, d: 0.55, a, fr: [5, 5, 5, 8] };
    haSangCanh(1.5, 1.7);
    playSound('magic_cast', 0.4, 0.5);
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        net.tia(x0, y0 - 8, LEN * muot(u), 5, a, 0.3, { el: 'trang', alpha: 0.75 });
        gfx.line(1, '#ffffff', x0, y0 - 8, x0 + Math.cos(a) * LEN * muot(u), y0 - 8 + Math.sin(a) * LEN * muot(u), 1.4, 0.8);
        gfx.light(p.x, p.y, 90 * u, c, u);
      },
    });
    later(0.42, () => {
      screenFlash('#ffffff', 0.34);
      game.stop = 0.12;
      shakeScreen(14);
      playSound('slash', 0.42, 0.9);
      slashFx(a, 110, 1, el, 3);
      for (const e of trongDai(x0, y0, a, LEN, 36)) {
        hitFoe(e, 4.6 + 0.2 * n, el, { sk: 1, a: a + Math.PI / 2, stun: 0.7, crit: 1, lifesteal: 0.04 });
      }
      addFx({
        l: 0.5,
        draw() {
          const u = this.t / 0.5;
          net.tia(x0, y0 - 8, LEN, 64 * (1 - u * 0.6), a, 0.2 + u * 0.8, { el, day: 2.4 });
          net.tia(x0, y0 - 8, LEN, 20 * (1 - u), a, 0.2 + u * 0.7, { el: 'trang', day: 1.4 });
          veAnh(OAnh.KIEM_KHI, el, T.x, T.y - 10, 90, 1 - u, { rot: a, nhuom: 0.35, tuoi: 0.3 + u * 0.6 });
          gfx.line(1, '#ffffff', x0, y0 - 8, x0 + Math.cos(a) * LEN, y0 - 8 + Math.sin(a) * LEN, 7 * (1 - u), 0.9 * (1 - u));
        },
      });
      ranhDat(T.x - Math.cos(a) * 60, T.y - Math.sin(a) * 60, a, el, 1.4, 1.7);
    });
    later(0.92, () => {
      for (let i = 0; i < 7; i++) {
        const d = (i + 0.5) * (LEN / 7);
        const X = x0 + Math.cos(a) * d;
        const Y = y0 + Math.sin(a) * d;
        later(Math.abs(i - 3) * 0.05, () => {
          if (i == 3) {
            noLon(X, Y, 60, el, 3.2 + 0.14 * n, { rung: 12, cot: 160, hut: 0.03 });
            ketHe(el, 'dao', X, Y, a);
            addSeal('dao', X, Y, { a });
          } else {
            noLon(X, Y, 40, el, 1.6, { rung: 6, khung: 0.02, cot: 90, nut: false });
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
    phapTuong(OAnh.NHAT, el, 1.1, 62, 48, 0.12);
    later(0.62, () => {
      p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
      const x0 = p.x;
      const y0 = p.y - 8;
      playSound('swing', 0.42, 0.8);
      screenFlash(c, 0.2);
      shakeScreen(10);
      bay(
        0.34,
        (u) => [x0 + Math.cos(a) * LEN * u, y0 + Math.sin(a) * LEN * u, a],
        36,
        4.2 + 0.18 * n,
        el,
        { stun: 0.5, knock: 30 },
        (X, Y, r, k) => {
          net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 50, 74, r, 0.28, { el, day: 2.2, alpha: k });
          net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 40, 26, r, 0.28, { el: 'trang', day: 1.4, alpha: 0.8 * k });
          veBinh('thuong', el, X, Y, r, 150, 1, 1.9);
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
              veAnh(OAnh.NHAT, el, X, Y - 16 - 6 * u, 20 + 24 * u, 0.95, { rot: this.t * 1.5, nhuom: 0.12, sang: 1 + u });
              gfx.light(X, Y, 120, c, u);
            },
            end() {
              noLon(X, Y, 52, el, 2 + 0.08 * n, { stun: 0.25, rung: 8, cot: 110 });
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

  // kim thân nhiều tay hiện sau lưng, quyền ấn mưa xuống, kết bằng hai bàn tay khổng lồ
  quyen_kim(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const p = game.p;
    const n = sealCount('quyen');
    const { x, y } = T;
    phapTuong(OAnh.KIM_THAN, el, 2.5, 84, 70, 0.12);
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
        { t: 0.2, h: 150, no: 26, tieng: 'explosion', nghieng: Math.cos(a) * 0.5 },
        (X, Y, k) => {
          veBinh('quyen', el, X, Y - 8, Math.PI / 2 - Math.cos(a) * 0.45, 46, k, 1.4);
          if (net.bat()) {
            net.cau(X, Y - 8, 18, Math.PI / 2 - Math.cos(a) * 0.45, { el, alpha: 0.7 * k, duoi: 3 });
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
        { t: 0.4, h: 220 },
        (X, Y, k, u) => {
          for (const s of [-1, 1]) {
            veAnh(OAnh.CHUONG_AP, el, X + s * (54 - 26 * u), Y - 40, 62, k, {
              lat: s < 0,
              rot: s * 0.16,
              nhuom: 0.14,
              sang: 1.3,
            });
          }
        },
        () => {
          noLon(x, y, 80, el, 4.6 + 0.2 * n, { stun: 0.8, rung: 15, khung: 0.09, cot: 170 });
          ketHe(el, 'quyen', x, y, a, 58);
          addSeal('quyen', x, y);
        },
      ),
    );
  },

  // trăng tròn mọc trên đầu bầy quái, tên ánh trăng rơi không dứt, sau cùng cả vầng trăng hạ xuống
  cung_trang(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const n = sealCount('cung');
    const { x, y } = T;
    const L = 2.2;
    const CAO = 128;
    playSound('portal', 1.3, 0.5);
    haSangCanh(L + 0.5);
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.4, 0.05);
        const moc = muot(clamp(this.t / 0.5, 0, 1));
        veAnh(OAnh.TRANG, el, x, y - CAO + 40 * (1 - moc), 64, k, { nhuom: 0.14, sang: 1.15 });
        for (let i = 0; i < 5; i++) {
          const s = (i - 2) * 26;
          net.tia(x + s * 0.4, y - CAO + 30, CAO, 22, Math.PI / 2 - s * 0.004, 0.3, { el, alpha: 0.24 * k });
        }
        veTran(x, y, 78, el, k, this.t, 2, 0.7);
        gfx.light(x, y - 40, 240, c, 0.8 * k);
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
        { t: 0.18, h: CAO, no: 15 },
        (X, Y, k) => {
          net.tia(X, Y - 46, 52, 10, Math.PI / 2, 0.25, { el, day: 1.4, alpha: k });
          gfx.line(1, '#ffffff', X, Y - 26, X, Y - 4, 2.2, 0.9 * k);
        },
      ),
    );
    later(L, () =>
      giang(
        x,
        y,
        84,
        el,
        { t: 0.42, h: CAO, tran: false },
        (X, Y, k, u) => veAnh(OAnh.TRANG, el, X, Y - 14 * (1 - u), 64 + 22 * u, 1, { nhuom: 0.14, sang: 1.3 }),
        () => {
          noLon(x, y, 84, el, 4.6 + 0.2 * n, { stun: 0.6, rung: 14, khung: 0.08, anh: OAnh.TRANG });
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
    haSangCanh(2.6, 1.5);
    vung(
      x,
      y,
      74,
      2.3,
      9,
      0.52 + 0.025 * n,
      el,
      { keo: true },
      (X, Y, k, t) => {
        const co = 62 * muot(clamp(t / 0.6, 0, 1)) * (t > 2.05 ? Math.max(0.15, 1 - (t - 2.05) * 4) : 1);
        if (net.bat()) {
          net.toiNen(X, Y, 130, 0.35, 0.6 * k);
          for (let i = 0; i < 3; i++) {
            const v = 1 - ((t * 0.9 + i / 3) % 1);
            net.song(X, Y, 40 + 95 * v, 0.35, { el, alpha: 0.5 * k * (1 - v) });
          }
          net.chem(X, Y, co * 1.35, -t * 5, 0.32, { el, cung: 4.4, alpha: 0.7 * k });
          net.chem(X, Y, co * 1.1, -t * 7 + 2, 0.32, { el: 'trang', cung: 3, alpha: 0.45 * k });
        }
        gfx.ell(1, '#05030a', X, Y - 6, co * 0.42, co * 0.38, 0.95 * k);
        veAnh(OAnh.HO_DEN, el, X, Y - 6, co * 1.25, k, { rot: -t * 2.2, nhuom: 0.25, sang: 1.2 });
        // mảnh vụn bị hút vào
        for (let i = 0; i < 14; i++) {
          const v = (t * 1.1 + i * 0.37) % 1;
          const z = i * 2.4 - t * 3;
          const r = 120 * (1 - v);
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
        screenFlash(c, 0.24);
        noLon(x, y, 88, el, 4.7 + 0.2 * n, { stun: 0.6, knock: 120, rung: 15, khung: 0.1, cot: 120, tieng: 0.6 });
        ketHe(el, 'truong', x, y, a, 62);
        addSeal('truong', x, y);
      },
    );
  },

  // năm con rồng năm hệ trồi lên quanh trận, xoắn vào giữa rồi cùng ngoạm
  chung_ngulong(el, c, a, T) {
    const { x, y } = T;
    const HE: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    const L = 1.7;
    playSound('portal', 0.6, 0.6);
    haSangCanh(L + 0.6);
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
          net.cot(X, Y + 4, 34, 120, this.t / 0.5, { el: he, manh: 1.3 });
          net.song(X, Y, 34, this.t / 0.5, { el: he });
        },
      });
      bay(L, cho, 30, 0.72, he, { toiDa: 3, nhip: 0.36, keo: true }, (X, Y, r, k, t) => {
        const u = t / L;
        if (net.bat()) {
          for (let j = 8; j > 0; j--) {
            const v = u - j * 0.02;
            if (v > 0) {
              const [bx, by, br] = cho(v);
              net.cau(bx, by - 10, 13 - j, br, { el: he, alpha: (0.9 - j * 0.08) * k, duoi: 1.8, seed: j * 0.1 });
            }
          }
        }
        veThu(OAnh.RONG_SET, he, X, Y - 14, 34, r, k, 0.6);
      });
    });
    addFx({
      lay: 0,
      l: L,
      draw() {
        veTran(x, y, 98, el, hien(this.t, L), this.t, 3);
        veAnh(OAnh.BAT_QUAI, el, x, y, 74, 0.55 * hien(this.t, L), { det: 0.66, rot: this.t, nhuom: 0.4 });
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
                net.cot(X, Y, 40, 170, this.t / 0.6, { el: he, manh: 1.4 });
              },
            });
          }
          burstFx(X, Y, 26, he, 1.2);
        });
      });
      noLon(x, y, 84, el, 4.4, { stun: 0.7, rung: 15, khung: 0.09 });
      ketHe(el, tay(), x, y, a, 60);
    });
  },

  // ba lớp sóng thần dựng cao trước mặt rồi đổ ập, quái bị cuốn dạt về cuối bờ
  chung_hai(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const LEN = clamp(dist(p, T) + 80, 170, 250);
    playSound('swing', 0.4, 0.7);
    haSangCanh(1.8);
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
            const k = hien(t, L, 0.12, 0.2);
            const X = x0 + Math.cos(a) * d;
            const Y = y0 + Math.sin(a) * d;
            for (let i = -2; i <= 2; i++) {
              const s = (i / 2) * HALF;
              const bx = X - Math.sin(a) * s;
              const by = Y + Math.cos(a) * s;
              if (net.bat()) {
                net.cot(bx, by + 6, 44, 60 + w * 14 - Math.abs(i) * 9, 0.32, {
                  el,
                  bienThe: 2,
                  alpha: 0.85 * k,
                  seed: (i + 3) * 0.13,
                });
              } else {
                gfx.glow(bx, by - 12, 26, c, 0.6 * k);
              }
            }
            veAnh(OAnh.SONG_THAN, el, X, Y - 26 - w * 5, 62 + w * 14, k, {
              lat: Math.cos(a) < 0,
              nhuom: 0.25,
              seed: 0.2 + w * 0.2,
            });
            net.song(X, Y, HALF * 1.3, 0.35, { el, alpha: 0.6 * k });
          },
          end() {
            const X = x0 + Math.cos(a) * LEN;
            const Y = y0 + Math.sin(a) * LEN;
            if (w == 2) {
              noLon(X, Y, 74, el, 2.6, { rung: 12, cot: 120 });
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
      l: 0.4,
      draw() {
        veAnh(OAnh.RONG_NUOC, el, p.x, p.y - 40, 46, tuoi(this.t, 0.4) < 0.4 ? 0.8 : 0.4, { lat: Math.cos(a) >= 0, nhuom: 0.3 });
      },
    });
  },
};
