// Phần vẽ riêng (phần 2) cho hai thần thông Linh cấp: Hàn Tủy Nguyệt Vực và Kim Ô Phần Không (T121).
import type { Foe } from '../types';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addFx, addSparks, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bongMem, bungNhanh, hien, muot, veAnh } from './dai-chieu';

/** Vẽ một cánh hoa băng cong nhọn có gân sương nằm sát mặt đất (lớp 0), rỗng quanh thân nhân vật */
function veCanhHoaBang(cx: number, cy: number, g: number, rTu: number, rDen: number, k: number) {
  if (rDen <= rTu + 2 || k <= 0.01) {
    return;
  }
  const dai = rDen - rTu;
  const pt = (ang: number, r: number): [number, number] => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.66];
  const [bx, by] = pt(g, rTu);
  const [tx, ty] = pt(g, rDen);
  // Đường cong mượt 4 đoạn mỗi mép tạo dáng cánh hoa băng mềm mà nhọn đầu
  const gocMe: readonly [number, number][] = [
    [0.12, 0.14],
    [0.34, 0.34],
    [0.32, 0.62],
    [0.16, 0.84],
  ];
  const trai: [number, number][] = [[bx, by], ...gocMe.map(([dg, f]) => pt(g - dg, rTu + dai * f)), [tx, ty]];
  const phai: [number, number][] = [[bx, by], ...gocMe.map(([dg, f]) => pt(g + dg, rTu + dai * f)), [tx, ty]];

  // Nền lam thẫm sát đất bên trong cánh hoa tạo độ nổi khối lạnh sâu
  gfx.line(0, '#0c2a50', bx, by, tx, ty, 15 * Math.min(1, dai / 52), 0.48 * k);
  gfx.line(0, '#134478', trai[2][0], trai[2][1], phai[3][0], phai[3][1], 8, 0.36 * k);
  gfx.line(0, '#134478', phai[2][0], phai[2][1], trai[3][0], trai[3][1], 8, 0.36 * k);
  // Mép cánh hoa băng cong thanh mảnh, sáng dần về đầu mũi nhọn
  for (let i = 0; i < trai.length - 1; i++) {
    const mau = i >= 3 ? '#86ddff' : '#4ab6ec';
    const w = i >= 3 ? 2.2 : 2.0;
    gfx.line(0, mau, trai[i][0], trai[i][1], trai[i + 1][0], trai[i + 1][1], w, 0.88 * k);
    gfx.line(0, mau, phai[i][0], phai[i][1], phai[i + 1][0], phai[i + 1][1], w, 0.88 * k);
  }
  // Cánh hoa lớp trong nhỏ hơn và gân sương tỏa ra hai bên
  const [ix1, iy1] = pt(g - 0.15, rTu + dai * 0.45);
  const [ix2, iy2] = pt(g + 0.15, rTu + dai * 0.45);
  const [itx, ity] = pt(g, rTu + dai * 0.72);
  gfx.line(0, '#3e9cd8', bx, by, ix1, iy1, 1.3, 0.68 * k);
  gfx.line(0, '#3e9cd8', ix1, iy1, itx, ity, 1.3, 0.72 * k);
  gfx.line(0, '#3e9cd8', bx, by, ix2, iy2, 1.3, 0.68 * k);
  gfx.line(0, '#3e9cd8', ix2, iy2, itx, ity, 1.3, 0.72 * k);
  gfx.line(0, '#8ee0ff', bx, by, tx, ty, 1.7, 0.9 * k);
  const [mx, my] = pt(g, rTu + dai * 0.5);
  gfx.line(0, '#5ac4f2', mx, my, trai[3][0], trai[3][1], 1.2, 0.72 * k);
  gfx.line(0, '#5ac4f2', mx, my, phai[3][0], phai[3][1], 1.2, 0.72 * k);
}

