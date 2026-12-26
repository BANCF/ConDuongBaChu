// Thần thông của bảy công pháp Thiên cấp mới (T86 đợt 1, docs/93): nét sắc, lõi đậm, cảnh dưới 1,5 giây.
import type { Foe } from '../types';
import { burstFx, ringFx } from '../combat/fx';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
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
  veThu,
  vongTron,
} from './dai-chieu';
import { foesIn } from './shared';
import { aim, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { coAnHoacTrangThai } from './than-thong-tan-dia';
import { trongDai } from './tran-phai-chung';

export const TAN_THIEN_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 13. Xuân Lâm Tức Sinh Kinh: đứng yên áp sát đủ 7 đòn thường -> 3 roi gai cắt vòng cung hút máu, trúng >=2 con tăng 35%
  xuan_lam_linh_kinh(v, q) {
    const p = game.p;
    if (p.moving || !foesIn(p.x, p.y, 75).length) {
      return false;
    }
    const { x, y } = p;
    const a = q.a;
    const c = color('moc');
    const L = 0.78;
    playSound('swing', 0.9, 0.55);
    const list = foesIn(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 78);
    const mul = list.length >= 2 ? 1.35 : 1;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.28);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        for (let i = 0; i < 3; i++) {
          const lat = i % 2 ? -1 : 1;
          const goc = a + (i - 1) * 0.35 + lat * (u - 0.35) * 1.4;
          const r = (58 + i * 14) * pop;
          if (net.bat()) {
            net.chem(x, y - 12, r, goc, clamp(u * 1.2 - i * 0.12, 0.05, 0.95), {
              el: i == 1 ? '#d8ff8a' : 'moc',
              cung: 2.8,
              lat,
              day: 1.5,
              alpha: 0.9 * k,
            });
          } else {
            const ex = x + Math.cos(goc) * r;
            const ey = y - 12 + Math.sin(goc) * r * 0.7;
            gfx.line(1, c, x, y - 12, ex, ey, 4, 0.85 * k);
          }
        }
        veAnh(OAnh.LOC_LA, 'moc', x + Math.cos(a) * 34, y - 14 + Math.sin(a) * 24, 54 * pop, 0.86 * k, {
          rot: a + u * 2.1,
          nhuom: 0.28,
          sang: 1.2,
          nen: 0.36,
        });
        gfx.light(x, y - 12, 165, c, 0.8 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.1 + i * 0.16, () => {
        const trung = foesIn(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 78);
        for (const e of trung) {
          hurt(e, (v * mul) / 3, 'moc', { a, lifesteal: 0.06 });
        }
        if (i == 2 && trung.length >= 2) {
          healHero(p.max * 0.04);
        }
        shakeScreen(4);
        playSound('chop', 1.15 + i * 0.1, 0.35);
      });
    }
  },

  // 14. Uy Hải Đảo Triều Kinh: tung chiêu khi dồn >=2 quái nén chưởng trọng thủy từ trên xuống; nối chiêu (link>=1) tăng 40%
  uy_hai_dao_kinh(v, q) {
    const p = game.p;
    const T = aim(q.a, 82);
    const list = near(T, 85, 6);
    if (list.length < 2) {
      return false;
    }
    const noi = p.link >= 1;
    const mul = noi ? 1.4 : 1;
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    playSound('portal', 0.65, 0.55);
    haSangCanh(1.1);
    giang(
      cx,
      cy,
      74,
      'thuy',
      { t: 0.42, h: 112, tran: true },
      (X, Y, k, u) => {
        const pop = quaDa(clamp(u * 2.8, 0, 1));
        veAnhDac(OAnh.CHUONG_AP, 'thuy', X, Y - 14, 62 * pop, 0.96 * k, {
          nhuom: 0.42,
          sang: 1.24,
          nen: 0.58,
        });
      },
      () => {
        const trung = noLon(cx, cy, 82, 'thuy', v * mul, {
          noReact: true,
          stun: noi ? 0.55 : 0.35,
          cot: 165,
          rung: 10,
          khung: 0.06,
          anh: OAnh.SONG_THAN,
          nhuomAnh: 0.1,
          dat: 'nuoc',
        });
        for (const e of trung) {
          e.slow = Math.max(e.slow, 3.2);
        }
      },
    );
  },

  // 15. Cửu Nhạc Trầm Uyên Điển: áp sát trong 65 ra đòn kết gọi đôi chưởng đá kẹp ngang từ 2 phía; quái mang ấn/trạng thái +45%
  cuu_nhac_tram_dien(v, q) {
    const p = game.p;
    const gan = near(p, 65, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const nx = -Math.sin(q.a);
    const ny = Math.cos(q.a);
    const c = color('tho');
    const L = 0.64;
    playSound('hit_heavy', 0.62, 0.58);
    haSangCanh(0.95);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const ep = bungNhanh(clamp((u - 0.2) / 0.72, 0, 1));
        const k = hien(this.t, L, 0.1, 0.1);
        const d = 76 * (1 - ep * 0.86);
        for (const s of [-1, 1]) {
          const px = x + nx * s * d;
          const py = y - 14 + ny * s * d * 0.72;
          bongMem(px, py + 18, 36, 0.5 * k, 0.52);
          veAnhDac(OAnh.CHUONG_VANG, 'tho', px, py, 50 * quaDa(clamp(u * 3.5, 0, 1)), 0.96 * k, {
            lat: s > 0,
            rot: s * 0.25,
            nhuom: 0.45,
            sang: 1.2,
            nen: 0.56,
          });
        }
        gfx.light(x, y - 12, 165, c, 0.82 * k);
      },
      end() {
        for (const e of foesIn(x, y, 68)) {
          const co = coAnHoacTrangThai(e);
          hurt(e, v * (co ? 1.45 : 1), 'tho', { stun: co ? 0.65 : 0.4 });
        }
        dauDat(x, y, 68, 'tho', 'an', 1.45);
        shakeScreen(11);
        playSound('explosion', 0.72, 0.55);
        if (net.bat()) {
          addFx({
            l: 0.45,
            draw() {
              const u = this.t / 0.45;
              net.no(x, y - 10, 68, u, { el: 'tho', manh: 1.3 });
              net.song(x, y, 92 * u + 16, u, { el: 'tho', manh: 1.3 });
            },
          });
          net.hat({ x, y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 24, tocDo: 205, co: 5, doi: 0.65, bayLen: 105 });
        } else {
          ringFx(x, y, 74, c, 0.4, 0);
        }
      },
    });
  },

  // 16. Tinh Hỏa Phần Khung Kinh: hạ quái khi quanh đó còn địch -> hỏa phượng lao nối qua tối đa 3 con, quái cháy nổ thêm 40%
  tinh_hoa_luyen_kinh(v, q) {
    const x0 = q.e?.x ?? q.x;
    const y0 = q.e?.y ?? q.y;
    const list = near({ x: x0, y: y0 }, 145, 4)
      .filter((f) => f !== q.e)
      .slice(0, 3);
    if (!list.length) {
      return false;
    }
    const c = color('hoa');
    const pts = [{ x: x0, y: y0 }, ...list.map((e) => ({ x: e.x, y: e.y }))];
    const segs = pts.length - 1;
    const L = Math.min(1.15, 0.34 * segs + 0.18);
    playSound('fireball', 0.78, 0.55);
    haSangCanh(L);
    const da = new Set<Foe>();
    bay(
      L,
      (u) => {
        const s = u * segs;
        const i = Math.min(segs - 1, Math.floor(s));
        const f = s - i;
        const A = pts[i];
        const B = pts[i + 1];
        const a = Math.atan2(B.y - A.y, B.x - A.x);
        return [A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f, a];
      },
      42,
      v * 0.25,
      'hoa',
      { noReact: true, toiDa: 1 },
      (X, Y, r, k, t) => {
        veThu(OAnh.PHUONG, 'hoa', X, Y - 14, 58 * quaDa(clamp(t / 0.16, 0, 1)), r, k, 0.1, 0.46);
        if (net.bat()) {
          net.cau(X, Y - 12, 16, r, { el: 'hoa', el2: 'kim', alpha: 0.9 * k, duoi: 2.6 });
          net.hat({ x: X, y: Y - 10, el: 'hoa', loai: LoaiHat.TIA_LUA, soLuong: 2, tocDo: 95, co: 4, doi: 0.45 });
        } else {
          gfx.glow(X, Y - 12, 24, c, 0.5 * k);
        }
      },
    );
    list.forEach((f, idx) => {
      later(((idx + 1) * L) / (segs + 0.2), () => {
        if (f.dead || da.has(f)) {
          return;
        }
        da.add(f);
        const chay = f.burn > 0;
        const luc = (v * 0.75 * (chay ? 1.4 : 1)) / list.length;
        noLon(f.x, f.y, chay ? 64 : 50, 'hoa', luc, {
          noReact: true,
          stun: 0.25,
          cot: 115,
          rung: 6,
          khung: 0.03,
          nut: idx == list.length - 1,
          dat: 'chay',
          anh: OAnh.DUNG_NHAM,
          nhuomAnh: 0.12,
        });
        f.burn = Math.max(f.burn, 3.5);
      });
    });
  },

  // 17. Bạch Kiếm Đoạn Trần Giải: bạo kích trong tầm 78 gọi bóng Bạch Hổ vồ ngang chém phá giáp; sau lưng/có ấn tăng 45%
  bach_kiem_than_giai(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e || dist(p, e) > 78) {
      return false;
    }
    const sau = e.a !== undefined && Math.cos(angleTo(e, p) - e.a) < -0.2;
    const mul = sau || coAnHoacTrangThai(e) ? 1.45 : 1;
    const a = angleTo(p, e);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const x0 = e.x - ca * 42;
    const y0 = e.y - sa * 42;
    const x1 = e.x + ca * 78;
    const y1 = e.y + sa * 78;
    const c = color('kim');
    const L = 0.72;
    playSound('boss_roar', 1.4, 0.38);
    haSangCanh(0.95);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const lao = bungNhanh(clamp(u / 0.52, 0, 1));
        const k = hien(this.t, L, 0.08, 0.28);
        const hx = x0 + (x1 - x0) * lao;
        const hy = y0 + (y1 - y0) * lao;
        veThu(OAnh.BACH_HO, 'kim', hx, hy - 14, 64 * quaDa(clamp(u * 4, 0, 1)), a, 0.94 * k, 0.1, 0.48);
        if (u > 0.14) {
          veAnhDac(OAnh.KIEM_KHI, 'kim', e.x + ca * 14, e.y - 10 + sa * 14, 78, 0.92 * k, {
            rot: a,
            tuoi: tuoi(this.t, L, 0.3),
            nhuom: 0.16,
            sang: 1.35,
            nen: 0.46,
          });
        }
        if (net.bat()) {
          net.tia(x0, y0 - 12, 130 * lao, 24 * k, a, 0.25 + u * 0.6, { el: 'kim', el2: 'trang', alpha: 0.88 * k });
        } else {
          gfx.line(1, c, x0, y0 - 12, hx, hy - 12, 6 * k, 0.85 * k);
          gfx.line(1, '#ffffff', x0, y0 - 12, hx, hy - 12, 2 * k, 0.95 * k);
        }
        gfx.light(e.x, e.y - 10, 165, c, 0.85 * k);
      },
    });
    later(0.22, () => {
      const da = new Set<Foe>();
      for (const f of [...trongDai(x0, y0, a, 132, 46, 0), ...foesIn(e.x, e.y, 58)]) {
        if (!da.has(f)) {
          da.add(f);
          hurt(f, v * mul, 'kim', { a, stun: 0.35, knockback: 65 });
          f.sunder = Math.max(f.sunder, 4);
          burstFx(f.x, f.y - 10, 22, 'kim', 0.95);
        }
      }
      dauDat(e.x, e.y, 64, 'kim', 'nut', 1.35);
      shakeScreen(9);
      playSound('slash', 0.65, 0.6);
    });
  },

  // 18. Hàn Quy Ngưng Phách Điển: đứng yên hoặc bị >=2 quái vây khi trúng đòn -> Huyền Quy tạo khiên 18% và phản vòng lục giác băng
  han_quy_ngung_dien(v) {
    const p = game.p;
    if (p.moving && foesIn(p.x, p.y, 78).length < 2) {
      return false;
    }
    const yeu = p.hp < p.max * 0.6;
    const mul = yeu ? 1.45 : 1;
    addShield(p.max * 0.18 * mul, 5.5);
    const { x, y } = p;
    const c = color('bang');
    const R = 88;
    const L = 0.96;
    playSound('freeze', 0.72, 0.58);
    haSangCanh(1.1);
    dauDat(x, y, R, 'bang', 'bang', 1.55);
    const dinh = Array.from({ length: 6 }, (_, i) => vongTron(x, y, R * 0.82, i, 6, 0));
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.32);
        const pop = quaDa(clamp(u * 3.2, 0, 1));
        const r = 0.38 + 0.62 * muot(clamp(u / 0.45, 0, 1));
        veAnhDac(OAnh.HUYEN_QUY, 'bang', x, y - 38, 56 * pop, 0.84 * k, {
          tuoi: tuoi(this.t, L, 0.34),
          nhuom: 0.24,
          sang: 1.24,
          nen: 0.46,
        });
        for (let i = 0; i < 6; i++) {
          const [ax, ay] = dinh[i];
          const [bx, by] = dinh[(i + 1) % 6];
          const px = x + (ax - x) * r;
          const py = y + (ay - y) * r;
          const qx = x + (bx - x) * r;
          const qy = y + (by - y) * r;
          if (net.bat()) {
            net.doanTia(px, py - 6, qx, qy - 6, 3.6, { el: 'bang', el2: 'trang', alpha: 0.92 * k });
            if (u > 0.22) {
              net.cot(px, py + 2, 16, 48 * k, u, { el: 'bang', alpha: 0.82 * k });
            }
          } else {
            gfx.line(1, c, px, py - 6, qx, qy - 6, 3, 0.88 * k);
            gfx.line(1, '#ffffff', px, py - 6, qx, qy - 6, 1.2, 0.9 * k);
          }
        }
        gfx.light(x, y - 16, 185, c, 0.84 * k);
      },
    });
    later(0.28, () => {
      const trung = noLon(x, y, R, 'bang', v * mul, {
        noReact: true,
        stun: 0.55,
        knock: 125,
        cot: 135,
        rung: 10,
        khung: 0.05,
        anh: OAnh.BANG_NO,
        nhuomAnh: 0.08,
        dat: 'bang',
      });
      for (const e of trung) {
        e.slow = Math.max(e.slow, 3.5);
        e.frozen = Math.max(e.frozen ?? 0, e.k == 'boss' ? 0.45 : 1.1);
      }
    });
  },

  // 19. Tiêu Lôi Sóc Không Kinh: tung chiêu khi >=2 quái thẳng hàng -> rạch tia sét chữ Z nổ 3 điểm; có >=2 khí ấn hay nối chiêu +40%
  tieu_loi_soc_kinh(v, q) {
    const p = game.p;
    const list = trongDai(p.x, p.y, q.a, 210, 42, 0);
    if (list.length < 2) {
      return false;
    }
    const bonus = game.seals.length >= 2 || p.link >= 1;
    const mul = bonus ? 1.4 : 1;
    const { x: x0, y: y0 } = p;
    const a = q.a;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const nx = -sa;
    const ny = ca;
    const c = color('loi');
    const diem: [number, number][] = [
      [x0 + ca * 42 + nx * 24, y0 + sa * 42 + ny * 18],
      [x0 + ca * 98 - nx * 26, y0 + sa * 98 - ny * 20],
      [x0 + ca * 158 + nx * 16, y0 + sa * 158 + ny * 12],
    ];
    const L = 0.88;
    playSound('magic_hit', 0.9, 0.58);
    haSangCanh(1.1);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.34);
        const pts: [number, number][] = [[x0, y0 - 12], ...diem.map(([dx, dy]): [number, number] => [dx, dy - 10])];
        for (let i = 0; i < 3; i++) {
          const [ax, ay] = pts[i];
          const [bx, by] = pts[i + 1];
          if (net.bat()) {
            net.set(ax, ay, bx, by, u, { el: 'loi', day: bonus ? 2.8 : 2.1, seed: i * 0.27 });
            net.set(ax, ay, bx, by, u, { el: 'trang', day: 1.2, seed: i * 0.53 });
          } else {
            gfx.line(1, c, ax, ay, bx, by, 5 * k, 0.88 * k);
            gfx.line(1, '#ffffff', ax, ay, bx, by, 1.8 * k, 0.95 * k);
          }
        }
        gfx.light(diem[1][0], diem[1][1] - 10, 185, c, 0.86 * k);
      },
    });
    diem.forEach(([dx, dy], i) => {
      later(0.1 + i * 0.16, () => {
        noLon(dx, dy, i == 2 ? 66 : 54, 'loi', (v * mul) / 2.2, {
          noReact: true,
          stun: i == 2 ? 0.45 : 0.2,
          cot: i == 2 ? 155 : 105,
          rung: i == 2 ? 9 : 5,
          khung: i == 2 ? 0.05 : 0.02,
          nut: i == 2,
          dat: 'nut',
          anh: OAnh.SET_TIM,
          nhuomAnh: 0.1,
        });
      });
    });
  },
};
