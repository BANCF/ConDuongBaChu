// Khí ấn Nút Vân Ti của bộ Phất trần (T111, docs/117): các nút nối nhau bằng sợi tơ trắng căng, cứa và làm chậm quái băng qua; hỗ trợ giật tơ, siết vòng và cuốn đạn.
import type { ElementId, Foe, Seal } from '../types';
import { burstFx, ringFx } from './fx';
import { addSeal, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
import { rootAt } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';

let ptGame: unknown = null;
let ptStats = { soCuaTo: 0, soGiat: 0, soSiet: 0, soCuonDan: 0 };
let cuaCd = new WeakMap<Foe, number>();

function damBaoVan(): void {
  if (ptGame !== game) {
    ptGame = game;
    ptStats = { soCuaTo: 0, soGiat: 0, soSiet: 0, soCuonDan: 0 };
    cuaCd = new WeakMap<Foe, number>();
  }
}

/** Số liệu theo dõi của bộ Phất trần cho bài kiểm luật */
export function phatTranThongKe(): Readonly<{ soCuaTo: number; soGiat: number; soSiet: number; soCuonDan: number }> {
  damBaoVan();
  return ptStats;
}

/** Danh sách các cặp Nút Vân Ti nối nhau thành sợi tơ căng */
export function cacSoiTo(l: Seal[]): [Seal, Seal][] {
  const ds: [Seal, Seal][] = [];
  if (l.length < 2) {
    return ds;
  }
  for (let i = 0; i < l.length - 1; i++) {
    ds.push([l[i], l[i + 1]]);
  }
  if (l.length >= 3) {
    ds.push([l[l.length - 1], l[0]]);
  }
  return ds;
}

/** Khoảng cách từ điểm (px,py) tới đoạn thẳng AB */
function kcDoan(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 1e-4 ? clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1) : 0;
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

/** Bước khung hình của Nút Vân Ti: sợi tơ căng nối giữa các nút tự cứa và làm chậm quái băng qua */
export function anPhatTranBuoc(dt: number, l: Seal[]): void {
  damBaoVan();
  const el: ElementId = rootAt(0);
  for (const o of l) {
    o.a += dt * 2.2;
  }
  const soi = cacSoiTo(l);
  if (!soi.length) {
    return;
  }
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const sau = cuaCd.get(e) ?? -9;
    if (game.t < sau) {
      continue;
    }
    for (const [a, b] of soi) {
      if (kcDoan(e.x, e.y, a.x, a.y, b.x, b.y) <= 10 + e.r) {
        cuaCd.set(e, game.t + 0.85);
        e.slow = Math.max(e.slow, 2.2);
        hitFoe(e, 0.018, el, { sk: 1, noReact: 1 });
        burstFx(e.x, e.y - BODY_Y, 10, el, 0.7);
        ptStats.soCuaTo++;
        break;
      }
    }
  }
}

/** Giật mạnh mọi sợi tơ đang căng: kéo quái gần dây dọc theo sợi, cứa sát thương và làm chậm */
export function giatSoiTo(co: number, el: ElementId, o: { heSo?: number; stun?: number; rQuet?: number } = {}): Foe[] {
  damBaoVan();
  const l = sealsOf('phat_tran');
  const soi = cacSoiTo(l);
  const trung: Foe[] = [];
  if (!soi.length) {
    return trung;
  }
  const heSo = o.heSo ?? 1;
  const rQuet = o.rQuet ?? 32;
  const daTrung = new Set<Foe>();
  const c = ELEMENTS[el].c;
  for (const [a, b] of soi) {
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    addFx({
      l: 0.32,
      draw() {
        const u = this.t / 0.32;
        const k = 1 - u * 0.7;
        if (net.bat()) {
          net.doanTia(a.x, a.y - 10, b.x, b.y - 10, 2.2, { el: 'trang', el2: el, alpha: 0.95 * k });
        } else {
          gfx.line(1, '#ffffff', a.x, a.y - 10, b.x, b.y - 10, 2.2, 0.95 * k);
          gfx.line(1, c, a.x, a.y - 10, b.x, b.y - 10, 1.2, 0.8 * k);
        }
      },
    });
    for (const e of game.foes) {
      if (e.dead || e.born > 0 || daTrung.has(e)) {
        continue;
      }
      if (kcDoan(e.x, e.y, a.x, a.y, b.x, b.y) <= rQuet + e.r) {
        daTrung.add(e);
        trung.push(e);
        const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : 0;
        hitFoe(e, co * heSo, el, { sk: 1, a: angleTo(e, { x: mx, y: my }), stun: stun || undefined });
        e.slow = Math.max(e.slow, 2.6);
        if (e.k !== 'boss' && e.k !== 'coc') {
          // Kéo quái trượt dọc theo sợi tơ về phía đầu nút gần trung điểm hơn
          const tx = a.x + (b.x - a.x) * 0.5;
          const ty = a.y + (b.y - a.y) * 0.5;
          e.pull = { x: tx, y: ty, t: 0.3 };
        }
        burstFx(e.x, e.y - BODY_Y, 14, el, 0.85);
      }
    }
  }
  if (trung.length) {
    ptStats.soGiat += trung.length;
  }
  playSound('swing', 1.25, 0.42);
  return trung;
}

/** Siết khép vòng các Nút Vân Ti co gọn về tâm (tx,ty), kéo nhẹ quái trong vòng và làm chậm */
export function sietVongTo(tx: number, ty: number, tiLe = 0.58): { soNut: number; tamX: number; tamY: number } {
  damBaoVan();
  const l = sealsOf('phat_tran');
  if (!l.length) {
    return { soNut: 0, tamX: tx, tamY: ty };
  }
  let cx = 0;
  let cy = 0;
  for (const o of l) {
    cx += o.x;
    cy += o.y;
  }
  cx = (cx / l.length + tx) * 0.5;
  cy = (cy / l.length + ty) * 0.5;
  for (const o of l) {
    o.x = cx + (o.x - cx) * tiLe;
    o.y = cy + (o.y - cy) * tiLe;
    o.t = Math.min(18, o.t + 2.5);
  }
  ptStats.soSiet++;
  ringFx(cx, cy, 62, '#eef6ff', 0.34, 0);
  return { soNut: l.length, tamX: cx, tamY: cy };
}

/** Cuốn đạn địch trong bán kính r quanh (x,y), hóa tối đa 2 viên thành Nút Vân Ti mới */
export function cuonDanThanhTo(x: number, y: number, r: number, el: ElementId): number {
  damBaoVan();
  let so = 0;
  let dat = 0;
  const c = ELEMENTS[el].c;
  for (let i = game.shots.length - 1; i >= 0; i--) {
    const s = game.shots[i];
    if (!s.foe || dist({ x, y }, s) > r + s.r) {
      continue;
    }
    const sx = s.x;
    const sy = s.y;
    game.shots.splice(i, 1);
    so++;
    ptStats.soCuonDan++;
    ringFx(sx, sy, 22, c, 0.25, 0);
    if (dat < 2) {
      addSeal('phat_tran', sx, sy);
      dat++;
    }
  }
  if (so > 0) {
    playSound('parry', 1.28, 0.48);
  }
  return so;
}
