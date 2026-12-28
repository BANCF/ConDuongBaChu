// Thần thông hai thức Mẻ 3 (8 công pháp Linh cấp Thượng và Cực phẩm g=18..19, T110): phẩm cao nhất, hình đa lớp riêng biệt.
import type { ElementId } from '../types';
import { boltFx, burstFx, ringFx } from '../combat/fx';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist } from '../core/math';
import { game, napLinh } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import {
  bay,
  bongMem,
  dauDat,
  giang,
  hien,
  noLon,
  quaDa,
  tuoi,
  veAnh,
  veAnhDac,
  veBinh,
  veThu,
  vongTron,
  type TuyChonAnh,
} from './dai-chieu';
import { cotTuDinh, luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { aim, color, near, type PowerCtx } from './than-thong-chung';
import {
  danhBungHt,
  danhDaiHt,
  danhHt,
  datVatHaiThuc,
  diemLech,
  fxHt,
  hoiMauHt,
  khienHt,
  toaTrangHt,
  veKhungHt,
  veSongHt,
  vungHt,
} from './than-thong-hai-thuc';

/** Hư ảnh đặc với thông số sáng rõ mặc định cho phẩm Linh Thượng và Cực phẩm */
const anhD = (o: OAnh, el: ElementId, x: number, y: number, r: number, a: number, q: TuyChonAnh = {}) =>
  veAnhDac(o, el, x, y, r, a, { nhuom: 0.08, sang: 1.32, nen: 0.42, ...q });

/** Vẽ bóng thuyền mây xanh ngọc hướng góc a tại (x, y) */
function veThuyenMay(x: number, y: number, a: number, sc: number, k: number, nhip: number) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const pt = (d: number, w: number): [number, number] => [x + (ca * d - sa * w) * sc, y + (sa * d + ca * w) * sc * 0.72];
  const mui = pt(26, 0);
  const lai = pt(-24, 0);
  for (const s of [-1, 1]) {
    const p1 = pt(10, s * 10);
    const p2 = pt(-10, s * 9);
    gfx.line(1, '#26786a', mui[0], mui[1], p1[0], p1[1], 4.6, 0.88 * k);
    gfx.line(1, '#26786a', p1[0], p1[1], p2[0], p2[1], 5, 0.88 * k);
    gfx.line(1, '#26786a', p2[0], p2[1], lai[0], lai[1], 4.2, 0.88 * k);
    gfx.line(1, '#d8fff4', mui[0], mui[1] - 1, p1[0], p1[1] - 1, 1.8, (0.76 + 0.24 * nhip) * k);
    gfx.line(1, '#7cf2c8', p1[0], p1[1] - 1, p2[0], p2[1] - 1, 2, 0.9 * k);
    gfx.line(1, '#d8fff4', p2[0], p2[1] - 1, lai[0], lai[1] - 1, 1.6, 0.82 * k);
  }
  const tam = pt(0, 0);
  const buom = pt(-11, 0);
  gfx.line(1, '#e8fff8', tam[0], tam[1], tam[0], tam[1] - 24 * sc, 2.2, 0.92 * k);
  gfx.line(1, '#7cf2c8', tam[0], tam[1] - 22 * sc, buom[0], buom[1] - 14 * sc - nhip * 3, 4.4, 0.82 * k);
  gfx.line(1, '#ffffff', tam[0], tam[1] - 22 * sc, buom[0], buom[1] - 14 * sc - nhip * 3, 1.6, 0.9 * k);
  gfx.line(1, '#5cd8b0', tam[0], tam[1] - 12 * sc, buom[0], buom[1] - 6 * sc - nhip * 2, 3.2, 0.72 * k);
}