/** Khối tinh thể băng đa giác sắc cạnh bọc lấy từng con quái bị đóng băng tại chỗ */
function veLongBangQuai(fx: number, fy: number, pop: number, k: number, nut: number) {
  const r = (13 + 5.5 * pop) * (1 + nut * 0.15);
  const h = (28 + 9 * pop) * (1 + nut * 0.12);
  // Đế băng lam thẫm dưới chân quái
  gfx.ell(0, '#0d325c', fx, fy + 2, r * 1.22, r * 0.72, 0.62 * k);
  gfx.ring(0, '#62cbf8', fx, fy + 2, r * 1.18, r * 0.68, 1.8, 0.82 * k);
  // Tinh thể băng sắc góc bao quanh thân quái (vẫn nhìn rõ quái bên trong)
  const dinh: readonly [number, number][] = [
    [fx, fy - h],
    [fx - r, fy - h * 0.52],
    [fx - r * 0.72, fy + 2],
    [fx + r * 0.72, fy + 2],
    [fx + r, fy - h * 0.52],
  ];
  gfx.line(1, '#144c80', fx, fy + 1, fx, fy - h * 0.92, r * 1.12, 0.48 * k);
  for (let i = 0; i < dinh.length; i++) {
    const [ax, ay] = dinh[i];
    const [bx, by] = dinh[(i + 1) % dinh.length];
    gfx.line(1, i === 0 || i === 4 ? '#80daff' : '#4ab8ee', ax, ay, bx, by, 2.4, 0.92 * k);
  }
  // Cạnh phản quang sắc bên trong khối băng
  gfx.line(1, '#9ae8ff', fx - r * 0.25, fy - h * 0.88, fx - r * 0.54, fy - 2, 1.7, 0.88 * k);
  gfx.line(1, '#70d0fa', fx + r * 0.24, fy - h * 0.8, fx + r * 0.48, fy - 3, 1.4, 0.78 * k);
  // Vết rạn nứt sáng ngay trước lúc vỡ băng
  if (nut > 0.05) {
    gfx.line(1, '#b6f0ff', fx - r * 0.65, fy - h * 0.64, fx + r * 0.58, fy - h * 0.24, 2.0, 0.94 * nut);
    gfx.line(1, '#b6f0ff', fx + r * 0.48, fy - h * 0.74, fx - r * 0.44, fy - h * 0.14, 1.8, 0.9 * nut);
  }
}

/**
 * Hàn Tủy Nguyệt Vực (Hàn Tủy Vọng Nguyệt Điển):
 * - Tụ (0..0.38s): vầng trăng lớn mờ hiện sau lưng nhân vật, sương lạnh bò sát đất từ chân ra ngoài.
 * - Bung (0.38..0.80s): sương nở thành 6 cánh hoa băng sắc dưới đất, quái đóng băng trong khối tinh thể tại chỗ rồi vỡ tan.
 * - Dư chấn (0.80..1.86s): vầng trăng nhạt dần, cánh hoa băng và mảnh sương trên đất tan chậm.
 */
