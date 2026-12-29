// Cách đi đứng, né và ra đòn chung của các bot đánh trùm: bot-bach-ho.ts (T20) và bot-linh-thu.ts (T24).
// Hai lối: lối cũ né tới mép vùng đỏ rồi nhào vào ngay; lối "biết chờ" (T45) đứng ngoài tới khi nổ xong, không giẫm đất cháy, đứng đúng tầm vũ khí.
import { trapAt } from '../../src/core/bay';
import { dodgeRoll } from '../../src/core/hero-actions';
import { isNguyenAnhThoat } from '../../src/core/hoi-sinh';
import { keys } from '../../src/core/input';
import { skillSlots } from '../../src/core/rules';
import { game } from '../../src/core/state';
import { isPointInDangerZone } from '../../src/core/vung-do';
import { world } from '../../src/core/world';
import { castSlot } from '../../src/skills';
import type { DangerZone, Foe, Point, WeaponId } from '../../src/types';

/** Kết quả một trận: phần sinh lực mất cộng dồn (1 là một thanh đầy), và sinh lực trùm đã mất */
export interface KetQua {
  win: boolean;
  sec: number;
  mat: number;
  gay: number;
}

/** ky: kỳ của người chơi; sam: sắm sửa trước trận (đồ, đan), gọi lúc sổ nhân vật vừa mở; y: để ý được mấy phần vùng đỏ (1 là thấy hết); cho: lối biết chờ */
export interface LoiDanh {
  ky?: number;
  sam?: () => void;
  y?: number;
  cho?: boolean;
}

/** Tâm sân và vòng đứng được của nó */
export interface San {
  x: number;
  y: number;
  r: number;
}

/** Người thật cần bấy lâu mới kịp phản ứng */
export const REACTION_DELAY = 0.25;

/** Khoảng đứng đánh tính từ mép trùm, theo tầm thật của nhịp đánh đầu (combat/combos.ts) */
const TAM: Record<WeaponId, number> = { kiem: 28, dao: 34, thuong: 48, quyen: 20, cung: 128, truong: 116 };
/** Mỗi nhịp đánh gần tự bước tới chừng này */
const BUOC = 16;

const trongSan = (s: San, x: number, y: number) => Math.hypot(x - s.x, y - s.y) <= s.r && !world.wet?.(x, y);

function isShotThreat(pt: Point): boolean {
  for (const s of game.shots) {
    if (!s.foe || s.t < REACTION_DELAY) continue;
    // Dự đoán vị trí đạn trong 0,35 giây tới theo hướng bay đang thấy
    const vx = s.vx ?? 0;
    const vy = s.vy ?? 0;
    const dx = pt.x - s.x;
    const dy = pt.y - 12 - s.y;
    const spd2 = vx * vx + vy * vy;
    if (spd2 < 1) continue;
    const proj = Math.max(0, Math.min(0.4, (dx * vx + dy * vy) / spd2));
    const cx = s.x + vx * proj;
    const cy = s.y + vy * proj;
    if (Math.hypot(pt.x - cx, pt.y - 12 - cy) < s.r + 16) return true;
  }
  return false;
}

/** Số riêng của một vùng, từ 0 tới 1: theo lúc hiện và chỗ hiện, nên chạy bài nào trước cũng ra cùng kết quả */
const soVung = (z: DangerZone, seed: number): number =>
  (((Math.round(z.createdAt * 60) * 0.618034 + z.x * 0.0731 + z.y * 0.0457 + (z.a ?? 0) * 0.31 + seed * 0.137) % 1) + 1) % 1;

/** Vùng đỏ đã thấy. Mỗi vùng để ý được hay không là theo số của nó, không đổi giữa chừng */
const thayVung = (seed: number, y: number): DangerZone[] =>
  (game.dangerZones ?? []).filter(
    (z) => game.t - z.createdAt >= REACTION_DELAY && game.t <= z.endAt && (y >= 1 || soVung(z, seed) < y),
  );

function huongThoat(p: Point, dangers: DangerZone[], san: San, neLua: boolean) {
  const inDanger = dangers.some((z) => isPointInDangerZone(p, z));
  if (!inDanger && !isShotThreat(p) && !(neLua && trapAt(p))) return null;
  let bestScore = -1e9;
  let dx = 0;
  let dy = 0;
  // Thử 16 hướng chạy ra ngoài vùng đỏ và đạn, giữ vị trí trong sân đấu
  for (let i = 0; i < 16; i++) {
    const ang = (i * Math.PI * 2) / 16;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    let score = 0;
    for (const stepDist of [32, 64, 96]) {
      const tx = p.x + ux * stepDist;
      const ty = p.y + uy * stepDist;
      if (!trongSan(san, tx, ty)) {
        score -= 220;
        continue;
      }
      // Tránh kẹt cột băng
      if ((game.icePillars ?? []).some((pl) => !pl.broken && Math.hypot(tx - pl.x, ty - pl.y) < pl.r + 12)) score -= 45;
      score += dangers.some((z) => isPointInDangerZone({ x: tx, y: ty }, z)) ? -35 : 90;
      score += isShotThreat({ x: tx, y: ty }) ? -30 : 25;
      if (neLua && trapAt({ x: tx, y: ty })) score -= 40;
    }
    // Ưu tiên hướng gần tâm sân để không bị ép vào mép vực
    score -= Math.hypot(p.x + ux * 64 - san.x, p.y + uy * 64 - san.y) * 0.12;
    if (score > bestScore) {
      bestScore = score;
      dx = ux;
      dy = uy;
    }
  }
  // Cấp bách nếu vùng đỏ sắp nổ trong 0,4s tới
  return { dx, dy, gap: dangers.some((z) => isPointInDangerZone(p, z) && z.endAt - game.t < 0.42) };
}

