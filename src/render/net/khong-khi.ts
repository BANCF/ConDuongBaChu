// Quản lý lượt vẽ không khí T67 trong WebGL2: nửa độ phân giải cho nước/sương/nắng, hạt trời GPU 3 tầng và đèn/lửa/cột đồ rơi.
import { linkProgram, type CapMa } from './dich-som';
import { FS_COPY_HALF, FS_DEN_LUA, FS_HAT_TROI, FS_NEN_KK, VS_DEN_LUA, VS_FULL_KK, VS_HAT_TROI } from './khong-khi-shader';
import { layMau } from './mau';
import type { KhungNhin } from './toa-do';
import { worldLenToPx, worldToScreenPx } from './toa-do';

/** Mã của bốn chương trình, để giao dịch sẵn từ lúc mở trang */
export const MA_KHONG_KHI: readonly CapMa[] = [
  [VS_FULL_KK, FS_NEN_KK],
  [VS_HAT_TROI, FS_HAT_TROI],
  [VS_DEN_LUA, FS_DEN_LUA],
  [VS_FULL_KK, FS_COPY_HALF],
];

export const MAX_DEN_LUA = 220;
const DEN_FLOATS = 12;
const QUAD_VERTS = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

/** Loại hạt trời GPU */
export const enum KieuHatTroi {
  TUYET = 0,
  HOA_LA = 1,
  TAN_LUA = 2,
  DOM_DOM = 3,
  BUI_NANG = 4,
  LINH_KHI = 5,
  MUA = 6,
  GIO_CAT = 7,
}

/** Loại phần tử trong lô đèn/lửa/khói/cột đồ rơi/màn cổng */
export const enum KieuDenLua {
  DEN = 0,
  LUA_TRAI = 1,
  KHOI_BEP = 2,
  COT_DO = 3,
  MAN_CONG = 4,
}

/** Một lớp hạt trời nạp trong khung hiện tại (tối đa 3 lớp chồng nhau: ví dụ tuyết + bão, bụi nắng + lá, đom đóm + sương) */
export interface LopHatTroi {
  mode: KieuHatTroi;
  count: number;
  strength: number;
  alpha: number;
  r1: number;
  g1: number;
  b1: number;
  r2: number;
  g2: number;
  b2: number;
  additive: boolean;
}

/** Trạng thái không khí dùng lại mỗi khung, tuyệt đối không cấp phát object mới */
export interface CauHinhKhongKhi {
  active: boolean;
  wind: number;
  night: number;
  waterMode: number; // 0 không, 1 nước, 2 dung nham, 3 biển mây
  fogAmt: number;
  fogR: number;
  fogG: number;
  fogB: number;
  cloudAmt: number;
  rayAmt: number;
  rayR: number;
  rayG: number;
  rayB: number;
  kiepMidX: number;
  kiepMidY: number;
  skyCount: number;
  sky: [LopHatTroi, LopHatTroi, LopHatTroi];
}

function taoLopHat(): LopHatTroi {
  return { mode: KieuHatTroi.TUYET, count: 0, strength: 0, alpha: 0, r1: 1, g1: 1, b1: 1, r2: 1, g2: 1, b2: 1, additive: false };
}

export function taoCauHinhKhongKhi(): CauHinhKhongKhi {
  return {
    active: false,
    wind: 0.4,
    night: 0,
    waterMode: 0,
    fogAmt: 0,
    fogR: 0.72,
    fogG: 0.82,
    fogB: 0.9,
    cloudAmt: 0,
    rayAmt: 0,
    rayR: 1,
    rayG: 0.94,
    rayB: 0.76,
    kiepMidX: 0,
    kiepMidY: 0,
    skyCount: 0,
    sky: [taoLopHat(), taoLopHat(), taoLopHat()],
  };
}

/** Lượt vẽ không khí trên cùng ngữ cảnh WebGL2 của #hd */
export class LopKhongKhi {
  private gl: WebGL2RenderingContext;
  private nenProg: WebGLProgram;
  private hatProg: WebGLProgram;
  private denProg: WebGLProgram;
  private copyProg: WebGLProgram;

  private emptyVao: WebGLVertexArrayObject;
  private quadVbo: WebGLBuffer;
  private hatVao: WebGLVertexArrayObject;
  private denVao: WebGLVertexArrayObject;
  private denVbo: WebGLBuffer;

