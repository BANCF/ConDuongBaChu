// Lớp vẽ cơ bản trên Phaser: vẽ ở độ phân giải thấp rồi phóng số nguyên lần.
// Mọi hàm vẽ nhận tọa độ logic, tự đổi sang điểm ảnh.
import type { ElementId, SpriteOptions } from '../types';
import { IMAGES } from '../assets';
import { $, isNarrow, reducedMotion } from '../core/env';
import { clamp } from '../core/math';
import { build, game } from '../core/state';
import { currentRegion, world } from '../core/world';
import { REGIONS } from '../data/regions';
import { CANH_CAO, CANH_O, NGUOI, NGUOI_CAO } from '../data/nguoi-net';
import { boNen, ensureGroundTexture } from './nen-khu';
import { doBong, dongBong } from './bong-do';
import { heSoVe, tamVe } from './khung-ve';
import { CHAM_NET } from './sac-canh';
import { heSoNet, lamNetDuoc, quenHet, tenNet } from './tam-net';
import { BienTheHe, HU_ANH_CUA_HE, LoaiHat, OAnh, net, type KhungNhin } from './net';
import { tenBinh } from './net/binh';
import { apNhinThu, buocChanZoom } from './nhin-thu';
import { textCanvas } from './text';

export { BienTheHe, HU_ANH_CUA_HE, LoaiHat, OAnh, net, tenBinh };

export const UNIT = 1.6;
export const PAD_X = 192;
export const PAD_Y = 176;
export const worldPxW = (w: number) => Math.round(w * UNIT) + PAD_X * 2;
export const worldPxH = (h: number) => Math.round(h * UNIT) + PAD_Y * 2;

export let scene: any = null;

export let viewW = 320;

export let viewH = 200;

export let zoom = 2;

/** Hệ số nét của khung vẽ (T66): bằng zoom thì vẽ đúng điểm ảnh thật của màn hình, bằng 1 thì vẽ nhỏ rồi phóng to như cũ */
export let doNet = 1;

/** Người chơi hoặc máy yếu chọn vẽ nhẹ */
let veNhe = typeof location !== 'undefined' && location.search.includes('venhe');

/** Đang dùng tấm hình làm nét (render/tam-net.ts) thay hình điểm ảnh */
let lamNet = false;
export const dangNet = (): boolean => lamNet;
/** Khung chỉ có ở bộ vẽ tay (không có hình cũ thay thế) đã vẽ được chưa; chưa thì bắt đầu tải */
export const coVe = (f: string): boolean => lamNet && !!tamVe(scene.textures, f);

/** Tấm vẽ tay cỡ lớn (render/nguoi-net.ts): thân N, cánh C, binh khí V, hư ảnh U (render/hu-anh-nhe.ts), thú K (render/thu-cuoi.ts); mỗi điểm ảnh của cảnh ứng với mấy điểm trong tranh */
const VE_SAN: Record<string, number> = { N: NGUOI.cao / NGUOI_CAO, C: CANH_O / CANH_CAO, V: 3, U: 1, K: 2 };

export let hasWebGL = false;

export const cam: { x: number; y: number; sx?: number; sy?: number } = {
  x: 0,
  y: 0,
};

const hexCache: Record<string, number> = {};
export const hexToInt = (h: string | number): number =>
  typeof h == 'number' ? h : (hexCache[h] ??= parseInt(h.slice(1, 7), 16));

export const toPxX = (x) => PAD_X + x * UNIT;

export const toPxY = (y) => PAD_Y + y * UNIT;

export const spritePool: any[] = [];

export const lightPool: any[] = [];

export let spriteCount = 0;

export let lightCount = 0;
/** Tổng đèn đã rọi lên người chơi trong khung này và độ sáng nền hiện tại (0 tối, 1 sáng) */
let denNguoi = 0;
let nenCur = 0;

export let gLow: any;

export let gTop: any;

export let ground: any;

export let gRays: any;

/** lớp sương mù (T24): ảnh vòng sương quanh người và các mảng phủ kín bên ngoài */
export let gFog: any;
export let fogImg: any;

export const DEPTH_TOP = 2000;

