// Phần vẽ riêng (phần 3) cho hai thần thông Linh cấp: Quần Tinh Hộ Mệnh và Hạo Kim Lưỡng Chưởng (T121).
import { nutDat, ranhDat } from '../combat/hu-anh';
import { haSangCanh } from '../combat/vfx';
import { addFx, addSparks } from '../core/effects';
import { clamp } from '../core/math';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bongMem, bungNhanh, hien, muot, quaDa, veAnh } from './dai-chieu';
import { netSang } from './than-thong-linh-ve';

/** Bảy sao chòm Bắc Đẩu đúng dáng cái gáo trên đầu nhân vật: 3 sao cán bên trái, 4 sao lòng gáo bên phải */
const BAC_DAU: readonly [number, number][] = [
  [-102, -78],
  [-68, -88],
  [-36, -80],
  [-4, -74],
  [10, -44],
  [58, -47],
  [70, -82],
];

/** Vẽ một ngôi sao bốn cánh lam tím có lõi trắng sáng sắc nét, đọc rõ dáng sao ngay trên nền trời đêm */
function veSaoBonCanh(x: number, y: number, r: number, k: number, mau = '#7c82ff', sangThem = false) {
  if (k <= 0.01 || r <= 0.5) {
    return;
  }
  gfx.ell(1, '#4852e0', x, y, r * 0.78, r * 0.78, 0.46 * k);
  const dai = r * 1.7;
  if (sangThem && net.bat()) {
    netSang(x - dai, y, x + dai, y, Math.max(2.2, r * 0.24), mau, 0.85 * k, '#e6ebff');
    netSang(x, y - dai, x, y + dai, Math.max(2.2, r * 0.24), mau, 0.85 * k, '#e6ebff');
  }
  gfx.line(1, mau, x - dai, y, x + dai, y, Math.max(2.0, r * 0.26), 0.9 * k);
  gfx.line(1, mau, x, y - dai, x, y + dai, Math.max(2.0, r * 0.26), 0.9 * k);
  gfx.line(1, '#f2f5ff', x - dai * 0.74, y, x + dai * 0.74, y, Math.max(1.0, r * 0.12), 0.96 * k);
  gfx.line(1, '#f2f5ff', x, y - dai * 0.74, x, y + dai * 0.74, Math.max(1.0, r * 0.12), 0.96 * k);
  const cheo = r * 0.64;
  gfx.line(1, '#6870f5', x - cheo, y - cheo, x + cheo, y + cheo, Math.max(1.1, r * 0.15), 0.78 * k);
  gfx.line(1, '#6870f5', x - cheo, y + cheo, x + cheo, y - cheo, Math.max(1.1, r * 0.15), 0.78 * k);
  const rLoi = Math.max(2.2, r * 0.3);
  gfx.ell(1, '#b8c2ff', x, y, rLoi * 1.5, rLoi * 1.5, 0.88 * k);
  gfx.ell(1, '#ffffff', x, y, rLoi, rLoi, 0.98 * k);
}

/** Đuôi sao băng dài thuôn nhọn dần về phía sau: thân lam tím rực, lõi trắng mảnh sắc */
function veDuoiSaoBang(dx: number, dy: number, bx: number, by: number, rong: number, k: number) {
  if (k <= 0.01) {
    return;
  }
  const N = 6;
  for (let i = 0; i < N; i++) {
    const f0 = i / N;
    const f1 = (i + 1) / N;
    const fm = (f0 + f1) * 0.5;
    const x0 = dx + (bx - dx) * f0;
    const y0 = dy + (by - dy) * f0;
    const x1 = dx + (bx - dx) * f1;
    const y1 = dy + (by - dy) * f1;
    const w = 0.08 + 0.92 * fm ** 1.3;
    const a = (0.18 + 0.82 * fm) * k;
    gfx.line(1, '#444ee2', x0, y0, x1, y1, rong * 1.32 * w, 0.72 * a);
    gfx.line(1, '#7e80ff', x0, y0, x1, y1, rong * 0.78 * w, 0.92 * a);
    if (net.bat() && i >= 1) {
      net.doanTia(x0, y0, x1, y1, Math.max(1.6, rong * 0.52 * w), { el: '#6268ff', el2: '#d4dcff', alpha: 0.76 * a });
    }
    if (i >= 1) {
      gfx.line(1, '#f6f8ff', x0, y0, x1, y1, Math.max(1.1, rong * 0.24 * w), 0.98 * a);
    }
  }
}

