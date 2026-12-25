// Làm nét (T66, docs/72): biến hình điểm ảnh thành nét vẽ trơn ngay trên card đồ họa, một lần cho mỗi tấm hình.
// Mỗi điểm con chọn màu thắng phiếu trong vùng 5x5 quanh nó rồi trộn các màu gần màu ấy: viền cong trơn, mảng màu giữ gọn, chấm xen kẽ tan thành chuyển màu.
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

const FS = `#version 300 es
precision highp float;
uniform sampler2D uT;
uniform float uK, uTol, uNen;
in vec2 vP;
flat in vec4 vO;
flat in float vSig;
out vec4 ra;
const vec4 W = vec4(0.30, 0.59, 0.11, 1.0);
vec4 lay(ivec2 p){
  if (uNen < 0.5 && (float(p.x) < vO.x || float(p.y) < vO.y || float(p.x) > vO.z || float(p.y) > vO.w)) return vec4(0.0);
  return texelFetch(uT, clamp(p, ivec2(vO.xy), ivec2(vO.zw)), 0);
}
float bam(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float van(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(bam(i), bam(i + vec2(1, 0)), f.x), mix(bam(i + vec2(0, 1)), bam(i + vec2(1, 1)), f.x), f.y);
}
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
    float s[225];
    float q = -0.5 / (uTol * uTol);
    for (int j = 0; j < 9; j++) {
      vec4 a = N[(j / 3 + 1) * 5 + j % 3 + 1];
      for (int i = 0; i < 25; i++) { vec4 d = N[i] - a; s[j * 25 + i] = exp(dot(d * d, W) * q); }
    }
    kq = vec4(0.0);
    vec2 f = fract(vP) - 0.5;
    float r = -0.5 / (vSig * vSig);
    for (int m = 0; m < 4; m++) {
      vec2 o = f + (vec2(float(m & 1), float(m >> 1)) - 0.5) * 0.5 / uK;
      float gx[5], gy[5];
      for (int i = 0; i < 5; i++) { float a = float(i - 2) - o.x, b = float(i - 2) - o.y; gx[i] = exp(a * a * r); gy[i] = exp(b * b * r); }
      float tot = -1.0; int b = 0;
      for (int j = 0; j < 9; j++) {
        float p = 0.0;
        for (int i = 0; i < 25; i++) p += s[j * 25 + i] * gx[i % 5] * gy[i / 5];
        if (p > tot) { tot = p; b = j; }
      }
      vec4 t = vec4(0.0);
      for (int i = 0; i < 25; i++) t += N[i] * (s[b * 25 + i] * gx[i % 5] * gy[i / 5]);
      kq += t / tot;
    }
    kq *= 0.25;
  }
  if (uNen > 0.5) {
    float v = van(vP * vec2(0.11, 0.16)) * 0.5 + van(vP * vec2(0.37, 0.5) + 7.0) * 0.3 + van(vP * vec2(1.1, 1.5) + 3.0) * 0.2;
    kq.rgb *= 1.0 + (v - 0.5) * 0.13;
  }
  ra = kq;
}`;

let cv: HTMLCanvasElement | null = null;
let gl: WebGL2RenderingContext | null = null;
let pr: WebGLProgram | null = null;
let vb: WebGLBuffer | null = null;
let hong = false;
let toiDa = 0;
const u: Record<string, WebGLUniformLocation | null> = {};

function dich(g: WebGL2RenderingContext, loai: number, ma: string): WebGLShader {
  const s = g.createShader(loai)!;
  g.shaderSource(s, ma);
  g.compileShader(s);
  return s;
}

function mo(): boolean {
  if (gl && !gl.isContextLost()) {
    return true;
  }
  if (hong || typeof document === 'undefined') {
    return false;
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
    return false;
  }
  const d = g.getExtension('WEBGL_debug_renderer_info');
  if (d && laGpuPhanMem(String(g.getParameter(d.UNMASKED_RENDERER_WEBGL) || ''))) {
    return false;
  }
  const p = g.createProgram()!;
  g.attachShader(p, dich(g, g.VERTEX_SHADER, VS));
  g.attachShader(p, dich(g, g.FRAGMENT_SHADER, FS));
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) {
    console.warn('lam-net', g.getProgramInfoLog(p));
    return false;
  }
  for (const n of ['uCo', 'uLech', 'uK', 'uSig', 'uTol', 'uNen']) {
    u[n] = g.getUniformLocation(p, n);
  }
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
  g.useProgram(p);
  g.disable(g.BLEND);
  toiDa = Math.min(g.getParameter(g.MAX_TEXTURE_SIZE), g.getParameter(g.MAX_RENDERBUFFER_SIZE));
  cv.addEventListener('webglcontextlost', () => {
    gl = null;
    hong = false;
  });
  gl = g;
  pr = p;
  hong = false;
  return true;
}

/** Máy này làm nét được không (có WebGL2 bằng card đồ họa thật) */
export const lamNetDuoc = (): boolean => mo();

/**
 * Làm nét các ô của tấm hình, trả về canvas dùng chung đã vẽ xong (to gấp k lần).
 * Phải dùng ngay (đưa vào Phaser hoặc chép sang canvas khác), lần gọi sau sẽ vẽ đè.
 */
export function lamNet(src: TexImageSource, w: number, h: number, o: readonly OHinh[], c: CachLam): HTMLCanvasElement | null {
  if (!mo() || !gl || !cv || !pr || w * c.k > toiDa || h * c.k > toiDa) {
    return null;
  }
  const g = gl;
  cv.width = w * c.k;
  cv.height = h * c.k;
  if (g.drawingBufferWidth !== cv.width || g.drawingBufferHeight !== cv.height) {
    return null;
  }
  const t = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, t);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  g.bindBuffer(g.ARRAY_BUFFER, vb);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(o.flat()), g.STREAM_DRAW);
  g.viewport(0, 0, cv.width, cv.height);
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT);
  g.uniform2f(u.uCo, w, h);
  g.uniform2f(u.uLech, 0, 0);
  g.uniform1f(u.uK, c.k);
  g.uniform1f(u.uSig, c.sig);
  g.uniform1f(u.uTol, c.tol);
  g.uniform1f(u.uNen, c.nen ? 1 : 0);
  g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, o.length);
  g.deleteTexture(t);
  return cv;
}

/** Trả bộ nhớ của canvas dùng chung sau khi làm tấm lớn */
export function donNet(): void {
  if (cv) {
    cv.width = cv.height = 1;
  }
}