export const TINT_MULTIPLY = 0;

export const TINT_FILL = 1;

/** Phaser.TintModes.OVERLAY: dùng cho hình hiệu ứng xám (MULTIPLY_TWO và HARD_LIGHT không chạy ở Phaser 4.2.1) */
export const TINT_OVERLAY = 5;

/** Phaser.TintModes.SCREEN: làm sáng mà giữ chi tiết hình (chớp trúng đòn của quái) */
export const TINT_SCREEN = 4;

/** Khung nhìn động đọc thẳng từ biến camera và tỉ lệ hiện tại để khớp từng điểm ảnh */
const netVp: KhungNhin = {
  padX: PAD_X,
  padY: PAD_Y,
  unit: UNIT,
  get camX() {
    return cam.sx ?? 0;
  },
  get camY() {
    return cam.sy ?? 0;
  },
  get zoom() {
    return zoom;
  },
  get dpr() {
    return dpr;
  },
  get screenW() {
    return textCanvas?.width || Math.round((typeof innerWidth === 'number' ? innerWidth : 1280) * dpr);
  },
  get screenH() {
    return textCanvas?.height || Math.round((typeof innerHeight === 'number' ? innerHeight : 720) * dpr);
  },
};

export const beginFrame = () => {
  spriteCount = lightCount = denNguoi = 0;
  gLow.clear();
  gTop.clear();
  gRays.clear();
  gFog?.clear();
  fogImg?.setVisible(false);
  net.capNhatKhungNhin(netVp);
};

export const endFrame = () => {
  dongBong();
  for (let i = spriteCount; i < spritePool.length; i++) {
    if (spritePool[i].visible) {
      spritePool[i].setVisible(false);
    }
  }
  for (let i = lightCount; i < lightPool.length; i++) {
    lightPool[i].setVisible(false);
  }
  if (net.bat()) {
    if (game && game.mode !== 'menu' && !net.coAnh()) {
      net.napAnh();
      net.napTranh(build.root);
    }
    const nowSec = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    net.ketKhung(netVp, nowSec, reducedMotion);
  }
};

/** Bề ngang khung atlas, nhớ lại để khỏi hỏi Phaser mỗi khung hình */
const rongKhung: Record<string, number> = {};
/** Binh khí của chiêu: vẽ hình nét cao trên lớp hiệu ứng thay khung điểm ảnh phóng to. Khung tô đặc (bóng sáng) bỏ hẳn vì hình mới đã có quầng */
function thayBinh(f: string, x: number, y: number, o: SpriteOptions): boolean {
  const el = o.fill !== undefined && !o.add ? undefined : build.root[0];
  if (o.fill !== undefined && o.add) {
    return net.coBinh() && net.coHinh(f);
  }
  const w = (rongKhung[f] ??= scene.textures.getFrame('a', f)?.width ?? 0);
  const r = (o.r || 0) + (o.fx ? Math.PI : 0);
  return net.binhThay(f, toPxX(x), toPxY(y) - (o.z || 0), w * Math.abs(o.sx || o.s || 1), r, el, o.a ?? 1, !!o.fy !== !!o.fx);
}

/** Hư ảnh binh khí lớn đi kèm chiêu (cung thần sau lưng, bảo tháp trên cao...). dai: bề dài theo điểm ảnh cảnh */
export function veBinh(loai: string, x: number, y: number, dai: number, r: number, el?: string, a = 1, quang = 1.2): boolean {
  return net.hinh(tenBinh(loai, el), toPxX(x), toPxY(y), dai, r, { el: el ?? 'trang', alpha: a, quang });
}

function thayThu(f: string, x: number, y: number, o: SpriteOptions): boolean {
  if (f.charCodeAt(0) !== 98 || f.charCodeAt(1) !== 47) {
    return false;
  }
  if (o.fill !== undefined) {
    return net.coThu(f) && net.coAnh();
  }
  const h = (rongKhung[f] ??= scene.textures.getFrame('a', f)?.height ?? 0) * Math.abs(o.sy || o.s || 1);
  return net.thuThay(f, x, y - ((o.z || 0) + h * 0.5) / UNIT, (h * 0.72) / UNIT, o.a ?? 1, !!o.fx);
}

