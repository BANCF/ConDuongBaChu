// Nhịp của thế giới (T67): quái chết tan đốm linh khí, lên cấp/đột phá, hồi máu/linh lực, và mẫu vẽ cổng khu/trận/khí thế.
import type { ElementId, Foe, GameState, Hero } from '../../types';
import { ELEMENTS } from '../../data/elements';
import { KieuDenLua } from './khong-khi';
import { LoaiHat, OAnh } from './loai';
import { net } from './index';

// Theo dõi trạng thái ở lớp vẽ (không cấp phát mỗi khung, không đụng luật chơi hay rand())
let theoGame: GameState | null = null;
let prevHp = 0;
let prevMp = 0;
let prevRealm = 0;
let prevStage = 0;
let lastHealT = -9;
let lastManaT = -9;
let lenCapT = -9;
let lenCapBig = false;
let lenCapEl: ElementId = 'kim';

/** Lưu các con quái đã phát hiệu ứng tan linh khí để không phát lặp */
const daTan = new WeakSet<Foe>();

/** Kiểm tra và kích hoạt hiệu ứng nhịp thế giới mỗi khung (gọi từ render/frame.ts) */
export function buocNhipTheGioi(
  g: GameState,
  prog: { realm: number; stage: number },
  regionEl: ElementId,
  heroEl: ElementId,
  rt: number,
  reducedMotion: boolean,
): void {
  if (!net.bat()) {
    return;
  }
  const p = g.p;
  if (theoGame !== g) {
    theoGame = g;
    prevHp = p.hp;
    prevMp = p.mp;
    prevRealm = prog.realm;
    prevStage = prog.stage;
    lenCapT = -9;
    return;
  }
  if (g.mode === 'menu') {
    prevHp = p.hp;
    prevMp = p.mp;
    return;
  }

  // 1. Lên cấp / đột phá: cột sáng vàng nhiều tầng, vòng phù văn và hạt bay xoắn
  if (prog.realm > prevRealm || prog.stage > prevStage) {
    lenCapBig = prog.realm > prevRealm;
    lenCapT = rt;
    lenCapEl = heroEl;
    if (!reducedMotion) {
      net.hat({
        x: p.x,
        y: p.y - 6,
        el: 'kim',
        loai: LoaiHat.DOM,
        soLuong: lenCapBig ? 34 : 20,
        tocDo: lenCapBig ? 140 : 95,
        co: lenCapBig ? 4.8 : 3.8,
        doi: 1.15,
        bayLen: 120,
        trongLuc: -40,
      });
    }
  }
  prevRealm = prog.realm;
  prevStage = prog.stage;

  // Vẽ dư âm cột sáng vàng nhiều tầng và vòng phù văn lên cấp (1.8s)
  const capAge = (rt - lenCapT) / (lenCapBig ? 2.1 : 1.5);
  if (capAge >= 0 && capAge < 1) {
    const k = Math.sin(capAge * Math.PI);
    net.tran(p.x, p.y + 2, lenCapBig ? 64 : 46, capAge, { el: 'kim', el2: lenCapEl, alpha: 0.9 * k });
    net.cot(p.x, p.y + 2, lenCapBig ? 36 : 26, lenCapBig ? 175 : 130, capAge, { el: 'kim', alpha: 0.85 * k, manh: 1.25 });
    net.cot(p.x, p.y + 2, lenCapBig ? 18 : 13, lenCapBig ? 210 : 155, capAge, { el: 'trang', alpha: 0.72 * k, manh: 1.1 });
    if (lenCapBig) {
      net.anh(OAnh.BAT_QUAI, p.x, p.y + 2, 68, capAge, { el: 'kim', det: 0.7, alpha: 0.58 * k, nhuom: 0.25 });
    }
    if (!reducedMotion && Math.floor(rt * 20) !== Math.floor((rt - 0.016) * 20)) {
      const ang = rt * 7.5;
      const rr = 22 * (1 - capAge * 0.5);
      net.hat({
        x: p.x + Math.cos(ang) * rr,
        y: p.y + Math.sin(ang) * rr * 0.6,
        el: 'kim',
        loai: LoaiHat.DOM,
        soLuong: 2,
        tocDo: 35,
        co: 3.6,
        doi: 0.65,
        bayLen: 90,
        trongLuc: -25,
      });
    }
  }

  // 2. Hồi máu (đốm xanh bay lên) & hồi linh lực (đốm lam bay lên)
  if (!reducedMotion && !p.dead) {
    if (p.hp - prevHp >= 2 && rt - lastHealT > 0.22) {
      lastHealT = rt;
      net.hat({
        x: p.x,
        y: p.y - 4,
        el: '#6fe04a',
        loai: LoaiHat.DOM,
        soLuong: 6,
        tocDo: 32,
        co: 3.4,
        doi: 0.72,
        bayLen: 72,
        trongLuc: -30,
        alpha: 0.88,
      });
    }
    if (p.mp - prevMp >= 3 && rt - lastManaT > 0.26) {
      lastManaT = rt;
      net.hat({
        x: p.x,
        y: p.y - 6,
        el: '#4ec6ff',
        loai: LoaiHat.DOM,
        soLuong: 5,
        tocDo: 30,
        co: 3.2,
        doi: 0.68,
        bayLen: 68,
        trongLuc: -28,
        alpha: 0.84,
      });
    }
  }
  prevHp = p.hp;
  prevMp = p.mp;

  // 3. Quái vừa chết: tan thành đốm linh khí bay lên theo màu hệ vùng (không biến mất đột ngột)
  for (let i = 0; i < g.foes.length; i++) {
    const e = g.foes[i];
    if (!e.dead || daTan.has(e) || e.k === 'coc') {
      continue;
    }
    daTan.add(e);
    if (!reducedMotion) {
      const boss = e.k === 'boss';
      const el = e.bong ? 'loi' : regionEl;
      net.hat({
        x: e.x,
        y: e.y - 8,
        el,
        loai: LoaiHat.DOM,
        soLuong: boss ? 28 : 11,
        tocDo: boss ? 85 : 46,
        co: boss ? 4.8 : 3.4,
        doi: boss ? 1.1 : 0.78,
        bayLen: boss ? 115 : 74,
        trongLuc: -35,
        alpha: 0.92,
      });
    }
  }
}

