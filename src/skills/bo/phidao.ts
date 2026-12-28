// Chín chiêu của bộ Phi đao (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh Ảnh Nhận cắm đất có bóng mờ, thuấn thân hoán chỗ mở 1s cường hóa, dao xòe quạt và nghìn dao treo lơ lửng rơi xuống.
import type { ElementId, SkillCast } from '../../types';
import {
  dangSauThuan,
  ghiThoatThan,
  kichSauThuan,
  phongDaoTuAnh,
  phongHangDao,
  thuanThanAnhNhan,
} from '../../combat/an-bo-phidao';
import { elementVerb } from '../../combat/element-verbs';
import { ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { OAnh, gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa, vongTron } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { bongToiVienSang, danhBo, hangDaoManh, khienBo, linhVucBo, noLonBo, veBinhBo, vungBinh } from './chung';

/** Hiện hàng phi đao treo lơ lửng trên cao rồi đồng loạt lao cắm xuống mặt đất */
function muaDaoTreo(x: number, y: number, r: number, so: number, tre: number, el: ElementId): void {
  const n = Math.min(18, so);
  const L = tre + 0.34;
  addFx({
    l: L,
    draw() {
      const t = this.t;
      const roi = t > tre ? clamp((t - tre) / 0.24, 0, 1) : 0;
      const k = hien(t, L, 0.08, 0.14);
      for (let i = 0; i < n; i++) {
        const z = (i * TAU) / n + (i % 2) * 0.22;
        const rr = r * (0.28 + (0.68 * ((i * 7) % 11)) / 10);
        const dx = x + Math.cos(z) * rr;
        const dy = y + Math.sin(z) * rr * 0.72;
        const cao = (88 + (i % 4) * 18) * (1 - roi * roi);
        const py = dy - cao;
        if (roi > 0.05) {
          gfx.line(1, '#10121c', dx, py - 22, dx, py + 4, 2.6, 0.45 * k);
        }
        veBinhBo('phidao1', el, dx, py, Math.PI * 0.5, 28, 0.92 * k);
      }
    },
  });
}

export const PHIDAO_CAST: Record<string, SkillCast> = {
  // 1. Khởi: phóng chùm dao mảnh thẳng hàng cắm 3 Ảnh Nhận quanh mục tiêu để bóng mờ đứng chờ. Vừa thuấn thân 1s +42%
  phidao_k(el, c, a, T) {
    const p = game.p;
    const mul = dangSauThuan() ? 1.42 : 1;
    p.swing = { t: 0, d: 0.42, a, fr: [5, 6, 7, 7] };
    playSound('sword_swing', 1.42, 0.48);
    vungBinh('phidao', p.x, p.y - BODY_Y, 50, a, el, 0.34, 0.9);
    const x0 = p.x;
    const y0 = p.y;
    const goc = [-0.22, 0, 0.22];
    for (let i = 0; i < 3; i++) {
      later(0.04 + i * 0.06, () => {
        const z = a + goc[i];
        const x1 = x0 + Math.cos(z) * 145;
        const y1 = y0 + Math.sin(z) * 145;
        phongHangDao(x0, y0, x1, y1, 16, 0.72 * mul, el);
        addFx({
          l: 0.24,
          draw() {
            hangDaoManh(x0, y0 - BODY_Y, x1, y1 - BODY_Y, 3, el, 1 - this.t / 0.24, 17);
          },
        });
        const px = T.x + Math.cos(a + 1.2 + (i * TAU) / 3) * 44;
        const py = T.y + Math.sin(a + 1.2 + (i * TAU) / 3) * 30;
        addSeal('phi_dao', px, py, { a: z });
        ringFx(px, py, 22, c, 0.24, 0);
        playSound('sword_swing', 1.55 + i * 0.1, 0.3);
      });
    }
  },

  // 2. Nối Linh: mọi Ảnh Nhận trên sân đồng loạt phóng loạt phi đao mảnh thẳng hàng tụ vào mục tiêu. Vừa thuấn thân 1s +44%
  phidao_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('phi_dao', 2, T);
    const mul = dangSauThuan() ? 1.44 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 7, 7] };
    playSound('sword_swing', 1.38, 0.5);
    vungBinh('phidao', p.x, p.y - BODY_Y, 54, a, el, 0.36, 1.0);
    // Tất cả Ảnh Nhận cùng phóng dao thẳng hàng hội tụ về tâm T
    phongDaoTuAnh(x, y, 0.42 * mul, el, { rong: 24 });
    for (let i = 0; i < 4; i++) {
      later(0.08 + i * 0.13, () => {
        const [ox, oy] = vongTron(x, y, 66, i, 4, a);
        const [ex, ey] = vongTron(x, y, 66, i + 2, 4, a);
        addFx({
          l: 0.26,
          draw() {
            const k = 1 - this.t / 0.26;
            bongToiVienSang(ox, oy, 26, el, 0.85 * k, i);
            hangDaoManh(ox, oy - BODY_Y, ex, ey - BODY_Y, 4, el, k, 18);
          },
        });
        for (const e of foesIn(x, y, 66)) {
          danhBo(e, 0.6 * mul, el, { a: angleTo({ x: ox, y: oy }, e) });
        }
        playSound('sword_swing', 1.48 + i * 0.08, 0.3);
      });
    }
    later(0.54, () => elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'cung', sm: 1 }, foesIn(x, y, 64)));
    void c;
  },

  // 3. Nối Thể: thuấn thân hoán chỗ với Ảnh Nhận xa quái nhất (walkTo), khoác khiên 12%, bỏ bóng nổ làm chậm và mở 1s cường hóa. Hoán trúng hay sau thuấn +42%
  phidao_the(el, c, a, T) {
    const p = game.p;
    const daSau = dangSauThuan();
    const ox = p.x;
    const oy = p.y;
    khienBo(0.12, 4.8);
    const hoan = thuanThanAnhNhan('xa', T, el);
    if (!hoan) {
      // Chưa có Ảnh Nhận trên sân: lùi nhanh bằng walkTo, bỏ lại 1 Ảnh Nhận tại chỗ cũ và mở 1s cường hóa
      walkTo(p, p.x - Math.cos(a) * 32, p.y - Math.sin(a) * 32);
      addSeal('phi_dao', ox, oy, { a });
      kichSauThuan(1.0);
    } else {
      ghiThoatThan();
    }
    const mul = daSau ? 1.42 : 1;
    p.swing = { t: 0, d: 0.4, a, fr: [6, 7, 7, 7] };
    playSound('parry', 1.24, 0.48);
    // Bóng tàn ảnh tại chỗ cũ bung dao đẩy chậm quái áp sát
    addFx({
      l: 0.42,
      draw() {
        const k = 1 - this.t / 0.42;
        bongToiVienSang(ox, oy, 30, el, 0.9 * k, this.t * 8);
      },
    });
    ringFx(ox, oy, 56, c, 0.3, 0);
    for (const e of foesIn(ox, oy, 62)) {
      danhBo(e, 0.72 * mul, el, { stun: 0.35, knockback: 95 });
      e.slow = Math.max(e.slow, 2.8);
    }
    // Từ vị trí mới ném loạt phi đao xòe che đường về phía T
    const dir = angleTo(p, T);
    for (const off of [-0.18, 0, 0.18]) {
      const z = dir + off;
      const x1 = p.x + Math.cos(z) * 140;
      const y1 = p.y + Math.sin(z) * 140;
      phongHangDao(p.x, p.y, x1, y1, 16, 0.5 * mul, el, { slow: 2.2 });
      addFx({
        l: 0.24,
        draw() {
          hangDaoManh(p.x, p.y - BODY_Y, x1, y1 - BODY_Y, 3, el, 1 - this.t / 0.24, 16);
        },
      });
    }
    later(0.32, () => elementVerb(el, { t: 'pt', x: T.x, y: T.y, a: dir, w: 'cung', sm: 1 }, foesIn(T.x, T.y, 48)));
  },

  // 4. Nối Hồn: thuấn thân tới Ảnh Nhận gần mục tiêu phóng dao bóng khóa chậm 3s và khựng 0,55s (không choáng trùm). Vừa thuấn thân 1s +44%
  phidao_hon(el, c, a, T) {
    const p = game.p;
    const daSau = dangSauThuan();
    const mul = daSau ? 1.44 : 1;
    ensureSeals('phi_dao', 2, T);
    thuanThanAnhNhan('gan', T, el);
    const dir = angleTo(p, T);
    p.swing = { t: 0, d: 0.44, a: dir, fr: [5, 6, 7, 7] };
    playSound('sword_swing', 1.22, 0.54);
    vungBinh('phidao', p.x, p.y - BODY_Y, 58, dir, el, 0.38, 1.1);
    phongDaoTuAnh(T.x, T.y, 0.44 * mul, el, { rong: 22, slow: 3 });
    later(0.08, () => {
      const x0 = p.x;
      const y0 = p.y;
      const x1 = x0 + Math.cos(dir) * 155;
      const y1 = y0 + Math.sin(dir) * 155;
      addFx({
        l: 0.34,
        draw() {
          hangDaoManh(x0, y0 - BODY_Y, x1, y1 - BODY_Y, 5, el, 1 - this.t / 0.34, 21);
        },
      });
      const h = phongHangDao(x0, y0, x1, y1, 28, 2.35 * mul, el, { stun: 0.55, slow: 3, sunder: 2.8, l: 0.32 });
      ringFx(T.x, T.y, 52, c, 0.32, 0);
      shakeScreen(6);
      playSound('hit_heavy', 1.14, 0.46);
      elementVerb(el, { t: 'line', x: x0, y: y0, a: dir, r: 145, w: 'cung', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Ảnh Nhận (>=3 ấn), treo hàng chục phi đao mảnh trên không rồi đồng loạt giáng xuống nổ bóng. Vừa thuấn thân 1s hay >=4 ấn +45%
  phidao_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('phi_dao');
    const n = Math.max(3, l.length);
    const mul = dangSauThuan() || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.82, a, fr: [5, 5, 7, 7] };
    playSound('portal', 0.66, 0.62);
    haSangCanh(1.55);
    // Hiện bóng chủ và hàng chục phi đao treo lơ lửng trên không 0,38s
    muaDaoTreo(x, y, 76, 12 + n * 2, 0.38, el);
    addFx({
      l: 0.45,
      draw() {
        const k = hien(this.t, 0.45, 0.06, 0.16);
        for (let i = 0; i < 3; i++) {
          const [ox, oy] = vongTron(x, y, 68, i, 3, a + this.t * 1.4);
          bongToiVienSang(ox, oy, 30, el, 0.88 * k, i);
        }
        gfx.ring(0, c, x, y, 76, 54, 1.8, 0.72 * k);
      },
    });
    later(0.38, () => {
      screenFlash(c, net.bat() ? 0.2 : 0.1);
      const h = foesIn(x, y, 78);
      for (const e of h) {
        danhBo(e, (1.22 + 0.1 * n) * mul * P, el, { stun: 0.55, noReact: 1 });
        e.sunder = Math.max(e.sunder, 3);
      }
      noLonBo(x, y, 78, el, (1.18 + 0.09 * n) * mul * P, {
        stun: 0.55,
        cot: 170,
        rung: 12,
        khung: 0.08,
        anh: OAnh.KIEM_KHI,
        nhuomAnh: 0.18,
        dat: 'chay',
      });
      tanTro(x, y - 12, el, 18, 150);
      rootsBurst(x, y, 52, 'cung', h);
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Phiến Ảnh Mạn Nhận — lướt chéo phóng hai đợt phi đao xòe quạt mảnh thẳng hàng và cắm 1 Ảnh Nhận cuối tầm. Vừa thuấn thân 1s +42%
  phidao_quat(el, c, a, T) {
    const p = game.p;
    const mul = dangSauThuan() ? 1.42 : 1;
    const dir = angleTo(p, T);
    p.swing = { t: 0, d: 0.48, a: dir, fr: [5, 6, 7, 7] };
    playSound('sword_swing', 1.32, 0.56);
    // Lướt chéo nhẹ bằng walkTo và để lại tàn ảnh
    const ox = p.x;
    const oy = p.y;
    walkTo(p, p.x + Math.cos(dir + 0.75) * 24, p.y + Math.sin(dir + 0.75) * 24);
    addFx({
      l: 0.46,
      draw() {
        bongToiVienSang(ox, oy, 30, el, 0.85 * (1 - this.t / 0.46), this.t * 6);
      },
    });
    const goc = [-0.34, -0.17, 0, 0.17, 0.34];
    for (let dot = 0; dot < 2; dot++) {
      later(0.05 + dot * 0.22, () => {
        const sx = p.x;
        const sy = p.y;
        const d2 = angleTo(p, T);
        vungBinh('phidao', sx, sy - BODY_Y, 56, d2, el, 0.3, 1.0);
        const tia = goc.map((off) => ({ off, x: sx + Math.cos(d2 + off) * 165, y: sy + Math.sin(d2 + off) * 165 }));
        for (const { off, x: x1, y: y1 } of tia) {
          phongHangDao(sx, sy, x1, y1, 18, (dot === 1 ? 0.82 : 0.67) * mul, el, {
            stun: dot === 1 && off === 0 ? 0.35 : 0,
            an: true,
          });
        }
        addFx({
          l: 0.3,
          draw() {
            for (const q of tia) {
              hangDaoManh(sx, sy - BODY_Y, q.x, q.y - BODY_Y, 3, el, 1 - this.t / 0.3, 22);
            }
          },
        });
        playSound('sword_swing', 1.44 + dot * 0.14, 0.42);
        if (dot === 1) {
          const ax = T.x + Math.cos(d2) * 34;
          const ay = T.y + Math.sin(d2) * 26;
          addSeal('phi_dao', ax, ay, { a: d2 });
          ringFx(ax, ay, 28, c, 0.28, 0);
          elementVerb(el, { t: 'fan', x: sx, y: sy, a: d2, r: 155, w: 'cung', sm: 1 }, foesIn(T.x, T.y, 70));
        }
      });
    }
  },

  // 7. Vũ kỹ Địa thượng (g=10): Thuấn Ảnh Liên Nhận — bốn tàn ảnh bóng đen vây mục tiêu 1,6s liên tục phóng dao cắt chéo rồi hoán bóng chốt. Vừa thuấn thân 1s +44%
  phidao_thuan(el, c, a, T) {
    const mul = dangSauThuan() ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.65;
    game.p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 7, 7] };
    playSound('magic_cast', 1.04, 0.56);
    dauDat(x, y, 84, el, 'chay', 1.7);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.16 + tick * 0.32) {
          tick++;
          const [ox, oy] = vongTron(x, y, 70, tick, 4, a);
          const [ex, ey] = vongTron(x, y, 70, tick + 2, 4, a);
          addFx({
            l: 0.28,
            draw() {
              hangDaoManh(ox, oy - BODY_Y, ex, ey - BODY_Y, 5, el, 1 - this.t / 0.28, 19);
            },
          });
          for (const e of foesIn(x, y, 84)) {
            danhBo(e, 1.16 * mul, el, { a: angleTo({ x: ox, y: oy }, e) });
            e.slow = Math.max(e.slow, 2.2);
          }
          playSound('sword_swing', 1.38 + tick * 0.1, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.28);
        const pop = quaDa(clamp(t / 0.26, 0, 1));
        gfx.ring(0, '#0e1019', x, y, 76 * pop, 52 * pop, 2.4, 0.5 * k);
        gfx.ring(0, c, x, y, 74 * pop, 50 * pop, 1.5, 0.8 * k);
        for (let i = 0; i < 4; i++) {
          const [ox, oy] = vongTron(x, y, 70 * pop, i, 4, a + t * 0.9);
          bongToiVienSang(ox, oy, 32 * pop, el, 0.9 * k, t * 5 + i);
          veBinhBo('phidao1', el, ox, oy - 24, angleTo({ x: ox, y: oy }, { x, y }), 24, 0.9 * k);
        }
        gfx.light(x, y - 10, 155, c, 0.78 * k);
      },
      end() {
        noLonBo(x, y, 86, el, 2.56 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.18,
        });
        ketHe(el, 'cung', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): U Ảnh Nhận Vực — mở vực bóng 2,5s với 6 tàn ảnh viền phóng dao hội tụ nhiều hồi rồi đồng loạt thuấn chém tâm. Vừa thuấn thân 1s +44%
  phidao_vuc(el, c, a, T) {
    const { x, y } = T;
    const mul = dangSauThuan() ? 1.44 : 1;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, fr: [5, 6, 7, 7] };
    playSound('portal', 0.6, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'chay', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        const dir = angleTo({ x: vx, y: vy }, { x, y });
        bongToiVienSang(vx, vy, 36 * u, el, 0.92 * k, t * 4 + i);
        veBinhBo('phidao1', el, vx, vy - 26 * u, dir, 30 * u, 0.92 * k);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          const [ox, oy] = vongTron(x, y, R, tick, 6, 0.25);
          const [ex, ey] = vongTron(x, y, R, tick + 3, 6, 0.25);
          addFx({
            l: 0.3,
            draw() {
              hangDaoManh(ox, oy - BODY_Y, ex, ey - BODY_Y, 6, el, 1 - this.t / 0.3, 21);
            },
          });
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.2 * mul, el, { a: angleTo({ x: ox, y: oy }, e) });
            e.slow = Math.max(e.slow, 2.4);
          }
          playSound('sword_swing', 1.25 + tick * 0.08, 0.42);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        gfx.ring(0, '#0e1019', x, y, R * 0.56, R * 0.38, 2.5, 0.46 * k);
        gfx.ring(0, c, x, y, R * 0.56, R * 0.38, 1.4, 0.75 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        for (let i = 0; i < 3; i++) {
          const [sx, sy] = vongTron(x, y, R, i, 6, 0.25);
          const [ex, ey] = vongTron(x, y, R, i + 3, 6, 0.25);
          addFx({
            l: 0.38,
            draw() {
              hangDaoManh(sx, sy - BODY_Y, ex, ey - BODY_Y, 6, el, 1 - this.t / 0.38, 22);
            },
          });
        }
        noLonBo(x, y, R + 6, el, 4.22 * mul, {
          stun: 0.55,
          cot: 180,
          rung: 13,
          khung: 0.08,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.16,
          dat: 'chay',
        });
        ketHe(el, 'cung', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Vô Ảnh Thiên Nhận Giới — đại giới bóng 3,4s với 8 tàn ảnh viền, nhịp lặng nghìn phi đao treo trời rồi đồng loạt giáng xuống. Vừa thuấn thân 1s +45%
  phidao_thien(el, c, a, T) {
    const { x, y } = T;
    const mul = dangSauThuan() ? 1.45 : 1;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 6, 7, 7] };
    playSound('portal', 0.48, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'chay', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const dir = angleTo({ x: vx, y: vy }, { x, y });
        bongToiVienSang(vx, vy, 40 * u * (1 + lang * 0.14), el, 0.94 * k, t * 4.5 + i);
        veBinhBo('phidao1', el, vx, vy - 28 * u, dir, 34 * u * (1 + lang * 0.14), 0.95 * k);
      },
      0.42,
    );
    let tick = 0;
    let daTreo = false;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          const [ox, oy] = vongTron(x, y, R, tick, 8, 0.25);
          const [ex, ey] = vongTron(x, y, R, tick + 4, 8, 0.25);
          addFx({
            l: 0.32,
            draw() {
              hangDaoManh(ox, oy - BODY_Y, ex, ey - BODY_Y, 7, el, 1 - this.t / 0.32, 23);
            },
          });
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.3 * mul, el, { a: angleTo({ x: ox, y: oy }, e) });
            e.sunder = Math.max(e.sunder, 3);
          }
          if (tick % 2 === 0) {
            playSound('sword_swing', 1.15 + tick * 0.08, 0.44);
            shakeScreen(4);
          }
        }
        if (!daTreo && this.t >= L - 0.44) {
          daTreo = true;
          muaDaoTreo(x, y, R * 0.88, 18, 0.42, el);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        gfx.ring(0, '#0e1019', x, y, R * 0.68, R * 0.46, 2.8, 0.5 * k);
        gfx.ring(0, c, x, y, R * 0.68, R * 0.46, 1.5, 0.78 * k);
        if (lang >= 0.05) {
          // Nhịp lặng: bóng chủ khổng lồ hiện ở tâm nhìn xuống nghìn lưỡi phi đao treo kín trời
          bongToiVienSang(x, y - 8, 68 * (0.78 + lang * 0.3), el, 0.94, t * 7);
        }
      },
      end() {
        screenFlash('#eef8ff', net.bat() ? 0.22 : 0.11);
        noLonBo(x, y, R + 10, el, 5.3 * mul, {
          stun: 0.6,
          cot: 225,
          rung: 16,
          khung: 0.1,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.14,
          dat: 'chay',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'cung', x, y, a, 70);
      },
    });
  },
};