/** Chưởng cầu bu/, vệt chém sl/, vệt đâm th/ của tám hệ: đổi sang phần tử nét cao cùng cỡ, cùng hướng */
function thayKhi(f: string, x: number, y: number, o: SpriteOptions): boolean {
  if (f.charCodeAt(2) !== 47) {
    return false;
  }
  const loai = f.slice(0, 2);
  if (loai !== 'bu' && loai !== 'sl' && loai !== 'th') {
    return false;
  }
  const s = Math.abs(o.sx || o.s || 1);
  const r = o.fx ? Math.PI - (o.r || 0) : o.r || 0;
  // bản sáng chồng lên hình gốc: lớp mới đã có quầng nên bỏ
  if (o.fill !== undefined) {
    return true;
  }
  const y0 = y - (o.z || 0) / UNIT;
  const [, el, n] = f.split('/');
  const a = o.a ?? 1;
  if (loai === 'th') {
    const dai = (92 * s) / UNIT;
    net.tia(x, y0, dai, ((17 * Math.abs(o.sy || o.s || 1)) / UNIT) * 1.5, r, 0.3, { el, alpha: a });
  } else if (loai === 'sl') {
    net.chem(x, y0, (34 * s) / UNIT, r, 0.12 + Number(n) * 0.12, { el, alpha: a, cung: 2.3, lat: o.fy ? -1 : 1 });
  } else if (Number(n) < 2) {
    net.cau(x, y0, (13 * s) / UNIT, r, { el, alpha: a, duoi: 2.4, age: 0.3 });
  } else {
    net.no(x, y0, (30 * s) / UNIT, 0.18 + (Number(n) - 2) * 0.22, { el, alpha: a, rot: r, manh: 1.15 });
  }
  return true;
}