  private halfFbo: WebGLFramebuffer | null = null;
  private halfSolidTex: WebGLTexture | null = null;
  private halfHdrTex: WebGLTexture | null = null;
  private halfW = 0;
  private halfH = 0;
  private isFloat = false;

  private maskTex: WebGLTexture;
  private maskKey = '';
  private maskWorldW = 0;
  private maskWorldH = 0;

  private readonly denBuf = new Float32Array(MAX_DEN_LUA * DEN_FLOATS);
  private denCount = 0;
  readonly cfg = taoCauHinhKhongKhi();
  lastCpuMs = 0;

  // Uniform locations lưu sẵn một lần
  private uNen: Record<string, WebGLUniformLocation | null> = {};
  private uHat: Record<string, WebGLUniformLocation | null> = {};
  private uDen: Record<string, WebGLUniformLocation | null> = {};
  private uCopyTex: WebGLUniformLocation | null = null;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.isFloat = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    this.nenProg = linkProgram(gl, VS_FULL_KK, FS_NEN_KK);
    this.hatProg = linkProgram(gl, VS_HAT_TROI, FS_HAT_TROI);
    this.denProg = linkProgram(gl, VS_DEN_LUA, FS_DEN_LUA);
    this.copyProg = linkProgram(gl, VS_FULL_KK, FS_COPY_HALF);

    for (const k of [
      'uWaterMask',
      'uCam',
      'uView',
      'uMaskSize',
      'uTime',
      'uMotion',
      'uWind',
      'uWaterMode',
      'uNight',
      'uFogAmt',
      'uFogCol',
      'uCloudAmt',
      'uRayAmt',
      'uRayCol',
      'uKiepMid',
    ]) {
      this.uNen[k] = gl.getUniformLocation(this.nenProg, k);
    }
    for (const k of [
      'uScreen',
      'uCam',
      'uView',
      'uTime',
      'uWind',
      'uMode',
      'uStrength',
      'uZoom',
      'uAlpha',
      'uColor',
      'uColor2',
    ]) {
      this.uHat[k] = gl.getUniformLocation(this.hatProg, k);
    }
    for (const k of ['uScreen', 'uTime', 'uMotion', 'uPass']) {
      this.uDen[k] = gl.getUniformLocation(this.denProg, k);
    }
    this.uCopyTex = gl.getUniformLocation(this.copyProg, 'uTex');

