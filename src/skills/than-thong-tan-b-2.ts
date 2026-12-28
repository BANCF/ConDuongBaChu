// Thần thông 8 công pháp mới đợt 2 (2 Thiên cuối và 6 Linh cấp, T91, docs/97): đều có điều kiện kích và thưởng chơi khéo.
import type { Foe } from '../types';
import { burstFx, noTrung, ringFx } from '../combat/fx';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { clamp, dist } from '../core/math';
import { game, napLinh } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { dauDat, giang, hien, noLon, quaDa, tuoi, veAnhDac, veBinh, vongTron } from './dai-chieu';
import { foesIn } from './shared';
import { luoiTrangKhuyet, netThuyMac, tanTro, tuSauLung } from './sach-tan-chung';
import { aim, area, color, hurt, near, type PowerCtx } from './than-thong-chung';
import { veThanhTieuLoiDien, type DiemSet } from './than-thong-linh-ve';
import { veHanTuyNguyetDien, veKimOHuyDien } from './than-thong-linh-ve-2';
import { coAnHoacTrangThai, vuaNeSat } from './than-thong-tan-dia';
import { trongDai } from './tran-phai-chung';

export const TAN_B_POWER_2: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 9. Thiên Mộc Khai Hoa Điển (Thiên g=15, ha): hạ quái khi còn địch gần -> cổ mộc nở gai hút máu; chậm/ấn +45%
  thien_moc_sinh_dien(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const list = near({ x, y }, 140, 6).filter((f) => f !== q.e);
    if (!list.length) {
      return false;
    }
    const coLucRa = new Set<Foe>(list.filter((f) => f.slow > 0 || !!f.mark));
    const c = color('moc');
    const R = 88;
    const L = 0.86;
    playSound('chop', 0.85, 0.58);
    haSangCanh(1.1);
    dauDat(x, y, R, 'moc', 'nut', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.2);
        veAnhDac(OAnh.SEN, 'moc', x, y - 10, 68 * quaDa(clamp(u * 3.4, 0, 1)), 0.92 * k, {
          rot: this.t * 1.4,
          nhuom: 0.22,
          sang: 1.24,
          nen: 0.46,
        });
        gfx.light(x, y - 10, 180, c, 0.84 * k);
      },
      end() {
        for (const f of foesIn(x, y, R + 12)) {
          hurt(f, v * (coLucRa.has(f) ? 1.45 : 1), 'moc', { stun: 0.4, lifesteal: 0.08 });
          f.slow = Math.max(f.slow, 3);
        }
        noLon(x, y, R, 'moc', 0.25, { noReact: true, nut: false, cot: 155, anh: OAnh.LOC_LA });
      },
    });
  },

  // 10. Trầm Nhạc Khai Thiên Kinh (Thiên g=15, ket): dồn >=2 quái trước mặt -> đỉnh núi rơi choáng; còn khiên/dưới 65% máu +45%
  tram_nhac_tho_kinh(v, q) {
    const p = game.p;
    const T = aim(q.a, 80);
    const list = near(T, 95, 6);
    if (list.length < 2) {
      return false;
    }
    const mul = p.shieldHp > 0 || p.hp < p.max * 0.65 ? 1.45 : 1;
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    playSound('magic_cast', 0.55, 0.6);
    haSangCanh(1.15);
    giang(
      cx,
      cy,
      82,
      'tho',
      { t: 0.38, h: 112 },
      (X, Y, k, u) => {
        veAnhDac(OAnh.NUI, 'tho', X, Y - 20, (66 + 16 * u) * quaDa(clamp(u * 3, 0, 1)), k, {
          nhuom: 0.08,
          sang: 1.3,
          nen: 0.58,
        });
      },
      () => {
        noLon(cx, cy, 86, 'tho', v * mul, {
          noReact: true,
          stun: 0.65,
          cot: 175,
          rung: 12,
          khung: 0.06,
          dat: 'dat',
          anh: OAnh.NUI,
          nhuomAnh: 0.06,
        });
      },
    );
  },

  // 11. Kim Ô Diệu Thiên Điển (Linh g=16, chieu, T121): chim lửa ba chân dang cánh bay chéo qua sân từ một góc, kéo dải lửa, quái cháy theo vệt
  kim_o_huy_dien(v, q) {
    const p = game.p;
    const T = aim(q.a, 82);
    const list = near(T, 96, 6);
    if (list.length < 2) {
      return false;
    }
    const mul = p.link >= 1 ? 1.45 : 1;
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    playSound('fireball', 0.62, 0.65);
    veKimOHuyDien(cx, cy, q.a, 0.34, () => {
      const trung = foesIn(cx, cy, 90);
      area(cx, cy, 90, v * mul, 'hoa', { stun: 0.55 });
      for (const e of trung) {
        e.burn = Math.max(e.burn, 4);
        noTrung(e, 14, 'hoa', 0.85);
      }
      shakeScreen(11);
      game.stop = Math.max(game.stop ?? 0, 0.06);
      playSound('explosion', 0.82, 0.58);
      return trung;
    });
  },

  // 12. Bạch Đế Liệt Tinh Kinh (Linh g=17, danh every=8): đứng yên 8 đòn -> 5 cự kiếm thủy mặc chém xuyên; sau lưng/có ấn +45%
  bach_de_kim_kinh(v, q) {
    const p = game.p;
    if (p.moving || !foesIn(p.x, p.y, 130).length) {
      return false;
    }
    const kheoLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && (tuSauLung(e) || coAnHoacTrangThai(e))));
    const T = aim(q.a, 82);
    const { x, y } = T;
    const a = q.a;
    const c = color('kim');
    const L = 0.88;
    const goc = Array.from({ length: 5 }, (_, i) => vongTron(x, y, 56, i, 5, a));
    playSound('slash', 0.55, 0.65);
    haSangCanh(1.2);
    dauDat(x, y, 82, 'kim', 'nut', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.28);
        netThuyMac(x, y - 14, 88 * quaDa(clamp(u * 3.2, 0, 1)), a, u, 'kim', { cung: 2.75, day: 2.1, alpha: k });
        for (let i = 0; i < 5; i++) {
          const [kx, ky] = goc[i];
          veBinh('kiem', 'kim', kx, ky - 22, Math.PI / 2, 68 * quaDa(clamp((u - i * 0.05) * 3.5, 0, 1)), 0.94 * k, 1.65);
        }
        gfx.light(x, y - 12, 195, c, 0.88 * k);
      },
    });
    later(0.28, () => {
      for (const e of foesIn(x, y, 86)) {
        hurt(e, v * (kheoLucRa.has(e) ? 1.45 : 1), 'kim', { a, stun: 0.48 });
        e.sunder = Math.max(e.sunder, 4);
        burstFx(e.x, e.y - 10, 24, 'kim', 1);
      }
      tanTro(x, y - 10, 'kim', 18, 125);
      shakeScreen(11);
      playSound('explosion', 0.9, 0.58);
    });
  },

  // 13. Hàn Tủy Vọng Nguyệt Điển (Linh g=17, biDanh, T121): vầng trăng lớn mờ sau lưng, sương bò đất nở 6 cánh hoa băng, quái đóng băng tại chỗ rồi vỡ
  han_tuy_nguyet_dien(v) {
    const p = game.p;
    if (p.moving && foesIn(p.x, p.y, 82).length < 2) {
      return false;
    }
    const yeu = p.hp < p.max * 0.6;
    const mul = yeu ? 1.45 : 1;
    addShield(p.max * 0.18 * mul, 6);
    const { x, y } = p;
    const R = 92;
    playSound('freeze', 0.62, 0.64);
    veHanTuyNguyetDien(x, y, R, 0.38, () => {
      const trung = foesIn(x, y, R);
      area(x, y, R, v * mul, 'bang', { stun: 0.6, knockback: 120 });
      for (const e of trung) {
        e.slow = Math.max(e.slow, 3.5);
        e.frozen = Math.max(e.frozen ?? 0, e.k == 'boss' ? 0.5 : 1.2);
        noTrung(e, 13, 'bang', 0.85);
      }
      shakeScreen(9);
      game.stop = Math.max(game.stop ?? 0, 0.06);
      playSound('freeze', 0.85, 0.58);
      return trung;
    });
  },

  // 14. Thương Hải Quy Lưu Kinh (Linh g=18, nhip): đứng yên khi >=2 quái gần -> xoáy triều nổ và hồi 8% khí; chậm/ấn +40%
  thuong_hai_thuy_kinh(v) {
    const p = game.p;
    const list = foesIn(p.x, p.y, 130);
    if (p.moving || list.length < 2) {
      return false;
    }
    const coLucRa = new Set<Foe>(list.filter((e) => e.slow > 0 || !!e.mark));
    const cx = list.reduce((s, e) => s + e.x, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y, 0) / list.length;
    const c = color('thuy');
    const R = 94;
    const L = 0.86;
    playSound('portal', 0.65, 0.64);
    haSangCanh(1.22);
    dauDat(cx, cy, R, 'thuy', 'nuoc', 1.55);
    for (const e of list) {
      if (e.k != 'boss' && e.k != 'coc') {
        e.pull = { x: cx, y: cy, t: 0.4 };
      }
    }
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.14, 0.16);
        veAnhDac(OAnh.HO_DEN, 'thuy', cx, cy - 8, 66 * quaDa(clamp(u * 3.2, 0, 1)), 0.88 * k, {
          det: 0.68,
          rot: -this.t * 3.8,
          nhuom: 0.24,
          sang: 1.3,
          nen: 0.5,
        });
        if (net.bat()) {
          net.song(cx, cy, R * (1 - u * 0.55), u, { el: 'thuy', el2: 'trang', manh: 1.3, alpha: k });
        } else {
          gfx.ring(1, c, cx, cy, R * (1 - u * 0.5), R * 0.66 * (1 - u * 0.5), 3.4, 0.85 * k);
        }
        gfx.light(cx, cy - 10, 195, c, 0.86 * k);
      },
      end() {
        napLinh(p.mpMax * 0.08);
        for (const e of foesIn(cx, cy, R + 8)) {
          hurt(e, v * (coLucRa.has(e) ? 1.4 : 1), 'thuy', { stun: 0.55 });
          e.slow = Math.max(e.slow, 3.2);
        }
        noLon(cx, cy, R, 'thuy', 0.25, { noReact: true, nut: false, cot: 205, dat: 'nuoc', anh: OAnh.SONG_THAN });
      },
    });
  },

  // 15. Thanh Tiêu Kiếp Lôi Điển (Linh g=19, ha, T121): xoáy mây đen tím trên cao, sét phân nhánh giáng lần lượt vào từng quái, tia cuối to nhất, đất còn vết cháy hình nhánh
  thanh_tieu_loi_dien(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const list = near({ x, y }, 145, 6).filter((f) => f !== q.e);
    if (!list.length) {
      return false;
    }
    const coLucRa = new Set<Foe>(list.filter((f) => f.stun > 0 || !!f.mark));
    const R = 98;
    const trongTam = foesIn(x, y, R + 10);
    // Xếp thứ tự theo vòng cung rồi đẩy con gần tâm (x, y) nhất xuống cuối làm tia cuối to nhất
    const sap = [...(trongTam.length ? trongTam : list.slice(0, 5))].sort((a, b) => dist(b, { x, y }) - dist(a, { x, y }));
    const daDanh = new Set<Foe>();
    const diem: DiemSet[] = sap.map((e, idx) => ({
      x: e.x,
      y: e.y,
      onHit() {
        if (!e.dead && trongTam.includes(e) && !daDanh.has(e)) {
          daDanh.add(e);
          hurt(e, v * (coLucRa.has(e) ? 1.45 : 1), 'loi', { stun: 0.6 });
          noTrung(e, 14, 'loi', 0.85);
        }
        playSound('magic_hit', idx === sap.length - 1 ? 0.58 : 1.05 + idx * 0.08, idx === sap.length - 1 ? 0.68 : 0.36);
        shakeScreen(idx === sap.length - 1 ? 11 : 4);
      },
    }));
    // Nếu bầy ít hơn 3 con vẫn thêm 2 tia mồi quanh tâm trước tia cuối để thấy rõ nhịp giáng lần lượt
    if (diem.length < 3) {
      const cuoi = diem.pop()!;
      for (let i = 0; i < 2; i++) {
        const g = (i === 0 ? -0.8 : 0.8) + 0.3;
        diem.push({ x: x + Math.cos(g) * 44, y: y + Math.sin(g) * 26 });
      }
      diem.push(cuoi);
    }
    const mx = diem.reduce((s, d) => s + d.x, 0) / diem.length;
    const my = diem.reduce((s, d) => s + d.y, 0) / diem.length;
    playSound('portal', 0.48, 0.55);
    veThanhTieuLoiDien(mx, Math.min(my, game.p.y) - 96, diem, 0.32, () => {
      // Bảo đảm mọi quái trong tầm R + 10 đều nhận đủ sát thương dù vừa bước vào, cộng đợt dư chấn 0,25 như cũ
      for (const e of foesIn(x, y, R + 10)) {
        if (!daDanh.has(e)) {
          daDanh.add(e);
          hurt(e, v * (coLucRa.has(e) ? 1.45 : 1), 'loi', { stun: 0.6 });
          noTrung(e, 14, 'loi', 0.85);
        }
      }
      area(x, y, R, 0.25, 'loi');
      game.stop = Math.max(game.stop ?? 0, 0.06);
      playSound('explosion', 0.8, 0.55);
    });
  },

  // 16. Vô Nhai Ngự Phong Kinh (Linh g=19, luot): lướt sát quái mở đôi vòi rồng cắt chéo; vừa né xuyên đòn địch bạo kích +50%
  vo_nhai_phong_kinh(v, q) {
    const ne = vuaNeSat();
    const { x: x0, y: y0, a } = q;
    if (!ne && !foesIn(x0, y0, 70).length && !trongDai(x0, y0, a, 94, 46, 0).length) {
      return false;
    }
    const T = aim(a, 68);
    const c = color('phong');
    const L = 0.96;
    playSound('slash', 0.5, 0.68);
    haSangCanh(1.25);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.3);
        const nx = -Math.sin(a);
        const ny = Math.cos(a);
        for (const s of [-1, 1]) {
          const rx = T.x + nx * s * 32 * (1 - u * 0.6);
          const ry = T.y + ny * s * 22 * (1 - u * 0.6);
          if (net.bat()) {
            net.cot(rx, ry + 4, 28, 125 * k, u, { el: 'phong', el2: 'trang', manh: 1.35, alpha: 0.9 * k });
          } else {
            gfx.ring(1, c, rx, ry - 12, 26, 18, 3.4, 0.85 * k);
          }
        }
        luoiTrangKhuyet(T.x, T.y - 12, 92, a - 0.5, u, 'phong', { cung: 2.7, day: 2.1, alpha: k });
        if (u > 0.38) {
          luoiTrangKhuyet(T.x, T.y - 12, 96, a + 0.5, (u - 0.38) / 0.62, 'phong', {
            el2: 'trang',
            lat: -1,
            cung: 2.7,
            day: 2.3,
            alpha: k,
          });
        }
        gfx.light(T.x, T.y - 12, 200, c, 0.88 * k);
      },
    });
    const danh = (luc: number, bao: boolean) => {
      const da = new Set<Foe>();
      for (const e of [...foesIn(T.x, T.y, 86), ...foesIn(x0, y0, 64)]) {
        if (!da.has(e)) {
          da.add(e);
          hurt(e, luc, 'phong', { a, crit: bao ? 1 : 0, stun: bao ? 0.55 : 0.25, knockback: 70 });
          burstFx(e.x, e.y - 10, 24, 'phong', 1);
        }
      }
      shakeScreen(bao ? 12 : 7);
      playSound('slash', bao ? 0.55 : 0.9, 0.6);
    };
    later(0.18, () => danh(v * 0.45, false));
    later(0.48, () => {
      if (ne) {
        screenFlash('#d8fff0', net.bat() ? 0.18 : 0.1);
      }
      danh(v * 0.55 * (ne ? 1.5 : 1), ne);
      dauDat(T.x, T.y, 78, 'phong', 'nut', 1.45);
      ringFx(T.x, T.y, 82, c, 0.4, 0);
    });
  },
};
