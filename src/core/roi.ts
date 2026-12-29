// Món rơi trên đất (T31): nảy ra, nằm chờ, lại gần thì bay vào người. Yêu đan, bí kíp, trang bị, linh thạch đều đi qua đây.
import { COIN_CHEST, COIN_DROP, LINH_THACH } from '../data/gia';
import { TAP_VAT, TAP_VAT_CUA, TAP_VAT_DROP, TAP_VAT_PHAM } from '../data/tap-vat';
import {
  GEAR_DROP,
  GRADE_RATE,
  GRADE_RATE_BOSS,
  HO_KHI_PHU,
  TINH_THACH,
  TINH_THACH_DROP,
  TINH_THACH_ROOT,
  YEU_COT,
  YEU_COT_DROP,
} from '../data/trang-bi';
import { ELEMENTS } from '../data/elements';
import { NGOC_IDS, NGOC_KHAM, NGOC_MAX, NGOC_TINH_ANH_RATE, type NgocId } from '../data/ngoc-kham';
import { REGIONS } from '../data/regions';
import { DROP_MAGNET_R } from '../data/tu-vi';
import { DEPTH_TOP, drawSprite, gfx, net } from '../render/view';
import type { ElementId } from '../types';
import { playSound } from './audio';
import { addFx, addSparks, floatText } from './effects';
import { emit } from './events';
import { isHoiSinhChan } from './hoi-sinh';
import { chuLinhThach, tachLinhThach } from './gia';
import { TAU, dist, rand } from './math';
import { capOf, gradeColor, phamOf } from './pham-cap';
import { prog, type FoeClass, type GearItem } from './progress';
import { addNgoc } from './ngoc-kham';
import { phucThu } from './phuc-thu';
import { build, game } from './state';
import { pushNews } from './tin';
import { addGear, gearDef, gearNews, rollGear } from './trang-bi';
import { currentRegion } from './world';

export interface DropLook {
  x: number;
  y: number;
  c: string;
  /** khung hình nằm trên đất; không có thì là đốm sáng */
  ic?: string;
  s?: number;
  /** giây nằm chờ */
  l?: number;
  /** cột sáng cho món quý */
  beam?: boolean;
  /** phẩm cấp đồ rơi 0..4 (trắng, lục, lam, tím, cam) cho cột sáng nét cao */
  pham?: number;
  /** hút từ xa hơn */
  r?: number;
  onPick: () => void;
}

/** Thả một món xuống đất */
export function dropThing(o: DropLook) {
  const a = rand(TAU);
  let vx = Math.cos(a) * 38;
  let vy = Math.sin(a) * 23;
  let ox = o.x;
  let oy = o.y;
  let pulled = false;
  const R = (o.r ?? DROP_MAGNET_R) * phucThu('nhat');
  const pham = o.pham ?? (o.beam ? 3 : 1);
  addFx({
    l: o.l ?? 120,
    lay: 0,
    roi: true,
    up(dt: number) {
      const p = game.p;
      if (p.dead || isHoiSinhChan()) {
        return;
      }
      const d = dist(p, { x: ox, y: oy });
      if (d < R && this.t > 0.45) {
        pulled = true;
      }
      if (pulled) {
        const k = Math.min(1, dt * 10);
        ox += (p.x - ox) * k;
        oy += (p.y - 10 - oy) * k;
        if (d < 14) {
          o.onPick();
          net.nhatDo(p.x, p.y, o.c, pham);
          this.t = this.l;
        }
        return;
      }
      ox += vx * dt;
      oy += vy * dt;
      vx *= 0.9;
      vy *= 0.9;
    },
    draw() {
      const bob = Math.sin(this.t * 3.4) * 2.2;
      if (net.bat()) {
        net.doRoi(ox, oy, bob, o.c, pham, this.t, pulled, game.p.x, game.p.y, !!o.ic);
      } else {
        gfx.glow(ox, oy - 7 + bob, o.ic ? 20 : 14, o.c, 0.75);
        if (o.beam) {
          // cột sáng mảnh đứng trên món quý để thấy từ xa
          drawSprite('px', ox, oy - 26, {
            sx: 1.1,
            sy: 26,
            t: o.c,
            a: 0.32 + 0.1 * Math.sin(this.t * 5),
            add: 1,
            d: DEPTH_TOP + 207,
          });
          drawSprite('px', ox, oy - 26, { sx: 0.4, sy: 26, t: '#ffffff', a: 0.4, add: 1, d: DEPTH_TOP + 208 });
        }
        drawSprite('glow', ox, oy - 7 + bob, { s: o.ic ? 0.2 : 0.12, t: o.c, a: 0.92, add: 1, d: DEPTH_TOP + 209 });
      }
      if (o.ic) {
        drawSprite(o.ic, ox, oy - 8 + bob, { s: o.s ?? 0.5, d: DEPTH_TOP + 210 });
      }
      gfx.ell(0, '#000000', ox, oy + 1, o.ic ? 7 : 5, o.ic ? 2.5 : 2, 0.25);
    },
  });
}