/** Bấm phím cho một khung hình: né nếu cần, không thì áp sát, đánh thường và ra chiêu */
export function bamPhim(
  target: Foe | undefined,
  w: WeaponId,
  san: San,
  i: number,
  seed: number,
  ne: boolean,
  loi: LoiDanh,
): void {
  const p = game.p;
  const cho = !!loi.cho;
  if (isNguyenAnhThoat()) {
    if (!ne) return;
    const dangers = thayVung(seed, loi.y ?? 1);
    const esc = huongThoat(p, dangers, san, cho);
    if (esc) {
      if (esc.dx > 0.25) keys.KeyD = 1;
      else if (esc.dx < -0.25) keys.KeyA = 1;
      if (esc.dy > 0.25) keys.KeyS = 1;
      else if (esc.dy < -0.25) keys.KeyW = 1;
      return;
    }
    if (target) {
      let mx = p.x - target.x;
      let my = p.y - target.y;
      if (Math.hypot(p.x - san.x, p.y - san.y) > san.r * 0.78) {
        mx += (san.x - p.x) * 2.2;
        my += (san.y - p.y) * 2.2;
      }
      if (mx > 6) keys.KeyD = 1;
      if (mx < -6) keys.KeyA = 1;
      if (my > 6) keys.KeyS = 1;
      if (my < -6) keys.KeyW = 1;
    }
    return;
  }
  const dangers = ne ? thayVung(seed, loi.y ?? 1) : [];
  const esc = ne ? huongThoat(p, dangers, san, cho) : null;
  if (esc) {
    if (esc.dx > 0.25) keys.KeyD = 1;
    else if (esc.dx < -0.25) keys.KeyA = 1;
    if (esc.dy > 0.25) keys.KeyS = 1;
    else if (esc.dy < -0.25) keys.KeyW = 1;
    if (esc.gap && p.dodgeT <= 0) {
      p.ma = Math.atan2(esc.dy, esc.dx);
      dodgeRoll();
    }
    return;
  }
  if (!target) return;
  const xa = w === 'cung' || w === 'truong';
  const far = cho ? TAM[w] : xa ? TAM[w] : 36;
  const d = Math.hypot(target.x - p.x, target.y - p.y);
  const ux = (target.x - p.x) / Math.max(1, d);
  const uy = (target.y - p.y) / Math.max(1, d);
  // bước tới là vào vùng đỏ hay vào lửa thì đứng lại chờ; đánh gần có bước tới nên cũng ngưng tay
  const nguy =
    cho &&
    [BUOC / 2, BUOC, BUOC * 1.5].some((m) => {
      const q = { x: p.x + ux * m, y: p.y + uy * m };
      return dangers.some((z) => isPointInDangerZone(q, z)) || !!trapAt(q);
    });
  const s = d > far + target.r ? (nguy ? 0 : 1) : d < far * 0.55 ? -1 : 0;
  let mx = s * (target.x - p.x);
  let my = s * (target.y - p.y);
  // Nếu đứng quá sát mép sân thì kéo nhẹ vào trong để không rời vòng
  if (!nguy && Math.hypot(p.x - san.x, p.y - san.y) > 180) {
    mx += (san.x - p.x) * 1.5;
    my += (san.y - p.y) * 1.5;
  }
  if (mx > 6) keys.KeyD = 1;
  if (mx < -6) keys.KeyA = 1;
  if (my > 6) keys.KeyS = 1;
  if (my < -6) keys.KeyW = 1;
  // Khi trùm bất tử chuyển pha thì không lãng phí chiêu lớn, vẫn giữ áp sát
  if ((target.invulnT ?? 0) > 0) return;
  if (nguy && !xa) return;
  keys.KeyJ = 1;
  if (i % 24 !== 0) return;
  const last = skillSlots().length - 1;
  for (let j = last; j >= 0; j--) {
    if (j === last && p.hp > p.max * 0.72) continue;
    const before = game.casts ?? 0;
    castSlot(j);
    if ((game.casts ?? 0) > before) break;
  }
}

/** Đồng hồ đo trong trận: sinh lực đã mất và đã gây ra */
export function dongHo() {
  const p = game.p;
  let mau = p.hp;
  let mat = 0;
  let gay = 0;
  let truoc = 0;
  return {
    nguoi() {
      mat += Math.max(0, mau - p.hp);
      mau = p.hp;
    },
    trum(e: Foe | undefined) {
      if (!e) return;
      gay += Math.max(0, truoc - Math.max(0, e.hp));
      truoc = Math.max(0, e.hp);
    },
    ket: (win: boolean, sec: number): KetQua => ({ win, sec, mat: mat / p.max, gay }),
  };
}
