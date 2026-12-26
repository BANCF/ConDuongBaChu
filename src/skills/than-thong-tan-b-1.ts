// Thần thông 8 công pháp mới đợt 2 (4 Địa và 4 Thiên cấp đầu, T91, docs/97): đều có điều kiện kích và thưởng chơi khéo.
import type { Foe } from '../types';
import { boltFx, burstFx, ringFx } from '../combat/fx';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { bay, dauDat, hien, noLon, quaDa, tuoi, veAnhDac, veBinh, vongTron } from './dai-chieu';
import { foesIn } from './shared';
import { luoiTrangKhuyet, setCoNhanh, tanTro } from './sach-tan-chung';
import { aim, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { coAnHoacTrangThai, vuaNeSat } from './than-thong-tan-dia';
import { trongDai } from './tran-phai-chung';

export const TAN_B_POWER_1: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 1. Canh Sát Phá Quân Kinh (Địa g=8, ket): áp sát tầm 65 -> 3 kích vàng đâm chéo; quái có ấn/trạng thái +45%
  canh_sat_kinh(v, q) {
    const p = game.p;
    const gan = near(p, 65, 1)[0];
    if (!gan) {
      return false;
    }
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coAnHoacTrangThai(e)));
    const { x, y } = gan;
    const a = q.a;
    const c = color('kim');
    const L = 0.72;
    playSound('slash', 0.85, 0.58);
    dauDat(x, y, 56, 'kim', 'nut', 1.35);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.26);
        const pop = quaDa(clamp(u * 3.5, 0, 1));
        for (let i = 0; i < 3; i++) {
          const z = a + (i - 1) * 0.65;
          const r = 46 * (1 - u * 0.55);
          veBinh('thuong', 'kim', x - Math.cos(z) * r, y - 12 - Math.sin(z) * r * 0.7, z, 68 * pop, 0.94 * k, 1.55);
        }
        luoiTrangKhuyet(x, y - 12, 64, a, u, 'kim', { cung: 2.5, day: 1.75, alpha: k });
        gfx.light(x, y - 10, 150, c, 0.84 * k);
      },
    });
    later(0.2, () => {
      for (const f of foesIn(x, y, 64)) {
        hurt(f, v * (coLucRa.has(f) ? 1.45 : 1), 'kim', { stun: 0.25 });
        f.sunder = Math.max(f.sunder, 3.5);
        burstFx(f.x, f.y - 10, 20, 'kim', 0.95);
      }
      tanTro(x, y - 10, 'kim', 12, 105);
      shakeScreen(7);
      playSound('hit_heavy', 1.15, 0.48);
    });
  },

  // 2. Thanh Trúc Dưỡng Mạch Điển (Địa g=9, chieu): dồn >=2 quái -> khóm trúc siết chậm; từ 3 con +40%
  thanh_truc_dien(v, q) {
    const T = aim(q.a, 80);
    const list = near(T, 92, 6);
    if (list.length < 2) {
      return false;
    }
    const mul = list.length >= 3 ? 1.4 : 1;
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    const c = color('moc');
    const L = 0.82;
    const khom = Array.from({ length: 6 }, (_, i) => vongTron(cx, cy, 46, i, 6, q.a));
    playSound('chop', 1.05, 0.5);
    dauDat(cx, cy, 72, 'moc', 'nut', 1.4);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.2);
        const pop = quaDa(clamp(u * 3.2, 0, 1));
        for (const [tx, ty] of khom) {
          if (net.bat()) {
            net.cot(tx, ty + 3, 14, 52 * pop, 0.3, { el: 'moc', alpha: 0.9 * k });
          } else {
            gfx.line(1, c, tx, ty + 2, tx, ty - 42 * pop, 4, 0.85 * k);
          }
        }
        veAnhDac(OAnh.LOC_LA, 'moc', cx, cy - 10, 50 * pop, 0.88 * k, {
          rot: this.t * 2,
          nhuom: 0.24,
          sang: 1.2,
          nen: 0.42,
        });
        gfx.light(cx, cy - 10, 155, c, 0.8 * k);
      },
      end() {
        const trung = noLon(cx, cy, 76, 'moc', v * mul, {
          noReact: true,
          stun: 0.35,
          hut: 0.05,
          cot: 120,
          rung: 7,
          khung: 0.04,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.18,
          dat: 'nut',
        });
        for (const e of trung) {
          e.slow = Math.max(e.slow, 3);
        }
      },
    });
  },

  // 3. Lưu Ly Tĩnh Hải Quyết (Địa g=10, bao): bạo kích tầm 30..105 -> 3 vòng sóng gương; chậm/ấn dội thêm nhịp 45%
  luu_ly_hai_quyet(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e) {
      return false;
    }
    const d = dist(p, e);
    if (d < 30 || d > 105) {
      return false;
    }
    const doi = e.slow > 0 || !!e.mark;
    const { x, y } = e;
    const c = color('thuy');
    const L = 0.82;
    playSound('magic_cast', 1.15, 0.5);
    dauDat(x, y, 64, 'thuy', 'nuoc', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.26);
        for (let i = 0; i < 3; i++) {
          const rr = (24 + i * 18) * quaDa(clamp((u - i * 0.1) * 3, 0, 1));
          if (rr <= 2) {
            continue;
          }
          if (net.bat()) {
            net.song(x, y, rr, u, { el: i == 1 ? 'trang' : 'thuy', manh: 1.25, alpha: 0.88 * k });
          } else {
            gfx.ring(1, i == 1 ? '#ffffff' : c, x, y, rr, rr * 0.66, 2.8, 0.85 * k);
          }
        }
        veAnhDac(OAnh.SONG_THAN, 'thuy', x, y - 14, 54 * quaDa(clamp(u * 3, 0, 1)), 0.88 * k, {
          nhuom: 0.14,
          sang: 1.25,
          nen: 0.44,
        });
        gfx.light(x, y - 10, 150, c, 0.82 * k);
      },
    });
    const dap = (luc: number, lan: number) => {
      const trung = noLon(x, y, lan ? 68 : 58, 'thuy', luc, {
        noReact: true,
        stun: 0.22,
        cot: lan ? 160 : 120,
        rung: lan ? 8 : 5,
        khung: 0.03,
        nut: lan == 0,
        dat: 'nuoc',
      });
      for (const f of trung) {
        f.slow = Math.max(f.slow, 2.6);
      }
    };
    later(0.18, () => dap(v, 0));
    if (doi) {
      later(0.46, () => dap(v * 0.45, 1));
    }
  },

  // 4. Sa Diễm Phần Thân Kinh (Địa g=11, danh every=6): đứng yên đánh 6 đòn -> vòng lửa cày xuyên; quái đang cháy lúc ra +45%
  sa_diem_phan_kinh(v, q) {
    const p = game.p;
    if (p.moving || !foesIn(p.x, p.y, 160).length) {
      return false;
    }
    const dangChay = new Set<Foe>(game.foes.filter((e) => !e.dead && e.burn > 0));
    const T = aim(q.a, 88);
    const { x: x0, y: y0 } = p;
    const a = angleTo(p, T);
    const len = clamp(dist(p, T) + 20, 62, 160);
    const c = color('hoa');
    const L = 0.56;
    playSound('fireball', 0.88, 0.55);
    bay(
      L,
      (u) => [x0 + Math.cos(a) * len * u, y0 + Math.sin(a) * len * u, a],
      34,
      v * 0.35,
      'hoa',
      { noReact: true, toiDa: 1 },
      (X, Y, r, k, t) => {
        luoiTrangKhuyet(X, Y - 12, 42, r + t * 14, (t * 2) % 1, 'hoa', { cung: 3.8, day: 1.7, alpha: k });
        if (net.bat()) {
          net.cau(X, Y - 12, 16, r, { el: 'hoa', el2: 'kim', duoi: 2.6, alpha: 0.9 * k });
        } else {
          gfx.ring(1, c, X, Y - 12, 24, 18, 3.6, 0.88 * k);
        }
      },
      (X, Y) => {
        for (const e of foesIn(X, Y, 66)) {
          hurt(e, v * 0.65 * (dangChay.has(e) ? 1.45 : 1), 'hoa', { stun: 0.25 });
          e.burn = Math.max(e.burn, 3.5);
        }
        dauDat(X, Y, 60, 'hoa', 'chay', 1.4);
        noLon(X, Y, 58, 'hoa', 0.25, { noReact: true, nut: false, cot: 125, anh: OAnh.DUNG_NHAM, nhuomAnh: 0.12 });
      },
    );
  },

  // 5. Hậu Thổ Trụ Thiên Điển (Thiên g=12, biDanh): đứng yên hay >=2 quái vây -> 4 trụ đá khiên 15% nổ; <60% máu +45%
  hau_tho_tru_dien(v) {
    const p = game.p;
    if (p.moving && foesIn(p.x, p.y, 78).length < 2) {
      return false;
    }
    const yeu = p.hp < p.max * 0.6;
    const mul = yeu ? 1.45 : 1;
    addShield(p.max * 0.15 * mul, 5.5);
    const { x, y } = p;
    const c = color('tho');
    const R = 86;
    const L = 0.9;
    const tru = Array.from({ length: 4 }, (_, i) => vongTron(x, y, R * 0.78, i, 4, Math.PI / 4));
    playSound('parry', 0.58, 0.58);
    haSangCanh(1.0);
    dauDat(x, y, R, 'tho', 'dat', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.3);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        for (const [tx, ty] of tru) {
          veAnhDac(OAnh.NUI, 'tho', tx, ty - 16 * pop, 36 * pop, 0.94 * k, { nhuom: 0.08, sang: 1.26, nen: 0.52 });
        }
        if (net.bat()) {
          net.song(x, y, R * u + 16, u, { el: 'tho', el2: 'kim', manh: 1.3, alpha: k });
        } else {
          gfx.ring(1, c, x, y, R * u + 14, (R * u + 14) * 0.66, 3.6, 0.85 * k);
        }
        gfx.light(x, y - 12, 175, c, 0.84 * k);
      },
    });
    later(0.26, () => {
      noLon(x, y, R, 'tho', v * mul, {
        noReact: true,
        stun: 0.52,
        knock: 120,
        cot: 145,
        rung: 10,
        khung: 0.05,
        dat: 'dat',
      });
    });
  },

  // 6. Băng Tâm Đoạn Tuyết Kinh (Thiên g=12, nhip): đứng yên khi >=2 quái gần -> gương băng vỡ; chậm/đóng băng +40%
  bang_tam_kinh(v) {
    const p = game.p;
    const list = foesIn(p.x, p.y, 125);
    if (p.moving || list.length < 2) {
      return false;
    }
    const chamLucRa = new Set<Foe>(list.filter((e) => e.slow > 0 || e.frozen > 0));
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    const c = color('bang');
    const R = 86;
    const L = 0.82;
    playSound('freeze', 0.72, 0.58);
    haSangCanh(1.0);
    dauDat(cx, cy, R, 'bang', 'bang', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.14, 0.16);
        veAnhDac(OAnh.BANG_NO, 'bang', cx, cy - 10, 68 * quaDa(clamp(u * 3.2, 0, 1)), 0.92 * k, {
          rot: this.t * 1.4,
          tuoi: tuoi(this.t, L, 0.24),
          nhuom: 0.08,
          sang: 1.3,
          nen: 0.48,
        });
        gfx.light(cx, cy - 10, 175, c, 0.84 * k);
      },
      end() {
        for (const e of foesIn(cx, cy, R + 6)) {
          hurt(e, v * (chamLucRa.has(e) ? 1.4 : 1), 'bang', { stun: 0.45 });
          e.slow = Math.max(e.slow, 3.2);
        }
        noLon(cx, cy, R, 'bang', 0.25, { noReact: true, nut: false, cot: 145, anh: OAnh.BANG_NO, dat: 'bang' });
      },
    });
  },

  // 7. Kinh Lôi Chấn Hải Điển (Thiên g=13, bao): bạo kích tầm 30..110 -> sét 5 nhánh; có ấn/trạng thái nhảy thêm 2 con
  tinh_loi_dien(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e) {
      return false;
    }
    const d = dist(p, e);
    if (d < 30 || d > 110) {
      return false;
    }
    const bonus = coAnHoacTrangThai(e);
    const { x, y } = e;
    const c = color('loi');
    const L = 0.7;
    playSound('magic_hit', 0.95, 0.58);
    haSangCanh(0.95);
    const dinh = Array.from({ length: 5 }, (_, i) => vongTron(x, y, 58, i, 5, 0));
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        setCoNhanh(x, y - 165, x, y - 8, u, 'loi', { day: 2.8, seed: 0.23, alpha: k });
        for (let i = 0; i < 5; i++) {
          const [dx, dy] = dinh[i];
          setCoNhanh(x, y - 10, dx, dy - 8, u, 'loi', { day: 1.6, seed: 0.15 + i * 0.17, alpha: 0.88 * k });
        }
        gfx.light(x, y - 14, 175, c, 0.88 * k);
      },
      end() {
        noLon(x, y, 66, 'loi', v, {
          noReact: true,
          stun: 0.4,
          cot: 165,
          rung: 9,
          khung: 0.05,
          anh: OAnh.SET_TIM,
          nhuomAnh: 0.1,
          dat: 'nut',
        });
        if (!bonus) {
          return;
        }
        near({ x, y }, 145, 4)
          .filter((f) => f !== e)
          .slice(0, 2)
          .forEach((f, idx) => {
            later(0.08 * (idx + 1), () => {
              if (f.dead) {
                return;
              }
              if (net.bat()) {
                addFx({
                  l: 0.3,
                  draw() {
                    setCoNhanh(x, y - 12, f.x, f.y - 12, this.t / 0.3, 'loi', { day: 2.1, seed: idx * 0.31 });
                  },
                });
              } else {
                boltFx({ x, y }, f, c);
              }
              hurt(f, v * 0.55, 'loi', { stun: 0.3 });
              burstFx(f.x, f.y - 10, 22, 'loi', 0.95);
            });
          });
      },
    });
  },

  // 8. Truy Vân Đoạn Ảnh Kinh (Thiên g=13, luot): lướt sát quái cắt đôi vầng gió trăng khuyết; vừa né xuyên đòn địch nổ thêm 50%
  truy_van_phong_kinh(v, q) {
    const ne = vuaNeSat();
    const { x: x0, y: y0, a } = q;
    if (!ne && !foesIn(x0, y0, 68).length && !trongDai(x0, y0, a, 92, 44, 0).length) {
      return false;
    }
    const c = color('phong');
    const L = 0.78;
    playSound('swing', 1.15, 0.58);
    haSangCanh(0.95);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.28);
        luoiTrangKhuyet(x0 + Math.cos(a) * 28, y0 - 12 + Math.sin(a) * 28, 76, a - 0.32, u, 'phong', {
          cung: 2.6,
          day: 1.9,
          alpha: k,
        });
        if (u > 0.24) {
          luoiTrangKhuyet(x0 + Math.cos(a) * 44, y0 - 12 + Math.sin(a) * 44, 84, a + 0.32, (u - 0.24) / 0.76, 'phong', {
            lat: -1,
            cung: 2.6,
            day: 2.1,
            alpha: k,
          });
        }
        gfx.light(x0 + Math.cos(a) * 38, y0 - 10 + Math.sin(a) * 38, 170, c, 0.85 * k);
      },
    });
    const quet = (luc: number, stun: number) => {
      const da = new Set<Foe>();
      for (const e of [...trongDai(x0 - Math.cos(a) * 16, y0 - Math.sin(a) * 16, a, 124, 58, 0), ...foesIn(x0, y0, 62)]) {
        if (!da.has(e)) {
          da.add(e);
          hurt(e, luc, 'phong', { a, knockback: 60, stun });
          burstFx(e.x, e.y - 10, 20, 'phong', 0.95);
        }
      }
      shakeScreen(7);
      playSound('slash', 1.25, 0.48);
    };
    later(0.22, () => quet(v, 0.24));
    if (ne) {
      later(0.5, () => {
        quet(v * 0.5, 0.2);
        ringFx(x0 + Math.cos(a) * 36, y0 + Math.sin(a) * 36, 74, c, 0.35, 0);
      });
    }
  },
};
