// Bảy vũ kỹ Linh cấp, đỉnh của thang phẩm cấp hiện có: mỗi vũ khí một quyển, một quyển dùng chung (T56 đợt 2, docs/77).
import type { SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitArea } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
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
  veAnh,
  veBinh,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';

export const SACH_LINH: Record<string, SkillCast> = {
  // tinh vân mở ra trên trời, muôn sao dồn vào một điểm, kết thành thanh kiếm sao rơi xuống
  kiem_sao(el, c, a, T) {
    ensureSeals('kiem', 3, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 1.7;
    const CAO = 132;
    playSound('portal', 0.5, 0.7);
    haSangCanh(3.2, 1.6);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.45, 0.2);
        const thu = 1 - muot(clamp((t - 1.2) / 0.5, 0, 1)) * 0.7;
        veAnh(OAnh.TINH_VAN, el, x, y - CAO, 138 * thu * (0.5 + 0.5 * k), k, {
          rot: t * (1 + t * 1.6),
          det: 0.55,
          nhuom: 0.12,
          sang: 1.3,
        });
        for (let i = 0; i < 20; i++) {
          const v = (t * 0.8 + i * 0.31) % 1;
          const z = i * 2.4 + t * 2;
          const r = 150 * (1 - v);
          gfx.glow(x + Math.cos(z) * r, y - CAO + Math.sin(z) * r * 0.5, 4 + (i % 3) * 2, i % 2 ? '#ffffff' : c, v * k);
        }
        veTran(x, y, 96, el, k, t, 3);
        gfx.light(x, y - 60, 280, c, k);
      },
    });
    later(L, () =>
      giang(
        x,
        y,
        96,
        el,
        { t: 0.4, h: 250 },
        (X, Y, k, u) => {
          veBinh('kiem', el, X, Y - 96, Math.PI / 2, 230 + 20 * u, k, 2.2);
          net.tia(X, Y - 230, 230, 70, Math.PI / 2, 0.28, { el: 'trang', alpha: 0.6 * k, day: 1.6 });
        },
        () => {
          screenFlash('#ffffff', 0.4);
          noLon(x, y, 100, el, 8.4 + 0.3 * n, { stun: 0.9, cot: 280, rung: 18, khung: 0.12, anh: OAnh.TINH_VAN, tieng: 0.6 });
          ketHe(el, 'kiem', x, y, a, 70);
          addSeal('kiem', x, y);
          addFx({
            l: 1.1,
            draw() {
              veBinh('kiem', el, x, y - 86, Math.PI / 2, 250, clamp((1.1 - this.t) * 2.4, 0, 1), 1.6);
            },
          });
          muaRoi(
            10,
            0.9,
            (i) => vongTron(x, y, 46 + (i % 3) * 26, i, 10, a),
            30,
            0.5,
            el,
            { t: 0.3, h: 220, nghieng: 0.4, no: 22 },
            (X, Y, k) => net.cau(X, Y, 11, Math.atan2(1, 0.4), { el, alpha: k, duoi: 3.4 }),
          );
        },
      ),
    );
  },

  // biển máu dâng ngập chân, quỷ thủ vươn lên giữ bầy quái, năm lưỡi đao từ đáy biển đâm ngược
  dao_huyethai(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const n = sealCount('dao');
    const { x, y } = T;
    const L = 2.6;
    playSound('magic_cast', 0.4, 0.7);
    haSangCanh(L + 0.6, 1.4);
    phapTuong(OAnh.MA_THAN, el, 1.4, 72, 62, 0.35);
    vung(
      x,
      y,
      92,
      L,
      9,
      0.62 + 0.03 * n,
      el,
      { hut: 0.03, stun: 0.12, lay: 0 },
      (X, Y, k, t) => {
        const R = 96 * muot(clamp(t / 0.5, 0, 1));
        // mép biển máu loang ra từng lớp và nhấp nhô, không phải một miếng tròn cắt sẵn
        for (let i = 0; i < 6; i++) {
          const v = 1.1 - i * 0.075 + 0.02 * Math.sin(t * 2.4 + i * 1.7);
          gfx.ell(0, '#1a0408', X, Y + i * 0.6, R * v, R * v * 0.66, 0.17 * k);
        }
        gfx.ell(0, c, X, Y, R * 0.7, R * 0.46, 0.14 * k);
        gfx.ell(0, c, X, Y, R * 0.45, R * 0.3, 0.12 * k);
        veTran(X, Y, R, el, k, t, 2, 0.7);
        if (net.bat()) {
          for (let i = 0; i < 3; i++) {
            const v = (t * 0.7 + i / 3) % 1;
            net.song(X, Y, R * v + 8, 0.35, { el, alpha: 0.5 * k * (1 - v) });
          }
        }
      },
      () => {
        noLon(x, y, 98, el, 4.9 + 0.22 * n, { stun: 0.6, hut: 0.05, rung: 16, khung: 0.1, cot: 160 });
        ketHe(el, 'dao', x, y, a, 66);
        addSeal('dao', x, y);
      },
    );
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.5, 0.3);
        for (let i = 0; i < 6; i++) {
          const [X, Y] = vongTron(x, y, 30 + (i % 2) * 34, i, 6, 0.4);
          const len = clamp(this.t * 2.4 - i * 0.16, 0, 1);
          veAnh(OAnh.QUY_THU, el, X, Y - 14 * len + 3 * Math.sin(this.t * 5 + i), 26 * len, 0.85 * k, {
            nhuom: 0.35,
            seed: 0.15 * i,
            lat: i % 2 == 1,
          });
        }
      },
    });
    for (let i = 0; i < 5; i++) {
      const [X, Y] = i ? vongTron(x, y, 52, i, 4, 0.8) : [x, y];
      later(1.5 + i * 0.2, () => {
        addFx({
          l: 0.6,
          draw() {
            const u = 1 - (1 - clamp(this.t / 0.14, 0, 1)) ** 3;
            veBinh('dao', el, X, Y - 40 * u, -Math.PI / 2, 110 * u, clamp((0.6 - this.t) * 4, 0, 1), 1.6);
            net.cot(X, Y + 4, 34, 120, this.t / 0.6, { el, manh: 1.2 });
          },
        });
        hitArea(X, Y, 38, 1.2, el, { sk: 1, stun: 0.25, lifesteal: 0.03 });
        shakeScreen(6);
        playSound('slash', 0.6 + i * 0.08, 0.5);
      });
    }
  },

  // rồng cổ đại lượn một vòng quanh bầy quái rồi ba lần bổ xuyên qua tâm
  thuong_co(el, c, a, T) {
    ensureSeals('thuong', 2, T);
    const n = sealCount('thuong');
    const { x, y } = T;
    playSound('portal', 0.5, 0.6);
    haSangCanh(3, 1.4);
    const rong = (
      cho: (u: number) => [number, number, number],
      l: number,
      r: number,
      co: number,
      toiDa: number,
      het?: () => void,
    ) =>
      bay(
        l,
        cho,
        r,
        co,
        el,
        { toiDa, nhip: 0.3, stun: 0.25, keo: toiDa > 1 },
        (X, Y, z, k, t) => {
          const u = t / l;
          if (net.bat()) {
            for (let j = 16; j > 0; j--) {
              const v = u - j * 0.018;
              if (v > 0) {
                const [bx, by, bz] = cho(v);
                net.cau(bx, by - 10, 22 - j * 0.9, bz, { el, alpha: (0.95 - j * 0.045) * k, duoi: 1.7, seed: j * 0.06 });
              }
            }
          }
          veThu(OAnh.RONG_SET, el, X, Y - 18, 70, z, k, 0.45);
          veBinh('thuong', el, X + Math.cos(z) * 44, Y - 12 + Math.sin(z) * 44, z, 88, k, 1.5);
        },
        het,
      );
    addFx({
      lay: 0,
      l: 2.6,
      draw() {
        veTran(x, y, 98, el, hien(this.t, 2.6), this.t, 3);
      },
    });
    const vong = (u: number): [number, number, number] => {
      const z = a + Math.PI + u * TAU;
      return [x + Math.cos(z) * 92, y + Math.sin(z) * 62, Math.atan2(Math.cos(z) * 0.68, -Math.sin(z))];
    };
    rong(vong, 0.95, 38, 0.9 + 0.04 * n, 2);
    for (let i = 0; i < 3; i++) {
      const z = a + (i * TAU) / 3;
      later(0.95 + i * 0.36, () => {
        playSound('swing', 0.5 + i * 0.1, 0.7);
        rong(
          (u) => [
            x + Math.cos(z) * 150 * (2 * u - 1),
            y + Math.sin(z) * 104 * (2 * u - 1),
            Math.atan2(Math.sin(z) * 0.68, Math.cos(z)),
          ],
          0.42,
          44,
          2 + 0.08 * n,
          1,
        );
        later(0.2, () => {
          burstFx(x, y, 44, el, 1.5);
          shakeScreen(8);
        });
      });
    }
    later(2.5, () => {
      screenFlash(c, 0.26);
      noLon(x, y, 94, el, 4.9 + 0.22 * n, { stun: 0.8, cot: 240, rung: 17, khung: 0.11, anh: OAnh.RONG_SET });
      ketHe(el, 'thuong', x, y, a, 66);
      addSeal('thuong', x, y);
    });
  },

  // tám ngọn núi rơi thành vòng nhốt bầy quái, ngọn thứ chín đè xuống giữa
  quyen_son(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const p = game.p;
    const n = sealCount('quyen');
    const { x, y } = T;
    p.swing = { t: 0, d: 0.6, a, fr: [5, 6, 7, 7], jump: 0.6 };
    playSound('magic_cast', 0.4, 0.7);
    haSangCanh(2.8, 1.3);
    const NUI: [number, number, number][] = [];
    const nui = (X: number, Y: number, R: number, t: number, co: number, het: () => void) =>
      giang(
        X,
        Y,
        R,
        el,
        { t, h: 260 },
        (bx, by, k, u) => veAnh(OAnh.NUI, el, bx, by - R * 0.5, R * (1 + 0.1 * u), k, { nhuom: 0.18, sang: 1.1 }),
        () => {
          noLon(X, Y, R, el, co, { stun: R > 60 ? 1.1 : 0.35, rung: R > 60 ? 18 : 6, khung: R > 60 ? 0.12 : 0.02 });
          NUI.push([X, Y, R]);
          het();
        },
      );
    addFx({
      l: 2.7,
      draw() {
        const k = clamp((2.7 - this.t) * 3, 0, 1);
        for (const [X, Y, R] of NUI) {
          veAnh(OAnh.NUI, el, X, Y - R * 0.42, R, 0.8 * k, { nhuom: 0.2 });
        }
      },
    });
    for (let i = 0; i < 8; i++) {
      const [X, Y] = vongTron(x, y, 74, (i * 3) % 8, 8, a);
      later(0.1 + i * 0.12, () => nui(X, Y, 36, 0.26, 1.25 + 0.04 * n, () => {}));
    }
    later(1.4, () =>
      nui(x, y, 104, 0.5, 7 + 0.26 * n, () => {
        screenFlash(c, 0.3);
        ketHe(el, 'quyen', x, y, a, 70);
        addSeal('quyen', x, y);
      }),
    );
  },

  // chín mặt trời xếp thành cung trên trời, rơi lần lượt, chiếc cuối nuốt hết ánh sáng của tám chiếc kia
  cung_cuunhat(el, c, a, T) {
    ensureSeals('cung', 3, T);
    const n = sealCount('cung');
    const { x, y } = T;
    playSound('portal', 0.9, 0.6);
    haSangCanh(3.2, 1.3);
    const cho = (i: number): [number, number] => {
      const z = -Math.PI + ((i + 0.5) / 9) * Math.PI;
      return [x + Math.cos(z) * 132, y - 74 + Math.sin(z) * 78];
    };
    const roi = (i: number) => (i == 8 ? 2.15 : 0.7 + i * 0.16);
    for (let i = 0; i < 9; i++) {
      const [sx, sy] = cho(i);
      const cuoi = i == 8;
      const [X, Y] = cuoi ? [x, y] : raiDeu(x, y, 78, (i * 3) % 8, 8, a);
      const R = cuoi ? 98 : 40;
      const L = roi(i) + (cuoi ? 0.4 : 0.24);
      addFx({
        l: L,
        draw() {
          const t = this.t;
          const k = clamp((t - i * 0.06) * 5, 0, 1);
          const u = clamp((t - roi(i)) / (L - roi(i)), 0, 1) ** 2;
          // chiếc cuối trôi về đỉnh trời và lớn dần
          const v = cuoi ? muot(clamp((t - 1.5) / 0.6, 0, 1)) : 0;
          const bx = sx + (x - sx) * v;
          const by = sy + (y - 170 - sy) * v;
          veAnh(OAnh.NHAT, el, bx + (X - bx) * u, by + (Y - 10 - by) * u, 22 + 46 * v + 12 * u, k, {
            rot: t + i,
            nhuom: 0.1,
            sang: 1.1 + v * 0.4,
          });
          if (u > 0) {
            net.tia(bx, by, Math.hypot(X - bx, Y - by) * u, cuoi ? 60 : 22, Math.atan2(Y - by, X - bx), 0.3, { el, alpha: 0.7 });
          }
          gfx.light(bx + (X - bx) * u, by + (Y - by) * u, cuoi ? 260 : 100, c, 0.8 * k);
        },
        end() {
          noLon(X, Y, R, el, cuoi ? 5.8 + 0.24 * n : 1.15 + 0.04 * n, {
            stun: cuoi ? 0.9 : 0.15,
            rung: cuoi ? 18 : 5,
            khung: cuoi ? 0.12 : 0.02,
            cot: cuoi ? 260 : 70,
            nut: cuoi || i % 2 == 0,
            anh: cuoi ? OAnh.NHAT : undefined,
          });
          if (cuoi) {
            screenFlash('#fff2c8', 0.38);
            ketHe(el, 'cung', x, y, a, 70);
            addSeal('cung', x, y);
          }
        },
      });
    }
  },

  // thanh long, bạch hổ, chu tước, huyền vũ từ bốn phương lao vào giữa trận bát quái
  truong_tutuong(el, c, a, T) {
    ensureSeals('truong', 3, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const L = 2.3;
    playSound('portal', 0.7, 0.6);
    haSangCanh(3.2, 1.3);
    addFx({
      lay: 0,
      l: L + 0.2,
      draw() {
        const k = hien(this.t, L + 0.2, 0.3, 0.3);
        veTran(x, y, 104, el, k, this.t, 3);
        veAnh(OAnh.BAT_QUAI, el, x, y, 92 * muot(clamp(this.t / 0.5, 0, 1)), 0.85 * k, {
          det: 0.66,
          rot: this.t * 0.8,
          nhuom: 0.25,
          sang: 1.1,
        });
      },
    });
    const THU = [
      [OAnh.RONG_SET, 'moc', 1, 0],
      [OAnh.BACH_HO, 'kim', -1, 0],
      [OAnh.PHUONG, 'hoa', 0, 1],
      [OAnh.HUYEN_QUY, 'thuy', 0, -1],
    ] as const;
    THU.forEach(([o, he, dx, dy], i) => {
      const sx = x + dx * 150;
      const sy = y + dy * 104;
      // hiện hình ở bốn phương trước, rồi mới lao vào
      addFx({
        l: 0.5 + i * 0.3,
        draw() {
          const k = clamp(this.t * 4, 0, 1);
          veThu(o, he, sx, sy - 24, 54, Math.atan2(-dy, -dx || 0.001), k, 0.15);
          net.cot(sx, sy + 6, 50, 130, 0.3, { el: he, alpha: 0.6 * k });
          gfx.light(sx, sy, 130, ELEMENTS[he].c, k);
        },
        end() {
          playSound('swing', 0.5 + i * 0.1, 0.65);
          bay(
            0.46,
            (u) => [sx + (x - sx) * u * u * 1.12, sy + (y - sy) * u * u * 1.12, Math.atan2((y - sy) * 0.8, x - sx || 0.001)],
            48,
            1.5 + 0.05 * n,
            he,
            { stun: 0.35, keo: true },
            (X, Y, z, k) => {
              if (net.bat()) {
                net.cau(X, Y - 10, 38, z, { el: he, alpha: 0.8 * k, duoi: 3.2 });
              }
              veThu(o, he, X, Y - 22, 66, z, k, 0.12);
            },
            (X, Y) => {
              burstFx(X, Y, 44, he, 1.5);
              shakeScreen(8);
            },
          );
        },
      });
    });
    later(L, () => {
      screenFlash('#ffffff', 0.34);
      noLon(x, y, 102, el, 6 + 0.25 * n, { stun: 0.9, cot: 260, rung: 18, khung: 0.12, anh: OAnh.BAT_QUAI });
      THU.forEach(([, he, dx, dy], i) =>
        later(0.06 * i, () =>
          addFx({
            l: 0.7,
            draw() {
              net.cot(x + dx * 44, y + dy * 30, 46, 210, this.t / 0.7, { el: he, manh: 1.4 });
            },
          }),
        ),
      );
      ketHe(el, 'truong', x, y, a, 70);
      addSeal('truong', x, y);
    });
  },

  // kỳ lân phi nước đại ba lượt ngang qua trận, mỗi vó để lại một đóa sen lửa, lượt cuối dậm nát mặt đất
  chung_kylan(el, c, a, T) {
    const { x, y } = T;
    playSound('portal', 0.8, 0.6);
    haSangCanh(3);
    for (let i = 0; i < 3; i++) {
      const z = a + (i % 2 ? Math.PI : 0) + (i - 1) * 0.34;
      later(0.15 + i * 0.52, () => {
        playSound('swing', 0.45 + i * 0.08, 0.65);
        let sen = 0;
        bay(
          0.56,
          (u) => [
            x + Math.cos(z) * 155 * (2 * u - 1),
            y + Math.sin(z) * 105 * (2 * u - 1),
            Math.atan2(Math.sin(z) * 0.68, Math.cos(z)),
          ],
          42,
          2,
          el,
          { stun: 0.25, knock: 24 },
          (X, Y, r, k, t) => {
            const nhun = Math.abs(Math.sin(t * 17)) * 9;
            if (net.bat()) {
              net.tia(X - Math.cos(r) * 90, Y - 12 - Math.sin(r) * 90, 96, 54, r, 0.32, { el, alpha: 0.75 * k });
            }
            veThu(OAnh.KY_LAN, el, X, Y - 26 - nhun, 62, r, k, 0.12);
            if (t > sen) {
              sen = t + 0.11;
              addFx({
                lay: 0,
                l: 1.1,
                draw() {
                  const v = this.t / 1.1;
                  veAnh(OAnh.SEN, el, X, Y, 17 * Math.min(1, this.t * 7), 1 - v, {
                    det: 0.7,
                    nhuom: 0.25,
                    seed: (X * 0.01 + 5) % 1,
                  });
                },
              });
              net.hat({ x: X, y: Y, el, loai: LoaiHat.DOM, soLuong: 5, tocDo: 80, co: 4, doi: 0.8, bayLen: 50 });
            }
          },
        );
      });
    }
    later(1.85, () =>
      giang(
        x,
        y,
        92,
        el,
        { t: 0.42, h: 190 },
        (X, Y, k, u) => veThu(OAnh.KY_LAN, el, X, Y - 40, 84 + 14 * u, a, k, 0.1),
        () => {
          screenFlash(c, 0.28);
          noLon(x, y, 94, el, 5.6, { stun: 0.9, cot: 220, rung: 17, khung: 0.11, anh: OAnh.SEN });
          const w = heldWeapon();
          ketHe(el, w == 'tay' ? 'kiem' : w, x, y, a, 66);
        },
      ),
    );
  },
};
