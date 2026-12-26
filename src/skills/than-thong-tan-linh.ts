// Thần thông của năm công pháp Linh cấp mới (T86 đợt 1, docs/93): thiên tượng sắc nét, mỗi cảnh dưới 1,5 giây.
import type { Foe } from '../types';
import { burstFx, ringFx } from '../combat/fx';
import { ranhDat } from '../combat/hu-anh';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addFx, later, shakeScreen } from '../core/effects';
import { angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bay, bongMem, bungNhanh, dauDat, giang, hien, noLon, quaDa, tuoi, veAnh, veAnhDac, veThu, vongTron } from './dai-chieu';
import { foesIn } from './shared';
import { aim, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { vuaNeSat } from './than-thong-tan-dia';
import { trongDai } from './tran-phai-chung';

export const TAN_LINH_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 20. Hạo Kim Pháp Tướng Kinh: đòn kết khi dồn >=2 quái trước mặt -> Kim Thân giáng đôi chưởng; có khiên/dưới 65% máu +45%
  hao_kim_phap_kinh(v, q) {
    const p = game.p;
    const T = aim(q.a, 78);
    const list = near(T, 95, 6);
    if (list.length < 2) {
      return false;
    }
    const bonus = p.shieldHp > 0 || p.hp < p.max * 0.65;
    const mul = bonus ? 1.45 : 1;
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    const c = color('kim');
    const L = 1.18;
    playSound('magic_cast', 0.55, 0.62);
    haSangCanh(1.28);
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.16, 0.34);
        const pop = quaDa(clamp(this.t / 0.26, 0, 1));
        veAnhDac(OAnh.KIM_THAN, 'kim', cx, cy - 66, 62 * pop, 0.82 * k, {
          tuoi: tuoi(this.t, L, 0.36),
          nhuom: 0.12,
          sang: 1.28,
          nen: 0.48,
        });
        gfx.light(cx, cy - 40, 200, c, 0.85 * k);
      },
    });
    const buoc: [dx: number, dy: number, tre: number, luc: number][] = [
      [-18, 6, 0.06, v * 0.45],
      [14, -4, 0.44, v * 0.55 * mul],
    ];
    buoc.forEach(([dx, dy, tre, luc], i) => {
      later(tre, () =>
        giang(
          cx + dx,
          cy + dy,
          i ? 86 : 68,
          'kim',
          { t: 0.34, h: 108, tran: i == 0 },
          (X, Y, k, u) => {
            veAnhDac(OAnh.CHUONG_AP, 'kim', X, Y - 14, (i ? 74 : 58) * quaDa(clamp(u * 3, 0, 1)), 0.96 * k, {
              lat: i == 1,
              nhuom: 0.1,
              sang: 1.32,
              nen: 0.54,
            });
          },
          () => {
            if (i == 1) {
              screenFlash('#fff0b8', net.bat() ? 0.18 : 0.1);
            }
            noLon(cx + dx, cy + dy, i ? 88 : 70, 'kim', luc, {
              noReact: true,
              stun: i ? 0.6 : 0.25,
              cot: i ? 190 : 125,
              rung: i ? 12 : 7,
              khung: i ? 0.07 : 0.03,
              dat: 'an',
              anh: OAnh.CHEM_VANG,
              nhuomAnh: 0.14,
            });
          },
        ),
      );
    });
  },

  // 21. Chu Diễm Liệt Không Kinh: đứng yên đánh đủ 8 đòn thường -> Hỏa Kỳ Lân phi vòng cung, để lại 3 vết lửa; cháy/ấn +45%
  chu_diem_liet_kinh(v, q) {
    const p = game.p;
    if (p.moving || !foesIn(p.x, p.y, 120).length) {
      return false;
    }
    const T = aim(q.a, 86);
    const a = angleTo(p, T);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const nx = -sa;
    const ny = ca;
    const x0 = p.x - ca * 18;
    const y0 = p.y - sa * 18;
    const LEN = 152;
    const L = 0.78;
    const c = color('hoa');
    playSound('boss_roar', 1.2, 0.45);
    haSangCanh(1.22);
    const duong = (u: number): [number, number, number] => {
      const arc = Math.sin(u * Math.PI) * 34;
      const x = x0 + ca * LEN * u + nx * arc;
      const y = y0 + sa * LEN * u + ny * arc * 0.72;
      const u2 = Math.min(1, u + 0.03);
      const arc2 = Math.sin(u2 * Math.PI) * 34;
      const dx = x0 + ca * LEN * u2 + nx * arc2 - x;
      const dy = y0 + sa * LEN * u2 + ny * arc2 * 0.72 - y;
      return [x, y, Math.atan2(dy, dx || 0.001)];
    };
    let buoc = 0;
    bay(
      L,
      duong,
      46,
      v * 0.35,
      'hoa',
      { noReact: true, toiDa: 1, stun: 0.25 },
      (X, Y, r, k, t) => {
        const u = t / L;
        if (buoc < 3 && u >= 0.2 + buoc * 0.26) {
          buoc++;
          dauDat(X, Y, 38, 'hoa', 'chay', 1.3);
          if (net.bat()) {
            net.no(X, Y - 4, 34, 0.25, { el: 'hoa', manh: 1.2 });
          }
        }
        bongMem(X, Y + 4, 42, 0.45 * k, 0.52);
        veThu(OAnh.KY_LAN, 'hoa', X, Y - 14, 64 * quaDa(clamp(t / 0.16, 0, 1)), r, 0.96 * k, 0.14, 0.48);
        if (net.bat()) {
          net.cau(X, Y - 10, 18, r, { el: 'hoa', el2: 'kim', alpha: 0.88 * k, duoi: 2.6 });
        } else {
          gfx.glow(X, Y - 10, 24, c, 0.5 * k);
        }
      },
      (X, Y) => {
        for (const e of foesIn(X, Y, 86)) {
          const mul = e.burn > 0 || !!e.mark ? 1.45 : 1;
          hurt(e, v * 0.65 * mul, 'hoa', { stun: 0.5 });
          e.burn = Math.max(e.burn, 4);
        }
        screenFlash('#ffd8a0', net.bat() ? 0.16 : 0.1);
        dauDat(X, Y, 82, 'hoa', 'chay', 1.45);
        shakeScreen(12);
        playSound('explosion', 0.78, 0.6);
        addFx({
          l: 0.55,
          draw() {
            const u = this.t / 0.55;
            const k = (1 - u) ** 1.25;
            if (net.bat()) {
              net.no(X, Y - 8, 86, u, { el: 'hoa', manh: 1.38 });
              net.song(X, Y, 112 * u + 18, u, { el: 'hoa', manh: 1.3 });
            } else {
              ringFx(X, Y, 88, c, 0.4, 0);
            }
            veAnhDac(OAnh.DUNG_NHAM, 'hoa', X, Y - 12, 74 * quaDa(clamp(u * 4, 0, 1)), 0.92 * k, {
              tuoi: tuoi(this.t, 0.55, 0.28),
              nhuom: 0.08,
              sang: 1.32,
              nen: 0.48,
            });
          },
        });
      },
    );
  },

  // 22. Vạn Lôi Quấn Uyên Điển: hạ quái khi còn địch gần -> Lôi Long dựng cột sét rồi quật vòng sét kéo nổ; choáng/ấn +45%
  van_loi_uyen_dien(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const list = near({ x, y }, 140, 6).filter((f) => f !== q.e);
    if (!list.length) {
      return false;
    }
    const c = color('loi');
    const R = 96;
    const L = 0.86;
    playSound('magic_hit', 0.72, 0.62);
    haSangCanh(1.25);
    dauDat(x, y, R * 0.92, 'loi', 'nut', 1.5);
    const vong = Array.from({ length: 8 }, (_, i) => vongTron(x, y, R * 0.88, i, 8, 0));
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.16);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        const quet = bungNhanh(clamp(u / 0.75, 0, 1));
        veAnhDac(OAnh.RONG_SET, 'loi', x, y - 42, 68 * pop, 0.92 * k, {
          rot: Math.sin(this.t * 8) * 0.18,
          tuoi: tuoi(this.t, L, 0.28),
          nhuom: 0.14,
          sang: 1.32,
          nen: 0.52,
        });
        const so = Math.max(2, Math.floor(quet * 8));
        for (let i = 0; i < so; i++) {
          const [ax, ay] = vong[i];
          const [bx, by] = vong[(i + 1) % 8];
          if (net.bat()) {
            net.set(ax, ay - 10, bx, by - 10, u, { el: 'loi', day: 2.2, seed: i * 0.17 });
          } else {
            gfx.line(1, c, ax, ay - 10, bx, by - 10, 3.5, 0.88 * k);
          }
        }
        gfx.light(x, y - 24, 195, c, 0.88 * k);
      },
      end() {
        for (const e of foesIn(x, y, R + 12)) {
          const co = e.stun > 0 || !!e.mark;
          if (co && e.k != 'boss' && e.k != 'coc') {
            e.pull = { x, y, t: 0.35 };
          }
          hurt(e, v * (co ? 1.45 : 1), 'loi', { stun: 0.55 });
        }
        screenFlash('#e2d4ff', net.bat() ? 0.18 : 0.1);
        shakeScreen(12);
        playSound('explosion', 1.15, 0.58);
        addFx({
          l: 0.52,
          draw() {
            const u = this.t / 0.52;
            const k = (1 - u) ** 1.2;
            if (net.bat()) {
              net.cot(x, y + 6, 62, 200, u, { el: 'loi', el2: 'trang', manh: 1.4 });
              net.song(x, y, R * 1.15 * u + 20, u, { el: 'loi', manh: 1.35 });
            } else {
              ringFx(x, y, R, c, 0.4, 0);
            }
            veAnhDac(OAnh.SET_TIM, 'loi', x, y - 34, 86 * quaDa(clamp(u * 4, 0, 1)), 0.94 * k, {
              tuoi: tuoi(this.t, 0.52, 0.25),
              nhuom: 0.1,
              sang: 1.35,
              nen: 0.52,
            });
          },
        });
      },
    });
  },

  // 23. Tinh Sương Đoạn Tuyết Điển: đứng yên khi có >=2 quái gần -> mở tinh vực băng rồi vỡ 6 tia tinh quang; chậm/đóng băng +40%
  tinh_suong_nguyet_dien(v) {
    const p = game.p;
    const list = foesIn(p.x, p.y, 125);
    if (p.moving || list.length < 2) {
      return false;
    }
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    const c = color('bang');
    const R = 92;
    const L = 0.82;
    playSound('freeze', 0.65, 0.6);
    haSangCanh(1.25);
    dauDat(cx, cy, R, 'bang', 'bang', 1.5);
    const sao = Array.from({ length: 6 }, (_, i) => vongTron(cx, cy, R * 0.92, i, 6, Math.PI / 6));
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.14, 0.12);
        const pop = quaDa(clamp(u * 3, 0, 1));
        const thu = bungNhanh(clamp((u - 0.52) / 0.48, 0, 1));
        veAnhDac(OAnh.TINH_VAN, 'bang', cx, cy - 6, 84 * pop, 0.82 * k, {
          det: 0.66,
          rot: this.t * 1.4,
          tuoi: tuoi(this.t, L, 0.24),
          nhuom: 0.26,
          sang: 1.3,
          nen: 0.52,
        });
        for (let i = 0; i < 6; i++) {
          const [sx, sy] = sao[i];
          const tx = sx + (cx - sx) * thu;
          const ty = sy + (cy - sy) * thu;
          if (net.bat()) {
            net.doanTia(sx, sy - 10, tx, ty - 10, 3.2 + thu * 2, { el: i % 2 ? 'bang' : 'trang', alpha: 0.92 * k });
          } else {
            gfx.line(1, i % 2 ? c : '#ffffff', sx, sy - 10, tx, ty - 10, 2.8, 0.88 * k);
          }
        }
        gfx.light(cx, cy - 10, 195, c, 0.86 * k);
      },
      end() {
        for (const e of foesIn(cx, cy, R + 6)) {
          const cham = e.slow > 0 || e.frozen > 0;
          hurt(e, v * (cham ? 1.4 : 1), 'bang', { stun: 0.6 });
          e.slow = Math.max(e.slow, 3.5);
          if (!e.dead) {
            e.frozen = Math.max(e.frozen ?? 0, e.k == 'boss' ? 0.5 : 1.2);
          }
        }
        screenFlash('#d8f6ff', net.bat() ? 0.2 : 0.1);
        shakeScreen(12);
        playSound('break_pot', 0.85, 0.55);
        addFx({
          l: 0.54,
          draw() {
            const u = this.t / 0.54;
            const k = (1 - u) ** 1.2;
            if (net.bat()) {
              net.no(cx, cy - 8, R, u, { el: 'bang', manh: 1.35 });
              net.song(cx, cy, R * 1.2 * u + 18, u, { el: 'bang', el2: 'trang', manh: 1.3 });
            } else {
              ringFx(cx, cy, R, c, 0.4, 0);
            }
            veAnhDac(OAnh.BANG_NO, 'bang', cx, cy - 12, 82 * quaDa(clamp(u * 4, 0, 1)), 0.94 * k, {
              tuoi: tuoi(this.t, 0.54, 0.26),
              nhuom: 0.08,
              sang: 1.32,
              nen: 0.52,
            });
          },
        });
        if (net.bat()) {
          net.hat({
            x: cx,
            y: cy - 10,
            el: 'bang',
            loai: LoaiHat.MANH_BANG,
            soLuong: 26,
            tocDo: 225,
            co: 5,
            doi: 0.65,
            bayLen: 115,
          });
        }
      },
    });
  },

  // 24. Vô Hình Ngự Hư Kinh: lướt sát quái hiện ma ảnh chém đôi nhát chữ X; vừa né xuyên đòn địch nhát 2 bạo kích +50%
  vo_hinh_phong_kinh(v, q) {
    const ne = vuaNeSat();
    const x0 = q.x;
    const y0 = q.y;
    const a = q.a;
    if (!ne && !foesIn(x0, y0, 68).length && !trongDai(x0, y0, a, 90, 44, 0).length) {
      return false;
    }
    const T = aim(a, 66);
    const c = color('phong');
    const L = 1.08;
    playSound('slash', 0.48, 0.68);
    haSangCanh(1.25);
    ranhDat(T.x - Math.cos(a) * 34, T.y - Math.sin(a) * 34, a, 'phong', 1.25, 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.34);
        const pop = quaDa(clamp(u * 3.8, 0, 1));
        veAnhDac(OAnh.MA_THAN, '#1fd890', x0, y0 - 52, 62 * pop, 0.8 * k, {
          el2: 'phong',
          tuoi: tuoi(this.t, L, 0.36),
          nhuom: 0.55,
          sang: 1.18,
          nen: 0.52,
        });
        if (u > 0.14) {
          const u1 = clamp((u - 0.14) / 0.45, 0, 1);
          veAnhDac(OAnh.KIEM_KHI, 'phong', T.x, T.y - 12, 92 * quaDa(clamp(u1 * 3.5, 0, 1)), 0.94 * k, {
            rot: a - 0.58,
            tuoi: tuoi(this.t, L, 0.32),
            nhuom: 0.34,
            sang: 1.36,
            nen: 0.48,
          });
        }
        if (u > 0.44) {
          const u2 = clamp((u - 0.44) / 0.45, 0, 1);
          veAnh(OAnh.CHEM_VANG, '#5affb8', T.x, T.y - 12, 96 * quaDa(clamp(u2 * 3.5, 0, 1)), 0.94 * k, {
            el2: 'trang',
            rot: a + 0.58,
            tuoi: tuoi(this.t, L, 0.28),
            nhuom: 0.48,
            sang: 1.38,
            nen: 0.44,
          });
        }
        if (net.bat()) {
          net.chem(T.x, T.y - 12, 86, a - 0.58, clamp(u * 1.4, 0.08, 0.95), {
            el: 'phong',
            cung: 2.6,
            day: 1.9,
            alpha: 0.9 * k,
          });
          if (u > 0.42) {
            net.chem(T.x, T.y - 12, 92, a + 0.58, clamp((u - 0.42) * 1.8, 0.08, 0.95), {
              el: ne ? 'trang' : 'phong',
              cung: 2.6,
              lat: -1,
              day: 2.2,
              alpha: 0.94 * k,
            });
          }
        } else {
          gfx.line(1, c, T.x - 52, T.y - 34, T.x + 52, T.y + 18, 5, 0.88 * k);
          if (u > 0.42) {
            gfx.line(1, '#e8fff6', T.x - 52, T.y + 18, T.x + 52, T.y - 34, 5, 0.92 * k);
          }
        }
        gfx.light(T.x, T.y - 12, 205, c, 0.9 * k);
      },
    });
    const danh = (luc: number, bao: boolean) => {
      const da = new Set<Foe>();
      for (const e of [...foesIn(T.x, T.y, 82), ...foesIn(x0, y0, 62)]) {
        if (!da.has(e)) {
          da.add(e);
          hurt(e, luc, 'phong', { a, crit: bao ? 1 : 0, stun: bao ? 0.55 : 0.25, knockback: 75 });
          burstFx(e.x, e.y - 10, 24, 'phong', 1);
        }
      }
      shakeScreen(bao ? 13 : 8);
      playSound('slash', bao ? 0.52 : 0.85, 0.62);
    };
    later(0.18, () => danh(v * 0.45, false));
    later(0.5, () => {
      if (ne) {
        screenFlash('#d8fff0', net.bat() ? 0.2 : 0.1);
      }
      danh(v * 0.55 * (ne ? 1.5 : 1), ne);
      dauDat(T.x, T.y, 76, 'phong', 'nut', 1.45);
      if (net.bat()) {
        net.hat({ x: T.x, y: T.y - 10, el: 'phong', loai: LoaiHat.LA, soLuong: 24, tocDo: 220, co: 4.8, doi: 0.62, bayLen: 95 });
      }
    });
  },
};