/** Vẽ cổng khu / trận truyền tống nét cao: trận pháp xoay chậm, màn sáng dâng mỏng, đốm bay lên, bùng khi dịch chuyển */
export function veCongKhuNet(
  x: number,
  y: number,
  r: number,
  locked: boolean,
  standFrac: number,
  rt: number,
  reducedMotion: boolean,
  /** đã có bệ đá vẽ tay thì chỉ còn màn sáng dâng từ miệng xoáy, bán kính bấy nhiêu */
  mieng = 0,
): void {
  const col = locked ? '#c87838' : '#7ae3ff';
  const pulse = reducedMotion ? 0.85 : 0.8 + 0.2 * Math.sin(rt * (locked ? 1.6 : 2.8) + x * 0.07);
  const charge = Math.max(0, Math.min(1, standFrac));
  const spinAge = locked ? 0.36 : 0.42;

  if (!mieng || charge > 0) {
    net.tran(x, y, r * (1.04 + charge * 0.14), spinAge, {
      el: col,
      el2: charge > 0.1 ? '#ffffff' : undefined,
      alpha: (locked ? 0.56 : 0.84) * pulse + charge * 0.16,
      kieu: locked ? 0.35 : 0.72 + charge * 1.4,
      det: 0.68,
    });
  }
  if (mieng && locked) {
    return;
  }

  // Màn sáng mỏng dâng lên từ vòng cổng
  const hCurtain = r * (locked ? 0.85 : 1.35 + charge * 0.95);
  net.denLua(
    KieuDenLua.MAN_CONG,
    x,
    y - hCurtain * 0.36,
    0,
    (mieng || r) * 0.96,
    hCurtain * 0.54,
    x * 0.03 + y * 0.01,
    locked ? 0.48 : 0.78 + charge * 0.85,
    locked ? 0 : 0.6 + charge * 1.4,
    col,
    locked ? 0.42 : 0.68 + charge * 0.28,
  );

  // Lúc đang đứng chờ dịch chuyển thì sáng dần rồi bùng lên
  if (charge > 0.02) {
    net.song(x, y, r * (0.4 + 0.95 * charge), charge, { el: '#c8f8ff', alpha: 0.75 * charge });
    if (charge > 0.72) {
      net.cot(x, y, r * 0.55, r * 2.8, (charge - 0.72) / 0.28, { el: '#b8f4ff', alpha: 0.85 });
    }
  }
}

