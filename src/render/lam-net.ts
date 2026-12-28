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

/**
 * Mỗi điểm con (bốn cho hình, hai cho nền) chọn màu thắng phiếu trong các màu ứng cử quanh nó, rồi trộn những màu gần màu ấy.
 * Cố ý đọc lại điểm ảnh mỗi lần cần, không giữ vào mảng: card liền chip (Intel) để mảng ra bộ nhớ ngoài, chậm gấp sáu lần,
 * một tấm lớn chạy quá 2 giây là Windows khởi động lại card và mất hết hình.
 */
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
#define VC vec2
#define NX xy
#define NY yx
#define CHIA 2.0
#define MOI(L) L(0, x) L(1, y)
#else
#define VC vec4
#define NX xyxy
#define NY xxyy
#define CHIA 4.0
#define MOI(L) L(0, x) L(1, y) L(2, z) L(3, w)
#endif
/* ứng cử viên ở ô c + o: đếm phiếu cho mọi điểm con, hơn thì thay */
void bo(ivec2 c, ivec2 o, vec2 f, vec2 l, float q, float r, inout VC tot, inout mat4 T){
  vec4 a = lay(c + o);
  VC p = VC(0.0);
  for (int y = -2; y <= 2; y++) {
    vec2 h = vec2(0.0), gy = float(y) - f.y - l;
    for (int x = -2; x <= 2; x++) {
      vec4 d = lay(c + ivec2(x, y)) - a;
      vec2 gx = float(x) - f.x - l;
      h += exp(dot(d * d, W) * q + gx * gx * r);
    }
    p += h.NX * exp(gy * gy * r).NY;
  }
#define HON(K, M) if (p.M > tot.M) { tot.M = p.M; T[K] = a; }
  MOI(HON)
}
void main(){
  ivec2 c = ivec2(floor(vP));
  vec4 kq = lay(c), lo = kq, hi = kq;
#ifdef NEN
  vec3 nen = vec3(0.0);
#endif
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec4 n = lay(c + ivec2(x, y));
    lo = min(lo, n); hi = max(hi, n);
#ifdef NEN
    nen += n.rgb * 0.04;
#endif
  }
  if (any(greaterThanEqual(hi - lo, vec4(0.004)))) {
    float q = -0.5 / (uTol * uTol), r = -0.5 / (vSig * vSig);
    vec2 f = fract(vP) - 0.5, l = vec2(-0.25, 0.25) / uK;
    VC tot = VC(-1.0);
    mat4 T = mat4(0.0), k = mat4(0.0);
#define BO(X, Y) bo(c, ivec2(X, Y), f, l, q, r, tot, T);
#ifdef NEN
    BO(0, 0) BO(0, -1) BO(-1, 0) BO(1, 0) BO(0, 1)
#else
    BO(-1, -1) BO(0, -1) BO(1, -1) BO(-1, 0) BO(0, 0) BO(1, 0) BO(-1, 1) BO(0, 1) BO(1, 1)
#endif
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
      vec4 n = lay(c + ivec2(x, y)), d;
      vec2 gx = float(x) - f.x - l, gy = float(y) - f.y - l;
      VC g = exp((gx * gx).NX * r + (gy * gy).NY * r);
#define TRON(K, M) d = n - T[K]; k[K] += n * (exp(dot(d * d, W) * q) * g.M);
      MOI(TRON)
    }
    kq = vec4(0.0);
#define GOP(K, M) kq += k[K] / (tot.M * CHIA);
    MOI(GOP)
  }
#ifdef NEN
  {
    float v = van(vP * vec2(0.11, 0.16)) * 0.5 + van(vP * vec2(0.37, 0.5) + 7.0) * 0.3 + van(vP * vec2(1.1, 1.5) + 3.0) * 0.2;
    /* nét viền sẫm mảnh quanh đường, quanh mép tuyết: kéo về gần màu chung để mép đất mềm như tô tay (T77) */
    float sam = dot(kq.rgb, vec3(0.3, 0.59, 0.11)) / max(dot(nen, vec3(0.3, 0.59, 0.11)), 0.01);
    kq.rgb = mix(kq.rgb, nen * 0.86, (1.0 - smoothstep(0.5, 0.74, sam)) * 0.8 * uCoChat);
    if (uCoChat > 0.5) kq.rgb = phuChat(kq.rgb, vP, uK, van(vP * 0.013 + 11.0) * 0.7 + van(vP * 0.041 + 5.0) * 0.3);
    if (uCoDa > 0.5) kq.rgb = latDa(kq.rgb, vP, uK);
    kq.rgb *= 1.0 + (v - 0.5) * 0.13;
  }
