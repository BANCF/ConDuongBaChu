// Tám vũ kỹ Địa cấp cho kiếm, đao, thương, quyền (T56 đợt 2, T74): dựng lại hình lớn rõ nét, dấu đất và nhịp ra chiêu.
import type { Foe, SkillCast } from '../types';
import { burstFx, slashFx } from '../combat/fx';
import { nutDat, ranhDat } from '../combat/hu-anh';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import {
  bay,
  dauDat,
  giang,
  hien,
  ketHe,
  muot,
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
import { danhMoi, trongDai } from './tran-phai-chung';

export const SACH_DIA: Record<string, SkillCast> = {
  // ===== KIẾM =====
  // từng hàng kiếm trồi khỏi đất như sóng biển, kiếm khí cuộn tới chỗ quái rồi cùng cắm xuống
  kiem_hai(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 7, 7] };
    playSound('slash', 0.5, 0.6);
    const { x, y } = T;
    const x0 = p.x;
    const y0 = p.y;
    const XA = clamp(dist(p, T) + 40, 120, 230);
    const HANG = 7;
    const luoi: [x: number, y: number, luc: number][] = [];
    for (let h = 0; h < HANG; h++) {
      const d = 26 + (h * (XA - 26)) / (HANG - 1);
      const m = 3 + (h >> 1);
      for (let i = 0; i < m; i++) {
        const s = (i - (m - 1) / 2) * 17;
        luoi.push([
          x0 + Math.cos(a) * d - Math.sin(a) * s,
          y0 + Math.sin(a) * d + Math.cos(a) * s * 0.8,
          h * 0.075 + Math.abs(s) * 0.001,
        ]);
      }
    }
    const lan: [Set<Foe>, Set<Foe>] = [new Set(), new Set()];
    const DAM = 1.02;
    const L = 1.3;
    haSangCanh(L + 0.3);
    ranhDat(x0 + Math.cos(a) * 20, y0 + Math.sin(a) * 20, a, el, 1.1, 1.5);
    addFx({
      l: L,
      up() {
        const d = clamp(this.t / (HANG * 0.075), 0, 1) * XA;
        danhMoi(trongDai(x0, y0, a, d, 38), lan[0], 1.5 + 0.06 * n, el, { a, stun: 0.2 });
        if (this.t > 0.6) {
          danhMoi(trongDai(x0, y0, a, XA, 38), lan[1], 1.1, el, { a });
        }
      },
      draw() {
        const t = this.t;
        const bo = clamp((t - DAM) / (L - DAM), 0, 1);
        const nang = muot(clamp((t - 0.72) / 0.3, 0, 1));
        const songD = clamp(t / 0.65, 0, 1) * XA;
        // làn kiếm khí cuộn tràn theo đầu sóng kiếm
        if (t < 0.95) {
          const sx = x0 + Math.cos(a) * songD;
          const sy = y0 + Math.sin(a) * songD;
          veAnh(OAnh.KIEM_KHI, el, sx, sy - 16, 62 * quaDa(clamp(t / 0.24, 0, 1)), 0.88 * hien(t, 0.95, 0.1, 0.25), {
            rot: a,
            nhuom: 0.18,
            sang: 1.25,
            nen: 0.38,
          });
        }
        for (const [X, Y, luc] of luoi) {
          const u = clamp((t - luc) / 0.12, 0, 1);
          if (!u) {
            continue;
          }
          const pop = quaDa(u);
          const hx = X + (x - X) * bo * bo;
          const hy = Y - 12 * pop - nang * 54 * (1 - bo) + (y - Y) * bo * bo;
          const rot = -Math.PI / 2 + nang * (Math.PI - 0.4 * Math.sign(X - x || 1)) * (1 - bo) + bo * (Math.PI + 0.001);
          if (net.bat() && t - luc < 0.32) {
            net.cot(X, Y + 3, 12, 44, (t - luc) / 0.32, { el, manh: 0.95 });
          }
          veBinh('kiem', el, hx, hy, rot, 36 * Math.min(1.1, pop), 1 - bo * 0.25, 1.15);
        }
        gfx.light(x, y, 160, c, 0.7 * hien(t, L));
      },
      end() {
        noLon(x, y, 62, el, 3.1 + 0.14 * n, { stun: 0.4, cot: 155, anh: OAnh.KIEM_KHI, nhuomAnh: 0.16 });
        ketHe(el, 'kiem', x, y, a);
        addSeal('kiem', x, y);
      },
    });
    for (let h = 0; h < HANG; h++) {
      later(h * 0.075, () => shakeScreen(2 + h * 0.6));
    }
  },

  // đài sen nở dưới chân bầy quái, mười hai lưỡi kiếm làm cánh xoay tít rồi bung ra bốn phía
  kiem_sen(el, c, a, T) {
    ensureSeals('kiem', 2, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 1.9;
    const R = 60;
    playSound('portal', 1.1, 0.5);
    haSangCanh(L);
    vung(
      x,
      y,
      R,
      L,
      7,
      0.62 + 0.03 * n,
      el,
      { keo: true, lay: 1 },
      (X, Y, k, t) => {
        const no = quaDa(clamp(t / 0.34, 0, 1));
        veTran(X, Y, R * (0.8 + 0.26 * Math.min(1, no)), el, k, t, 2, 0.42);
        veAnhDac(OAnh.SEN, el, X, Y - 12, 54 * no + 3.5 * Math.sin(t * 5), 0.96 * k, {
          det: 0.86,
          nhuom: 0.14,
          sang: 1.22,
          nen: 0.44,
          tuoi: tuoi(t, L, 0.35),
        });
        for (let i = 0; i < 12; i++) {
          const z = (i * TAU) / 12 + t * (2.4 + t * 1.8);
          const r = R * (0.52 + 0.48 * Math.min(1.06, no));
          veBinh('kiem', el, X + Math.cos(z) * r, Y - 9 + Math.sin(z) * r * 0.68, z + 1.35, 32 * Math.min(1.05, no), k, 1.1);
        }
        if (net.bat()) {
          net.chem(X, Y - 8, R * 1.14, t * 7, 0.3 + 0.2 * Math.sin(t * 9), { el, alpha: 0.62 * k, cung: 3.4 });
        }
      },
      () => {
        noLon(x, y, 66, el, 2.9 + 0.14 * n, { stun: 0.3, knock: 60, anh: OAnh.SEN, nhuomAnh: 0.12 });
        ketHe(el, 'kiem', x, y, a);
        for (let i = 0; i < 12; i++) {
          const z = (i * TAU) / 12;
          bay(
            0.34,
            (u) => [
              x + Math.cos(z) * (24 + 118 * u),
              y + Math.sin(z) * (24 + 118 * u) * 0.68,
              Math.atan2(Math.sin(z) * 0.68, Math.cos(z)),
            ],
            15,
            0.7,
            el,
            {},
            (X, Y, r, k) => veBinh('kiem', el, X, Y - 8, r, 36, k, 1.2),
          );
        }
        playSound('slash', 1.3, 0.5);
        addSeal('kiem', x, y);
      },
    );
  },

  // ===== ĐAO =====
  // chém ra một con rồng dữ lượn qua bầy quái, ngoạm kéo theo rồi nổ ở cuối đường
  dao_nolong(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 8, 8], jump: 0.5 };
    playSound('swing', 0.5, 0.6);
    slashFx(a, 78, 1, el, 2.4);
    const x0 = p.x;
    const y0 = p.y - 6;
    // vệt đao mở chiêu nổi bật trước khi rồng lao ra
    addFx({
      l: 0.36,
      draw() {
        const u = this.t / 0.36;
        veAnh(OAnh.CHEM_VANG, el, x0 + Math.cos(a) * 32, y0 + Math.sin(a) * 32, 60 * quaDa(clamp(u * 2.4, 0, 1)), 1 - u, {
          rot: a,
          nhuom: 0.2,
          sang: 1.25,
          nen: 0.35,
        });
      },
    });
    const LEN = clamp(dist(p, T) + 46, 130, 250);
    const L = 0.85;
    const cho = (u: number): [number, number, number] => {
      const d = 14 + LEN * u;
      const w = Math.sin(u * 9) * 20 * (1 - u * 0.5);
      const dw = Math.cos(u * 9) * 0.7 * (1 - u * 0.5);
      return [x0 + Math.cos(a) * d - Math.sin(a) * w, y0 + Math.sin(a) * d + Math.cos(a) * w * 0.8, a + dw];
    };
    later(0.14, () => {
      playSound('explosion', 1.4, 0.4);
      haSangCanh(L + 0.3);
      ranhDat(x0 + Math.cos(a) * 22, y0 + 6 + Math.sin(a) * 22, a, el, 1.2, 1.5);
      bay(
        L,
        cho,
        34,
        1.55 + 0.07 * n,
        el,
        { toiDa: 2, nhip: 0.24, keo: true, stun: 0.2 },
        (X, Y, r, k, t) => {
          const u = t / L;
          if (net.bat()) {
            net.khoi(X, Y + 2, 28, 0.35, { el: 'khoi', alpha: 0.48 * k });
            for (let j = 8; j > 0; j--) {
              const v = u - j * 0.028;
              if (v > 0) {
                const [bx, by, br] = cho(v);
                net.cau(bx, by - 6, 17 - j * 1.1, br, { el, alpha: (0.95 - j * 0.08) * k, duoi: 2.0, seed: j * 0.1 });
              }
            }
          }
          veThu(OAnh.RONG_SET, el, X, Y - 14, 62 * quaDa(clamp(t / 0.18, 0, 1)), r, k, el === 'loi' ? 0.08 : 0.84, 0.66);
          if (net.bat() && Math.floor(t * 36) % 2 == 0) {
            net.hat({ x: X, y: Y, el, soLuong: 3, tocDo: 85, co: 4.4, doi: 0.55 });
          }
        },
        (X, Y) => {
          noLon(X, Y, 58, el, 3.6 + 0.16 * n, {
            stun: 0.4,
            knock: 50,
            cot: 145,
            anh: el === 'hoa' ? OAnh.DUNG_NHAM : OAnh.RONG_SET,
            nhuomAnh: 0.18,
          });
          ketHe(el, 'dao', X, Y, a);
          addSeal('dao', X, Y, { a });
        },
      );
    });
  },

  // ma thần sắc nét dựng sau lưng vung ba nhát nặng, quỷ thủ đen tím dưới đất bóp giữ bầy quái
  dao_mathan(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    // nhuom rất thấp (0.06) kèm lót tối để giữ trọn nét vẽ sừng tím áo giáp của tranh gốc, bỏ vòng tròn vàng thừa dưới chân
    phapTuong(OAnh.MA_THAN, el, 1.65, 70, 52, 0.06, 0.58, false);
    const { x, y } = T;
    dauDat(x, y, 48, el, 'mau', 1.7);
    addFx({
      l: 1.55,
      lay: 0,
      draw() {
        const k = hien(this.t, 1.55, 0.18, 0.38);
        const len = quaDa(clamp(this.t / 0.24, 0, 1));
        for (let i = 0; i < 3; i++) {
          const [X, Y] = vongTron(x, y, 28, i, 3, 0.5);
          veAnhDac(OAnh.QUY_THU, 'huyet', X, Y - 14 * Math.min(1, len), (33 + 3 * Math.sin(this.t * 6 + i)) * len, 0.96 * k, {
            nhuom: 0.08,
            sang: 1.28,
            nen: 0.56,
            tuoi: tuoi(this.t, 1.55, 0.36),
            seed: 0.2 + i * 0.2,
            lat: i == 1,
          });
        }
      },
    });
    hitArea(x, y, 40, 0.4, el, { sk: 1, stun: 0.9 });
    const nhat = (i: number) => {
      const cuoi = i == 2;
      p.swing = { t: 0, d: 0.3, a, fr: cuoi ? [5, 5, 8, 8] : [5, 6, 7, 8] };
      const qx = p.x + Math.cos(a) * 38;
      const qy = p.y + Math.sin(a) * 38;
      const f = i % 2 ? -1 : 1;
      if (!net.bat()) {
        slashFx(a, 84, f, el, 1.8);
      }
      addFx({
        l: 0.48,
        draw() {
          const u = this.t / 0.48;
          const k = clamp((0.48 - this.t) / 0.24, 0, 1);
          if (net.bat()) {
            net.toiNen(qx + Math.cos(a) * 20, qy - 10 + Math.sin(a) * 20, cuoi ? 84 : 68, u, 0.38 * k);
            net.chem(qx, qy - 12, cuoi ? 104 : 88, a, u, {
              el,
              el2: 'huyet',
              lat: f,
              cung: cuoi ? 2.3 : 2.1,
              day: cuoi ? 2.3 : 1.8,
            });
            net.chem(qx, qy - 12, cuoi ? 78 : 66, a, Math.min(1, u * 1.15), {
              el: 'trang',
              lat: f,
              cung: 2.0,
              alpha: 0.72 * k,
            });
            if (u < 0.16) {
              net.no(qx + Math.cos(a) * 36, qy - 10 + Math.sin(a) * 36, cuoi ? 52 : 36, u / 0.16, {
                el: 'trang',
                alpha: 0.85,
              });
            }
          }
          // dùng kiếm khí sắc lẹm thay CHEM_VANG để không còn vòng tròn vàng thừa trước mặt ma thần
          veAnhDac(OAnh.KIEM_KHI, el, qx + Math.cos(a) * 36, qy - 12 + Math.sin(a) * 36, cuoi ? 88 : 66, 0.92 * k, {
            el2: 'huyet',
            rot: a,
            lat: f < 0,
            nhuom: 0.28,
            sang: 1.3,
            nen: 0.38,
          });
          gfx.light(qx, qy, 165, c, k);
        },
      });
      const list = trongDai(p.x, p.y, a, 112, 58);
      for (const e of list) {
        hitFoe(e, (cuoi ? 3 : 1.75) + 0.08 * n, el, {
          sk: 1,
          a: a + f * 0.5,
          knockback: cuoi ? 70 : 12,
          stun: cuoi ? 0.5 : 0.1,
        });
      }
      if (net.bat()) {
        net.hat({
          x: qx + Math.cos(a) * 40,
          y: qy + Math.sin(a) * 40,
          el,
          soLuong: cuoi ? 20 : 10,
          tocDo: cuoi ? 210 : 140,
          co: 4.5,
          doi: 0.55,
          bayLen: 90,
        });
      }
      playSound('swing', cuoi ? 0.42 : 0.6 + i * 0.1, 0.65);
      shakeScreen(cuoi ? 12 : 6);
      game.stop = cuoi ? 0.08 : 0.03;
      if (cuoi) {
        ranhDat(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, a, el, 1.3, 1.7);
        nutDat(p.x + Math.cos(a) * 80, p.y + Math.sin(a) * 80, 44, el, 1.7);
        ketHe(el, 'dao', p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 70, a);
        addSeal('dao', p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 70, { a });
      }
    };
    [0.38, 0.74, 1.18].forEach((t, i) => later(t, () => nhat(i)));
  },

  // ===== THƯƠNG =====
  // hai mươi bốn mũi thương đâm xòe kèm hoa lê bay rợp, nhát cuối hóa thương khí xuyên thủng
  thuong_mua(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const SO = 24;
    playSound('swing', 1.2, 0.5);
    haSangCanh(1.3);
    // đóa hoa lê nở sáng quanh mũi thương suốt loạt đâm
    addFx({
      l: 1.05,
      draw() {
        const k = hien(this.t, 1.05, 0.14, 0.25);
        const fx = p.x + Math.cos(a) * 48;
        const fy = p.y - 10 + Math.sin(a) * 48;
        veAnh(OAnh.SEN, el, fx, fy, 42 * quaDa(clamp(this.t / 0.22, 0, 1)), 0.72 * k, {
          rot: this.t * 2.2,
          nhuom: 0.2,
          sang: 1.2,
          nen: 0.34,
        });
      },
    });
    for (let i = 0; i < SO; i++) {
      const luc = i * 0.04;
      const z = a + Math.sin(i * 2.4) * 0.52;
      const dai = 92 + (i % 5) * 13;
      later(luc, () => {
        if (i % 6 == 0) {
          p.swing = { t: 0, d: 0.24, a, fr: [6, 7, 7, 8] };
          playSound('slash', 1.2 + (i % 4) * 0.14, 0.32);
          shakeScreen(2.5);
        }
        const x0 = p.x + Math.cos(a) * 8;
        const y0 = p.y - 9 + Math.sin(a) * 8;
        addFx({
          l: 0.24,
          draw() {
            const u = this.t / 0.24;
            const d = dai * Math.min(1, u * 2.6);
            if (net.bat()) {
              net.tia(x0, y0, d, 20, z, 0.15 + u * 0.8, { el, day: 1.4 });
              net.tia(x0, y0, d * 0.88, 7, z, 0.15 + u * 0.8, { el: 'trang', alpha: 0.75 * (1 - u) });
            }
            veBinh('thuong', el, x0 + Math.cos(z) * (d - 14), y0 + Math.sin(z) * (d - 14), z, 40, 1 - u, 1.3);
          },
        });
        const list = trongDai(p.x, p.y, z, dai, 11);
        for (const e of list) {
          hitFoe(e, 0.42 + 0.012 * n, el, { sk: 1, a: z, knockback: 5 });
        }
        if (net.bat() && i % 2) {
          net.hat({
            x: x0 + Math.cos(z) * dai,
            y: y0 + Math.sin(z) * dai,
            el: 'trang',
            loai: LoaiHat.LA,
            soLuong: 3,
            tocDo: 75,
            co: 4.6,
            doi: 0.9,
          });
        }
      });
    }
    later(SO * 0.04 + 0.12, () => {
      p.swing = { t: 0, d: 0.42, a, fr: [5, 6, 7, 7] };
      const x0 = p.x;
      const y0 = p.y - 8;
      const LEN = 215;
      haSangCanh(0.65);
      ranhDat(x0 + Math.cos(a) * 18, y0 + 8 + Math.sin(a) * 18, a, el, 1.35, 1.6);
      bay(
        0.26,
        (u) => [x0 + Math.cos(a) * LEN * u, y0 + Math.sin(a) * LEN * u, a],
        27,
        3 + 0.14 * n,
        el,
        { stun: 0.35, knock: 60 },
        (X, Y, r, k) => {
          if (net.bat()) {
            net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 36, 56, r, 0.28, { el, alpha: 0.95 * k, day: 1.9 });
            net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 28, 20, r, 0.26, { el: 'trang', alpha: 0.85 * k, day: 1.3 });
          }
          veAnh(OAnh.KIEM_KHI, el, X, Y, 68, 0.92 * k, { rot: r, nhuom: 0.14, sang: 1.3, nen: 0.35 });
          veBinh('thuong', el, X, Y, r, 98, 1, 1.8);
        },
        (X, Y) => {
          burstFx(X, Y, 44, el, 1.6);
          dauDat(X, Y + 8, 52, el, undefined, 1.5);
          if (net.bat()) {
            addFx({
              l: 0.55,
              draw() {
                const u = this.t / 0.55;
                net.song(X, Y + 6, 68, u, { el, manh: 1.3 });
                veAnh(OAnh.SEN, el, X, Y, 52 * quaDa(clamp(u * 3, 0, 1)), 0.9 * (1 - u), {
                  nhuom: 0.18,
                  sang: 1.25,
                  nen: 0.35,
                });
              },
            });
            net.hat({ x: X, y: Y, el, soLuong: 20, tocDo: 200, co: 4.5, doi: 0.65, bayLen: 100 });
          }
          ketHe(el, 'thuong', T.x, T.y, a);
          addSeal('thuong', X, Y);
        },
      );
      shakeScreen(10);
      playSound('explosion', 1.2, 0.5);
    });
  },

  // ném thương hóa giao long nước sắc nét lượn ra rồi quay về tay, để lại sóng nước và vũng nước
  thuong_giao(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 7] };
    playSound('swing', 0.7, 0.6);
    const x0 = p.x;
    const y0 = p.y - 6;
    const LEN = clamp(dist(p, T) + 60, 150, 260);
    const L = 1.55;
    haSangCanh(L + 0.25);
    dauDat(T.x, T.y, 58, el, 'nuoc', 1.8);
    const cho = (u: number): [number, number, number] => {
      const f = (v: number): [number, number] => {
        const d = Math.sin(v * Math.PI) * LEN;
        const s = Math.sin(v * TAU) * 46;
        const ve = clamp((v - 0.75) * 4, 0, 1);
        return [
          (x0 + Math.cos(a) * d - Math.sin(a) * s) * (1 - ve) + p.x * ve + Math.cos(a) * d * ve,
          (y0 + Math.sin(a) * d + Math.cos(a) * s * 0.8) * (1 - ve) + (p.y - 6) * ve + Math.sin(a) * d * ve,
        ];
      };
      const [X, Y] = f(u);
      const [X1, Y1] = f(Math.min(1, u + 0.01));
      return [X, Y, u > 0.98 ? a + Math.PI : Math.atan2(Y1 - Y, X1 - X)];
    };
    let songLuc = 0;
    bay(
      L,
      cho,
      36,
      1.5 + 0.06 * n,
      el,
      { toiDa: 4, nhip: 0.3, hut: 0.02 },
      (X, Y, r, k, t) => {
        const u = t / L;
        if (net.bat()) {
          for (let j = 10; j > 0; j--) {
            const v = u - j * 0.018;
            if (v > 0) {
              const [bx, by, br] = cho(v);
              net.cau(bx, by - 6, 15 - j * 0.85, br, {
                el: j % 3 ? el : 'thuy',
                alpha: (0.9 - j * 0.06) * k,
                duoi: 1.8,
                seed: j * 0.08,
              });
            }
          }
          if (t > songLuc) {
            songLuc = t + 0.24;
            const wx = X;
            const wy = Y;
            const lat = Math.cos(r) < 0;
            addFx({
              l: 0.45,
              draw() {
                const v = this.t / 0.45;
                veAnh(OAnh.SONG_THAN, el, wx, wy - 10, 40 * (0.7 + 0.4 * v), 0.78 * (1 - v), {
                  lat,
                  nhuom: 0.14,
                  sang: 1.2,
                  nen: 0.3,
                });
              },
            });
          }
        }
        veThu(OAnh.RONG_NUOC, el, X, Y - 14, 60 * quaDa(clamp(t / 0.2, 0, 1)), r, k, 0.12, 0.44);
        veBinh('thuong', el, X + Math.cos(r) * 28, Y - 8 + Math.sin(r) * 28, r, 54, k, 1.3);
      },
      () => {
        noLon(p.x, p.y, 48, el, 1.7 + 0.08 * n, {
          knock: 90,
          rung: 7,
          dat: 'nuoc',
          anh: OAnh.SONG_THAN,
          nhuomAnh: 0.12,
        });
        ketHe(el, 'thuong', p.x, p.y, a);
        addSeal('thuong', p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 60);
      },
    );
  },

  // ===== QUYỀN =====
  // ba bàn tay vàng khổng lồ hiện rõ trên cao rồi ấn mạnh xuống bầy quái, in dấu tay lún trên đất
  quyen_ap(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const n = sealCount('quyen');
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 7, 7], jump: 0.4 };
    playSound('magic_cast', 0.6, 0.6);
    haSangCanh(1.65);
    const cu: [dx: number, dy: number, R: number, co: number, luc: number][] = [
      [-26, 8, 40, 1.7, 0],
      [26, -6, 46, 2, 0.34],
      [0, 0, 68, 3.7, 0.8],
    ];
    cu.forEach(([dx, dy, R, co, luc], i) =>
      later(luc, () =>
        giang(
          x + dx,
          y + dy,
          R,
          el,
          { t: i == 2 ? 0.44 : 0.32, h: i == 2 ? 104 : 82, tran: false },
          (X, Y, k, u) => {
            const pop = quaDa(clamp(u * 2.8, 0, 1));
            const coVe = i == 2 ? R * (1.36 + 0.34 * u) : R * (0.94 + 0.28 * u);
            veAnhDac(OAnh.CHUONG_AP, el, X, Y - coVe * 0.28, coVe * Math.min(1.12, pop), k, {
              nhuom: 0.08,
              sang: 1.32,
              nen: 0.56,
            });
          },
          () => {
            noLon(x + dx, y + dy, R, el, co + 0.07 * n, {
              stun: i == 2 ? 0.7 : 0.3,
              rung: i == 2 ? 13 : 7,
              khung: i == 2 ? 0.08 : 0.03,
              nut: i != 2,
              dat: 'an',
            });
            if (i == 2) {
              // bàn chưởng cuối đè nặng thêm một nhịp rồi tan, để lại một dấu tay lõm lớn rõ sâu trên đất
              dauDat(x, y, R * 1.24, el, 'an', 2.0);
              addFx({
                l: 0.32,
                draw() {
                  const u = this.t / 0.32;
                  const fade = clamp((0.32 - this.t) / 0.18, 0, 1);
                  veAnhDac(OAnh.CHUONG_AP, el, x, y - 24 - 8 * u, R * 1.48 * (1 + 0.06 * u), 0.92 * fade, {
                    tuoi: 0.34 + 0.66 * u,
                    nhuom: 0.08,
                    sang: 1.32,
                    nen: 0.52,
                  });
                },
              });
              ketHe(el, 'quyen', x, y, a);
              addSeal('quyen', x, y);
            }
          },
        ),
      ),
    );
  },

  // năm quyền cách không, quyền sau to hơn quyền trước, quyền thứ năm lớn bằng căn nhà kèm sóng khí nổ tan đất
  quyen_cach(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const LEN = clamp(dist(p, T) + 60, 150, 240);
    for (let i = 0; i < 5; i++) {
      const cuoi = i == 4;
      later(i * 0.15 + (cuoi ? 0.16 : 0), () => {
        p.swing = { t: 0, d: 0.16, a, fr: [6, 7, 7, 8] };
        playSound('swing', cuoi ? 0.45 : 1 + i * 0.08, cuoi ? 0.7 : 0.45);
        const s = (i % 2 ? 1 : -1) * (cuoi ? 0 : 9);
        const x0 = p.x - Math.sin(a) * s;
        const y0 = p.y - 8 + Math.cos(a) * s;
        const co = cuoi ? 104 : 36 + i * 10;
        if (cuoi) {
          haSangCanh(0.8);
          ranhDat(x0 + Math.cos(a) * 18, y0 + 8 + Math.sin(a) * 18, a, el, 1.35, 1.6);
        }
        bay(
          cuoi ? 0.5 : 0.36,
          (u) => [x0 + Math.cos(a) * LEN * u, y0 + Math.sin(a) * LEN * u, a],
          cuoi ? 42 : 18 + i * 3,
          cuoi ? 2.5 + 0.13 * n : 0.92 + 0.02 * n,
          el,
          { knock: cuoi ? 120 : 14, stun: cuoi ? 0.5 : 0 },
          (X, Y, r, k, t) => {
            if (net.bat()) {
              net.khoi(X, Y + 8, co * 0.36, 0.35, { el: 'bui', alpha: 0.45 * k });
              net.cau(X, Y, co * 0.46, r, { el, alpha: 0.88 * k, duoi: 3 });
              if (cuoi) {
                net.song(X, Y + 8, 34 + 62 * ((t * 3) % 1), (t * 3) % 1, { el, alpha: 0.72 * k });
                veAnh(OAnh.CHUONG_VANG, el, X - Math.cos(r) * 18, Y - Math.sin(r) * 18, 60, 0.8 * k, {
                  rot: r,
                  nhuom: 0.14,
                  sang: 1.28,
                  nen: 0.38,
                });
              } else {
                veAnh(OAnh.CHUONG_VANG, el, X - Math.cos(r) * 8, Y - Math.sin(r) * 8, co * 0.54, 0.56 * k, {
                  rot: r,
                  nhuom: 0.16,
                  sang: 1.2,
                  nen: 0.26,
                });
              }
            }
            veBinh('quyen', el, X, Y, r, co, k, 1.5);
          },
          (X, Y) => {
            if (cuoi) {
              noLon(X, Y, 60, el, 1.9 + 0.1 * n, {
                stun: 0.4,
                rung: 12,
                dat: 'dat',
                anh: OAnh.CHUONG_VANG,
                nhuomAnh: 0.12,
              });
              ketHe(el, 'quyen', X, Y, a);
              addSeal('quyen', X, Y);
            } else {
              burstFx(X, Y, 22 + i * 4, el);
              if (i == 2) {
                dauDat(X, Y + 6, 30, el, 'dat', 1.2);
              }
            }
          },
        );
        shakeScreen(cuoi ? 10 : 3);
      });
    }
  },
};
