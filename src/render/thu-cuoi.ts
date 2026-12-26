// Vẽ tọa kỵ và linh thú theo người (T59, docs/87): tấm hình chỉ tải khi có người cần. Tọa kỵ vẽ hai lớp, người ngồi kẹp giữa:
// cả con ở sau, rồi phần thân gần người xem đè lên chân người. Người chơi khác trong khu cũng vẽ bằng các hàm này.
import { taiHinh } from '../assets';
import { reducedMotion } from '../core/env';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { HAO_THU } from '../data/hao-thu';
import type { ThuId } from '../data/thu-cuoi';
import { THU_GHE, THU_TAM } from '../data/thu-tam';
import type { Hero, SpriteOptions } from '../types';
import { lapLanh, quangOm } from './hao-thu';
import { moTam, nhipThu, thuCot, thuHuong } from './tam-thu';
import { laBay, veSauBay } from './thu-bay';
import { UNIT, drawSprite, scene, toPxY } from './view';

const LINEAR = 0;
/** Tranh gấp đôi cỡ cảnh */
export const THU_PHONG = 2;
const hen: Record<string, number> = {};
/** Người ngồi lún xuống bấy nhiêu để chân khuất sau tấm phủ yên */
const LUN = 11;

function gan(id: ThuId, img: HTMLImageElement): void {
  const T = scene.textures;
  if (T.exists('K' + id)) {
    return;
  }
  const [w, h, ax, ay] = THU_TAM[id];
  const tam = moTam(id, img);
  const t = tam instanceof HTMLCanvasElement ? T.addCanvas('K' + id, tam)! : T.addImage('K' + id, tam)!;
  t.setFilter(LINEAR);
  for (let r = 0; r < Math.round(tam.height / h); r++) {
    for (let i = 0; i < thuCot(id); i++) {
      const f = t.add(`K/${id}/${r}/${i}`, 0, i * w, r * h, w, h)!;
      f.customPivot = true;
      f.pivotX = ax / w;
      f.pivotY = ay / h;
    }
  }
}

/** Tấm hình đã sẵn sàng chưa; chưa thì bắt đầu tải, hỏng thì lát sau thử lại */
export function tamThu(id: ThuId): boolean {
  const T = scene?.textures;
  if (!T) {
    return false;
  }
  if (T.exists('K' + id)) {
    return true;
  }
  if ((hen[id] ?? 0) <= performance.now()) {
    hen[id] = Infinity;
    taiHinh(`hinh/ky/${id}.webp`)
      .then((img) => gan(id, img))
      .catch(() => (hen[id] = performance.now() + 15000));
  }
  return false;
}

/** Con đang cưỡi và vẽ được, hoặc null */
export function dangCuoi(p: Hero): ThuId | null {
  const id = game.cuoi && !(p.form > 0) && !p.dead ? prog.thu.ky : null;
  return id && tamThu(id) ? id : null;
}

const traiCu = new WeakMap<Hero, boolean>();
/** Quay mặt sang trái: đi gần thẳng đứng thì giữ phía cũ, kẻo hình lật qua lật lại */
function trai(p: Hero): boolean {
  const c = Math.cos(p.moving ? p.ma : p.aim);
  const v = Math.abs(c) < 0.12 ? (traiCu.get(p) ?? c < 0) : c < 0;
  traiCu.set(p, v);
  return v;
}

export interface TheCuoi {
  /** người nhấc lên bấy nhiêu điểm ảnh của cảnh */
  z: number;
  /** người quay theo con thú: con chỉ có tranh nhìn nghiêng thì người luôn ngồi nghiêng */
  huong: { r: number; fx: boolean } | null;
  /** vẽ phần thân thú nằm trước người */
  truoc: () => void;
}

/** Hạt lấp lánh quanh con thú, tâm và cỡ lấy từ ô tranh của nó */
function haoQuanh(id: ThuId, x: number, y: number, fx: boolean, a: number, d: number, n: number, hat: number): void {
  const [w, h, ax, ay] = THU_TAM[id];
  const lech = (w / 2 - ax) / THU_PHONG;
  lapLanh(
    { x: x + ((fx ? -1 : 1) * lech) / UNIT, y, z: (ay - h * 0.54) / THU_PHONG, rx: w * 0.23, rz: h * 0.21, d, n, hat },
    HAO_THU[id],
    a,
  );
}

