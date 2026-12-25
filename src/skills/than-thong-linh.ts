// Thần thông của năm công pháp Linh cấp (T56 đợt 2b, docs/78): đỉnh cao thiên tượng, mỗi cảnh dài tối đa 2,1 giây.
import type { Foe, Point } from '../types';
import { burstFx, ringFx, spikeFx } from '../combat/fx';
import { ranhDat } from '../combat/hu-anh';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { giang, hien, muot, noLon, veAnh, veTran, vongTron, vung } from './dai-chieu';
import { foesIn, threadFx } from './shared';
import { aim, area, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { trongDai } from './tran-phai-chung';

/** Dựng một ngọn núi đá đất đặc khối có vai phụ ở (x, y) cao h, nghiêng nhẹ theo goc */
function veNui(x: number, y: number, w: number, h: number, nghieng: number, k: number) {
  const dx = nghieng * h * 0.45;
  const tx = x + dx;
  const ty = y - h;
  gfx.ell(0, '#2a1a0d', x, y + 3, w * 1.15, w * 0.52, 0.62 * k);
  // thân núi đặc chín lớp chồng khít hai sườn sáng tối + vai phụ
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const bx = x - w + 2 * w * u;
    const mau = i < 3 ? '#c69254' : i < 6 ? '#7e5229' : '#4a2d15';
    gfx.line(1, mau, bx, y, tx, ty, Math.max(5, w * 0.34), 0.96 * k);
  }
  gfx.line(1, '#684220', x + w * 0.55, y, x + w * 0.35 + dx * 0.55, y - h * 0.58, w * 0.55, 0.92 * k);
  gfx.line(1, '#f4d38a', x - w * 0.22, y - h * 0.08, tx, ty, 3.2, 0.92 * k);
  if (net.bat()) {
    net.doanTia(x - w * 0.26, y - h * 0.08, tx, ty, 3.4, { el: 'tho', alpha: 0.72 * k });
    net.khoi(x, y, w * 1.15, 0.35, { el: 'bui', alpha: 0.48 * k });
  }
}