export const TAN_C_POWER_3: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 17. Kiếm Luân Đoạn Giới Kinh (Linh g=18, kim, bao, lướt xuyên qua bánh xe kiếm luân)
  kiem_luan_doan_kinh(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e || dist(p, e) > 155) {
      return false;
    }
    const { x, y } = e;
    const a = q.a;
    const c = color('kim');
    playSound('slash', 0.72, 0.58);
    dauDat(x, y, 68, 'kim', 'nut', 1.4);
    fxHt(0.46, (t, u) => {
      const k = hien(t, 0.46, 0.08, 0.24);
      luoiTrangKhuyet(x, y - 12, 68, a, u, 'kim', { el2: 'trang', cung: 2.5, day: 1.75, alpha: k });
      const r = 46 * quaDa(clamp(u * 3.2, 0, 1));
      veAnh(OAnh.KIEM_LUAN, 'kim', x, y - 14, r, 0.82 * k, { rot: t * 4.5, nhuom: 0.12, sang: 1.25, nen: 0.34 });
    });
    danhBungHt(x, y, 76, v * 0.45, 'kim', { stun: 0.24 }, (f) => (f.sunder = Math.max(f.sunder, 3)));
    shakeScreen(7);

    // Đặt bánh xe kiếm luân xoay lơ lửng sống 4,5 giây
    datVatHaiThuc({
      id: 'kiem_luan_doan_kinh',
      x,
      y,
      r: 34,
      l: 4.5,
      el: 'kim',
      viec: 'luot_qua',
      ve(vat, k, nhip) {
        const yL = vat.y - 20 - Math.sin(vat.t * 3.2) * 3;
        bongMem(vat.x, vat.y + 3, 26, 0.44 * k, 0.52);
        anhD(OAnh.KIEM_LUAN, 'kim', vat.x, yL, 30 + nhip * 4, 0.94 * k, { rot: vat.t * 2.8, nhuom: 0.1, sang: 1.28, nen: 0.36 });
        for (let i = 0; i < 4; i++) {
          const z = (i * TAU) / 4 - vat.t * 2.1;
          veBinh('kiem', 'kim', vat.x + Math.cos(z) * 26, yL + Math.sin(z) * 18, z + Math.PI / 2, 32 + nhip * 3, 0.9 * k, 1.35);
        }
        gfx.ring(1, '#fff3b8', vat.x, yL, 24 + nhip * 3, (24 + nhip * 3) * 0.72, 1.6, 0.78 * k);
      },
      bung(vat) {
        const dir = game.p.dash?.a ?? game.p.aim;
        const ox = Math.cos(dir);
        const oy = Math.sin(dir);
        const L = 0.96;
        playSound('slash', 0.44, 0.7);
        haSangCanh(1.2);
        screenFlash('#fff0be', net.bat() ? 0.08 : 0.05);
        const o = { stun: 0.46, knockback: 80 };
        danhDaiHt(vat, dir, 210, 62, 88, v * 0.55, 'kim', o, (f) => (f.sunder = Math.max(f.sunder, 5)));
        bay(
          0.56,
          (u) => [vat.x + ox * 165 * u, vat.y + oy * 165 * u, dir],
          36,
          0.01,
          'kim',
          { noReact: true, toiDa: 1 },
          (X, Y, r, k, t) => {
            anhD(OAnh.KIEM_LUAN, 'kim', X, Y - 14, 56, 0.95 * k, { rot: t * 11, sang: 1.34 });
            netThuyMac(X, Y - 12, 74, r, clamp(t / 0.56, 0, 1), 'kim', { cung: 2.5, day: 1.45, alpha: 0.82 * k });
          },
        );
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.06, 0.34);
          const pop = quaDa(clamp(u * 3.4, 0, 1));
          const cx = vat.x + ox * 58;
          const cy = vat.y + oy * 58;
          if (net.bat()) {
            net.tia(vat.x - ox * 18, vat.y - 12 - oy * 18, 205, 30, dir, u, { el: 'am', el2: 'trang', alpha: 0.88 * k });
            net.tia(vat.x - ox * 14, vat.y - 12 - oy * 14, 210, 14, dir, u, { el: 'trang', el2: 'kim', alpha: 0.96 * k });
          } else {
            gfx.line(1, '#0b0a12', vat.x, vat.y - 12, vat.x + ox * 180, vat.y - 12 + oy * 180, 14, 0.86 * k);
            gfx.line(1, '#fff6cc', vat.x, vat.y - 12, vat.x + ox * 180, vat.y - 12 + oy * 180, 4.2, 0.94 * k);
          }
          luoiTrangKhuyet(cx, cy - 12, 96 * pop, dir - 0.36, u, 'kim', { el2: 'tho', cung: 2.8, day: 1.45, alpha: 0.82 * k });
          veAnhDac(OAnh.KIEM_KHI, 'kim', cx, cy - 14, 82 * pop, 0.92 * k, { rot: dir, nhuom: 0.1, sang: 1.34, nen: 0.4 });
          gfx.light(cx, cy - 12, 215, c, 0.55 * k);
        });
        dauDat(vat.x + ox * 65, vat.y + oy * 65, 86, 'kim', 'nut', 1.45);
        tanTro(vat.x + ox * 50, vat.y - 12 + oy * 50, 'kim', 24, 140);
        shakeScreen(12);
      },
    });
  },

  // 18. Viêm Môn Liệt Nhật Điển (Linh g=18, hoa, luot, tung chiêu xuyên qua vòm cổng lửa)
  viem_mon_liet_dien(v, q) {
    const { x, y, a } = q;
    if (!foesIn(x, y, 150).length) {
      return false;
    }
    const c = color('hoa');
    playSound('fireball', 0.86, 0.58);
    dauDat(x, y, 64, 'hoa', 'chay', 1.35);
    fxHt(0.46, (_t, u) => luoiTrangKhuyet(x, y - 12, 68, a, u, 'hoa', { el2: 'kim', cung: 2.5, day: 1.75, alpha: 1 - u }));
    danhBungHt(x, y, 78, v * 0.45, 'hoa', { a, knockback: 55 }, (f) => (f.burn = Math.max(f.burn, 3)));
    shakeScreen(7);

    // Đặt vòm cổng lửa hình cung đỏ rực sống 4 giây
    datVatHaiThuc({
      id: 'viem_mon_liet_dien',
      x,
      y,
      r: 34,
      l: 4,
      el: 'hoa',
      viec: 'chieu_qua',
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 28, 0.46 * k, 0.52);
        for (const s of [-1, 1]) {
          gfx.line(1, '#36140a', vat.x + s * 20, vat.y + 3, vat.x + s * 18, vat.y - 26, 7, 0.94 * k);
          gfx.line(1, '#ff7b32', vat.x + s * 19, vat.y + 1, vat.x + s * 17, vat.y - 25, 2.4, (0.72 + 0.28 * nhip) * k);
          if (net.bat()) {
            const age = (vat.t * 1.6 + (s > 0 ? 0.5 : 0)) % 1;
            net.cot(vat.x + s * 18, vat.y - 18, 12, 26 + nhip * 8, age, { el: 'hoa', el2: 'kim', alpha: 0.72 * k });
          }
        }
        let px = vat.x - 18;
        let py = vat.y - 24;
        for (let i = 1; i <= 8; i++) {
          const z = Math.PI - (i * Math.PI) / 8;
          const nx = vat.x + Math.cos(z) * 19;
          const ny = vat.y - 24 - Math.sin(z) * (20 + nhip * 3);
          gfx.line(1, '#ff5620', px, py, nx, ny, 6.2, 0.88 * k);
          gfx.line(1, '#ffe494', px, py, nx, ny, 2.2, (0.78 + 0.22 * nhip) * k);
          px = nx;
          py = ny;
        }
        veAnh(OAnh.NHAT, 'hoa', vat.x, vat.y - 44 - nhip * 2, 13 + nhip * 3, 0.9 * k, { rot: vat.t * 1.8, nhuom: 0.08 });
      },
      bung(vat) {
        const dir = game.p.aim;
        const ox = Math.cos(dir);
        const oy = Math.sin(dir);
        const tx = vat.x + ox * 115;
        const ty = vat.y + oy * 115;
        const L = 0.98;
        playSound('explosion', 0.68, 0.68);
        haSangCanh(1.25);
        screenFlash('#ffd69a', net.bat() ? 0.2 : 0.1);
        bay(
          0.46,
          (u) => [vat.x + ox * 125 * u, vat.y + oy * 125 * u, dir],
          42,
          0.01,
          'hoa',
          { noReact: true, toiDa: 1 },
          (X, Y, r, k, t) => {
            veThu(OAnh.KY_LAN, 'hoa', X, Y - 18, 66 + t * 18, r, 0.96 * k, 0.08, 0.44);
            if (net.bat()) {
              net.cau(X - ox * 18, Y - 12 - oy * 18, 18, r, { el: 'hoa', el2: 'kim', duoi: 2.8, alpha: 0.88 * k });
            }
          },
          (ex, ey) => {
            const o = { stun: 0.48, knockback: 85 };
            danhDaiHt(vat, dir, 175, 58, 82, v * 0.55, 'hoa', o, (f) => (f.burn = Math.max(f.burn, 4.5)), foesIn(ex, ey, 92));
            noLon(ex, ey, 92, 'hoa', 0.01, { noReact: true, cot: 215, rung: 13, khung: 0.06, dat: 'chay', anh: OAnh.DUNG_NHAM });
          },
        );
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.06, 0.34);
          if (net.bat()) {
            net.cot(vat.x, vat.y + 4, 52, 205, u, { el: 'hoa', el2: 'kim', manh: 1.4, alpha: 0.92 * k });
          } else {
            gfx.ring(1, c, vat.x, vat.y, 24 + 78 * u, (24 + 78 * u) * 0.68, 3.4, 0.86 * k);
          }
          const rL = 88 * quaDa(clamp(u * 3, 0, 1));
          luoiTrangKhuyet(tx, ty - 14, rL, dir, u, 'hoa', { el2: 'kim', cung: 2.9, day: 2, alpha: k });
          gfx.light(vat.x, vat.y - 16, 210, c, 0.88 * k);
        });
        tanTro(vat.x, vat.y - 16, 'hoa', 24, 145);
      },
    });
  },

  // 19. Thạch Cục Sơn Hà Điển (Linh g=18, tho, biDanh, dụ quái lên bàn cờ đá)
  thach_cuc_son_dien(v) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 165).length) {
      return false;
    }
    const { x, y } = p;
    khienHt(0.13, 5.5);
    playSound('parry', 0.56, 0.6);
    vungHt(x, y, 80, v * 0.45, 'tho', { knockback: 90, stun: 0.26 });
    dauDat(x, y, 72, 'tho', 'dat', 1.4);
    ringFx(x, y, 76, color('tho'), 0.4, 0);
    shakeScreen(7);

    const dat = diemLech(x, y, p.aim, 66);
    datVatHaiThuc({
      id: 'thach_cuc_son_dien',
      x: dat.x,
      y: dat.y,
      r: 42,
      l: 4.5,
      el: 'tho',
      viec: 'du_quai',
      can: 1,
      ve(vat, k, nhip) {
        const R = 32;
        const H = R * 0.66;
        bongMem(vat.x, vat.y + 3, 36, 0.46 * k, 0.62);
        const goc: [number, number][] = [
          [vat.x - R, vat.y - H],
          [vat.x + R, vat.y - H],
          [vat.x + R, vat.y + H],
          [vat.x - R, vat.y + H],
        ];
        veKhungHt(0, '#442c16', goc, 5.4, 0.92 * k);
        veKhungHt(0, '#f6d688', goc, 1.8, (0.68 + 0.32 * nhip) * k);
        for (const f of [-1 / 3, 1 / 3]) {
          gfx.line(0, '#e8bc68', vat.x + R * f, vat.y - H, vat.x + R * f, vat.y + H, 1.3, (0.55 + 0.35 * nhip) * k);
          gfx.line(0, '#e8bc68', vat.x - R, vat.y + H * f, vat.x + R, vat.y + H * f, 1.3, (0.55 + 0.35 * nhip) * k);
        }
        veAnh(OAnh.BAT_QUAI, 'tho', vat.x, vat.y, 22 + nhip * 3, 0.78 * k, { det: 0.66, rot: vat.t * 0.7, nhuom: 0.22 });
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            gfx.ell(0, '#fff0b2', vat.x + sx * R * 0.34, vat.y + sy * H * 0.34, 3, 2.2, (0.7 + 0.3 * nhip) * k);
          }
        }
      },
      bung(vat) {
        playSound('magic_cast', 0.5, 0.64);
        haSangCanh(1.22);
        const giao = Array.from({ length: 4 }, (_, i) => vongTron(vat.x, vat.y, 44, i, 4, Math.PI / 4));
        fxHt(0.78, (t, u) => {
          const k = hien(t, 0.78, 0.08, 0.32);
          const pop = quaDa(clamp(u * 3.8, 0, 1));
          for (const [gx, gy] of giao) {
            veAnhDac(OAnh.NUI, 'tho', gx, gy - 14 * pop, 38 * pop, 0.92 * k, { nhuom: 0.08, sang: 1.26, nen: 0.48 });
            if (net.bat()) {
              net.cot(gx, gy + 3, 20, 64 * pop, u, { el: 'tho', el2: 'kim', alpha: 0.78 * k });
            }
          }
        });
        vungHt(vat.x, vat.y, 92, v * 0.2, 'tho', { stun: 0.25 });
        giang(
          vat.x,
          vat.y,
          96,
          'tho',
          { t: 0.34, h: 118, tran: true },
          (X, Y, k, u) => {
            const r = (74 + 18 * u) * quaDa(clamp(u * 3.2, 0, 1));
            veAnhDac(OAnh.NUI, 'tho', X, Y - 22, r, 0.96 * k, { nhuom: 0.06, sang: 1.32, nen: 0.6 });
          },
          () => {
            screenFlash('#ffe4a8', net.bat() ? 0.16 : 0.08);
            vungHt(vat.x, vat.y, 102, v * 0.35, 'tho', { stun: 0.6, knockback: 105 });
            const no = { noReact: true, cot: 205, rung: 13, khung: 0.07, dat: 'dat' as const, anh: OAnh.CHUONG_AP };
            noLon(vat.x, vat.y, 96, 'tho', 0.01, no);
            tanTro(vat.x, vat.y - 12, 'tho', 24, 140);
          },
        );
      },
    });
  },

  // 20. Nguyệt Đài Ngưng Sương Kinh (Linh g=18, bang, nhip, đổi vũ khí cạnh nguyệt đài)
  nguyet_dai_suong_kinh(v) {
    const p = game.p;
    const gan = near(p, 150, 4);
    if (!gan.length) {
      return false;
    }
    const T = { x: gan[0].x, y: gan[0].y };
    const c = color('bang');
    playSound('freeze', 0.74, 0.56);
    dauDat(T.x, T.y, 68, 'bang', 'bang', 1.45);
    for (const e of vungHt(T.x, T.y, 78, v * 0.45, 'bang', { stun: 0.24 })) {
      e.slow = Math.max(e.slow, 2.8);
    }
    fxHt(0.46, (_t, u) => veSongHt(T.x, T.y, 20 + 62 * u, u, 'bang', 1.25, 0.9 * (1 - u), 'trang'));
    shakeScreen(7);

    // Đặt đài trăng khuyết băng tỏa sương sống 4,5 giây
    datVatHaiThuc({
      id: 'nguyet_dai_suong_kinh',
      x: T.x,
      y: T.y,
      r: 34,
      l: 4.5,
      el: 'bang',
      viec: 'doi_vu_khi',
      ve(vat, k, nhip) {
        const yT = vat.y - 26 - Math.sin(vat.t * 3) * 3;
        bongMem(vat.x, vat.y + 3, 26, 0.42 * k, 0.54);
        const de = Array.from({ length: 6 }, (_, i) => vongTron(vat.x, vat.y, 22, i, 6, 0));
        veKhungHt(0, '#5bb8e8', de, 3.6, 0.86 * k);
        veKhungHt(0, '#e8fbff', de, 1.5, (0.7 + 0.3 * nhip) * k, -2);
        const rot = Math.sin(vat.t * 1.4) * 0.2;
        veAnhDac(OAnh.TRANG, 'bang', vat.x, yT, 24 + nhip * 3, 0.92 * k, { rot, nhuom: 0.14, sang: 1.32, nen: 0.38 });
        luoiTrangKhuyet(vat.x, yT, 24 + nhip * 2, -0.5 + vat.t * 0.6, 0.28, 'bang', {
          el2: 'trang',
          cung: 2.5,
          day: 1.3,
          alpha: 0.92 * k,
        });
      },
      bung(vat) {
        const L = 0.96;
        napLinh(game.p.mpMax * 0.1);
        playSound('break_pot', 0.72, 0.66);
        haSangCanh(1.25);
        screenFlash('#daf8ff', net.bat() ? 0.08 : 0.05);
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.06, 0.34);
          const pop = quaDa(clamp(u * 3.4, 0, 1));
          anhD(OAnh.HO_DEN, 'bang', vat.x, vat.y - 24, 52 * pop, 0.88 * k, { rot: -t * 3.2, nhuom: 0.18, sang: 1.18, nen: 0.52 });
          const qT = { tuoi: tuoi(t, L, 0.36), nhuom: 0.1, sang: 1.36, nen: 0.22 };
          anhD(OAnh.TRANG, 'bang', vat.x, vat.y - 24, 62 * pop, 0.92 * k, qT);
          netThuyMac(vat.x, vat.y - 16, 94 * pop, u * 4.2, u, 'bang', { cung: 3.1, day: 1.45, alpha: 0.82 * k });
          veSongHt(vat.x, vat.y, 24 + 92 * u, u, 'bang', 1.38, 0.92 * k, 'trang');
          gfx.light(vat.x, vat.y - 18, 215, c, 0.55 * k);
        });
        toaTrangHt(vat, 6, 118, v * 0.1, 'bang');
        for (const e of vungHt(vat.x, vat.y, 102, v * 0.48, 'bang', { stun: 0.52 })) {
          e.slow = Math.max(e.slow, 4);
        }
        const no = { noReact: true, cot: 195, rung: 12, khung: 0.06, dat: 'bang' as const, anh: OAnh.BANG_NO };
        noLon(vat.x, vat.y, 94, 'bang', 0.01, no);
        tanTro(vat.x, vat.y - 16, 'bang', 26, 145);
      },
    });
  },

  // 21. Vạn Hoa Hồ Lô Kinh (Linh g=19, moc, ha, đứng dưới hồ lô 1s)
  van_hoa_ho_lo_kinh(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    if (!near({ x, y }, 165, 6).filter((f) => f !== q.e).length) {
      return false;
    }
    const c = color('moc');
    playSound('chop', 0.85, 0.58);
    dauDat(x, y, 68, 'moc', 'nut', 1.4);
    danhBungHt(x, y, 80, v * 0.45, 'moc', { stun: 0.24 }, (f) => (f.slow = Math.max(f.slow, 2.2)));
    fxHt(0.48, (t, u) => {
      const r = 58 * quaDa(clamp(u * 3.4, 0, 1));
      veAnh(OAnh.LOC_LA, 'moc', x, y - 14, r, (1 - u) * 0.88, { rot: t * 3, nhuom: 0.2, sang: 1.24, nen: 0.3 });
    });
    shakeScreen(7);

    // Đặt bầu hồ lô ngọc xanh treo lơ lửng rỉ linh dịch sống 4,5 giây
    datVatHaiThuc({
      id: 'van_hoa_ho_lo_kinh',
      x,
      y,
      r: 40,
      l: 4.5,
      el: 'moc',
      viec: 'dung_trong',
      can: 1,
      ve(vat, k, nhip) {
        const yH = vat.y - 34 - Math.sin(vat.t * 3.4) * 3.5;
        bongMem(vat.x, vat.y + 3, 24, 0.4 * k, 0.54);
        veAnh(OAnh.SEN, 'moc', vat.x, vat.y - 2, 24 + vat.tienDo * 14, (0.68 + 0.26 * vat.tienDo) * k, {
          det: 0.66,
          rot: vat.t * 1.2,
          nhuom: 0.22,
          sang: 1.2,
          nen: 0.22,
        });
        gfx.ell(1, '#1d6b42', vat.x, yH + 8, 12, 11, 0.94 * k);
        gfx.ring(1, '#a6ffb2', vat.x, yH + 8, 12, 11, 1.8, (0.76 + 0.24 * nhip) * k);
        gfx.ell(1, '#268452', vat.x, yH - 6, 8, 7.5, 0.94 * k);
        gfx.ring(1, '#c8ffd0', vat.x, yH - 6, 8, 7.5, 1.6, 0.86 * k);
        gfx.line(1, '#ffe494', vat.x - 7, yH, vat.x + 7, yH, 2.4, 0.95 * k);
        const roi = (vat.t * 2.2) % 1;
        gfx.ell(1, '#d8ffbc', vat.x, yH + 18 + roi * 18, 2.6, 4.2, (1 - roi * 0.5) * 0.92 * k);
      },
      bung(vat) {
        const L = 1.02;
        hoiMauHt(0.05);
        playSound('level_up', 1.18, 0.56);
        haSangCanh(1.22);
        screenFlash('#d0ffbe', net.bat() ? 0.16 : 0.08);
        toaTrangHt(vat, 8, 125, v * 0.08, 'moc');
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.08, 0.36);
          const pop = quaDa(clamp(u * 3.4, 0, 1));
          const qS = { det: 0.72, rot: t * 1.9, nhuom: 0.18, sang: 1.28, nen: 0.44 };
          anhD(OAnh.SEN, 'moc', vat.x, vat.y - 10, 86 * pop, 0.94 * k, qS);
          anhD(OAnh.LOC_LA, 'moc', vat.x, vat.y - 18, 96 * pop, 0.9 * k, { rot: -t * 2.6, nhuom: 0.18, sang: 1.26, nen: 0.24 });
          luoiTrangKhuyet(vat.x, vat.y - 14, 98 * pop, t * 5.2, u, 'moc', { el2: 'trang', cung: 3.4, day: 2.05, alpha: k });
          veSongHt(vat.x, vat.y, 24 + 94 * u, u, 'moc', 1.35, 0.9 * k);
          gfx.light(vat.x, vat.y - 14, 215, c, 0.9 * k);
        });
        danhBungHt(vat.x, vat.y, 108, v * 0.48, 'moc', { stun: 0.48 }, (e) => (e.slow = Math.max(e.slow, 3.5)), 24);
        dauDat(vat.x, vat.y, 92, 'moc', 'nut', 1.5);
        tanTro(vat.x, vat.y - 14, 'moc', 28, 145);
        shakeScreen(11);
      },
    });
  },

  // 22. Thương Châu Tụ Uyên Kinh (Linh g=19, thuy, danh every=8, đánh trúng hải châu bằng đòn thường)
  thuong_chau_uyen_kinh(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 175).length) {
      return false;
    }
    const T = aim(q.a, 74);
    const c = color('thuy');
    playSound('magic_cast', 0.92, 0.58);
    dauDat(T.x, T.y, 68, 'thuy', 'nuoc', 1.45);
    for (const e of vungHt(T.x, T.y, 78, v * 0.45, 'thuy', { stun: 0.22 })) {
      e.slow = Math.max(e.slow, 2.5);
    }
    fxHt(0.46, (_t, u) => veSongHt(T.x, T.y, 20 + 60 * u, u, 'thuy', 1.28, 0.9 * (1 - u), 'trang'));
    shakeScreen(7);

    // Đặt viên hải châu lớn trên đài sóng xoay sống 4,5 giây
    datVatHaiThuc({
      id: 'thuong_chau_uyen_kinh',
      x: T.x,
      y: T.y,
      r: 32,
      l: 4.5,
      el: 'thuy',
      viec: 'danh_trung',
      ve(vat, k, nhip) {
        const yC = vat.y - 24 - Math.sin(vat.t * 3.6) * 3;
        bongMem(vat.x, vat.y + 3, 26, 0.44 * k, 0.56);
        const r1 = 16 + ((vat.t * 18) % 14);
        gfx.ring(0, '#72dcff', vat.x, vat.y, r1, r1 * 0.66, 1.8, (1 - (r1 - 16) / 14) * 0.84 * k);
        for (let i = 0; i < 4; i++) {
          const z = (i * TAU) / 4 + vat.t * 1.4;
          const cx = Math.cos(z);
          const sy = Math.sin(z);
          gfx.line(1, '#7ce4ff', vat.x + cx * 16, vat.y + sy * 10, vat.x + cx * 8, yC + 8, 2.2, 0.78 * k);
        }
        gfx.ell(1, '#10446e', vat.x, yC, 14 + nhip * 1.5, 14 + nhip * 1.5, 0.86 * k);
        gfx.ring(1, '#d8f8ff', vat.x, yC, 15 + nhip * 1.5, 15 + nhip * 1.5, 2.4, 0.95 * k);
        gfx.ell(1, '#72dcff', vat.x - 4, yC - 4, 5.5, 4.2, 0.72 * k);
        gfx.ell(1, '#ffffff', vat.x - 5, yC - 5, 2.5, 2, 0.95 * k);
      },
      bung(vat) {
        const L = 1.05;
        napLinh(game.p.mpMax * 0.1);
        playSound('portal', 0.62, 0.68);
        haSangCanh(1.28);
        for (const e of foesIn(vat.x, vat.y, 118)) {
          if (e.k != 'boss' && e.k != 'coc') {
            e.pull = { x: vat.x, y: vat.y, t: 0.34 };
          }
        }
        vungHt(vat.x, vat.y, 96, v * 0.18, 'thuy', { stun: 0.24 });
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.06, 0.36);
          const pop = quaDa(clamp(u * 3.4, 0, 1));
          const qH = { det: 0.66, rot: -t * 4.4, nhuom: 0.24, sang: 1.28, nen: 0.48 };
          anhD(OAnh.HO_DEN, 'thuy', vat.x, vat.y - 4, 72 * pop, 0.88 * k, qH);
          if (u > 0.16) {
            const ru = clamp((u - 0.16) / 0.84, 0, 1);
            const rPop = 88 * quaDa(clamp(ru * 3.2, 0, 1));
            veThu(OAnh.RONG_NUOC, 'thuy', vat.x, vat.y - 26 - 18 * ru, rPop, game.p.aim, 0.96 * k, 0.08, 0.46);
            for (const s of [-1, 1]) {
              const qS = { lat: s < 0, tuoi: tuoi(t, L, 0.36), nen: 0.38 };
              anhD(OAnh.SONG_THAN, 'thuy', vat.x + s * (22 + 34 * ru), vat.y - 18 - 12 * ru, 66 * pop, 0.9 * k, qS);
            }
          }
          if (net.bat()) {
            net.cot(vat.x, vat.y + 6, 60 * (1 - u * 0.2), 230, u, { el: 'thuy', el2: 'trang', manh: 1.45, alpha: 0.92 * k });
          }
          veSongHt(vat.x, vat.y, 24 + 98 * u, u, 'thuy', 1.38, 0.9 * k, 'trang');
          gfx.light(vat.x, vat.y - 20, 220, c, 0.92 * k);
        });
        later(0.24, () => {
          screenFlash('#c8f4ff', net.bat() ? 0.18 : 0.09);
          for (const e of vungHt(vat.x, vat.y, 108, v * 0.37, 'thuy', { stun: 0.52, knockback: 85 })) {
            e.slow = Math.max(e.slow, 4);
          }
          noLon(vat.x, vat.y, 96, 'thuy', 0.01, { noReact: true, cot: 220, rung: 13, khung: 0.07, dat: 'nuoc' });
          tanTro(vat.x, vat.y - 16, 'thuy', 26, 150);
        });
      },
    });
  },

  // 23. Thiên Lôi Cột Giới Điển (Linh g=19, loi, chieu, rời xa trụ thu lôi 105 bước)
  thien_loi_cot_dien(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 180).length) {
      return false;
    }
    const T = aim(q.a, 74);
    const c = color('loi');
    playSound('magic_hit', 0.86, 0.58);
    dauDat(T.x, T.y, 68, 'loi', 'nut', 1.45);
    danhBungHt(T.x, T.y, 78, v * 0.45, 'loi', { stun: 0.24 });
    fxHt(0.46, (_t, u) => setCoNhanh(T.x, T.y - 135, T.x, T.y - 8, u, 'loi', { day: 2.5, seed: 0.29, alpha: 1 - u }));
    shakeScreen(7);

    // Đặt trụ đồng thu lôi ba đốt tích tia điện sống 4,5 giây
    datVatHaiThuc({
      id: 'thien_loi_cot_dien',
      x: T.x,
      y: T.y,
      r: 32,
      l: 4.5,
      el: 'loi',
      viec: 'roi_xa',
      can: 105,
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 22, 0.44 * k, 0.54);
        gfx.line(1, '#4a301c', vat.x, vat.y + 2, vat.x, vat.y - 44, 10, 0.94 * k);
        gfx.line(1, '#c88c4a', vat.x - 1, vat.y, vat.x - 1, vat.y - 42, 4.4, 0.92 * k);
        for (const dy of [-12, -26, -38]) {
          gfx.line(1, '#f4d482', vat.x - 8, vat.y + dy, vat.x + 8, vat.y + dy, 2.4, 0.92 * k);
        }
        gfx.ring(1, '#d8c0ff', vat.x, vat.y - 44, 9 + nhip * 3, 6 + nhip * 2, 2, 0.94 * k);
        if (vat.tienDo > 0.2) {
          if (net.bat()) {
            const age = (vat.t * 2.5) % 1;
            net.set(vat.x, vat.y - 44, game.p.x, game.p.y - 18, age, { el: 'loi', day: 0.9 + vat.tienDo * 0.8, alpha: 0.62 * k });
          } else {
            gfx.line(1, '#cbb4ff', vat.x, vat.y - 44, game.p.x, game.p.y - 18, 1.5, 0.56 * k);
          }
        }
        if (net.bat() && nhip > 0.5) {
          net.set(vat.x - 14, vat.y - 46, vat.x + 14, vat.y - 36, (vat.t * 3.1) % 1, { el: 'loi', day: 1.2, alpha: 0.85 * k });
        }
      },
      bung(vat) {
        const L = 1.02;
        playSound('magic_hit', 0.56, 0.7);
        haSangCanh(1.3);
        screenFlash('#e6d6ff', net.bat() ? 0.22 : 0.11);
        cotTuDinh(vat.x, vat.y, 'loi', true, 0.86, 72);
        const dinh = Array.from({ length: 6 }, (_, i) => vongTron(vat.x, vat.y, 92, i, 6, 0.25));
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.06, 0.34);
          const pop = quaDa(clamp(u * 3.6, 0, 1));
          veThu(OAnh.RONG_SET, 'loi', vat.x, vat.y - 42 - 12 * u, 92 * pop, -Math.PI * 0.25, 0.96 * k, 0.08, 0.46);
          veAnhDac(OAnh.SET_TIM, 'loi', vat.x, vat.y - 22, 86 * pop, 0.92 * k, { nhuom: 0.08, sang: 1.36, nen: 0.44 });
          for (let i = 0; i < 6; i++) {
            const [dx, dy] = dinh[i];
            setCoNhanh(vat.x, vat.y - 26, dx, dy - 8, u, 'loi', { day: 2.1, seed: 0.13 + i * 0.15, alpha: k });
          }
          veSongHt(vat.x, vat.y, 24 + 98 * u, u, 'loi', 1.4, 0.92 * k, 'trang');
          gfx.light(vat.x, vat.y - 24, 225, c, 0.94 * k);
        });
        vungHt(vat.x, vat.y, 108, v * 0.46, 'loi', { stun: 0.55 });
        near(vat, 175, 4).forEach((f, idx) => {
          later(0.07 * (idx + 1), () => {
            if (f.dead) {
              return;
            }
            if (net.bat()) {
              const seed = 0.19 + idx * 0.23;
              fxHt(0.36, (_t, u) => setCoNhanh(vat.x, vat.y - 24, f.x, f.y - 12, u, 'loi', { day: 2.3, seed }));
            } else {
              boltFx(vat, f, c);
            }
            danhHt(f, v * 0.12, 'loi', { stun: 0.28 });
            burstFx(f.x, f.y - 10, 22, 'loi', 1);
          });
        });
        dauDat(vat.x, vat.y, 94, 'loi', 'nut', 1.55);
        tanTro(vat.x, vat.y - 18, 'loi', 26, 150);
        shakeScreen(13);
      },
    });
  },

  // 24. Cuồng Vân Phù Chu Kinh (Linh g=19, phong, ket, lướt xuyên qua bóng thuyền mây)
  cuong_van_phu_chu_kinh(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 170).length) {
      return false;
    }
    const T = aim(q.a, 74);
    const a = q.a;
    const c = color('phong');
    playSound('swing', 0.96, 0.58);
    dauDat(T.x, T.y, 66, 'phong', 'nut', 1.4);
    fxHt(0.46, (_t, u) => {
      luoiTrangKhuyet(T.x, T.y - 12, 70, a, u, 'phong', { el2: 'trang', cung: 2.55, day: 1.8, alpha: 1 - u });
    });
    danhBungHt(T.x, T.y, 78, v * 0.45, 'phong', { a, knockback: 60 });
    shakeScreen(7);

    // Đặt bóng thuyền mây xanh ngọc lơ lửng sống 4 giây
    datVatHaiThuc({
      id: 'cuong_van_phu_chu_kinh',
      x: T.x,
      y: T.y,
      r: 34,
      l: 4,
      el: 'phong',
      viec: 'luot_qua',
      ve(vat, k, nhip) {
        const yV = vat.y - 18 - Math.sin(vat.t * 3.5) * 4;
        bongMem(vat.x, vat.y + 4, 28, 0.38 * k, 0.5);
        if (net.bat()) {
          net.khoi(vat.x, yV + 10, 26 + nhip * 4, (vat.t * 0.8) % 1, { el: 'phong', el2: 'trang', alpha: 0.42 * k });
        }
        veThuyenMay(vat.x, yV, a, 1 + nhip * 0.08, k, nhip);
      },
      bung(vat) {
        const dir = game.p.dash?.a ?? game.p.aim;
        const ox = Math.cos(dir);
        const oy = Math.sin(dir);
        const L = 0.98;
        game.p.haste = Math.max(game.p.haste, 3);
        playSound('slash', 0.42, 0.7);
        haSangCanh(1.28);
        screenFlash('#d6fff0', net.bat() ? 0.08 : 0.05);
        danhDaiHt(vat, dir, 215, 66, 92, v * 0.55, 'phong', { stun: 0.48, knockback: 90 });
        bay(
          0.56,
          (u) => [vat.x + ox * 175 * u, vat.y + oy * 175 * u, dir],
          40,
          0.01,
          'phong',
          { noReact: true, toiDa: 1 },
          (X, Y, r, k, t) => {
            veThuyenMay(X, Y - 16, r, 1.38, k, 1);
            for (const s of [-1, 1]) {
              if (net.bat()) {
                const age = clamp(t / 0.56, 0, 1);
                net.cot(X - oy * s * 28, Y + ox * s * 20 + 4, 24, 118 * k, age, {
                  el: 'phong',
                  el2: 'trang',
                  manh: 1.35,
                  alpha: 0.88 * k,
                });
              }
            }
          },
        );
        fxHt(L, (t, u) => {
          const k = hien(t, L, 0.06, 0.34);
          const pop = quaDa(clamp(u * 3.4, 0, 1));
          const cx = vat.x + ox * (24 + 84 * u);
          const cy = vat.y + oy * (24 + 84 * u);
          netThuyMac(cx, cy - 14, 96 * pop, dir - 0.44, u, 'phong', { cung: 2.75, day: 1.45, alpha: 0.82 * k });
          luoiTrangKhuyet(cx, cy - 14, 100 * pop, dir + 0.44, u, 'phong', {
            el2: 'thuy',
            lat: -1,
            cung: 2.75,
            day: 1.45,
            alpha: 0.82 * k,
          });
          veSongHt(vat.x + ox * 60, vat.y + oy * 60, 26 + 92 * u, u, 'phong', 1.35, 0.88 * k, 'trang');
          gfx.light(cx, cy - 12, 220, c, 0.55 * k);
        });
        dauDat(vat.x + ox * 70, vat.y + oy * 70, 90, 'phong', 'nut', 1.5);
        tanTro(vat.x + ox * 60, vat.y - 14 + oy * 60, 'phong', 28, 155);
        shakeScreen(12);
      },
    });
  },
};
