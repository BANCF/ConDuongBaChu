// Khuôn dựng đại chiêu Địa, Thiên, Linh cấp (T56 đợt 2, docs/77): vật khổng lồ giáng xuống, thú linh bay xuyên, vùng trận, pháp tướng, vụ nổ lớn.
// Máy có card đồ họa thì vẽ bằng lớp nét cao và tranh hư ảnh; máy không có thì còn vòng sáng, vụ nổ và binh khí điểm ảnh.
import type { ElementId, Foe, WeaponId } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, ringFx } from '../combat/fx';
import { nutDat } from '../combat/hu-anh';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, LoaiHat, OAnh, UNIT, drawSprite, gfx, net, toPxX, toPxY, tenBinh } from '../render/view';
import { foesIn } from './shared';

export type Huong = [x: number, y: number, a: number];

/** Độ rõ của một cảnh dài l giây: hiện dần trong `vao` giây, tan trong `ra` giây cuối */
export const hien = (t: number, l: number, vao = 0.16, ra = 0.3) => clamp(t / vao, 0, 1) * clamp((l - t) / ra, 0, 1);
/** Tuổi của hư ảnh: đứng yên ở nấc rõ nhất, `ra` giây cuối mới tan rã */
export const tuoi = (t: number, l: number, ra = 0.35) => (t < l - ra ? 0.34 : 0.34 + 0.66 * clamp((t - l + ra) / ra, 0, 1));
export const muot = (u: number) => u * u * (3 - 2 * u);
const gon = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const KHUNG_CU: Partial<Record<WeaponId, string>> = { kiem: 'fly', dao: 'daoh', thuong: 'spr' };

/** Binh khí khổng lồ, mũi chỉ theo góc rot; dai tính bằng đơn vị của cảnh */
export function veBinh(w: WeaponId, el: ElementId, x: number, y: number, rot: number, dai: number, a = 1, quang = 1.3) {
  if (net.hinh(tenBinh(w, el), toPxX(x), toPxY(y), dai * UNIT, rot, { el, alpha: a, quang })) {
    return;
  }
  drawSprite(KHUNG_CU[w] ?? 'fly', x, y, { r: rot, s: dai / 15, a, d: DEPTH_TOP + 8 });
  gfx.glow(x, y, dai * 0.4, ELEMENTS[el].c, 0.5 * a);
}

/** Hư ảnh vẽ tay đứng yên */
export function veAnh(
  o: OAnh,
  el: ElementId,
  x: number,
  y: number,
  r: number,
  a = 1,
  q: { tuoi?: number; rot?: number; nhuom?: number; sang?: number; det?: number; lat?: boolean; seed?: number } = {},
) {
  if (net.bat()) {
    net.anh(o, x, y, r, q.tuoi ?? 0.34, { el, alpha: a, nhuom: 0.3, sang: 0.9, seed: 0.4, ...q });
    return;
  }
  gfx.glow(x, y, r * 0.8, ELEMENTS[el].c, 0.55 * a);
  gfx.ring(1, ELEMENTS[el].c, x, y, r * 0.8, r * 0.8 * (q.det ?? 1), 2.4, 0.8 * a);
}

/** Thú linh nhìn ngang, đầu quay theo hướng bay. Tranh gốc quay mặt sang trái, riêng phượng sang phải */
export function veThu(o: OAnh, el: ElementId, x: number, y: number, r: number, huong: number, a = 1, nhuom = 0.32) {
  const phai = Math.cos(huong) >= 0;
  const rot = clamp(gon(phai ? huong : huong - Math.PI), -0.7, 0.7);
  veAnh(o, el, x, y, r, a, { rot, lat: o === OAnh.PHUONG ? !phai : phai, nhuom });
}

/** Trận dưới đất kèm ánh sáng, vẽ trong một khung */
export function veTran(x: number, y: number, r: number, el: ElementId, k: number, t: number, kieu = 1, a = 0.9) {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    net.tran(x, y, r, 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2)), { el, alpha: a * k, kieu, rot: t * 0.5 });
  } else {
    gfx.ring(0, c, x, y, r, r * 0.68, 2.2, 0.8 * k);
    gfx.ell(0, c, x, y, r, r * 0.68, 0.13 * k);
  }
  gfx.light(x, y, r * 2, c, 0.6 * k);
}