export function veHanTuyNguyetDien(x: number, y: number, R: number, tTu: number, onDongBang: () => Foe[]) {
  const tDong = 0.4;
  const tDu = 1.06;
  const tTrang = tTu + tDong + tDu * 0.8;
  const tHoa = tTu + tDong + tDu;
  const lechGoc = 0.26;
  let biDong: { e: Foe; x: number; y: number }[] = [];
  let daVo = false;

  haSangCanh(tTu + tDong + 0.62, 1.3);

  // Vầng trăng lớn mờ hiện sau lưng nhân vật (nhuộm lam nhạt, sang thấp để không cháy trắng)
  addFx({
    l: tTrang,
    draw() {
      const t = this.t;
      const k = hien(t, tTrang, 0.24, 0.62);
      const pop = 0.72 + 0.28 * muot(clamp(t / 0.32, 0, 1));
      const ty = y - 64;
      if (net.bat()) {
        net.toiNen(x, ty, 74, 0.34, 0.44 * k);
        net.khoi(x - 36, ty + 14, 34, 0.34, { el: '#1e5082', alpha: 0.38 * k, seed: 0.17 });
        net.khoi(x + 36, ty + 12, 34, 0.34, { el: '#1e5082', alpha: 0.38 * k, seed: 0.63 });
      } else {
        gfx.ell(0, '#0a1c36', x, ty, 64, 64, 0.34 * k);
      }
      veAnh(OAnh.TRANG, '#3886d0', x, ty, 58 * pop, 0.7 * k, {
        nhuom: 0.46,
        sang: 0.42,
        nen: 0,
      });
      gfx.light(x, ty + 14, 150, '#4caae6', 0.32 * k);
    },
  });

  // Sương bò sát đất (Tụ) -> nở thành 6 cánh hoa băng sắc (Bung) -> tan chậm (Dư chấn), rỗng quanh nhân vật
  addFx({
    lay: 0,
    l: tHoa,
    draw() {
      const t = this.t;
      const k = hien(t, tHoa, 0.12, 0.56);
      const uTu = clamp(t / tTu, 0, 1);
      const uNo = clamp((t - tTu) / 0.24, 0, 1);
      const rTu = 24;
      const rDen = rTu + (t < tTu ? 34 * muot(uTu) : 34 + (R - rTu - 30) * bungNhanh(uNo));

      // Lớp sương lạnh bò sát đất hiện rõ ngay từ nhịp Tụ, tỏa theo 6 luồng trước khi kết thành cánh hoa
      if (net.bat()) {
        for (let i = 0; i < 6; i++) {
          const g = (i * TAU) / 6 + lechGoc;
          const rSuong1 = rTu + (rDen - rTu) * 0.46;
          const rSuong2 = rTu + (rDen - rTu) * 0.82;
          net.khoi(x + Math.cos(g) * rSuong1, y + Math.sin(g) * rSuong1 * 0.66, 22 + 8 * uNo, 0.34, {
            el: '#2a78b4',
            alpha: (t < tTu ? 0.56 : 0.42) * k,
            rot: g,
            seed: i * 0.21,
          });
          net.khoi(x + Math.cos(g) * rSuong2, y + Math.sin(g) * rSuong2 * 0.66, 18 + 10 * uNo, 0.36, {
            el: '#1c5a92',
            alpha: (t < tTu ? 0.48 : 0.36) * k,
            rot: g + 0.5,
            seed: i * 0.37,
          });
        }
      } else {
        gfx.ring(0, '#3a9cd6', x, y, rDen * 0.85, rDen * 0.56, 1.8, 0.5 * k);
      }

      // 6 cánh hoa băng lan rộng rõ rệt dưới đất (rỗng tâm quanh chân nhân vật)
      for (let i = 0; i < 6; i++) {
        const g = (i * TAU) / 6 + lechGoc;
        veCanhHoaBang(x, y, g, rTu, rDen, k * (t < tTu ? 0.58 + 0.36 * uTu : 1));
      }

      // Vòng sương mảnh ngoài rìa cánh hoa khi vừa nở bung
      if (t >= tTu && t < tTu + 0.42) {
        const u = (t - tTu) / 0.42;
        const rr = 34 + (R - 20) * muot(u);
        if (net.bat()) {
          net.song(x, y, rr, u, { el: '#48b8ee', alpha: 0.6 * (1 - u), manh: 0.86 });
        } else {
          gfx.ring(0, '#58c4f4', x, y, rr, rr * 0.66, 2, 0.68 * (1 - u));
        }
      }
    },
  });

  // Nhịp đóng băng tại chỗ từng quái (0.38..0.78s) rồi vỡ tan thành mảnh băng sắc (0.78s)
  addFx({
    l: tTu + tDong + 0.34,
    up() {
      if (this.t >= tTu && !biDong.length && !daVo) {
        const trung = onDongBang();
        biDong = trung.map((e) => ({ e, x: e.x, y: e.y }));
        if (!biDong.length) {
          for (let i = 0; i < 3; i++) {
            const g = (i * TAU) / 3 + 0.4;
            biDong.push({ e: null as unknown as Foe, x: x + Math.cos(g) * 58, y: y + Math.sin(g) * 38 });
          }
        }
      }
      if (this.t >= tTu + tDong && !daVo) {
        daVo = true;
        playSound('break_pot', 1.05, 0.54);
        shakeScreen(6);
        for (const q of biDong) {
          const fx = q.e && !q.e.dead ? q.e.x : q.x;
          const fy = q.e && !q.e.dead ? q.e.y : q.y;
          q.x = fx;
          q.y = fy;
          if (net.bat()) {
            net.hat({
              x: fx,
              y: fy - 12,
              el: '#50bef4',
              loai: LoaiHat.MANH_BANG,
              soLuong: 14,
              tocDo: 165,
              co: 4.8,
              doi: 0.5,
              bayLen: 64,
              trongLuc: 145,
              alpha: 0.9,
            });
          } else {
            addSparks(fx, fy - 12, '#82dcff', 12, 155, { up: 55, g: 220 });
          }
        }
      }
    },
    draw() {
      const t = this.t;
      if (t < tTu || !biDong.length) {
        return;
      }
      if (!daVo) {
        const u = clamp((t - tTu) / tDong, 0, 1);
        const pop = muot(clamp(u / 0.24, 0, 1));
        const nut = clamp((u - 0.64) / 0.36, 0, 1);
        for (const q of biDong) {
          const fx = q.e && !q.e.dead ? q.e.x : q.x;
          const fy = q.e && !q.e.dead ? q.e.y : q.y;
          veLongBangQuai(fx, fy, pop, 0.96, nut);
        }
      } else {
        // Mảnh tinh thể băng văng sắc tứ phía khi khối băng vỡ tan
        const u = clamp((t - (tTu + tDong)) / 0.34, 0, 1);
        const k = (1 - u) ** 1.25;
        for (const q of biDong) {
          for (let i = 0; i < 8; i++) {
            const g = (i * TAU) / 8 + 0.3;
            const d0 = 7 + 28 * muot(u);
            const d1 = d0 + 13 * (1 - u * 0.45);
            gfx.line(
              1,
              i % 2 === 0 ? '#84dcff' : '#3ea4e6',
              q.x + Math.cos(g) * d0,
              q.y - 12 + Math.sin(g) * d0 * 0.72,
              q.x + Math.cos(g) * d1,
              q.y - 12 + Math.sin(g) * d1 * 0.72,
              3.0 * k + 0.7,
              0.92 * k,
            );
          }
        }
      }
    },
  });
}