#endif
  ra = kq;
}`;

interface ChuongTrinh {
  p: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
}

type Chat = { hinh: TexImageSource; mau: MauNen; san?: TexImageSource };

let cv: HTMLCanvasElement | null = null;
let gl: WebGL2RenderingContext | null = null;
let vb: WebGLBuffer | null = null;
let hong = false;
let toiDa = 0;
/** 0 cho hình rời, 1 cho tấm nền */
let ct: ChuongTrinh[] = [];
/** Bộ đo giờ của card đồ họa, máy không có thì đoán theo số khung */
let dongHo: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null = null;

export const MA: readonly CapMa[] = [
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
    datChat(g, chat?.hinh, chat?.mau, chat?.san);
  }
  g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, o.length);
}

/** Một lệnh vẽ chỉ được chừng này mili giây: Windows khởi động lại card đồ họa khi một lệnh chạy quá 2 giây */
const GIO_LENH = 120;
/** Số điểm mỗi mili giây card này làm được, đo dần; khởi đầu theo máy yếu nhất */
let toc = 3000;
const motDiem = new Uint8Array(4);

/** Dải tới vẽ mấy hàng của tấm gốc: còn `con` hàng, mỗi hàng `diem` điểm, card làm `nhanh` điểm mỗi mili giây */
export const soHang = (con: number, diem: number, nhanh: number): number =>
  Math.min(con, Math.max(4, Math.round((nhanh * GIO_LENH) / diem)));

/** Vẽ các ô theo từng dải ngang, chờ card xong dải này mới giao dải sau. Tấm nhỏ thì đi một lệnh */
function veTungPhan(g: WebGL2RenderingContext, w: number, h: number, o: readonly OHinh[], c: CachLam): void {
  const hang = w * c.k * c.k;
  g.enable(g.SCISSOR_TEST);
  for (let y = 0; y < h;) {
    const n = soHang(h - y, hang, toc);
    g.scissor(0, (h - y - n) * c.k, w * c.k, n * c.k);
    const luc = performance.now();
    ve(g, w, h, o, c);
    y += n;
    if (y < h || n > 40) {
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, motDiem);
      toc = Math.min(toc * 4, Math.max(300, (n * hang) / Math.max(0.5, performance.now() - luc)));
    }
  }
  g.disable(g.SCISSOR_TEST);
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
  veTungPhan(g, w, h, o, c);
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
  /** các dải đã giao cho card đồ họa mà chưa xong, sớm nhất đứng đầu */
  bay: { cho: WebGLSync | null; gio: WebGLQuery | null; hang: number }[];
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
  return { w, h, c, chat, src: t, dich: dichTam, khung, bay: [], g };
}

/** Giao cho card đồ họa một dải của tấm lớn, từ hàng `tu` tới trước hàng `den` của tấm gốc */
export function veDai(t: TamDan, tu: number, den: number): void {
  const { g, w, h, c } = t;
  g.bindFramebuffer(g.FRAMEBUFFER, t.khung);
  g.bindTexture(g.TEXTURE_2D, t.src);
  g.enable(g.SCISSOR_TEST);
  g.scissor(0, (h - den) * c.k, w * c.k, (den - tu) * c.k);
  const gio = dongHo ? g.createQuery() : null;
  if (gio) {
    g.beginQuery(dongHo!.TIME_ELAPSED_EXT, gio);
  }
  ve(g, w, h, [[0, 0, w, h, 0]], c, t.chat);
  if (gio) {
    g.endQuery(dongHo!.TIME_ELAPSED_EXT);
  }
  g.disable(g.SCISSOR_TEST);
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  t.bay.push({ cho: g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), gio, hang: den - tu });
  g.flush();
}

/**
 * Lấy ra dải giao sớm nhất nếu card đã làm xong nó, chưa xong (hoặc không còn dải nào) thì undefined.
 * ms là giờ card thật sự tốn cho dải ấy, 0 là không đo được.
 */
export function xongDai(t: TamDan): { ms: number; hang: number } | undefined {
  const g = t.g;
  const d = t.bay[0];
  if (!d) {
    return undefined;
  }
  let ms = 0;
  if (!g.isContextLost()) {
    if (d.cho && g.getSyncParameter(d.cho, g.SYNC_STATUS) !== g.SIGNALED) {
      return undefined;
    }
    if (d.gio) {
      if (!g.getQueryParameter(d.gio, g.QUERY_RESULT_AVAILABLE)) {
        return undefined;
      }
      ms = g.getParameter(dongHo!.GPU_DISJOINT_EXT) ? 0 : g.getQueryParameter(d.gio, g.QUERY_RESULT) / 1e6;
    }
  }
  t.bay.shift();
  g.deleteSync(d.cho);
  g.deleteQuery(d.gio);
  return { ms, hang: d.hang };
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
  for (const d of t.bay.splice(0)) {
    g.deleteSync(d.cho);
    g.deleteQuery(d.gio);
  }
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