interface No {
  stun?: number;
  knock?: number;
  hut?: number;
  rung?: number;
  /** khựng hình, giây */
  khung?: number;
  /** bề cao cột sáng, 0 là không có */
  cot?: number;
  tieng?: number;
  /** hư ảnh nở ra ở tâm */
  anh?: OAnh;
  nut?: boolean;
  /** đòn thần thông: không để lại ấn, không kích phản ứng */
  noReact?: boolean;
  /** hệ dùng khi tính sát thương (dùng null cho công pháp không phân hệ) */
  hitEl?: ElementId | null;
}
/** Vụ nổ lớn ở tâm chiêu: sát thương, hai lớp nổ lệch nhịp, hai vòng sóng, mảnh văng, đất nứt */
export function noLon(x: number, y: number, r: number, el: ElementId, co: number, o: No = {}): Foe[] {
  const c = ELEMENTS[el].c;
  const trung = foesIn(x, y, r);
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  hitArea(
    x,
    y,
    r,
    co,
    dmgEl,
    o.noReact
      ? { noReact: 1, stun: o.stun, knockback: o.knock, lifesteal: o.hut }
      : { sk: 1, stun: o.stun, knockback: o.knock, lifesteal: o.hut },
  );
  shakeScreen(o.rung ?? 9);
  game.stop = Math.max(game.stop ?? 0, o.khung ?? 0.05);
  playSound('explosion', o.tieng ?? 0.85, 0.6);
  if (o.nut !== false) {
    nutDat(x, y, r * 0.85, el, 1.5);
  }
  if (!net.bat()) {
    boomFx(x, y, r, el);
    ringFx(x, y, r * 1.4, '#ffffff', 0.4, 0);
    addSparks(x, y, c, 16, 190, { up: 80, g: 300 });
    return trung;
  }
  const L = 0.85;
  addFx({
    l: L,
    draw() {
      const t = this.t;
      net.toiNen(x, y, r * 1.7, t / L, 0.3);
      if (t < 0.62) {
        net.no(x, y - 6, r * 1.15, t / 0.62, { el, manh: 1.35 });
      }
      if (t > 0.07 && t < 0.6) {
        net.no(x + r * 0.28, y - 14, r * 0.7, (t - 0.07) / 0.53, { el, manh: 1.1, seed: 0.31 });
      }
      if (t < 0.5) {
        net.song(x, y, r * 1.55, t / 0.5, { el, manh: 1.3 });
      }
      if (t > 0.1 && t < 0.72) {
        net.song(x, y, r * 2.1, (t - 0.1) / 0.62, { el, alpha: 0.55 });
      }
      if (o.cot && t < 0.8) {
        net.cot(x, y + 4, r * 0.9, o.cot, t / 0.8, { el, manh: 1.4 });
      }
      if (o.anh !== undefined) {
        net.anh(o.anh, x, y - r * 0.25, r * (0.85 + 0.35 * t), 0.2 + (0.8 * t) / L, { el, alpha: 0.9, nhuom: 0.3 });
      }
      gfx.light(x, y - 10, r * 3, c, 1.4 * (1 - t / L));
    },
  });
  net.hat({ x, y, el, soLuong: 24, tocDo: 210, co: 4.6, doi: 0.6, bayLen: 110 });
  net.hat({ x, y, el, loai: LoaiHat.DOM, soLuong: 14, tocDo: 90, co: 3.4, doi: 1, bayLen: 60, trongLuc: -30 });
  return trung;
}

