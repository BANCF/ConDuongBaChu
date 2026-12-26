// Mẻ 1: Sáu vũ kỹ Hoàng cấp cực phẩm (g = 3, T91): một nhịp gọn gàng dưới 0,6 giây, vệt khí sắc.
import type { Foe, SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { ketHe, veBinh } from './dai-chieu';
import { foesIn } from './shared';
import { coTrangThai, luoiTrangKhuyet, netThuyMac, sauLuot, tanTro } from './sach-tan-chung';
import { trongDai } from './tran-phai-chung';

export const SACH_TAN_HOANG: Record<string, SkillCast> = {
  // 1. Lược Ảnh Nhất Kiếm: một nét kiếm thủy mặc đen viền trắng chém xéo cực nhanh; sau lướt né +40%
  kiem_nhanh(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    const mul = sauLuot() ? 1.4 : 1;
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 135;
    p.swing = { t: 0, d: 0.34, a, fr: [5, 7, 7] };
    playSound('slash', 1.35, 0.55);
    const L = 0.44;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.24, 0, 1);
        const mx = x0 + Math.cos(a) * 56;
        const my = y0 - BODY_Y + Math.sin(a) * 56;
        netThuyMac(mx, my, 68 * (0.7 + 0.35 * Math.min(1, u * 3)), a, u, el, { cung: 2.35, day: 1.7, alpha: k });
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, LEN * Math.min(1, u * 3.4), 16 * k, a, u, { el: 'trang', el2: el, alpha: 0.9 * k });
        } else {
          gfx.line(1, '#110f18', x0, y0 - BODY_Y, x0 + Math.cos(a) * LEN, y0 - BODY_Y + Math.sin(a) * LEN, 7 * k, 0.85 * k);
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, x0 + Math.cos(a) * LEN, y0 - BODY_Y + Math.sin(a) * LEN, 2.2 * k, 0.95 * k);
        }
        gfx.light(mx, my, 120, c, 0.72 * k);
      },
    });
    later(0.08, () => {
      const list = trongDai(x0, y0, a, LEN, 30, -8);
      for (const e of list) {
        hitFoe(e, (3.2 + 0.14 * n) * mul, el, { sk: 1, a, knockback: 55, stun: 0.2 });
        burstFx(e.x, e.y - BODY_Y, 18, el, 0.9);
      }
      tanTro(x0 + Math.cos(a) * 68, y0 - 8 + Math.sin(a) * 68, el, 10, 85);
      ketHe(el, 'kiem', x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60, a, 34);
      addSeal('kiem', x0 + Math.cos(a) * 54, y0 + Math.sin(a) * 54);
      shakeScreen(mul > 1 ? 7 : 5);
    });
  },

  // 2. Hoành Không Đoạn Lãng: một vệt đao trăng khuyết hai màu rộng ngang; quái có trạng thái/ấn +40%
  dao_ngang(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const x0 = p.x;
    const y0 = p.y;
    const R = 115;
    p.swing = { t: 0, d: 0.36, a, fr: [5, 6, 8] };
    playSound('chop', 0.75, 0.58);
    const L = 0.48;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.26, 0, 1);
        const r = R * (0.55 + 0.48 * Math.min(1, u * 3.2));
        luoiTrangKhuyet(x0 + Math.cos(a) * 18, y0 - BODY_Y + Math.sin(a) * 18, r, a, u, el, {
          cung: 2.85,
          day: 2.25,
          alpha: k,
        });
        veBinh('dao', el, x0 + Math.cos(a) * (r * 0.64), y0 - BODY_Y + Math.sin(a) * (r * 0.64), a + 0.5, 68, 0.92 * k, 1.45);
        gfx.light(x0 + Math.cos(a) * 56, y0 + Math.sin(a) * 56, 145, c, 0.84 * k);
      },
    });
    later(0.1, () => {
      const hit: Foe[] = [];
      for (const e of foesIn(x0, y0, R)) {
        if (angleDiff(angleTo({ x: x0, y: y0 }, e), a) < 1.25 || dist(e, { x: x0, y: y0 }) < 34) {
          const mul = coTrangThai(e) ? 1.4 : 1;
          hitFoe(e, (3.25 + 0.14 * n) * mul, el, { sk: 1, a, knockback: 95, stun: 0.24 });
          burstFx(e.x, e.y - BODY_Y, 20, el, 0.95);
          hit.push(e);
        }
      }
      tanTro(x0 + Math.cos(a) * 70, y0 - 8 + Math.sin(a) * 70, el, 12, 95);
      ketHe(el, 'dao', x0 + Math.cos(a) * 64, y0 + Math.sin(a) * 64, a, 38);
      addSeal('dao', x0 + Math.cos(a) * 68, y0 + Math.sin(a) * 68, { a });
      shakeScreen(hit.length ? 7 : 4);
    });
  },

  // 3. Điểm Tinh Phá Giáp: đâm thẳng tia thương sắc; nửa xa (70..140) +45% và phá giáp
  thuong_diem(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 142;
    p.swing = { t: 0, d: 0.34, a, fr: [5, 7, 7] };
    playSound('swing', 1.25, 0.55);
    const L = 0.44;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.24, 0, 1);
        const d = LEN * Math.min(1, u * 3.6);
        const hx = x0 + Math.cos(a) * d;
        const hy = y0 - BODY_Y + Math.sin(a) * d;
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, d, 24 * k, a, u, { el, day: 1.7, alpha: 0.95 * k });
          net.tia(x0, y0 - BODY_Y, d * 0.96, 8 * k, a, u, { el: 'trang', day: 1.2, alpha: 0.95 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, hx, hy, 7 * k, 0.85 * k);
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, hx, hy, 2.2 * k, 0.95 * k);
        }
        veBinh('thuong', el, hx - Math.cos(a) * 18, hy - Math.sin(a) * 18, a, 70, 0.95 * k, 1.55);
        gfx.light(hx, hy, 125, c, 0.8 * k);
      },
    });
    later(0.09, () => {
      const list = trongDai(x0, y0, a, LEN, 24, -4);
      for (const e of list) {
        const xa = dist({ x: x0, y: y0 }, e) >= 68;
        hitFoe(e, (3.2 + 0.14 * n) * (xa ? 1.45 : 1), el, { sk: 1, a, knockback: 60, stun: xa ? 0.3 : 0.15 });
        e.sunder = Math.max(e.sunder, xa ? 4 : 2);
        burstFx(e.x, e.y - BODY_Y, xa ? 24 : 16, el, 0.95);
      }
      tanTro(x0 + Math.cos(a) * LEN * 0.85, y0 - 8 + Math.sin(a) * LEN * 0.85, el, 10, 90);
      ketHe(el, 'thuong', x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, a, 32);
      addSeal('thuong', x0 + Math.cos(a) * 96, y0 + Math.sin(a) * 96, { a });
      shakeScreen(6);
    });
  },

  // 4. Thấu Cốt Trực Quyền: đấm thẳng chấn khí xuyên hàng; áp sát <= 50 tăng 40% và phá giáp
  quyen_thau(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 104;
    p.swing = { t: 0, d: 0.32, a, fr: [5, 7, 8] };
    playSound('punch', 0.72, 0.62);
    const L = 0.45;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.25, 0, 1);
        const d = 16 + LEN * Math.min(1, u * 3);
        const hx = x0 + Math.cos(a) * d;
        const hy = y0 - BODY_Y + Math.sin(a) * d;
        luoiTrangKhuyet(x0 + Math.cos(a) * 32, y0 - BODY_Y + Math.sin(a) * 32, 46 + 34 * u, a, u, el, {
          cung: 1.85,
          day: 2.2,
          alpha: k,
        });
        if (net.bat()) {
          net.tia(x0 + Math.cos(a) * 14, y0 - BODY_Y + Math.sin(a) * 14, d * 0.96, 36 * k, a, u, {
            el,
            el2: 'trang',
            alpha: 0.94 * k,
          });
          net.no(hx, hy, 32 * (0.4 + 0.7 * u), u, { el, el2: 'trang', alpha: 0.82 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, hx, hy, 11 * k, 0.8 * k);
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, hx, hy, 3.2 * k, 0.95 * k);
        }
        gfx.light(hx, hy, 140, c, 0.84 * k);
      },
    });
    later(0.08, () => {
      const list = trongDai(x0, y0, a, LEN, 30, -8);
      for (const e of list) {
        const gan = dist({ x: x0, y: y0 }, e) <= 52;
        hitFoe(e, (3.2 + 0.14 * n) * (gan ? 1.4 : 1), el, { sk: 1, a, knockback: 95, stun: 0.3 });
        if (gan) {
          e.sunder = Math.max(e.sunder, 4);
        }
        burstFx(e.x, e.y - BODY_Y, 20, el, 1);
      }
      addSparks(x0 + Math.cos(a) * 44, y0 - BODY_Y + Math.sin(a) * 44, c, 14, 175, { a });
      ketHe(el, 'quyen', x0 + Math.cos(a) * 48, y0 + Math.sin(a) * 48, a, 34);
      addSeal('quyen', x0, y0);
      shakeScreen(7);
      playSound('hit_heavy', 1.05, 0.45);
    });
  },

  // 5. Phá Phong Nhất Tiễn: một mũi tên nén khí xuyên thẳng 195; đứng yên bắn từ xa > 75 mạnh thêm 45%
  cung_xuyen(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const dungYen = !p.moving;
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 195;
    p.swing = { t: 0, d: 0.34, a, fr: [5, 6, 7] };
    playSound('arrow_shoot', 0.85, 0.6);
    const L = 0.46;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.26, 0, 1);
        const d = LEN * Math.min(1, u * 3.8);
        const hx = x0 + Math.cos(a) * d;
        const hy = y0 - BODY_Y + Math.sin(a) * d;
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, d, 28 * k, a, u, { el, el2: 'trang', day: 1.85, alpha: 0.96 * k });
          net.tia(x0, y0 - BODY_Y, d, 10 * k, a, u, { el: 'trang', day: 1.35, alpha: 0.98 * k });
          net.cau(hx, hy, 15 * k, a, { el: 'trang', el2: el, duoi: 3.1, alpha: k });
          net.song(x0 + Math.cos(a) * 32, y0 - BODY_Y + Math.sin(a) * 32, 24 + 22 * u, u, { el, alpha: 0.72 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, hx, hy, 6 * k, 0.85 * k);
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, hx, hy, 2 * k, 0.95 * k);
        }
        // hai vệt gió tơi rẽ hai bên mũi tên
        for (const s of [-1, 1]) {
          const w = (6 + 14 * u) * s;
          gfx.line(1, '#ffffff', x0 + Math.cos(a) * 18, y0 - BODY_Y + Math.sin(a) * 18, hx + nx * w, hy + ny * w, 1.4, 0.55 * k);
        }
        gfx.light(hx, hy, 125, c, 0.8 * k);
      },
    });
    later(0.08, () => {
      const list = trongDai(x0, y0, a, LEN, 24, 0);
      for (const e of list) {
        const xa = dungYen && dist({ x: x0, y: y0 }, e) >= 75;
        hitFoe(e, (3.25 + 0.14 * n) * (xa ? 1.45 : 1), el, { sk: 1, a, knockback: 65, stun: xa ? 0.25 : 0.1 });
        burstFx(e.x, e.y - BODY_Y, 18, el, 0.95);
      }
      if (list[0]) {
        addSeal('cung', list[0].x, list[0].y, { e: list[0] });
      }
      tanTro(x0 + Math.cos(a) * 110, y0 - 8 + Math.sin(a) * 110, el, 10, 95);
      ketHe(el, 'cung', x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, a, 32);
      shakeScreen(5);
    });
  },

  // 6. Đoạn Thủy Khai Ba: nện trượng bung một vòng sóng sắc 68 quanh T; dồn >=3 quái mạnh thêm 40%
  truong_chan(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const R = 70;
    game.p.swing = { t: 0, d: 0.36, a, fr: [5, 7, 7] };
    playSound('magic_cast', 0.95, 0.55);
    const L = 0.5;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = clamp((L - this.t) / 0.28, 0, 1);
        const r = R * (0.25 + 0.85 * Math.min(1, u * 2.5));
        if (net.bat()) {
          net.song(x, y, r, u, { el, manh: 1.35, alpha: 0.94 * k });
          net.song(x, y, r * 0.72, u, { el: 'trang', manh: 1.15, alpha: 0.85 * k });
          net.no(x, y - 6, r * 0.52, u, { el, alpha: 0.78 * k });
        } else {
          gfx.ring(1, c, x, y, r, r * 0.68, 4.2, 0.88 * k);
          gfx.ring(1, '#ffffff', x, y, r * 0.76, r * 0.52, 1.8, 0.92 * k);
        }
        luoiTrangKhuyet(x, y - 8, r * 0.88, a + u * 2.4, u, el, { cung: 3.1, day: 1.35, alpha: 0.82 * k });
        gfx.light(x, y - 6, 135, c, 0.8 * k);
      },
    });
    later(0.11, () => {
      const list = foesIn(x, y, R);
      const mul = list.length >= 3 ? 1.4 : 1;
      for (const e of list) {
        hitFoe(e, (3.15 + 0.14 * n) * mul, el, { sk: 1, a: angleTo({ x, y }, e), knockback: 85, stun: 0.28 });
        burstFx(e.x, e.y - BODY_Y, 18, el, 0.9);
      }
      tanTro(x, y - 6, el, 12, 95);
      ketHe(el, 'truong', x, y, a, 38);
      addSeal('truong', x, y);
      shakeScreen(mul > 1 ? 8 : 5);
      playSound('explosion', 1.1, 0.45);
    });
  },
};
