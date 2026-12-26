// Thần thông của năm công pháp Linh cấp (T56 đợt 2b, T74, docs/78): đỉnh cao thiên tượng bằng tranh hư ảnh vẽ tay, mỗi cảnh tối đa 2,1 giây.
import type { Foe, Point } from '../types';
import { burstFx, ringFx, spikeFx } from '../combat/fx';
import { nutDat, ranhDat } from '../combat/hu-anh';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bongMem, bungNhanh, dauDat, giang, hien, muot, noLon, quaDa, tuoi, veAnh, veAnhDac, vongTron, vung } from './dai-chieu';
import { foesIn, threadFx } from './shared';
import { aim, area, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { trongDai } from './tran-phai-chung';

export const LINH_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // Kiến Mộc thần thụ vươn cao sau lưng (đáy tán cao hơn đầu người, vùng quanh người trong suốt), tán xanh ngọc vàng lá, rễ trói tứ phương
  kien_moc(v) {
    const p = game.p;
    const x = p.x;
    const y = p.y;
    const c = color('moc');
    const L = 1.85;
    const R = 108;
    const NGOC = '#26a882';
    const VANG_LA = '#d8b448';
    addShield(p.max * 0.22, 6);
    playSound('unlock', 0.6, 0.55);
    haSangCanh(1.9);
    dauDat(x, y, R * 0.92, 'moc', 'nut', 1.95);
    let nhip = 0;
    vung(
      x,
      y,
      R,
      L,
      4,
      v * 0.16,
      'moc',
      { noReact: true, stun: 0.4 },
      (X, Y, k, t) => {
        const pop = quaDa(clamp(t / 0.34, 0, 1));
        const moc = Math.min(1.06, pop);
        const lac = Math.sin(t * 2.2) * 0.06;
        // thân cây cổ thụ vẽ ở lớp 0 (nằm sau lưng nhân vật nên không che người), nối liền từ đất lên tán
        const gocY = Y + 4;
        const dinhY = Y - 30 - 58 * moc;
        gfx.line(0, '#3a2212', X - 6, Y - 24, X - 24, Y - 8, 8, 0.9 * k);
        gfx.line(0, '#3a2212', X - 24, Y - 8, X - 40, Y + 6, 5.5, 0.85 * k);
        gfx.line(0, '#3a2212', X + 6, Y - 24, X + 24, Y - 8, 8, 0.9 * k);
        gfx.line(0, '#3a2212', X + 24, Y - 8, X + 40, Y + 6, 5.5, 0.85 * k);
        gfx.line(0, '#5c391e', X - 6, Y - 24, X - 23, Y - 8, 4.5, 0.88 * k);
        gfx.line(0, '#5c391e', X + 6, Y - 24, X + 23, Y - 8, 4.5, 0.88 * k);
        // thân gỗ chính liền mạch sau lưng nhân vật cùng hai cành nâng tán
        gfx.line(0, '#351f10', X, gocY, X, dinhY, 18, 0.94 * k);
        gfx.line(0, '#5c391e', X, gocY - 2, X, dinhY + 2, 12, 0.94 * k);
        gfx.line(0, '#8a6034', X - 2, gocY - 4, X - 1.5, dinhY + 4, 4, 0.85 * k);
        gfx.line(0, '#442814', X - 3, dinhY + 14, X - 34 * moc, dinhY - 4, 7.5, 0.9 * k);
        gfx.line(0, '#442814', X + 3, dinhY + 14, X + 34 * moc, dinhY - 2, 7.5, 0.9 * k);
        gfx.line(0, '#6c4524', X - 2, dinhY + 13, X - 32 * moc, dinhY - 4, 3.8, 0.86 * k);
        gfx.line(0, '#6c4524', X + 2, dinhY + 13, X + 32 * moc, dinhY - 2, 3.8, 0.86 * k);
        // tán cổ thụ xanh ngọc pha vàng lá đặt cao hẳn (đáy tán cao hơn đầu người, không chói neon)
        const tanY = Y - 94 * moc;
        veAnhDac(OAnh.LOC_LA, NGOC, X - 32 * moc, tanY + 10, 34 * pop, 0.68 * k, {
          el2: VANG_LA,
          det: 0.72,
          rot: -0.25 + lac,
          tuoi: tuoi(t, L, 0.4),
          nhuom: 0.54,
          sang: 0.94,
          nen: 0.36,
        });
        veAnhDac(OAnh.LOC_LA, NGOC, X + 32 * moc, tanY + 10, 34 * pop, 0.68 * k, {
          el2: VANG_LA,
          det: 0.72,
          lat: true,
          rot: 0.25 + lac,
          tuoi: tuoi(t, L, 0.4),
          nhuom: 0.54,
          sang: 0.94,
          nen: 0.36,
        });
        veAnhDac(OAnh.LOC_LA, NGOC, X, tanY, 56 * pop, 0.78 * k, {
          el2: '#4cc498',
          det: 0.62,
          rot: lac,
          tuoi: tuoi(t, L, 0.4),
          nhuom: 0.48,
          sang: 0.96,
          nen: 0.44,
        });
        veAnh(OAnh.SEN, VANG_LA, X, tanY - 10, 38 * moc, 0.62 * k, {
          el2: NGOC,
          det: 0.58,
          rot: -t * 0.25,
          tuoi: tuoi(t, L, 0.4),
          nhuom: 0.56,
          sang: 0.98,
          nen: 0,
        });
        // tám rễ linh khí xuất phát từ vòng ngoài cách thân người >= 26 để vùng quanh người trong suốt
        for (let i = 0; i < 8; i++) {
          const z = (i * TAU) / 8 + Math.sin(t * 3.8 + i) * 0.1;
          const d = R * moc;
          const uon = (i % 2 ? 1 : -1) * 0.32;
          const sx = X + Math.cos(z) * 26;
          const sy = Y + Math.sin(z) * 18;
          const mx = X + Math.cos(z + uon) * d * 0.58;
          const my = Y + Math.sin(z + uon) * d * 0.39;
          const ex = X + Math.cos(z - uon * 0.25) * d;
          const ey = Y + Math.sin(z - uon * 0.25) * d * 0.68;
          if (net.bat()) {
            net.doanTia(sx, sy, mx, my, 3.2, { el: NGOC, alpha: 0.72 * k });
            net.doanTia(mx, my, ex, ey, 2.4, { el: NGOC, el2: VANG_LA, alpha: 0.78 * k });
          } else {
            gfx.line(1, NGOC, sx, sy, mx, my, 3.5, 0.75 * k);
            gfx.line(1, VANG_LA, mx, my, ex, ey, 2.5, 0.75 * k);
          }
        }
        if (t > 0.24 + nhip * 0.4 && nhip < 4) {
          nhip++;
          healHero(p.max * 0.025);
          for (const e of near({ x: X, y: Y }, R, 6)) {
            threadFx(X, Y - 24, e, NGOC, 0.5);
            e.slow = Math.max(e.slow, 3);
            if (!net.bat()) {
              spikeFx(e.x, e.y + 2, 'moc', 0.75, 0.5);
            }
          }
          if (net.bat()) {
            net.hat({ x: X, y: tanY, el: NGOC, loai: LoaiHat.LA, soLuong: 14, tocDo: 115, co: 4.8, doi: 0.8, trongLuc: 65 });
            net.hat({
              x: X,
              y: tanY - 4,
              el: VANG_LA,
              loai: LoaiHat.DOM,
              soLuong: 10,
              tocDo: 85,
              co: 3.6,
              doi: 0.8,
              trongLuc: 35,
            });
          }
        }
        gfx.light(X, tanY + 12, 210, NGOC, 0.62 * k);
      },
      () => {
        // kết thúc bung sóng đẩy rỗng tâm và lá rơi từ tán cao, không dựng cột sáng che người (tổng 1.85 + 0.25 = 2.1s)
        area(x, y, R, v * 0.36, 'moc', { stun: 0.6 });
        shakeScreen(12);
        game.stop = Math.max(game.stop ?? 0, 0.06);
        playSound('explosion', 0.85, 0.6);
        dauDat(x, y, R * 0.88, 'moc', 'nut', 1.55);
        if (net.bat()) {
          addFx({
            l: 0.25,
            draw() {
              const u = this.t / 0.25;
              const tan = (1 - u) ** 1.15;
              if (this.t < 0.07) {
                net.song(x, y, R * (0.45 + 0.65 * (this.t / 0.07)), this.t / 0.07, { el: 'trang', manh: 1.2, alpha: 0.85 });
              }
              net.song(x, y, R * (0.35 + 0.95 * u), u, { el: NGOC, el2: VANG_LA, manh: 1.3, alpha: 0.88 * tan });
              net.song(x, y, R * (0.25 + 0.65 * u), u, { el: VANG_LA, manh: 1.1, alpha: 0.72 * tan });
              veAnh(OAnh.LOC_LA, NGOC, x, y - 96 - 10 * u, 62 * (0.95 + 0.22 * u), 0.72 * tan, {
                el2: VANG_LA,
                det: 0.64,
                nhuom: 0.5,
                sang: 0.98,
                nen: 0.25,
              });
            },
          });
          net.hat({ x, y: y - 92, el: NGOC, loai: LoaiHat.LA, soLuong: 20, tocDo: 185, co: 5, doi: 0.7, bayLen: 60 });
          net.hat({ x, y: y - 88, el: VANG_LA, loai: LoaiHat.DOM, soLuong: 14, tocDo: 160, co: 4, doi: 0.75, bayLen: 50 });
        } else {
          ringFx(x, y, R * 1.15, NGOC, 0.25, 0);
          addSparks(x, y - 86, VANG_LA, 18, 175, { up: 60, g: 240 });
        }
      },
    );
  },

  // hố đen HO_DEN xoáy hút bầy quái vào tâm rồi phun vỡ thành hai lớp sóng thần SONG_THAN dựng trời
  van_thuy(v, q) {
    const T = aim(q.a, 90);
    const c = color('thuy');
    const HUT = 1.15;
    const R = 94;
    playSound('portal', 0.45, 0.7);
    haSangCanh(2.0, 1.35);
    dauDat(T.x, T.y, R, 'thuy', 'nuoc', 1.85);
    vung(
      T.x,
      T.y,
      R,
      HUT,
      5,
      v * 0.09,
      'thuy',
      { noReact: true, keo: true, lay: 1 },
      (X, Y, k, t) => {
        const pop = quaDa(clamp(t / 0.34, 0, 1));
        const thu = t > 0.94 ? Math.max(0.22, 1 - (t - 0.94) * 3.8) : 1;
        const co = 74 * pop * thu;
        if (net.bat()) {
          net.toiNen(X, Y - 4, 128 * thu, 0.35, 0.64 * k);
          for (let i = 0; i < 2; i++) {
            const u = 1 - ((t * 1.15 + i * 0.5) % 1);
            net.song(X, Y, 30 + 96 * u, 0.35, { el: 'thuy', alpha: 0.58 * k * (1 - u) });
          }
        }
        if (net.bat()) {
          gfx.ell(1, '#030814', X, Y - 4, co * 0.34, co * 0.28, 0.92 * k);
        } else {
          gfx.ell(1, '#030814', X, Y - 4, co * 0.36, co * 0.3, 0.26 * k);
          gfx.ell(1, '#030814', X, Y - 4, co * 0.26, co * 0.22, 0.52 * k);
          gfx.ell(1, '#030814', X, Y - 4, co * 0.17, co * 0.14, 0.82 * k);
        }
        veAnhDac(OAnh.HO_DEN, 'thuy', X, Y - 6, co * 1.32, k, {
          rot: -t * 2.6,
          det: 0.76,
          nhuom: 0.22,
          sang: 1.3,
          nen: 0.62,
        });
        for (let i = 0; i < 10; i++) {
          const u = (t * 1.3 + i * 0.1) % 1;
          const z = i * 0.628 - t * 3.8;
          const r1 = 104 * (1 - u);
          const r2 = r1 * 0.74;
          gfx.line(
            1,
            '#7ce0ff',
            X + Math.cos(z) * r1,
            Y + Math.sin(z) * r1 * 0.68,
            X + Math.cos(z + 0.25) * r2,
            Y + Math.sin(z + 0.25) * r2 * 0.68,
            2.2,
            u * k,
          );
        }
        gfx.light(X, Y, 200, c, 0.88 * k);
      },
      () => {
        screenFlash('#9be0ff', net.bat() ? 0.24 : 0.14);
        noLon(T.x, T.y, 98, 'thuy', v * 0.55, {
          noReact: true,
          stun: 0.75,
          knock: 95,
          cot: 280,
          rung: 14,
          khung: 0.1,
          anh: OAnh.SONG_THAN,
          nhuomAnh: 0.08,
          dat: 'nuoc',
        });
        addFx({
          l: 0.88,
          draw() {
            const u = this.t / 0.88;
            const pop = quaDa(clamp(this.t / 0.2, 0, 1));
            const k = clamp((0.88 - this.t) / 0.4, 0, 1) ** 1.25;
            if (net.bat()) {
              net.cot(T.x, T.y + 8, 92 * (1 - u * 0.22), 280, u, { el: 'thuy', el2: 'trang', manh: 1.5 });
              net.song(T.x, T.y, 122 * u + 22, u, { el: 'thuy', manh: 1.32 });
              net.hat({
                x: T.x,
                y: T.y - 36,
                el: 'thuy',
                loai: LoaiHat.GIOT_NUOC,
                soLuong: 7,
                tocDo: 195,
                co: 5,
                doi: 0.65,
                bayLen: 155,
              });
            } else {
              gfx.line(1, c, T.x, T.y, T.x, T.y - 190, 26 * k, 0.42 * k);
              gfx.line(1, '#e6fbff', T.x, T.y, T.x, T.y - 190, 8 * k, 0.48 * k);
            }
            for (const s of [-1, 1]) {
              veAnhDac(OAnh.SONG_THAN, 'thuy', T.x + s * (16 + 38 * muot(u)), T.y - 26 - 24 * u, 82 * pop, k, {
                lat: s < 0,
                tuoi: tuoi(this.t, 0.88, 0.42),
                nhuom: 0.08,
                sang: 1.3,
                nen: 0.46,
              });
            }
          },
        });
      },
    );
  },

  // tám ngọn núi NUI vẽ tay đặc nặng trồi từ đất lên nhốt bầy rồi lao vào giữa nghiền nát
  hau_tho_c(v, q) {
    const T = aim(q.a, 86);
    const c = color('tho');
    const R = 84;
    const SAP = 0.96;
    playSound('hit_heavy', 0.5, 0.65);
    haSangCanh(1.85);
    nutDat(T.x, T.y, R * 1.05, 'tho', 1.9);
    const dinh = Array.from({ length: 8 }, (_, i) => vongTron(T.x, T.y, R, i, 8, q.a));
    later(0.18, () => {
      area(T.x, T.y, R + 8, v * 0.25, 'tho', { stun: 0.55 });
      for (const e of foesIn(T.x, T.y, R + 24)) {
        if (e.k != 'boss' && e.k != 'coc') {
          e.pull = { x: T.x, y: T.y, t: 0.45 };
        }
      }
      shakeScreen(7);
      playSound('explosion', 0.65, 0.5);
    });
    const veNuiAnh = (X: number, Y: number, r: number, a: number, nghieng = 0) => {
      bongMem(X, Y + 4, r * 1.04, 0.64 * a, 0.5);
      if (net.bat()) {
        net.khoi(X, Y + 4, r * 0.88, 0.35, { el: 'bui', alpha: 0.58 * a });
      }
      veAnhDac(OAnh.NUI, 'tho', X, Y - r * 0.42, r, a, {
        rot: nghieng,
        nhuom: 0.05,
        sang: 1.34,
        nen: 0.68,
      });
    };
    addFx({
      l: SAP,
      draw() {
        const t = this.t;
        const pop = quaDa(clamp(t / 0.26, 0, 1));
        const doVao = bungNhanh(clamp((t - 0.56) / 0.4, 0, 1));
        for (let i = 0; i < 8; i++) {
          const [ox, oy] = dinh[i];
          const x = ox + (T.x - ox) * doVao * 0.72;
          const y = oy + (T.y - oy) * doVao * 0.72;
          const nghieng = Math.sign(T.x - ox || 1) * doVao * 0.26;
          veNuiAnh(x, y + (1 - Math.min(1, pop)) * 22, (40 + 8 * doVao) * Math.min(1.08, pop), 1, nghieng);
          if (net.bat() && t < 0.34) {
            net.cot(ox, oy + 4, 22, 66 * Math.min(1, pop), t / 0.34, { el: 'tho', el2: 'bui', alpha: 0.64 });
          }
        }
        gfx.light(T.x, T.y, 190, c, 0.84 * Math.min(1, pop));
      },
      end() {
        screenFlash('#ffe0a8', net.bat() ? 0.2 : 0.14);
        noLon(T.x, T.y, 96, 'tho', v * 0.75, {
          noReact: true,
          stun: 0.9,
          cot: 185,
          rung: 14,
          khung: 0.1,
          dat: 'dat',
        });
        addFx({
          l: 0.84,
          draw() {
            const u = this.t / 0.84;
            const pop = quaDa(clamp(this.t / 0.16, 0, 1));
            const k = clamp((0.84 - this.t) / 0.42, 0, 1) ** 1.2;
            veNuiAnh(T.x, T.y + 4, 92 * Math.min(1.08, pop), k, 0);
            if (net.bat()) {
              net.khoi(T.x, T.y + 2, 102, u, { el: 'bui', alpha: 0.7 * k });
              net.song(T.x, T.y, 114 * u + 20, u, { el: 'tho', manh: 1.35 });
            }
          },
        });
        if (net.bat()) {
          net.hat({ x: T.x, y: T.y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 30, tocDo: 235, co: 5.8, doi: 0.8, bayLen: 135 });
        }
      },
    });
  },

  // tinh vân TINH_VAN phủ sâu sau chòm bảy sao Bắc Đẩu, từng ngôi sao rơi thành thiên thạch tinh quang
  tinh_ha(v) {
    const p = game.p;
    const list = near(p, 205, 7);
    if (!list.length) {
      return false;
    }
    const L = 1.85;
    playSound('portal', 0.7, 0.55);
    haSangCanh(1.9);
    // dáng chòm Bắc Đẩu bảy sao nằm gọn trong khung nhìn
    const sao: Point[] = [
      { x: p.x - 86, y: p.y - 64 },
      { x: p.x - 52, y: p.y - 72 },
      { x: p.x - 18, y: p.y - 66 },
      { x: p.x + 16, y: p.y - 58 },
      { x: p.x + 50, y: p.y - 52 },
      { x: p.x + 82, y: p.y - 60 },
      { x: p.x + 60, y: p.y - 78 },
    ];
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.24, 0.34);
        const pop = quaDa(clamp(t / 0.34, 0, 1));
        // dải tinh vân TINH_VAN phủ rộng sau bảy sao (alpha tối đa 0.84)
        veAnhDac(OAnh.TINH_VAN, 'loi', p.x, p.y - 64, 116 * pop, 0.84 * k, {
          det: 0.48,
          rot: t * 0.52,
          tuoi: tuoi(t, L, 0.38),
          nhuom: 0.08,
          sang: 1.32,
          nen: 0.64,
        });
        for (let i = 0; i < 6; i++) {
          const a0 = sao[i];
          const b0 = sao[i + 1];
          if (net.bat()) {
            net.doanTia(a0.x, a0.y, b0.x, b0.y, 2.0, { el: 'trang', alpha: 0.52 * k });
          } else {
            gfx.line(1, '#dce8ff', a0.x, a0.y, b0.x, b0.y, 1.5, 0.55 * k);
          }
        }
        for (let i = 0; i < 7; i++) {
          const a0 = sao[i];
          if (t >= 0.18 + i * 0.18) {
            continue;
          }
          const rr = i == 6 ? 15 : 9.5;
          if (net.bat()) {
            gfx.glow(a0.x, a0.y, rr * 2.2, i == 6 ? '#ffe48a' : '#bfe0ff', 0.8 * k);
            gfx.ell(1, '#ffffff', a0.x, a0.y, rr * 0.45, rr * 0.45, 0.98 * k);
            net.doanTia(a0.x - rr * 1.45, a0.y, a0.x + rr * 1.45, a0.y, 2.4, { el: 'trang', alpha: 0.92 * k });
            net.doanTia(a0.x, a0.y - rr * 1.45, a0.x, a0.y + rr * 1.45, 2.4, { el: 'trang', alpha: 0.92 * k });
          } else {
            gfx.glow(a0.x, a0.y, rr * 1.35, i == 6 ? '#ffe48a' : '#bfe0ff', 0.3 * k);
            gfx.ell(1, '#ffffff', a0.x, a0.y, rr * 0.28, rr * 0.28, 0.75 * k);
          }
        }
        gfx.light(p.x, p.y - 60, 225, '#b5c8ff', 0.85 * k);
      },
    });
    for (let i = 0; i < 7; i++) {
      const cuoi = i == 6;
      const tre = 0.18 + i * 0.18;
      later(tre, () => {
        const f = list[i % list.length];
        const X = f.dead ? p.x + Math.cos(i * 1.4) * 74 : f.x;
        const Y = f.dead ? p.y + Math.sin(i * 1.4) * 48 : f.y;
        const elMau = cuoi ? 'loi' : i % 2 ? 'bang' : 'kim';
        giang(
          X,
          Y,
          cuoi ? 80 : 42,
          elMau,
          { t: cuoi ? 0.36 : 0.24, h: 158, nghieng: -0.32, tran: false },
          (bx, by, k, u) => {
            const rr = (cuoi ? 56 : 28) + 12 * u;
            veAnhDac(OAnh.THIEN_THACH, elMau, bx + rr * 0.16, by - rr * 0.22, rr, k, {
              nhuom: cuoi ? 0.32 : 0.28,
              sang: 1.32,
              nen: 0.44,
            });
            if (net.bat()) {
              net.cau(bx, by - 6, cuoi ? 24 : 12, Math.atan2(1, -0.32), { el: elMau, el2: 'trang', alpha: 0.94 * k, duoi: 3.4 });
            } else {
              gfx.glow(bx, by - 6, rr * 0.55, color(elMau), 0.32 * k);
            }
          },
          () => {
            noLon(X, Y, cuoi ? 84 : 44, elMau, v * (cuoi ? 0.28 : 0.12), {
              noReact: true,
              hitEl: null,
              stun: cuoi ? 0.55 : 0.14,
              cot: cuoi ? 210 : 88,
              rung: cuoi ? 13 : 4,
              khung: cuoi ? 0.08 : 0.01,
              nut: cuoi,
              anh: cuoi ? OAnh.TINH_VAN : undefined,
              nhuomAnh: 0.08,
            });
            if (cuoi) {
              screenFlash('#e6e0ff', net.bat() ? 0.22 : 0.14);
            }
          },
        );
      });
    }
  },

  // Nhất Niệm Khai Thiên: hố đen tụ lực tại mục tiêu, một nhát kiếm khí khổng lồ kèm khe nứt sáng mảnh tách hai mép mờ dần ở hai đầu, không che người
  khai_thien(v, q) {
    const p = game.p;
    const T = aim(q.a, 94);
    const a = q.a;
    const LEN = 440;
    const x0 = T.x - Math.cos(a) * LEN * 0.5;
    const y0 = T.y - Math.sin(a) * LEN * 0.5;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const nx = -sa;
    const ny = ca;
    // dải hình chỉ dài trong tầm chiêu quanh T (166 đơn vị), nằm gọn trên bầy quái và né người chơi
    const VLEN = 166;
    const cx = T.x - ca * 6;
    const cy = T.y - 12 - sa * 6;
    const TU = 0.54;
    const TACH = 0.84;
    const veKheNut = (tach: number, k: number, u: number) => {
      const SEG = 8;
      for (let i = 0; i < SEG; i++) {
        const s0 = i / SEG - 0.5;
        const s1 = (i + 1) / SEG - 0.5;
        const sm = (s0 + s1) * 0.5;
        // mờ dần về 0 ở hai đầu khe nứt
        const dau = Math.sin((sm + 0.5) * Math.PI) ** 1.35;
        if (dau < 0.08) {
          continue;
        }
        const mx = cx + ca * sm * VLEN;
        const my = cy + sa * sm * VLEN;
        const cachNguoi = Math.hypot(mx - p.x, my - (p.y - 14));
        const ne = clamp((cachNguoi - 22) / 24, 0.12, 1);
        const w = dau * ne;
        const d0 = tach * Math.sin((s0 + 0.5) * Math.PI) ** 0.9;
        const d1 = tach * Math.sin((s1 + 0.5) * Math.PI) ** 0.9;
        const ax = cx + ca * s0 * VLEN;
        const ay = cy + sa * s0 * VLEN;
        const bx = cx + ca * s1 * VLEN;
        const by = cy + sa * s1 * VLEN;
        if (net.bat()) {
          if (i >= 2 && i <= 5) {
            net.toiNen(mx, my, 24 + tach * 0.7, 0.35, 0.48 * k * w);
          }
          net.doanTia(ax - nx * d0, ay - ny * d0, bx - nx * d1, by - ny * d1, 3.2 * dau + 0.7, {
            el: 'kim',
            el2: 'trang',
            alpha: 0.92 * k * w,
          });
          net.doanTia(ax + nx * d0, ay + ny * d0, bx + nx * d1, by + ny * d1, 3.2 * dau + 0.7, {
            el: 'loi',
            el2: 'bang',
            alpha: 0.92 * k * w,
          });
          if (dau > 0.38) {
            net.doanTia(ax, ay, bx, by, 1.8 * dau + 0.4, { el: 'trang', alpha: 0.86 * k * w });
          }
        } else {
          gfx.line(1, '#ffe49e', ax - nx * d0, ay - ny * d0, bx - nx * d1, by - ny * d1, 3.5 * dau + 1, 0.9 * k * w);
          gfx.line(1, '#a98cff', ax + nx * d0, ay + ny * d0, bx + nx * d1, by + ny * d1, 3.5 * dau + 1, 0.9 * k * w);
          gfx.line(1, '#ffffff', ax, ay, bx, by, 2.2 * dau + 0.5, 0.85 * k * w);
        }
      }
      if (net.bat()) {
        net.set(cx - ca * (VLEN * 0.34), cy - sa * (VLEN * 0.34), cx + ca * (VLEN * 0.34), cy + sa * (VLEN * 0.34), u, {
          el: 'trang',
          day: 1.25,
          alpha: 0.82 * k,
        });
      }
    };
    playSound('portal', 0.38, 0.75);
    haSangCanh(2.05, 1.4);
    // Mở màn (0..0.54s): hố đen tụ ánh sáng tại mục tiêu T
    addFx({
      l: TU,
      draw() {
        const t = this.t;
        const u = t / TU;
        const thu = 1 - muot(u);
        const pop = quaDa(clamp(u * 2.5, 0, 1));
        if (net.bat()) {
          net.toiNen(T.x, T.y - 12, 128, 0.35, 0.48 * Math.min(1, u * 2.4));
          net.cau(T.x, T.y - 14, 9 + 18 * u * u, 0, { el: 'trang', alpha: 0.96, duoi: 1.1 });
        } else {
          bongMem(T.x, T.y, 92 * u, 0.42, 0.62);
          gfx.glow(T.x, T.y - 14, 10 + 16 * u, '#ffe6a8', 0.34);
        }
        veAnhDac(OAnh.HO_DEN, 'loi', T.x, T.y - 14, 72 * (0.28 + 0.72 * thu) * Math.min(1.08, pop), Math.min(1, u * 4), {
          rot: -t * 3.6,
          nhuom: 0.16,
          sang: 1.3,
          nen: 0.56,
        });
        veAnh(OAnh.TINH_VAN, 'kim', T.x, T.y - 14, 82 * (0.22 + 0.78 * thu), 0.68 * u, {
          rot: t * 2.2,
          nhuom: 0.14,
          sang: 1.22,
          nen: 0,
        });
        gfx.light(T.x, T.y - 14, 145 + 90 * u, '#fff6dc', 0.88 * u);
      },
      end() {
        // Cao trào 1 (0.54..1.38s): một nhát kiếm khí khổng lồ kèm khe nứt sáng mảnh tách hai mép, mờ dần hai đầu
        screenFlash('#ffffff', net.bat() ? 0.32 : 0.1);
        game.stop = Math.max(game.stop ?? 0, 0.1);
        shakeScreen(14);
        playSound('slash', 0.38, 0.9);
        ranhDat(T.x - ca * 64, T.y - sa * 64, a, 'kim', 1.35, 1.85);
        const da = new Set<Foe>();
        for (const e of [...trongDai(x0, y0, a, LEN, 58), ...foesIn(T.x, T.y, 108)]) {
          if (!da.has(e)) {
            da.add(e);
            hurt(e, v * 0.45, null, { a: a + Math.PI / 2, stun: 0.85, crit: 1 });
            burstFx(e.x, e.y - 12, 26, 'kim', 1.1);
          }
        }
        addFx({
          l: TACH,
          draw() {
            const t = this.t;
            const u = t / TACH;
            const tach = 4 + bungNhanh(clamp(u / 0.62, 0, 1)) * 18;
            const k = hien(t, TACH, 0.04, 0.18);
            const luot = muot(clamp(u / 0.32, 0, 1));
            const kx = cx + ca * (-22 + 34 * luot);
            const ky = cy + sa * (-22 + 34 * luot);
            veAnhDac(OAnh.TINH_VAN, 'loi', cx, cy, 78, 0.68 * k, {
              det: 0.28,
              rot: a,
              nhuom: 0.14,
              sang: 1.24,
              nen: 0.44,
            });
            veKheNut(tach, k, u);
            veAnhDac(OAnh.KIEM_KHI, 'kim', kx, ky, 126 * quaDa(clamp(u * 4, 0, 1)), 0.98 * k, {
              rot: a,
              tuoi: tuoi(t, TACH, 0.24),
              nhuom: 0.14,
              sang: 1.38,
              nen: 0.52,
            });
            if (net.bat() && Math.floor(t * 24) % 2 == 0) {
              net.hat({ x: cx, y: cy, el: 'kim', loai: LoaiHat.DOM, soLuong: 3, tocDo: 165, co: 4.4, doi: 0.55 });
            }
            gfx.light(cx, cy, 220, '#fff4d0', 0.92 * k);
          },
          end() {
            // Cao trào 2 (1.38..2.06s): khai thiên bộc phát gọn tại tâm khe nứt, tan chậm không che người
            screenFlash('#fff6d6', net.bat() ? 0.24 : 0.12);
            noLon(T.x, T.y, 114, 'kim', v * 0.55, {
              noReact: true,
              hitEl: null,
              stun: 0.9,
              cot: 225,
              rung: 14,
              khung: 0.1,
              tieng: 0.6,
              anh: OAnh.DUNG_NHAM,
              nhuomAnh: 0.14,
              dat: 'chay',
            });
            addFx({
              l: 0.68,
              draw() {
                const u = this.t / 0.68;
                const k = (1 - u) ** 1.25;
                veKheNut(22 * (1 - u * 0.4), k * 0.85, u);
                if (net.bat()) {
                  net.cot(T.x, T.y + 6, 78 * (1 - u * 0.2), 235, u, { el: 'kim', el2: 'trang', manh: 1.42 });
                  net.song(T.x, T.y, 148 * u + 28, u, { el: 'kim', manh: 1.35 });
                  net.song(T.x, T.y, 116 * u + 16, u, { el: 'loi', manh: 1.2 });
                }
                veAnh(OAnh.NHAT, 'kim', T.x, T.y - 18, 86 * (0.85 + 0.3 * u), 0.78 * k, {
                  tuoi: tuoi(this.t, 0.68, 0.34),
                  nhuom: 0.1,
                  sang: 1.32,
                  nen: 0.36,
                });
              },
            });
            ringFx(T.x, T.y, 124, '#fff4c8', 0.5, 0);
            addSparks(T.x, T.y - 14, '#fff2c4', 24, 210, { up: 85, l: 1.2 });
          },
        });
      },
    });
  },
};
