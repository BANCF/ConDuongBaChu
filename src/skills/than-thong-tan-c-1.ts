// Thần thông hai thức Mẻ 1 (8 công pháp Thiên cấp g=14..15, T110): thức một đặt vật riêng, làm đúng việc mới bung thức hai.
import type { Foe } from '../types';
import { boltFx, burstFx, ringFx } from '../combat/fx';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game, napLinh } from '../core/state';
import { heroFrame, heroPose } from '../render/hero-pose';
import { DEPTH_TOP, OAnh, drawSprite, gfx, net } from '../render/view';
import { bay, bongMem, dauDat, giang, hien, noLon, quaDa, tuoi, veAnh, veAnhDac, veBinh, vongTron } from './dai-chieu';
import { cotTuDinh, luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { aim, color, near, type PowerCtx } from './than-thong-chung';
import { danhHt, datVatHaiThuc, diemLech, hoiMauHt, khienHt, vungHt } from './than-thong-hai-thuc';

export const TAN_C_POWER_1: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // 1. Kiếm Bia Đoạn Không Kinh (Thiên g=14, kim, ket, lướt xuyên qua bia kiếm)
  kiem_bia_doan_kinh(v, q) {
    const p = game.p;
    const T = aim(q.a, 74);
    if (!foesIn(p.x, p.y, 160).length) {
      return false;
    }
    const a = q.a;
    const c = color('kim');
    playSound('slash', 0.8, 0.55);
    dauDat(T.x, T.y, 58, 'kim', 'nut', 1.35);
    // Thức 1 (45%): bổ cự kiếm cắm thành bia kiếm cổ
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        const k = hien(this.t, 0.42, 0.08, 0.22);
        veBinh('kiem', 'kim', T.x, T.y - 26 + u * 8, Math.PI / 2 - 0.14, 72, 0.94 * k, 1.55);
        luoiTrangKhuyet(T.x, T.y - 12, 54, a, u, 'kim', { cung: 2.2, day: 1.5, alpha: k });
      },
    });
    for (const e of vungHt(T.x, T.y, 68, v * 0.45, 'kim', { stun: 0.22 })) {
      e.sunder = Math.max(e.sunder, 2.5);
      burstFx(e.x, e.y - 10, 18, 'kim', 0.9);
    }
    shakeScreen(6);

    // Đặt bia kiếm đá cắm nghiêng sống 4 giây, chờ người chơi lướt xuyên qua
    datVatHaiThuc({
      id: 'kiem_bia_doan_kinh',
      x: T.x,
      y: T.y,
      r: 30,
      l: 4,
      el: 'kim',
      viec: 'luot_qua',
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 22, 0.44 * k, 0.52);
        // trụ bia đá cổ dựng hơi nghiêng với nét khắc vàng
        gfx.line(1, '#262018', vat.x - 2, vat.y + 2, vat.x + 5, vat.y - 36, 13, 0.92 * k);
        gfx.line(1, '#584b3a', vat.x - 1, vat.y, vat.x + 4, vat.y - 34, 8, 0.92 * k);
        gfx.line(1, '#ffe494', vat.x + 1, vat.y - 6, vat.x + 3, vat.y - 28, 2.2, (0.65 + 0.35 * nhip) * k);
        veBinh('kiem', 'kim', vat.x + 2, vat.y - 26, Math.PI / 2 - 0.16, 48 + nhip * 5, 0.92 * k, 1.35 + nhip * 0.35);
      },
      bung(vat) {
        const dir = game.p.dash?.a ?? angleTo(vat, aim(game.p.aim, 70));
        const L = 0.82;
        playSound('slash', 0.52, 0.68);
        haSangCanh(0.95);
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.28);
            netThuyMac(vat.x, vat.y - 12, 86 * quaDa(clamp(u * 3.5, 0, 1)), dir - 0.56, u, 'kim', {
              cung: 2.6,
              day: 2.05,
              alpha: k,
            });
            if (u > 0.16) {
              luoiTrangKhuyet(vat.x, vat.y - 12, 92, dir + 0.56, clamp((u - 0.16) / 0.84, 0, 1), 'kim', {
                el2: 'trang',
                lat: -1,
                cung: 2.6,
                day: 2.1,
                alpha: k,
              });
            }
            veAnh(OAnh.KIEM_KHI, 'kim', vat.x, vat.y - 12, 74 * quaDa(clamp(u * 3.4, 0, 1)), 0.86 * k, {
              rot: dir,
              nhuom: 0.14,
              sang: 1.32,
              nen: 0.36,
            });
            gfx.light(vat.x, vat.y - 10, 185, c, 0.82 * k);
          },
        });
        for (const e of vungHt(vat.x, vat.y, 92, v * 0.55, 'kim', { stun: 0.38, knockback: 65 })) {
          e.sunder = Math.max(e.sunder, 4);
          burstFx(e.x, e.y - 10, 22, 'kim', 0.95);
        }
        tanTro(vat.x, vat.y - 10, 'kim', 16, 120);
        dauDat(vat.x, vat.y, 78, 'kim', 'nut', 1.35);
        shakeScreen(10);
      },
    });
  },

  // 2. Thanh Liên Tụ Sinh Điển (Thiên g=14, moc, biDanh, đứng trong đài sen 1s)
  thanh_lien_dai_dien(v) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 145).length) {
      return false;
    }
    const { x, y } = p;
    const c = color('moc');
    khienHt(0.1, 5);
    playSound('chop', 0.95, 0.52);
    // Thức 1 (45%): sóng gai mộc bung quanh người
    addFx({
      l: 0.48,
      draw() {
        const u = this.t / 0.48;
        const k = hien(this.t, 0.48, 0.08, 0.24);
        if (net.bat()) {
          net.song(x, y, 22 + 54 * u, u, { el: 'moc', manh: 1.15, alpha: 0.88 * k });
        } else {
          gfx.ring(1, c, x, y, 22 + 54 * u, (22 + 54 * u) * 0.68, 2.8, 0.82 * k);
        }
      },
    });
    for (const e of vungHt(x, y, 74, v * 0.45, 'moc', { knockback: 75, stun: 0.22 })) {
      e.slow = Math.max(e.slow, 2);
      burstFx(e.x, e.y - 8, 18, 'moc', 0.9);
    }
    shakeScreen(6);

    // Đặt đài sen ngọc xoay cánh sống 4,5 giây, đứng trong 1 giây sẽ nở bung
    datVatHaiThuc({
      id: 'thanh_lien_dai_dien',
      x,
      y,
      r: 38,
      l: 4.5,
      el: 'moc',
      viec: 'dung_trong',
      can: 1,
      ve(vat, k, nhip) {
        const sc = 34 + nhip * 4 + vat.tienDo * 10;
        veAnh(OAnh.SEN, 'moc', vat.x, vat.y - 6, sc, 0.82 * k, {
          det: 0.68,
          rot: vat.t * 1.1,
          nhuom: 0.24,
          sang: 1.16 + vat.tienDo * 0.2,
          nen: 0.24,
        });
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + vat.t * 1.1;
          const r0 = 18 + vat.tienDo * 10;
          gfx.line(
            0,
            i % 2 ? '#c6ff9c' : c,
            vat.x + Math.cos(z) * (r0 * 0.55),
            vat.y + Math.sin(z) * (r0 * 0.37),
            vat.x + Math.cos(z) * r0,
            vat.y + Math.sin(z) * (r0 * 0.68),
            2,
            0.72 * k,
          );
        }
      },
      bung(vat) {
        const L = 0.88;
        hoiMauHt(0.04);
        playSound('level_up', 1.25, 0.46);
        haSangCanh(0.9);
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.1, 0.32);
            const pop = quaDa(clamp(u * 3.4, 0, 1));
            veAnhDac(OAnh.SEN, 'moc', vat.x, vat.y - 10, 74 * pop, 0.88 * k, {
              det: 0.72,
              rot: this.t * 1.6,
              nhuom: 0.22,
              sang: 1.24,
              nen: 0.34,
            });
            veAnh(OAnh.LOC_LA, 'moc', vat.x, vat.y - 14, 84 * pop, 0.82 * k, {
              rot: -this.t * 2.2,
              nhuom: 0.2,
              sang: 1.22,
              nen: 0,
            });
            luoiTrangKhuyet(vat.x, vat.y - 10, 86 * pop, this.t * 5, u, 'moc', { cung: 3.4, day: 1.75, alpha: k });
            gfx.light(vat.x, vat.y - 10, 185, c, 0.8 * k);
          },
        });
        for (const e of vungHt(vat.x, vat.y, 96, v * 0.55, 'moc', { stun: 0.42 })) {
          e.slow = Math.max(e.slow, 3);
          burstFx(e.x, e.y - 10, 22, 'moc', 0.95);
        }
        tanTro(vat.x, vat.y - 10, 'moc', 18, 115);
        dauDat(vat.x, vat.y, 82, 'moc', 'nut', 1.35);
        shakeScreen(9);
      },
    });
  },

  // 3. Cam Tỉnh Tụ Triều Kinh (Thiên g=14, thuy, chieu, tung chiêu qua giếng nước)
  cam_tinh_thuy_kinh(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 175).length) {
      return false;
    }
    const T = aim(q.a, 78);
    const c = color('thuy');
    playSound('magic_cast', 1.05, 0.52);
    dauDat(T.x, T.y, 58, 'thuy', 'nuoc', 1.35);
    // Thức 1 (45%): đào mở giếng nước bắn cột sóng đẩy nhẹ
    addFx({
      l: 0.48,
      draw() {
        const u = this.t / 0.48;
        const k = hien(this.t, 0.48, 0.08, 0.24);
        if (net.bat()) {
          net.cot(T.x, T.y + 4, 28, 86 * k, u, { el: 'thuy', el2: 'trang', manh: 1.2, alpha: 0.88 * k });
        } else {
          gfx.ring(1, c, T.x, T.y, 20 + 42 * u, (20 + 42 * u) * 0.68, 2.6, 0.82 * k);
        }
      },
    });
    for (const e of vungHt(T.x, T.y, 68, v * 0.45, 'thuy', { stun: 0.22 })) {
      e.slow = Math.max(e.slow, 2);
    }
    shakeScreen(6);

    // Đặt giếng nước bát giác xoáy sâu sống 4,5 giây, tung chiêu qua giếng sẽ phun triều
    datVatHaiThuc({
      id: 'cam_tinh_thuy_kinh',
      x: T.x,
      y: T.y,
      r: 32,
      l: 4.5,
      el: 'thuy',
      viec: 'chieu_qua',
      ve(vat, k, nhip) {
        // thành giếng đá bát giác tối viền ánh nước và xoáy sâu ở tâm
        bongMem(vat.x, vat.y + 2, 28, 0.46 * k, 0.64);
        const dinh = Array.from({ length: 8 }, (_, i) => vongTron(vat.x, vat.y, 24, i, 8, 0.2));
        for (let i = 0; i < 8; i++) {
          const [ax, ay] = dinh[i];
          const [bx, by] = dinh[(i + 1) % 8];
          gfx.line(0, '#2a4054', ax, ay, bx, by, 5, 0.9 * k);
          gfx.line(0, '#8fe2ff', ax, ay - 2, bx, by - 2, 1.8, (0.65 + 0.35 * nhip) * k);
        }
        gfx.ell(0, '#0a223a', vat.x, vat.y, 17, 11.5, 0.78 * k);
        const rr = 6 + ((vat.t * 14) % 12);
        gfx.ring(0, '#d6f6ff', vat.x, vat.y, rr, rr * 0.66, 1.5, (1 - (rr - 6) / 12) * 0.8 * k);
      },
      bung(vat) {
        const L = 0.86;
        napLinh(game.p.mpMax * 0.08);
        playSound('portal', 0.68, 0.58);
        haSangCanh(0.95);
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.32);
            const pop = quaDa(clamp(u * 3.4, 0, 1));
            if (net.bat()) {
              net.cot(vat.x, vat.y + 6, 54 * (1 - u * 0.2), 195, u, { el: 'thuy', el2: 'trang', manh: 1.38, alpha: 0.92 * k });
              net.song(vat.x, vat.y, 24 + 86 * u, u, { el: 'thuy', manh: 1.28, alpha: 0.88 * k });
            } else {
              gfx.ring(1, c, vat.x, vat.y, 24 + 80 * u, (24 + 80 * u) * 0.68, 3.2, 0.85 * k);
            }
            for (const s of [-1, 1]) {
              veAnhDac(OAnh.SONG_THAN, 'thuy', vat.x + s * (18 + 30 * u), vat.y - 20 - 14 * u, 62 * pop, 0.9 * k, {
                lat: s < 0,
                tuoi: tuoi(this.t, L, 0.34),
                nhuom: 0.1,
                sang: 1.28,
                nen: 0.4,
              });
            }
            gfx.light(vat.x, vat.y - 16, 190, c, 0.84 * k);
          },
        });
        const trung = noLon(vat.x, vat.y, 92, 'thuy', v * 0.55, {
          noReact: true,
          stun: 0.4,
          cot: 175,
          rung: 10,
          khung: 0.05,
          dat: 'nuoc',
        });
        for (const e of trung) {
          e.slow = Math.max(e.slow, 3);
        }
      },
    });
  },

  // 4. Xích Lô Luyện Diễm Quyết (Thiên g=14, hoa, bao, đánh trúng đỉnh lò bằng đòn thường)
  phuong_lo_phan_quyet(v, q) {
    const p = game.p;
    const e = q.e;
    if (!e || dist(p, e) > 135) {
      return false;
    }
    const { x, y } = e;
    const c = color('hoa');
    playSound('fireball', 0.85, 0.55);
    dauDat(x, y, 56, 'hoa', 'chay', 1.3);
    // Thức 1 (45%): thả đỉnh lửa đập xuống đất
    for (const f of vungHt(x, y, 64, v * 0.45, 'hoa', { stun: 0.2 })) {
      f.burn = Math.max(f.burn, 3);
      burstFx(f.x, f.y - 10, 18, 'hoa', 0.9);
    }
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        const k = 1 - u;
        if (net.bat()) {
          net.no(x, y - 8, 52, u, { el: 'hoa', manh: 1.2, alpha: 0.85 * k });
        } else {
          gfx.ring(1, c, x, y, 18 + 44 * u, (18 + 44 * u) * 0.68, 2.6, 0.8 * k);
        }
      },
    });
    shakeScreen(6);

    // Đặt đỉnh lò đồng ba chân đỏ rực sống 4 giây, đánh trúng bằng đòn thường sẽ nổ tan
    datVatHaiThuc({
      id: 'phuong_lo_phan_quyet',
      x,
      y,
      r: 30,
      l: 4,
      el: 'hoa',
      viec: 'danh_trung',
      ve(vat, k, nhip) {
        bongMem(vat.x, vat.y + 3, 24, 0.5 * k, 0.56);
        // ba chân đồng và thân lò tròn đỏ rực có miệng lửa phập phồng
        for (const dx of [-10, 0, 10]) {
          gfx.line(1, '#5a2210', vat.x + dx, vat.y + 2, vat.x + dx * 0.7, vat.y - 12, 3.6, 0.92 * k);
        }
        gfx.ell(1, '#4a180c', vat.x, vat.y - 16, 15, 11, 0.94 * k);
        gfx.ring(1, '#ffb85c', vat.x, vat.y - 17, 15, 10, 2.2, (0.72 + 0.28 * nhip) * k);
        if (net.bat()) {
          net.cot(vat.x, vat.y - 20, 14 + nhip * 4, 24 + nhip * 8, (vat.t * 1.4) % 1, {
            el: 'hoa',
            el2: 'kim',
            alpha: 0.82 * k,
          });
        } else {
          gfx.glow(vat.x, vat.y - 22, 14 + nhip * 4, c, 0.55 * k);
        }
      },
      bung(vat) {
        const L = 0.84;
        playSound('explosion', 0.82, 0.62);
        haSangCanh(0.95);
        // năm tia cầu lửa tỏa sao kèm dung nham nổ ở tâm
        for (let i = 0; i < 5; i++) {
          const z = (i * TAU) / 5 + 0.25;
          bay(
            0.46,
            (u) => [vat.x + Math.cos(z) * 105 * u, vat.y + Math.sin(z) * 76 * u, z],
            26,
            v * 0.14,
            'hoa',
            { noReact: true, toiDa: 1 },
            (X, Y, r, k) => {
              if (net.bat()) {
                net.cau(X, Y - 10, 12, r, { el: 'hoa', el2: 'kim', duoi: 2.4, alpha: 0.92 * k });
              } else {
                gfx.glow(X, Y - 10, 14, c, 0.7 * k);
              }
            },
          );
        }
        const trung = noLon(vat.x, vat.y, 88, 'hoa', v * 0.45, {
          noReact: true,
          stun: 0.36,
          cot: 165,
          rung: 10,
          khung: 0.05,
          dat: 'chay',
          anh: OAnh.DUNG_NHAM,
          nhuomAnh: 0.1,
        });
        for (const f of trung) {
          f.burn = Math.max(f.burn, 4);
        }
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.06, 0.32);
            luoiTrangKhuyet(vat.x, vat.y - 12, 74 * (0.6 + 0.4 * u), u * 3.8, u, 'hoa', { cung: 3.2, day: 1.6, alpha: k });
          },
        });
        tanTro(vat.x, vat.y - 12, 'hoa', 16, 125);
      },
    });
  },

  // 5. Phương Ấn Trấn Hoang Điển (Thiên g=15, tho, danh every=6, dụ quái vào thạch ấn)
  phuong_an_tran_dien(v, q) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 165).length) {
      return false;
    }
    const T = aim(q.a, 66);
    const c = color('tho');
    playSound('hit_heavy', 0.7, 0.52);
    // Thức 1 (45%): nện chấn đất tại mục tiêu hiện tại
    vungHt(T.x, T.y, 68, v * 0.45, 'tho', { stun: 0.22 });
    dauDat(T.x, T.y, 60, 'tho', 'dat', 1.3);
    addFx({
      l: 0.45,
      draw() {
        const u = this.t / 0.45;
        const k = 1 - u;
        if (net.bat()) {
          net.song(T.x, T.y, 20 + 52 * u, u, { el: 'tho', manh: 1.2, alpha: 0.88 * k });
        } else {
          gfx.ring(1, c, T.x, T.y, 20 + 52 * u, (20 + 52 * u) * 0.68, 2.8, 0.85 * k);
        }
      },
    });
    shakeScreen(6);

    // Đặt ấn đá vuông lệch ra để người chơi dụ quái bước vào
    const dat = diemLech(T.x, T.y, q.a, 64);
    datVatHaiThuc({
      id: 'phuong_an_tran_dien',
      x: dat.x,
      y: dat.y,
      r: 38,
      l: 4.5,
      el: 'tho',
      viec: 'du_quai',
      can: 1,
      ve(vat, k, nhip) {
        const r = 24 + nhip * 2;
        const goc: [number, number][] = [
          [vat.x - r, vat.y - r * 0.66],
          [vat.x + r, vat.y - r * 0.66],
          [vat.x + r, vat.y + r * 0.66],
          [vat.x - r, vat.y + r * 0.66],
        ];
        bongMem(vat.x, vat.y + 3, 28, 0.44 * k, 0.6);
        for (let i = 0; i < 4; i++) {
          const [ax, ay] = goc[i];
          const [bx, by] = goc[(i + 1) % 4];
          gfx.line(0, '#5a3d1e', ax, ay, bx, by, 5, 0.9 * k);
          gfx.line(0, '#ffe09c', ax, ay, bx, by, 1.8, (0.65 + 0.35 * nhip) * k);
        }
        veAnh(OAnh.CHUONG_AP, 'tho', vat.x, vat.y - 2, 22 + nhip * 3, 0.72 * k, {
          det: 0.66,
          nhuom: 0.22,
          sang: 1.18,
          nen: 0,
        });
      },
      bung(vat) {
        khienHt(0.1, 5);
        playSound('magic_cast', 0.56, 0.6);
        haSangCanh(1.0);
        giang(
          vat.x,
          vat.y,
          82,
          'tho',
          { t: 0.32, h: 108, tran: true },
          (X, Y, k, u) => {
            veAnhDac(OAnh.CHUONG_AP, 'tho', X, Y - 16, (58 + 16 * u) * quaDa(clamp(u * 3, 0, 1)), 0.94 * k, {
              nhuom: 0.14,
              sang: 1.28,
              nen: 0.52,
            });
          },
          () => {
            vungHt(vat.x, vat.y, 88, v * 0.55, 'tho', { stun: 0.5, knockback: 95 });
            noLon(vat.x, vat.y, 84, 'tho', 0.01, {
              noReact: true,
              cot: 165,
              rung: 11,
              khung: 0.06,
              dat: 'an',
              anh: OAnh.NUI,
              nhuomAnh: 0.08,
            });
          },
        );
      },
    });
  },

  // 6. Sương Chung Tĩnh Tâm Kinh (Thiên g=15, bang, nhip, đánh trúng chuông băng bằng đòn thường)
  suong_chung_tinh_kinh(v) {
    const p = game.p;
    const gan = near(p, 135, 3);
    if (!gan.length) {
      return false;
    }
    const T = { x: gan[0].x, y: gan[0].y };
    const c = color('bang');
    playSound('freeze', 0.8, 0.52);
    // Thức 1 (45%): chuông băng hạ xuống ngân một hồi làm chậm
    for (const e of vungHt(T.x, T.y, 72, v * 0.45, 'bang', { stun: 0.2 })) {
      e.slow = Math.max(e.slow, 2.5);
    }
    ringFx(T.x, T.y, 68, c, 0.38, 0);
    dauDat(T.x, T.y, 62, 'bang', 'bang', 1.3);

    // Đặt chuông băng treo lơ lửng sống 4,5 giây, gõ trúng bằng đòn thường bung 3 sóng âm băng
    datVatHaiThuc({
      id: 'suong_chung_tinh_kinh',
      x: T.x,
      y: T.y,
      r: 32,
      l: 4.5,
      el: 'bang',
      viec: 'danh_trung',
      ve(vat, k, nhip) {
        const yB = vat.y - 24 - Math.sin(vat.t * 3.4) * 4;
        bongMem(vat.x, vat.y + 2, 22, 0.38 * k, 0.54);
        veAnhDac(OAnh.CHUONG_VANG, 'bang', vat.x, yB, 28 + nhip * 3, 0.9 * k, {
          rot: Math.sin(vat.t * 4.5) * 0.14,
          nhuom: 0.58,
          sang: 1.24,
          nen: 0.32,
        });
        const rr = 14 + ((vat.t * 22) % 20);
        gfx.ring(1, '#d4f6ff', vat.x, yB + 8, rr, rr * 0.5, 1.4, (1 - (rr - 14) / 20) * 0.72 * k);
      },
      bung(vat) {
        playSound('break_pot', 0.92, 0.56);
        haSangCanh(0.95);
        for (let i = 0; i < 3; i++) {
          later(i * 0.16, () => {
            const R = 64 + i * 16;
            const trung = vungHt(vat.x, vat.y, R, (v * 0.55) / 3, 'bang', { stun: i == 2 ? 0.38 : 0.14 });
            for (const e of trung) {
              e.slow = Math.max(e.slow, 3.5);
            }
            addFx({
              l: 0.42,
              draw() {
                const u = this.t / 0.42;
                const k = 1 - u;
                if (net.bat()) {
                  net.song(vat.x, vat.y, 18 + R * u, u, { el: i % 2 ? 'trang' : 'bang', manh: 1.3, alpha: 0.92 * k });
                } else {
                  gfx.ring(1, i % 2 ? '#ffffff' : c, vat.x, vat.y, 18 + R * u, (18 + R * u) * 0.68, 2.8, 0.88 * k);
                }
                if (i == 2) {
                  veAnhDac(OAnh.BANG_NO, 'bang', vat.x, vat.y - 14, 68 * quaDa(clamp(u * 3.5, 0, 1)), 0.9 * k, {
                    nhuom: 0.08,
                    sang: 1.3,
                    nen: 0.4,
                  });
                }
              },
            });
            shakeScreen(i == 2 ? 9 : 5);
            playSound('freeze', 1.1 + i * 0.12, 0.38);
          });
        }
        tanTro(vat.x, vat.y - 12, 'bang', 18, 120);
      },
    });
  },

  // 7. Lôi Nhãn Khai Thiên Giải (Thiên g=15, loi, ha, rời khỏi mắt sét đủ 95 bước)
  loi_nhan_thien_giai(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const list = near({ x, y }, 155, 6).filter((f) => f !== q.e);
    if (!list.length) {
      return false;
    }
    const c = color('loi');
    playSound('magic_hit', 1.05, 0.55);
    // Thức 1 (45%): mở mắt sét giật tia quanh xác địch
    for (const f of vungHt(x, y, 76, v * 0.45, 'loi', { stun: 0.22 })) {
      burstFx(f.x, f.y - 10, 18, 'loi', 0.9);
    }
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        setCoNhanh(x, y - 96, x, y - 8, u, 'loi', { day: 2.2, seed: 0.31, alpha: 1 - u });
      },
    });
    shakeScreen(6);

    // Đặt mắt sét hình thoi dựng dọc sống 4,5 giây, rời xa 95 bước sẽ gọi kiếp lôi
    datVatHaiThuc({
      id: 'loi_nhan_thien_giai',
      x,
      y,
      r: 30,
      l: 4.5,
      el: 'loi',
      viec: 'roi_xa',
      can: 95,
      ve(vat, k, nhip) {
        const yM = vat.y - 26;
        const rx = 18 + nhip * 3;
        const ry = 10 + vat.tienDo * 6;
        // hai cung mi hình thoi và con ngươi sét dựng dọc
        gfx.line(1, '#d8c4ff', vat.x - rx, yM, vat.x, yM - ry, 2.8, 0.9 * k);
        gfx.line(1, '#d8c4ff', vat.x, yM - ry, vat.x + rx, yM, 2.8, 0.9 * k);
        gfx.line(1, '#d8c4ff', vat.x + rx, yM, vat.x, yM + ry, 2.8, 0.9 * k);
        gfx.line(1, '#d8c4ff', vat.x, yM + ry, vat.x - rx, yM, 2.8, 0.9 * k);
        gfx.ell(1, '#1a1030', vat.x, yM, 8, ry * 0.72, 0.85 * k);
        gfx.line(1, '#ffffff', vat.x, yM - ry * 0.72, vat.x, yM + ry * 0.72, 2.2 + nhip * 1.4, 0.95 * k);
        if (net.bat() && nhip > 0.6) {
          net.set(vat.x - rx, yM, vat.x + rx, yM, (vat.t * 2) % 1, { el: 'loi', day: 1.1, alpha: 0.75 * k });
        }
      },
      bung(vat) {
        playSound('magic_hit', 0.68, 0.64);
        haSangCanh(1.0);
        cotTuDinh(vat.x, vat.y, 'loi', true, 0.72, 58);
        vungHt(vat.x, vat.y, 92, v * 0.55, 'loi', { stun: 0.45 });
        dauDat(vat.x, vat.y, 82, 'loi', 'nut', 1.4);
        // đánh lan thêm 3 tia sét nhánh sang quái quanh mắt sét
        const lan = near(vat, 155, 3);
        lan.forEach((f, idx) => {
          later(0.08 * (idx + 1), () => {
            if (f.dead) {
              return;
            }
            if (net.bat()) {
              addFx({
                l: 0.34,
                draw() {
                  setCoNhanh(vat.x, vat.y - 16, f.x, f.y - 12, this.t / 0.34, 'loi', { day: 2.1, seed: 0.2 + idx * 0.27 });
                },
              });
            } else {
              boltFx(vat, f, c);
            }
            danhHt(f, v * 0.16, 'loi', { stun: 0.25 });
            burstFx(f.x, f.y - 10, 20, 'loi', 0.95);
          });
        });
        addFx({
          l: 0.54,
          draw() {
            const u = this.t / 0.54;
            veAnhDac(OAnh.SET_TIM, 'loi', vat.x, vat.y - 26, 76 * quaDa(clamp(u * 4, 0, 1)), (1 - u) * 0.92, {
              nhuom: 0.1,
              sang: 1.32,
              nen: 0.42,
            });
          },
        });
        shakeScreen(10);
      },
    });
  },

  // 8. Phù Ảnh Đoạt Phong Kinh (Thiên g=15, phong, luot, đổi vũ khí cạnh bóng gió)
  phu_anh_nguyet_kinh(v, q) {
    const p = game.p;
    const { x, y, a } = q;
    if (!foesIn(x, y, 130).length) {
      return false;
    }
    const c = color('phong');
    const h = heroPose(p);
    const fr = heroFrame(p, h.r, 7);
    playSound('swing', 1.15, 0.54);
    // Thức 1 (45%): nhát quạt gió sắc tại chỗ vừa lướt
    addFx({
      l: 0.46,
      draw() {
        const u = this.t / 0.46;
        const k = hien(this.t, 0.46, 0.08, 0.24);
        luoiTrangKhuyet(x + Math.cos(a) * 24, y - 12 + Math.sin(a) * 24, 62, a, u, 'phong', { cung: 2.4, day: 1.65, alpha: k });
      },
    });
    for (const e of vungHt(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 72, v * 0.45, 'phong', { a, knockback: 55 })) {
      burstFx(e.x, e.y - 10, 18, 'phong', 0.9);
    }
    shakeScreen(6);

    // Đặt bóng gió dáng người cầm kiếm khí sống 4 giây, đổi vũ khí cạnh bóng sẽ bung song nguyệt
    datVatHaiThuc({
      id: 'phu_anh_nguyet_kinh',
      x,
      y,
      r: 32,
      l: 4,
      el: 'phong',
      viec: 'doi_vu_khi',
      ve(vat, k, nhip) {
        drawSprite(fr, vat.x, vat.y, { fx: h.fx, a: (0.62 + 0.22 * nhip) * k, t: c, d: DEPTH_TOP + 3 });
        veBinh('kiem', 'phong', vat.x + Math.cos(a) * 14, vat.y - 14 + Math.sin(a) * 10, a - 0.3, 38, 0.85 * k, 1.25);
        gfx.ring(0, c, vat.x, vat.y, 20 + nhip * 4, (20 + nhip * 4) * 0.66, 1.5, 0.62 * k);
      },
      bung(vat) {
        const dir = game.p.aim;
        const L = 0.8;
        game.p.haste = Math.max(game.p.haste, 2.5);
        playSound('slash', 0.72, 0.64);
        haSangCanh(0.95);
        addFx({
          l: L,
          draw() {
            const u = this.t / L;
            const k = hien(this.t, L, 0.08, 0.28);
            luoiTrangKhuyet(vat.x + Math.cos(dir) * 22, vat.y - 12 + Math.sin(dir) * 22, 86, dir - 0.42, u, 'phong', {
              cung: 2.7,
              day: 2.05,
              alpha: k,
            });
            if (u > 0.2) {
              luoiTrangKhuyet(
                vat.x + Math.cos(dir) * 34,
                vat.y - 12 + Math.sin(dir) * 34,
                92,
                dir + 0.42,
                clamp((u - 0.2) / 0.8, 0, 1),
                'phong',
                { el2: 'trang', lat: -1, cung: 2.7, day: 2.15, alpha: k },
              );
            }
            gfx.light(vat.x + Math.cos(dir) * 28, vat.y - 10 + Math.sin(dir) * 28, 185, c, 0.84 * k);
          },
        });
        const da = new Set<Foe>();
        for (const e of [...foesIn(vat.x, vat.y, 88), ...foesIn(game.p.x, game.p.y, 72)]) {
          if (!da.has(e)) {
            da.add(e);
            danhHt(e, v * 0.55, 'phong', { a: dir, stun: 0.34, knockback: 75 });
            burstFx(e.x, e.y - 10, 22, 'phong', 0.95);
          }
        }
        tanTro(vat.x, vat.y - 10, 'phong', 18, 120);
        dauDat(vat.x, vat.y, 76, 'phong', 'nut', 1.3);
        shakeScreen(10);
      },
    });
  },
};
