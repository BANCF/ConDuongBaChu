// Vẽ nhân vật nét cao (T66, docs/72): thân có nhịp thở, bước chân, lấy đà, lao tới; binh khí thật cầm trên tay vung theo đòn; cánh hai bên vỗ.
import { dangCam } from '../core/dang-binh';
import { reducedMotion } from '../core/env';
import { TAU, clamp } from '../core/math';
import { heroOutfit } from '../core/ngoai-hinh';
import { rootAt } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { WEAPON_ART } from '../data/ngoai-hinh';
import { HAO_CANH } from '../data/hao-thu';
import { CAM, CANH, DANG, NGOI_THAP } from '../data/nguoi-net';
import type { Hero, SpriteOptions, WeaponId } from '../types';
import type { heroPose } from './hero-pose';
import { weaponAway } from './hero-pose';
import { veHaoCuongHoa } from './cuong-hoa';
import { lapLanh, quangOm } from './hao-thu';
import { coCanh, khungCam } from './nguoi-net';
import { UNIT, drawSprite, gfx, net, toPxY } from './view';

type Dang = ReturnType<typeof heroPose>;

/** Tư thế của một khung hình: dáng nào, nghiêng, co giãn, nhấc và lệch theo điểm ảnh của cảnh */
interface TuThe {
  i: number;
  r: number;
  sx: number;
  sy: number;
  z: number;
  x: number;
  y: number;
}

const ra = (u: number) => 1 - (1 - u) ** 3;

export function tuThe(p: Hero, h: Dang, thien = false): TuThe {
  const T = game.t;
  const dir = h.fx ? -1 : 1;
  const o: TuThe = { i: DANG.dung, r: 0, sx: 1, sy: 1, z: 0, x: 0, y: 0 };
  if (p.dead) {
    const u = clamp((game.over?.t ?? 1) / 0.45, 0, 1);
    o.r = -dir * ra(u) * 1.45;
    o.z = Math.sin(u * Math.PI) * 6 + 5 * u;
    return o;
  }
  if (p.flash > 0) {
    o.r = -dir * 0.16;
    o.sx = 1.04;
    o.sy = 0.96;
    o.x = -dir * 2;
    return o;
  }
  if (thien) {
    // ngồi kiết già, nhịp thở khớp vòng khí co về người (thien-khi.ts), người nhấc khỏi đất một chút
    const s = reducedMotion ? 0 : Math.sin(T * 1.96);
    o.i = DANG.ngoi;
    o.z = 5 + s * 1.6;
    o.sy = 1 + s * 0.012;
    o.sx = 1 - s * 0.006;
    return o;
  }
  if (p.castT > 0) {
    o.i = DANG.niem;
    o.z = 2.5 + Math.sin(T * 6) * 0.8;
    o.sy = 1.03;
    return o;
  }
  if (p.swing) {
    const u = p.swing.t / p.swing.d;
    const a = p.swing.a;
    const da = u < 0.22 ? -(u / 0.22) : u < 0.5 ? ra((u - 0.22) / 0.28) * 2 - 1 : 1 - (u - 0.5) / 0.5;
    o.i = DANG.vung;
    o.r = h.r === 1 ? dir * da * 0.15 : 0;
    o.x = Math.cos(a) * da * 5;
    o.y = Math.sin(a) * da * 3.4;
    o.sy = 1 + (da < 0 ? da * 0.06 : da * 0.03);
    o.sx = 2 - o.sy;
    return o;
  }
  if (p.charging) {
    o.i = DANG.vung;
    o.r = -dir * 0.07;
    o.sy = 0.95 + Math.sin(T * 24) * 0.006;
    o.sx = 1.04;
    return o;
  }
  if (p.dash || game.gio) {
    o.i = DANG.phai;
    o.r = h.r === 1 ? dir * 0.3 : 0;
    o.sx = h.r === 1 ? 1.06 : 0.95;
    o.sy = h.r === 1 ? 0.95 : 1.06;
    return o;
  }
  if (p.moving && !game.cuoi) {
    const k = T * 2.75;
    const n = Math.floor(k * 4) % 4;
    o.i = n === 1 ? DANG.trai : n === 3 ? DANG.phai : DANG.dung;
    const s = Math.abs(Math.sin(k * TAU));
    o.z = s * 2.2;
    o.r = h.r === 1 ? dir * 0.06 : Math.sin(k * TAU) * 0.025;
    o.sy = 1 + (s - 0.5) * 0.035;
    o.sx = 1 - (s - 0.5) * 0.02;
    return o;
  }
  if (!reducedMotion) {
    const s = Math.sin(T * 2.3);
    o.sy = 1 + s * 0.012;
    o.sx = 1 - s * 0.007;
  }
  return o;
}