    this.emptyVao = gl.createVertexArray()!;
    this.quadVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, QUAD_VERTS, gl.STATIC_DRAW);

    this.hatVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.hatVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.denVao = gl.createVertexArray()!;
    this.denVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.denVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.denVbo);
    gl.bufferData(gl.ARRAY_BUFFER, MAX_DEN_LUA * DEN_FLOATS * 4, gl.DYNAMIC_DRAW);
    const stride = DEN_FLOATS * 4;
    for (let loc = 1; loc <= 3; loc++) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, stride, (loc - 1) * 16);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindVertexArray(null);

    this.maskTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
  }

  /** Nạp mặt nạ nước WATER_MASK[key] thành texture R8 một lần khi đổi khu */
  napMatNaNuoc(key: string, mask: Uint8Array | undefined, worldPxW: number, worldPxH: number): void {
    if (key === this.maskKey) {
      return;
    }
    this.maskKey = key;
    const gl = this.gl;
    if (!mask || worldPxW <= 0 || worldPxH <= 0) {
      this.maskWorldW = 0;
      this.maskWorldH = 0;
      return;
    }
    const cols = worldPxW >> 3;
    const rows = Math.max(1, Math.ceil(worldPxH / 8));
    const buf = new Uint8Array(cols * rows);
    const total = cols * rows;
    for (let i = 0; i < total; i++) {
      const byteIdx = i >> 3;
      if (byteIdx < mask.length && (mask[byteIdx] >> (7 - (i & 7))) & 1) {
        buf[i] = 255;
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, buf);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    this.maskWorldW = cols * 8;
    this.maskWorldH = rows * 8;
  }

  private ensureHalf(fullW: number, fullH: number): void {
    const w = Math.max(2, fullW >> 1);
    const h = Math.max(2, fullH >> 1);
    if (w === this.halfW && h === this.halfH && this.halfFbo) {
      return;
    }
    const gl = this.gl;
    if (this.halfFbo) gl.deleteFramebuffer(this.halfFbo);
    if (this.halfSolidTex) gl.deleteTexture(this.halfSolidTex);
    if (this.halfHdrTex) gl.deleteTexture(this.halfHdrTex);

    const makeTex = (fmt: number, type: number) => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, gl.RGBA, type, null);
      return t;
    };

    this.halfSolidTex = makeTex(gl.RGBA8, gl.UNSIGNED_BYTE);
    this.halfHdrTex = makeTex(this.isFloat ? gl.RGBA16F : gl.RGBA8, this.isFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE);
    this.halfFbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.halfFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.halfSolidTex, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.halfHdrTex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && this.isFloat) {
      this.isFloat = false;
      gl.deleteTexture(this.halfHdrTex);
      this.halfHdrTex = makeTex(gl.RGBA8, gl.UNSIGNED_BYTE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.halfHdrTex, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.halfW = w;
    this.halfH = h;
  }

  xoaKhung(): void {
    this.cfg.active = false;
    this.cfg.waterMode = 0;
    this.cfg.fogAmt = 0;
    this.cfg.cloudAmt = 0;
    this.cfg.rayAmt = 0;
    this.cfg.skyCount = 0;
    this.denCount = 0;
  }

  coNoiDung(): boolean {
    const c = this.cfg;
    return (
      this.denCount > 0 ||
      (c.active && (c.waterMode > 0 || c.fogAmt > 0.004 || c.cloudAmt > 0.003 || c.rayAmt > 0.004 || c.skyCount > 0))
    );
  }

  themDenLua(
    kind: KieuDenLua,
    wx: number,
    wy: number,
    z: number,
    rw: number,
    rh: number,
    phase: number,
    intensity: number,
    extra: number,
    r: number,
    g: number,
    b: number,
    alpha: number,
    vp: KhungNhin,
  ): void {
    if (this.denCount >= MAX_DEN_LUA || alpha <= 0.004) {
      return;
    }
    const pt = worldToScreenPx(wx, wy, z, vp);
    const hw = worldLenToPx(rw, vp);
    const hh = worldLenToPx(rh, vp);
    if (pt.x + hw < -32 || pt.x - hw > vp.screenW + 32 || pt.y + hh < -32 || pt.y - hh > vp.screenH + 32) {
      return;
    }
    const o = this.denCount++ * DEN_FLOATS;
    this.denBuf[o] = pt.x;
    this.denBuf[o + 1] = pt.y;
    this.denBuf[o + 2] = hw;
    this.denBuf[o + 3] = hh;
    this.denBuf[o + 4] = kind;
    this.denBuf[o + 5] = phase;
    this.denBuf[o + 6] = intensity;
    this.denBuf[o + 7] = extra;
    this.denBuf[o + 8] = r;
    this.denBuf[o + 9] = g;
    this.denBuf[o + 10] = b;
    this.denBuf[o + 11] = alpha;
  }

  /** Vẽ pass nền không khí nửa độ phân giải trước khi trộn vào solidFbo & hdrFbo */
  chuanBiNen(fullW: number, fullH: number, vp: KhungNhin, timeSec: number, motion: number): boolean {
    const c = this.cfg;
    if (!c.active || (c.waterMode <= 0 && c.fogAmt <= 0.004 && c.cloudAmt <= 0.003 && c.rayAmt <= 0.004)) {
      return false;
    }
    this.ensureHalf(fullW, fullH);
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.halfFbo);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.viewport(0, 0, this.halfW, this.halfH);
    gl.disable(gl.BLEND);
    gl.useProgram(this.nenProg);
    gl.bindVertexArray(this.emptyVao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex);
    gl.uniform1i(this.uNen.uWaterMask, 0);
    gl.uniform2f(this.uNen.uCam, vp.camX, vp.camY);
    gl.uniform2f(this.uNen.uView, vp.screenW / Math.max(1, vp.zoom), vp.screenH / Math.max(1, vp.zoom));
    gl.uniform2f(this.uNen.uMaskSize, this.maskWorldW, this.maskWorldH);
    gl.uniform1f(this.uNen.uTime, timeSec);
    gl.uniform1f(this.uNen.uMotion, motion);
    gl.uniform1f(this.uNen.uWind, c.wind);
    gl.uniform1f(this.uNen.uWaterMode, c.waterMode);
    gl.uniform1f(this.uNen.uNight, c.night);
    gl.uniform1f(this.uNen.uFogAmt, Math.min(0.22, c.fogAmt));
    gl.uniform3f(this.uNen.uFogCol, c.fogR, c.fogG, c.fogB);
    gl.uniform1f(this.uNen.uCloudAmt, Math.min(0.11, c.cloudAmt));
    gl.uniform1f(this.uNen.uRayAmt, c.rayAmt);
    gl.uniform3f(this.uNen.uRayCol, c.rayR, c.rayG, c.rayB);
    gl.uniform2f(this.uNen.uKiepMid, c.kiepMidX, c.kiepMidY);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
    return true;
  }

  /** Vẽ phần đè (sương, mây, khói bếp, hạt trời không cộng sáng) vào solidFbo đang bind */
  veVaoSolid(hasHalf: boolean, vp: KhungNhin, timeSec: number, motion: number): void {
    const gl = this.gl;
    if (hasHalf && this.halfSolidTex) {
      this.blitHalf(this.halfSolidTex);
    }
    if (this.denCount > 0) {
      this.drawDen(0, vp, timeSec, motion);
    }
    if (motion > 0.5) {
      this.drawSkyParticles(false, vp, timeSec);
    }
  }

  /** Vẽ phần phát sáng (nắng, lấp lánh nước/dung nham, đèn HDR, lửa trại, cột đồ rơi, hạt phát sáng) vào hdrFbo đang bind */
  veVaoHdr(hasHalf: boolean, vp: KhungNhin, timeSec: number, motion: number): void {
    const gl = this.gl;
    if (hasHalf && this.halfHdrTex) {
      this.blitHalf(this.halfHdrTex);
    }
    if (this.denCount > 0) {
      this.drawDen(1, vp, timeSec, motion);
    }
    if (motion > 0.5) {
      this.drawSkyParticles(true, vp, timeSec);
    }
    gl.bindVertexArray(null);
  }

  private blitHalf(tex: WebGLTexture): void {
    const gl = this.gl;
    gl.useProgram(this.copyProg);
    gl.bindVertexArray(this.emptyVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(this.uCopyTex, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawDen(pass: number, vp: KhungNhin, timeSec: number, motion: number): void {
    const gl = this.gl;
    gl.useProgram(this.denProg);
    gl.uniform2f(this.uDen.uScreen, vp.screenW, vp.screenH);
    gl.uniform1f(this.uDen.uTime, timeSec);
    gl.uniform1f(this.uDen.uMotion, motion);
    gl.uniform1f(this.uDen.uPass, pass);

    gl.bindVertexArray(this.denVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.denVbo);
    if (pass === 0) {
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.denBuf.subarray(0, this.denCount * DEN_FLOATS));
    }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.denCount);
  }

  private drawSkyParticles(additive: boolean, vp: KhungNhin, timeSec: number): void {
    const c = this.cfg;
    if (c.skyCount <= 0) {
      return;
    }
    const gl = this.gl;
    const viewW = vp.screenW / Math.max(1, vp.zoom);
    const viewH = vp.screenH / Math.max(1, vp.zoom);
    let bound = false;
    for (let i = 0; i < c.skyCount; i++) {
      const s = c.sky[i];
      if (s.count <= 0 || s.additive !== additive) {
        continue;
      }
      if (!bound) {
        bound = true;
        gl.useProgram(this.hatProg);
        gl.bindVertexArray(this.hatVao);
        gl.uniform2f(this.uHat.uScreen, vp.screenW, vp.screenH);
        gl.uniform2f(this.uHat.uCam, vp.camX, vp.camY);
        gl.uniform2f(this.uHat.uView, viewW, viewH);
        gl.uniform1f(this.uHat.uTime, timeSec);
        gl.uniform1f(this.uHat.uWind, c.wind);
        gl.uniform1f(this.uHat.uZoom, vp.zoom);
      }
      gl.uniform1f(this.uHat.uMode, s.mode);
      gl.uniform1f(this.uHat.uStrength, s.strength);
      gl.uniform1f(this.uHat.uAlpha, s.alpha);
      gl.uniform3f(this.uHat.uColor, s.r1, s.g1, s.b1);
      gl.uniform3f(this.uHat.uColor2, s.r2, s.g2, s.b2);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.count);
    }
  }
}