/** Vẽ khung f của atlas tại tọa độ logic. Dùng lại ảnh trong bể, không tạo mới mỗi khung */
export function drawSprite(f: string, x: number, y: number, o: SpriteOptions = {}) {
  if (net.coHinh(f) && !o.diem && net.bat() && thayBinh(f, x, y, o)) {
    return null;
  }
  // hiệu ứng ở lớp trên cùng còn dùng khung điểm ảnh: bóng linh thú, chưởng cầu, vệt chém, vệt đâm
  if (o.d !== undefined && o.d >= DEPTH_TOP && net.bat() && (thayThu(f, x, y, o) || thayKhi(f, x, y, o))) {
    return null;
  }
  let s = spritePool[spriteCount];
  if (!s) {
    s = scene.add.image(0, 0, 'a', 'px');
    s.tk = 'a';
    s.hn = 1;
    spritePool.push(s);
  }
  spriteCount++;
  // vẽ đúng điểm ảnh thật thì hình đi mượt từng điểm màn hình, không nhảy từng ô to
  const X = Math.round(toPxX(x) * doNet) / doNet;
  const Y = toPxY(y);
  if (s.fr !== f) {
    // khung bắt đầu bằng v/ nằm ở tấm hiệu ứng vfx.webp, h/ ở tấm hình nhân vật (render/than-nhan-vat.ts),
    // hA/ tới hL/ ở tấm hình của người chơi khác (O07A), Y/<con>/ ở tấm yêu thân (render/tam-yeu.ts)
    const c0 = f.charCodeAt(0);
    const c1 = f.charCodeAt(1);
    const k =
      c1 === 47
        ? c0 === 118
          ? 'v'
          : c0 === 104
            ? 'n'
            : c0 === 89
              ? 'Y' + f.slice(2, f.indexOf('/', 2))
              : c0 === 75
                ? 'K' + f.slice(2, f.indexOf('/', 2))
                : VE_SAN[f[0]]
                  ? f[0]
                  : 'a'
        : f.charCodeAt(2) === 47 && (c0 === 104 || c0 === 78)
          ? (c0 === 78 ? 'N' : 'n') + f[1]
          : f === 'sh'
            ? 'bong'
            : f === 'cham'
              ? f
              : 'a';
    const q = lamNet && k === 'a' ? tamVe(scene.textures, f) : null;
    s.hn = q ? heSoVe(f) : k === 'cham' ? CHAM_NET : (VE_SAN[k[0]] ?? (lamNet ? heSoNet(scene.textures, k, f) : 1));
    const tk = q ?? (s.hn > 1 && k !== 'cham' && !VE_SAN[k[0]] ? tenNet(k) : k);
    if (k === 'bong' || k === 'cham') {
      s.setTexture(k);
      s.tk = k;
    } else if (s.tk !== tk) {
      s.setTexture(tk, f);
      s.tk = tk;
    } else {
      s.setFrame(f);
    }
    s.fr = f;
  }
  s.setPosition(X, Math.round((Y - (o.z || 0)) * doNet) / doNet);
  if (s.isCropped) {
    s.setCrop();
  }
  s.setRotation(o.r || 0);
  const k = (o.s || 1) / s.hn;
  s.setScale((o.fx ? -1 : 1) * (o.sx ? o.sx / s.hn : k), (o.fy ? -1 : 1) * (o.sy ? o.sy / s.hn : k));
  s.setAlpha((o.a ?? 1) * mo);
  s.setDepth(o.d ?? 100 + Y);
  const m = o.fill !== undefined ? TINT_FILL : o.ov ? TINT_OVERLAY : o.scr ? TINT_SCREEN : TINT_MULTIPLY;
  const c = m == TINT_FILL ? hexToInt(o.fill) : o.t !== undefined ? hexToInt(o.t) : 0xffffff;
  const c2 = o.t2 !== undefined && m != TINT_FILL ? hexToInt(o.t2) : c;
  if (s.tc !== c || s.tm !== m || s.t2 !== c2) {
    s.setTint(c, c, c2, c2);
    s.setTintMode(m);
    s.tc = c;
    s.tm = m;
    s.t2 = c2;
  }
  const b = o.add ? 1 : 0;
  if (s.bm !== b) {
    s.setBlendMode(b);
    s.bm = b;
  }
  const l = hasWebGL && !!o.lit;
  if (s.lt !== l) {
    s.setLighting(l);
    s.lt = l;
  }
  // vật đứng trên đất (sâu theo chân, ăn đèn) thì in bóng xuống nền
  if (l && (o.d === undefined || o.bong)) {
    doBong(s, X, Y, o);
  }
  if (!s.visible) {
    s.setVisible(true);
  }
  return s;
}

/** Độ mờ chung cho mọi thứ vẽ lúc này: hiệu ứng của người chơi khác mờ hơn để không che đòn báo trước của yêu thú (O07A) */
let mo = 1;
export function setMo(v: number): void {
  mo = v;
  net.datMo(v);
}

/** Màu tối (mực, bóng, cọc gỗ...) giữ nguyên ở Phaser Graphics, không cộng sáng ở lớp nét cao */
function laMauToi(c: string): boolean {
  if (!c.startsWith('#') || c.length < 7) {
    return false;
  }
  const n = hexToInt(c);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return r * 0.3 + g * 0.59 + b * 0.11 < 72;
}

export const layerOf = (lay: number) => (lay ? gTop : gLow);

/** Số đoạn thẳng ghép nên một vòng tròn bán kính r */
const doanTron = (r: number) => Math.min(84, 26 + Math.round(r * 0.6));