export const LINH_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // Kiến Mộc thần thụ thân gỗ cổ vàng xanh dựng trọn khung sau lưng, tán xòe lá rơi hồi máu, rễ trói tứ phương
  kien_moc(v) {
    const p = game.p;
    const x = p.x;
    const y = p.y;
    const c = color('moc');
    const L = 1.85;
    const R = 108;
    addShield(p.max * 0.22, 6);
    playSound('unlock', 0.6, 0.55);
    haSangCanh(1.9);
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
        const moc = muot(clamp(t / 0.32, 0, 1));
        const h = 98 * moc;
        veTran(X, Y, R * moc, 'moc', k, t, 3, 0.82);
        // gốc và thân thần thụ cổ thụ vững chãi có mạch kim mộc
        gfx.ell(0, '#182a12', X, Y + 3, 30 * moc, 14 * moc, 0.65 * k);
        gfx.line(1, '#3b2412', X - 5, Y + 2, X - 2, Y - h, 14, 0.95 * k);
        gfx.line(1, '#684424', X + 3, Y + 2, X + 2, Y - h * 0.96, 9, 0.92 * k);
        gfx.line(1, '#d8f68c', X, Y, X, Y - h * 0.92, 3.2, 0.85 * k);
        for (const s of [-1, 1]) {
          gfx.line(1, '#4c3018', X, Y - h * 0.64, X + s * 46 * moc, Y - h * 0.94, 7, 0.92 * k);
          gfx.line(1, '#5d3b1e', X, Y - h * 0.48, X + s * 58 * moc, Y - h * 0.76, 5, 0.88 * k);
          gfx.ell(1, '#3b8c32', X + s * 36 * moc, Y - h * 0.88, 36 * moc, 22 * moc, 0.72 * k);
        }
        gfx.ell(1, '#68cf4c', X, Y - h * 0.96, 52 * moc, 26 * moc, 0.75 * k);
        if (net.bat()) {
          net.cot(X, Y + 4, 34, h * 1.15, 0.28, { el: 'moc', el2: 'kim', manh: 1.1, alpha: 0.58 * k });
        }
        veAnh(OAnh.LOC_LA, 'moc', X, Y - h * 0.86, 86 * moc, 0.92 * k, { rot: t * 0.45, nhuom: 0.18, sang: 1.2 });
        // tám rễ cổ uốn cong hai khúc vừa có vỏ gỗ vừa phát linh quang trói tứ phương
        for (let i = 0; i < 8; i++) {
          const z = (i * TAU) / 8 + Math.sin(t * 3.8 + i) * 0.12;
          const d = R * moc;
          const uon = (i % 2 ? 1 : -1) * 0.34;
          const mx = X + Math.cos(z + uon) * d * 0.54;
          const my = Y + Math.sin(z + uon) * d * 0.36 - 4;
          const ex = X + Math.cos(z - uon * 0.3) * d;
          const ey = Y + Math.sin(z - uon * 0.3) * d * 0.68;
          gfx.line(1, '#412814', X, Y - 4, mx, my, 6.2, 0.9 * k);
          gfx.line(1, '#5a381d', mx, my, ex, ey, 3.8, 0.86 * k);
          if (net.bat()) {
            net.doanTia(X, Y - 4, mx, my, 2.8, { el: 'moc', alpha: 0.72 * k });
            net.doanTia(mx, my, ex, ey, 2.4, { el: 'moc', alpha: 0.82 * k });
          } else {
            gfx.line(1, c, mx, my, ex, ey, 2.8, 0.82 * k);
          }
        }
        if (t > 0.24 + nhip * 0.4 && nhip < 4) {
          nhip++;
          healHero(p.max * 0.025);
          for (const e of near({ x: X, y: Y }, R, 6)) {
            threadFx(X, Y - 24, e, c, 0.5);
            e.slow = Math.max(e.slow, 3);
            if (!net.bat()) {
              spikeFx(e.x, e.y + 2, 'moc', 0.75, 0.5);
            }
          }
          if (net.bat()) {
            net.hat({ x: X, y: Y - 84, el: 'moc', loai: LoaiHat.LA, soLuong: 18, tocDo: 120, co: 5, doi: 0.85, trongLuc: 70 });
            net.hat({ x: X, y: Y - 70, el: 'kim', loai: LoaiHat.DOM, soLuong: 10, tocDo: 75, co: 3.8, doi: 0.85, trongLuc: 35 });
          }
        }
        gfx.light(X, Y - 44, 230, c, 0.82 * k);
      },
      () => {
        noLon(x, y, R, 'moc', v * 0.36, {
          noReact: true,
          stun: 0.6,
          cot: 185,
          anh: OAnh.LOC_LA,
          rung: 12,
          khung: 0.06,
        });
      },
    );
  },

  // xoáy đen Quy Khư thuần sắc thâm hải hút bầy quái rồi phun thành cột sóng trời
  van_thuy(v, q) {
    const T = aim(q.a, 90);
    const c = color('thuy');
    const HUT = 1.15;
    const R = 94;
    playSound('portal', 0.45, 0.7);
    haSangCanh(2.0, 1.35);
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
        const co = 76 * muot(clamp(t / 0.34, 0, 1)) * (t > 0.95 ? Math.max(0.22, 1 - (t - 0.95) * 4) : 1);
        veTran(X, Y, R * 1.04, 'thuy', k, t, 2, 0.75);
        // hố đen nước sâu thẳm với ba vòng dòng chảy xoáy siết vào tâm
        gfx.ell(0, '#041024', X, Y, co * 0.72, co * 0.48, 0.88 * k);
        gfx.ell(1, '#02050c', X, Y - 2, co * 0.42, co * 0.28, 0.96 * k);
        gfx.ring(1, '#58c0ff', X, Y - 2, co * 0.48, co * 0.32, 3, 0.9 * k);
        if (net.bat()) {
          net.toiNen(X, Y, 134, 0.35, 0.55 * k);
          for (let i = 0; i < 3; i++) {
            const u = 1 - ((t * 1.2 + i / 3) % 1);
            net.song(X, Y, 26 + 98 * u, 0.35, { el: 'thuy', alpha: 0.68 * k * (1 - u) });
          }
          net.chem(X, Y, co * 1.32, -t * 6.5, 0.3, { el: 'thuy', cung: 4.8, alpha: 0.88 * k });
          net.chem(X, Y, co * 0.96, -t * 9.0 + 2.1, 0.28, { el: 'trang', el2: 'thuy', cung: 3.6, alpha: 0.65 * k });
        } else {
          gfx.ring(0, c, X, Y, R * k, R * 0.68 * k, 2.8, 0.85 * k);
        }
        // tia nước bị hút xoắn vào hố đen
        for (let i = 0; i < 8; i++) {
          const u = (t * 1.3 + i * 0.125) % 1;
          const z = i * 0.785 - t * 3.8;
          const r1 = 104 * (1 - u);
          const r2 = r1 * 0.75;
          gfx.line(
            1,
            '#7ce0ff',
            X + Math.cos(z) * r1,
            Y + Math.sin(z) * r1 * 0.68,
            X + Math.cos(z + 0.25) * r2,
            Y + Math.sin(z + 0.25) * r2 * 0.68,
            2.4,
            u * k,
          );
        }
        gfx.light(X, Y, 195, c, 0.85 * k);
      },
      () => {
        screenFlash('#9be0ff', 0.24);
        noLon(T.x, T.y, 98, 'thuy', v * 0.55, {
          noReact: true,
          stun: 0.75,
          knock: 95,
          cot: 280,
          rung: 14,
          khung: 0.1,
        });
        addFx({
          l: 0.82,
          draw() {
            const u = this.t / 0.82;
            const k = 1 - u;
            if (net.bat()) {
              net.cot(T.x, T.y + 8, 92 * (1 - u * 0.22), 290, u, { el: 'thuy', el2: 'trang', manh: 1.55 });
              net.song(T.x, T.y, 118 * u + 20, u, { el: 'thuy', manh: 1.3 });
              net.hat({
                x: T.x,
                y: T.y - 36,
                el: 'thuy',
                loai: LoaiHat.GIOT_NUOC,
                soLuong: 6,
                tocDo: 185,
                co: 4.8,
                doi: 0.6,
                bayLen: 150,
              });
            } else {
              gfx.line(1, c, T.x, T.y, T.x, T.y - 210, 44 * k, 0.75 * k);
              gfx.line(1, '#e6fbff', T.x, T.y, T.x, T.y - 210, 16 * k, 0.9 * k);
            }
            veAnh(OAnh.RONG_NUOC, 'thuy', T.x, T.y - 28 - 95 * u, 66, k, { rot: -0.6, nhuom: 0.72, sang: 1.2 });
          },
        });
      },
    );
  },

  // tám ngọn núi đá nâu sẫm dựng thành vòng nhốt bầy rồi đổ sập vào giữa
  hau_tho_c(v, q) {
    const T = aim(q.a, 86);
    const c = color('tho');
    const R = 84;
    const SAP = 0.96;
    playSound('hit_heavy', 0.5, 0.65);
    haSangCanh(1.85);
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
    addFx({
      l: SAP,
      draw() {
        const t = this.t;
        const len = muot(clamp(t / 0.28, 0, 1));
        const doVao = muot(clamp((t - 0.6) / 0.36, 0, 1));
        veTran(T.x, T.y, R * (1.06 - doVao * 0.4), 'tho', Math.min(1, t * 5), t, 3, 0.88);
        for (let i = 0; i < 8; i++) {
          const [ox, oy] = dinh[i];
          const x = ox + (T.x - ox) * doVao * 0.72;
          const y = oy + (T.y - oy) * doVao * 0.72;
          const nghieng = Math.sign(T.x - ox || 1) * doVao * 0.95;
          veNui(x, y, 22 * len + 4 * doVao, 66 * len, nghieng, 0.96);
          if (net.bat() && t < 0.36) {
            net.cot(ox, oy + 4, 22, 68 * len, t / 0.36, { el: 'tho', el2: 'bui', alpha: 0.68 });
          }
        }
        gfx.light(T.x, T.y, 185, c, 0.8 * len);
      },
      end() {
        screenFlash('#ffe0a8', 0.2);
        noLon(T.x, T.y, 96, 'tho', v * 0.75, {
          noReact: true,
          stun: 0.9,
          cot: 185,
          rung: 14,
          khung: 0.1,
        });
        // khối đá vỡ và khói bụi đất đặc trưng
        addFx({
          l: 0.68,
          draw() {
            const u = this.t / 0.68;
            const k = 1 - u;
            veNui(T.x, T.y + 4, 42 * (1 - u * 0.3), 86 * k, 0, 0.82 * k);
            if (net.bat()) {
              net.khoi(T.x, T.y, 96, u, { el: 'bui', alpha: 0.68 * k });
              net.song(T.x, T.y, 110 * u + 20, u, { el: 'tho', manh: 1.35 });
            }
          },
        });
        if (net.bat()) {
          net.hat({ x: T.x, y: T.y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 28, tocDo: 225, co: 5.5, doi: 0.75, bayLen: 125 });
        }
      },
    });
  },

  // chòm bảy sao sáng rõ nối nét tinh đồ trên đầu, lần lượt rơi thành sao băng tinh quang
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
      { x: p.x - 90, y: p.y - 68 },
      { x: p.x - 54, y: p.y - 76 },
      { x: p.x - 18, y: p.y - 70 },
      { x: p.x + 18, y: p.y - 62 },
      { x: p.x + 54, y: p.y - 54 },
      { x: p.x + 86, y: p.y - 64 },
      { x: p.x + 64, y: p.y - 84 },
    ];
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        // dải trời đêm mờ làm nổi chòm sao Bắc Đẩu trên nền tuyết sáng
        if (net.bat()) {
          net.toiNen(p.x, p.y - 68, 128, 0.35, 0.38 * k);
        }
        // tinh đồ nối bảy vì sao lung linh
        for (let i = 0; i < 6; i++) {
          const a0 = sao[i];
          const b0 = sao[i + 1];
          if (net.bat()) {
            net.doanTia(a0.x, a0.y, b0.x, b0.y, 2.2, { el: 'trang', alpha: 0.55 * k });
          } else {
            gfx.line(1, '#dce8ff', a0.x, a0.y, b0.x, b0.y, 1.5, 0.55 * k);
          }
        }
        for (let i = 0; i < 7; i++) {
          const a0 = sao[i];
          const con = t < 0.18 + i * 0.18;
          if (!con) {
            continue;
          }
          const rr = i == 6 ? 14 : 9;
          gfx.glow(a0.x, a0.y, rr * 2.2, i == 6 ? '#ffe48a' : '#bfe0ff', 0.75 * k);
          gfx.ell(1, '#ffffff', a0.x, a0.y, rr * 0.45, rr * 0.45, 0.98 * k);
          if (net.bat()) {
            net.doanTia(a0.x - rr * 1.4, a0.y, a0.x + rr * 1.4, a0.y, 2.4, { el: 'trang', alpha: 0.9 * k });
            net.doanTia(a0.x, a0.y - rr * 1.4, a0.x, a0.y + rr * 1.4, 2.4, { el: 'trang', alpha: 0.9 * k });
          }
        }
        gfx.light(p.x, p.y - 60, 220, '#b5c8ff', 0.8 * k);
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
          { t: cuoi ? 0.36 : 0.24, h: 175, nghieng: -0.32, tran: cuoi },
          (bx, by, k, u) => {
            const rr = (cuoi ? 22 : 12) + 6 * u;
            gfx.ell(1, '#ffffff', bx, by - 6, rr * 0.55, rr * 0.55, 0.96 * k);
            if (net.bat()) {
              net.cau(bx, by - 6, rr, Math.atan2(1, -0.32), { el: elMau, el2: 'trang', alpha: 0.96 * k, duoi: 3.4 });
              net.doanTia(bx - rr * 1.6, by - 6, bx + rr * 1.6, by - 6, 3, { el: 'trang', alpha: 0.9 * k });
              net.doanTia(bx, by - 6 - rr * 1.6, bx, by - 6 + rr * 1.6, 3, { el: 'trang', alpha: 0.9 * k });
            } else {
              gfx.glow(bx, by - 6, rr * 1.5, '#ffffff', 0.9 * k);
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
            });
            if (cuoi) {
              screenFlash('#e6e0ff', 0.22);
            }
          },
        );
      });
    }
  },

  // Nhất Niệm Khai Thiên: trời tối sầm, điểm sáng rạch ngang, hai nửa trời đất tách đôi rực sáng rồi bộc phát (~2 giây)
  khai_thien(v, q) {
    const T = aim(q.a, 94);
    const a = q.a;
    const LEN = 440;
    const x0 = T.x - Math.cos(a) * LEN * 0.5;
    const y0 = T.y - Math.sin(a) * LEN * 0.5;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const TU = 0.54;
    const TACH = 0.84;
    playSound('portal', 0.38, 0.75);
    haSangCanh(2.05, 1.85);
    // Mở màn (0..0.54s): trời tối lại, ánh sáng gom chặt về một điểm chói giữa không trung
    addFx({
      l: TU,
      draw() {
        const t = this.t;
        const u = t / TU;
        const thu = 1 - muot(u);
        if (net.bat()) {
          net.toiNen(T.x, T.y - 12, 240, 0.35, 0.52 * Math.min(1, u * 2.4));
          net.tran(T.x, T.y, 108 * (0.2 + 0.8 * thu), 0.25, {
            el: 'trang',
            kieu: 3,
            alpha: 0.82 * Math.min(1, u * 4),
            rot: t * 2.2,
          });
          for (let i = 0; i < 8; i++) {
            const z = (i * TAU) / 8 + t * 1.5;
            const r = 130 * thu + 10;
            net.doanTia(T.x + Math.cos(z) * r, T.y - 14 + Math.sin(z) * r * 0.68, T.x, T.y - 14, 2.8, {
              el: i % 2 ? 'kim' : 'trang',
              alpha: 0.78 * u,
            });
          }
          net.cau(T.x, T.y - 14, 8 + 20 * u * u, 0, { el: 'trang', alpha: 1, duoi: 1.1 });
        } else {
          gfx.ell(0, '#070610', T.x, T.y, 170 * u, 115 * u, 0.45);
          gfx.glow(T.x, T.y - 14, 14 + 26 * u, '#ffffff', 0.95);
        }
        gfx.light(T.x, T.y - 14, 160 + 115 * u, '#fff6dc', 0.92 * u);
      },
      end() {
        // Cao trào 1 (0.54..1.38s): vết nứt mở ngang trời, hai nửa Trời (kim bạch) và Đất (tử lam) tách xa nhau
        screenFlash('#ffffff', 0.36);
        game.stop = Math.max(game.stop ?? 0, 0.1);
        shakeScreen(14);
        playSound('slash', 0.38, 0.9);
        ranhDat(T.x - Math.cos(a) * 80, T.y - Math.sin(a) * 80, a, 'kim', 1.45, 1.8);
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
            const rong = 14 + muot(clamp(u / 0.62, 0, 1)) * 44;
            const k = hien(t, TACH, 0.04, 0.14);
            if (net.bat()) {
              net.toiNen(T.x, T.y - 12, 245, 0.35, 0.48 * k);
              // nửa Trời dâng lên (kim bạch) và nửa Đất tách xuống (tử lam)
              net.tia(x0 - nx * rong, y0 - 12 - ny * rong, LEN, 40, a, 0.24, {
                el: 'kim',
                el2: 'trang',
                day: 2.0,
                alpha: 0.94 * k,
              });
              net.tia(x0 + nx * rong, y0 - 12 + ny * rong, LEN, 40, a, 0.24, {
                el: 'loi',
                el2: 'thuy',
                day: 2.0,
                alpha: 0.94 * k,
              });
              // khe sáng khai thiên giữa hai nửa
              net.tia(x0, y0 - 12, LEN, Math.max(16, rong * 1.15), a, 0.2, { el: 'trang', day: 2.4, alpha: 0.98 * k });
              net.set(
                x0 + Math.cos(a) * 32,
                y0 - 12 + Math.sin(a) * 32,
                x0 + Math.cos(a) * (LEN - 32),
                y0 - 12 + Math.sin(a) * (LEN - 32),
                u,
                { el: 'trang', day: 2.4, alpha: 0.9 * k },
              );
              net.hat({ x: T.x, y: T.y - 14, el: 'kim', loai: LoaiHat.DOM, soLuong: 4, tocDo: 170, co: 4.6, doi: 0.6 });
            } else {
              gfx.line(
                1,
                '#ffe49e',
                x0 - nx * rong,
                y0 - 12 - ny * rong,
                x0 - nx * rong + Math.cos(a) * LEN,
                y0 - 12 - ny * rong + Math.sin(a) * LEN,
                9,
                0.9 * k,
              );
              gfx.line(
                1,
                '#a98cff',
                x0 + nx * rong,
                y0 - 12 + ny * rong,
                x0 + nx * rong + Math.cos(a) * LEN,
                y0 - 12 + ny * rong + Math.sin(a) * LEN,
                9,
                0.9 * k,
              );
              gfx.line(1, '#ffffff', x0, y0 - 12, x0 + Math.cos(a) * LEN, y0 - 12 + Math.sin(a) * LEN, 12, 0.95 * k);
            }
            veAnh(OAnh.KIEM_KHI, 'kim', T.x, T.y - 14, 112, 0.92 * k, { rot: a, nhuom: 0.22, sang: 1.35 });
            gfx.light(T.x, T.y - 12, 270, '#fff4d0', k);
          },
          end() {
            // Cao trào 2 (1.38..2.05s): khai thiên bộc phát dọc vết nứt, không che bằng vòng bát quái
            screenFlash('#fff6d6', 0.28);
            noLon(T.x, T.y, 114, 'kim', v * 0.55, {
              noReact: true,
              hitEl: null,
              stun: 0.9,
              cot: 265,
              rung: 14,
              khung: 0.1,
              tieng: 0.6,
            });
            addFx({
              l: 0.68,
              draw() {
                const u = this.t / 0.68;
                const k = 1 - u;
                if (net.bat()) {
                  net.tia(x0, y0 - 12, LEN, 108 * k + 12, a, 0.2 + u * 0.8, {
                    el: 'trang',
                    el2: 'kim',
                    day: 2.4,
                    alpha: 0.96 * k,
                  });
                  net.cot(T.x, T.y + 6, 86 * (1 - u * 0.2), 275, u, { el: 'kim', el2: 'trang', manh: 1.5 });
                  net.song(T.x, T.y, 165 * u + 32, u, { el: 'kim', manh: 1.4 });
                  net.song(T.x, T.y, 130 * u + 18, u, { el: 'loi', manh: 1.25 });
                }
              },
            });
            ringFx(T.x, T.y, 132, '#fff4c8', 0.55, 0);
            addSparks(T.x, T.y - 14, '#fff2c4', 28, 220, { up: 90, l: 1.3 });
          },
        });
      },
    });
  },
};