/** Nạp một lớp hạt trời vào cấu hình không khí tĩnh (0 cấp phát rác) */
export function napLopHatTroi(
  cfg: CauHinhKhongKhi | null,
  mode: KieuHatTroi,
  count: number,
  strength: number,
  alpha: number,
  c1: string | number,
  c2: string | number,
  additive: boolean,
): void {
  if (!cfg || cfg.skyCount >= 3 || count <= 0 || alpha <= 0.004) {
    return;
  }
  const s = cfg.sky[cfg.skyCount++];
  s.mode = mode;
  s.count = count;
  s.strength = strength;
  s.alpha = alpha;
  if (typeof c1 === 'number') {
    s.r1 = ((c1 >> 16) & 255) / 255;
    s.g1 = ((c1 >> 8) & 255) / 255;
    s.b1 = (c1 & 255) / 255;
  } else {
    const m1 = layMau(c1).sang;
    s.r1 = m1[0];
    s.g1 = m1[1];
    s.b1 = m1[2];
  }
  if (typeof c2 === 'number') {
    s.r2 = ((c2 >> 16) & 255) / 255;
    s.g2 = ((c2 >> 8) & 255) / 255;
    s.b2 = (c2 & 255) / 255;
  } else {
    const m2 = layMau(c2).sang;
    s.r2 = m2[0];
    s.g2 = m2[1];
    s.b2 = m2[2];
  }
  s.additive = additive;
}