/** Vẽ một bên cánh. ben: 1 là phải màn hình, -1 là trái */
function mot(
  k: string,
  p: Hero,
  ben: number,
  x: number,
  z: number,
  sx: number,
  s: number,
  r: number,
  d: number,
  a: number,
  sang: number,
) {
  const o: SpriteOptions = { fx: ben < 0, sx: sx * s, sy: s, r: ben * r, z, d, a, lit: 1 };
  if (HAO_CANH[k]) {
    quangOm(`C/${k}`, p.x + x / UNIT, p.y, o, HAO_CANH[k], a, d - 0.02);
  }
  drawSprite(`C/${k}`, p.x + x / UNIT, p.y, o);
  if (sang > 0.02) {
    drawSprite(`C/${k}`, p.x + x / UNIT, p.y, { ...o, lit: 0, add: 1, a: a * sang, d: d + 0.05 });
  }
}

/** Đôi cánh vẽ tay. Trả false khi tấm hình chưa tải xong */
export function veCanh(p: Hero, h: Dang, z: number, k: string): boolean {
  if (!coCanh()) {
    return false;
  }
  const T = reducedMotion ? 0 : game.t;
  const def = CANH[k];
  const danh = p.swing || p.castT > 0 || p.dash;
  const nhip = p.moving ? 8.5 : danh ? 11 : 2.6;
  const vo = Math.sin(T * nhip);
  const mo = danh ? 1.12 : p.moving ? 0.94 : 1;
  const sx = mo * (1 + vo * (p.moving ? 0.16 : 0.09));
  const r = -0.05 - vo * (p.moving ? 0.17 : 0.08) - (danh ? 0.14 : 0);
  const dir = h.fx ? -1 : 1;
  const nen = 100 + toPxY(p.y);
  const sau = h.r === 2 ? nen + 1.2 : nen - 1.4;
  // quầng viền đã lo phần sáng (hao-thu.ts): lớp cộng sáng trên mặt cánh để nhẹ, kẻo cánh trắng cháy mất lông
  const sang = def.sang * 0.4 * (0.7 + 0.3 * Math.sin(T * 3.1));
  const vai = z + 26;
  if (h.r === 1) {
    // nhìn ngang: hai cánh cùng mọc ở lưng, cánh xa hẹp và mờ hơn
    mot(k, p, -dir, -dir * 3, vai + 1.5, sx * 0.62, 0.86, r + 0.34, nen - 1.8, 0.82, sang * 0.7);
    mot(k, p, -dir, -dir * 2, vai, sx * 0.86, 1, r, nen - 1.2, 1, sang);
  } else {
    mot(k, p, 1, 2, vai, sx, 1, r, sau, 1, sang);
    mot(k, p, -1, -2, vai, sx, 1, r, sau, 1, sang);
  }
  gfx.light(p.x, p.y - 14, 62, def.c, def.sang * 0.35);
  if (HAO_CANH[k]) {
    const rx = h.r === 1 ? 24 : 38;
    lapLanh(
      { x: p.x - (h.r === 1 ? dir * 16 : 0) / UNIT, y: p.y, z: vai + 8, rx, rz: 24, d: nen, n: game.khung ? 3 : 8, hat: 0.9 },
      HAO_CANH[k],
      p.dead ? 0 : 1,
    );
  }
  return true;
}

/** Góc và chỗ cầm lúc nghỉ, theo hướng nhìn: [x, z, góc của mũi (độ), có nằm trước thân không] */
export const NGHI: Record<string, [number, number, number, boolean][]> = {
  luoi: [
    [-10, 15, 112, true],
    [3, 15, 148, true],
    [10, 15, 68, false],
  ],
  can: [
    [-13, 16, -98, true],
    [7, 14, -62, true],
    [13, 16, -82, false],
  ],
  cung: [
    [-11, 17, 200, true],
    [8, 17, -8, true],
    [11, 17, -20, false],
  ],
};

