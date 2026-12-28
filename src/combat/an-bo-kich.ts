// Khí ấn Chiến Kỳ Ấn của bộ Kích (T111, docs/117): cờ chiến dấu móc bám trên quái, lưỡi ngạnh móc kéo con mồi về gần rồi đâm xuyên; đánh con mang cờ từ cách 90 đơn vị trở lên hoặc ngay sau khi lao tới mạnh thêm.
import type { ElementId, Foe, Seal } from '../types';
import { noTrung, ringFx } from './fx';
import { addSeal, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';

interface KichBoState {
  lucLao: number;
  soMocKeo: number;
  soXa90: number;
  soLaoToi: number;
  /** con vừa bị móc từ xa: tới lúc nào thì vẫn tính là đánh từ xa, dù đã bị kéo lại gần */
  mocXa: Map<Foe, number>;
}

let kichGame: unknown = null;
let kichSt: KichBoState = { lucLao: -9, soMocKeo: 0, soXa90: 0, soLaoToi: 0, mocXa: new Map() };

function layKich(): KichBoState {
  if (kichGame !== game) {
    kichGame = game;
    kichSt = { lucLao: -9, soMocKeo: 0, soXa90: 0, soLaoToi: 0, mocXa: new Map() };
  }
  return kichSt;
}

/** Số liệu theo dõi của bộ Kích cho bài kiểm luật */
export function kichThongKe(): Readonly<KichBoState & { vuaLaoToi: boolean }> {
  const s = layKich();
  return { ...s, vuaLaoToi: vuaLaoToiKich() };
}

/** Ghi nhận vừa lao xung phong (mở cửa sổ 1,5 giây cho đòn kích tiếp theo) */
export function ghiXungPhongKich(): void {
  layKich().lucLao = game.t;
}

/** Đang ngay sau khi lướt né (p.dash?.g) hoặc lao xung phong trong 1,5 giây không */
export function vuaLaoToiKich(): boolean {
  const s = layKich();
  const p = game.p;
  if (p.dash?.g) {
    s.lucLao = game.t;
    return true;
  }
  return s.lucLao >= 0 && game.t >= s.lucLao && game.t - s.lucLao <= 1.5;
}

/** Quái e đang mang Chiến Kỳ Ấn không */
export function coChienKy(e: Foe): boolean {
  return game.seals.some((o) => o.w === 'kich' && o.e === e && o.t > 0);
}

/** Cắm thêm Chiến Kỳ Ấn lên con mồi e */
export function khacChienKy(e: Foe): void {
  if (e.dead || e.born > 0) {
    return;
  }
  addSeal('kich', e.x, e.y, { e });
}

/**
 * Hệ số thế xung trận của Kích:
 * Mạnh thêm 42..45% nếu đánh con đang mang Chiến Kỳ Ấn từ cách 90 đơn vị trở lên,
 * HOẶC ngay sau khi lao tới (trong 1,5 giây sau lướt né hay xung phong).
 */
export function heSoXungTran(e: Foe, bonus = 1.42, goc: { x: number; y: number } = game.p, vuaLao = vuaLaoToiKich()): number {
  const s = layKich();
  const xa90 = coChienKy(e) && (dist(goc, e) >= 90 || (s.mocXa.get(e) ?? -1) > game.t);
  if (xa90) {
    s.soXa90++;
  }
  if (vuaLao) {
    s.soLaoToi++;
  }
  return xa90 || vuaLao ? bonus : 1;
}

/**
 * Lưỡi ngạnh của Kích MÓC kéo các con mồi mang Chiến Kỳ Ấn (hoặc trong danh sách ds) về gần điểm (tx, ty)
 * bằng walkTo để không xuyên tường, không kéo trùm và cọc gỗ; gộp toàn bộ vệt móc vào MỘT addFx.
 */
export function mocKeoChienKy(
  tx: number,
  ty: number,
  co: number,
  el: ElementId,
  o: {
    ds?: Foe[];
    bonus?: number;
    goc?: { x: number; y: number };
    vuaLao?: boolean;
    slow?: number;
    stun?: number;
    noReact?: boolean;
  } = {},
): Foe[] {
  const st = layKich();
  const list = o.ds ?? [
    ...new Set(
      sealsOf('kich')
        .map((q) => q.e)
        .filter((e): e is Foe => !!e && !e.dead && e.born <= 0),
    ),
  ];
  if (!list.length) {
    return [];
  }
  const c = ELEMENTS[el].c;
  const goc = o.goc ?? game.p;
  const vuaLao = o.vuaLao ?? vuaLaoToiKich();
  const bonus = o.bonus ?? 1.44;
  const doan: { x0: number; y0: number; x1: number; y1: number; dir: number }[] = [];
  for (const e of list) {
    if (e.dead || e.born > 0) {
      continue;
    }
    // xét xa gần trước khi kéo, kéo xong thì con mồi đã ở sát người
    if (coChienKy(e) && dist(goc, e) >= 90) {
      st.mocXa.set(e, game.t + 1.5);
    }
    const d = dist(e, { x: tx, y: ty });
    const dir = angleTo(e, { x: tx, y: ty });
    doan.push({ x0: e.x, y0: e.y, x1: tx, y1: ty, dir });
    if (e.k !== 'boss' && e.k !== 'coc' && d > 18) {
      const keo = Math.min(d - 16, 48);
      walkTo(e, e.x + Math.cos(dir) * keo, e.y + Math.sin(dir) * keo);
      e.pull = { x: tx, y: ty, t: 0.24 };
    }
    if (co > 0) {
      const m = heSoXungTran(e, bonus, goc, vuaLao);
      const stun = o.stun && e.k !== 'boss' ? Math.min(0.6, o.stun) : undefined;
      hitFoe(e, co * m, el, o.noReact ? { noReact: 1, a: dir, stun } : { sk: 1, a: dir, stun });
    }
    if (o.slow) {
      e.slow = Math.max(e.slow, o.slow);
    }
    noTrung(e, 14, el, 0.85);
    st.soMocKeo++;
  }
  const L = 0.34;
  addFx({
    l: L,
    draw() {
      const u = clamp(this.t / L, 0, 1);
      const k = 1 - u * 0.55;
      for (const q of doan) {
        gfx.line(1, c, q.x0, q.y0 - BODY_Y, q.x1, q.y1 - BODY_Y, 2.4 * k, 0.82 * k);
        gfx.line(1, '#ffffff', q.x0, q.y0 - BODY_Y, q.x1, q.y1 - BODY_Y, 1.0 * k, 0.9 * k);
        if (net.bat()) {
          net.chem(q.x0, q.y0 - BODY_Y, 18, q.dir + Math.PI * 0.6, u, {
            el,
            el2: 'trang',
            cung: 1.8,
            day: 0.2,
            alpha: 0.86 * k,
            tranh: 0,
          });
        }
      }
    },
  });
  ringFx(tx, ty, 38, c, 0.26, 0);
  playSound('swing', 1.16, 0.46);
  return list;
}

/** Bước khung hình của Chiến Kỳ Ấn: cập nhật mốc lướt né p.dash?.g (chạy cả khi chưa có ấn) và phất cờ trên con mồi */
export function anKichBuoc(dt: number, l: Seal[]): void {
  const s = layKich();
  const p = game.p;
  if (p.dash?.g) {
    s.lucLao = game.t;
  }
  for (const o of l) {
    o.a += dt * 4.5;
  }
}
