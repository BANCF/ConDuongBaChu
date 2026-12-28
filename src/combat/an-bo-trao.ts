// Khí ấn Dấu Vuốt của bộ Trảo (T111, docs/117): bám trên thân con mồi, hỗ trợ vồ nhảy theo dấu và nhận diện đánh sau lưng.
import type { ElementId, Foe, Seal } from '../types';
import { addSeal, sealsOf } from './seals';
import { BODY_Y } from '../core/constants';
import { addFx } from '../core/effects';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';

let traoGame: unknown = null;
let traoStats = { soVo: 0, soSauLung: 0, soChayMau: 0 };

function damBaoVan(): void {
  if (traoGame !== game) {
    traoGame = game;
    traoStats = { soVo: 0, soSauLung: 0, soChayMau: 0 };
  }
}

/** Số liệu theo dõi của bộ Trảo cho bài kiểm luật */
export function traoThongKe(): Readonly<{ soVo: number; soSauLung: number; soChayMau: number }> {
  damBaoVan();
  return traoStats;
}

/** Quái e đang mang Dấu Vuốt trên thân không */
export function coDauVuot(e: Foe): boolean {
  return game.seals.some((o) => o.w === 'trao' && o.e === e && o.t > 0);
}

/** Hướng mặt hiện tại của quái e; cọc gỗ quy ước nhìn sang trái (PI) để kiểm sau lưng nhất quán */
function huongMat(e: Foe): number {
  if (Math.hypot(e.vx, e.vy) > 6) {
    return Math.atan2(e.vy, e.vx);
  }
  if (e.k === 'coc') {
    return Math.PI;
  }
  if (e.a !== undefined) {
    return e.a;
  }
  return angleTo(e, game.p);
}

/** Người chơi (hoặc điểm gốc) đang ở nửa sau lưng của quái e */
export function sauLungQuai(e: Foe, goc: { x: number; y: number } = game.p): boolean {
  if (e.dead) {
    return false;
  }
  const tuQuaiToiGoc = angleTo(e, goc);
  return angleDiff(tuQuaiToiGoc, huongMat(e)) > 1.72;
}

/** Hệ số thưởng săn mồi khi vồ từ sau lưng hoặc vồ con đang chảy máu */
export function heSoSanMoi(e: Foe, bonus = 1.42, goc: { x: number; y: number } = game.p, chayMau = false): number {
  damBaoVan();
  const lung = sauLungQuai(e, goc);
  if (lung) {
    traoStats.soSauLung++;
  }
  if (chayMau) {
    traoStats.soChayMau++;
  }
  return lung || chayMau ? bonus : 1;
}

/** Khắc thêm Dấu Vuốt lên con mồi */
export function khacDauVuot(e: Foe): void {
  if (e.dead || e.born > 0) {
    return;
  }
  addSeal('trao', e.x, e.y, { e });
}

/** Danh sách con mồi còn sống đang mang Dấu Vuốt, xếp gần trước xa sau */
export function conMoiCoDau(goc: { x: number; y: number } = game.p, tam = 260): Foe[] {
  const ds = new Set<Foe>();
  for (const o of sealsOf('trao')) {
    if (o.e && !o.e.dead && o.e.born <= 0 && dist(goc, o.e) <= tam) {
      ds.add(o.e);
    }
  }
  return [...ds].sort((a, b) => dist(goc, a) - dist(goc, b));
}

/** Vồ nhảy người chơi áp sát (hoặc vòng ra sau lưng) con mồi e bằng walkTo để không xuyên tường */
export function voNhayToi(e: Foe, el: ElementId, raSauLung = false): void {
  damBaoVan();
  const p = game.p;
  const x0 = p.x;
  const y0 = p.y;
  const mat = huongMat(e);
  const khoang = e.r + 18;
  const tx = raSauLung ? e.x - Math.cos(mat) * khoang : e.x - Math.cos(angleTo(p, e)) * khoang;
  const ty = raSauLung ? e.y - Math.sin(mat) * khoang : e.y - Math.sin(angleTo(p, e)) * khoang;
  const buoc = 4;
  for (let i = 1; i <= buoc; i++) {
    const u = i / buoc;
    walkTo(p, x0 + (tx - x0) * u, y0 + (ty - y0) * u);
  }
  p.aim = angleTo(p, e);
  traoStats.soVo++;
  const x1 = p.x;
  const y1 = p.y;
  const c = ELEMENTS[el].c;
  addFx({
    l: 0.24,
    draw() {
      const k = clamp(1 - this.t / 0.24, 0, 1);
      gfx.line(1, c, x0, y0 - BODY_Y, x1, y1 - BODY_Y, 3.2 * k, 0.78 * k);
      gfx.line(1, '#ffffff', x0, y0 - BODY_Y, x1, y1 - BODY_Y, 1.2 * k, 0.9 * k);
      if (net.bat()) {
        net.doanTia(x0, y0 - BODY_Y, x1, y1 - BODY_Y, 4.2 * k, { el, alpha: 0.55 * k });
      }
    },
  });
}

/** Bước khung hình của Dấu Vuốt: cập nhật pha rung nhẹ của ba vệt cào trên thân con mồi */
export function anTraoBuoc(dt: number, l: Seal[]): void {
  damBaoVan();
  for (const o of l) {
    o.a += dt * 3.4;
  }
}