/** Vẽ một lưỡi lửa cong bập bùng dày dặn tự nhiên bằng 5 đoạn uốn S thuôn nhọn (không còn hình thoi cứng) */
function veLuoiLuaCong(x: number, y: number, cao: number, rong: number, pha: number, k: number) {
  if (k <= 0.01 || cao <= 3) {
    return;
  }
  const N = 5;
  let ax = x;
  let ay = y;
  gfx.ell(1, '#d83008', x, y - cao * 0.14, rong * 0.95, rong * 0.55, 0.44 * k);
  for (let i = 1; i <= N; i++) {
    const u = i / N;
    const cong = Math.sin(u * Math.PI * 1.35 + pha) * (rong * 0.95) * u + Math.cos(pha) * rong * 0.25 * u * u;
    const bx = x + cong;
    const by = y - cao * u;
    const thuon = (1 - u * 0.82) ** 1.05;
    gfx.line(1, '#ba1c04', ax, ay, bx, by, rong * 1.55 * thuon, 0.78 * k);
    gfx.line(1, '#f4540c', ax, ay, bx, by, rong * 0.98 * thuon, 0.88 * k);
    if (i <= 4) {
      gfx.line(1, '#ffc230', ax, ay, bx, by, Math.max(0.9, rong * 0.42 * thuon), 0.84 * k);
    }
    ax = bx;
    ay = by;
  }
}

/** Dải lửa cong mềm nối liền từ hai cánh chim lửa uốn lượn về phía sau theo hướng ngược góc bay */
function veDaiLuaCanh(bx: number, by: number, va: number, co: number, t: number, k: number) {
  const ca = Math.cos(va);
  const sa = Math.sin(va);
  const nx = -sa;
  const ny = ca;
  const N = 6;
  for (const ben of [-1, 1] as const) {
    // Gốc dải lửa neo liền vào thân cánh (không rời thành que lơ lửng)
    let ax = bx - ca * co * 0.06 + nx * ben * co * 0.3;
    let ay = by - 22 - sa * co * 0.06 + ny * ben * co * 0.3;
    for (let i = 1; i <= N; i++) {
      const u = i / N;
      const lui = co * (0.06 + u * 1.32);
      const cong = ben * co * (0.3 * (1 - u * 0.55) + Math.sin(u * Math.PI) * 0.16) + Math.sin(u * 5.8 - t * 15 + ben) * 5 * u;
      const bx2 = bx - ca * lui + nx * cong;
      const by2 = by - 22 - sa * lui + ny * cong;
      const w = (1 - u * 0.84) ** 1.1;
      gfx.line(1, '#c42006', ax, ay, bx2, by2, 9.2 * w, 0.68 * k * (1 - u * 0.4));
      gfx.line(1, '#ff6410', ax, ay, bx2, by2, 5.2 * w, 0.82 * k * (1 - u * 0.3));
      if (i <= 4) {
        gfx.line(1, '#ffca38', ax, ay, bx2, by2, 2.2 * w, 0.78 * k * (1 - u * 0.25));
      }
      ax = bx2;
      ay = by2;
    }
  }
}

