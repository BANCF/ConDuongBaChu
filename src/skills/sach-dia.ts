// Tám vũ kỹ Địa cấp cho kiếm, đao, thương, quyền, mỗi vũ khí hai quyển (T56 đợt 2, docs/77). Dựng bằng các khuôn ở dai-chieu.ts.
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
  tuoi,
  veAnh,
  veBinh,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';
import { danhMoi, trongDai } from './tran-phai-chung';

export const SACH_DIA: Record<string, SkillCast> = {
  // ===== KIẾM =====
  // từng hàng kiếm trồi khỏi mặt đất như sóng biển, dâng tới chỗ quái rồi cả biển kiếm cùng cắm xuống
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
        for (const [X, Y, luc] of luoi) {
          const u = clamp((t - luc) / 0.12, 0, 1);
          if (!u) {
            continue;
          }
          // trồi lên, nhấc khỏi đất, rồi lao về tâm
          const hx = X + (x - X) * bo * bo;
          const hy = Y - 10 * u - nang * 58 * (1 - bo) + (y - Y) * bo * bo;
          const rot = -Math.PI / 2 + nang * (Math.PI - 0.4 * Math.sign(X - x || 1)) * (1 - bo) + bo * (Math.PI + 0.001);
          if (net.bat() && t - luc < 0.35) {
            net.cot(X, Y + 3, 13, 46, (t - luc) / 0.35, { el, manh: 0.9 });
          }
          veBinh('kiem', el, hx, hy, rot, 34 * u, 1 - bo * 0.3, 1);
        }
        gfx.light(x, y, 150, c, 0.6 * hien(t, L));
      },
      end() {
        noLon(x, y, 62, el, 3.1 + 0.14 * n, { stun: 0.4, cot: 150 });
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
        const no = muot(clamp(t / 0.4, 0, 1));
        veTran(X, Y, R * (0.8 + 0.3 * no), el, k, t, 2);
        veAnh(OAnh.SEN, el, X, Y - 12, 50 * no + 4 * Math.sin(t * 5), 0.95 * k, { det: 0.86, nhuom: 0.22 });
        for (let i = 0; i < 12; i++) {
          const z = (i * TAU) / 12 + t * (2.4 + t * 1.8);
          const r = R * (0.55 + 0.45 * no);
          veBinh('kiem', el, X + Math.cos(z) * r, Y - 9 + Math.sin(z) * r * 0.68, z + 1.35, 30 * no, k, 0.9);
        }
        if (net.bat()) {
          net.chem(X, Y - 8, R * 1.12, t * 7, 0.3 + 0.2 * Math.sin(t * 9), { el, alpha: 0.6 * k, cung: 3.4 });
        }
      },
      () => {
        noLon(x, y, 66, el, 2.9 + 0.14 * n, { stun: 0.3, knock: 60, anh: OAnh.SEN });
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
            (X, Y, r, k) => veBinh('kiem', el, X, Y - 8, r, 34, k),
          );
        }
        playSound('slash', 1.3, 0.5);
        addSeal('kiem', x, y);
      },
    );
  },

  // ===== ĐAO =====
  // chém ra một con rồng, rồng lượn qua bầy quái, ngoạm kéo theo rồi nổ ở cuối đường
  dao_nolong(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 8, 8], jump: 0.5 };
    playSound('swing', 0.5, 0.6);
    slashFx(a, 74, 1, el, 2.4);
    const x0 = p.x;
    const y0 = p.y - 6;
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
      haSangCanh(L);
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
            // thân rồng là chuỗi cầu lửa nối đuôi nhau
            for (let j = 9; j > 0; j--) {
              const v = u - j * 0.028;
              if (v > 0) {
                const [bx, by, br] = cho(v);
                net.cau(bx, by - 6, 15 - j * 0.9, br, { el, alpha: (0.95 - j * 0.07) * k, duoi: 1.9, seed: j * 0.1 });
              }
            }
          }
          veThu(OAnh.RONG_SET, el, X, Y - 10, 44, r, k, 0.55);
          if (net.bat() && Math.floor(t * 40) % 2 == 0) {
            net.hat({ x: X, y: Y, el, soLuong: 2, tocDo: 70, co: 4, doi: 0.5 });
          }
        },
        (X, Y) => {
          noLon(X, Y, 58, el, 3.6 + 0.16 * n, { stun: 0.4, knock: 50, cot: 130 });
          ketHe(el, 'dao', X, Y, a);
          addSeal('dao', X, Y, { a });
        },
      );
    });
  },

  // ma thần dựng sau lưng, vung ba nhát: trái, phải, rồi bổ xuống; quỷ thủ dưới đất giữ chân quái
  dao_mathan(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    phapTuong(OAnh.MA_THAN, el, 1.65, 74, 62, 0.35);
    const { x, y } = T;
    addFx({
      l: 1.5,
      lay: 0,
      draw() {
        const k = hien(this.t, 1.5, 0.2, 0.3);
        for (let i = 0; i < 3; i++) {
          const [X, Y] = vongTron(x, y, 26, i, 3, 0.5);
          veAnh(OAnh.QUY_THU, el, X, Y - 10, 20 + 3 * Math.sin(this.t * 6 + i), 0.75 * k, { nhuom: 0.4, seed: 0.2 + i * 0.2 });
        }
      },
    });
    hitArea(x, y, 40, 0.4, el, { sk: 1, stun: 0.9 });
    const nhat = (i: number) => {
      const cuoi = i == 2;
      p.swing = { t: 0, d: 0.3, a, fr: cuoi ? [5, 5, 8, 8] : [5, 6, 7, 8] };
      const qx = p.x + Math.cos(a) * 34;
      const qy = p.y + Math.sin(a) * 34;
      const f = i % 2 ? -1 : 1;
      addFx({
        l: 0.42,
        draw() {
          const u = this.t / 0.42;
          if (net.bat()) {
            net.chem(qx, qy - 12, cuoi ? 98 : 84, a, u, { el, lat: f, cung: cuoi ? 2.2 : 3, day: cuoi ? 2 : 1.5 });
            net.chem(qx, qy - 12, cuoi ? 74 : 62, a, Math.min(1, u * 1.15), { el: 'trang', lat: f, cung: 2.4, alpha: 0.6 });
          } else {
            slashFx(a, 80, f, el, 0.1);
          }
          gfx.light(qx, qy, 150, c, 1 - u);
        },
      });
      const list = trongDai(p.x, p.y, a, 112, 58);
      for (const e of list) {
        hitFoe(e, (cuoi ? 3 : 1.75) + 0.08 * n, el, { sk: 1, a: a + f * 0.5, knockback: cuoi ? 70 : 12, stun: cuoi ? 0.5 : 0.1 });
      }
      playSound('swing', cuoi ? 0.42 : 0.6 + i * 0.1, 0.65);
      shakeScreen(cuoi ? 12 : 6);
      game.stop = cuoi ? 0.08 : 0.03;
      if (cuoi) {
        ranhDat(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, a, el, 1.15, 1.6);
        nutDat(p.x + Math.cos(a) * 80, p.y + Math.sin(a) * 80, 40, el, 1.6);
        ketHe(el, 'dao', p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 70, a);
        addSeal('dao', p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 70, { a });
      }
    };
    [0.38, 0.74, 1.18].forEach((t, i) => later(t, () => nhat(i)));
  },

  // ===== THƯƠNG =====
  // hai mươi bốn mũi thương đâm xòe như mưa hoa lê, nhát cuối một mũi xuyên thẳng
  thuong_mua(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const SO = 24;
    playSound('swing', 1.2, 0.5);
    for (let i = 0; i < SO; i++) {
      const luc = i * 0.04;
      // góc xòe đổi qua lại, không gieo số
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
          l: 0.2,
          draw() {
            const u = this.t / 0.2;
            const d = dai * Math.min(1, u * 2.6);
            net.tia(x0, y0, d, 15, z, 0.15 + u * 0.8, { el, day: 1.2 });
            veBinh('thuong', el, x0 + Math.cos(z) * (d - 14), y0 + Math.sin(z) * (d - 14), z, 34, 1 - u);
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
            soLuong: 2,
            tocDo: 60,
            co: 4,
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
      haSangCanh(0.5);
      bay(
        0.26,
        (u) => [x0 + Math.cos(a) * LEN * u, y0 + Math.sin(a) * LEN * u, a],
        27,
        3 + 0.14 * n,
        el,
        { stun: 0.35, knock: 60 },
        (X, Y, r, k) => {
          net.tia(x0, y0, Math.hypot(X - x0, Y - y0) + 30, 46, r, 0.3, { el, alpha: 0.9 * k, day: 1.7 });
          veBinh('thuong', el, X, Y, r, 84, 1, 1.6);
        },
        (X, Y) => {
          burstFx(X, Y, 34, el, 1.4);
          ketHe(el, 'thuong', T.x, T.y, a);
          addSeal('thuong', X, Y);
        },
      );
      shakeScreen(9);
      playSound('explosion', 1.2, 0.5);
    });
  },

  // ném thương hóa giao long lượn ra rồi quay về tay, đi và về đều xuyên cả bầy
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
    haSangCanh(L);
    // đường số tám dẹt: ra bên này, về bên kia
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
          for (let j = 12; j > 0; j--) {
            const v = u - j * 0.016;
            if (v > 0) {
              const [bx, by, br] = cho(v);
              net.cau(bx, by - 6, 14 - j * 0.7, br, {
                el: j % 3 ? el : 'thuy',
                alpha: (0.9 - j * 0.05) * k,
                duoi: 1.7,
                seed: j * 0.08,
              });
            }
          }
        }
        veThu(OAnh.RONG_NUOC, el, X, Y - 12, 46, r, k, 0.35);
        veBinh('thuong', el, X + Math.cos(r) * 26, Y - 8 + Math.sin(r) * 26, r, 50, k);
      },
      () => {
        noLon(p.x, p.y, 48, el, 1.7 + 0.08 * n, { knock: 90, rung: 6, nut: false });
        ketHe(el, 'thuong', p.x, p.y, a);
        addSeal('thuong', p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 60);
      },
    );
  },

  // ===== QUYỀN =====
  // ba bàn tay vàng nối nhau ấn xuống, bàn sau to hơn bàn trước, để lại dấu tay lún trên đất
  quyen_ap(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const n = sealCount('quyen');
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 7, 7], jump: 0.4 };
    playSound('magic_cast', 0.6, 0.6);
    haSangCanh(1.5);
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
          { t: i == 2 ? 0.42 : 0.3, h: 210 },
          (X, Y, k, u) => {
            veAnh(OAnh.CHUONG_AP, el, X, Y - R * 0.35, R * (0.8 + 0.4 * u), k, { nhuom: 0.22, sang: 1.2 });
          },
          () => {
            noLon(x + dx, y + dy, R, el, co + 0.07 * n, {
              stun: i == 2 ? 0.7 : 0.3,
              rung: i == 2 ? 13 : 7,
              khung: i == 2 ? 0.08 : 0.03,
            });
            addFx({
              lay: 0,
              l: 1.3,
              draw() {
                veAnh(OAnh.CHUONG_AP, el, x + dx, y + dy, R * 0.9, 0.5 * clamp((1.3 - this.t) * 2, 0, 1), {
                  det: 0.66,
                  nhuom: 0.4,
                });
              },
            });
            if (i == 2) {
              ketHe(el, 'quyen', x, y, a);
              addSeal('quyen', x, y);
            }
          },
        ),
      ),
    );
  },

  // năm quyền cách không, quyền sau to hơn quyền trước, quyền thứ năm lớn bằng căn nhà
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
        const co = cuoi ? 100 : 34 + i * 9;
        if (cuoi) {
          haSangCanh(0.6);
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
              net.cau(X, Y, co * 0.42, r, { el, alpha: 0.85 * k, duoi: 3 });
              if (cuoi) {
                net.song(X, Y + 8, 30 + 60 * ((t * 3) % 1), (t * 3) % 1, { el, alpha: 0.7 * k });
              }
            }
            veBinh('quyen', el, X, Y, r, co, k, 1.4);
          },
          (X, Y) => {
            if (cuoi) {
              noLon(X, Y, 60, el, 1.9 + 0.1 * n, { stun: 0.4, rung: 11 });
              ketHe(el, 'quyen', X, Y, a);
              addSeal('quyen', X, Y);
            } else {
              burstFx(X, Y, 20 + i * 4, el);
            }
          },
        );
        shakeScreen(cuoi ? 10 : 3);
      });
    }
  },
};
