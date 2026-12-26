// Thần thông của hai công pháp Hoàng cấp và mười công pháp Địa cấp mới (T86 đợt 1, docs/93).
import type { ElementId, Foe } from '../types';
import { boltFx, burstFx, ringFx } from '../combat/fx';
import { ranhDat } from '../combat/hu-anh';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game, napLinh } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bay, bongMem, bungNhanh, dauDat, hien, muot, noLon, quaDa, tuoi, veAnh, veAnhDac, veBinh, vongTron } from './dai-chieu';
import { foesIn } from './shared';
import { aim, area, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { trongDai } from './tran-phai-chung';

/** Đang có trạng thái bất lợi hoặc mang ấn hệ */
export const coAnHoacTrangThai = (e: Foe) => !!e.mark || e.burn > 0 || e.slow > 0 || e.stun > 0 || e.frozen > 0 || e.sunder > 0;

/** Vừa lướt né xuyên đòn địch trong 1,5 giây gần đây */
export const vuaNeSat = () => game.t - (game.neLan ?? -9) <= 1.5;

/** Quái trong dải thẳng phía trước theo hướng a */
const hangTruoc = (x: number, y: number, a: number, len = 195, halfW = 36) =>
  trongDai(x, y, a, len, halfW, 0).sort((u, v) => dist(u, { x, y }) - dist(v, { x, y }));

/** Vẽ một đoạn tia năng lượng gọn: dùng WebGL khi bật, về gfx.line khi tắt */
function veDoan(ax: number, ay: number, bx: number, by: number, w: number, el: string, el2: string, c: string, k: number) {
  if (net.bat()) {
    net.doanTia(ax, ay, bx, by, w, { el, el2, alpha: 0.92 * k });
  } else {
    gfx.line(1, c, ax, ay, bx, by, w * 0.9, 0.88 * k);
    gfx.line(1, '#ffffff', ax, ay, bx, by, Math.max(1, w * 0.35), 0.85 * k);
  }
}

export const TAN_DIA_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // ===== Hoàng cấp =====
  // 1. Thạch Cố Trấn Nguyên Công: đứng yên khi bị đánh dựng trận đá vuông, dưới 60% máu mạnh thêm 50%
  thach_co_quyet(v) {
    const p = game.p;
    if (p.moving) return false;
    const yeu = p.hp < p.max * 0.6;
    const mul = yeu ? 1.5 : 1;
    addShield(p.max * 0.1 * mul, 5);
    const { x, y } = p;
    const c = color('tho');
    const R = 74;
    const L = 0.92;
    playSound('parry', 0.62, 0.52);
    dauDat(x, y, R * 0.9, 'tho', 'dat', 1.35);
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.14, 0.34);
        const pop = quaDa(clamp(this.t / 0.22, 0, 1));
        const r = R * (0.45 + 0.55 * muot(clamp(this.t / 0.38, 0, 1)));
        const goc: [number, number][] = [
          [x, y - r * 0.68],
          [x + r, y],
          [x, y + r * 0.68],
          [x - r, y],
        ];
        veAnhDac(OAnh.BAT_QUAI, 'tho', x, y, 42 * pop, 0.62 * k, { det: 0.66, nhuom: 0.4, sang: 1.15, nen: 0.4 });
        for (let i = 0; i < 4; i++) {
          const [ax, ay] = goc[i];
          const [bx, by] = goc[(i + 1) % 4];
          veDoan(ax, ay, bx, by, yeu ? 4.4 : 3.2, 'tho', yeu ? 'kim' : 'trang', c, k);
          veAnhDac(OAnh.NUI, 'tho', ax, ay - 10, (yeu ? 26 : 21) * Math.min(1.06, pop), 0.9 * k, {
            nhuom: 0.08,
            sang: 1.24,
            nen: 0.5,
          });
        }
        gfx.light(x, y - 6, 150, c, 0.78 * k);
      },
    });
    later(0.22, () => {
      area(x, y, R, v * mul, 'tho', { stun: yeu ? 0.5 : 0.3, knockback: 110 });
      shakeScreen(yeu ? 7 : 5);
      playSound('explosion', 0.78, 0.45);
      if (net.bat()) {
        net.hat({ x, y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 18, tocDo: 175, co: 4.5, doi: 0.58, bayLen: 85 });
      } else {
        ringFx(x, y, R, c, 0.4, 0);
      }
    });
  },

  // 2. Chấn Lôi Phá Trận Quyết: đòn kết khi >=2 quái thẳng hàng phóng thương sét xuyên hàng
  chan_loi_quyet(v, q) {
    const p = game.p;
    const list = hangTruoc(p.x, p.y, q.a, 195, 38);
    if (list.length < 2) return false;
    const { x: x0, y: y0 } = p;
    const a = q.a;
    const LEN = 195;
    const x1 = x0 + Math.cos(a) * LEN;
    const y1 = y0 + Math.sin(a) * LEN;
    const c = color('loi');
    const L = 0.68;
    playSound('magic_hit', 1.15, 0.5);
    ranhDat(x0 + Math.cos(a) * 18, y0 + Math.sin(a) * 18, a, 'loi', 1.1, 1.35);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.34, 0, 1);
        const lao = bungNhanh(clamp(u / 0.42, 0, 1));
        const hx = x0 + Math.cos(a) * (18 + LEN * lao);
        const hy = y0 - 12 + Math.sin(a) * (18 + LEN * lao);
        if (net.bat()) {
          net.tia(x0, y0 - 12, LEN * lao, 24 * (1 - u * 0.45), a, 0.22 + u * 0.65, { el: 'loi', el2: 'trang', alpha: 0.92 * k });
          net.set(x0, y0 - 14, hx, hy, u, { el: 'loi', day: 2.3, seed: 0.13 });
          net.set(x0 - Math.sin(a) * 9, y0 - 10 + Math.cos(a) * 9, hx, hy, u, { el: 'trang', day: 1.3, seed: 0.47 });
        } else {
          gfx.line(1, c, x0, y0 - 12, hx, hy, 7 * k, 0.72 * k);
          gfx.line(1, '#ffffff', x0, y0 - 12, hx, hy, 2.2 * k, 0.95 * k);
        }
        veBinh('thuong', 'loi', hx - Math.cos(a) * 28, hy - Math.sin(a) * 28, a, 76, 0.92 * k, 1.55);
        gfx.light(hx, hy, 130, c, 0.85 * k);
      },
    });
    list.forEach((e, i) => {
      later(0.05 + i * 0.055, () => {
        if (e.dead) {
          return;
        }
        hurt(e, v * (i > 0 ? 1.35 : 1), 'loi', { a, stun: 0.25, knockback: 45 });
        burstFx(e.x, e.y - 10, 22, 'loi', 0.9);
        if (!net.bat()) {
          boltFx({ x: x0, y: y0 - 12 }, e, c);
        }
      });
    });
    if (net.bat()) {
      net.hat({ x: x1, y: y1 - 8, el: 'loi', loai: LoaiHat.SET_CON, soLuong: 14, tocDo: 170, co: 4.2, doi: 0.5, bayLen: 70 });
    }
    shakeScreen(5);
  },

  // ===== Địa cấp =====
  // 3. Không Minh Tụ Tức Quyết: đứng yên khi có quái gần -> thu khí về tâm rồi bung sóng, hồi 8% linh lực
  khong_minh_quyet(v) {
    const p = game.p;
    if (p.moving || !foesIn(p.x, p.y, 110).length) return false;
    const { x, y } = p;
    const R = 92;
    const TU = 0.42;
    const c = '#a6e8ff';
    playSound('portal', 1.25, 0.42);
    addFx({
      l: TU,
      draw() {
        const u = this.t / TU;
        const co = 1 - muot(u) * 0.62;
        const k = Math.min(1, u * 5);
        veAnhDac(OAnh.BAT_QUAI, 'thuy', x, y, 58 * co, 0.72 * k, {
          det: 0.66,
          rot: -this.t * 3.4,
          nhuom: 0.35,
          sang: 1.26,
          nen: 0.42,
        });
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + this.t * 2.2;
          const r1 = 84 * (1 - u * 0.78);
          const r2 = Math.max(8, r1 - 22);
          const cz = Math.cos(z);
          const sz = Math.sin(z) * 0.66;
          veDoan(x + cz * r1, y - 10 + sz * r1, x + cz * r2, y - 10 + sz * r2, 2.6, 'trang', 'thuy', c, k);
        }
        gfx.light(x, y - 10, 125, c, 0.72 * k);
      },
      end() {
        napLinh(p.mpMax * 0.08);
        area(x, y, R, v, null, { knockback: 90, stun: 0.25 });
        shakeScreen(6);
        playSound('magic_hit', 1.35, 0.45);
        addFx({
          l: 0.56,
          draw() {
            const u = this.t / 0.56;
            const k = (1 - u) ** 1.2;
            const rr = 18 + R * muot(u);
            if (net.bat()) {
              net.song(x, y, rr, u, { el: 'trang', el2: 'bang', manh: 1.32, alpha: 0.92 * k });
              net.song(x, y, rr * 0.72, u, { el: 'thuy', manh: 1.1, alpha: 0.72 * k });
              net.no(x, y - 10, 44 * (0.7 + 0.5 * u), u, { el: 'trang', alpha: 0.65 * k });
            } else {
              gfx.ring(1, '#ffffff', x, y, rr, rr * 0.68, 3, 0.9 * k);
              gfx.ring(1, c, x, y, rr * 0.76, rr * 0.52, 1.8, 0.7 * k);
            }
            gfx.light(x, y - 8, 170, c, 0.8 * k);
          },
        });
        addSparks(x, y - 10, '#e6f9ff', 16, 155, { up: 55 });
      },
    });
  },

  // 4. Cổ Đằng Phược Mạch Kinh: tung chiêu khi dồn >=2 quái tụ gần nhau -> đan lưới tơ mộc rồi siết nổ tâm
  co_dang_kinh(v, q) {
    const T = aim(q.a, 78);
    const list = near(T, 95, 5);
    if (list.length < 2) return false;
    const mul = list.length >= 3 ? 1.4 : 1;
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    const c = color('moc');
    const L = 0.82;
    playSound('chop', 1.05, 0.45);
    dauDat(cx, cy, 74, 'moc', 'nut', 1.4);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const siet = bungNhanh(clamp((u - 0.46) / 0.54, 0, 1));
        const k = hien(this.t, L, 0.14, 0.1);
        const pts = list.map((e) => ({ x: e.x + (cx - e.x) * siet * 0.6, y: e.y - 10 + (cy - e.y) * siet * 0.6 }));
        for (let i = 0; i < pts.length; i++) {
          const a0 = pts[i];
          const b0 = pts[(i + 1) % pts.length];
          veDoan(a0.x, a0.y, b0.x, b0.y, 3.4, 'moc', '#d9ff8a', c, k);
          veDoan(cx, cy - 10, a0.x, a0.y, 2.2, 'moc', 'moc', '#d9ff8a', k * 0.8);
        }
        veAnhDac(OAnh.LOC_LA, 'moc', cx, cy - 8, 42 * (1 - siet * 0.3) * quaDa(clamp(u * 3, 0, 1)), 0.84 * k, {
          det: 0.7,
          rot: this.t * 2.4,
          nhuom: 0.34,
          sang: 1.15,
          nen: 0.44,
        });
        gfx.light(cx, cy - 8, 155, c, 0.78 * k);
      },
      end() {
        const trung = noLon(cx, cy, 78, 'moc', v * mul, {
          noReact: true,
          stun: 0.35,
          hut: 0.06,
          cot: 110,
          rung: 7,
          khung: 0.04,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.2,
          dat: 'nut',
        });
        for (const e of trung) {
          e.slow = Math.max(e.slow, 3);
          if (e.k != 'boss' && e.k != 'coc') e.pull = { x: cx, y: cy, t: 0.28 };
        }
      },
    });
  },

  // 5. Sa Lôi Khai Mạch Giải: bạo kích ở tầm 25..105 đóng 5 kim sét hình ngũ giác, có ấn/trạng thái thì sét nhảy thêm 2 con
  sa_loi_chan_giai(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e) return false;
    const d = dist(p, e);
    if (d < 25 || d > 105) return false;
    const bonus = coAnHoacTrangThai(e);
    const { x, y } = e;
    const c = color('loi');
    const pts = Array.from({ length: 5 }, (_, i) => vongTron(x, y, 52, i, 5, -Math.PI / 2));
    const L = 0.62;
    playSound('magic_hit', 1.3, 0.48);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.14);
        const cam = clamp(u / 0.35, 0, 1);
        for (let i = 0; i < 5; i++) {
          const [px, py] = pts[i];
          const [qx, qy] = pts[(i + 2) % 5];
          const drop = (1 - cam) * 54;
          if (net.bat()) {
            net.tia(px, py - drop - 32, 34, 8, Math.PI / 2, 0.25, { el: 'trang', el2: 'loi', alpha: 0.94 * k });
            if (u > 0.28) {
              net.set(px, py - 8, qx, qy - 8, u, { el: 'loi', day: 1.5, seed: i * 0.19 });
            }
          } else {
            gfx.line(1, '#ffffff', px, py - drop - 30, px, py - drop, 3, 0.95 * k);
            if (u > 0.28) {
              gfx.line(1, c, px, py - 8, qx, qy - 8, 2, 0.85 * k);
            }
          }
        }
        gfx.light(x, y - 10, 145, c, 0.85 * k);
      },
      end() {
        noLon(x, y, 56, 'loi', v, {
          noReact: true,
          stun: 0.3,
          cot: 125,
          rung: 7,
          khung: 0.04,
          anh: OAnh.SET_TIM,
          nhuomAnh: 0.12,
          dat: 'nut',
        });
        if (!bonus) {
          return;
        }
        near({ x, y }, 135, 4)
          .filter((f) => f !== e)
          .slice(0, 2)
          .forEach((f, idx) => {
            later(0.08 * (idx + 1), () => {
              if (f.dead) {
                return;
              }
              if (net.bat()) {
                addFx({
                  l: 0.32,
                  draw() {
                    net.set(x, y - 12, f.x, f.y - 12, this.t / 0.32, { el: 'loi', day: 2.2, seed: idx * 0.31 });
                  },
                });
              } else {
                boltFx({ x, y }, f, c);
              }
              hurt(f, v * 0.55, 'loi', { stun: 0.25 });
              burstFx(f.x, f.y - 10, 20, 'loi', 0.85);
            });
          });
      },
    });
  },

  // 6. Hoàng Thổ Phục Ma Điển: bị đánh khi >=2 quái vây gần -> dựng đôi vách đá kẹp sập, khiên 12%
  hoang_tho_dien(v, q) {
    const p = game.p;
    if (foesIn(p.x, p.y, 75).length < 2) return false;
    addShield(p.max * 0.12, 5.5);
    const { x, y } = p;
    const nx = -Math.sin(q.a);
    const ny = Math.cos(q.a);
    const c = color('tho');
    const L = 0.72;
    playSound('hit_heavy', 0.58, 0.58);
    dauDat(x, y, 80, 'tho', 'dat', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const pop = quaDa(clamp(u / 0.3, 0, 1));
        const ep = bungNhanh(clamp((u - 0.45) / 0.55, 0, 1));
        const k = hien(this.t, L, 0.12, 0.08);
        const cach = 62 * (1 - ep * 0.62);
        for (const s of [-1, 1]) {
          const wx = x + nx * s * cach;
          const wy = y + ny * s * cach * 0.72;
          bongMem(wx, wy + 5, 42 * Math.min(1, pop), 0.58 * k, 0.52);
          veAnhDac(OAnh.NUI, 'tho', wx, wy - 18, 48 * Math.min(1.08, pop), 0.96 * k, {
            rot: -s * ep * 0.28,
            nhuom: 0.06,
            sang: 1.28,
            nen: 0.62,
          });
        }
        gfx.light(x, y - 10, 155, c, 0.78 * k);
      },
      end() {
        noLon(x, y, 78, 'tho', v, {
          noReact: true,
          stun: 0.55,
          knock: 120,
          cot: 135,
          rung: 10,
          khung: 0.05,
          anh: OAnh.NUI,
          nhuomAnh: 0.06,
          dat: 'dat',
        });
      },
    });
  },

  // 7. Xích Linh Phần Ảnh Quyết: đứng yên đánh đủ 6 đòn thường -> đôi xà lửa xoắn kép lao nổ, quái đang cháy thêm 45%
  xich_linh_quyet(v, q) {
    const p = game.p;
    if (p.moving || !foesIn(p.x, p.y, 160).length) return false;
    // Ghi nhận những quái đang cháy ngay lúc ra chiêu, tránh phần bay đầu đốt rồi tự kích thưởng
    const dangChay = new Set<Foe>(game.foes.filter((e) => !e.dead && e.burn > 0));
    const T = aim(q.a, 82);
    const { x: x0, y: y0 } = p;
    const a = angleTo(p, T);
    const len = clamp(dist(p, T) + 12, 56, 155);
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const c = color('hoa');
    const L = 0.54;
    playSound('fireball', 0.92, 0.5);
    bay(
      L,
      (u) => [x0 + Math.cos(a) * len * u, y0 + Math.sin(a) * len * u, a],
      30,
      v * 0.35,
      'hoa',
      { noReact: true, toiDa: 1 },
      (X, Y, r, k, t) => {
        const w = Math.sin((t / L) * TAU * 2) * 18;
        for (const s of [-1, 1]) {
          const sx = X + nx * w * s;
          const sy = Y - 12 + ny * w * s * 0.72;
          if (net.bat()) {
            net.cau(sx, sy, 12, r, { el: s > 0 ? 'hoa' : '#ffb84a', el2: 'trang', alpha: 0.95 * k, duoi: 2.8 });
            net.hat({ x: sx, y: sy, el: 'hoa', loai: LoaiHat.TIA_LUA, soLuong: 1, tocDo: 75, co: 3.6, doi: 0.4 });
          } else {
            gfx.glow(sx, sy, 14, c, 0.62 * k);
            gfx.ell(1, '#fff2c4', sx, sy, 4.5, 4.5, 0.9 * k);
          }
        }
      },
      (X, Y) => {
        for (const e of foesIn(X, Y, 62)) {
          hurt(e, v * 0.65 * (dangChay.has(e) ? 1.45 : 1), 'hoa', { stun: 0.22 });
          e.burn = Math.max(e.burn, 3.5);
        }
        shakeScreen(8);
        playSound('explosion', 0.95, 0.52);
        dauDat(X, Y, 56, 'hoa', 'chay', 1.35);
        addFx({
          l: 0.58,
          draw() {
            const u = this.t / 0.58;
            const k = (1 - u) ** 1.25;
            if (net.bat()) {
              if (this.t < 0.065) {
                net.no(X, Y - 6, 48, this.t / 0.065, { el: 'trang', alpha: 0.92 });
              }
              net.no(X, Y - 6, 62, u, { el: 'hoa', manh: 1.3 });
              net.song(X, Y, 86 * u + 14, u, { el: 'hoa', manh: 1.2 });
            } else {
              ringFx(X, Y, 64, c, 0.35, 0);
            }
            veAnhDac(OAnh.DUNG_NHAM, 'hoa', X, Y - 10, 56 * quaDa(clamp(u * 4, 0, 1)), 0.9 * k, {
              tuoi: tuoi(this.t, 0.58, 0.28),
              nhuom: 0.1,
              sang: 1.28,
              nen: 0.44,
            });
          },
        });
      },
    );
  },

  // 8. Thái Vi Chuyển Khí Kinh: lướt sát quái mở vòng âm dương kéo nổ, vừa né xuyên đòn địch tăng 50% và hồi 6% máu
  thai_vi_chuyen_kinh(v, q) {
    const p = game.p;
    const ne = vuaNeSat();
    if (!ne && !foesIn(q.x, q.y, 62).length) return false;
    const { x, y } = q;
    const mul = ne ? 1.5 : 1;
    const L = 0.68;
    const R = 74;
    playSound('portal', 0.85, 0.5);
    if (ne) {
      healHero(p.max * 0.06);
    }
    for (const e of foesIn(x, y, R + 18)) {
      if (e.k != 'boss' && e.k != 'coc') {
        e.pull = { x, y, t: 0.34 };
      }
    }
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.1);
        veAnhDac(OAnh.HO_DEN, 'loi', x, y - 6, 48 * quaDa(clamp(u * 3, 0, 1)), 0.86 * k, {
          det: 0.72,
          rot: -this.t * 4.5,
          nhuom: 0.18,
          sang: 1.24,
          nen: 0.54,
        });
        if (net.bat()) {
          net.chem(x, y - 8, R * 0.88, this.t * 5.2, 0.28, { el: 'kim', cung: 2.5, day: 1.5, alpha: 0.92 * k });
          net.chem(x, y - 8, R * 0.88, this.t * 5.2 + Math.PI, 0.28, { el: 'loi', cung: 2.5, day: 1.5, alpha: 0.92 * k });
        } else {
          gfx.ring(1, '#ffe28a', x, y, R * 0.82, R * 0.56, 3, 0.88 * k);
          gfx.ring(1, '#b68cff', x, y, R * 0.56, R * 0.38, 2.2, 0.85 * k);
        }
        gfx.light(x, y - 8, 165, ne ? '#ffe89c' : '#bfa0ff', 0.88 * k);
      },
      end() {
        noLon(x, y, R, 'loi', v * mul, {
          noReact: true,
          hitEl: null,
          stun: ne ? 0.5 : 0.3,
          cot: 130,
          rung: ne ? 10 : 7,
          khung: 0.05,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
      },
    });
  },

  // 9. Ngân Ba Đảo Hải Kinh: bạo kích trong tầm 95 mở gương nước phóng cột sóng ngược; trúng quái bị chậm/ấn dội thêm nhịp 2
  ngan_ba_hai_kinh(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e || dist(p, e) > 95) return false;
    const doi = e.slow > 0 || !!e.mark;
    const { x, y } = e;
    const c = color('thuy');
    const L = 0.88;
    playSound('magic_cast', 1.1, 0.48);
    dauDat(x, y, 64, 'thuy', 'nuoc', 1.45);
    addFx({
      lay: 0,
      l: L,
      draw() {
        const k = hien(this.t, L, 0.14, 0.3);
        veAnhDac(OAnh.TRANG, 'thuy', x, y, 48 * quaDa(clamp(this.t / 0.22, 0, 1)), 0.84 * k, {
          det: 0.62,
          rot: this.t * 1.4,
          nhuom: 0.32,
          sang: 1.28,
          nen: 0.46,
        });
        gfx.light(x, y, 145, c, 0.72 * k);
      },
    });
    const phun = (luc: number, lan: number) => {
      const trung = noLon(x, y, lan ? 66 : 56, 'thuy', luc, {
        noReact: true,
        stun: 0.24,
        cot: lan ? 175 : 135,
        rung: lan ? 8 : 6,
        khung: 0.03,
        nut: lan == 0,
        dat: 'nuoc',
        anh: OAnh.SONG_THAN,
        nhuomAnh: 0.12,
      });
      for (const f of trung) {
        f.slow = Math.max(f.slow, 2.6);
      }
    };
    later(0.18, () => phun(v, 0));
    if (doi) {
      later(0.46, () => phun(v * 0.55, 1));
    }
  },

  // 10. Thanh Phong Cắt Ảnh Kinh: lướt sát quái căng 6 sợi chỉ gió cắt ngang; vừa né xuyên đòn địch nổ thêm nhịp 45%
  thanh_phong_buoc(v, q) {
    const ne = vuaNeSat();
    const { x: x0, y: y0, a } = q;
    if (!ne && !foesIn(x0, y0, 65).length && !trongDai(x0, y0, a, 85, 42, 0).length) return false;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const nx = -sa;
    const ny = ca;
    const c = color('phong');
    const L = 0.74;
    playSound('swing', 1.25, 0.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.28);
        const giat = u > 0.34 ? Math.sin(((u - 0.34) / 0.66) * Math.PI) : 0;
        for (let i = 0; i < 6; i++) {
          const d = -12 + i * 18;
          const mx = x0 + ca * d;
          const my = y0 - 10 + sa * d;
          const w = 52 + (i % 2) * 14;
          const el1 = i % 2 ? 'phong' : 'trang';
          veDoan(mx - nx * w, my - ny * w * 0.72, mx + nx * w, my + ny * w * 0.72, 2.2 + giat * 2.4, el1, 'phong', c, k);
        }
        if (u > 0.32) {
          veAnh(OAnh.KIEM_KHI, 'phong', x0 + ca * 34, y0 - 10 + sa * 34, 68 * quaDa(clamp((u - 0.32) * 4, 0, 1)), 0.88 * k, {
            rot: a,
            nhuom: 0.38,
            sang: 1.32,
            nen: 0.34,
          });
        }
        gfx.light(x0 + ca * 34, y0 - 8 + sa * 34, 160, c, 0.8 * k);
      },
    });
    const quet = (luc: number, stun: number) => {
      const da = new Set<Foe>();
      for (const e of [...trongDai(x0 - ca * 16, y0 - sa * 16, a, 118, 56, 0), ...foesIn(x0, y0, 56)]) {
        if (!da.has(e)) {
          da.add(e);
          hurt(e, luc, 'phong', { a, knockback: 55, stun });
          burstFx(e.x, e.y - 10, 18, 'phong', 0.85);
        }
      }
      shakeScreen(6);
      playSound('slash', 1.35, 0.45);
    };
    later(0.26, () => quet(v, 0.2));
    if (ne) {
      later(0.54, () => quet(v * 0.45, 0.15));
    }
  },

  // 11. Tứ Cực Hàn Uyên Điển: hạ quái khi quanh đó còn địch dựng lăng trụ băng bắn 4 mũi xuyên, quái chậm thêm 45% và đóng băng
  tu_cuc_bang_dien(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const list = near({ x, y }, 135, 6).filter((f) => f !== q.e);
    if (!list.length) return false;
    const c = color('bang');
    const L = 0.78;
    playSound('freeze', 0.9, 0.5);
    dauDat(x, y, 66, 'bang', 'bang', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.28);
        veAnhDac(OAnh.BANG_NO, 'bang', x, y - 16, 46 * quaDa(clamp(u * 3.4, 0, 1)), 0.92 * k, {
          rot: this.t * 1.6,
          nhuom: 0.1,
          sang: 1.3,
          nen: 0.5,
        });
        if (u > 0.18) {
          const d = 14 + 108 * muot(clamp((u - 0.18) / 0.62, 0, 1));
          for (let i = 0; i < 4; i++) {
            const f = list[i % list.length];
            const z = f ? angleTo({ x, y }, f) + (i >= list.length ? (i - 1) * 0.45 : 0) : (i * TAU) / 4;
            if (net.bat()) {
              net.tia(x, y - 10, d, 13, z, 0.28, { el: i % 2 ? 'bang' : 'trang', alpha: 0.92 * k });
            } else {
              veDoan(x, y - 10, x + Math.cos(z) * d, y - 10 + Math.sin(z) * d, 4.2, 'bang', 'trang', c, k);
            }
          }
        }
        gfx.light(x, y - 12, 165, c, 0.85 * k);
      },
    });
    later(0.24, () => {
      for (const f of list.slice(0, 4)) {
        if (f.dead) {
          continue;
        }
        const cham = f.slow > 0 || f.frozen > 0;
        hurt(f, v * (cham ? 1.45 : 1), 'bang', { stun: cham ? 0.55 : 0.2 });
        f.slow = Math.max(f.slow, 3);
        if (cham && !f.dead) {
          f.frozen = Math.max(f.frozen ?? 0, f.k == 'boss' ? 0.45 : 1.1);
        }
        burstFx(f.x, f.y - 10, 24, 'bang', 0.95);
      }
      shakeScreen(7);
      playSound('break_pot', 1.1, 0.45);
    });
  },

  // 12. Đoạn Kim Tứ Tượng Lục: áp sát trong 62 ra đòn kết gọi 4 đao vàng cắt chéo 2 nhịp, phá giáp, quái có ấn thì bạo kích
  doan_kim_luc(v, q) {
    const p = game.p;
    const gan = near(p, 62, 1)[0];
    if (!gan) return false;
    const { x, y } = gan;
    const a = q.a;
    const c = color('kim');
    const L = 0.72;
    playSound('slash', 0.72, 0.55);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.24);
        const cat = bungNhanh(clamp((u - 0.16) / 0.54, 0, 1));
        for (let i = 0; i < 4; i++) {
          const z = a + Math.PI / 4 + (i * TAU) / 4 + cat * 0.95;
          const r = 56 * (1 - cat * 0.62);
          veBinh('dao', 'kim', x + Math.cos(z) * r, y - 12 + Math.sin(z) * r * 0.7, z + Math.PI * 0.62, 58, 0.94 * k, 1.55);
        }
        if (u > 0.22) {
          veAnhDac(OAnh.CHEM_VANG, 'kim', x, y - 10, 68 * quaDa(clamp((u - 0.22) * 4, 0, 1)), 0.92 * k, {
            rot: a + u * 2.2,
            nhuom: 0.12,
            sang: 1.32,
            nen: 0.44,
          });
        }
        gfx.light(x, y - 10, 155, c, 0.85 * k);
      },
    });
    const chem = (r: number, luc: number, coBao: boolean, stun: number) => {
      for (const f of foesIn(x, y, r)) {
        hurt(f, luc, 'kim' as ElementId, { crit: coBao && coAnHoacTrangThai(f) ? 1 : 0, stun });
        f.sunder = Math.max(f.sunder, 3.5);
      }
    };
    later(0.18, () => {
      chem(56, v * 0.45, false, 0.18);
      shakeScreen(5);
    });
    later(0.44, () => {
      chem(62, v * 0.55, true, 0.28);
      if (net.bat()) {
        net.hat({ x, y: y - 10, el: 'kim', loai: LoaiHat.TIA_LUA, soLuong: 18, tocDo: 205, co: 4.5, doi: 0.55, bayLen: 85 });
      }
      dauDat(x, y, 54, 'kim', 'nut', 1.3);
      shakeScreen(8);
      playSound('hit_heavy', 1.18, 0.5);
    });
  },
};