export interface SaoRoi {
  /** tọa độ rơi (cập nhật lúc rời chòm nếu mục tiêu còn sống) */
  getPos: () => { x: number; y: number };
  onHit: (x: number, y: number) => void;
}

/**
 * Quần Tinh Hộ Mệnh (Tinh Hà Vạn Tượng Kinh):
 * - Tụ (0..0.32s): nền tinh vân mờ nhỏ phía sau, chòm bảy sao Bắc Đẩu hình cái gáo hiện rõ lõi sáng và nét nối mảnh trên đầu nhân vật.
 * - Bung (0.24..1.64s): từng ngôi rời chòm rơi chéo to rõ với đuôi dài thuôn lõi trắng mảnh thân lam tím (sao cuối to nhất), chạm đất tóe gọn.
 * - Dư chấn (1.64..2.68s): bảy dấu sao lam tím nối tơ sao trên mặt đất và bụi sao bay lên rồi tan.
 */
export function veTinhHa(ox: number, oy: number, baySao: SaoRoi[]) {
  const SAO = BAC_DAU.map(([dx, dy]) => ({ x: ox + dx, y: oy + dy }));
  const tChom = 1.72;
  const tDu = 1.04;
  const diemCham: { x: number; y: number; luc: number; cuoi: boolean }[] = [];

  haSangCanh(2.38, 1.05);

  // Chòm Bắc Đẩu trên đầu nhân vật: thiên hà thu nhỏ và mờ hẳn làm nền để 7 sao dáng cái gáo nổi bật tuyệt đối
  addFx({
    l: tChom,
    draw() {
      const t = this.t;
      const k = hien(t, tChom, 0.18, 0.28);
      const pop = clamp(t / 0.26, 0, 1);
      if (net.bat()) {
        net.toiNen(ox - 10, oy - 74, 96, 0.34, 0.34 * k);
      } else {
        gfx.ell(0, '#07091c', ox - 10, oy - 74, 96, 42, 0.34 * k);
      }
      // Thiên hà nhỏ và mờ hẳn làm nền sâu phía sau chòm sao (không át 7 ngôi sao)
      veAnh(OAnh.TINH_VAN, '#444ed8', ox - 10, oy - 72, 46 * (0.74 + 0.26 * muot(pop)), 0.15 * k, {
        det: 0.44,
        rot: Math.sin(t * 0.8) * 0.04,
        nhuom: 0.6,
        sang: 0.32,
        nen: 0,
      });
      // Nét nối mảnh đúng dáng cái gáo Bắc Đẩu: cán 0-1-2-3, gáo 3-4-5-6-3
      const canh: readonly [number, number][] = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 3],
      ];
      for (let i = 0; i < canh.length; i++) {
        const [a, b] = canh[i];
        const moc = 0.02 + i * 0.028;
        if (t < moc) {
          continue;
        }
        const ve = clamp((t - moc) / 0.06, 0, 1);
        const daRoi = t >= 0.24 + Math.max(a, b) * 0.18;
        const aNet = (daRoi ? 0.22 : 0.74) * k * ve;
        const p0 = SAO[a];
        const p1 = SAO[b];
        const x2 = p0.x + (p1.x - p0.x) * ve;
        const y2 = p0.y + (p1.y - p0.y) * ve;
        gfx.line(1, '#7682ff', p0.x, p0.y, x2, y2, 1.4, aNet);
      }
      // Bảy ngôi sao Bắc Đẩu lõi trắng sáng rõ, sao thứ 7 (mũi gáo) to nhất
      for (let i = 0; i < 7; i++) {
        const moc = i * 0.025;
        if (t < moc) {
          continue;
        }
        const treRoi = 0.24 + i * 0.18;
        const daRoi = t >= treRoi;
        const hienSao = clamp((t - moc) / 0.08, 0, 1);
        const cuoi = i === 6;
        const r = (cuoi ? 15.5 : 10.2) * (0.62 + 0.38 * hienSao);
        if (daRoi) {
          veSaoBonCanh(SAO[i].x, SAO[i].y, r * 0.36, 0.26 * k, '#5c64d8');
        } else {
          const sap = t > treRoi - 0.12 ? 1 + 0.35 * ((t - (treRoi - 0.12)) / 0.12) : 1;
          veSaoBonCanh(SAO[i].x, SAO[i].y, r * sap, k, cuoi ? '#a69cff' : '#828aff');
        }
      }
      gfx.light(ox - 10, oy - 72, 140, '#6c74f8', 0.3 * k);
    },
  });

  // Từng ngôi sao rời chòm Bắc Đẩu rơi chéo to rõ với đuôi dài thuôn lõi trắng mảnh thân lam tím (sao cuối to nhất)
  for (let i = 0; i < 7; i++) {
    const cuoi = i === 6;
    const tre = 0.24 + i * 0.18;
    const tRoi = cuoi ? 0.34 : 0.28;
    const sao = baySao[i];
    let sx = SAO[i].x;
    let sy = SAO[i].y;
    let tx = ox;
    let ty = oy;
    let khoiChay = false;

    addFx({
      l: tre + tRoi,
      up() {
        if (!khoiChay && this.t >= tre) {
          khoiChay = true;
          const pos = sao.getPos();
          tx = pos.x;
          ty = pos.y;
          sx = SAO[i].x;
          sy = SAO[i].y;
          if (Math.abs(tx - sx) < 46) {
            sx = tx - 72;
            sy = Math.min(SAO[i].y, ty - 108);
          }
        }
      },
      draw() {
        if (!khoiChay || this.t < tre) {
          return;
        }
        const u = clamp((this.t - tre) / tRoi, 0, 1);
        const f = u * u * 0.38 + u * 0.62;
        const bx = sx + (tx - sx) * f;
        const by = sy + (ty - sy) * f;
        const fDuoi = Math.max(0, f - (cuoi ? 0.94 : 0.82));
        const dx = sx + (tx - sx) * fDuoi;
        const dy = sy + (ty - sy) * fDuoi;
        const a = Math.min(1, u * 7);
        // Đuôi sao băng dài thuôn sắc rõ: thân lam tím rực, lõi trắng mảnh
        veDuoiSaoBang(dx, dy, bx, by, cuoi ? 22 : 12.5, a);
        veSaoBonCanh(bx, by, cuoi ? 24 : 14.5, a, cuoi ? '#b2a4ff' : '#8e90ff', true);
        if (net.bat() && Math.floor(this.t * 42) % 2 === 0) {
          net.hat({
            x: bx,
            y: by,
            el: '#8486ff',
            loai: LoaiHat.DOM,
            soLuong: cuoi ? 3 : 2,
            tocDo: 42,
            co: cuoi ? 3.4 : 2.6,
            doi: 0.4,
            bayLen: 12,
            trongLuc: -10,
            alpha: 0.84,
          });
        }
        gfx.ring(
          0,
          '#7880ff',
          tx,
          ty,
          (cuoi ? 30 : 15) * (1.2 - u * 0.5),
          (cuoi ? 19 : 9.5) * (1.2 - u * 0.5),
          cuoi ? 2.2 : 1.5,
          0.64 * a,
        );
      },
      end() {
        sao.onHit(tx, ty);
        diemCham.push({ x: tx, y: ty, luc: tre + tRoi, cuoi });
        const lToe = cuoi ? 0.36 : 0.24;
        const rToe = cuoi ? 46 : 24;
        addFx({
          l: lToe,
          draw() {
            const u = clamp(this.t / lToe, 0, 1);
            const k = (1 - u) ** 1.25;
            if (net.bat()) {
              net.song(tx, ty, 6 + rToe * muot(u), u, { el: '#8282ff', alpha: 0.84 * k, manh: 0.94 });
            } else {
              gfx.ring(0, '#888aff', tx, ty, 6 + rToe * u, (6 + rToe * u) * 0.65, 2.2, 0.82 * k);
            }
            veSaoBonCanh(tx, ty - 4, (cuoi ? 24 : 12.5) * (1 - u * 0.42), k, '#a69eff', cuoi);
            gfx.light(tx, ty - 4, cuoi ? 120 : 60, '#767cf8', 0.4 * k);
          },
        });
        if (net.bat()) {
          net.hat({
            x: tx,
            y: ty - 4,
            el: '#8a88ff',
            loai: LoaiHat.DOM,
            soLuong: cuoi ? 18 : 8,
            tocDo: cuoi ? 150 : 95,
            co: cuoi ? 3.8 : 2.6,
            doi: cuoi ? 0.5 : 0.32,
            bayLen: cuoi ? 64 : 36,
            trongLuc: 35,
            alpha: 0.88,
          });
        } else {
          addSparks(tx, ty - 4, '#9a9cff', cuoi ? 16 : 8, cuoi ? 140 : 88, { up: 48 });
        }
      },
    });
  }

  // Nhịp 3: DƯ CHẤN (chòm sao in trên mặt đất nối nhau bằng tơ sao lam tím, lấp lánh rồi tan dần)
  addFx({
    lay: 0,
    l: 1.64 + tDu,
    draw() {
      if (!diemCham.length) {
        return;
      }
      const t = this.t;
      const kChung = t > 1.64 ? clamp((1.64 + tDu - t) / tDu, 0, 1) ** 1.25 : 1;
      for (let i = 0; i < diemCham.length; i++) {
        const d = diemCham[i];
        const k = clamp((t - d.luc) * 6, 0, 1) * kChung;
        if (k <= 0.01) {
          continue;
        }
        const sc = d.cuoi ? 1.45 : 1;
        gfx.ell(0, '#101438', d.x, d.y, 12 * sc, 7.6 * sc, 0.52 * k);
        gfx.ring(0, '#8c90ff', d.x, d.y, 13 * sc, 8.2 * sc, 1.6, 0.74 * k);
        gfx.line(0, '#dce0ff', d.x - 9 * sc, d.y, d.x + 9 * sc, d.y, 1.8, 0.86 * k);
        gfx.line(0, '#dce0ff', d.x, d.y - 6 * sc, d.x, d.y + 6 * sc, 1.8, 0.86 * k);
        if (i > 0) {
          const prev = diemCham[i - 1];
          gfx.line(0, '#7c82ff', prev.x, prev.y, d.x, d.y, 1.5, 0.62 * k);
        }
        if (net.bat() && t > 1.64 && Math.floor(t * 10 + i) % 5 === 0) {
          net.hat({
            x: d.x,
            y: d.y - 2,
            el: '#8e8cff',
            loai: LoaiHat.DOM,
            soLuong: 1,
            tocDo: 22,
            co: 2.3,
            doi: 0.45,
            bayLen: 28,
            trongLuc: -18,
            alpha: 0.62 * k,
          });
        }
      }
    },
  });
}

