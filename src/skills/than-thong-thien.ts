// Thần thông của bảy công pháp Thiên cấp (T56 đợt 2b, docs/78): cảnh lớn nhiều lớp, pháp tướng và thiên tượng.
import type { Foe, Point } from '../types';
import { boltFx, burstFx, pillarFx, ringFx, slashFx } from '../combat/fx';
import { ranhDat } from '../combat/hu-anh';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bay, giang, hien, muot, noLon, veAnh, veBinh, veTran, vongTron, vung } from './dai-chieu';
import { foesIn } from './shared';
import { aim, area, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { trongDai } from './tran-phai-chung';

export const THIEN_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // sen máu đỏ thắm nở rộ quanh xác quái rồi sáu cánh bay về người hồi sinh lực
  huyet_lien(v, q) {
    const p = game.p;
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const L = 1.15;
    playSound('portal', 0.9, 0.45);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.18, 0.34);
        const mo = muot(clamp(t / 0.32, 0, 1));
        if (net.bat()) {
          net.tran(x, y, 70 * mo, 0.2 + 0.3 * (t / L), { el: 'huyet', kieu: 2, alpha: 0.9 * k, rot: t * 0.7 });
          net.anh(OAnh.SEN, x, y - 8, 60 * mo, 0.25 + 0.65 * (t / L), {
            el: 'huyet',
            alpha: 0.92 * k,
            det: 0.76,
            nhuom: 0.8,
            sang: 1.15,
          });
          // tám cánh sen đỏ xòe tròn quanh nhụy
          for (let j = 0; j < 8; j++) {
            const z = (j * TAU) / 8 + t * 0.65;
            const px = x + Math.cos(z) * 48 * mo;
            const py = y - 6 + Math.sin(z) * 32 * mo;
            net.doanTia(x, y - 6, px, py, 5.2, { el: 'huyet', el2: 'hong', alpha: 0.85 * k });
          }
        } else {
          gfx.ell(0, '#7c0a1e', x, y, 68 * mo, 44 * mo, 0.35 * k);
          gfx.ring(0, '#ff3858', x, y, 68 * mo, 44 * mo, 2.6, 0.9 * k);
          gfx.glow(x, y - 10, 44 * mo, '#ff3858', 0.65 * k);
        }
        gfx.light(x, y - 8, 165, '#ff3858', 0.9 * k);
      },
    });
    // vụ nổ thuần sắc huyết đỏ thay vì cam lửa
    later(0.24, () => {
      area(x, y, 70, v, null, { stun: 0.25 });
      shakeScreen(8);
      playSound('explosion', 1.05, 0.45);
      if (net.bat()) {
        addFx({
          l: 0.62,
          draw() {
            const u = this.t / 0.62;
            net.no(x, y - 8, 68, u, { el: 'huyet', manh: 1.3 });
            net.song(x, y, 92, u, { el: 'huyet', manh: 1.25 });
            net.cot(x, y + 4, 44, 118, u, { el: 'huyet', el2: 'hong', manh: 1.25 });
          },
        });
        net.hat({ x, y: y - 10, el: 'huyet', loai: LoaiHat.DOM, soLuong: 20, tocDo: 140, co: 4.6, doi: 0.7, bayLen: 80 });
      } else {
        ringFx(x, y, 72, '#ff3858', 0.45, 0);
        addSparks(x, y - 8, '#ff5c7a', 18, 160, { up: 70 });
      }
    });
    for (let i = 0; i < 6; i++) {
      const z = (i * TAU) / 6;
      const sx = x + Math.cos(z) * 34;
      const sy = y - 10 + Math.sin(z) * 22;
      const dur = 0.62 + i * 0.06;
      const cong = (i % 2 ? 1 : -1) * (24 + (i % 3) * 12);
      later(0.28 + i * 0.04, () =>
        addFx({
          l: dur,
          draw() {
            const u = muot(clamp(this.t / dur, 0, 1));
            const cx = sx + (p.x - sx) * u + Math.sin(u * Math.PI) * cong;
            const cy = sy + (p.y - 16 - sy) * u - Math.sin(u * Math.PI) * 28;
            const dir = Math.atan2(p.y - 16 - cy, p.x - cx);
            if (net.bat()) {
              net.cau(cx, cy, 9.5, dir, { el: 'huyet', el2: 'hong', alpha: 0.95, duoi: 2.6 });
            } else {
              gfx.glow(cx, cy, 11, '#ff3858', 0.85);
            }
            gfx.light(cx, cy, 42, '#ff3858', 0.5);
          },
          end() {
            healHero((p.max * 0.05) / 6);
            if (i == 5) {
              ringFx(p.x, p.y, 34, '#ff5c7a', 0.4, 0);
            }
          },
        }),
      );
    }
  },

  // cỗ quan tài băng lục lăng sắc cạnh đóng chặt con quái mạnh nhất rồi vỡ tung
  bang_phach(v, q) {
    const p = game.p;
    const all = foesIn(p.x, p.y, 220);
    const manh = all.sort((a, b) => (b.k == 'boss' ? 1 : 0) - (a.k == 'boss' ? 1 : 0) || b.max - a.max)[0];
    const T = manh ? { x: manh.x, y: manh.y } : aim(q.a, 86);
    const c = color('bang');
    const DONG = 0.94;
    playSound('freeze', 0.65, 0.6);
    haSangCanh(1.45);
    if (manh && !manh.dead) {
      manh.frozen = manh.k == 'boss' ? 0.6 : 1.5;
      manh.stun = Math.max(manh.stun, manh.frozen);
      hurt(manh, v * 0.25, 'bang');
    } else {
      area(T.x, T.y, 46, v * 0.25, 'bang', { stun: 0.6 });
    }
    const vach = Array.from({ length: 6 }, (_, i) => vongTron(T.x, T.y, 28, i, 6, Math.PI / 6));
    addFx({
      l: DONG,
      draw() {
        const t = this.t;
        const len = muot(clamp(t / 0.24, 0, 1));
        const nut = clamp((t - 0.54) / 0.4, 0, 1);
        const h = 82 * len;
        veTran(T.x, T.y, 64 * len, 'bang', Math.min(1, t * 5), t, 3, 0.88);
        if (net.bat()) {
          for (let i = 0; i < 6; i++) {
            const [vx, vy] = vach[i];
            net.cot(vx, vy + 4, 22, h, 0.24, { el: 'bang', bienThe: 3, alpha: 0.85, seed: i * 0.15 });
          }
          net.cot(T.x, T.y + 6, 48, h * 1.12, 0.22, { el: 'bang', el2: 'trang', bienThe: 3, alpha: 0.68 });
          // viền cạnh khối băng quan sáng trắng
          net.doanTia(T.x - 22, T.y - h, T.x + 22, T.y - h, 2.8, { el: 'trang', alpha: 0.9 * len });
          net.doanTia(T.x - 22, T.y - h, T.x - 26, T.y - 4, 2.4, { el: 'trang', alpha: 0.82 * len });
          net.doanTia(T.x + 22, T.y - h, T.x + 26, T.y - 4, 2.4, { el: 'trang', alpha: 0.82 * len });
          if (nut > 0) {
            net.set(T.x - 16, T.y - h, T.x + 14, T.y - 6, 0.25, { el: 'trang', day: 1.2 + nut * 1.4 });
            net.set(T.x + 16, T.y - h * 0.85, T.x - 12, T.y - 12, 0.25, { el: 'bang', day: 1.1 + nut });
            net.song(T.x, T.y, 74 * (1 - nut * 0.5), 0.35, { el: 'bang', alpha: 0.75 * nut });
          }
        } else {
          gfx.ell(1, '#bfefff', T.x, T.y - h * 0.5, 26, h * 0.5, 0.5);
          gfx.ring(1, '#ffffff', T.x, T.y - h * 0.5, 26, h * 0.5, 2.5, 0.9);
          gfx.line(1, '#ffffff', T.x - 18, T.y - h, T.x + 18, T.y - h, 3, 0.9);
        }
        gfx.light(T.x, T.y - 30, 165, c, 0.85 + 0.35 * nut);
      },
      end() {
        screenFlash('#d8f6ff', 0.18);
        const trung = noLon(T.x, T.y, 84, 'bang', v * 0.75, {
          noReact: true,
          stun: 0.65,
          cot: 145,
          rung: 12,
          khung: 0.08,
        });
        for (const e of trung) {
          e.frozen = Math.max(e.frozen ?? 0, e.k == 'boss' ? 0.5 : 1.2);
          e.slow = Math.max(e.slow, 3.5);
        }
        if (net.bat()) {
          addFx({
            l: 0.45,
            draw() {
              const u = this.t / 0.45;
              const k = 1 - u;
              for (let i = 0; i < 8; i++) {
                const z = (i * TAU) / 8 + 0.3;
                const d0 = 14 + 62 * u;
                net.tia(T.x + Math.cos(z) * d0, T.y - 16 + Math.sin(z) * d0 * 0.68, 34 * k + 8, 9, z, 0.25, {
                  el: i % 2 ? 'bang' : 'trang',
                  alpha: 0.9 * k,
                });
              }
            },
          });
          net.hat({
            x: T.x,
            y: T.y - 18,
            el: 'bang',
            loai: LoaiHat.MANH_BANG,
            soLuong: 26,
            tocDo: 225,
            co: 5,
            doi: 0.65,
            bayLen: 110,
          });
        }
        playSound('break_pot', 0.85, 0.55);
      },
    });
  },

  // mặt trời nung chảy lao xuống rõ từ khung đầu rồi để lại vũng dung nham sôi sục
  dung_duong(v, q) {
    const T = aim(q.a, 80);
    const c = color('hoa');
    playSound('fireball', 0.55, 0.6);
    haSangCanh(1.7);
    giang(
      T.x,
      T.y,
      78,
      'hoa',
      { t: 0.46, h: 118, nghieng: 0.24 },
      (X, Y, k, u) => {
        const rr = 40 + 18 * u;
        veAnh(OAnh.DUNG_NHAM, 'hoa', X, Y - 14, rr * 1.25, k, { rot: u * 2, nhuom: 0.14, sang: 1.25 });
        gfx.ell(1, '#ff9022', X, Y - 14, rr * 0.78, rr * 0.78, 0.88 * k);
        gfx.ell(1, '#fff4ba', X, Y - 14, rr * 0.48, rr * 0.48, 0.96 * k);
        if (net.bat()) {
          net.cau(X, Y - 12, 36, Math.atan2(1, 0.24), { el: 'hoa', alpha: 0.9 * k, duoi: 2.9 });
        } else {
          gfx.ell(1, '#ffcf6e', X, Y - 14, rr * 0.8, rr * 0.8, 0.85 * k);
        }
      },
      () => {
        screenFlash('#ffd8a0', 0.18);
        const trung = noLon(T.x, T.y, 80, 'hoa', v * 0.55, {
          noReact: true,
          stun: 0.45,
          cot: 195,
          anh: OAnh.DUNG_NHAM,
          rung: 12,
          khung: 0.07,
        });
        for (const e of trung) {
          e.burn = Math.max(e.burn, 3.5);
        }
        vung(T.x, T.y, 72, 1.35, 4, v * 0.1125, 'hoa', { noReact: true, lay: 0 }, (X, Y, k, t) => {
          veTran(X, Y, 72, 'hoa', k, t, 2, 0.8);
          veAnh(OAnh.DUNG_NHAM, 'hoa', X, Y, 64, 0.82 * k, { det: 0.68, rot: t * 0.35, nhuom: 0.18, sang: 1.15 });
          if (net.bat() && Math.floor(t * 16) % 2 == 0) {
            const z = t * 7;
            net.cot(X + Math.cos(z) * 30, Y + Math.sin(z) * 18, 18, 42, (t * 2) % 1, { el: 'hoa', alpha: 0.72 * k });
          }
          for (const e of foesIn(X, Y, 72)) {
            e.burn = Math.max(e.burn, 2);
          }
          gfx.light(X, Y, 170, c, 0.82 * k);
        });
      },
    );
  },

  // đôi cánh gió xanh ngọc xòe rộng sau lưng, bắn hai loạt lông gió thẳng về phía bầy quái
  ngu_phong(v, q) {
    const p = game.p;
    const T = aim(q.a, 115);
    const a = angleTo(p, T);
    const c = color('phong');
    const L = 1.2;
    playSound('swing', 0.55, 0.6);
    haSangCanh(1.1);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.28);
        const xoe = muot(clamp(t / 0.22, 0, 1)) * (0.92 + 0.08 * Math.sin(t * 12));
        veTran(p.x, p.y, 48 * xoe, 'phong', k, t, 2, 0.76);
        veAnh(OAnh.PHUONG, 'phong', p.x, p.y - 32, 66 * xoe, 0.86 * k, { nhuom: 0.9, sang: 1.25 });
        // đôi cánh lông gió xanh ngọc - trắng hai bên lưng
        for (const s of [-1, 1]) {
          for (let i = 0; i < 7; i++) {
            const z = -Math.PI / 2 + s * (0.42 + i * 0.2 * xoe);
            const dai = (84 - i * 6) * xoe;
            const x1 = p.x + s * 6;
            const y1 = p.y - 20;
            const x2 = x1 + Math.cos(z) * dai;
            const y2 = y1 + Math.sin(z) * dai * 0.72;
            if (net.bat()) {
              net.doanTia(x1, y1, x2, y2, 6.2 - i * 0.55, { el: i % 2 ? 'phong' : 'trang', alpha: 0.9 * k });
            } else {
              gfx.line(1, c, x1, y1, x2, y2, 5 - i * 0.4, 0.85 * k);
              gfx.line(1, '#ffffff', x1, y1, x2, y2, 1.5, 0.85 * k);
            }
          }
        }
        gfx.light(p.x, p.y - 18, 175, c, 0.85 * k);
      },
    });
    const GOC = [-0.44, -0.22, 0, 0.22, 0.44];
    for (const dot of [0, 1]) {
      later(0.16 + dot * 0.34, () => {
        playSound('slash', 1.15 + dot * 0.15, 0.45);
        GOC.forEach((dg, idx) => {
          const z = a + dg;
          const x0 = p.x + Math.cos(z) * 16;
          const y0 = p.y - 14 + Math.sin(z) * 12;
          const LEN = 225;
          bay(
            0.54,
            (u) => [x0 + Math.cos(z) * LEN * u, y0 + Math.sin(z) * LEN * u, z],
            26,
            v / 3.8,
            'phong',
            { noReact: true, toiDa: 1, knock: 40 },
            (X, Y, r, k) => {
              if (net.bat()) {
                net.tia(X - Math.cos(r) * 46, Y - Math.sin(r) * 46, 54, 18, r, 0.25, {
                  el: idx == 2 ? 'trang' : 'phong',
                  day: 1.5,
                  alpha: 0.94 * k,
                });
                net.cau(X, Y, 11.5, r, { el: 'phong', el2: 'trang', alpha: 0.88 * k, duoi: 2.8 });
              } else {
                gfx.line(1, c, X - Math.cos(r) * 32, Y - Math.sin(r) * 32, X, Y, 4, 0.9 * k);
                gfx.line(1, '#ffffff', X - Math.cos(r) * 24, Y - Math.sin(r) * 24, X, Y, 1.5, 0.9 * k);
              }
            },
          );
        });
        shakeScreen(4);
      });
    }
  },

  // thân hóa lôi, sét đánh phản lại kẻ đánh rồi lan khắp bầy
  loi_the(v, q) {
    const p = game.p;
    const c = color('loi');
    addShield(p.max * 0.15, 4);
    playSound('magic_hit', 0.75, 0.6);
    haSangCanh(1.3);
    addFx({
      l: 1.35,
      draw() {
        const t = this.t;
        const k = hien(t, 1.35, 0.12, 0.3);
        veTran(p.x, p.y, 60, 'loi', k, t, 3, 0.88);
        veAnh(OAnh.RONG_SET, 'loi', p.x, p.y - 30, 58, 0.9 * k, { nhuom: 0.25, sang: 1.25 });
        if (net.bat()) {
          net.cot(p.x, p.y + 4, 34, 72, 0.28, { el: 'loi', el2: 'trang', alpha: 0.55 * k });
          const z = t * 11;
          net.set(p.x + Math.cos(z) * 28, p.y - 34, p.x - Math.cos(z) * 28, p.y - 6, 0.3, { el: 'loi', day: 1.4 });
          net.set(p.x, p.y - 54, p.x + Math.sin(z) * 24, p.y - 4, 0.3, { el: 'trang', day: 1 });
        } else {
          gfx.glow(p.x, p.y - 16, 36, c, 0.7 * k);
        }
        gfx.light(p.x, p.y - 16, 170, c, 0.9 * k);
      },
    });
    const dau = q.e && !q.e.dead ? q.e : nearestFoe(p, 210);
    const T: Point = dau ? { x: dau.x, y: dau.y } : aim(q.a, 86);
    later(0.14, () => {
      addFx({
        l: 0.48,
        draw() {
          const u = this.t / 0.48;
          if (net.bat()) {
            net.set(p.x, p.y - 22, T.x, T.y - 12, u, { el: 'loi', day: 2.8, seed: 0.2 });
            net.set(T.x - 16, T.y - 220, T.x, T.y, u, { el: 'loi', day: 2.6, seed: 0.6 });
            veAnh(OAnh.SET_TIM, 'loi', T.x, T.y - 46, 86, 1 - u * 0.4, { nhuom: 0.25, sang: 1.3 });
          } else {
            boltFx(p, T, c);
            pillarFx(T.x, T.y, 'loi', 1.4);
          }
        },
      });
      noLon(T.x, T.y, 64, 'loi', v * 0.48, {
        noReact: true,
        stun: 0.55,
        cot: 205,
        rung: 12,
        khung: 0.06,
      });
      const lan: Foe[] = near(T, 165, 6)
        .filter((f) => f !== dau)
        .slice(0, 5);
      let truoc: Point = T;
      lan.forEach((f, i) => {
        const tu = truoc;
        later(0.18 + i * 0.14, () => {
          addFx({
            l: 0.36,
            draw() {
              const u = this.t / 0.36;
              if (net.bat()) {
                net.set(tu.x, tu.y - 12, f.x, f.y - 12, u, { el: 'loi', day: 1.9, seed: i * 0.21 });
                net.no(f.x, f.y - 8, 32, u, { el: 'loi', manh: 1.25 });
              } else {
                boltFx(tu, f, c);
              }
            },
          });
          area(f.x, f.y, 38, (v * 0.52) / Math.max(1, lan.length), 'loi', { stun: 0.25 });
          burstFx(f.x, f.y - 10, 22, 'loi', 0.9);
          playSound('magic_hit', 1.2 + i * 0.1, 0.35);
        });
        truoc = { x: f.x, y: f.y };
      });
    });
  },

  // một thanh cự kiếm hiện sau lưng rồi chém ngang gọn gàng quét sạch trước mặt
  kiem_tam(v, q) {
    const p = game.p;
    const T = aim(q.a, 90);
    const a = angleTo(p, T);
    const c = color('kim');
    playSound('slash', 0.52, 0.55);
    addFx({
      l: 0.28,
      draw() {
        const u = this.t / 0.28;
        const bx = p.x - Math.cos(a) * 26;
        const by = p.y - 32 - Math.sin(a) * 14;
        veBinh('kiem', 'kim', bx, by, a - 1.05 + u * 0.2, 138 * (0.65 + 0.35 * u), Math.min(1, u * 4), 1.8);
        veAnh(OAnh.KIEM_KHI, 'kim', bx, by, 54 * u, 0.85 * u, { rot: a, nhuom: 0.25, sang: 1.2 });
        gfx.light(bx, by, 145, c, 0.85 * u);
      },
      end() {
        const x0 = p.x;
        const y0 = p.y;
        const LEN = 175;
        playSound('swing', 0.45, 0.75);
        shakeScreen(10);
        game.stop = Math.max(game.stop ?? 0, 0.06);
        ranhDat(x0 + Math.cos(a) * 20, y0 + Math.sin(a) * 20, a, 'kim', 1.2, 1.4);
        const da = new Set<Foe>();
        for (const e of [...trongDai(x0, y0, a, LEN, 66), ...foesIn(x0 + Math.cos(a) * 76, y0 + Math.sin(a) * 76, 76)]) {
          if (!da.has(e)) {
            da.add(e);
            hurt(e, v, 'kim', { a, knockback: 75, stun: 0.35 });
            burstFx(e.x, e.y - 10, 22, 'kim', 1);
          }
        }
        addFx({
          l: 0.58,
          draw() {
            const u = this.t / 0.58;
            const goc = a - 1.05 + muot(clamp(u / 0.44, 0, 1)) * 2.1;
            const k = clamp((0.58 - this.t) * 3.0, 0, 1);
            if (net.bat()) {
              net.chem(x0 + Math.cos(a) * 24, y0 - 12 + Math.sin(a) * 24, 138, a, u, { el: 'kim', cung: 2.7, day: 2.2 });
              net.chem(x0 + Math.cos(a) * 24, y0 - 12 + Math.sin(a) * 24, 112, a, Math.min(1, u * 1.15), {
                el: 'trang',
                cung: 2.3,
                alpha: 0.78 * k,
              });
              net.tia(x0, y0 - 12, LEN, 50 * (1 - u * 0.5), a, 0.2 + u * 0.7, { el: 'kim', alpha: 0.85 * k });
            } else {
              slashFx(a, 120, 1, 'kim', 0.1);
              gfx.line(1, '#fff6d0', x0, y0 - 12, x0 + Math.cos(a) * LEN, y0 - 12 + Math.sin(a) * LEN, 8 * k, 0.9 * k);
            }
            veAnh(OAnh.KIEM_KHI, 'kim', x0 + Math.cos(a) * 86, y0 - 10 + Math.sin(a) * 86, 84, 0.88 * k, { rot: a, nhuom: 0.25 });
            veBinh('kiem', 'kim', x0 + Math.cos(goc) * 56, y0 - 16 + Math.sin(goc) * 32, goc, 148, k, 1.85);
            gfx.light(x0 + Math.cos(a) * 70, y0 - 12, 200, c, k);
          },
        });
      },
    });
  },

  // nhật vàng rực và nguyệt bạc trong xoay quanh người, thay phiên chiếu quang sắc nét xuống bốn nhịp
  nhat_nguyet(v) {
    const p = game.p;
    const list = near(p, 195, 4);
    if (!list.length) {
      return false;
    }
    const L = 1.75;
    playSound('portal', 0.95, 0.5);
    haSangCanh(L);
    const vitri = (t: number, laNhat: boolean): Point => {
      const z = t * 3.1 + (laNhat ? 0 : Math.PI);
      return { x: p.x + Math.cos(z) * 58, y: p.y - 54 + Math.sin(z) * 20 };
    };
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.28);
        const s = vitri(t, true);
        const m = vitri(t, false);
        // vòng âm dương nhẹ dưới chân, giữ quang cảnh trong trẻo
        veTran(p.x, p.y, 62, 'kim', k, t, 2, 0.48);
        // mặt trời vàng rực
        gfx.glow(s.x, s.y, 34, '#ffae30', 0.65 * k);
        gfx.ell(1, '#ff9d28', s.x, s.y, 16 * k, 16 * k, 0.92 * k);
        gfx.ell(1, '#fff6cc', s.x, s.y, 10 * k, 10 * k, 0.98 * k);
        // mặt trăng bạc lam
        gfx.glow(m.x, m.y, 34, '#7cd8ff', 0.65 * k);
        gfx.ell(1, '#e8f7ff', m.x, m.y, 15 * k, 15 * k, 0.96 * k);
        gfx.ell(1, '#79bce8', m.x + 4, m.y - 2, 10 * k, 10 * k, 0.45 * k);
        if (net.bat()) {
          net.chem(s.x, s.y, 24, t * 4, 0.28, { el: 'hoa', el2: 'kim', cung: 5, alpha: 0.82 * k });
          net.chem(m.x, m.y, 23, -t * 3.5, 0.28, { el: 'bang', el2: 'trang', cung: 5, alpha: 0.82 * k });
        }
        gfx.light(s.x, s.y, 120, '#ffb84a', 0.72 * k);
        gfx.light(m.x, m.y, 120, '#9be0ff', 0.72 * k);
      },
    });
    for (let i = 0; i < 4; i++) {
      const laNhat = i % 2 == 0;
      const luc = 0.24 + i * 0.34;
      later(luc, () => {
        const f = list[i % list.length];
        const X = f.dead ? p.x + Math.cos(i * 1.6) * 62 : f.x;
        const Y = f.dead ? p.y + Math.sin(i * 1.6) * 42 : f.y;
        const nguon = vitri(luc, laNhat);
        const elMau = laNhat ? 'hoa' : 'bang';
        addFx({
          l: 0.38,
          draw() {
            const u = this.t / 0.38;
            const k = 1 - u;
            if (net.bat()) {
              net.doanTia(nguon.x, nguon.y, X, Y - 6, 14 * k + 4, { el: elMau, alpha: 0.95 });
              net.doanTia(nguon.x, nguon.y, X, Y - 6, 5 * k + 2, { el: 'trang', alpha: 0.9 });
            } else {
              gfx.line(1, laNhat ? '#ffbe4a' : '#8ce4ff', nguon.x, nguon.y, X, Y - 6, 9 * k + 2, 0.85);
              gfx.line(1, '#ffffff', nguon.x, nguon.y, X, Y - 6, 3 * k + 1, 0.95);
            }
          },
        });
        const trung = noLon(X, Y, 46, elMau, v / 4, {
          noReact: true,
          hitEl: null,
          cot: 115,
          rung: 6,
          khung: 0.02,
          nut: false,
          tieng: laNhat ? 0.95 : 1.25,
        });
        for (const e of trung) {
          if (laNhat) {
            e.burn = Math.max(e.burn, 2.5);
          } else {
            e.slow = Math.max(e.slow, 2.5);
          }
        }
        addSparks(X, Y - 8, laNhat ? '#ffd26a' : '#bfefff', 10, 140, { up: 60 });
      });
    }
  },
};
