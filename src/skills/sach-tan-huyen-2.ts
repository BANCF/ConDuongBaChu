// Mẻ 2b: Sáu vũ kỹ Huyền cấp (g 6 và 7, T91) cho quyền, cung, trượng: hai nhịp dưới 1 giây, có khống chế hay di chuyển.
import type { SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { bongMem, bungNhanh, hien, ketHe, quaDa, veAnhDac, vongTron } from './dai-chieu';
import { foesIn } from './shared';
import { coTrangThai, luoiTrangKhuyet, sauLuot, setCoNhanh, tanTro } from './sach-tan-chung';
import { trongDai } from './tran-phai-chung';

export const SACH_TAN_HUYEN_2: Record<string, SkillCast> = {
  // 13. Đoạn Mạch Liên Chấn (quyen g=6): nhịp 1 lướt ngắn đấm choáng, nhịp 2 giật khuỷu hất tung; áp sát <=52 hay nối chiêu +45%
  quyen_ngat(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const gan = dist(p, T) <= 56;
    const noi = p.link >= 1;
    const mul = gan || noi ? 1.45 : 1;
    p.dash = { t: 0.14, a, v: 320 };
    p.swing = { t: 0, d: 0.28, a, fr: [5, 7, 8] };
    playSound('punch', 0.8, 0.6);
    const x1 = p.x + Math.cos(a) * 34;
    const y1 = p.y + Math.sin(a) * 34;
    addFx({
      l: 0.36,
      draw() {
        const u = this.t / 0.36;
        const k = clamp((0.36 - this.t) / 0.18, 0, 1);
        luoiTrangKhuyet(x1, y1 - BODY_Y, 54, a, u, el, { cung: 1.9, day: 1.65, alpha: k });
      },
    });
    later(0.1, () => {
      for (const e of foesIn(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 24, 68)) {
        hitFoe(e, (1.85 + 0.08 * n) * mul, el, { sk: 1, a, stun: 0.38, knockback: 18 });
        burstFx(e.x, e.y - BODY_Y, 18, el, 0.9);
      }
      shakeScreen(5);
    });
    // nhịp 2: giật khuỷu tung sóng nổ đẩy lùi
    later(0.36, () => {
      const bx = p.x + Math.cos(a) * 28;
      const by = p.y + Math.sin(a) * 28;
      p.swing = { t: 0, d: 0.3, a, fr: [6, 8, 8], jump: 0.35 };
      playSound('explosion', 0.95, 0.55);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = clamp((0.44 - this.t) / 0.24, 0, 1);
          if (net.bat()) {
            net.no(bx, by - 10, 62 * (0.5 + 0.6 * u), u, { el, manh: 1.35, alpha: k });
            net.song(bx, by, 76 * u + 16, u, { el: 'trang', el2: el, manh: 1.25, alpha: k });
          } else {
            gfx.ring(1, c, bx, by, 76 * u + 14, (76 * u + 14) * 0.68, 4, 0.85 * k);
          }
          veAnhDac(OAnh.CHUONG_VANG, el, bx, by - 14, 46 * quaDa(clamp(u * 3.5, 0, 1)), 0.9 * k, {
            rot: a,
            nhuom: 0.18,
            sang: 1.28,
            nen: 0.36,
          });
          gfx.light(bx, by - 10, 145, c, 0.85 * k);
        },
      });
      for (const e of foesIn(bx, by, 74)) {
        hitFoe(e, (2.6 + 0.1 * n) * mul, el, { sk: 1, a, stun: 0.35, knockback: 120 });
      }
      tanTro(bx, by - 8, el, 12, 105);
      ketHe(el, 'quyen', bx, by, a, 42);
      addSeal('quyen', p.x, p.y);
      shakeScreen(8);
    });
  },

  // 14. Liệt Không Song Ấn (quyen g=7): đôi chưởng ảnh kẹp ngang từ hai bên vỗ sập tâm; quái choáng/chậm +45%
  quyen_phach(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const n = sealCount('quyen');
    const chamLucRa = new Set(game.foes.filter((e) => !e.dead && (e.stun > 0 || e.slow > 0 || e.frozen > 0)));
    const { x, y } = T;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    game.p.swing = { t: 0, d: 0.42, a, fr: [5, 7, 8] };
    playSound('hit_heavy', 0.72, 0.6);
    const L = 0.84;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const ep = bungNhanh(clamp((u - 0.18) / 0.56, 0, 1));
        const k = hien(this.t, L, 0.1, 0.24);
        const d = 68 * (1 - ep * 0.84);
        for (const s of [-1, 1]) {
          const px = x + nx * s * d;
          const py = y - 12 + ny * s * d * 0.72;
          bongMem(px, py + 16, 28, 0.45 * k, 0.54);
          veAnhDac(OAnh.CHUONG_VANG, el, px, py, 44 * quaDa(clamp(u * 3.5, 0, 1)), 0.94 * k, {
            lat: s > 0,
            rot: s * 0.22,
            nhuom: 0.18,
            sang: 1.28,
            nen: 0.44,
          });
        }
        if (u > 0.68) {
          const v = (u - 0.68) / 0.32;
          if (net.bat()) {
            net.song(x, y, 82 * v + 18, v, { el, el2: 'trang', manh: 1.35, alpha: k });
          } else {
            gfx.ring(1, '#ffffff', x, y, 82 * v + 14, (82 * v + 14) * 0.66, 3, 0.88 * k);
          }
        }
        gfx.light(x, y - 10, 155, c, 0.85 * k);
      },
    });
    // nhịp 1: kẹp ép quái về giữa
    later(0.24, () => {
      for (const e of foesIn(x, y, 86)) {
        const mul = chamLucRa.has(e) ? 1.45 : 1;
        hitFoe(e, (1.7 + 0.08 * n) * mul, el, { sk: 1, stun: 0.25 });
        if (e.k != 'boss' && e.k != 'coc') {
          e.pull = { x, y, t: 0.24 };
        }
      }
      shakeScreen(5);
    });
    // nhịp 2: hai bàn tay vỗ sập bùng chấn
    later(0.56, () => {
      for (const e of foesIn(x, y, 80)) {
        const mul = chamLucRa.has(e) ? 1.45 : 1;
        hitFoe(e, (2.8 + 0.12 * n) * mul, el, { sk: 1, stun: 0.48, knockback: 40 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      tanTro(x, y - 10, el, 14, 110);
      ketHe(el, 'quyen', x, y, a, 46);
      addSeal('quyen', x, y);
      shakeScreen(9);
      playSound('explosion', 0.85, 0.58);
    });
  },

  // 15. Tật Ảnh Hồi Cung (cung g=6): nhịp 1 nhảy lùi rải chông làm chậm, nhịp 2 bắn đôi tên cắt chéo; sau lướt né +40%
  cung_lui(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const mul = sauLuot() ? 1.4 : 1;
    const tx = T.x;
    const ty = T.y;
    p.dash = { t: 0.16, a: a + Math.PI, v: 320 };
    p.swing = { t: 0, d: 0.34, a, fr: [5, 6, 7] };
    playSound('arrow_shoot', 1.2, 0.55);
    // nhịp 1: rải chông khí làm chậm trước mặt
    const gai = Array.from({ length: 5 }, (_, i) => vongTron(tx, ty, 32, i, 5, a));
    addFx({
      lay: 0,
      l: 0.65,
      draw() {
        const k = hien(this.t, 0.65, 0.1, 0.26);
        for (const [gx, gy] of gai) {
          if (net.bat()) {
            net.cot(gx, gy + 2, 10, 26 * k, 0.3, { el, alpha: 0.82 * k });
          } else {
            gfx.line(1, c, gx, gy + 2, gx, gy - 20 * k, 3, 0.85 * k);
          }
        }
      },
    });
    later(0.1, () => {
      for (const e of foesIn(tx, ty, 64)) {
        hitFoe(e, (1.6 + 0.06 * n) * mul, el, { sk: 1, a });
        e.slow = Math.max(e.slow, 2.8);
      }
    });
    // nhịp 2: đôi tên cắt chéo hội tụ tại T
    later(0.34, () => {
      const bx = p.x;
      const by = p.y;
      const ang = angleTo({ x: bx, y: by }, { x: tx, y: ty });
      const nx = -Math.sin(ang);
      const ny = Math.cos(ang);
      playSound('arrow_shoot', 0.8, 0.62);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = clamp((0.44 - this.t) / 0.24, 0, 1);
          for (const s of [-1, 1]) {
            const sx = bx + nx * s * 22;
            const sy = by - BODY_Y + ny * s * 22;
            const ex = tx - nx * s * 36 + Math.cos(ang) * 44;
            const ey = ty - BODY_Y - ny * s * 36 + Math.sin(ang) * 44;
            if (net.bat()) {
              net.doanTia(sx, sy, ex, ey, 5.2 * k, { el, el2: 'trang', alpha: 0.94 * k });
            } else {
              gfx.line(1, c, sx, sy, ex, ey, 5 * k, 0.85 * k);
              gfx.line(1, '#ffffff', sx, sy, ex, ey, 1.8 * k, 0.95 * k);
            }
          }
          gfx.light(tx, ty - 10, 145, c, 0.85 * k);
        },
      });
      for (const e of foesIn(tx, ty, 68)) {
        hitFoe(e, (2.75 + 0.1 * n) * mul, el, { sk: 1, a: ang, stun: 0.28, knockback: 60 });
        burstFx(e.x, e.y - BODY_Y, 20, el, 0.95);
      }
      const gan = foesIn(tx, ty, 70)[0];
      if (gan) {
        addSeal('cung', gan.x, gan.y, { e: gan });
      }
      tanTro(tx, ty - 8, el, 12, 100);
      ketHe(el, 'cung', tx, ty, ang, 40);
      shakeScreen(7);
    });
  },

  // 16. Chấn Lôi Phá Thước (cung g=7): nhịp 1 tên đóng neo sét nhánh 185, nhịp 2 dây sét giật nổ hàng; >=2 quái thẳng hàng +40%
  cung_giang(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 185;
    const x1 = x0 + Math.cos(a) * LEN;
    const y1 = y0 + Math.sin(a) * LEN;
    p.swing = { t: 0, d: 0.36, a, fr: [5, 6, 7] };
    playSound('arrow_shoot', 0.72, 0.6);
    const L = 0.84;
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.08, 0.24);
        const d = LEN * Math.min(1, t / 0.22);
        const hx = x0 + Math.cos(a) * d;
        const hy = y0 - BODY_Y + Math.sin(a) * d;
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, d, 18 * k, a, t / L, { el: 'trang', el2: el, alpha: 0.92 * k });
        } else {
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, hx, hy, 3 * k, 0.92 * k);
        }
        if (t > 0.22) {
          setCoNhanh(x0, y0 - BODY_Y, x1, y1 - BODY_Y, t / L, el, { day: t > 0.44 ? 2.8 : 1.7, seed: 0.29, alpha: k });
        }
        gfx.light(x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, 155, c, 0.86 * k);
      },
    });
    const hang = trongDai(x0, y0, a, LEN, 38, 0);
    const mul = hang.length >= 2 ? 1.4 : 1;
    later(0.14, () => {
      for (const e of trongDai(x0, y0, a, LEN, 32, 0)) {
        hitFoe(e, (1.85 + 0.08 * n) * mul, el, { sk: 1, a, stun: 0.2 });
      }
      shakeScreen(4);
    });
    later(0.46, () => {
      for (const e of trongDai(x0, y0, a, LEN, 44, 0)) {
        hitFoe(e, (2.75 + 0.12 * n) * mul, el, { sk: 1, a, stun: 0.42, knockback: 45 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      if (hang[0]) {
        addSeal('cung', hang[0].x, hang[0].y, { e: hang[0] });
      }
      tanTro(x0 + Math.cos(a) * 96, y0 - 8 + Math.sin(a) * 96, el, 14, 110);
      ketHe(el, 'cung', x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, a, 42);
      shakeScreen(8);
      playSound('magic_hit', 1.1, 0.55);
    });
  },

  // 17. Huyền Qua Dẫn Triều (truong g=6): nhịp 1 mở vòng kéo tụ 82, nhịp 2 đẩy sóng tròn hất văng; nối chiêu (link>=1) +40%
  truong_goi(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const p = game.p;
    const n = sealCount('truong');
    const mul = p.link >= 1 ? 1.4 : 1;
    const { x, y } = T;
    const R = 82;
    p.swing = { t: 0, d: 0.36, a, fr: [5, 7, 7] };
    playSound('portal', 1.05, 0.55);
    const L = 0.84;
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.1, 0.24);
        const hut = clamp(t / 0.42, 0, 1);
        const bung = clamp((t - 0.44) / 0.36, 0, 1);
        const rr = t < 0.44 ? R * (1.05 - hut * 0.6) : 22 + R * 0.95 * bung;
        if (net.bat()) {
          net.song(x, y, rr, t / L, { el, manh: 1.32, alpha: 0.92 * k });
          if (t >= 0.44) {
            net.no(x, y - 8, 52 * (0.6 + 0.5 * bung), bung, { el: 'trang', el2: el, alpha: 0.85 * k });
          }
        } else {
          gfx.ring(1, c, x, y, rr, rr * 0.66, 3.8, 0.88 * k);
          gfx.ring(1, '#ffffff', x, y, rr * 0.72, rr * 0.48, 1.6, 0.88 * k);
        }
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + t * (t < 0.44 ? -4 : 4);
          gfx.line(
            1,
            '#ffffff',
            x + Math.cos(z) * rr,
            y - 6 + Math.sin(z) * rr * 0.66,
            x + Math.cos(z + 0.2) * rr * 0.8,
            y - 6 + Math.sin(z + 0.2) * rr * 0.52,
            2,
            0.78 * k,
          );
        }
        gfx.light(x, y - 8, 150, c, 0.85 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, R + 12)) {
        hitFoe(e, (1.7 + 0.08 * n) * mul, el, { sk: 1 });
        e.slow = Math.max(e.slow, 2);
        if (e.k != 'boss' && e.k != 'coc') {
          e.pull = { x, y, t: 0.28 };
        }
      }
      shakeScreen(4);
    });
    later(0.46, () => {
      for (const e of foesIn(x, y, R)) {
        hitFoe(e, (2.65 + 0.1 * n) * mul, el, { sk: 1, a: angleTo({ x, y }, e), knockback: 125, stun: 0.34 });
        burstFx(e.x, e.y - BODY_Y, 20, el, 0.95);
      }
      tanTro(x, y - 8, el, 14, 110);
      ketHe(el, 'truong', x, y, a, 44);
      addSeal('truong', x, y);
      shakeScreen(8);
      playSound('explosion', 1.1, 0.52);
    });
  },

  // 18. Trấn Hồn Tiểu Tháp (truong g=7): nhịp 1 chụp bóng tháp nén choáng 66, nhịp 2 vỡ 6 mảnh quang 82; quái có trạng thái/ấn +45%
  truong_thap(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const coLucRa = new Set(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.38, a, fr: [5, 7, 7] };
    playSound('magic_cast', 0.75, 0.6);
    const L = 0.88;
    const manh = Array.from({ length: 6 }, (_, i) => vongTron(x, y, 78, i, 6, a));
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.08, 0.24);
        const roi = bungNhanh(clamp(t / 0.28, 0, 1));
        const z = (1 - roi) * 76;
        bongMem(x, y + 3, 44 * roi, 0.55 * k, 0.54);
        if (t < 0.56) {
          veAnhDac(OAnh.BAT_QUAI, el, x, y - 16 - z, 48 * quaDa(clamp(t / 0.2, 0, 1)), 0.94 * k, {
            det: 0.82,
            nhuom: 0.18,
            sang: 1.28,
            nen: 0.5,
          });
        }
        if (t > 0.48) {
          const v = clamp((t - 0.48) / 0.34, 0, 1);
          for (let i = 0; i < 6; i++) {
            const [mx, my] = manh[i];
            const px = x + (mx - x) * v;
            const py = y - 10 + (my - y) * v;
            if (net.bat()) {
              net.doanTia(x, y - 10, px, py, 4.2 * (1 - v * 0.4), { el, el2: 'trang', alpha: 0.92 * k });
            } else {
              gfx.line(1, i % 2 ? '#ffffff' : c, x, y - 10, px, py, 3.2, 0.88 * k);
            }
          }
        }
        gfx.light(x, y - 12, 160, c, 0.88 * k);
      },
    });
    // nhịp 1: chụp tháp nén choáng
    later(0.28, () => {
      for (const e of foesIn(x, y, 68)) {
        const mul = coLucRa.has(e) ? 1.45 : 1;
        hitFoe(e, (1.85 + 0.08 * n) * mul, el, { sk: 1, stun: 0.48 });
      }
      shakeScreen(6);
      playSound('hit_heavy', 0.85, 0.5);
    });
    // nhịp 2: vỡ 6 mảnh quang
    later(0.54, () => {
      for (const e of foesIn(x, y, 84)) {
        const mul = coLucRa.has(e) ? 1.45 : 1;
        hitFoe(e, (2.75 + 0.12 * n) * mul, el, { sk: 1, a: angleTo({ x, y }, e), knockback: 80, stun: 0.25 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      tanTro(x, y - 10, el, 16, 120);
      ketHe(el, 'truong', x, y, a, 46);
      addSeal('truong', x, y);
      shakeScreen(9);
      playSound('explosion', 1.1, 0.55);
    });
  },
};