/** Vẽ một bàn tay phật vàng khổng lồ khép nghiêng như vỗ (cắt bỏ vòng sáng dưới cổ tay) */
function veBanTayKim(x: number, y: number, ben: -1 | 1, co: number, nghieng: number, k: number) {
  if (k <= 0.01) {
    return;
  }
  bongMem(x, y + 12, co * 0.52, 0.24 * k, 0.36);
  veAnh(OAnh.CHUONG_AP, '#d88814', x, y, co, 0.94 * k, {
    lat: ben > 0,
    rot: -ben * nghieng,
    nhuom: 0.2,
    sang: 0.58,
    nen: 0.14,
    catDuoi: 0.68,
  });
  // Hai vệt gió cong mềm bám sát mu bàn tay tạo cảm giác lực khép ngang
  const sauX = x + ben * co * 0.44;
  for (const dy of [-9, 7]) {
    const cong = dy < 0 ? -3.5 : 3.5;
    const mx = sauX + ben * 9;
    const ex = sauX + ben * 20;
    if (net.bat()) {
      net.doanTia(ex, y + dy + cong, mx, y + dy, 2.0, { el: '#c97c10', el2: '#f2b62c', alpha: 0.52 * k });
      net.doanTia(mx, y + dy, x + ben * 10, y + dy * 0.72, 2.6, { el: '#d88814', el2: '#f4c03a', alpha: 0.58 * k });
    } else {
      gfx.line(1, '#e6a020', ex, y + dy + cong, mx, y + dy, 1.8, 0.62 * k);
      gfx.line(1, '#f4c03a', mx, y + dy, x + ben * 10, y + dy * 0.72, 2.4, 0.68 * k);
    }
  }
}