/** Vẽ vòng khí thế dịu dưới chân trùm và tinh anh (tách biệt hẳn với vòng đỏ báo đòn) */
export function veKhiTheQuaiNet(e: Foe, el: ElementId, isBoss: boolean, rt: number, reducedMotion: boolean): void {
  const pulse = reducedMotion ? 0.85 : 0.72 + 0.28 * Math.sin(rt * 2.3 + e.ph);
  // Dùng sắc lạnh/vàng theo hệ, không dùng đỏ tươi để tránh nhầm với vòng đỏ báo đòn
  const col = el === 'hoa' ? '#ffb648' : ELEMENTS[el].c;
  const r = e.r + (isBoss ? 18 : 11);
  net.tran(e.x, e.y + 1, r, 0.45, {
    el: col,
    alpha: (isBoss ? 0.38 : 0.26) * pulse,
    kieu: isBoss ? 0.65 : 0.45,
    det: 0.68,
  });
}

/** Vẽ cột sáng đồ rơi theo phẩm (0 trắng, 1 lục, 2 lam, 3 tím, 4 cam) và vệt nảy / bay về người */
export function veDoRoiNet(
  x: number,
  y: number,
  bob: number,
  c: string,
  pham: number,
  t: number,
  pulled: boolean,
  px: number,
  py: number,
  hasIcon: boolean,
): void {
  // Phẩm từ 0..4: cột sáng cao dần theo phẩm, phẩm cao nhất (4 = cam) có tia xoay
  const p = Math.max(0, Math.min(4, pham));
  const cao = hasIcon ? 24 + p * 16 : 16 + p * 8;
  const rong = hasIcon ? 12 + p * 3.2 : 9 + p * 2;
  const manh = 0.55 + p * 0.22;
  const tiaXoay = p >= 4 ? 1 : 0;

  net.denLua(KieuDenLua.COT_DO, x, y - cao * 0.36, 0, rong, cao * 0.52, x * 0.05 + y * 0.03, manh, tiaXoay, c, 0.88);
  // Quầng sáng dịu ngay viên đồ
  net.denLua(KieuDenLua.DEN, x, y - 7 + bob, 0, 12 + p * 3, 12 + p * 3, x * 0.07, 0.72 + p * 0.14, p >= 3 ? 1 : 0.35, c, 0.75);

  // Vừa rơi ra (< 0.45s): vòng sáng nhỏ ở chỗ nảy + vệt sáng
  if (t < 0.45 && !pulled) {
    const u = t / 0.45;
    net.song(x, y, 10 + p * 4, u, { el: c, alpha: 0.65 * (1 - u) });
  }
  // Đang bay về người (nhặt đồ): vệt sáng mượt kéo từ đồ tới người
  if (pulled) {
    net.doanTia(x, y - 7, px, py - 10, 2.2 + p * 0.35, { el: c, alpha: 0.82, age: 0.24 });
  }
}

/** Phát vệt sáng nhẹ khi nhân vật vừa nhặt được món đồ */
export function hieuUngNhatDo(p: Hero, c: string, pham: number): void {
  if (!net.bat()) {
    return;
  }
  net.hat({
    x: p.x,
    y: p.y - 12,
    el: c,
    loai: LoaiHat.DOM,
    soLuong: 6 + pham * 3,
    tocDo: 68 + pham * 14,
    co: 3.2 + pham * 0.35,
    doi: 0.42,
    bayLen: 54,
    trongLuc: -20,
    alpha: 0.9,
  });
}