/** Vật lớn từ trời giáng xuống (x, y): trận báo chỗ rơi, bóng tối, vệt rơi. `ve` vẽ vật ở độ cao đang có, `cham` chạy lúc chạm đất */
export function giang(
  x: number,
  y: number,
  R: number,
  el: ElementId,
  o: { t?: number; h?: number; nghieng?: number; tran?: boolean },
  ve: (x: number, y: number, a: number, u: number) => void,
  cham: () => void,
) {
  const T = o.t ?? 0.45;
  const H = o.h ?? 240;
  const c = ELEMENTS[el].c;
  addFx({
    lay: 0,
    l: T,
    draw() {
      const u = this.t / T;
      gfx.ell(0, '#000000', x, y, R * (0.3 + 0.6 * u), R * (0.2 + 0.4 * u), 0.34 * u);
      if (o.tran !== false) {
        veTran(x, y, R * (0.75 + 0.25 * u), el, Math.min(1, u * 5), this.t);
      }
    },
  });
  addFx({
    l: T,
    draw() {
      const u = this.t / T;
      const z = (1 - u ** 2.3) * H;
      const X = x - (o.nghieng ?? 0) * z;
      const Y = y - z;
      const a = Math.min(1, u * 5);
      if (net.bat() && u > 0.2) {
        net.tia(X - (o.nghieng ?? 0) * 60, Y - 90, 100, R * 0.55, Math.PI / 2 - Math.atan(o.nghieng ?? 0) * -1, 0.3, {
          el,
          alpha: 0.6 * a,
        });
      }
      ve(X, Y, a, u);
      gfx.light(X, y, R * 2.2, c, 0.7 * u);
    },
    end: cham,
  });
}

/** Vật bay theo đường cho trước, trúng con nào trên đường thì đánh; mỗi con nhiều nhất `toiDa` lần, cách nhau `nhip` giây */
export function bay(
  l: number,
  duong: (u: number) => Huong,
  r: number,
  co: number,
  el: ElementId,
  o: {
    nhip?: number;
    toiDa?: number;
    stun?: number;
    knock?: number;
    hut?: number;
    keo?: boolean;
    noReact?: boolean;
    hitEl?: ElementId | null;
  },
  ve: (x: number, y: number, a: number, k: number, t: number) => void,
  het?: (x: number, y: number, a: number) => void,
) {
  const so = new Map<Foe, [lan: number, luc: number]>();
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  addFx({
    l,
    up() {
      const [x, y, a] = duong(clamp(this.t / l, 0, 1));
      for (const e of foesIn(x, y, r)) {
        const q = so.get(e);
        if (q && (q[0] >= (o.toiDa ?? 1) || this.t - q[1] < (o.nhip ?? 0.28))) {
          continue;
        }
        so.set(e, [(q?.[0] ?? 0) + 1, this.t]);
        hitFoe(
          e,
          co,
          dmgEl,
          o.noReact
            ? { noReact: 1, a, stun: o.stun, knockback: o.knock, lifesteal: o.hut }
            : { sk: 1, a, stun: o.stun, knockback: o.knock, lifesteal: o.hut },
        );
        burstFx(e.x, e.y - 8, 14, el, 0.8);
        if (o.keo && !e.dead && e.k != 'coc' && e.k != 'boss') {
          e.pull = { x: x + Math.cos(a) * 26, y: y + Math.sin(a) * 26, t: 0.2 };
        }
      }
    },
    draw() {
      const [x, y, a] = duong(clamp(this.t / l, 0, 1));
      ve(x, y, a, hien(this.t, l, 0.1, 0.16), this.t);
      gfx.light(x, y, r * 3, ELEMENTS[el].c, 0.9);
    },
    end: het && (() => het(...duong(1))),
  });
}

/** Vùng trận tồn tại l giây, n nhịp đánh chia đều; `theo` thì đi theo người. `ve` nhận độ rõ và số giây đã qua */
export function vung(
  x: number,
  y: number,
  r: number,
  l: number,
  n: number,
  co: number,
  el: ElementId,
  o: { stun?: number; hut?: number; keo?: boolean; theo?: boolean; lay?: number; noReact?: boolean; hitEl?: ElementId | null },
  ve: (x: number, y: number, k: number, t: number) => void,
  het?: () => void,
) {
  let i = 0;
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  addFx({
    l,
    lay: o.lay ?? 1,
    up() {
      const q = o.theo ? game.p : { x, y };
      if (i < n && this.t >= ((i + 0.5) * l) / n) {
        i++;
        hitArea(
          q.x,
          q.y,
          r,
          co,
          dmgEl,
          o.noReact ? { noReact: 1, stun: o.stun, lifesteal: o.hut } : { sk: 1, stun: o.stun, lifesteal: o.hut },
        );
      }
      if (o.keo) {
        for (const e of foesIn(q.x, q.y, r * 1.35)) {
          if (e.k != 'coc' && e.k != 'boss') {
            e.pull = { x: q.x + Math.cos(e.x) * 9, y: q.y + Math.sin(e.y) * 6, t: 0.14 };
          }
        }
      }
    },
    draw() {
      const q = o.theo ? game.p : { x, y };
      ve(q.x, q.y, hien(this.t, l, 0.22, 0.3), this.t);
    },
    end: het,
  });
}

