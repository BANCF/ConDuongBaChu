// Khí ấn Xoáy Triều của bộ Đinh ba (T111, docs/117): xoáy nước nhỏ màu theo linh căn hút nhẹ quái gần; theo dõi số lớp sóng (1..3) trên từng con quái, trúng đủ ba lớp sóng kích Tam Trùng Triều chịu mạnh thêm.
import type { Foe, Seal } from '../types';
import { sealCount } from './seals';
import { floatText } from '../core/effects';
import { angleTo, dist } from '../core/math';
import { game } from '../core/state';
import { walkTo } from '../core/world';

interface TrieuSlot {
  tang: number;
  den: number;
}

interface DinhBaBoState {
  soHut: number;
  soDuBaLop: number;
}

/** Lúc hiện chữ gần nhất: cả bầy đủ ba lớp cùng lúc thì chỉ hiện một chữ */
let lucChu = -9;
let dbGame: unknown = null;
let dbMap = new WeakMap<Foe, TrieuSlot>();
let dbSt: DinhBaBoState = { soHut: 0, soDuBaLop: 0 };

function layDb(): { map: WeakMap<Foe, TrieuSlot>; st: DinhBaBoState } {
  if (dbGame !== game) {
    dbGame = game;
    dbMap = new WeakMap<Foe, TrieuSlot>();
    dbSt = { soHut: 0, soDuBaLop: 0 };
  }
  return { map: dbMap, st: dbSt };
}

/** Số liệu theo dõi của bộ Đinh ba cho bài kiểm luật */
export function dinhBaThongKe(): Readonly<DinhBaBoState> {
  return layDb().st;
}

/** Số lớp sóng đang ngấm trên con quái e (0..3) còn hiệu lực */
export function soLopSong(e: Foe): number {
  if (e.dead) {
    return 0;
  }
  const s = layDb().map.get(e);
  return s && s.den > game.t ? s.tang : 0;
}

/** Con quái e đã trúng đủ ba lớp sóng chưa */
export function duBaLop(e: Foe): boolean {
  return soLopSong(e) >= 3;
}

/** Ghi nhận con quái e vừa trúng một lớp sóng; đạt đủ 3 lớp sẽ kích Tam Trùng Triều trong 4,5 giây */
export function ghiLopSong(e: Foe, them = 1): number {
  if (e.dead || e.born > 0) {
    return 0;
  }
  const { map, st } = layDb();
  const cur = map.get(e);
  const cu = cur && cur.den > game.t ? cur.tang : 0;
  const moi = Math.min(3, cu + them);
  map.set(e, { tang: moi, den: game.t + 4.5 });
  if (cu < 3 && moi >= 3) {
    st.soDuBaLop++;
    if (game.mode === 'world' && (game.t < lucChu || game.t - lucChu > 1.5)) {
      lucChu = game.t;
      floatText(e.x, e.y - 38, 'tam trùng triều', '#9ce6ff', 1.05);
    }
  }
  return moi;
}

/** Chụp tập các con quái đã trúng đủ ba lớp sóng tại lúc mở chiêu */
export function chupBaLop(ds: Foe[]): Set<Foe> {
  const s = new Set<Foe>();
  for (const e of ds) {
    if (duBaLop(e)) {
      s.add(e);
    }
  }
  return s;
}

/** Kiểm tra đủ ấn Xoáy Triều */
export const dinhBaDuAn = (n = 3): boolean => sealCount('dinh_ba') >= n;

/** Bước khung hình của Xoáy Triều: quay xoáy nước và hút nhẹ quái thường lại gần tâm xoáy bằng walkTo */
export function anDinhBaBuoc(dt: number, l: Seal[]): void {
  const { st } = layDb();
  for (const o of l) {
    o.a += dt * 4.2;
    for (const e of game.foes) {
      if (e.dead || e.born > 0 || e.k === 'boss' || e.k === 'coc') {
        continue;
      }
      const d = dist(o, e);
      if (d > 10 && d < 76) {
        const dir = angleTo(e, o);
        const buoc = Math.min(d - 8, 24 * dt);
        walkTo(e, e.x + Math.cos(dir) * buoc, e.y + Math.sin(dir) * buoc);
        st.soHut++;
      }
    }
  }
}
