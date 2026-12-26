// Hào quang vũ khí cường hóa bốn mức trên người nhân vật (T82): +7 lam nhạt, +10 tím, +13 vàng kim, +15 đỏ vàng rực có đốm lửa bay.
// Vẽ ở lớp nét cao src/render/net bằng hàm có sẵn (tia, song, denLua, hat), nét gọn, tự tắt theo reducedMotion và fxLite (net.bat()).
import { reducedMotion } from '../core/env';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { renTier } from '../core/trang-bi';
import { REN_HAO } from '../data/trang-bi';
import { KieuDenLua, LoaiHat, net, netRand } from './net';
import { UNIT } from './view';

/** Bậc cường hóa của vũ khí đang cầm trên tay nhân vật chính (0 nếu đang vẽ người chơi khác hoặc không cầm) */
export function heldRenLevel(): number {
  if (!game || game.khung) {
    return 0;
  }
  const slot = game.p.weaponIdx === 1 ? 'wp2' : 'wp';
  return prog.gear.eq[slot]?.r ?? 0;
}

/**
 * Vẽ hào quang cường hóa bám dọc thân vũ khí ở lớp nét cao.
 * wx, wy: gốc cầm theo tọa độ thế giới; z: độ cao điểm ảnh cảnh; goc: góc mũi vũ khí (rad); dai: độ dài thân theo đơn vị thế giới.
 */
export function veHaoCuongHoa(wx: number, wy: number, z: number, goc: number, dai: number, alpha = 1, quyen = false): void {
  if (reducedMotion || !net.bat() || alpha <= 0.02) {
    return;
  }
  const tier = renTier(heldRenLevel());
  if (!tier) {
    return;
  }
  const def = REN_HAO[tier - 1];
  const T = game.t;

  if (quyen) {
    // Quyền sáo: vòng ánh gọn quanh nắm tay và đốm sáng ở hai bên
    const rad = 7 + tier * 1.4;
    net.song(wx, wy, rad, (T * (0.7 + tier * 0.18)) % 1, {
      el: def.c,
      el2: tier >= 3 ? def.c2 : undefined,
      det: 0.72,
      alpha: (0.45 + tier * 0.09) * alpha,
      z,
      manh: 0.65 + tier * 0.08,
    });
    net.denLua(
      KieuDenLua.DEN,
      wx,
      wy,
      z,
      5 + tier,
      5 + tier,
      T * (2 + tier * 0.5),
      0.5 + tier * 0.12,
      0.25 * tier,
      def.c,
      0.65 * alpha,
    );
    if (tier >= 4 && netRand() < 0.5) {
      net.hat({
        x: wx + (netRand() - 0.5) * 10,
        y: wy - z / UNIT,
        el: netRand() < 0.45 ? def.c2 : def.c,
        loai: LoaiHat.TIA_LUA,
        soLuong: 1,
        tocDo: 20,
        co: 2.2,
        doi: 0.5,
        bayLen: 26,
        trongLuc: -16,
        alpha: 0.9 * alpha,
      });
    }
    return;
  }

  const dx = Math.cos(goc);
  const dy = Math.sin(goc);
  const x0 = wx + dx * 2;
  const y0 = wy + dy * 2;
  const mx = wx + dx * (dai * 0.56);
  const my = wy + dy * (dai * 0.56);
  const tx = wx + dx * dai;
  const ty = wy + dy * dai;

  if (tier === 1) {
    // +7..+9: lam nhạt, vệt sáng mảnh và ánh đầu mũi gọn
    net.tia(x0, y0, dai, 4.2, goc, 0.28, { el: def.c, alpha: 0.62 * alpha, z, day: 0.42 });
    net.denLua(KieuDenLua.DEN, tx, ty, z, 5, 5, T * 2.2, 0.52, 0.25, def.c, 0.55 * alpha);
    return;
  }

  if (tier === 2) {
    // +10..+12: tím, vệt sắc kèm vòng xung gọn ở giữa lưỡi
    net.tia(x0, y0, dai * 1.06, 5.0, goc, 0.24, { el: def.c, el2: def.c2, alpha: 0.78 * alpha, z, day: 0.52 });
    net.song(mx, my, 8.5, (T * 0.85) % 1, { el: def.c, det: 0.72, alpha: 0.5 * alpha, z, manh: 0.75 });
    net.denLua(KieuDenLua.DEN, tx, ty, z, 6.2, 6.2, T * 2.8, 0.68, 0.42, def.c, 0.7 * alpha);
    return;
  }

  if (tier === 3) {
    // +13..+14: vàng kim, vệt sắc vàng sáng, vòng nhịp và ít đốm kim quang
    net.tia(x0, y0, dai * 1.12, 5.8, goc, 0.2, { el: def.c, el2: def.c2, alpha: 0.88 * alpha, z, day: 0.62 });
    net.song(mx, my, 10.5, (T * 1.1) % 1, { el: def.c, el2: def.c2, det: 0.74, alpha: 0.62 * alpha, z, manh: 0.88 });
    net.denLua(KieuDenLua.DEN, tx, ty, z, 7.2, 7.2, T * 3.4, 0.82, 0.62, def.c, 0.82 * alpha);
    if (netRand() < 0.28) {
      net.hat({
        x: mx + (netRand() - 0.5) * 6,
        y: my - z / UNIT,
        el: def.c,
        loai: LoaiHat.DOM,
        soLuong: 1,
        tocDo: 14,
        co: 1.8,
        doi: 0.45,
        bayLen: 16,
        alpha: 0.82 * alpha,
      });
    }
    return;
  }

  // +15: đỏ vàng rực có đốm lửa bay dọc thân binh khí
  net.tia(x0, y0, dai * 1.18, 6.6, goc, 0.18, { el: def.c, el2: def.c2, alpha: 0.96 * alpha, z, day: 0.72 });
  net.song(mx, my, 12, (T * 1.35) % 1, { el: def.c, el2: def.c2, det: 0.76, alpha: 0.72 * alpha, z, manh: 1.0 });
  net.denLua(KieuDenLua.DEN, tx, ty, z, 8.2, 8.2, T * 4.2, 0.96, 0.85, def.c, 0.9 * alpha);
  if (netRand() < 0.55) {
    const u = netRand();
    net.hat({
      x: wx + dx * (dai * (0.2 + 0.8 * u)),
      y: wy + dy * (dai * (0.2 + 0.8 * u)) - z / UNIT,
      el: u < 0.45 ? def.c2 : def.c,
      loai: LoaiHat.TIA_LUA,
      soLuong: 1,
      tocDo: 22,
      co: 2.3,
      doi: 0.52,
      bayLen: 28,
      trongLuc: -18,
      alpha: 0.92 * alpha,
    });
  }
}
