// Làm nét (T66, docs/72): biến hình điểm ảnh thành nét vẽ trơn ngay trên card đồ họa, một lần cho mỗi tấm hình.
// Mỗi điểm con chọn màu thắng phiếu trong vùng 5x5 quanh nó rồi trộn các màu gần màu ấy: viền cong trơn, mảng màu giữ gọn, chấm xen kẽ tan thành chuyển màu.
import type { MauNen } from '../data/chat-dat';
import { GLSL_CHAT, datChat, noiChat } from './chat-dat';
import { dichSan, linkProgram, type CapMa } from './net/dich-som';
import { laGpuPhanMem } from './net/he';

/** Ô cần làm nét: x, y, rộng, cao theo điểm ảnh của tấm gốc, rồi độ rộng lấy phiếu riêng (0 là theo cách làm chung). Hình bên ngoài ô không lẫn vào */
export type OHinh = readonly [number, number, number, number, number];

export interface CachLam {
  /** phóng to mấy lần */
  k: number;
  /** độ rộng lấy phiếu, điểm ảnh gốc */
  sig: number;
  /** hai màu cách nhau dưới mức này thì coi là một nhóm */
  tol: number;
  /** tấm nền: mép ngoài lấy tiếp màu mép, thêm vân cọ mịn */
  nen?: boolean;
}

export const CACH_HINH: CachLam = { k: 2, sig: 0.56, tol: 0.115 };
export const CACH_NGUOI: CachLam = { k: 2, sig: 0.52, tol: 0.11 };
export const CACH_NEN: CachLam = { k: 2, sig: 0.85, tol: 0.15, nen: true };

const VS = `#version 300 es
layout(location=0) in vec2 aGoc;
layout(location=1) in vec4 aO;
layout(location=2) in float aSig;
uniform vec2 uCo;
uniform vec2 uLech;
out vec2 vP;
flat out vec4 vO;
flat out float vSig;
uniform float uSig;
void main(){
  vSig = aSig > 0.0 ? aSig : uSig;
  vP = aO.xy + aGoc * aO.zw;
  vO = vec4(aO.xy, aO.xy + aO.zw - 1.0);
  vec2 q = (vP - uLech) / uCo * 2.0 - 1.0;
  gl_Position = vec4(q.x, -q.y, 0.0, 1.0);
}`;

const FS = `precision highp float;
uniform sampler2D uT;
uniform float uK, uTol;
in vec2 vP;
flat in vec4 vO;
flat in float vSig;
out vec4 ra;
const vec4 W = vec4(0.30, 0.59, 0.11, 1.0);
vec4 lay(ivec2 p){
#ifndef NEN
  if (float(p.x) < vO.x || float(p.y) < vO.y || float(p.x) > vO.z || float(p.y) > vO.w) return vec4(0.0);
#endif
  return texelFetch(uT, clamp(p, ivec2(vO.xy), ivec2(vO.zw)), 0);
}
float bam(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float van(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(bam(i), bam(i + vec2(1, 0)), f.x), mix(bam(i + vec2(0, 1)), bam(i + vec2(1, 1)), f.x), f.y);
}
#ifdef NEN
${GLSL_CHAT}
/* tấm nền: năm màu ứng cử, hai điểm con. Rẻ bằng một phần ba mà nhìn không khác */
#define UNG 5
#define CON 2
const int O[5] = int[5](12, 7, 11, 13, 17);
#else
#define UNG 9
#define CON 4
const int O[9] = int[9](6, 7, 8, 11, 12, 13, 16, 17, 18);
#endif
void main(){
  ivec2 c = ivec2(floor(vP));
  vec4 N[25];
  vec4 lo = vec4(9.0), hi = vec4(-9.0);
  for (int y = 0; y < 5; y++) for (int x = 0; x < 5; x++) {
    vec4 t = lay(c + ivec2(x - 2, y - 2));
    N[y * 5 + x] = t;
    lo = min(lo, t); hi = max(hi, t);
  }
  vec4 kq;
  if (all(lessThan(hi - lo, vec4(0.004)))) {
    kq = N[12];
  } else {
    float s[UNG * 25];
    float q = -0.5 / (uTol * uTol);
    for (int j = 0; j < UNG; j++) {
      vec4 a = N[O[j]];
      for (int i = 0; i < 25; i++) { vec4 d = N[i] - a; s[j * 25 + i] = exp(dot(d * d, W) * q); }
    }
    kq = vec4(0.0);
    vec2 f = fract(vP) - 0.5;
    float r = -0.5 / (vSig * vSig);
    for (int m = 0; m < CON; m++) {
#ifdef NEN
      vec2 o = f + vec2(float(m) - 0.5, 0.5 - float(m)) * 0.5 / uK;
#else
      vec2 o = f + (vec2(float(m & 1), float(m >> 1)) - 0.5) * 0.5 / uK;
#endif
      float gx[5], gy[5];
      for (int i = 0; i < 5; i++) { float a = float(i - 2) - o.x, b = float(i - 2) - o.y; gx[i] = exp(a * a * r); gy[i] = exp(b * b * r); }
      float tot = -1.0; int b = 0;
      for (int j = 0; j < UNG; j++) {
        float p = 0.0;
        for (int i = 0; i < 25; i++) p += s[j * 25 + i] * gx[i % 5] * gy[i / 5];
        if (p > tot) { tot = p; b = j; }
      }
      vec4 t = vec4(0.0);
      for (int i = 0; i < 25; i++) t += N[i] * (s[b * 25 + i] * gx[i % 5] * gy[i / 5]);
      kq += t / tot;
    }
    kq /= float(CON);
  }
#ifdef NEN
  {
    float v = van(vP * vec2(0.11, 0.16)) * 0.5 + van(vP * vec2(0.37, 0.5) + 7.0) * 0.3 + van(vP * vec2(1.1, 1.5) + 3.0) * 0.2;
    if (uCoChat > 0.5) kq.rgb = phuChat(kq.rgb, vP, uK, van(vP * 0.013 + 11.0) * 0.7 + van(vP * 0.041 + 5.0) * 0.3);
    kq.rgb *= 1.0 + (v - 0.5) * 0.13;
  }
#endif
  ra = kq;
}`;