/** Nhặt xong: chữ nổi và tia sáng */
const cheer = (s: string, c: string, up = 58) => {
  const p = game.p;
  floatText(p.x, p.y - up, s, c, 1);
  addSparks(p.x, p.y - 14, c, 10, 70);
};

export function dropGear(x: number, y: number, i: GearItem) {
  const topTier = phamOf(i.g) === 3 && capOf(i.g) >= 2;
  const c = topTier ? '#ffa448' : gradeColor(i.g);
  const d = gearDef(i);
  const ph = topTier ? 4 : phamOf(i.g);
  dropThing({
    x,
    y,
    c,
    ic: d.ic,
    s: 0.52,
    l: 240,
    beam: ph >= 2,
    pham: ph,
    onPick() {
      if (addGear(i)) {
        gearNews(i);
      }
      cheer(d.n, c, 62);
      playSound(phamOf(i.g) >= 2 ? 'level_up' : 'unlock', 1.3, 0.35);
    },
  });
}

export function addCoin(n: number) {
  prog.coin += n;
  emit('progress');
}

export function dropCoin(x: number, y: number, n: number) {
  // viên nằm trên đất mang màu phẩm cao nhất trong số rơi ra
  const ph = tachLinhThach(n)[0][1];
  const top = LINH_THACH.pham[ph];
  dropThing({
    x,
    y,
    c: top.c,
    ic: top.ic,
    s: n >= 20 ? 0.4 : 0.26,
    pham: Math.min(4, ph),
    r: DROP_MAGNET_R * 1.6,
    onPick() {
      addCoin(n);
      floatText(game.p.x, game.p.y - 46, n < 10 ? `+${n} linh thạch` : `+${chuLinhThach(n)}`, top.c, 0.8);
    },
  });
}

export function addYeuCot(n: number) {
  prog.mat.yeuCot += n;
  emit('progress');
}

export function addTinhThach(el: ElementId, n = 1) {
  prog.mat.tinhThach[el] = (prog.mat.tinhThach[el] ?? 0) + n;
  emit('progress');
}

export function addHoPhu(n = 1) {
  prog.mat.hoPhu += n;
  emit('progress');
}

export function dropHoPhu(x: number, y: number, n = 1) {
  dropThing({
    x,
    y,
    c: HO_KHI_PHU.c,
    ic: HO_KHI_PHU.ic,
    s: 0.46,
    l: 240,
    beam: true,
    pham: 3,
    onPick() {
      addHoPhu(n);
      cheer(`+${n} ${HO_KHI_PHU.n}`, HO_KHI_PHU.c, 60);
      pushNews(`Nhặt ${n > 1 ? n + ' ' : ''}${HO_KHI_PHU.n}`, HO_KHI_PHU.c, HO_KHI_PHU.ic);
      playSound('level_up', 1.25, 0.35);
    },
  });
}

export function dropNgoc(x: number, y: number, id: NgocId, bac: number) {
  const d = NGOC_KHAM[id];
  dropThing({
    x,
    y,
    c: d.c,
    ic: d.ic,
    s: 0.46,
    l: 240,
    beam: bac >= 4,
    pham: Math.min(4, Math.ceil(bac / 2)),
    onPick() {
      addNgoc(id, bac, 1);
      cheer(`+1 ${d.n} bậc ${bac}`, d.c, 60);
      pushNews(`Nhặt ${d.n} bậc ${bac}`, d.c, d.ic);
      playSound(bac >= 4 ? 'level_up' : 'unlock', 1.25, 0.35);
    },
  });
}

export function dropMat(x: number, y: number, el: ElementId | null, n = 1) {
  const name = el ? `${TINH_THACH.n} ${ELEMENTS[el].n}` : YEU_COT.n;
  const c = el ? ELEMENTS[el].c : YEU_COT.c;
  dropThing({
    x,
    y,
    c,
    ic: el ? TINH_THACH.ic : YEU_COT.ic,
    s: 0.42,
    pham: el ? 2 : 1,
    onPick() {
      if (el) {
        addTinhThach(el, n);
      } else {
        addYeuCot(n);
      }
      cheer(`+${n} ${name}`, c);
      pushNews(`Nhặt ${n > 1 ? n + ' ' : ''}${name.toLowerCase()}`, c);
    },
  });
}

/** Tạp vật (T32): chỉ để bán ở Đa Bảo Các */
export function addJunk(id: string, ph: number, n = 1) {
  const k = `${id}.${ph}`;
  prog.junk[k] = (prog.junk[k] ?? 0) + n;
  emit('progress');
}

