// Lớp vẽ cơ bản trên Phaser: vẽ ở độ phân giải thấp rồi phóng số nguyên lần.
// Mọi hàm vẽ nhận tọa độ logic, tự đổi sang điểm ảnh.
import type { ElementId, SpriteOptions } from '../types';
import { $, isNarrow } from '../core/env';
import { build, game } from '../core/state';
import { REGIONS } from '../data/regions';
import { textCanvas } from './text';

export const UNIT = 1.6;

export const PAD_X = 192;

export const PAD_Y = 176;

export const worldPxW = (w: number) => Math.round(w * UNIT) + PAD_X * 2;

export const worldPxH = (h: number) => Math.round(h * UNIT) + PAD_Y * 2;

export let scene: any = null;

export let viewW = 320;

export let viewH = 200;

export let zoom = 2;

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

export let gLow: any;

export let gTop: any;

export let ground: any;

export let gRays: any;

export const DEPTH_TOP = 2000;

export const TINT_MULTIPLY = 0;

export const TINT_FILL = 1;

export const beginFrame = () => {
  spriteCount = lightCount = 0;
  gLow.clear();
  gTop.clear();
  gRays.clear();
};

export const endFrame = () => {
  for (let i = spriteCount; i < spritePool.length; i++) {
    if (spritePool[i].visible) {
      spritePool[i].setVisible(false);
    }
  }
  for (let i = lightCount; i < lightPool.length; i++) {
    lightPool[i].setVisible(false);
  }
};

/** Vẽ khung f của atlas tại tọa độ logic. Dùng lại ảnh trong bể, không tạo mới mỗi khung */
export function drawSprite(f: string, x: number, y: number, o: SpriteOptions = {}) {
  let s = spritePool[spriteCount];
  if (!s) {
    s = scene.add.image(0, 0, 'a', 'px');
    spritePool.push(s);
  }
  spriteCount++;
  const X = Math.round(toPxX(x));
  const Y = toPxY(y);
  if (s.fr !== f) {
    s.setFrame(f);
    s.fr = f;
  }
  s.setPosition(X, Math.round(Y - (o.z || 0)));
  s.setRotation(o.r || 0);
  const k = o.s || 1;
  s.setScale((o.fx ? -1 : 1) * (o.sx || k), (o.fy ? -1 : 1) * (o.sy || k));
  s.setAlpha(o.a ?? 1);
  s.setDepth(o.d ?? 100 + Y);
  const m = o.fill !== undefined ? 1 : 0;
  const c = m ? hexToInt(o.fill) : o.t !== undefined ? hexToInt(o.t) : 0xffffff;
  if (s.tc !== c || s.tm !== m) {
    s.setTint(c);
    s.setTintMode(m ? TINT_FILL : TINT_MULTIPLY);
    s.tc = c;
    s.tm = m;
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
  if (!s.visible) {
    s.setVisible(true);
  }
  return s;
}

export const layerOf = (lay: number) => (lay ? gTop : gLow);

export const gfx = {
  I: drawSprite,
  line(lay: number, c: string, x0: number, y0: number, x1: number, y1: number, w = 2, a = 1) {
    const g = layerOf(lay);
    g.lineStyle(w, hexToInt(c), a);
    g.lineBetween(toPxX(x0), toPxY(y0), toPxX(x1), toPxY(y1));
  },
  ell(lay: number, c: string, x: number, y: number, rx: number, ry: number, a = 1) {
    const g = layerOf(lay);
    g.fillStyle(hexToInt(c), a);
    g.fillEllipse(toPxX(x), toPxY(y), rx * 2 * UNIT, ry * 2 * UNIT, 28);
  },
  ring(lay: number, c: string, x: number, y: number, rx: number, ry: number, w = 2, a = 1) {
    const g = layerOf(lay);
    g.lineStyle(w, hexToInt(c), a);
    g.strokeEllipse(toPxX(x), toPxY(y), rx * 2 * UNIT, ry * 2 * UNIT, 36);
  },
  glow(x: number, y: number, r: number, c: string | number, a = 0.5, z = 0) {
    drawSprite('glow', x, y, {
      s: (r * UNIT) / 64,
      t: c,
      a: a * 0.72,
      add: 1,
      d: DEPTH_TOP + 200,
      z,
    });
  },
  light(x: number, y: number, r: number, c: string | number, i = 1) {
    if (!hasWebGL || lightCount >= lightPool.length) {
      return;
    }
    const l = lightPool[lightCount++];
    l.x = toPxX(x);
    l.y = toPxY(y);
    l.radius = r * UNIT;
    l.z = r * UNIT * 0.45;
    l.setColor(hexToInt(c)).setIntensity(i * 0.36);
    l.setVisible(true);
  },
};

export const stripAt = (n: string, el: ElementId, x: number, y: number, t: number, fps: number, o?: SpriteOptions) =>
  drawSprite(`${n}/${el}/${Math.min(4, Math.floor(t * fps))}`, x, y, o);

export function showRegion() {
  if (!scene) {
    return;
  }
  ground.setTexture('g_' + build.reg);
  if (hasWebGL) {
    scene.lights.setAmbientColor(REGIONS[build.reg].amb);
  }
}

export let dpr = 1;

export function resize() {
  if (!scene) {
    return;
  }
  const d = (dpr = Math.min(3, devicePixelRatio || 1));
  const w = Math.round(innerWidth * d);
  const h = Math.round(innerHeight * d);
  const menu = !game || game.mode == 'menu';
  let k;
  if (menu) {
    const r = $('#stage').getBoundingClientRect();
    k =
      r.width > 0 && r.height > 0
        ? Math.min((r.width * d) / 190, (r.height * d) / (isNarrow() ? 125 : 275))
        : Math.min(w, h * 1.3) / (isNarrow() ? 300 : 430);
  } else {
    k = Math.min(w, h * 1.3) / (isNarrow() ? 300 : 430);
  }
  zoom = Math.max(1, Math.round(k));
  viewW = Math.ceil(w / zoom);
  viewH = Math.ceil(h / zoom);
  scene.scale.resize(viewW, viewH);
  const c = scene.game.canvas;
  c.style.width = (viewW * zoom) / d + 'px';
  c.style.height = (viewH * zoom) / d + 'px';
  textCanvas.width = w;
  textCanvas.height = h;
}

export const stageMid = () => {
  const r = $('#stage').getBoundingClientRect();
  const k = dpr / zoom;
  return {
    x: (r.left + r.width / 2) * k,
    y: (r.top + r.height * (isNarrow() ? 0.62 : 0.55)) * k,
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