interface ChuongTrinh {
  p: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
}

type Chat = { hinh: TexImageSource; mau: MauNen };

let cv: HTMLCanvasElement | null = null;
let gl: WebGL2RenderingContext | null = null;
let vb: WebGLBuffer | null = null;
let hong = false;
let toiDa = 0;
/** 0 cho hình rời, 1 cho tấm nền */
let ct: ChuongTrinh[] = [];
/** Bộ đo giờ của card đồ họa, máy không có thì đoán theo số khung */
let dongHo: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null = null;

const MA: readonly CapMa[] = [
  [VS, `#version 300 es\n${FS}`],
  [VS, `#version 300 es\n#define NEN\n${FS}`],
];

function noi(g: WebGL2RenderingContext, nen: boolean): ChuongTrinh {
  const p = linkProgram(g, ...MA[nen ? 1 : 0]);
  const u: ChuongTrinh['u'] = {};
  for (const n of ['uCo', 'uLech', 'uK', 'uSig', 'uTol']) {
    u[n] = g.getUniformLocation(p, n);
  }
  if (nen) {
    noiChat(g, p);
  }
  return { p, u };
}

/** Ngữ cảnh đã mở, chương trình còn đang dịch */
let som: WebGL2RenderingContext | null = null;

/** Gọi lúc vừa mở trang: mở ngữ cảnh và giao dịch chương trình trong khi hình còn đang tải */
export function moLamNetSom(): void {
  if (som || hong || gl || typeof document === 'undefined') {
    return;
  }
  hong = true;
  cv = document.createElement('canvas');
  const g = cv.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: true,
  });
  if (!g) {
    return;
  }
  const d = g.getExtension('WEBGL_debug_renderer_info');
  if (d && laGpuPhanMem(String(g.getParameter(d.UNMASKED_RENDERER_WEBGL) || ''))) {
    return;
  }
  dichSan(g, MA);
  som = g;
  hong = false;
}

function mo(): boolean {
  if (gl && !gl.isContextLost()) {
    return true;
  }
  moLamNetSom();
  const g = som;
  som = null;
  if (!g || !cv) {
    return false;
  }
  hong = true;
  try {
    ct = [noi(g, false), noi(g, true)];
  } catch (e) {
    console.warn('lam-net', e);
    return false;
  }
  dongHo = g.getExtension('EXT_disjoint_timer_query_webgl2');
  const goc = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, goc);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  vb = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, vb);
  g.enableVertexAttribArray(1);
  g.vertexAttribPointer(1, 4, g.FLOAT, false, 20, 0);
  g.vertexAttribDivisor(1, 1);
  g.enableVertexAttribArray(2);
  g.vertexAttribPointer(2, 1, g.FLOAT, false, 20, 16);
  g.vertexAttribDivisor(2, 1);
  g.disable(g.BLEND);
  toiDa = Math.min(g.getParameter(g.MAX_TEXTURE_SIZE), g.getParameter(g.MAX_RENDERBUFFER_SIZE));
  cv.addEventListener('webglcontextlost', () => {
    gl = null;
    hong = false;
  });
  gl = g;
  hong = false;
  return true;
}

/** Máy này làm nét được không (có WebGL2 bằng card đồ họa thật) */
export const lamNetDuoc = (): boolean => mo();

function taiLen(g: WebGL2RenderingContext, src: TexImageSource): WebGLTexture {
  const t = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, t);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  return t;
}

function ve(g: WebGL2RenderingContext, w: number, h: number, o: readonly OHinh[], c: CachLam, chat?: Chat): void {
  const { p, u } = ct[c.nen ? 1 : 0];
  g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, vb);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(o.flat()), g.STREAM_DRAW);
  g.viewport(0, 0, w * c.k, h * c.k);
  g.uniform2f(u.uCo, w, h);
  g.uniform2f(u.uLech, 0, 0);
  g.uniform1f(u.uK, c.k);
  g.uniform1f(u.uSig, c.sig);
  g.uniform1f(u.uTol, c.tol);
  if (c.nen) {
    datChat(g, chat?.hinh, chat?.mau);
  }
  g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, o.length);
}