/** Vẽ con thú dưới người. r: hướng nhìn của người (0 trước, 1 ngang, 2 sau). */
export function veToaKy(p: Hero, id: ThuId, r: number, a: number): TheCuoi {
  const T = reducedMotion ? 0 : game.t;
  const [i, tho] = nhipThu(id, !!p.moving, T);
  const l = trai(p);
  const n = thuHuong(id);
  const mot = n === 1;
  r = mot ? 0 : r;
  const fx = r === 2 && !mot ? !l : l;
  const [gx, gz] = THU_GHE[id]![r][i];
  const x = p.x - ((fx ? -1 : 1) * gx) / UNIT;
  const nen = 100 + toPxY(p.y);
  const o: SpriteOptions = { fx, a, lit: 1, bong: 1, sy: tho, d: nen - 2.2 };
  drawSprite('sh', p.x, p.y, { d: 21, a: 0.4 * a, sx: 1.5, sy: 0.95 });
  const bay = laBay(id);
  if (bay) {
    veSauBay(p, id, fx, i, x, a, nen);
  }
  quangOm(`K/${id}/${r}/${i}`, x, p.y, o, HAO_THU[id], a, nen - 2.25);
  drawSprite(`K/${id}/${r}/${i}`, x, p.y, o);
  haoQuanh(id, x, p.y, fx, a, nen, game.khung ? 3 : 11, 0);
  return {
    z: gz * tho - LUN,
    huong: mot ? { r: 1, fx: l } : null,
    truoc: () => {
      drawSprite(`K/${id}/${r + n}/${i}`, x, p.y, { fx, a, lit: 1, sy: tho, d: nen + 1.7 });
    },
  };
}

/** Tên trên đầu nhấc theo bấy nhiêu điểm ảnh khi đang cưỡi */
export function cuoiCao(): number {
  const id = dangCuoi(game.p);
  return id ? THU_GHE[id]!.at(-1)![0][1] - LUN : 0;
}

interface Theo {
  x: number;
  y: number;
  t: number;
  trai: boolean;
  r: number;
  di: boolean;
}
const theo = new WeakMap<Hero, Theo>();
/** Linh thú đứng cách người bấy nhiêu, xa hơn chừng kia thì nhảy thẳng tới */
const CACH = 26;
const XA = 260;

/** Linh thú lẽo đẽo sau người: ở phía lưng, người dừng thì nó dừng cạnh chân */
export function veLinhThu(p: Hero): void {
  const id = prog.thu.linh;
  if (!id || p.dead || game.mode === 'menu' || !tamThu(id)) {
    return;
  }
  const lung = trai(p) ? 1 : -1;
  const dx0 = p.x + lung * CACH;
  const dy0 = p.y + 5;
  let s = theo.get(p);
  if (!s || Math.hypot(s.x - p.x, s.y - p.y) > XA) {
    s = { x: dx0, y: dy0, t: game.t, trai: lung > 0, r: 1, di: false };
    theo.set(p, s);
  }
  const dt = Math.min(0.1, Math.max(0, game.t - s.t));
  s.t = game.t;
  const dx = dx0 - s.x;
  const dy = dy0 - s.y;
  const d = Math.hypot(dx, dy);
  // đang đứng thì phải lệch hẳn mới nhấc chân, khỏi giật từng chút
  s.di = d > (s.di ? 3 : 15);
  if (s.di) {
    const v = Math.min(d, Math.max(70, d * 3.6) * dt);
    s.x += (dx / d) * v;
    s.y += (dy / d) * v;
    if (Math.abs(dx) > 4) {
      s.trai = dx < 0;
    }
    s.r = Math.abs(dx) > Math.abs(dy) * 0.7 ? 1 : dy > 0 ? 0 : 2;
  } else {
    s.r = 0;
  }
  const T = reducedMotion ? 0 : game.t;
  const [i, tho] = nhipThu(id, s.di, T);
  drawSprite('sh', s.x, s.y, { d: 21, a: 0.32, sx: 0.55, sy: 0.4 });
  const mot = thuHuong(id) === 1;
  const f = `K/${id}/${mot ? 0 : s.r}/${i}`;
  const o: SpriteOptions = { fx: s.r === 2 && !mot ? !s.trai : s.trai, sy: tho, lit: 1 };
  const nen = 100 + toPxY(s.y);
  quangOm(f, s.x, s.y, o, HAO_THU[id], 1, nen - 0.05);
  drawSprite(f, s.x, s.y, o);
  haoQuanh(id, s.x, s.y, !!o.fx, 1, nen, game.khung ? 2 : 6, 1.7);
}
