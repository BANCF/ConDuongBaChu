// Thần thông hai thức Mẻ 2 (8 công pháp Linh cấp Hạ và Trung phẩm g=16..17, T110): mỗi vật một dáng riêng.
import type { Foe } from '../types';
import { burstFx, ringFx } from '../combat/fx';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game, napLinh } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { bay, bongMem, dauDat, hien, noLon, quaDa, tuoi, veAnh, veAnhDac, veBinh, veThu, vongTron } from './dai-chieu';
import { cotTuDinh, luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { aim, color, near, type PowerCtx } from './than-thong-chung';
import { danhHt, datVatHaiThuc, diemLech, hoiMauHt, khienHt, vungHt } from './than-thong-hai-thuc';
import { trongDai } from './tran-phai-chung';

export const TAN_C_POWER_2: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 9. Thiên Qua Sát Trận Điển (Linh g=16, kim, danh every=7, đổi vũ khí cạnh giá kích)
  thien_qua_sat_dien(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 170).length) {
      return false;
    }
    const T = aim(q.a, 72);
    const c = color('kim');
    playSound('slash', 0.78, 0.56);
    dauDat(T.x, T.y, 64, 'kim', 'nut', 1.35);
    // Thức 1 (45%): ném đôi thương kích cắm chéo cắt giáp
    addFx({
      l: 0.44,
      draw() {
        const u = this.t / 0.44;
        const k = hien(this.t, 0.44, 0.08, 0.22);
        veBinh('thuong', 'kim', T.x - 10, T.y - 26 + u * 8, Math.PI / 2 - 0.36, 68, 0.92 * k, 1.5);
        veBinh('thuong', 'kim', T.x + 10, T.y - 26 + u * 8, Math.PI / 2 + 0.36, 68, 0.92 * k, 1.5);
      },
    });
    for (const e of vungHt(T.x, T.y, 74, v * 0.45, 'kim', { stun: 0.22 })) {
      e.sunder = Math.max(e.sunder, 3);
      burstFx(e.x, e.y - 10, 20, 'kim', 0.92);
    }
    shakeScreen(6);

    // Đặt giá binh khí cắm chéo đôi thương kích vàng sống 4,5 giây
    datVatHaiThuc({
      id: 'thien_qua_sat_dien',
      x: T.x,
      y: T.y,
      r: 32,
      l: 4.5,
      el: 'kim',
      viec: 'doi_vu_khi',
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 24, 0.45 * k, 0.54);
        veBinh('thuong', 'kim', vat.x - 8, vat.y - 20, Math.PI / 2 - 0.38, 46 + nhip * 4, 0.94 * k, 1.35);
        veBinh('thuong', 'kim', vat.x + 8, vat.y - 20, Math.PI / 2 + 0.38, 46 + nhip * 4, 0.94 * k, 1.35);
        gfx.line(1, '#fff0b2', vat.x - 14, vat.y - 34, vat.x + 14, vat.y - 34, 2, (0.65 + 0.35 * nhip) * k);
      },
      bung(vat) {
        const L = 0.88;
        playSound('slash', 0.48, 0.68);
        haSangCanh(1.05);
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.3);
            const pop = quaDa(clamp(u * 3.4, 0, 1));
            const rot = this.t * 7.5;
            netThuyMac(vat.x, vat.y - 12, 92 * pop, rot, u, 'kim', { cung: 3.1, day: 1.45, alpha: 0.82 * k });
            luoiTrangKhuyet(vat.x, vat.y - 12, 86 * pop, rot + Math.PI, u, 'kim', {
              el2: 'tho',
              lat: -1,
              cung: 2.8,
              day: 1.35,
              alpha: 0.82 * k,
            });
            for (const s of [-1, 1]) {
              const z = rot + (s > 0 ? 0 : Math.PI);
              veBinh(
                'thuong',
                'kim',
                vat.x + Math.cos(z) * 44,
                vat.y - 12 + Math.sin(z) * 30,
                z + Math.PI / 2,
                64,
                0.92 * k,
                1.6,
              );
            }
            gfx.light(vat.x, vat.y - 12, 195, c, 0.55 * k);
          },
        });
        for (const e of vungHt(vat.x, vat.y, 98, v * 0.55, 'kim', { stun: 0.42, knockback: 75 })) {
          e.sunder = Math.max(e.sunder, 4.5);
          burstFx(e.x, e.y - 10, 12, 'kim', 0.98);
        }
        tanTro(vat.x, vat.y - 12, 'kim', 20, 130);
        dauDat(vat.x, vat.y, 84, 'kim', 'nut', 1.4);
        shakeScreen(11);
      },
    });
  },

  // 10. Thủy Kính Huyền Ba Kinh (Linh g=16, thuy, bao, tung chiêu qua gương nước)
  thuy_kinh_huyen_kinh(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e || dist(p, e) > 140) {
      return false;
    }
    const { x, y } = e;
    const c = color('thuy');
    playSound('magic_cast', 1.12, 0.54);
    dauDat(x, y, 60, 'thuy', 'nuoc', 1.35);
    // Thức 1 (45%): mở gương nước đập sóng bạo kích
    for (const f of vungHt(x, y, 70, v * 0.45, 'thuy', { stun: 0.2 })) {
      f.slow = Math.max(f.slow, 2.2);
    }
    addFx({
      l: 0.44,
      draw() {
        const u = this.t / 0.44;
        const k = 1 - u;
        if (net.bat()) {
          net.song(x, y, 20 + 54 * u, u, { el: 'thuy', el2: 'trang', manh: 1.25, alpha: 0.9 * k });
        } else {
          gfx.ring(1, c, x, y, 20 + 54 * u, (20 + 54 * u) * 0.68, 2.6, 0.85 * k);
        }
      },
    });
    shakeScreen(6);

    // Đặt tấm gương nước tròn dựng đứng sống 4,5 giây
    datVatHaiThuc({
      id: 'thuy_kinh_huyen_kinh',
      x,
      y,
      r: 32,
      l: 4.5,
      el: 'thuy',
      viec: 'chieu_qua',
      ve(vat, k, nhip) {
        const yK = vat.y - 24;
        bongMem(vat.x, vat.y + 3, 20, 0.4 * k, 0.5);
        // chân đỡ mảnh và khung gương tròn thẳng đứng có mặt trăng gợn sóng
        gfx.line(1, '#305474', vat.x, vat.y + 1, vat.x, yK + 14, 4, 0.88 * k);
        gfx.ell(1, '#103456', vat.x, yK, 15, 17, 0.78 * k);
        gfx.ring(1, '#d8f6ff', vat.x, yK, 16 + nhip * 2, 18 + nhip * 2, 2.4, 0.92 * k);
        veAnh(OAnh.TRANG, 'thuy', vat.x, yK, 16 + nhip * 2, 0.78 * k, {
          rot: vat.t * 0.8,
          nhuom: 0.24,
          sang: 1.26,
          nen: 0,
        });
      },
      bung(vat) {
        const dir = game.p.aim;
        napLinh(game.p.mpMax * 0.08);
        playSound('portal', 0.78, 0.62);
        haSangCanh(1.0);
        // phản chiếu thành ba luồng thủy kích dài cày thẳng qua trận
        const goc = [-0.3, 0, 0.3];
        const da = new Set<Foe>();
        for (const dg of goc) {
          const z = dir + dg;
          for (const f of trongDai(vat.x - Math.cos(z) * 18, vat.y - Math.sin(z) * 18, z, 195, 34, 0)) {
            if (!da.has(f)) {
              da.add(f);
              danhHt(f, v * 0.55, 'thuy', { a: z, stun: 0.36, knockback: 75 });
              f.slow = Math.max(f.slow, 3.5);
              burstFx(f.x, f.y - 10, 22, 'thuy', 0.95);
            }
          }
          bay(
            0.52,
            (u) => [vat.x + Math.cos(z) * 175 * u, vat.y + Math.sin(z) * 175 * u, z],
            24,
            0.01,
            'thuy',
            { noReact: true, toiDa: 1 },
            (X, Y, r, k) => {
              if (net.bat()) {
                net.tia(X - Math.cos(r) * 38, Y - 12 - Math.sin(r) * 38, 46, 16, r, 0.24, {
                  el: dg == 0 ? 'trang' : 'thuy',
                  el2: 'thuy',
                  alpha: 0.92 * k,
                });
              } else {
                gfx.line(1, c, X - Math.cos(r) * 32, Y - 12 - Math.sin(r) * 32, X, Y - 12, 4.5, 0.88 * k);
              }
            },
          );
        }
        // cũng đảm bảo quái đứng ngay quanh gương chịu sát thương nếu hướng lệch
        for (const f of foesIn(vat.x, vat.y, 76)) {
          if (!da.has(f)) {
            da.add(f);
            danhHt(f, v * 0.55, 'thuy', { stun: 0.36 });
            f.slow = Math.max(f.slow, 3.5);
          }
        }
        addFx({
          l: 0.64,
          draw() {
            const u = this.t / 0.64;
            veAnhDac(OAnh.SONG_THAN, 'thuy', vat.x, vat.y - 18, 72 * quaDa(clamp(u * 3.5, 0, 1)), (1 - u) * 0.92, {
              rot: dir * 0.2,
              nhuom: 0.1,
              sang: 1.3,
              nen: 0.42,
            });
          },
        });
        dauDat(vat.x, vat.y, 78, 'thuy', 'nuoc', 1.4);
        shakeScreen(10);
      },
    });
  },

  // 11. Cổ Tháp Trấn Nguyên Kinh (Linh g=16, tho, biDanh, đứng trong vòng tháp 1,1s)
  co_thap_tran_kinh(v) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 155).length) {
      return false;
    }
    const { x, y } = p;
    const c = color('tho');
    khienHt(0.12, 5.5);
    playSound('parry', 0.6, 0.58);
    // Thức 1 (45%): dựng thạch tháp đẩy lùi quái gần
    vungHt(x, y, 78, v * 0.45, 'tho', { knockback: 95, stun: 0.25 });
    dauDat(x, y, 68, 'tho', 'dat', 1.4);
    ringFx(x, y, 74, c, 0.4, 0);
    shakeScreen(7);

    // Đặt tháp đá ba tầng chạm phù văn sống 4,5 giây
    datVatHaiThuc({
      id: 'co_thap_tran_kinh',
      x,
      y,
      r: 40,
      l: 4.5,
      el: 'tho',
      viec: 'dung_trong',
      can: 1.1,
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 24, 0.48 * k, 0.54);
        // ba tầng đá thu nhỏ dần lên chóp kèm phù vàng sáng dần theo tiến độ
        const tang: [w: number, h: number, dy: number][] = [
          [19, 10, -6],
          [14, 9, -18],
          [9, 8, -29],
        ];
        for (const [w, h, dy] of tang) {
          gfx.line(1, '#3b2b18', vat.x - w, vat.y + dy, vat.x + w, vat.y + dy, h, 0.92 * k);
          gfx.line(
            1,
            '#f2cf7e',
            vat.x - w * 0.85,
            vat.y + dy - 2,
            vat.x + w * 0.85,
            vat.y + dy - 2,
            2,
            (0.55 + 0.45 * Math.max(nhip, vat.tienDo)) * k,
          );
        }
        gfx.line(1, '#fff0b2', vat.x, vat.y - 34, vat.x, vat.y - 44 - vat.tienDo * 6, 3, 0.92 * k);
      },
      bung(vat) {
        playSound('explosion', 0.68, 0.64);
        haSangCanh(1.05);
        for (let i = 0; i < 2; i++) {
          later(i * 0.22, () => {
            const R = i ? 98 : 78;
            vungHt(vat.x, vat.y, R, (v * 0.55) / 2, 'tho', { stun: i ? 0.55 : 0.24, knockback: 100 });
            addFx({
              l: 0.54,
              draw() {
                const u = this.t / 0.54;
                const k = 1 - u;
                if (net.bat()) {
                  net.song(vat.x, vat.y, 20 + R * u, u, { el: 'tho', el2: 'kim', manh: 1.35, alpha: 0.92 * k });
                } else {
                  gfx.ring(1, c, vat.x, vat.y, 20 + R * u, (20 + R * u) * 0.68, 3.2, 0.88 * k);
                }
                if (i == 1) {
                  veAnhDac(OAnh.NUI, 'tho', vat.x, vat.y - 22, 74 * quaDa(clamp(u * 3.5, 0, 1)), 0.92 * k, {
                    nhuom: 0.06,
                    sang: 1.28,
                    nen: 0.52,
                  });
                }
              },
            });
            dauDat(vat.x, vat.y, R * 0.9, 'tho', 'dat', 1.45);
            shakeScreen(i ? 12 : 7);
          });
        }
        tanTro(vat.x, vat.y - 10, 'tho', 20, 130);
      },
    });
  },

  // 12. Phong Kỳ Đoạn Vân Quyết (Linh g=16, phong, luot, lướt xuyên qua cờ gió)
  phong_ky_doan_quyet(v, q) {
    const { x, y, a } = q;
    if (!foesIn(x, y, 145).length) {
      return false;
    }
    const c = color('phong');
    playSound('swing', 1.1, 0.55);
    // Thức 1 (45%): cắm cờ gió cắt luồng khí quanh bước lướt
    addFx({
      l: 0.44,
      draw() {
        const u = this.t / 0.44;
        luoiTrangKhuyet(x, y - 12, 64, a, u, 'phong', { cung: 2.5, day: 1.7, alpha: 1 - u });
      },
    });
    vungHt(x, y, 74, v * 0.45, 'phong', { a, knockback: 60 });
    shakeScreen(6);

    // Đặt ngọn cờ lệnh lụa gió phấp phới sống 4 giây
    datVatHaiThuc({
      id: 'phong_ky_doan_quyet',
      x,
      y,
      r: 32,
      l: 4,
      el: 'phong',
      viec: 'luot_qua',
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 18, 0.36 * k, 0.5);
        // cán cờ đứng và dải lụa gió uốn lượn 3 khúc
        gfx.line(1, '#3b4a42', vat.x, vat.y + 2, vat.x, vat.y - 44, 3.2, 0.92 * k);
        gfx.line(1, '#d8fff0', vat.x, vat.y - 44, vat.x, vat.y - 49, 2.5, 0.95 * k);
        let px = vat.x;
        let py = vat.y - 40;
        for (let i = 1; i <= 3; i++) {
          const nx = vat.x + i * 10;
          const ny = vat.y - 40 + Math.sin(vat.t * 9 - i * 1.1) * (4 + i * 1.4);
          gfx.line(1, i % 2 ? c : '#d8fff0', px, py, nx, ny, 7 - i * 1.4, (0.78 + 0.22 * nhip) * k);
          px = nx;
          py = ny;
        }
      },
      bung(vat) {
        const dir = game.p.dash?.a ?? game.p.aim;
        const nx = -Math.sin(dir);
        const ny = Math.cos(dir);
        const L = 0.88;
        playSound('slash', 0.55, 0.66);
        haSangCanh(1.0);
        for (const e of foesIn(vat.x + Math.cos(dir) * 44, vat.y + Math.sin(dir) * 44, 102)) {
          if (e.k != 'boss' && e.k != 'coc') {
            e.pull = { x: vat.x + Math.cos(dir) * 42, y: vat.y + Math.sin(dir) * 42, t: 0.35 };
          }
        }
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.3);
            const cx = vat.x + Math.cos(dir) * (16 + 68 * u);
            const cy = vat.y + Math.sin(dir) * (16 + 68 * u);
            for (const s of [-1, 1]) {
              const rx = cx + nx * s * 28 * (1 - u * 0.45);
              const ry = cy + ny * s * 20 * (1 - u * 0.45);
              if (net.bat()) {
                net.cot(rx, ry + 4, 24, 112 * k, u, { el: 'phong', el2: 'trang', manh: 1.32, alpha: 0.9 * k });
              } else {
                gfx.ring(1, c, rx, ry - 12, 22, 16, 3, 0.85 * k);
              }
            }
            luoiTrangKhuyet(cx, cy - 12, 88, dir, u, 'phong', { el2: 'thuy', cung: 2.75, day: 1.45, alpha: 0.82 * k });
            gfx.light(cx, cy - 10, 190, c, 0.55 * k);
          },
        });
        const da = new Set<Foe>();
        for (const e of [
          ...trongDai(vat.x - Math.cos(dir) * 16, vat.y - Math.sin(dir) * 16, dir, 145, 58, 0),
          ...foesIn(vat.x, vat.y, 82),
        ]) {
          if (!da.has(e)) {
            da.add(e);
            danhHt(e, v * 0.55, 'phong', { a: dir, stun: 0.42, knockback: 75 });
            burstFx(e.x, e.y - 10, 12, 'phong', 0.96);
          }
        }
        tanTro(vat.x + Math.cos(dir) * 40, vat.y - 10 + Math.sin(dir) * 40, 'phong', 20, 130);
        dauDat(vat.x + Math.cos(dir) * 40, vat.y + Math.sin(dir) * 40, 76, 'phong', 'nut', 1.35);
        shakeScreen(10);
      },
    });
  },

  // 13. Cổ Thụ Linh Căn Kinh (Linh g=17, moc, nhip, dụ quái vào tán cây linh)
  co_thu_linh_can_kinh(v) {
    const p = game.p;
    const gan = near(p, 145, 4);
    if (!gan.length) {
      return false;
    }
    const T = { x: gan[0].x, y: gan[0].y };
    const c = color('moc');
    playSound('chop', 0.92, 0.54);
    // Thức 1 (45%): bật gai mộc quanh mục tiêu hiện tại
    for (const e of vungHt(T.x, T.y, 74, v * 0.45, 'moc', { stun: 0.22 })) {
      e.slow = Math.max(e.slow, 2);
    }
    ringFx(T.x, T.y, 68, c, 0.36, 0);
    dauDat(T.x, T.y, 62, 'moc', 'nut', 1.3);

    // Đặt cây linh non lệch ra để dụ quái vào tán
    const dat = diemLech(T.x, T.y, p.aim, 64);
    datVatHaiThuc({
      id: 'co_thu_linh_can_kinh',
      x: dat.x,
      y: dat.y,
      r: 40,
      l: 4.5,
      el: 'moc',
      viec: 'du_quai',
      can: 1,
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 26, 0.42 * k, 0.56);
        // bốn rễ mảnh lan mặt đất, thân gỗ và tán lá sáng nhịp thở
        for (let i = 0; i < 4; i++) {
          const z = (i * TAU) / 4 + 0.4;
          gfx.line(0, '#5a3a1e', vat.x, vat.y, vat.x + Math.cos(z) * 26, vat.y + Math.sin(z) * 18, 3, 0.88 * k);
        }
        gfx.line(1, '#4a2e16', vat.x, vat.y + 2, vat.x, vat.y - 26, 7, 0.94 * k);
        gfx.line(1, '#7a522a', vat.x - 1, vat.y, vat.x - 1, vat.y - 24, 3, 0.88 * k);
        veAnhDac(OAnh.LOC_LA, 'moc', vat.x, vat.y - 34, 28 + nhip * 4, 0.88 * k, {
          rot: Math.sin(vat.t * 2.5) * 0.16,
          nhuom: 0.24,
          sang: 1.2,
          nen: 0.28,
        });
      },
      bung(vat) {
        const L = 0.92;
        hoiMauHt(0.04);
        playSound('level_up', 1.15, 0.48);
        haSangCanh(1.05);
        const re = Array.from({ length: 6 }, (_, i) => vongTron(vat.x, vat.y, 76, i, 6, 0.3));
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.32);
            const pop = quaDa(clamp(u * 3.4, 0, 1));
            for (const [rx, ry] of re) {
              if (net.bat()) {
                net.cot(rx, ry + 3, 16, 62 * pop, u, { el: 'moc', el2: '#d8ff98', alpha: 0.9 * k });
              } else {
                gfx.line(1, c, rx, ry + 2, rx, ry - 48 * pop, 4.5, 0.86 * k);
              }
            }
            veAnhDac(OAnh.LOC_LA, 'moc', vat.x, vat.y - 20, 76 * pop, 0.9 * k, {
              rot: this.t * 2.1,
              nhuom: 0.22,
              sang: 1.24,
              nen: 0.36,
            });
            gfx.light(vat.x, vat.y - 14, 195, c, 0.85 * k);
          },
        });
        for (const e of vungHt(vat.x, vat.y, 98, v * 0.55, 'moc', { stun: 0.5 })) {
          e.slow = Math.max(e.slow, 3.5);
          burstFx(e.x, e.y - 10, 24, 'moc', 0.96);
        }
        tanTro(vat.x, vat.y - 12, 'moc', 20, 125);
        dauDat(vat.x, vat.y, 84, 'moc', 'nut', 1.45);
        shakeScreen(10);
      },
    });
  },

  // 14. Xích Đăng Phần Dã Điển (Linh g=17, hoa, ket, rời xa đèn lửa 100 bước)
  xich_dang_phan_dien(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 165).length) {
      return false;
    }
    const T = aim(q.a, 66);
    const c = color('hoa');
    playSound('fireball', 0.82, 0.56);
    dauDat(T.x, T.y, 62, 'hoa', 'chay', 1.35);
    // Thức 1 (45%): treo minh đăng nổ vòng lửa đốt
    for (const e of vungHt(T.x, T.y, 74, v * 0.45, 'hoa', { stun: 0.22 })) {
      e.burn = Math.max(e.burn, 3);
      burstFx(e.x, e.y - 10, 20, 'hoa', 0.92);
    }
    ringFx(T.x, T.y, 68, c, 0.36, 0);
    shakeScreen(6);

    // Đặt lồng đèn cổ lục giác treo lơ lửng sống 4 giây, rời xa 100 bước bung phượng lửa
    datVatHaiThuc({
      id: 'xich_dang_phan_dien',
      x: T.x,
      y: T.y,
      r: 30,
      l: 4,
      el: 'hoa',
      viec: 'roi_xa',
      can: 100,
      ve(vat, k, nhip) {
        const yD = vat.y - 28 - Math.sin(vat.t * 3.8) * 3.5;
        bongMem(vat.x, vat.y + 2, 18, 0.36 * k, 0.5);
        // dây lửa mảnh kéo về người khi đang lùi ra xa
        if (vat.tienDo > 0.25) {
          gfx.line(1, '#ff9848', vat.x, yD, game.p.x, game.p.y - 16, 1.4 + vat.tienDo * 1.4, 0.52 * k);
        }
        // khung lồng đèn lục giác và lõi mặt trời nhỏ bập bùng
        const dinh = Array.from({ length: 6 }, (_, i) => [
          vat.x + Math.cos((i * TAU) / 6 + Math.PI / 6) * 13,
          yD + Math.sin((i * TAU) / 6 + Math.PI / 6) * 15,
        ]);
        for (let i = 0; i < 6; i++) {
          const [ax, ay] = dinh[i];
          const [bx, by] = dinh[(i + 1) % 6];
          gfx.line(1, '#ffd480', ax, ay, bx, by, 2.2, 0.92 * k);
        }
        veAnh(OAnh.NHAT, 'hoa', vat.x, yD, 15 + nhip * 3, 0.88 * k, {
          rot: vat.t * 1.5,
          nhuom: 0.08,
          sang: 1.28,
          nen: 0,
        });
      },
      bung(vat) {
        const L = 0.9;
        playSound('explosion', 0.74, 0.66);
        haSangCanh(1.1);
        screenFlash('#ffd8a0', net.bat() ? 0.16 : 0.08);
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.32);
            const pop = quaDa(clamp(u * 3.4, 0, 1));
            veThu(OAnh.PHUONG, 'hoa', vat.x, vat.y - 20 - 12 * u, 82 * pop, game.p.aim, 0.94 * k, 0.1, 0.44);
            luoiTrangKhuyet(vat.x, vat.y - 12, 92 * pop, u * 4.2, u, 'hoa', { el2: 'kim', cung: 3.1, day: 1.9, alpha: k });
            gfx.light(vat.x, vat.y - 14, 200, c, 0.88 * k);
          },
        });
        const trung = vungHt(vat.x, vat.y, 102, v * 0.55, 'hoa', { stun: 0.45 });
        for (const e of trung) {
          e.burn = Math.max(e.burn, 4);
        }
        noLon(vat.x, vat.y, 94, 'hoa', 0.01, {
          noReact: true,
          cot: 195,
          rung: 12,
          khung: 0.06,
          dat: 'chay',
          anh: OAnh.DUNG_NHAM,
          nhuomAnh: 0.08,
        });
        tanTro(vat.x, vat.y - 14, 'hoa', 22, 135);
      },
    });
  },

  // 15. Hàn Trụ Toái Tuyết Kinh (Linh g=17, bang, ha, đánh vỡ lăng trụ băng bằng đòn thường)
  han_tru_tuyet_kinh(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const list = near({ x, y }, 155, 6).filter((f) => f !== q.e);
    if (!list.length) {
      return false;
    }
    const c = color('bang');
    playSound('freeze', 0.78, 0.56);
    dauDat(x, y, 64, 'bang', 'bang', 1.4);
    // Thức 1 (45%): đông cứng xác thành lăng trụ băng tỏa sương lạnh
    for (const f of vungHt(x, y, 78, v * 0.45, 'bang', { stun: 0.24 })) {
      f.slow = Math.max(f.slow, 2.5);
      burstFx(f.x, f.y - 10, 20, 'bang', 0.92);
    }
    shakeScreen(6);

    // Đặt lăng trụ pha lê băng lục giác dựng đứng sống 4,5 giây
    datVatHaiThuc({
      id: 'han_tru_tuyet_kinh',
      x,
      y,
      r: 30,
      l: 4.5,
      el: 'bang',
      viec: 'danh_trung',
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 20, 0.42 * k, 0.54);
        // thân tinh thể pha lê sáu cạnh dựng cao có đỉnh nhọn và viền sáng trắng-lam
        gfx.line(1, '#58b4e6', vat.x, vat.y + 2, vat.x, vat.y - 38, 16, 0.84 * k);
        gfx.line(1, '#d8f8ff', vat.x - 3, vat.y, vat.x - 2, vat.y - 42, 4.5, (0.78 + 0.22 * nhip) * k);
        gfx.line(1, '#ffffff', vat.x + 4, vat.y - 2, vat.x + 2, vat.y - 36, 2, 0.85 * k);
        gfx.line(1, '#d8f8ff', vat.x - 8, vat.y - 32, vat.x, vat.y - 46 - nhip * 3, 2.5, 0.92 * k);
        gfx.line(1, '#d8f8ff', vat.x + 8, vat.y - 32, vat.x, vat.y - 46 - nhip * 3, 2.5, 0.92 * k);
      },
      bung(vat) {
        playSound('break_pot', 0.82, 0.64);
        haSangCanh(1.05);
        // sáu mảnh băng trăng khuyết văng tỏa khắp trận kèm vụ nổ băng ở tâm
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + 0.2;
          bay(
            0.48,
            (u) => [vat.x + Math.cos(z) * 112 * u, vat.y + Math.sin(z) * 82 * u, z],
            26,
            v * 0.14,
            'bang',
            { noReact: true, toiDa: 1 },
            (X, Y, r, k) => {
              luoiTrangKhuyet(X, Y - 10, 26, r, 0.28, 'bang', { el2: 'trang', cung: 1.9, day: 1.25, alpha: k });
            },
          );
        }
        const trung = vungHt(vat.x, vat.y, 96, v * 0.45, 'bang', { stun: 0.46 });
        for (const f of trung) {
          f.slow = Math.max(f.slow, 4);
        }
        noLon(vat.x, vat.y, 90, 'bang', 0.01, {
          noReact: true,
          cot: 175,
          rung: 11,
          khung: 0.06,
          dat: 'bang',
          anh: OAnh.BANG_NO,
          nhuomAnh: 0.08,
        });
        tanTro(vat.x, vat.y - 12, 'bang', 22, 135);
      },
    });
  },

  // 16. Lôi Cổ Chấn Tiêu Kinh (Linh g=17, loi, chieu, đứng cạnh mặt trống 1s)
  loi_co_chan_hai_kinh(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 175).length) {
      return false;
    }
    const T = aim(q.a, 74);
    const c = color('loi');
    playSound('magic_hit', 0.92, 0.56);
    dauDat(T.x, T.y, 64, 'loi', 'nut', 1.35);
    // Thức 1 (45%): dội một tiếng trống sấm nổ điện
    vungHt(T.x, T.y, 76, v * 0.45, 'loi', { stun: 0.22 });
    addFx({
      l: 0.44,
      draw() {
        const u = this.t / 0.44;
        setCoNhanh(T.x, T.y - 120, T.x, T.y - 8, u, 'loi', { day: 2.3, seed: 0.41, alpha: 1 - u });
      },
    });
    shakeScreen(7);

    // Đặt mặt trống sấm dựng trên giá phát tia điện sống 4,5 giây
    datVatHaiThuc({
      id: 'loi_co_chan_hai_kinh',
      x: T.x,
      y: T.y,
      r: 40,
      l: 4.5,
      el: 'loi',
      viec: 'dung_trong',
      can: 1,
      ve(vat, k, nhip) {
        const yT = vat.y - 22;
        bongMem(vat.x, vat.y + 3, 22, 0.42 * k, 0.54);
        // giá gỗ chéo đỡ mặt trống tròn viền vàng-tím
        gfx.line(1, '#3e2c20', vat.x - 14, vat.y + 2, vat.x + 10, yT + 4, 3.6, 0.9 * k);
        gfx.line(1, '#3e2c20', vat.x + 14, vat.y + 2, vat.x - 10, yT + 4, 3.6, 0.9 * k);
        gfx.ell(1, '#261844', vat.x, yT, 15, 15, 0.9 * k);
        gfx.ring(1, '#f4d47c', vat.x, yT, 16, 16, 2.6, 0.92 * k);
        gfx.ring(1, '#cbb4ff', vat.x, yT, 11 + nhip * 3, 11 + nhip * 3, 1.5, (0.65 + 0.35 * vat.tienDo) * k);
        if (net.bat() && (nhip > 0.55 || vat.tienDo > 0.3)) {
          net.set(vat.x - 12, yT - 6, vat.x + 12, yT + 6, (vat.t * 2.4) % 1, { el: 'loi', day: 1.2, alpha: 0.82 * k });
        }
      },
      bung(vat) {
        napLinh(game.p.mpMax * 0.08);
        haSangCanh(1.1);
        const diem = Array.from({ length: 3 }, (_, i) => vongTron(vat.x, vat.y, 44, i, 3, 0.3));
        diem.forEach(([dx, dy], i) => {
          later(i * 0.18, () => {
            cotTuDinh(dx, dy, 'loi', true, 0.58, 52);
            vungHt(dx, dy, 84, (v * 0.55) / 3, 'loi', { stun: i == 2 ? 0.45 : 0.16 });
            addFx({
              l: 0.46,
              draw() {
                const u = this.t / 0.46;
                veAnhDac(OAnh.SET_TIM, 'loi', dx, dy - 26, 66 * quaDa(clamp(u * 4, 0, 1)), (1 - u) * 0.9, {
                  nhuom: 0.1,
                  sang: 1.32,
                  nen: 0.4,
                });
              },
            });
            if (i == 2) {
              dauDat(vat.x, vat.y, 82, 'loi', 'nut', 1.4);
            }
            shakeScreen(i == 2 ? 11 : 6);
            playSound('magic_hit', 0.72 + i * 0.12, 0.54);
          });
        });
        tanTro(vat.x, vat.y - 12, 'loi', 20, 130);
      },
    });
  },
};