export const gfx = {
  I: drawSprite,
  line(lay: number, c: string, x0: number, y0: number, x1: number, y1: number, w = 2, a = 1) {
    if (lay === 1 && net.bat() && !laMauToi(c)) {
      net.doanTia(x0, y0, x1, y1, w, { el: c, alpha: Math.min(1, a * 0.92), age: 0.28 });
      return;
    }
    const g = layerOf(lay);
    g.lineStyle(w, hexToInt(c), a * mo);
    g.lineBetween(toPxX(x0), toPxY(y0), toPxX(x1), toPxY(y1));
  },
  ell(lay: number, c: string, x: number, y: number, rx: number, ry: number, a = 1) {
    // Bầu khí sáng của chiêu: quả cầu sáng mềm ở lớp nét cao thay mảng bầu dục phẳng; mảng đặc và mảng tối vẫn là hình vẽ
    if (lay === 1 && a < 0.88 && Math.max(rx, ry) >= 8 && net.bat() && !laMauToi(c)) {
      net.no(x, y, Math.max(rx, ry) * 1.3, 0.3, { el: c, alpha: Math.min(1, a * 0.9), manh: 0.8 });
      return;
    }
    const g = layerOf(lay);
    g.fillStyle(hexToInt(c), a * mo);
    // mảng lớn thì chia nhỏ hơn, không thì mép thành đa giác khi phóng 2,5 lần (T56)
    g.fillEllipse(toPxX(x), toPxY(y), rx * 2 * UNIT, ry * 2 * UNIT, doanTron(rx));
  },
  ring(lay: number, c: string, x: number, y: number, rx: number, ry: number, w = 2, a = 1) {
    if (lay === 1 && net.bat() && !laMauToi(c)) {
      net.song(x, y, Math.max(4, rx), 0.36, {
        el: c,
        det: ry / Math.max(1, rx),
        alpha: Math.min(1, a * 0.9),
        manh: Math.min(1.4, 0.55 + w * 0.24),
      });
      return;
    }
    const g = layerOf(lay);
    g.lineStyle(w, hexToInt(c), a * mo);
    g.strokeEllipse(toPxX(x), toPxY(y), rx * 2 * UNIT, ry * 2 * UNIT, doanTron(rx));
  },
  glow(x: number, y: number, r: number, c: string | number, a = 0.5, z = 0) {
    // Quầng sáng chiêu thức (truyền mã hex dạng string) vẽ trên lớp nét cao để mượt mà; đèn cảnh vật (number) giữ ở Phaser
    if (net.bat() && typeof c === 'string' && a > 0.02) {
      net.no(x, y, Math.max(8, r * 0.85), 0.34, {
        el: c,
        alpha: Math.min(0.65, a * 0.55),
        z,
        manh: 0.72,
        mem: true,
      });
      return;
    }
    // mức Gọn không hạ sáng cảnh được, nên quầng chiêu càng rộng càng phải dịu, không thì cháy trắng cả hình lẫn đất (T74)
    const diu = typeof c === 'string' ? Math.min(1, 30 / r) : 1;
    drawSprite('glow', x, y, {
      s: (r * UNIT) / 64,
      t: c,
      a: a * 0.72 * diu,
      add: 1,
      d: DEPTH_TOP + 200,
      z,
    });
  },
  light(x: number, y: number, r: number, c: string | number, i = 1) {
    // người chơi khác chỉ được dùng phần đèn còn dư
    if (!hasWebGL || lightCount >= lightPool.length - (mo < 1 ? 6 : 0)) {
      return;
    }
    const diu = typeof c === 'string' && !net.bat() ? Math.min(1, 60 / r) : 1; // xem glow
    // nhiều đèn dồn lên người thì đèn sau yếu dần, kẻo thân cháy trắng chỉ còn nét viền (T89)
    const p = game?.p;
    if (p) {
      const g = (((x - p.x) ** 2 + (y - p.y + 14) ** 2) / (r * r)) * 1.2;
      const doi = i * Math.max(0, 1 - g);
      const tranDen = Math.max(0.06, 0.9 * (1 - nenCur * 1.15));
      const du = Math.max(0, tranDen - denNguoi);
      if (doi > du) {
        i *= du / doi;
      }
      denNguoi += Math.min(doi, du);
      if (i < 0.02) {
        return;
      }
    }
    const l = lightPool[lightCount++];
    l.x = toPxX(x);
    l.y = toPxY(y);
    l.radius = r * UNIT;
    l.z = r * UNIT * 0.45;
    l.setColor(hexToInt(c)).setIntensity(i * 0.36 * mo * diu);
    l.setVisible(true);
  },
};

export const stripAt = (n: string, el: ElementId, x: number, y: number, t: number, fps: number, o?: SpriteOptions) =>
  drawSprite(`${n}/${el}/${Math.min(4, Math.floor(t * fps))}`, x, y, o);

