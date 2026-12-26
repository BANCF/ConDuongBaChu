// Thần thông của bảy công pháp Thiên cấp (T56 đợt 2b, T74, docs/78): tranh hư ảnh thật, dấu đất và nhịp lực rõ nét.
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
import {
  bay,
  bongMem,
  bungNhanh,
  dauDat,
  giang,
  hien,
  muot,
  noLon,
  quaDa,
  tuoi,
  veAnh,
  veAnhDac,
  veBinh,
  vongTron,
  vung,
} from './dai-chieu';
import { foesIn } from './shared';
import { aim, area, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { trongDai } from './tran-phai-chung';

export const THIEN_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // sen máu SEN nhuộm đỏ thẫm nở rộ trên vũng máu quanh xác quái rồi sáu cánh bay về người hồi sinh lực
  huyet_lien(v, q) {
    const p = game.p;
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const L = 1.15;
    playSound('portal', 0.9, 0.45);
    dauDat(x, y, 72, 'hoa', 'mau', 1.65);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.18, 0.36);
        const pop = quaDa(clamp(t / 0.3, 0, 1));
        veAnhDac(OAnh.SEN, 'huyet', x, y - 10, 68 * pop, 0.96 * k, {
          det: 0.82,
          tuoi: tuoi(t, L, 0.38),
          nhuom: 0.65,
          sang: 1.24,
          nen: 0.6,
        });
        gfx.light(x, y - 8, 170, '#ff3858', 0.92 * k);
      },
    });
    // vụ nổ thuần sắc huyết đỏ kèm lóe sáng 3 khung và mảnh cánh bay
    later(0.24, () => {
      area(x, y, 70, v, null, { stun: 0.25 });
      shakeScreen(8);
      game.stop = Math.max(game.stop ?? 0, 0.04);
      playSound('explosion', 1.05, 0.45);
      if (net.bat()) {
        addFx({
          l: 0.66,
          draw() {
            const u = this.t / 0.66;
            const tan = clamp((0.66 - this.t) / 0.32, 0, 1);
            if (this.t < 0.07) {
              net.no(x, y - 8, 56, this.t / 0.07, { el: 'trang', alpha: 0.9 });
            }
            net.no(x, y - 8, 70, u, { el: 'huyet', manh: 1.32 });
            net.song(x, y, 94, u, { el: 'huyet', manh: 1.25 });
            net.cot(x, y + 4, 44, 122, u, { el: 'huyet', el2: 'hong', manh: 1.25 });
            veAnh(OAnh.SEN, 'huyet', x, y - 12, 74 * (0.85 + 0.25 * u), 0.72 * tan, {
              tuoi: tuoi(this.t, 0.66, 0.34),
              nhuom: 0.65,
              sang: 1.2,
              nen: 0.3,
            });
          },
        });
        net.hat({ x, y: y - 10, el: 'huyet', loai: LoaiHat.DOM, soLuong: 24, tocDo: 155, co: 4.8, doi: 0.75, bayLen: 85 });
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
              gfx.glow(cx, cy, 10, '#ff3858', 0.52);
            }
            gfx.light(cx, cy, 42, '#ff3858', 0.5);
          },
          end() {
            healHero((p.max * 0.05) / 6);
            if (i == 5) {
              addFx({
                l: 0.45,
                draw() {
                  const u = this.t / 0.45;
                  veAnh(OAnh.SEN, 'huyet', p.x, p.y - 10, 34 * quaDa(clamp(u * 3, 0, 1)), 0.8 * (1 - u), {
                    det: 0.72,
                    nhuom: 0.65,
                    sang: 1.2,
                    nen: 0.3,
                  });
                },
              });
            }
          },
        }),
      );
    }
  },

  // tinh thể băng quan BANG_NO dựng cao cùng sáu trụ băng khóa chặt quái mạnh nhất rồi vỡ tan
  bang_phach(v, q) {
    const p = game.p;
    const all = foesIn(p.x, p.y, 220);
    const manh = all.sort((a, b) => (b.k == 'boss' ? 1 : 0) - (a.k == 'boss' ? 1 : 0) || b.max - a.max)[0];
    const T = manh ? { x: manh.x, y: manh.y } : aim(q.a, 86);
    const c = color('bang');
    const DONG = 0.94;
    playSound('freeze', 0.65, 0.6);
    haSangCanh(1.45);
    dauDat(T.x, T.y, 82, 'bang', 'bang', 1.85);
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
        const pop = quaDa(clamp(t / 0.24, 0, 1));
        const len = Math.min(1.06, pop);
        const nut = clamp((t - 0.54) / 0.4, 0, 1);
        const h = 84 * len;
        bongMem(T.x, T.y + 3, 58 * len, 0.46, 0.56);
        veAnhDac(OAnh.BANG_NO, 'bang', T.x, T.y - 34 * len, 64 * pop, 0.94, {
          det: 1.15,
          nhuom: 0.06,
          sang: 1.3,
          nen: 0.54,
        });
        if (net.bat()) {
          for (let i = 0; i < 6; i++) {
            const [vx, vy] = vach[i];
            net.cot(vx, vy + 4, 22, h, 0.24, { el: 'bang', bienThe: 3, alpha: 0.85, seed: i * 0.15 });
          }
          if (nut > 0) {
            net.set(T.x - 18, T.y - h, T.x + 16, T.y - 6, 0.25, { el: 'trang', day: 1.3 + nut * 1.4 });
            net.set(T.x + 18, T.y - h * 0.85, T.x - 14, T.y - 12, 0.25, { el: 'bang', day: 1.1 + nut });
          }
        } else {
          for (let i = 0; i < 6; i++) {
            const [vx, vy] = vach[i];
            gfx.line(1, '#8ce8ff', vx, vy, vx + (T.x - vx) * 0.35, vy - h * 0.72, 3, 0.55);
          }
        }
        gfx.light(T.x, T.y - 30, 175, c, 0.88 + 0.35 * nut);
      },
      end() {
        screenFlash('#d8f6ff', net.bat() ? 0.18 : 0.12);
        const trung = noLon(T.x, T.y, 84, 'bang', v * 0.75, {
          noReact: true,
          stun: 0.65,
          cot: 145,
          rung: 12,
          khung: 0.08,
          dat: 'bang',
          anh: OAnh.BANG_NO,
          nhuomAnh: 0.06,
        });
        for (const e of trung) {
          e.frozen = Math.max(e.frozen ?? 0, e.k == 'boss' ? 0.5 : 1.2);
          e.slow = Math.max(e.slow, 3.5);
        }
        if (net.bat()) {
          addFx({
            l: 0.48,
            draw() {
              const u = this.t / 0.48;
              const k = 1 - u;
              for (let i = 0; i < 8; i++) {
                const z = (i * TAU) / 8 + 0.3;
                const d0 = 14 + 64 * u;
                net.tia(T.x + Math.cos(z) * d0, T.y - 16 + Math.sin(z) * d0 * 0.68, 36 * k + 8, 9, z, 0.25, {
                  el: i % 2 ? 'bang' : 'trang',
                  alpha: 0.92 * k,
                });
              }
            },
          });
          net.hat({
            x: T.x,
            y: T.y - 18,
            el: 'bang',
            loai: LoaiHat.MANH_BANG,
            soLuong: 28,
            tocDo: 230,
            co: 5.2,
            doi: 0.68,
            bayLen: 115,
          });
        }
        playSound('break_pot', 0.85, 0.55);
      },
    });
  },

  // vầng dung dương NHAT rực cháy rơi xiên xuống tạo miệng núi lửa DUNG_NHAM sôi sục trên đất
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
      { t: 0.46, h: 118, nghieng: 0.24, tran: false },
      (X, Y, k, u) => {
        const pop = quaDa(clamp(u * 2.8, 0, 1));
        const rr = (46 + 22 * u) * Math.min(1.12, pop);
        veAnhDac(OAnh.NHAT, 'hoa', X, Y - 14, rr, k, { rot: u * 2.2, nhuom: 0.06, sang: 1.34, nen: 0.54 });
        veAnh(OAnh.THIEN_THACH, 'hoa', X - 14, Y - 24, rr * 0.82, 0.72 * k, {
          rot: -0.35,
          nhuom: 0.08,
          sang: 1.25,
          nen: 0,
        });
        if (net.bat()) {
          net.cau(X, Y - 12, 30, Math.atan2(1, 0.24), { el: 'hoa', alpha: 0.82 * k, duoi: 2.8 });
        }
      },
      () => {
        screenFlash('#ffd8a0', net.bat() ? 0.18 : 0.12);
        const trung = noLon(T.x, T.y, 80, 'hoa', v * 0.55, {
          noReact: true,
          stun: 0.45,
          cot: 195,
          anh: OAnh.DUNG_NHAM,
          nhuomAnh: 0.06,
          rung: 12,
          khung: 0.07,
          dat: 'chay',
        });
        for (const e of trung) {
          e.burn = Math.max(e.burn, 3.5);
        }
        vung(T.x, T.y, 72, 1.35, 4, v * 0.1125, 'hoa', { noReact: true, lay: 0 }, (X, Y, k, t) => {
          bongMem(X, Y + 3, 78, 0.52 * k, 0.58);
          veAnhDac(OAnh.DUNG_NHAM, 'hoa', X, Y - 8, 72, 0.92 * k, {
            det: 0.72,
            tuoi: tuoi(t, 1.35, 0.42),
            nhuom: 0.06,
            sang: 1.25,
            nen: 0.46,
          });
          if (net.bat() && Math.floor(t * 16) % 2 == 0) {
            const z = t * 7;
            net.cot(X + Math.cos(z) * 30, Y + Math.sin(z) * 18, 18, 44, (t * 2) % 1, { el: 'hoa', alpha: 0.74 * k });
            net.hat({ x: X, y: Y - 6, el: 'hoa', loai: LoaiHat.TIA_LUA, soLuong: 2, tocDo: 90, co: 4, doi: 0.55, bayLen: 75 });
          }
          for (const e of foesIn(X, Y, 72)) {
            e.burn = Math.max(e.burn, 2);
          }
          gfx.light(X, Y, 175, c, 0.85 * k);
        });
      },
    );
  },

  // đôi cánh phong phượng xanh ngọc và lốc lá xòe rộng sau lưng, bắn hai loạt phong nhận KIEM_KHI xuyên bầy
  ngu_phong(v, q) {
    const p = game.p;
    const T = aim(q.a, 115);
    const a = angleTo(p, T);
    const c = color('phong');
    const L = 1.2;
    playSound('swing', 0.55, 0.6);
    haSangCanh(1.1);
    ranhDat(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, a, 'phong', 1.15, 1.4);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.32);
        const pop = quaDa(clamp(t / 0.24, 0, 1));
        const xoe = Math.min(1.1, pop) * (0.94 + 0.06 * Math.sin(t * 12));
        // cánh phượng nhuộm xanh ngọc đẩy cao hẳn sau vai để thân người chơi luôn lộ rõ phía trước
        veAnhDac(OAnh.PHUONG, '#20d888', p.x, p.y - 54, 62 * xoe, 0.74 * k, {
          el2: 'phong',
          nhuom: 0.65,
          sang: 1.06,
          nen: 0.36,
          tuoi: tuoi(t, L, 0.34),
        });
        gfx.light(p.x, p.y - 44, 165, c, 0.72 * k);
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
              veAnh(OAnh.KIEM_KHI, 'phong', X, Y, 34, 0.92 * k, {
                rot: r,
                nhuom: 0.48,
                sang: 1.32,
                nen: 0.28,
              });
              if (net.bat()) {
                net.tia(X - Math.cos(r) * 46, Y - Math.sin(r) * 46, 54, 16, r, 0.25, {
                  el: idx == 2 ? 'trang' : 'phong',
                  day: 1.4,
                  alpha: 0.88 * k,
                });
                if (idx % 2 == 0) {
                  net.hat({ x: X, y: Y, el: 'phong', loai: LoaiHat.LA, soLuong: 1, tocDo: 85, co: 4.2, doi: 0.45 });
                }
              } else {
                gfx.line(1, c, X - Math.cos(r) * 32, Y - Math.sin(r) * 32, X, Y, 4, 0.9 * k);
              }
            },
          );
        });
        shakeScreen(4);
      });
    }
  },

  // lôi long hiện thân sau lưng tạo khiên, thiên lôi SET_TIM giáng phản kẻ đánh rồi xích sét lan khắp bầy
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
        const k = hien(t, 1.35, 0.14, 0.34);
        const pop = quaDa(clamp(t / 0.24, 0, 1));
        // lôi long đẩy cao sau vai để không che thân nhân vật, dưới chân chỉ có vòng sóng điện mảnh
        veAnhDac(OAnh.RONG_SET, 'loi', p.x, p.y - 54, 56 * pop, 0.76 * k, {
          tuoi: tuoi(t, 1.35, 0.36),
          nhuom: 0.28,
          sang: 1.18,
          nen: 0.38,
        });
        if (net.bat()) {
          net.song(p.x, p.y + 2, 34, 0.35, { el: 'loi', alpha: 0.52 * k });
          const z = t * 11;
          net.set(p.x + Math.cos(z) * 28, p.y - 46, p.x - Math.cos(z) * 28, p.y - 34, 0.3, { el: 'loi', day: 1.3 });
        } else {
          gfx.glow(p.x, p.y - 36, 26, c, 0.3 * k);
        }
        gfx.light(p.x, p.y - 38, 165, c, 0.8 * k);
      },
    });
    const dau = q.e && !q.e.dead ? q.e : nearestFoe(p, 210);
    const T: Point = dau ? { x: dau.x, y: dau.y } : aim(q.a, 86);
    later(0.14, () => {
      if (!net.bat()) {
        boltFx(p, T, c);
        pillarFx(T.x, T.y, 'loi', 1.2);
      }
      addFx({
        l: 0.54,
        draw() {
          const u = this.t / 0.54;
          const fade = clamp((0.54 - this.t) / 0.26, 0, 1);
          if (net.bat()) {
            net.set(p.x, p.y - 22, T.x, T.y - 12, u, { el: 'loi', day: 2.8, seed: 0.2 });
            net.set(T.x - 16, T.y - 180, T.x, T.y, u, { el: 'loi', day: 2.6, seed: 0.6 });
          }
          veAnhDac(OAnh.SET_TIM, 'loi', T.x, T.y - 44, 92 * quaDa(clamp(u * 4, 0, 1)), fade, {
            tuoi: tuoi(this.t, 0.54, 0.26),
            nhuom: 0.1,
            sang: 1.34,
            nen: 0.54,
          });
        },
      });
      noLon(T.x, T.y, 64, 'loi', v * 0.48, {
        noReact: true,
        stun: 0.55,
        cot: 205,
        rung: 12,
        khung: 0.06,
        dat: 'nut',
      });
      const lan: Foe[] = near(T, 165, 6)
        .filter((f) => f !== dau)
        .slice(0, 5);
      let truoc: Point = T;
      lan.forEach((f, i) => {
        const tu = truoc;
        later(0.18 + i * 0.14, () => {
          if (!net.bat()) {
            boltFx(tu, f, c);
          }
          addFx({
            l: 0.4,
            draw() {
              const u = this.t / 0.4;
              const fade = 1 - u;
              if (net.bat()) {
                net.set(tu.x, tu.y - 12, f.x, f.y - 12, u, { el: 'loi', day: 2.0, seed: i * 0.21 });
                net.no(f.x, f.y - 8, 34, u, { el: 'loi', manh: 1.25 });
              }
              veAnhDac(OAnh.SET_TIM, 'loi', f.x, f.y - 24, 46, fade, { nhuom: 0.12, sang: 1.28, nen: 0.38 });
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

  // cự kiếm và kiếm luân tụ ý sau lưng rồi chém ra sóng KIEM_KHI sắc lẹm quét sạch trước mặt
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
        const pop = quaDa(clamp(u * 2.2, 0, 1));
        const bx = p.x + Math.cos(a) * 24;
        const by = p.y - 32 + Math.sin(a) * 14;
        veAnhDac(OAnh.KIEM_LUAN, 'kim', p.x, p.y - 54, 44 * pop, 0.72 * Math.min(1, u * 4), {
          rot: this.t * 3,
          nhuom: 0.48,
          sang: 1.2,
          nen: 0.4,
        });
        veBinh('kiem', 'kim', bx, by, a - 1.05 + u * 0.2, 132 * (0.65 + 0.35 * u), Math.min(1, u * 4), 1.8);
        gfx.light(bx, by, 150, c, 0.82 * u);
      },
      end() {
        const x0 = p.x;
        const y0 = p.y;
        const LEN = 175;
        playSound('swing', 0.45, 0.75);
        shakeScreen(10);
        game.stop = Math.max(game.stop ?? 0, 0.06);
        ranhDat(x0 + Math.cos(a) * 20, y0 + Math.sin(a) * 20, a, 'kim', 1.3, 1.55);
        dauDat(x0 + Math.cos(a) * 96, y0 + Math.sin(a) * 96, 62, 'kim', 'nut', 1.55);
        const da = new Set<Foe>();
        for (const e of [...trongDai(x0, y0, a, LEN, 66), ...foesIn(x0 + Math.cos(a) * 76, y0 + Math.sin(a) * 76, 76)]) {
          if (!da.has(e)) {
            da.add(e);
            hurt(e, v, 'kim', { a, knockback: 75, stun: 0.35 });
            burstFx(e.x, e.y - 10, 22, 'kim', 1);
          }
        }
        if (net.bat()) {
          net.hat({
            x: x0 + Math.cos(a) * 86,
            y: y0 - 10 + Math.sin(a) * 86,
            el: 'kim',
            loai: LoaiHat.TIA_LUA,
            soLuong: 22,
            tocDo: 220,
            co: 4.8,
            doi: 0.6,
            bayLen: 95,
          });
        }
        if (!net.bat()) {
          slashFx(a, 110, 1, 'kim', 2);
        }
        addFx({
          l: 0.66,
          draw() {
            const u = this.t / 0.66;
            const goc = a - 1.05 + muot(clamp(u / 0.4, 0, 1)) * 2.1;
            const k = clamp((0.66 - this.t) / 0.32, 0, 1);
            const lao = bungNhanh(clamp(u / 0.55, 0, 1));
            const kx = x0 + Math.cos(a) * (44 + 88 * lao);
            const ky = y0 - 12 + Math.sin(a) * (44 + 88 * lao);
            if (net.bat()) {
              if (this.t < 0.07) {
                net.no(x0 + Math.cos(a) * 68, y0 - 12 + Math.sin(a) * 68, 62, this.t / 0.07, { el: 'trang', alpha: 0.92 });
              }
              net.chem(x0 + Math.cos(a) * 24, y0 - 12 + Math.sin(a) * 24, 138, a, u, { el: 'kim', cung: 2.6, day: 2.2 });
              net.tia(x0, y0 - 12, LEN, 46 * (1 - u * 0.5), a, 0.2 + u * 0.7, { el: 'kim', alpha: 0.82 * k });
            } else {
              gfx.line(1, c, x0, y0 - 12, x0 + Math.cos(a) * LEN, y0 - 12 + Math.sin(a) * LEN, 6 * k, 0.55 * k);
              gfx.line(1, '#fff6d0', x0, y0 - 12, x0 + Math.cos(a) * LEN, y0 - 12 + Math.sin(a) * LEN, 2.2 * k, 0.7 * k);
            }
            veAnhDac(OAnh.KIEM_KHI, 'kim', kx, ky, 102 * quaDa(clamp(u * 4, 0, 1)), 0.96 * k, {
              rot: a,
              tuoi: tuoi(this.t, 0.66, 0.32),
              nhuom: 0.22,
              sang: 1.38,
              nen: 0.54,
            });
            veBinh(
              'kiem',
              'kim',
              x0 + Math.cos(a) * 34 + Math.cos(goc) * 52,
              y0 - 14 + Math.sin(a) * 22 + Math.sin(goc) * 26,
              goc,
              146,
              k,
              1.85,
            );
            gfx.light(kx, ky, 210, c, k);
          },
        });
      },
    });
  },

  // mặt trời NHAT và mặt trăng TRANG vẽ tay xoay quanh người, thay phiên giáng quang xuống bốn nhịp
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
      return { x: p.x + Math.cos(z) * 58, y: p.y - 50 + Math.sin(z) * 18 };
    };
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.32);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        const s = vitri(t, true);
        const m = vitri(t, false);
        veAnhDac(OAnh.BAT_QUAI, 'kim', p.x, p.y, 56 * Math.min(1.06, pop), 0.52 * k, {
          det: 0.64,
          rot: t * 0.7,
          nhuom: 0.12,
          sang: 1.15,
          nen: 0.34,
          tuoi: tuoi(t, L, 0.34),
        });
        // mặt trời NHAT và vầng trăng TRANG vẽ tay sắc nét
        veAnhDac(OAnh.NHAT, 'hoa', s.x, s.y, 34 * pop, 0.96 * k, {
          rot: t * 1.4,
          tuoi: tuoi(t, L, 0.34),
          nhuom: 0.05,
          sang: 1.32,
          nen: 0.56,
        });
        veAnhDac(OAnh.TRANG, 'bang', m.x, m.y, 33 * pop, 0.96 * k, {
          tuoi: tuoi(t, L, 0.34),
          nhuom: 0.05,
          sang: 1.28,
          nen: 0.56,
        });
        gfx.light(s.x, s.y, 130, '#ffb84a', 0.78 * k);
        gfx.light(m.x, m.y, 130, '#9be0ff', 0.78 * k);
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
          l: 0.4,
          draw() {
            const u = this.t / 0.4;
            const k = 1 - u;
            if (net.bat()) {
              net.doanTia(nguon.x, nguon.y, X, Y - 6, 15 * k + 4, { el: elMau, alpha: 0.95 });
              net.doanTia(nguon.x, nguon.y, X, Y - 6, 5 * k + 2, { el: 'trang', alpha: 0.92 });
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
          nut: true,
          dat: laNhat ? 'chay' : 'bang',
          anh: laNhat ? OAnh.NHAT : OAnh.TRANG,
          nhuomAnh: 0.06,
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