/** Giải mã màu 0xRRGGBB hoặc chuỗi hệ rồi chuyển vào bộ đệm đèn/lửa */
export function guiDenLua(
  put: (
    kind: KieuDenLua,
    wx: number,
    wy: number,
    z: number,
    rw: number,
    rh: number,
    phase: number,
    intensity: number,
    extra: number,
    r: number,
    g: number,
    b: number,
    alpha: number,
    vp: KhungNhin,
  ) => void,
  kind: KieuDenLua,
  wx: number,
  wy: number,
  z: number,
  rw: number,
  rh: number,
  phase: number,
  intensity: number,
  extra: number,
  col: string | number,
  alpha: number,
  vp: KhungNhin,
): void {
  if (typeof col === 'number') {
    put(
      kind,
      wx,
      wy,
      z,
      rw,
      rh,
      phase,
      intensity,
      extra,
      ((col >> 16) & 255) / 255,
      ((col >> 8) & 255) / 255,
      (col & 255) / 255,
      alpha,
      vp,
    );
  } else {
    const m = layMau(col).sang;
    put(kind, wx, wy, z, rw, rh, phase, intensity, extra, m[0], m[1], m[2], alpha, vp);
  }
}

/** Giao diện nhỏ để vẽ cột sáng đồ rơi mà giữ index.ts gọn dưới 700 dòng */
export interface GiaoDienDoRoi {
  denLua(
    kind: KieuDenLua,
    wx: number,
    wy: number,
    z: number,
    rw: number,
    rh: number,
    phase: number,
    intensity: number,
    extra: number,
    col: string | number,
    alpha: number,
  ): void;
  song(x: number, y: number, r: number, age: number, o?: { el?: string; alpha?: number }): void;
  doanTia(x0: number, y0: number, x1: number, y1: number, rong: number, o?: { el?: string; alpha?: number; age?: number }): void;
}

/** Vẽ cột sáng đồ rơi theo phẩm (0 trắng..4 cam), vòng đất, vệt nảy và vệt bay về người */
export function veDoRoiGoi(
  api: GiaoDienDoRoi,
  x: number,
  y: number,
  bob: number,
  c: string,
  pham: number,
  t: number,
  pulled: boolean,
  px: number,
  py: number,
  hasIcon: boolean,
): void {
  const p = Math.max(0, Math.min(4, pham));
  const cao = hasIcon ? 24 + p * 16 : 16 + p * 8;
  const rong = hasIcon ? 12 + p * 3.2 : 9 + p * 2;
  api.denLua(
    KieuDenLua.COT_DO,
    x,
    y - cao * 0.36,
    0,
    rong,
    cao * 0.52,
    x * 0.05 + y * 0.03,
    0.55 + p * 0.22,
    p >= 4 ? 1 : 0,
    c,
    0.88,
  );
  api.denLua(KieuDenLua.DEN, x, y - 7 + bob, 0, 12 + p * 3, 12 + p * 3, x * 0.07, 0.72 + p * 0.14, p >= 3 ? 1 : 0.35, c, 0.75);
  if (t < 0.45 && !pulled) {
    api.song(x, y, 10 + p * 4, t / 0.45, { el: c, alpha: 0.65 * (1 - t / 0.45) });
  }
  if (pulled) {
    api.doanTia(x, y - 7, px, py - 10, 2.2 + p * 0.35, { el: c, alpha: 0.82, age: 0.24 });
  }
}
