// Bảy vũ kỹ Linh cấp, đỉnh của thang phẩm cấp (T56 đợt 2, T74): núi đặc nặng, tinh vân và cửu nhật trọn khung, tứ tượng sắc nét.
import type { SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { nutDat, ranhDat } from '../combat/hu-anh';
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
  bongMem,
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

export const SACH_LINH: Record<string, SkillCast> = {
  // tinh vân mở trọn trong khung trời, muôn sao dồn lại kết thành thanh kiếm sao rơi xuống
  kiem_sao(el, c, a, T) {
    ensureSeals('kiem', 3, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 1.7;
    const CAO = 62;
    playSound('portal', 0.5, 0.7);
    haSangCanh(2.15, 1.5);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.34, 0.22);
        const pop = quaDa(clamp(t / 0.36, 0, 1));
        const thu = 1 - muot(clamp((t - 1.2) / 0.5, 0, 1)) * 0.68;
        veAnhDac(OAnh.TINH_VAN, el, x, y - CAO, 86 * thu * pop, k, {
          rot: t * (1 + t * 1.5),
          det: 0.5,
          nhuom: 0.06,
          sang: 1.32,
          nen: 0.64,
        });
        for (let i = 0; i < 18; i++) {
          const v = (t * 0.8 + i * 0.31) % 1;
          const z = i * 2.4 + t * 2;
          const r = 112 * (1 - v);
          gfx.glow(
            x + Math.cos(z) * r,
            y - CAO + Math.sin(z) * r * 0.48,
            3.8 + (i % 3) * 1.8,
            i % 2 ? '#ffffff' : c,
            (net.bat() ? 1 : 0.45) * v * k,
          );
        }
        veTran(x, y, 88, el, k, t, 3, 0.3);
        gfx.light(x, y - 48, 250, c, k);
      },
    });
    later(L, () =>
      giang(
        x,
        y,
        96,
        el,
        { t: 0.4, h: 118, tran: false },
        (X, Y, k, u) => {
          veBinh('kiem', el, X, Y - 76, Math.PI / 2, 205 + 22 * u, k, 2.2);
          if (net.bat()) {
            net.tia(X, Y - 180, 185, 68, Math.PI / 2, 0.28, { el: 'trang', alpha: 0.62 * k, day: 1.6 });
          }
          veAnh(OAnh.KIEM_KHI, el, X, Y - 20, 74, 0.85 * k, { rot: Math.PI / 2, nhuom: 0.1, sang: 1.3 });
        },
        () => {
          screenFlash('#ffffff', net.bat() ? 0.4 : 0.14);
          noLon(x, y, 100, el, 8.4 + 0.3 * n, {
            stun: 0.9,
            cot: 260,
            rung: 18,
            khung: 0.12,
            anh: OAnh.TINH_VAN,
            nhuomAnh: 0.08,
            tieng: 0.6,
          });
          ketHe(el, 'kiem', x, y, a, 70);
          addSeal('kiem', x, y);
          addFx({
            l: 1.1,
            draw() {
              veBinh('kiem', el, x, y - 70, Math.PI / 2, 220, clamp((1.1 - this.t) / 0.48, 0, 1), 1.65);
            },
          });
          muaRoi(
            10,
            0.9,
            (i) => vongTron(x, y, 46 + (i % 3) * 26, i, 10, a),
            30,
            0.5,
            el,
            { t: 0.3, h: 128, nghieng: 0.4, no: 22 },
            (X, Y, k) => {
              if (net.bat()) {
                net.cau(X, Y, 11, Math.atan2(1, 0.4), { el, alpha: k, duoi: 3.4 });
              } else {
                gfx.line(1, c, X - 12, Y - 30, X, Y, 4, 0.72 * k);
                gfx.line(1, '#ffffff', X - 8, Y - 20, X, Y, 1.8, 0.75 * k);
              }
            },
          );
        },
      ),
    );
  },

  // biển máu dâng ngập chân, ma thần sắc nét và quỷ thủ vươn lên giữ quái, năm lưỡi đao từ đáy biển đâm ngược
  dao_huyethai(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const n = sealCount('dao');
    const { x, y } = T;
    const L = 2.2;
    playSound('magic_cast', 0.4, 0.7);
    haSangCanh(2.15, 1.35);
    phapTuong(OAnh.MA_THAN, el, 1.5, 68, 52, 0.06, 0.58);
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
        const R = 96 * quaDa(clamp(t / 0.4, 0, 1));
        bongMem(X, Y + 2, R * 1.08, 0.58 * k, 0.64);
        if (net.bat()) {
          net.khoi(X, Y + 2, R * 0.96, 0.35, { el: 'huyet', alpha: 0.46 * k });
          for (let i = 0; i < 2; i++) {
            const v = (t * 0.75 + i * 0.5) % 1;
            net.song(X, Y, R * v + 10, 0.35, { el: 'huyet', alpha: 0.58 * k * (1 - v) });
          }
        } else {
          for (let i = 0; i < 2; i++) {
            const v = (t * 0.75 + i * 0.5) % 1;
            const rr = R * v + 10;
            gfx.ring(0, '#b81a38', X, Y, rr, rr * 0.64, 2, 0.52 * k * (1 - v));
          }
        }
        veTran(X, Y, R, el, k, t, 2, 0.26);
      },
      () => {
        noLon(x, y, 98, el, 4.9 + 0.22 * n, {
          stun: 0.6,
          hut: 0.05,
          rung: 16,
          khung: 0.1,
          cot: 165,
          anh: OAnh.DUNG_NHAM,
          nhuomAnh: 0.35,
          dat: 'mau',
        });
        ketHe(el, 'dao', x, y, a, 66);
        addSeal('dao', x, y);
      },
    );
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.32, 0.34);
        for (let i = 0; i < 6; i++) {
          const [X, Y] = vongTron(x, y, 30 + (i % 2) * 34, i, 6, 0.4);
          const len = quaDa(clamp((this.t - i * 0.07) / 0.26, 0, 1));
          if (len <= 0.02) {
            continue;
          }
          veAnhDac(OAnh.QUY_THU, 'huyet', X, Y - 14 * Math.min(1, len) + 3 * Math.sin(this.t * 5 + i), 32 * len, 0.94 * k, {
            nhuom: 0.08,
            sang: 1.28,
            nen: 0.54,
            tuoi: tuoi(this.t, L, 0.35),
            seed: 0.15 * i,
            lat: i % 2 == 1,
          });
        }
      },
    });
    for (let i = 0; i < 5; i++) {
      const [X, Y] = i ? vongTron(x, y, 52, i, 4, 0.8) : [x, y];
      later(1.25 + i * 0.18, () => {
        addFx({
          l: 0.62,
          draw() {
            const u = quaDa(clamp(this.t / 0.16, 0, 1));
            const fade = clamp((0.62 - this.t) / 0.28, 0, 1);
            veAnh(OAnh.DUNG_NHAM, 'huyet', X, Y - 8, 36 * Math.min(1.1, u), 0.85 * fade, {
              nhuom: 0.4,
              sang: 1.2,
              nen: 0.35,
            });
            veBinh('dao', el, X, Y - 42 * Math.min(1.06, u), -Math.PI / 2, 114 * Math.min(1.06, u), fade, 1.7);
            if (net.bat()) {
              net.cot(X, Y + 4, 34, 124, this.t / 0.62, { el: 'huyet', el2: el, manh: 1.25 });
            }
          },
        });
        hitArea(X, Y, 38, 1.2, el, { sk: 1, stun: 0.25, lifesteal: 0.03 });
        shakeScreen(6);
        playSound('slash', 0.6 + i * 0.08, 0.5);
      });
    }
  },

  // hồn rồng cổ đại sắc nét lượn một vòng quanh bầy quái rồi ba lần bổ xuyên qua tâm
  thuong_co(el, c, a, T) {
    ensureSeals('thuong', 2, T);
    const n = sealCount('thuong');
    const { x, y } = T;
    playSound('portal', 0.5, 0.6);
    haSangCanh(2.15, 1.35);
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
            for (let j = 12; j > 0; j--) {
              const v = u - j * 0.02;
              if (v > 0) {
                const [bx, by, bz] = cho(v);
                net.cau(bx, by - 10, 21 - j * 1.1, bz, { el, alpha: (0.95 - j * 0.06) * k, duoi: 1.8, seed: j * 0.06 });
              }
            }
          }
          veThu(OAnh.RONG_SET, el, X, Y - 18, 76, z, k, el === 'loi' ? 0.08 : 0.24, 0.52);
          veBinh('thuong', el, X + Math.cos(z) * 44, Y - 12 + Math.sin(z) * 44, z, 94, k, 1.6);
        },
        het,
      );
    addFx({
      lay: 0,
      l: 2.2,
      draw() {
        veTran(x, y, 94, el, hien(this.t, 2.2), this.t, 3, 0.3);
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
        ranhDat(x - Math.cos(z) * 70, y - Math.sin(z) * 48, z, el, 1.25, 1.5);
        rong(
          (u) => [
            x + Math.cos(z) * 145 * (2 * u - 1),
            y + Math.sin(z) * 100 * (2 * u - 1),
            Math.atan2(Math.sin(z) * 0.68, Math.cos(z)),
          ],
          0.42,
          44,
          2 + 0.08 * n,
          1,
        );
        later(0.2, () => {
          burstFx(x, y, 44, el, 1.5);
          if (net.bat()) {
            addFx({
              l: 0.34,
              draw() {
                const u = this.t / 0.34;
                veAnh(OAnh.KIEM_KHI, el, x, y - 12, 72, 0.9 * (1 - u), { rot: z, nhuom: 0.14, sang: 1.28 });
              },
            });
          }
          shakeScreen(8);
        });
      });
    }
    later(2.5, () => {
      screenFlash(c, net.bat() ? 0.26 : 0.14);
      noLon(x, y, 94, el, 4.9 + 0.22 * n, {
        stun: 0.8,
        cot: 235,
        rung: 17,
        khung: 0.11,
        anh: OAnh.RONG_SET,
        nhuomAnh: 0.14,
      });
      ketHe(el, 'thuong', x, y, a, 66);
      addSeal('thuong', x, y);
    });
  },

  // tám ngọn núi đặc nặng trồi từ đất lên nhốt bầy quái kèm đất đá văng và bóng tối, ngọn thứ chín giáng xuống giữa
  quyen_son(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const p = game.p;
    const n = sealCount('quyen');
    const { x, y } = T;
    p.swing = { t: 0, d: 0.6, a, fr: [5, 6, 7, 7], jump: 0.6 };
    playSound('magic_cast', 0.4, 0.7);
    haSangCanh(2.15, 1.3);
    const NUI: [x: number, y: number, R: number, moc: number][] = [];
    const veNuiDac = (X: number, Y: number, R: number, tyLe: number, alpha: number) => {
      const r = R * tyLe;
      // bóng mềm mờ dần ra mép dưới chân núi thay hình bầu dục đen cứng
      bongMem(X, Y + 4, r * 1.06, 0.66 * alpha, 0.5);
      if (net.bat()) {
        net.toiNen(X, Y - r * 0.28, r * 1.04, 0.34, 0.74 * alpha);
        net.khoi(X, Y + 4, r * 0.85, 0.35, { el: 'bui', alpha: 0.62 * alpha });
      }
      veAnh(OAnh.NUI, el, X, Y - r * 0.42, r, alpha, { nhuom: 0.05, sang: 1.35, nen: 0 });
    };
    // tám ngọn núi vòng ngoài trồi lên từ lòng đất, giữ đúng thời điểm trúng đòn như cũ
    for (let i = 0; i < 8; i++) {
      const [X, Y] = vongTron(x, y, 74, (i * 3) % 8, 8, a);
      const R = 42;
      later(0.1 + i * 0.12, () => {
        // báo nứt đất và bụi bốc lên rồi núi trồi lên đặc khối
        nutDat(X, Y, R * 0.95, 'tho', 1.7);
        addFx({
          l: 0.26,
          draw() {
            const u = this.t / 0.26;
            const troi = quaDa(u);
            veNuiDac(X, Y + (1 - Math.min(1, troi)) * 28, R, 0.35 + 0.65 * troi, 1);
          },
          end() {
            noLon(X, Y, 36, el, 1.25 + 0.04 * n, { stun: 0.35, rung: 6, khung: 0.02, dat: 'dat' });
            if (net.bat()) {
              net.hat({ x: X, y: Y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 16, tocDo: 185, co: 5.2, doi: 0.7, bayLen: 105 });
            }
            NUI.push([X, Y, R, 0]);
          },
        });
      });
    }
    // giữ các ngọn núi đặc nặng đứng vững rồi sụp tan chậm về cuối
    addFx({
      l: 2.65,
      draw() {
        const k = clamp((2.65 - this.t) / 0.55, 0, 1);
        for (const [X, Y, R] of NUI) {
          veNuiDac(X, Y, R, 1, k);
        }
      },
    });
    // ngọn núi thứ chín khổng lồ giáng xuống tâm trận
    later(1.4, () =>
      giang(
        x,
        y,
        104,
        el,
        { t: 0.5, h: 108, tran: false },
        (bx, by, k, u) => veNuiDac(bx, by, 98, 0.85 + 0.2 * u, k),
        () => {
          noLon(x, y, 104, el, 7 + 0.26 * n, { stun: 1.1, rung: 18, khung: 0.12, dat: 'dat' });
          if (net.bat()) {
            net.hat({ x, y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 32, tocDo: 245, co: 6, doi: 0.85, bayLen: 145 });
          }
          NUI.push([x, y, 104, 0]);
          screenFlash(c, net.bat() ? 0.3 : 0.14);
          ketHe(el, 'quyen', x, y, a, 70);
          addSeal('quyen', x, y);
        },
      ),
    );
  },

  // chín mặt trời xếp thành cung trọn trong khung trời, rơi lần lượt, chiếc cuối gom hết ánh sáng bùng cháy
  cung_cuunhat(el, c, a, T) {
    ensureSeals('cung', 3, T);
    const n = sealCount('cung');
    const { x, y } = T;
    playSound('portal', 0.9, 0.6);
    haSangCanh(2.2, 1.3);
    const cho = (i: number): [number, number] => {
      const z = -Math.PI + ((i + 0.5) / 9) * Math.PI;
      return [x + Math.cos(z) * 116, y - 48 + Math.sin(z) * 44];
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
          const pop = quaDa(clamp((t - i * 0.05) / 0.22, 0, 1));
          const k = clamp((t - i * 0.05) * 5, 0, 1);
          const u = clamp((t - roi(i)) / (L - roi(i)), 0, 1) ** 2.2;
          const v = cuoi ? muot(clamp((t - 1.5) / 0.6, 0, 1)) : 0;
          const bx = sx + (x - sx) * v;
          const by = sy + (y - 74 - sy) * v;
          const curX = bx + (X - bx) * u;
          const curY = by + (Y - 10 - by) * u;
          veAnhDac(OAnh.NHAT, el, curX, curY, (22 + 38 * v + 12 * u) * Math.min(1.12, pop), k, {
            rot: t + i,
            nhuom: 0.06,
            sang: 1.2 + v * 0.35,
            nen: 0.44,
          });
          if (u > 0 && net.bat()) {
            net.tia(bx, by, Math.hypot(X - bx, Y - by) * u, cuoi ? 56 : 22, Math.atan2(Y - by, X - bx), 0.3, {
              el,
              alpha: 0.75,
            });
          }
          gfx.light(curX, curY, cuoi ? 240 : 100, c, 0.8 * k);
        },
        end() {
          noLon(X, Y, R, el, cuoi ? 5.8 + 0.24 * n : 1.15 + 0.04 * n, {
            stun: cuoi ? 0.9 : 0.15,
            rung: cuoi ? 18 : 5,
            khung: cuoi ? 0.12 : 0.02,
            cot: cuoi ? 245 : 70,
            nut: cuoi || i % 2 == 0,
            dat: 'chay',
            anh: cuoi ? OAnh.DUNG_NHAM : undefined,
            nhuomAnh: 0.08,
          });
          if (cuoi) {
            screenFlash('#fff2c8', net.bat() ? 0.38 : 0.14);
            ketHe(el, 'cung', x, y, a, 70);
            addSeal('cung', x, y);
          }
        },
      });
    }
  },

  // thanh long, bạch hổ, chu tước, huyền vũ hiện trọn bốn phương lao vào giữa trận bát quái rồi cùng nổ
  truong_tutuong(el, c, a, T) {
    ensureSeals('truong', 3, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const L = 2.2;
    playSound('portal', 0.7, 0.6);
    haSangCanh(2.2, 1.3);
    addFx({
      lay: 0,
      l: L + 0.2,
      draw() {
        const k = hien(this.t, L + 0.2, 0.26, 0.34);
        veAnhDac(OAnh.BAT_QUAI, el, x, y, 92 * quaDa(clamp(this.t / 0.4, 0, 1)), 0.9 * k, {
          det: 0.66,
          rot: this.t * 0.8,
          nhuom: 0.08,
          sang: 1.24,
          nen: 0.52,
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
      const sx = x + dx * 114;
      const sy = y + dy * 72;
      addFx({
        l: 0.48 + i * 0.28,
        draw() {
          const pop = quaDa(clamp(this.t / 0.22, 0, 1));
          const k = clamp(this.t * 4.5, 0, 1);
          veThu(o, he, sx, sy - 20, 56 * pop, Math.atan2(-dy, -dx || 0.001), k, o === OAnh.RONG_SET ? 0.32 : 0.08, 0.5);
          if (net.bat()) {
            net.cot(sx, sy + 6, 46, 118, 0.3, { el: he, alpha: 0.55 * k });
          }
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
                net.cau(X, Y - 10, 34, z, { el: he, alpha: 0.8 * k, duoi: 3.0 });
              }
              veThu(o, he, X, Y - 20, 68, z, k, o === OAnh.RONG_SET ? 0.28 : 0.06, 0.52);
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
      screenFlash('#ffffff', net.bat() ? 0.34 : 0.14);
      noLon(x, y, 102, el, 6 + 0.25 * n, {
        stun: 0.9,
        cot: 250,
        rung: 18,
        khung: 0.12,
        anh: OAnh.BAT_QUAI,
        nhuomAnh: 0.08,
      });
      THU.forEach(([, he, dx, dy], i) =>
        later(0.06 * i, () =>
          addFx({
            l: 0.7,
            draw() {
              if (net.bat()) {
                net.cot(x + dx * 44, y + dy * 30, 46, 200, this.t / 0.7, { el: he, manh: 1.4 });
              }
            },
          }),
        ),
      );
      ketHe(el, 'truong', x, y, a, 70);
      addSeal('truong', x, y);
    });
  },

  // kỳ lân sắc nét phi nước đại ba lượt ngang trận, mỗi vó nở một đóa sen rực, lượt cuối dậm nát mặt đất
  chung_kylan(el, c, a, T) {
    const { x, y } = T;
    playSound('portal', 0.8, 0.6);
    haSangCanh(2.2);
    for (let i = 0; i < 3; i++) {
      const z = a + (i % 2 ? Math.PI : 0) + (i - 1) * 0.34;
      later(0.15 + i * 0.52, () => {
        playSound('swing', 0.45 + i * 0.08, 0.65);
        let sen = 0;
        bay(
          0.56,
          (u) => [
            x + Math.cos(z) * 148 * (2 * u - 1),
            y + Math.sin(z) * 100 * (2 * u - 1),
            Math.atan2(Math.sin(z) * 0.68, Math.cos(z)),
          ],
          42,
          2,
          el,
          { stun: 0.25, knock: 24 },
          (X, Y, r, k, t) => {
            const nhun = Math.abs(Math.sin(t * 17)) * 9;
            if (net.bat()) {
              net.tia(X - Math.cos(r) * 84, Y - 12 - Math.sin(r) * 84, 92, 50, r, 0.32, { el, alpha: 0.72 * k });
            }
            veThu(OAnh.KY_LAN, el, X, Y - 24 - nhun, 68, r, k, 0.06, 0.62);
            if (t > sen) {
              sen = t + 0.11;
              const sx = X;
              const sy = Y;
              addFx({
                lay: 0,
                l: 1.3,
                draw() {
                  const v = this.t / 1.3;
                  const pop = quaDa(clamp(this.t / 0.18, 0, 1));
                  veAnhDac(OAnh.SEN, el, sx, sy, 24 * pop, 0.92 * (1 - v), {
                    det: 0.7,
                    nhuom: 0.14,
                    sang: 1.22,
                    nen: 0.36,
                    seed: (sx * 0.01 + 5) % 1,
                  });
                },
              });
              if (net.bat()) {
                net.hat({ x: X, y: Y, el, loai: LoaiHat.DOM, soLuong: 5, tocDo: 85, co: 4.2, doi: 0.85, bayLen: 52 });
              }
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
        { t: 0.42, h: 104, tran: false },
        (X, Y, k, u) => veThu(OAnh.KY_LAN, el, X, Y - 34, (84 + 14 * u) * quaDa(clamp(u * 3, 0, 1)), a, k, 0.06, 0.68),
        () => {
          screenFlash(c, net.bat() ? 0.28 : 0.14);
          noLon(x, y, 94, el, 5.6, {
            stun: 0.9,
            cot: 220,
            rung: 17,
            khung: 0.11,
            anh: OAnh.SEN,
            nhuomAnh: 0.12,
          });
          const w = heldWeapon();
          ketHe(el, w == 'tay' ? 'kiem' : w, x, y, a, 66);
        },
      ),
    );
  },
};