function dropJunk(x: number, y: number, id: string, ph: number) {
  const d = TAP_VAT[id];
  const c = LINH_THACH.pham[ph].c;
  dropThing({
    x,
    y,
    c,
    ic: d.ic,
    s: 0.44,
    pham: Math.min(4, ph),
    onPick() {
      addJunk(id, ph);
      cheer(d.n, c, 50);
      pushNews(`Nhặt ${d.n.toLowerCase()}, ${TAP_VAT_PHAM[ph]}`, c, d.ic);
    },
  });
}

const rollPham = (rate: readonly number[]) => {
  let k = rand();
  const i = rate.findIndex((r) => (k -= r) < 0);
  return i < 0 ? rate.length - 1 : i;
};

/** Hệ của tinh thạch rơi ra: phần lớn hợp linh căn của mình */
export const rollStoneEl = (): ElementId =>
  rand() < TINH_THACH_ROOT
    ? build.root[Math.floor(rand(build.root.length)) % build.root.length]
    : (REGIONS[currentRegion()]?.el ?? 'bang');

const between = ([a, b]: readonly [number, number]) => Math.round(rand(a, b));

/** Quái chết trong thế giới: linh thạch, trang bị, nguyên liệu, tạp vật. mul là hệ số chênh cảnh giới (quái xám thì 0).
 * junk là mã trong TAP_VAT_CUA, thử lần lượt; không có thì không để lại tạp vật */
export function dropLoot(x: number, y: number, cls: FoeClass, realm: number, mul: number, junk: string[] = []) {
  if (mul <= 0) {
    return;
  }
  const at = () => [x + rand(-14, 14), y + rand(-8, 8)] as const;
  const coin = Math.max(1, Math.round(between(COIN_DROP[cls]) * 2 ** (realm - 1) * Math.min(1, mul) * phucThu('thach')));
  dropCoin(...at(), coin);
  const boss = cls == 'trum';
  const n = cls == 'trum' ? between(GEAR_DROP.trum) : rand() < GEAR_DROP[cls] * mul ? 1 : 0;
  for (let i = 0; i < n; i++) {
    dropGear(...at(), rollGear(boss ? GRADE_RATE_BOSS : GRADE_RATE, realm));
  }
  const cot = YEU_COT_DROP[cls];
  if (cot >= 1 || rand() < cot * mul) {
    dropMat(...at(), null, Math.max(1, Math.floor(cot)));
  }
  if (TINH_THACH_DROP[cls] > 0 && rand() < TINH_THACH_DROP[cls] * mul) {
    dropMat(...at(), rollStoneEl());
  }
  const kinds = junk.map((k) => TAP_VAT_CUA[k]).find(Boolean);
  if (kinds) {
    const m = boss ? TAP_VAT_DROP.trum : rand() < TAP_VAT_DROP[cls as 'thuong'] * mul ? 1 : 0;
    for (let i = 0; i < m; i++) {
      const id = kinds[Math.floor(rand(kinds.length)) % kinds.length];
      dropJunk(...at(), id, rollPham(boss ? GRADE_RATE_BOSS : GRADE_RATE));
    }
  }
  // Trùm thường có 8% rơi một lá Hộ Khí Phù (T82), gieo sau cùng để không đổi thứ tự ngẫu nhiên cũ
  if (boss && rand() < HO_KHI_PHU.trumRate) {
    dropHoPhu(...at(), 1);
  }
  // Ngọc khảm (T83), gieo sau cùng: tinh anh 10% bậc 1, trùm 1 viên bậc max(1, realm - 1)
  if (boss) {
    const id = NGOC_IDS[Math.floor(rand(NGOC_IDS.length)) % NGOC_IDS.length];
    dropNgoc(...at(), id, Math.max(1, Math.min(NGOC_MAX, realm - 1)));
  } else if (cls == 'tinhAnh' && rand() < NGOC_TINH_ANH_RATE * Math.min(1, mul)) {
    const id = NGOC_IDS[Math.floor(rand(NGOC_IDS.length)) % NGOC_IDS.length];
    dropNgoc(...at(), id, 1);
  }
}

/** Rương bí cảnh: linh thạch, một hai món trang bị, tinh thạch, một viên ngọc khảm. realm là cảnh giới của trùm giữ rương */
export function chestLoot(x: number, y: number, realm = prog.realm) {
  dropCoin(x + rand(-20, 20), y + 14, between(COIN_CHEST));
  const n = between(GEAR_DROP.ruong);
  for (let i = 0; i < n; i++) {
    dropGear(x + rand(-34, 34), y + rand(6, 22), rollGear(GRADE_RATE_BOSS, realm));
  }
  dropMat(x + rand(-30, 30), y + 18, rollStoneEl());
  const id = NGOC_IDS[Math.floor(rand(NGOC_IDS.length)) % NGOC_IDS.length];
  dropNgoc(x + rand(-24, 24), y + 20, id, Math.max(1, Math.min(NGOC_MAX, realm - 1)));
}