const nenSang: Record<string, number> = {};
/** Độ sáng nền 0..1 của vùng đất: trung bình ảnh nền nhân ánh trời, để lớp chiêu biết đang đứng trên tuyết hay trong hang */
function doNen(key: string, amb: number): number {
  let v = nenSang[key];
  if (v === undefined) {
    const img = IMAGES[key];
    if (!img) {
      return 0;
    }
    const c = document.createElement('canvas');
    c.width = c.height = 12;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, 12, 12);
    const d = g.getImageData(0, 0, 12, 12).data;
    let t = 0;
    for (let i = 0; i < d.length; i += 4) {
      t += d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15;
    }
    v = nenSang[key] = t / (144 * 255);
  }
  const troi = (((amb >> 16) & 255) * 0.3 + ((amb >> 8) & 255) * 0.55 + (amb & 255) * 0.15) / 255;
  // 0,25 trở xuống coi là nền tối, 0,65 trở lên là nền sáng hẳn
  return clamp((v * (0.45 + troi * 0.55) - 0.25) / 0.4, 0, 1);
}

export function showRegion() {
  if (!scene) {
    return;
  }
  const bgKey = game && game.mode === 'world' && world.zone ? (world.zone.bg ?? world.zone.id) : build.reg;
  ensureGroundTexture(bgKey, IMAGES[bgKey], true);
  const amb = game && game.mode === 'world' && world.zone?.amb !== undefined ? world.zone.amb : REGIONS[currentRegion()].amb;
  net.datNen((nenCur = doNen(bgKey, amb)));
  if (hasWebGL) {
    scene.lights.setAmbientColor(amb);
  }
}

export const ZOOM_STORE_KEY = 'lkk.khung';

export type ZoomLevel = 'gan' | 'vua' | 'xa';

export interface ZoomOption {
  level: ZoomLevel;
  label: string;
  zoom: number;
}

const ZOOM_LABELS: Record<ZoomLevel, string> = {
  gan: 'Gần',
  vua: 'Vừa',
  xa: 'Xa',
};

export function calcBaseZoom(pixelW: number, pixelH: number, narrow: boolean): number {
  const k = Math.min(pixelW, pixelH * 1.3) / (narrow ? 300 : 430);
  return Math.max(1, Math.round(k));
}

export function rawZoomForLevel(baseZ: number, level: ZoomLevel): number {
  if (level === 'gan') {
    return Math.max(1, baseZ);
  }
  if (level === 'vua') {
    return baseZ === 2 ? 2 : Math.max(1, Math.round((baseZ * 2) / 3));
  }
  return Math.max(1, Math.floor(baseZ / 2));
}

export function minZoomToFitBg(pixelW: number, pixelH: number, bgW: number, bgH: number): number {
  let m = 1;
  while (m < 16 && (Math.ceil(pixelW / m) > bgW || Math.ceil(pixelH / m) > bgH)) {
    m++;
  }
  return m;
}

/**
 * Mức Vừa khi vẽ nét thật (T69): hình không còn phải phóng số nguyên lần nên lấy nấc nửa, nhân vật cao chừng một phần tám màn hình
 * ở mọi cỡ màn. Khung nhìn rộng ngang với laptop 1366 x 768 trước nay.
 */
export function zoomVuaNet(pixelW: number, pixelH: number, narrow: boolean): number {
  return Math.round(((Math.min(pixelW, pixelH * 1.3) * 0.77) / (narrow ? 300 : 430)) * 2) / 2;
}

/**
 * Điện thoại, máy tính bảng chỉ có một mức Xa (T114): bằng nửa bậc Gần, lấy nấc nửa khi vẽ nét thật.
 * Không lấy rawZoomForLevel vì nó làm tròn xuống: màn 2400 x 1080 ra mức 1, người bé bằng nửa so với màn 2532 x 1170.
 */
export function zoomDienThoai(
  pixelW: number,
  pixelH: number,
  narrow: boolean,
  bgW?: number,
  bgH?: number,
  net = false,
): ZoomOption {
  const nua = calcBaseZoom(pixelW, pixelH, narrow) / 2;
  const z = Math.max(1, net ? nua : Math.round(nua), bgW && bgH ? minZoomToFitBg(pixelW, pixelH, bgW, bgH) : 1);
  return { level: 'xa', label: ZOOM_LABELS.xa, zoom: z };
}