function datCo(g: WebGL2RenderingContext, w: number, h: number): boolean {
  cv!.width = w;
  cv!.height = h;
  return g.drawingBufferWidth === w && g.drawingBufferHeight === h;
}

/**
 * Làm nét các ô của tấm hình, trả về canvas dùng chung đã vẽ xong (to gấp k lần).
 * Phải dùng ngay (đưa vào Phaser hoặc chép sang canvas khác), lần gọi sau sẽ vẽ đè.
 */
export function lamNet(src: TexImageSource, w: number, h: number, o: readonly OHinh[], c: CachLam): HTMLCanvasElement | null {
  if (!mo() || !gl || !cv || w * c.k > toiDa || h * c.k > toiDa || !datCo(gl, w * c.k, h * c.k)) {
    return null;
  }
  const g = gl;
  const t = taiLen(g, src);
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT);
  ve(g, w, h, o, c);
  g.deleteTexture(t);
  return cv;
}

/** Tấm lớn làm dần từng dải (nền khu): vẽ vào một tấm riêng trên card đồ họa nên xen với `lamNet` được */
export interface TamDan {
  w: number;
  h: number;
  c: CachLam;
  chat?: Chat;
  src: WebGLTexture;
  dich: WebGLTexture;
  khung: WebGLFramebuffer;
  /** dải vừa giao cho card đồ họa, chưa xong */
  cho: WebGLSync | null;
  gio: WebGLQuery | null;
  g: WebGL2RenderingContext;
}

export function moTamDan(src: TexImageSource, w: number, h: number, c: CachLam, chat?: Chat): TamDan | null {
  if (!mo() || !gl || w * c.k > toiDa || h * c.k > toiDa) {
    return null;
  }
  const g = gl;
  const t = taiLen(g, src);
  const dichTam = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, dichTam);
  g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w * c.k, h * c.k);
  const khung = g.createFramebuffer();
  g.bindFramebuffer(g.FRAMEBUFFER, khung);
  g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, dichTam, 0);
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  return { w, h, c, chat, src: t, dich: dichTam, khung, cho: null, gio: null, g };
}

/** Giao cho card đồ họa một dải của tấm lớn, từ hàng `tu` tới trước hàng `den` của tấm gốc */
export function veDai(t: TamDan, tu: number, den: number): void {
  const { g, w, h, c } = t;
  g.bindFramebuffer(g.FRAMEBUFFER, t.khung);
  g.bindTexture(g.TEXTURE_2D, t.src);
  g.enable(g.SCISSOR_TEST);
  g.scissor(0, (h - den) * c.k, w * c.k, (den - tu) * c.k);
  t.gio = dongHo ? g.createQuery() : null;
  if (t.gio) {
    g.beginQuery(dongHo!.TIME_ELAPSED_EXT, t.gio);
  }
  ve(g, w, h, [[0, 0, w, h, 0]], c, t.chat);
  if (t.gio) {
    g.endQuery(dongHo!.TIME_ELAPSED_EXT);
  }
  g.disable(g.SCISSOR_TEST);
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  t.cho = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
  g.flush();
}

/** Dải đã giao xong chưa: undefined là chưa, còn lại là số mili giây card đồ họa đã tốn (0 là không đo được) */
export function xongDai(t: TamDan): number | undefined {
  const g = t.g;
  if (!t.cho) {
    return 0;
  }
  if (g.isContextLost()) {
    return 0;
  }
  if (g.getSyncParameter(t.cho, g.SYNC_STATUS) !== g.SIGNALED) {
    return undefined;
  }
  if (t.gio && !g.getQueryParameter(t.gio, g.QUERY_RESULT_AVAILABLE)) {
    return undefined;
  }
  const ms = t.gio && !g.getParameter(dongHo!.GPU_DISJOINT_EXT) ? g.getQueryParameter(t.gio, g.QUERY_RESULT) / 1e6 : 0;
  g.deleteSync(t.cho);
  g.deleteQuery(t.gio);
  t.cho = t.gio = null;
  return ms;
}

/** Đóng tấm lớn. lay: chép kết quả ra canvas dùng chung và trả về nó (dùng ngay như `lamNet`) */
export function dongTamDan(t: TamDan, lay: boolean): HTMLCanvasElement | null {
  const g = t.g;
  const W = t.w * t.c.k;
  const H = t.h * t.c.k;
  g.deleteTexture(t.src);
  const duoc = lay && gl === g && !g.isContextLost() && datCo(g, W, H);
  if (duoc) {
    g.bindFramebuffer(g.READ_FRAMEBUFFER, t.khung);
    g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, null);
  }
  g.deleteSync(t.cho);
  g.deleteQuery(t.gio);
  g.deleteFramebuffer(t.khung);
  g.deleteTexture(t.dich);
  return duoc ? cv : null;
}

/** Trả bộ nhớ của canvas dùng chung sau khi làm tấm lớn */
export function donNet(): void {
  if (cv) {
    cv.width = cv.height = 1;
  }
}