/** Vẽ Kim Ô nghiêng mình lao chéo xuống theo góc va kèm bóng mờ phía sau và dải lửa cong nối liền cánh */
function veChimKimO(bx: number, by: number, va: number, co: number, t: number, k: number, coBongMo: boolean) {
  if (k <= 0.01) {
    return;
  }
  const phai = Math.cos(va) >= 0;
  // PHUONG gốc hơi ngẩng lên: xoay mạnh theo chiều lao chéo xuống để dáng chim thực sự bổ nhào, không dựng thẳng
  const rotChim = (phai ? 1 : -1) * (0.78 + Math.sin(t * 11) * 0.05);
  const ca = Math.cos(va);
  const sa = Math.sin(va);

  bongMem(bx, by + 26, co * 0.74, 0.42 * k, 0.42);

  // Hai bóng mờ lửa nối đuôi phía sau lúc Kim Ô đang lao chéo qua sân
  if (coBongMo) {
    for (const [lui, ty, mo] of [
      [44, 0.8, 0.26],
      [20, 0.92, 0.48],
    ] as const) {
      veAnh(OAnh.PHUONG, '#c82006', bx - ca * lui, by - 22 - sa * lui, co * ty, mo * k, {
        rot: rotChim,
        lat: !phai,
        nhuom: 0.34,
        sang: 0.5,
        nen: 0,
      });
    }
  }

  veDaiLuaCanh(bx, by, va, co, t, k * 0.94);

  veAnh(OAnh.PHUONG, '#ff4e10', bx, by - 22, co, 0.95 * k, {
    rot: rotChim,
    lat: !phai,
    nhuom: 0.16,
    sang: 0.68,
    nen: 0.26,
  });
  gfx.light(bx, by - 16, 128, '#ff5c14', 0.44 * k);
}

/**
 * Kim Ô Phần Không (Kim Ô Diệu Thiên Điển):
 * - Tụ (0..0.34s): Kim Ô hiện trọn hình ở góc sân nghiêng mình lấy đà, gió lửa uốn lượn báo đường lao chéo.
 * - Bung (0.34..0.90s): chim lửa nối liền không ngắt nhịp, nghiêng mình lao chéo kèm 2 bóng mờ và dải lửa cong sau cánh, bầy quái bốc lưỡi lửa cong dọc vệt bay.
 * - Dư chấn (0.90..1.94s): vệt cháy đen uốn lượn trên đất còn lưỡi lửa thấp và tàn lửa bay lên rồi tắt dần.
 */