/** Con trỏ chính là ngón tay: điện thoại, máy tính bảng. Laptop có màn chạm vẫn tính là máy tính. */
const laDienThoai = () => typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;

/** Tính danh sách mức khung hình khả dụng, tự nâng khi khung lớn hơn ảnh nền và gộp mức trùng số nguyên. */
export function computeZoomOptions(
  pixelW: number,
  pixelH: number,
  narrow: boolean,
  bgW?: number,
  bgH?: number,
  net = false,
): ZoomOption[] {
  const baseZ = calcBaseZoom(pixelW, pixelH, narrow);
  const minZ = bgW && bgH ? minZoomToFitBg(pixelW, pixelH, bgW, bgH) : 1;
  const byZoom = new Map<number, ZoomOption>();
  // Ưu tiên giữ nhãn Vừa (mặc định) khi hai mức cho cùng mức phóng số nguyên
  for (const level of ['vua', 'gan', 'xa'] as ZoomLevel[]) {
    const z = Math.max(rawZoomForLevel(baseZ, level), minZ, net && level === 'vua' ? zoomVuaNet(pixelW, pixelH, narrow) : 0);
    if (!byZoom.has(z)) {
      byZoom.set(z, { level, label: ZOOM_LABELS[level], zoom: z });
    }
  }
  return [...byZoom.values()].sort((a, b) => b.zoom - a.zoom);
}

export function resolveZoom(
  pixelW: number,
  pixelH: number,
  narrow: boolean,
  preferred: ZoomLevel,
  bgW?: number,
  bgH?: number,
  net = false,
): { zoom: number; activeLevel: ZoomLevel; options: ZoomOption[] } {
  const options = computeZoomOptions(pixelW, pixelH, narrow, bgW, bgH, net);
  const baseZ = calcBaseZoom(pixelW, pixelH, narrow);
  const minZ = bgW && bgH ? minZoomToFitBg(pixelW, pixelH, bgW, bgH) : 1;
  const targetZ = Math.max(rawZoomForLevel(baseZ, preferred), minZ);
  const matched = options.find((o) => o.level === preferred) ?? options.find((o) => o.zoom === targetZ) ?? options[0];
  return { zoom: matched.zoom, activeLevel: matched.level, options };
}

function loadSavedZoomLevel(): ZoomLevel {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(ZOOM_STORE_KEY) : null;
    if (v === 'gan' || v === 'vua' || v === 'xa') {
      return v;
    }
  } catch {}
  return 'vua';
}

function saveZoomLevel(level: ZoomLevel): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ZOOM_STORE_KEY, level);
    }
  } catch {}
}

let preferredZoomLevel: ZoomLevel = loadSavedZoomLevel();
let activeZoomLevel: ZoomLevel = preferredZoomLevel;

export let dpr = 1;

export function getPreferredZoomLevel(): ZoomLevel {
  return preferredZoomLevel;
}

export function getZoomLevel(): ZoomLevel {
  return activeZoomLevel;
}