/** Vết miết đất có đầu thuôn tự nhiên do hai bàn tay khổng lồ lùa từ hai bên vào giữa */
function veVetMietDat(cx: number, cy: number, ben: -1 | 1, dai: number, k: number) {
  if (k <= 0.01 || dai <= 16) {
    return;
  }
  const N = 8;
  const xNgoai = cx + ben * dai;
  const xTrong = cx + ben * 10;
  for (let i = 0; i < N; i++) {
    const f0 = i / N;
    const f1 = (i + 1) / N;
    const fm = (f0 + f1) * 0.5;
    // Đầu ngoài thuôn nhọn hẳn, phình dần về tâm chỗ hai chưởng dồn đất vào nhau
    const thuon = Math.pow(fm, 0.65) * Math.sin(Math.min(1, fm * 1.08) * Math.PI) ** 0.48;
    const uon0 = Math.sin(f0 * Math.PI * 1.15 + ben * 0.8) * 3.0 * Math.sin(f0 * Math.PI);
    const uon1 = Math.sin(f1 * Math.PI * 1.15 + ben * 0.8) * 3.0 * Math.sin(f1 * Math.PI);
    const ax = xNgoai + (xTrong - xNgoai) * f0;
    const ay = cy + 4 + uon0;
    const bx = xNgoai + (xTrong - xNgoai) * f1;
    const by = cy + 4 + uon1;
    gfx.line(0, '#180b04', ax, ay, bx, by, 21 * thuon + 0.8, 0.48 * k * (0.25 + 0.75 * fm));
    gfx.line(0, '#3a1d08', ax, ay, bx, by, 12 * thuon + 0.5, 0.56 * k * (0.25 + 0.75 * fm));
    gfx.line(0, '#c87a14', ax, ay, bx, by, 3.0 * thuon + 0.3, 0.64 * k * fm);
    if (i >= 2 && i <= 6) {
      const mep = 8.5 * thuon;
      gfx.line(0, '#e8a628', ax, ay - mep, bx, by - mep, 1.3 * thuon, 0.48 * k * fm);
      gfx.line(0, '#e8a628', ax, ay + mep, bx, by + mep, 1.3 * thuon, 0.48 * k * fm);
    }
  }
}