/** Binh khí đang cầm, đúng hình món đồ */
function veCam(p: Hero, h: Dang, t: TuThe, z: number, a: number): void {
  const cam = heroOutfit().hold[game.p.weaponIdx + 1];
  const w = cam?.kind as WeaponId;
  const dang = dangCam();
  const c = CAM[w];
  if (!c || weaponAway() || p.dead) {
    return;
  }
  const f = khungCam(w, w === 'quyen' ? cam.art || 'bracer' : cam.art, w === 'quyen' ? 'bracer' : WEAPON_ART[w]);
  if (!f) {
    return;
  }
  const T = game.t;
  const dir = h.fx ? -1 : 1;
  const nen = 100 + toPxY(p.y);
  let x: number;
  let cao: number;
  let goc: number;
  let truoc: boolean;
  const act = p.swing || p.charging || p.castT > 0;
  if (act && !(w === 'truong' && p.castT > 0)) {
    const ngam = p.swing ? p.swing.a : p.aim;
    const u = p.swing ? p.swing.t / p.swing.d : 0;
    const ve = Math.cos(ngam) < 0 ? -1 : 1;
    let xa = 9;
    goc = ngam;
    if (p.swing?.spin) {
      goc = T * 21 * ve;
    } else if (w === 'kiem' || w === 'dao') {
      const q = p.swing ? (u < 0.2 ? -0.25 * (u / 0.2) : u < 0.62 ? -0.25 + 1.25 * ra((u - 0.2) / 0.42) : 1) : -0.25;
      goc = ngam + ve * (-1.75 + 3.3 * q);
      xa = 8 + Math.max(0, q) * 5;
    } else if (w === 'thuong') {
      const q = p.swing ? (u < 0.25 ? -(u / 0.25) : u < 0.5 ? -1 + 2 * ra((u - 0.25) / 0.25) : 1 - ((u - 0.5) / 0.5) * 0.7) : -1;
      xa = 6 + q * 13;
    } else if (w === 'truong') {
      goc = ngam + ve * (-0.9 + 1.2 * ra(u));
      xa = 10;
    } else if (w === 'cung') {
      xa = 10 - (p.swing && u > 0.4 ? (1 - u) * 5 : 0);
    } else {
      xa = p.swing ? 6 + 14 * Math.sin(Math.min(1, u * 1.4) * Math.PI) : 6;
    }
    x = Math.cos(ngam) * xa + t.x;
    cao = 19 - Math.sin(ngam) * xa * 0.72 - t.y;
    truoc = Math.sin(ngam) > -0.35;
  } else if (w === 'quyen' && !cam.art) {
    veHaoCuongHoa(p.x, p.y, z + t.z + 18, 0, 10, a, true);
    return;
  } else {
    const kieu = w === 'cung' ? 'cung' : w === 'thuong' || w === 'truong' ? 'can' : 'luoi';
    let [nx, nz, ng, nt] = NGHI[kieu][h.r];
    if (dang === 'phien') {
      [nx, nz, ng, nt] = (
        [
          [-11, 12, 35, true],
          [8, 12, 24, true],
          [11, 13, 35, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    } else if (dang === 'trao') {
      [nx, nz, ng, nt] = (
        [
          [-9, 13, 72, true],
          [9, 14, 14, true],
          [9, 13, 72, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    } else if (dang === 'con' || dang === 'kich') {
      [nx, nz, ng, nt] = (
        [
          [-12, 14, -96, true],
          [10, 12, -48, true],
          [12, 14, -84, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    } else if (dang === 'hoan') {
      [nx, nz, ng, nt] = (
        [
          [-10, 13, 60, true],
          [8, 13, 18, true],
          [10, 13, 60, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    } else if (dang === 'cam') {
      [nx, nz, ng, nt] = (
        [
          [-4, 12, 8, true],
          [7, 12, 10, true],
          [6, 13, 8, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    } else if (dang === 'phat_tran') {
      [nx, nz, ng, nt] = (
        [
          [-11, 14, -42, true],
          [8, 13, -24, true],
          [11, 14, -42, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    } else if (dang === 'phi_dao') {
      [nx, nz, ng, nt] = (
        [
          [-10, 14, 24, true],
          [8, 14, -12, true],
          [10, 14, 24, false],
        ] as [number, number, number, boolean][]
      )[h.r];
    }
    const lac = p.moving && !game.cuoi ? Math.sin(T * 17.3) * 0.07 : Math.sin(T * 2.3) * 0.02;
    x = nx * dir;
    cao = nz + (p.castT > 0 ? 9 : 0);
    goc = ((dir < 0 ? 180 - ng : ng) * Math.PI) / 180 + lac;
    truoc = nt;
  }
  // mũi quay sang trái thì lật hình để lưỡi và tua không lộn ngược
  const lat = Math.cos(goc) < 0;
  const goc0 = (c.goc * Math.PI) / 180;
  const sc =
    dang === 'phien'
      ? 0.72
      : dang === 'trao'
        ? 0.68
        : dang === 'hoan'
          ? 0.66
          : dang === 'cam'
            ? 0.78
            : dang === 'phat_tran'
              ? 0.92
              : dang === 'phi_dao'
                ? 0.74
                : dang === 'con'
                  ? 1.24
                  : dang === 'kich'
                    ? 1.16
                    : w === 'quyen' && cam.art
                      ? 0.74
                      : c.s;
  const o: SpriteOptions = {
    s: sc,
    fy: lat,
    r: goc - (lat ? -goc0 : goc0),
    z: z + t.z + cao,
    a,
    lit: 1,
    d: nen + (truoc ? 1.4 : -0.8),
  };
  drawSprite(f, p.x + x / UNIT, p.y, o);
  const el = rootAt(0);
  const mau = ELEMENTS[el].c;
  const tho = 0.07 + 0.05 * Math.sin(T * 5);
  drawSprite(f, p.x + x / UNIT, p.y, { ...o, lit: 0, add: 1, t: mau, a: a * (act ? 0.26 : tho), d: o.d! + 0.05 });
  // Hào quang cường hóa bốn mức (+7, +10, +13, +15) vẽ ở lớp nét cao (T82)
  veHaoCuongHoa(p.x + x / UNIT, p.y, z + t.z + cao, goc, (24 * sc) / UNIT, a, w === 'quyen');
  if (w !== 'quyen' && w !== 'cung' && !reducedMotion && net.bat() && Math.random() < (act ? 0.5 : 0.1)) {
    const l = (10 + Math.random() * 20) * c.s;
    net.hat({
      x: p.x + (x + Math.cos(goc) * l) / UNIT,
      y: p.y - (z + t.z + cao - Math.sin(goc) * l) / UNIT,
      el,
      soLuong: 1,
      tocDo: 6,
      co: 1.6,
      doi: 0.55,
      bayLen: 10,
      alpha: 0.8,
    });
  }
}

const NANG = '#f3e2cf';
const VIEN_TOI_OPT: SpriteOptions = { lit: 0, bong: 0, fill: '#140f1e' };
const VIEN_SANG_OPT: SpriteOptions = { lit: 0, bong: 0, fill: '#fff5d6' };

/** Thân, binh khí, cánh của người có tranh nét cao. ten: tấm thân ('N', 'NA'...) */
export function veNguoi(ten: string, p: Hero, h: Dang, z: number, a: number, canh?: string, thien = false): void {
  const t = tuThe(p, h, thien);
  const o: SpriteOptions = {
    fx: h.fx,
    a,
    r: t.r,
    sx: t.sx,
    sy: t.sy,
    z: z + t.z,
    lit: 1,
    bong: 1,
  };
  if (canh) {
    veCanh(p, h, z + t.z - (thien ? NGOI_THAP : 0), canh);
  }
  const x = p.x + t.x / UNIT;
  const y = p.y + t.y / UNIT;
  o.d = 100 + toPxY(p.y);
  const frameKey = `${ten}/${p.dead ? 1 : h.r}/${t.i}`;
  // Viền mảnh dịu quanh thân nhân vật chính để tách rõ khỏi tuyết sáng, mái nhà và hiệu ứng chiêu (T122)
  if (!game.khung && !p.dead && game.mode !== 'menu') {
    VIEN_TOI_OPT.fx = h.fx;
    VIEN_TOI_OPT.r = t.r;
    VIEN_TOI_OPT.sx = t.sx * 1.06;
    VIEN_TOI_OPT.sy = t.sy * 1.03;
    VIEN_TOI_OPT.z = z + t.z;
    VIEN_TOI_OPT.a = a * 0.18;
    VIEN_TOI_OPT.d = o.d - 0.18;
    drawSprite(frameKey, x, y, VIEN_TOI_OPT);

    VIEN_SANG_OPT.fx = h.fx;
    VIEN_SANG_OPT.r = t.r;
    VIEN_SANG_OPT.sx = t.sx * 1.03;
    VIEN_SANG_OPT.sy = t.sy * 1.015;
    VIEN_SANG_OPT.z = z + t.z;
    VIEN_SANG_OPT.a = a * 0.24;
    VIEN_SANG_OPT.d = o.d - 0.12;
    drawSprite(frameKey, x, y, VIEN_SANG_OPT);
  }
  // ánh trời ngả xanh làm da và tóc sáng bị nhợt: người chơi ăn thêm chút nắng ấm, tách hẳn khỏi nền
  o.t = NANG;
  if (p.flash > 0.07) {
    o.scr = 1;
    o.t = '#d8b0a8';
  }
  drawSprite(frameKey, x, y, o);
  if (!thien) {
    veCam(p, h, t, z, a);
  }
  if (p.dash && !reducedMotion) {
    drawSprite(`${ten}/${h.r}/${t.i}`, x - Math.cos(p.ma) * 9, y - Math.sin(p.ma) * 9, {
      ...o,
      lit: 0,
      bong: 0,
      a: a * 0.35,
      add: 1,
      t: ELEMENTS[rootAt(0)].c,
      d: o.d - 0.4,
    });
  }
}