export function getZoomOptions(): ZoomOption[] {
  const d = Math.min(3, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  const w = Math.round((typeof innerWidth === 'number' ? innerWidth : 1280) * d);
  const h = Math.round((typeof innerHeight === 'number' ? innerHeight : 800) * d);
  const nen = [worldPxW(world.w), worldPxH(world.h), lamNet] as const;
  return laDienThoai() ? [apNhinThu(zoomDienThoai(w, h, isNarrow(), ...nen))] : computeZoomOptions(w, h, isNarrow(), ...nen);
}

export function setZoomLevel(level: ZoomLevel): boolean {
  if (laDienThoai()) {
    return false;
  }
  const prevZoom = zoom;
  const prevActive = activeZoomLevel;
  preferredZoomLevel = level;
  saveZoomLevel(level);
  resize();
  return zoom !== prevZoom || activeZoomLevel !== prevActive;
}

/** delta = -1 để phóng gần hơn, +1 để thu xa hơn. */
export function stepZoomLevel(delta: -1 | 1): boolean {
  const options = getZoomOptions();
  if (options.length <= 1) {
    return false;
  }
  const curIdx = Math.max(
    0,
    options.findIndex((o) => o.level === activeZoomLevel || o.zoom === zoom),
  );
  const nextIdx = Math.max(0, Math.min(options.length - 1, curIdx + delta));
  if (nextIdx === curIdx) {
    return false;
  }
  return setZoomLevel(options[nextIdx].level);
}

/** Đổi giữa hình làm nét và hình điểm ảnh, hoặc card đồ họa vừa khởi động lại: bỏ nền đã nạp và cho mọi hình trong bể chọn lại tấm */
export function doiNet(): void {
  quenHet();
  for (const s of spritePool) {
    s.fr = '';
  }
  boNen();
  showRegion();
}

export function resize() {
  if (!scene) {
    return;
  }
  const d = (dpr = Math.min(3, devicePixelRatio || 1));
  const w = Math.round(innerWidth * d);
  const h = Math.round(innerHeight * d);
  const menu = !game || game.mode == 'menu';
  // card đồ họa giả lập thì vẽ cỡ cũ rồi phóng, đỡ tốn máy
  const moi = !veNhe && hasWebGL && lamNetDuoc();
  if (menu) {
    const r = $('#stage').getBoundingClientRect();
    const k =
      r.width > 0 && r.height > 0
        ? Math.min((r.width * d) / 190, (r.height * d) / (isNarrow() ? 125 : r.height < 480 ? 150 : 275))
        : Math.min(w, h * 1.3) / (isNarrow() ? 300 : 430);
    zoom = Math.max(1, Math.round(k));
  } else {
    const nen = [worldPxW(world.w), worldPxH(world.h), moi] as const;
    if (laDienThoai()) {
      ({ zoom, level: activeZoomLevel } = apNhinThu(zoomDienThoai(w, h, isNarrow(), ...nen)));
    } else {
      const res = resolveZoom(w, h, isNarrow(), preferredZoomLevel, ...nen);
      zoom = res.zoom;
      activeZoomLevel = res.activeLevel;
    }
  }
  // lấy bội số chẵn để kích thước canvas luôn là số nguyên điểm ảnh
  const chan = buocChanZoom(zoom);
  viewW = Math.ceil(w / zoom / chan) * chan;
  viewH = Math.ceil(h / zoom / chan) * chan;
  doNet = moi ? zoom : 1;
  if (moi !== lamNet) {
    lamNet = moi;
    doiNet();
  }
  scene.scale.resize(Math.round(viewW * doNet), Math.round(viewH * doNet));
  scene.cameras.main.setOrigin(0, 0).setZoom(doNet);
  const c = scene.game.canvas;
  c.style.width = (viewW * zoom) / d + 'px';
  c.style.height = (viewH * zoom) / d + 'px';
  textCanvas.width = w;
  textCanvas.height = h;
  net.doiCo(innerWidth, innerHeight, d);
}

export const dangVeNhe = () => veNhe;
export function datVeNhe(v: boolean): void {
  veNhe = v;
  resize();
}

export const stageMid = () => {
  const r = $('#stage').getBoundingClientRect();
  const k = dpr / zoom;
  return {
    x: (r.left + r.width / 2) * k,
    y: (r.top + r.height * (isNarrow() ? 0.62 : r.height < 480 ? 0.42 : 0.55)) * k,
  };
};

/** Tọa độ màn hình (CSS px) sang tọa độ logic */
export const toWorld = (x: number, y: number) => ({
  x: ((x * dpr) / zoom + cam.sx - PAD_X) / UNIT,
  y: ((y * dpr) / zoom + cam.sy - PAD_Y) / UNIT,
});

export function setScene(value) {
  scene = value;
}

export function setHasWebGL(value) {
  hasWebGL = value;
}

export function setGround(value) {
  ground = value;
}

export function setGLow(value) {
  gLow = value;
}

export function setGTop(value) {
  gTop = value;
}

export function setGRays(value) {
  gRays = value;
}

export function setFog(g, img) {
  gFog = g;
  fogImg = img;
}