/**
 * Hạo Kim Lưỡng Chưởng (Hạo Kim Pháp Tướng Kinh):
 * - Tụ (0..0.40s): pháp tướng vàng nhiều tay nâng cao sau lưng nhân vật (phần đặc nằm hẳn trên đầu người, chân tan sương vàng), hai bàn tay mở rộng hai bên bầy quái.
 * - Bung (0.40..0.90s): hai bàn tay nghiêng khép như vỗ ép vào chỗ bầy quái (không phủ nhân vật), vỗ sập tạo khe chấn dọc, không cục xoáy vàng.
 * - Dư chấn (0.90..2.00s): mặt đất hằn đôi vết miết đầu thuôn gặp khe nứt dọc giữa bầy quái, pháp tướng tan chậm.
 */
export function veHaoKimPhapKinh(
  px: number,
  py: number,
  cx: number,
  cy: number,
  tTu: number,
  onEp: () => void,
  onVo: () => void,
) {
  const tEp = 0.06;
  const tVo = 0.38;
  const tGiu = 0.12;
  const tDu = 1.1;
  const tTong = tTu + tVo + tGiu + tDu;
  const RONG_DAU = 122;
  let daEp = false;
  let daVo = false;

  // Neo tâm vỗ của hai bàn tay vào vị trí bầy quái, giữ khoảng hở tránh đè kín thân nhân vật
  let vx = cx;
  let vy = cy;
  const dxP = vx - px;
  const dyP = vy - (py - 12);
  if (Math.hypot(dxP, dyP) < 42) {
    if (Math.abs(dxP) >= 22) {
      vx = px + Math.sign(dxP) * 50;
      vy = Math.max(cy, py + 4);
    } else {
      vy = Math.max(cy + 14, py + 32);
    }
  }

  haSangCanh(tTu + tVo + tGiu + 0.55, 1.05);

  // Sương vàng mảnh lớp nền sau vai người (chỉ dùng khi tắt lớp nét cao, không vẽ khối bầu dục phẳng)
  const tPhap = tTu + tVo + tGiu + tDu * 0.85;
  addFx({
    lay: 0,
    l: tPhap,
    draw() {
      const k = hien(this.t, tPhap, 0.24, 0.56);
      if (!net.bat()) {
        gfx.glow(px, py - 38, 32, '#df9620', 0.26 * k);
      }
    },
  });

  // Pháp tướng Kim Thân nâng cao: trọn vầng quang, đầu, thân và sáu tay nằm hẳn trên đầu nhân vật, phần chân tan vào sương vàng
  addFx({
    l: tPhap,
    draw() {
      const t = this.t;
      const k = hien(t, tPhap, 0.24, 0.56);
      const pop = 0.78 + 0.22 * quaDa(clamp(t / 0.34, 0, 1));
      const fy = py - 69 - Math.sin(t * 2.2) * 1.6;
      if (net.bat()) {
        net.toiNen(px, fy - 4, 52, 0.34, 0.46 * k);
        // Làn sương vàng dịu phía chân pháp tướng (nằm trên đầu nhân vật) cho phần đáy tan tự nhiên
        net.khoi(px - 18, py - 42, 22, 0.36, { el: '#c88018', alpha: 0.28 * k, seed: 0.21 });
        net.khoi(px + 18, py - 42, 22, 0.36, { el: '#c88018', alpha: 0.28 * k, seed: 0.67 });
      } else {
        gfx.ell(0, '#140c04', px, fy - 4, 46, 44, 0.4 * k);
      }
      veAnh(OAnh.KIM_THAN, '#d48612', px, fy, 53 * pop, 0.94 * k, {
        nhuom: 0.18,
        sang: 0.58,
        nen: 0,
        catDuoi: 0.5,
      });
      gfx.light(px, fy - 4, 140, '#df9620', 0.32 * k);
    },
  });

  addFx({
    l: tTong,
    up() {
      if (this.t >= tTu + tEp && !daEp) {
        daEp = true;
        onEp();
      }
      if (this.t >= tTu + tVo && !daVo) {
        daVo = true;
        onVo();
        nutDat(vx, vy, 54, 'kim', tDu + 0.1);
        ranhDat(vx, vy - 38, Math.PI / 2, 'kim', 0.9, tDu + 0.15);
        if (net.bat()) {
          net.hat({
            x: vx,
            y: vy - 10,
            el: '#e69a18',
            loai: LoaiHat.TIA_LUA,
            soLuong: 20,
            tocDo: 175,
            co: 3.6,
            doi: 0.52,
            bayLen: 76,
            alpha: 0.88,
          });
          net.hat({
            x: vx,
            y: vy + 4,
            el: 'bui',
            loai: LoaiHat.BUI_DA,
            soLuong: 14,
            tocDo: 115,
            co: 5.0,
            doi: 0.65,
            bayLen: 34,
            trongLuc: 160,
            alpha: 0.58,
          });
        } else {
          addSparks(vx, vy - 10, '#f0b230', 18, 170, { up: 65 });
        }
      }
    },
    draw() {
      const t = this.t;
      const tSauVo = t - (tTu + tVo);
      if (t >= tTu * 0.35) {
        const uDu = clamp((tSauVo - tGiu) / tDu, 0, 1);
        const kRanh = tSauVo > tGiu ? (1 - uDu) ** 1.15 : Math.min(1, (t - tTu * 0.35) * 4);
        const dai = RONG_DAU * (t < tTu ? 0.45 + 0.55 * muot(t / tTu) : 1);
        veVetMietDat(vx, vy, -1, dai, kRanh);
        veVetMietDat(vx, vy, 1, dai, kRanh);
        if (tSauVo >= 0) {
          gfx.line(0, '#160903', vx, vy - 38, vx, vy + 40, 11, 0.56 * kRanh);
          gfx.line(0, '#e8a020', vx, vy - 36, vx, vy + 38, 2.8, 0.8 * kRanh);
        }
      }

      // Đôi bàn tay vàng khổng lồ nghiêng khép như vỗ vào bầy quái, giữ khép gọn <= 0,12s rồi bung tan
      const tHetTay = tTu + tVo + tGiu + 0.3;
      if (t <= tHetTay) {
        let cach = RONG_DAU;
        let nghieng = 0.24;
        let coTay = 46;
        let kTay = 1;
        if (t < tTu) {
          const u = clamp(t / tTu, 0, 1);
          cach = RONG_DAU + (1 - muot(u)) * 12;
          coTay = 34 + 16 * quaDa(u);
          nghieng = 0.14 + 0.16 * u;
          kTay = Math.min(1, u * 4.5);
        } else if (t <= tTu + tVo) {
          const u = clamp((t - tTu) / tVo, 0, 1);
          const ep = bungNhanh(u);
          cach = RONG_DAU * (1 - ep) + 14 * ep;
          coTay = 50 + 6 * ep;
          nghieng = 0.3 + 0.28 * ep;
        } else if (t <= tTu + tVo + tGiu) {
          cach = 14;
          coTay = 56;
          nghieng = 0.58;
        } else {
          const u = clamp((t - (tTu + tVo + tGiu)) / 0.3, 0, 1);
          cach = 14 + 26 * muot(u);
          coTay = 56 * (1 - u * 0.16);
          nghieng = 0.58 - 0.24 * u;
          kTay = (1 - u) ** 1.35;
        }
        veBanTayKim(vx - cach, vy - 2, -1, coTay, nghieng, kTay);
        veBanTayKim(vx + cach, vy - 2, 1, coTay, nghieng, kTay);
      }

      if (tSauVo >= 0 && tSauVo < 0.46) {
        const u = tSauVo / 0.46;
        const k = (1 - u) ** 1.2;
        const cao = 42 + 80 * muot(clamp(u / 0.34, 0, 1));
        if (net.bat()) {
          net.toiNen(vx, vy - 6, 30, 0.25, 0.32 * k);
          net.doanTia(vx, vy - 6 - cao * 0.68, vx, vy - 6 + cao * 0.48, 10 * k + 2.0, {
            el: '#b86a0c',
            el2: '#f4c03a',
            alpha: 0.92 * k,
          });
          net.doanTia(vx, vy - 6 - cao * 0.6, vx, vy - 6 + cao * 0.4, 3.8 * k + 0.8, {
            el: '#f4c03a',
            el2: '#fff2c4',
            alpha: 0.9 * k,
          });
          for (const ben of [-1, 1]) {
            const xS = vx + ben * (24 + 56 * muot(u));
            net.doanTia(xS, vy - 44, xS, vy + 20, 3.8 * k + 0.8, { el: '#d88814', el2: '#f2ba30', alpha: 0.74 * k });
          }
          net.khoi(vx, vy + 8, 42 * (0.6 + 0.5 * u), u, { el: 'bui', alpha: 0.48 * k });
        } else {
          gfx.line(1, '#e8a224', vx, vy - 6 - cao * 0.68, vx, vy - 6 + cao * 0.48, 6.5 * k + 1.5, 0.9 * k);
          gfx.line(1, '#fff0b8', vx, vy - 6 - cao * 0.58, vx, vy - 6 + cao * 0.38, 2.2 * k + 0.6, 0.9 * k);
        }
        gfx.light(vx, vy - 6, 138, '#e8a020', 0.42 * k);
      }
    },
  });
}
