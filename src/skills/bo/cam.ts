// Chín chiêu của bộ Cầm (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh 5 dây Huyền Âm, hòa âm và lạc điệu.
import type { ElementId, SkillCast } from '../../types';
import { gayAmCam } from '../../combat/an-bo-cam';
import { elementVerb } from '../../combat/element-verbs';
import { burstFx, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game, napLinh } from '../../core/state';
import { OAnh, gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, muot, quaDa, vongTron } from '../dai-chieu';
import { netThuyMac, tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { trongDai } from '../tran-phai-chung';
import { danhBo, khienBo, linhVucBo, noLonBo, vanhSongAm, veBinhBo, veDayDan } from './chung';

/** Vẽ nốt sáng rung trên sóng âm */
function veNotRung(x: number, y: number, r: number, el: ElementId, k: number): void {
  if (net.bat()) {
    net.cau(x, y, r, 0, { el: 'trang', el2: el, duoi: 1.5, alpha: 0.92 * k });
  } else {
    gfx.ring(1, '#ffffff', x, y, r, r, 1.5, 0.9 * k);
  }
}

/** Cây đàn vẽ tay nổi lên giữa không trung, nhún nhẹ theo nhịp gảy rồi tan */
function hienDan(x: number, y: number, dai: number, el: ElementId, l: number, alpha = 0.95, rot = -0.14): void {
  addFx({
    l,
    draw() {
      const k = hien(this.t, l, 0.1, Math.min(0.4, l * 0.4));
      const nhun = Math.sin(this.t * 11) * 2;
      veBinhBo(
        'cam',
        el,
        x,
        y + nhun,
        rot + Math.sin(this.t * 7) * 0.03,
        dai * (0.8 + 0.2 * Math.min(1, this.t / 0.16)),
        alpha * k,
        1,
      );
    },
  });
}

export const CAM_CAST: Record<string, SkillCast> = {
  // 1. Khởi: gảy ba dây căng ngang bật sóng cong, tích 3 Huyền Âm. Hòa âm +42%, lặp chiêu yếu 25%
  cam_k(el, c, a, T) {
    const p = game.p;
    const { he } = gayAmCam('cam_k', { bonus: 1.42 });
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 1.25, 0.45);
    hienDan(p.x + Math.cos(a) * 26, p.y - BODY_Y + 10 + Math.sin(a) * 18, 58, el, 0.62);
    const x0 = p.x;
    const y0 = p.y;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.1, () => {
        addSeal('cam', p.x, p.y, { a: i });
        const d = 32 + i * 16;
        const cx = x0 + Math.cos(a) * d;
        const cy = y0 + Math.sin(a) * d;
        for (const e of foesIn(cx, cy, 34)) {
          danhBo(e, 0.27 * he, el, { a, stun: i === 2 ? 0.16 : 0 });
        }
        addFx({
          l: 0.34,
          draw() {
            const u = this.t / 0.34;
            const k = hien(this.t, 0.34, 0.06, 0.18);
            const rung = Math.sin(u * Math.PI * 5) * 6 * (1 - u);
            veDayDan(cx - nx * 40, cy - BODY_Y - ny * 28, cx + nx * 40, cy - BODY_Y + ny * 28, rung, el, k, 1.8);
            vanhSongAm(cx, cy - BODY_Y, 26 + u * 26, a, u, el, { lop: 2, cung: 2.1, alpha: k });
          },
        });
        playSound('magic_hit', 1.2 + i * 0.16, 0.28);
      });
    }
    void T;
    void c;
  },

  // 2. Nối Linh: kéo căng đôi dây sáng bật hai vành sóng giao thoa cắt bầy. Hòa âm +42% thêm vành phụ; lặp yếu 25%
  cam_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('cam', 2, T);
    const { he, loai } = gayAmCam('cam_linh', { bonus: 1.42 });
    const x0 = p.x;
    const y0 = p.y;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    p.swing = { t: 0, d: 0.46, a, fr: [5, 6, 7, 8] };
    playSound('magic_cast', 1.05, 0.52);
    hienDan(p.x + Math.cos(a) * 26, p.y - BODY_Y + 10 + Math.sin(a) * 18, 62, el, 0.62);
    const lop = loai === 'hoa' ? 4 : 3;
    const L = 0.62;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.22);
        const d = 18 + 132 * muot(u);
        const mx = x0 + Math.cos(a) * d;
        const my = y0 - BODY_Y + Math.sin(a) * d;
        for (const s of [-1, 1]) {
          const sx = x0 + Math.cos(a) * 28 + nx * s * 46;
          const sy = y0 - BODY_Y + Math.sin(a) * 28 + ny * s * 32;
          const ex = x0 + Math.cos(a) * 28 - nx * s * 46;
          const ey = y0 - BODY_Y + Math.sin(a) * 28 - ny * s * 32;
          veDayDan(sx, sy, ex, ey, Math.sin(u * 18) * 5 * s, el, k, 1.9);
        }
        vanhSongAm(mx, my, 42 + u * 26, a, u, el, { lop, cung: 2.35, alpha: k });
        veNotRung(mx + nx * 24, my + ny * 18, 4.2, el, k);
        veNotRung(mx - nx * 24, my - ny * 18, 4.2, el, k);
        gfx.light(mx, my, 125, c, 0.8 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.1 + i * 0.18, () => {
        for (const e of trongDai(x0, y0, a, 162, 42, -4)) {
          danhBo(e, 1.24 * he, el, { a, knockback: 38 });
          burstFx(e.x, e.y - 10, 14, el, 0.85);
        }
      });
    }
    later(0.38, () => elementVerb(el, { t: 'fan', x: x0, y: y0, a, r: 95, w: 'truong', sm: 1 }, foesIn(T.x, T.y, 56)));
  },

  // 3. Nối Thể: gảy điệu cao nâng nhịp cho mình — chạy nhanh 3,5s, hồi 14% linh lực, khiên 10% và tỏa sóng đẩy. Hòa âm +42%
  cam_the(el, c, a) {
    const p = game.p;
    const { he, loai } = gayAmCam('cam_the', { bonus: 1.42 });
    khienBo(0.1, 4.5);
    p.haste = Math.max(p.haste, loai === 'hoa' ? 4.8 : 3.5);
    napLinh(p.mpMax * 0.14);
    p.swing = { t: 0, d: 0.44, a, fr: [6, 6, 8, 8] };
    playSound('level_up', 1.35, 0.42);
    playSound('magic_cast', 1.3, 0.46);
    hienDan(p.x, p.y + 10, 66, el, 0.8, 0.9, 0);
    let m = 0;
    addFx({
      l: 1.8,
      lay: 0,
      up() {
        if (m < 4 && this.t >= 0.08 + m * 0.42) {
          m++;
          for (const e of foesIn(p.x, p.y, 68)) {
            danhBo(e, 0.9 * he, el, { a: angleTo(p, e), knockback: 110 });
          }
          ringFx(p.x, p.y, 64, c, 0.32, 0);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, 1.8, 0.12, 0.34);
        const u = (t * 1.4) % 1;
        vanhSongAm(p.x, p.y - BODY_Y, 34 + u * 36, t * 2.4, u, el, { lop: 3, cung: 4.8, alpha: 0.88 * k });
        for (let i = 0; i < 3; i++) {
          const z = t * 3.5 + (i * Math.PI * 2) / 3;
          veNotRung(p.x + Math.cos(z) * 32, p.y - BODY_Y + Math.sin(z) * 20, 3.8, el, k);
        }
        gfx.light(p.x, p.y, 115, c, 0.72 * k);
      },
    });
    later(0.32, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 54, w: 'truong', sm: 1 }, foesIn(p.x, p.y, 68)));
  },

  // 4. Nối Hồn: Dạ Khúc Thôi Miên — ru quái ngủ gật, làm chậm mạnh 3,2s và khựng 0,55s (không choáng trùm). Hòa âm >=2 dây +44%
  cam_hon(el, c, a, T) {
    ensureSeals('cam', 2, T);
    const { he } = gayAmCam('cam_hon', { bonus: 1.44, canAn: 2 });
    const { x, y } = T;
    playSound('portal', 0.82, 0.48);
    hienDan(x, y - 50, 84, el, 1.6, 0.85);
    let tick = 0;
    addFx({
      l: 1.6,
      lay: 0,
      up() {
        if (tick < 3 && this.t >= 0.14 + tick * 0.45) {
          tick++;
          for (const e of foesIn(x, y, 88)) {
            danhBo(e, 0.57 * he, el, { stun: tick === 1 ? 0.55 : 0 });
            e.slow = Math.max(e.slow, 3.2);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, 1.6, 0.18, 0.36);
        if (net.bat()) {
          net.toiNen(x, y, 84 * k, t / 1.6, 0.28 * k);
          net.tran(x, y, 76 * k, t / 1.6, { el, alpha: 0.62 * k, kieu: 1, rot: t * 0.5 });
        } else {
          gfx.ring(0, c, x, y, 76 * k, 52 * k, 1.8, 0.7 * k);
        }
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.8 + i / 3) % 1;
          vanhSongAm(x, y - 8, 22 + 64 * u, t + i * 2.1, u, el, { lop: 2, cung: 4.2, alpha: (1 - u) * k });
        }
        // Năm dây ngang dịu bồng bềnh phía trên vùng ru ngủ
        for (let d = -1; d <= 1; d++) {
          const ry = y - 14 + d * 10;
          veDayDan(x - 56, ry, x + 56, ry, Math.sin(t * 4 + d) * 4, el, 0.65 * k, 1.4);
        }
        gfx.light(x, y, 135, c, 0.82 * k);
      },
    });
    later(0.5, () => elementVerb(el, { t: 'ring', x, y, a, r: 46, w: 'truong', sm: 1 }, foesIn(x, y, 72)));
  },

  // 5. Hợp: Ngũ Huyền Đại Hợp Tấu — tiêu hết Huyền Âm (>=3 dây) gảy đại khúc: mỗi dây là một lớp sóng âm đa tầng. Hòa âm đủ 5 dây +45%
  cam_h(el, c, a, T) {
    const l = spendSeals('cam');
    const n = Math.max(3, l.length);
    const { he } = gayAmCam('cam_h', { bonus: 1.45, canAn: 0 });
    const mul = he > 1 && n >= 5 ? he : he < 1 ? he : 1;
    const P = purePathBonus();
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.72, a, fr: [6, 6, 8, 8] };
    playSound('portal', 0.62, 0.62);
    haSangCanh(1.75);
    // Cây đàn lớn treo phía trên tâm khúc, không đè lên quái
    hienDan(x, y - 62, 128, el, 0.7 + n * 0.19);
    // Số lớp sóng âm bằng đúng số dây Huyền Âm đang có (3..6 lớp!)
    for (let i = 0; i < n; i++) {
      later(0.14 + i * 0.19, () => {
        const r = 64 + i * 11;
        for (const e of foesIn(x, y, r)) {
          danhBo(e, 0.98 * mul * P, el, { stun: i === n - 1 ? 0.45 : 0 });
          e.slow = Math.max(e.slow, 2);
        }
        addFx({
          l: 0.48,
          draw() {
            const u = this.t / 0.48;
            const k = 1 - u * 0.65;
            vanhSongAm(x, y - 10, r * (0.55 + u * 0.55), a + i * 0.6, u, el, { lop: 3, cung: 5.4, alpha: k });
            veDayDan(x - r * 0.85, y - 16 + (i - 2) * 8, x + r * 0.85, y - 16 + (i - 2) * 8, Math.sin(u * 20) * 7, el, k, 2.2);
          },
        });
        playSound('magic_cast', 0.95 + i * 0.14, 0.42);
        shakeScreen(4 + i);
      });
    }
    later(0.24 + n * 0.19, () => {
      screenFlash(c, net.bat() ? 0.22 : 0.12);
      const h = noLonBo(x, y, 102, el, 2.42 * mul * P, {
        stun: 0.55,
        cot: 185,
        rung: 13,
        khung: 0.08,
        anh: OAnh.BAT_QUAI,
        nhuomAnh: 0.22,
        dat: 'nut',
      });
      tanTro(x, y - 14, el, 20, 150);
      rootsBurst(x, y, 58, 'truong', h);
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Đoạn Huyền Phá Trận — búng đứt dây đàn căng dài xuyên hàng, hai đầu bật ngược sóng cắt chéo. Hòa âm +42%
  cam_doan(el, c, a, T) {
    const p = game.p;
    const { he } = gayAmCam('cam_doan', { bonus: 1.42 });
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 175;
    const ex = x0 + Math.cos(a) * LEN;
    const ey = y0 + Math.sin(a) * LEN;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 1.35, 0.52);
    hienDan(x0 + Math.cos(a) * 20, y0 - BODY_Y + 10 + Math.sin(a) * 16, 62, el, 0.6);
    addFx({
      l: 0.68,
      draw() {
        const u = this.t / 0.68;
        const k = hien(this.t, 0.68, 0.06, 0.22);
        if (u < 0.44) {
          const rung = Math.sin(u * 36) * 9;
          veDayDan(x0, y0 - BODY_Y, ex, ey - BODY_Y, rung, el, k, 2.5);
        } else {
          const ku = (u - 0.44) / 0.56;
          const mx = (x0 + ex) * 0.5;
          const my = (y0 + ey) * 0.5 - BODY_Y;
          vanhSongAm(mx, my, 46 + ku * 42, a + 0.65, ku, el, { lop: 3, cung: 2.5, alpha: k });
          vanhSongAm(mx, my, 46 + ku * 42, a - 0.65, ku, el, { lop: 3, cung: 2.5, alpha: k });
        }
        gfx.light((x0 + ex) * 0.5, (y0 + ey) * 0.5 - 8, 145, c, 0.8 * k);
      },
    });
    later(0.12, () => {
      for (const e of trongDai(x0, y0, a, LEN, 36, -6)) {
        danhBo(e, 3.25 * he, el, { a });
      }
      shakeScreen(5);
    });
    later(0.32, () => {
      const mx = (x0 + ex) * 0.5;
      const my = (y0 + ey) * 0.5;
      const h = foesIn(mx, my, 84);
      for (const e of h) {
        danhBo(e, 3.95 * he, el, { a: angleTo({ x: mx, y: my }, e), stun: 0.35 });
        e.slow = Math.max(e.slow, 2);
      }
      playSound('slash', 1.35, 0.5);
      shakeScreen(7);
      elementVerb(el, { t: 'line', x: x0, y: y0, a, r: LEN, w: 'truong', sm: 1 }, h);
    });
    void T;
  },

  // 7. Vũ kỹ Địa thượng (g=10): Trùng Lãng Cầm Đài — đài đàn năm dây nổi 1,7s tỏa năm vành sóng đồng tâm cắt dồn. Hòa âm >=3 dây +44%
  cam_trung(el, c, a, T) {
    const { he } = gayAmCam('cam_trung', { bonus: 1.44, canAn: 3 });
    const { x, y } = T;
    const L = 1.72;
    game.p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 0.86, 0.58);
    dauDat(x, y, 82, el, 'nut', 1.75);
    hienDan(x, y - 54, 108, el, L);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 5 && this.t >= 0.18 + tick * 0.28) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 0.95 * he, el, { stun: tick === 5 ? 0.35 : 0 });
            e.slow = Math.max(e.slow, 2);
          }
          playSound('magic_hit', 1.0 + tick * 0.12, 0.32);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.32);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        if (net.bat()) {
          net.tran(x, y, 78 * pop, (t * 0.6) % 1, { el, alpha: 0.68 * k, kieu: 2, rot: t * 0.7 });
        } else {
          gfx.ring(0, c, x, y, 78 * pop, 52 * pop, 2, 0.75 * k);
        }
        // Năm dây đàn căng ngang đài
        for (let d = 0; d < 5; d++) {
          const dy = y - 18 + (d - 2) * 8;
          const rung = Math.sin(t * (10 + d * 2) + d) * 4.5;
          veDayDan(x - 68 * pop, dy, x + 68 * pop, dy, rung, el, 0.86 * k, 1.8);
        }
        const u = (t * 1.6) % 1;
        vanhSongAm(x, y - 10, 26 + 64 * u, t * 2, u, el, { lop: 3, cung: 5.4, alpha: (1 - u * 0.5) * k });
        gfx.light(x, y - 10, 160, c, 0.85 * k);
      },
      end() {
        noLonBo(x, y, 84, el, 2.45 * he, { stun: 0.4, cot: 135, rung: 9, khung: 0.05, anh: OAnh.BAT_QUAI, nhuomAnh: 0.2 });
        ketHe(el, 'truong', x, y, a, 52);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Cửu Khúc Nhạc Vực — lĩnh vực nhạc đài 2,5s với năm dây căng ngang, ba hồi rồi hợp âm chốt. Hòa âm >=3 dây +44%
  cam_nhac(el, c, a, T) {
    const { he } = gayAmCam('cam_nhac', { bonus: 1.44, canAn: 3 });
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.6, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.58, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'nut', 2.4);
    hienDan(x, y - 64, 136, el, L);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        veDayDan(vx, vy + 4, vx, vy - 54 * u, Math.sin(t * 9 + i) * 3, el, 0.85 * k, 1.9);
        veNotRung(vx, vy - 28 * u + Math.sin(t * 5 + i) * 6, 4.5 * u, el, k);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.3 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.24 * he, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.2);
          }
          playSound('magic_cast', 0.9 + tick * 0.14, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        for (let d = 0; d < 5; d++) {
          const ry = y - 16 + (d - 2) * 11;
          veDayDan(x - R * 0.86, ry, x + R * 0.86, ry, Math.sin(t * (8 + d * 1.5)) * 5, el, 0.76 * k, 1.6);
        }
        vanhSongAm(x, y - 12, R * (0.4 + 0.55 * ((t * 1.2) % 1)), t * 1.8, (t * 1.2) % 1, el, {
          lop: 3,
          cung: 5.5,
          alpha: 0.82 * k,
        });
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        noLonBo(x, y, R + 6, el, 4.2 * he, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'truong', x, y, a, 62);
        addSeal('cam', x, y);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Cổ Thiên Âm Giới — đại lĩnh vực thiên nhạc 3,4s với tám trụ dây viền, nhịp lặng rồi năm tầng sóng thủy mặc. Hòa âm >=4 dây +45%
  cam_thien(el, c, a, T) {
    const { he } = gayAmCam('cam_thien', { bonus: 1.45, canAn: 4 });
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.66, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.48, 0.7);
    haSangCanh(2.8, 1.3);
    dauDat(x, y, R, el, 'nut', 3.4);
    hienDan(x, y - 74, 164, el, L);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const h = (68 + lang * 20) * u;
        veDayDan(vx - 4, vy + 2, vx - 4, vy - h, Math.sin(t * 10 + i) * 3, el, 0.88 * k, 1.8);
        veDayDan(vx + 4, vy + 2, vx + 4, vy - h, -Math.sin(t * 10 + i) * 3, el, 0.72 * k, 1.3);
        veNotRung(vx, vy - h * 0.55, 5 * u, el, k);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.58 * he, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.5);
          }
          if (tick % 2 === 0) {
            playSound('magic_cast', 0.82 + tick * 0.1, 0.42);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          for (let d = 0; d < 5; d++) {
            const ry = y - 16 + (d - 2) * 12;
            veDayDan(x - R * 0.9, ry, x + R * 0.9, ry, Math.sin(t * (9 + d * 1.4)) * 6, el, 0.82 * k, 1.9);
          }
          vanhSongAm(x, y - 12, R * 0.88, t * 2.2, (t * 0.9) % 1, el, { lop: 4, cung: 5.2, alpha: 0.82 * k });
        } else {
          // Nhịp lặng: năm dây kéo căng thẳng đứng gom sáng về giữa
          for (let d = 0; d < 5; d++) {
            const [ox, oy] = vongTron(x, y, R * (1 - lang * 0.55), d, 5, a);
            veDayDan(ox, oy - 12, x, y - 12, 0, el, 0.92, 2.2);
          }
        }
      },
      end() {
        screenFlash('#eef8ff', net.bat() ? 0.24 : 0.12);
        addFx({
          l: 0.48,
          draw() {
            const u = this.t / 0.48;
            netThuyMac(x, y - 12, R * 0.96, a, u, el, { cung: 3.6, day: 1.9, alpha: 1 - u * 0.35 });
            vanhSongAm(x, y - 12, R * (0.45 + 0.6 * u), a + u * 2, u, el, { lop: 5, cung: 5.8, alpha: 1 - u * 0.35 });
          },
        });
        noLonBo(x, y, R + 10, el, 6.25 * he, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 24, 175);
        ketHe(el, 'truong', x, y, a, 70);
        addSeal('cam', x, y);
      },
    });
  },
};