/** Pháp tướng khổng lồ hiện sau lưng người trong l giây */
export function phapTuong(anh: OAnh, el: ElementId, l: number, co = 66, cao = 58, nhuom = 0.25) {
  haSangCanh(l * 0.85);
  playSound('magic_cast', 0.55, 0.6);
  addFx({
    l,
    draw() {
      const p = game.p;
      const k = hien(this.t, l, 0.28, 0.3);
      const y = p.y - cao - 3 * Math.sin(this.t * 2.4);
      veAnh(anh, el, p.x, y, co * (0.8 + 0.2 * muot(clamp(this.t / 0.35, 0, 1))), 0.9 * k, {
        tuoi: tuoi(this.t, l),
        nhuom,
        sang: 1,
      });
      veTran(p.x, p.y, 34, el, k, this.t, 2, 0.8);
      gfx.light(p.x, y, co * 2.6, ELEMENTS[el].c, 0.9 * k);
    },
  });
}

/** Mưa vật rơi quanh (x, y): vật thứ i rơi ở `cho(i)`, chạm đất gây co công trong bán kính r */
export function muaRoi(
  n: number,
  dai: number,
  cho: (i: number) => [x: number, y: number],
  r: number,
  co: number,
  el: ElementId,
  o: {
    t?: number;
    h?: number;
    nghieng?: number;
    no?: number;
    stun?: number;
    tieng?: 'slash' | 'explosion';
    noReact?: boolean;
    hitEl?: ElementId | null;
  },
  ve: (x: number, y: number, a: number, i: number) => void,
) {
  const T = o.t ?? 0.24;
  const H = o.h ?? 230;
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  for (let i = 0; i < n; i++) {
    const [x, y] = cho(i);
    const cho0 = (i * dai) / n;
    addFx({
      l: cho0 + T,
      draw() {
        const t = this.t - cho0;
        if (t < 0) {
          return;
        }
        const u = t / T;
        const z = (1 - u * u) * H;
        ve(x - (o.nghieng ?? 0) * z, y - z, Math.min(1, u * 5), i);
        gfx.ell(0, ELEMENTS[el].c, x, y, r * 0.7 * u, r * 0.46 * u, 0.3 * u);
      },
      end() {
        hitArea(x, y, r, co, dmgEl, o.noReact ? { noReact: 1, stun: o.stun } : { sk: 1, stun: o.stun });
        burstFx(x, y - 5, o.no ?? r * 0.75, el);
        if (net.bat()) {
          net.hat({ x, y, el, soLuong: 5, tocDo: 120, co: 3.4, doi: 0.4, bayLen: 60 });
        }
        if (i % 3 == 0) {
          shakeScreen(3);
          playSound(o.tieng ?? 'slash', 0.9 + (i % 5) * 0.12, 0.3);
        }
      },
    });
  }
}

/** Điểm thứ i trong n điểm rải đều kín hình bầu dục bán kính R (xoắn ốc hướng dương, không cần gieo số) */
export const raiDeu = (x: number, y: number, R: number, i: number, n: number, lech = 0): [number, number] => {
  const r = Math.sqrt((i + 0.5) / n) * R;
  const z = i * 2.39996 + lech;
  return [x + Math.cos(z) * r, y + Math.sin(z) * r * 0.68];
};
/** Điểm thứ i trong n điểm trên vòng bán kính R */
export const vongTron = (x: number, y: number, R: number, i: number, n: number, lech = 0): [number, number] => {
  const z = (i * TAU) / n + lech;
  return [x + Math.cos(z) * R, y + Math.sin(z) * R * 0.68];
};

/** Linh căn của người ra chiêu bộc phát ở nhát cuối, như mọi vũ kỹ khác */
export const ketHe = (el: ElementId, w: WeaponId, x: number, y: number, a: number, r = 44) =>
  elementVerb(el, { t: 'ring', x, y, a, r, w }, foesIn(x, y, r + 14));