export function veKimOHuyDien(cx: number, cy: number, a: number, tTu: number, onQuet: () => Foe[]) {
  const huongX = Math.cos(a) >= 0 ? 1 : -1;
  const va = huongX > 0 ? 0.46 : Math.PI - 0.46;
  const ca = Math.cos(va);
  const sa = Math.sin(va);
  const nx = -sa;
  const ny = ca;
  const DAU_XA = 136;
  const CUOI_XA = 188;
  const sx = cx - ca * DAU_XA;
  const sy = cy - sa * DAU_XA;
  const ex = cx + ca * CUOI_XA;
  const ey = cy + sa * CUOI_XA;
  const sxBay = sx + ca * 14;
  const syBay = sy + sa * 14;
  const tBay = 0.56;
  const tDu = 1.04;
  const tVet = tBay + tDu;
  let daQuet = false;
  let biChay: { e: Foe; x: number; y: number }[] = [];

  haSangCanh(tTu + tBay + 0.45, 1.0);

  // Một addFx duy nhất nối liền Tụ -> Bung -> Dư chấn để chim lửa không bao giờ mờ hay đứt ở khớp chuyển nhịp
  addFx({
    l: tTu + tVet,
    up() {
      const t = this.t;
      if (t < tTu) {
        if (net.bat() && Math.floor(t * 30) % 2 === 0) {
          net.hat({
            x: sx + ca * 22,
            y: sy + sa * 22 - 14,
            el: '#ff6c14',
            loai: LoaiHat.TIA_LUA,
            soLuong: 3,
            tocDo: 145,
            co: 2.8,
            doi: 0.34,
            goc: va,
            xoe: 0.35,
            bayLen: 12,
            alpha: 0.78,
          });
        }
        return;
      }
      const tB = t - tTu;
      if (tB >= 0.18 && !daQuet) {
        daQuet = true;
        const trung = onQuet();
        biChay = trung.map((e) => ({ e, x: e.x, y: e.y }));
      }
      if (tB <= tBay && net.bat() && Math.floor(tB * 48) % 2 === 0) {
        const u = clamp(tB / tBay, 0, 1);
        const f = u * u * 0.22 + u * 0.78;
        const bx = sxBay + (ex - sxBay) * f;
        const by = syBay + (ey - syBay) * f;
        net.hat({
          x: bx,
          y: by - 14,
          el: '#ff5e12',
          loai: LoaiHat.TIA_LUA,
          soLuong: 4,
          tocDo: 120,
          co: 3.4,
          doi: 0.46,
          goc: va + Math.PI,
          xoe: 0.75,
          bayLen: 38,
          alpha: 0.86,
        });
      }
    },
    draw() {
      const t = this.t;
      const tB = t - tTu;

      // Nhịp 1 (Tụ): hai luồng gió lửa mềm vút ra phía trước mỏ chim (không thành hai dây thẳng kéo hết sân)
      if (t < tTu + 0.08) {
        const u = clamp(t / tTu, 0, 1);
        const kBao = Math.min(1, u * 4.5) * clamp((tTu + 0.08 - t) / 0.08, 0, 1);
        const N = 6;
        const maxU = 0.52 * muot(clamp(u / 0.85, 0, 1));
        for (const ben of [-1, 1]) {
          for (let i = 0; i < N; i++) {
            const f0 = (i / N) * maxU;
            const f1 = ((i + 1) / N) * maxU;
            const w0 = Math.sin(f0 * 11 + t * 11 + ben * 1.4) * 8 * Math.sin((f0 / Math.max(0.01, maxU)) * Math.PI);
            const w1 = Math.sin(f1 * 11 + t * 11 + ben * 1.4) * 8 * Math.sin((f1 / Math.max(0.01, maxU)) * Math.PI);
            const x0 = sx + (ex - sx) * f0 + nx * w0;
            const y0 = sy + (ey - sy) * f0 + ny * w0;
            const x1 = sx + (ex - sx) * f1 + nx * w1;
            const y1 = sy + (ey - sy) * f1 + ny * w1;
            const tap = (1 - (i + 0.5) / N) * Math.sin(((i + 0.5) / N) * Math.PI);
            gfx.line(0, '#a81e06', x0, y0, x1, y1, 4.6 * tap + 0.5, 0.34 * kBao);
            gfx.line(0, '#ff7a14', x0, y0, x1, y1, 2.0 * tap + 0.3, 0.48 * kBao);
          }
        }
      }

      // Nhịp 2 & 3: dải lửa cháy uốn lượn trên mặt đất và lưỡi lửa cong dày trên thân quái
      if (tB >= 0) {
        const uBay = clamp(tB / tBay, 0, 1);
        const uDu = clamp((tB - tBay) / tDu, 0, 1);
        const kVet = uDu > 0 ? (1 - uDu) ** 1.25 : Math.min(1, uBay * 6);
        const f = uBay * uBay * 0.22 + uBay * 0.78;
        const nong = uDu > 0 ? Math.max(0.22, 1 - uDu * 0.82) : 1;

        const SEG = 14;
        const den = Math.max(1, Math.ceil(f * SEG));
        for (let i = 0; i < den; i++) {
          const f0 = i / SEG;
          const f1 = Math.min(f, (i + 1) / SEG);
          if (f1 <= f0) {
            continue;
          }
          const fm = (f0 + f1) * 0.5;
          const tap = 0.08 + 0.92 * Math.sin(fm * Math.PI) ** 0.72;
          const uon0 = Math.sin(i * 1.35 + t * 5) * 6 * tap;
          const uon1 = Math.sin((i + 1) * 1.35 + t * 5) * 6 * tap;
          const ax = sxBay + (ex - sxBay) * f0 + nx * uon0;
          const ay = syBay + (ey - syBay) * f0 + ny * uon0;
          const px = sxBay + (ex - sxBay) * f1 + nx * uon1;
          const py = syBay + (ey - syBay) * f1 + ny * uon1;
          const mx = (ax + px) * 0.5;
          const my = (ay + py) * 0.5;

          gfx.line(0, '#140502', ax, ay, px, py, 24 * tap, 0.38 * kVet);
          gfx.line(0, '#881606', ax, ay, px, py, 16 * tap, 0.46 * kVet * nong);
          gfx.line(0, '#e4380a', ax, ay, px, py, 7.5 * tap, 0.62 * kVet * nong);

          // Lưỡi lửa cong dày dặn bốc lên tự nhiên dọc vệt cháy
          const cao = (21 + (i % 3) * 9) * tap * nong;
          const lech = (i % 2 === 0 ? 1 : -1) * (7 + (i % 3) * 3.5) * tap;
          veLuoiLuaCong(mx + nx * lech, my + ny * lech + 2, cao, 6.2 * tap, t * 14 + i * 1.9, kVet * nong);
          if (i % 2 === 0) {
            veLuoiLuaCong(mx, my + 2, cao * 0.9, 5.2 * tap, -t * 16 + i * 2.7, kVet * nong * 0.92);
          } else if (net.bat()) {
            net.khoi(mx, my - 6, 18 * tap, 0.34 + uDu * 0.45, {
              el: uDu > 0.2 ? 'khoi' : '#2a0c05',
              alpha: 0.42 * kVet,
              seed: i * 0.19,
            });
          }
        }

        // Bầy quái bốc cụm lưỡi lửa cong mềm dày dặn (không còn hình thoi cam cứng)
        if (daQuet && biChay.length) {
          const kChay = clamp(1 - uDu * 0.88, 0, 1);
          for (let i = 0; i < biChay.length; i++) {
            const q = biChay[i];
            const fx = q.e && !q.e.dead ? q.e.x : q.x;
            const fy = q.e && !q.e.dead ? q.e.y : q.y;
            gfx.ell(0, '#240703', fx, fy + 2, 15, 9, 0.52 * kChay);
            veLuoiLuaCong(fx - 7, fy, 23, 6.2, t * 15 + i * 2.1, 0.9 * kChay);
            veLuoiLuaCong(fx, fy - 1, 31, 7.4, -t * 17 + i * 1.4, 0.96 * kChay);
            veLuoiLuaCong(fx + 7, fy + 1, 21, 5.8, t * 14 + i * 3.3, 0.86 * kChay);
          }
        }

        if (tB > tBay && net.bat() && Math.floor(t * 18) % 2 === 0) {
          const fHat = (t * 1.9) % 1;
          net.hat({
            x: sxBay + (ex - sxBay) * fHat,
            y: syBay + (ey - syBay) * fHat - 4,
            el: '#ff6414',
            loai: LoaiHat.TIA_LUA,
            soLuong: 3,
            tocDo: 58,
            co: 2.8,
            doi: 0.55,
            bayLen: 50,
            trongLuc: -24,
            alpha: 0.74 * kVet,
          });
        }
      }

      // Thân Kim Ô liền mạch suốt Tụ và Bung (không mờ giữa chừng ở khung 4)
      if (t <= tTu + tBay) {
        const kChim = Math.min(1, t / 0.12) * clamp((tTu + tBay - t) / 0.14, 0, 1);
        if (t < tTu) {
          const u = clamp(t / tTu, 0, 1);
          const uM = muot(u);
          veChimKimO(sx + (sxBay - sx) * uM, sy + (syBay - sy) * uM, va, 42 + 20 * uM, t, kChim, false);
        } else {
          const uBay = clamp(tB / tBay, 0, 1);
          const f = uBay * uBay * 0.22 + uBay * 0.78;
          veChimKimO(sxBay + (ex - sxBay) * f, syBay + (ey - syBay) * f, va, 62, t, kChim, uBay > 0.05);
        }
      }
    },
  });
}
