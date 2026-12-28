// Khung đệm HDR RGBA16F, lọc hào quang Dual-Kawase 5 tầng và tone mapping mềm giữ màu bão hòa.
import { linkProgram, type CapMa } from './dich-som';
import { KieuPhanTu } from './loai';
import { VS_FULLSCREEN } from './shader-chung';
import type { KhungNhin } from './toa-do';

const FS_DOWN = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uFirst;
out vec4 fragColor;

vec3 softThresh(vec3 c) {
  float br = max(c.r, max(c.g, c.b));
  float thresh = 0.88;
  float knee = 0.28;
  float rq = clamp(br - thresh + knee, 0.0, 2.0 * knee);
  rq = (rq * rq) / (4.0 * knee + 1e-5);
  float w = max(rq, br - thresh) / max(br, 1e-5);
  return c * w;
}

void main() {
  vec2 o = uTexel * 1.15;
  vec3 sum = texture(uTex, vUv).rgb * 4.0;
  sum += texture(uTex, vUv + vec2(-o.x, -o.y)).rgb;
  sum += texture(uTex, vUv + vec2(o.x, -o.y)).rgb;
  sum += texture(uTex, vUv + vec2(-o.x, o.y)).rgb;
  sum += texture(uTex, vUv + vec2(o.x, o.y)).rgb;
  vec3 c = sum * 0.125;
  if (uFirst > 0.5) {
    c = softThresh(c);
  }
  fragColor = vec4(c, 1.0);
}
`;

const FS_UP = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uWeight;
out vec4 fragColor;

void main() {
  vec2 o = uTexel * 1.25;
  vec3 sum = vec3(0.0);
  sum += texture(uTex, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
  sum += texture(uTex, vUv + vec2(o.x * 2.0, 0.0)).rgb;
  sum += texture(uTex, vUv + vec2(0.0, -o.y * 2.0)).rgb;
  sum += texture(uTex, vUv + vec2(0.0, o.y * 2.0)).rgb;
  sum += texture(uTex, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  sum += texture(uTex, vUv + vec2(o.x, -o.y)).rgb * 2.0;
  sum += texture(uTex, vUv + vec2(-o.x, o.y)).rgb * 2.0;
  sum += texture(uTex, vUv + vec2(o.x, o.y)).rgb * 2.0;
  fragColor = vec4((sum / 12.0) * uWeight, 1.0);
}
`;

const FS_COMPOSITE = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uHdr;
uniform sampler2D uBloom;
uniform sampler2D uSolid;
uniform float uBloomStrength;
uniform float uNen; // độ sáng nền vùng đất 0..1
uniform float uToi; // mức hạ sáng cảnh khi ra chiêu cuối 0..1
uniform vec4 uHero; // khung thân nhân vật (cx, cy, rx, ry) theo UV [0..1]; z <= 0 là tắt
uniform vec2 uHeroChe; // (mức giữ sáng phát, mức giữ lớp tranh đè) ngay trên thân nhân vật
out vec4 fragColor;

// Tone mapping mềm bảo toàn sắc độ: giữ lửa cam-đỏ, băng lam, sét tím, chỉ ngả trắng ở lõi cực chói
vec3 softToneMap(vec3 hdr) {
  float peak = max(hdr.r, max(hdr.g, hdr.b));
  if (peak < 1e-5) return vec3(0.0);
  // Nén mềm dạng Reinhard không làm bệt màu: tối đa tiệm cận 1.0 nhưng vẫn giữ độ sâu màu
  float mapped = peak / (1.0 + peak * 0.92);
  vec3 col = hdr * (mapped / peak);
  // Tăng nhẹ tương phản ở vùng giữa để nét chiêu sắc và rực màu
  col = pow(clamp(col, 0.0, 1.0), vec3(1.06));
  // Chỉ phần lõi cực cao (> 3.2) mới pha nhẹ sắc trắng ấm để giữ điểm nhấn
  float whiteMix = smoothstep(3.0, 8.5, peak) * 0.22;
  col = mix(col, vec3(mapped), whiteMix);
  return clamp(col, 0.0, 1.0);
}

void main() {
  vec3 hdr = texture(uHdr, vUv).rgb;
  // Làm nét lớp sáng trước khi cộng ánh tỏa: nét mảnh và mép chiêu bật khỏi nền
  vec2 tx = 1.0 / vec2(textureSize(uHdr, 0));
  vec3 quanh = (texture(uHdr, vUv + vec2(tx.x, 0.0)).rgb + texture(uHdr, vUv - vec2(tx.x, 0.0)).rgb +
                texture(uHdr, vUv + vec2(0.0, tx.y)).rgb + texture(uHdr, vUv - vec2(0.0, tx.y)).rgb) * 0.25;
  hdr = max(hdr + (hdr - quanh) * 0.45, vec3(0.0));
  vec3 bloom = texture(uBloom, vUv).rgb;
  vec4 solid = texture(uSolid, vUv);

  vec3 totalHdr = hdr + bloom * uBloomStrength;
  vec3 emit = softToneMap(totalHdr);

  // Nền sáng (tuyết, cát) nuốt mất ánh cộng: tăng độ bão hòa và độ che phủ theo độ sáng nền, mép chiêu tối đi một viền mảnh
  float lum = dot(emit, vec3(0.3, 0.55, 0.15));
  emit = max(mix(vec3(lum), emit, 1.0 + 0.45 * uNen), vec3(0.0));

  // Khung thân nhân vật: hạ lớp sáng lóa và tranh đè qua người (như vẽ nổ sau lưng), giữ ánh viền ấm nhẹ (T122)
  if (uHero.z > 0.0) {
    vec2 dh = (vUv - uHero.xy) / uHero.zw;
    float w = smoothstep(0.92, 1.52, length(dh));
    emit *= mix(uHeroChe.x, 1.0, w);
    solid *= mix(uHeroChe.y, 1.0, w);
  }

  float peak = max(emit.r, max(emit.g, emit.b));
  float emitA = clamp(peak * mix(0.72, 1.32, uNen), 0.0, mix(0.86, 0.95, uNen));

  // Phần thân sáng rõ thì che hẳn cảnh phía sau, chỉ quầng mờ mới trong suốt
  emitA = max(emitA, smoothstep(0.16, 0.72, peak) * 0.93);

  // Hạ sáng cảnh khi ra chiêu cuối: phủ một lớp lam đen dưới mọi hiệu ứng
  vec3 nenRgb = solid.rgb + vec3(0.012, 0.014, 0.045) * uToi * (1.0 - solid.a);
  float nenA = 1.0 - (1.0 - solid.a) * (1.0 - uToi);
  vec3 outRgb = nenRgb * (1.0 - emitA * 0.5) + emit;
  float outA = clamp(nenA + emitA * (1.0 - nenA), 0.0, 1.0);

  fragColor = vec4(clamp(outRgb, 0.0, 1.0), outA);
}
`;

interface Target {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

/** Mã của ba chương trình, để giao dịch sẵn từ lúc mở trang */
export const MA_BLOOM: readonly CapMa[] = [
  [VS_FULLSCREEN, FS_DOWN],
  [VS_FULLSCREEN, FS_UP],
  [VS_FULLSCREEN, FS_COMPOSITE],
];

/** Hệ thống khung đệm HDR + Dual-filter Bloom 5 tầng */
export class BloomPipeline {
  private gl: WebGL2RenderingContext;
  private isFloat = false;
  private hdrFormat = 0;
  private hdrType = 0;
  private downProg: WebGLProgram;
  private upProg: WebGLProgram;
  private compProg: WebGLProgram;
  private uDownTexel: WebGLUniformLocation | null;
  private uDownFirst: WebGLUniformLocation | null;
  private uUpTexel: WebGLUniformLocation | null;
  private uUpWeight: WebGLUniformLocation | null;
  private uCompHdr: WebGLUniformLocation | null;
  private uCompBloom: WebGLUniformLocation | null;
  private uCompSolid: WebGLUniformLocation | null;
  private uCompStrength: WebGLUniformLocation | null;
  private uCompNen: WebGLUniformLocation | null;
  private uCompToi: WebGLUniformLocation | null;
  private uCompHero: WebGLUniformLocation | null;
  private uCompHeroChe: WebGLUniformLocation | null;
  private emptyVao: WebGLVertexArrayObject | null;

  hdr: Target | null = null;
  solid: Target | null = null;
  mips: Target[] = [];
  width = 0;
  height = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    // Kiểm tra EXT_color_buffer_float hoặc EXT_color_buffer_half_float; không có thì dùng RGBA8
    const extF = gl.getExtension('EXT_color_buffer_float');
    const extHF = extF ? null : gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.isFloat = !!(extF || extHF);
    this.hdrFormat = this.isFloat ? gl.RGBA16F : gl.RGBA8;
    this.hdrType = this.isFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

    this.downProg = linkProgram(gl, VS_FULLSCREEN, FS_DOWN);
    this.upProg = linkProgram(gl, VS_FULLSCREEN, FS_UP);
    this.compProg = linkProgram(gl, VS_FULLSCREEN, FS_COMPOSITE);
    this.uDownTexel = gl.getUniformLocation(this.downProg, 'uTexel');
    this.uDownFirst = gl.getUniformLocation(this.downProg, 'uFirst');
    this.uUpTexel = gl.getUniformLocation(this.upProg, 'uTexel');
    this.uUpWeight = gl.getUniformLocation(this.upProg, 'uWeight');
    this.uCompHdr = gl.getUniformLocation(this.compProg, 'uHdr');
    this.uCompBloom = gl.getUniformLocation(this.compProg, 'uBloom');
    this.uCompSolid = gl.getUniformLocation(this.compProg, 'uSolid');
    this.uCompStrength = gl.getUniformLocation(this.compProg, 'uBloomStrength');
    this.uCompNen = gl.getUniformLocation(this.compProg, 'uNen');
    this.uCompToi = gl.getUniformLocation(this.compProg, 'uToi');
    this.uCompHero = gl.getUniformLocation(this.compProg, 'uHero');
    this.uCompHeroChe = gl.getUniformLocation(this.compProg, 'uHeroChe');
    this.emptyVao = gl.createVertexArray();
  }

  private createTarget(w: number, h: number, internalFmt: number, type: number): Target {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, gl.RGBA, type, null);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fbo, tex, w, h };
  }

  private freeTarget(t: Target | null): void {
    if (!t) {
      return;
    }
    this.gl.deleteFramebuffer(t.fbo);
    this.gl.deleteTexture(t.tex);
  }

  resize(w: number, h: number): void {
    if (w === this.width && h === this.height && this.hdr) {
      return;
    }
    this.freeTarget(this.hdr);
    this.freeTarget(this.solid);
    for (const m of this.mips) {
      this.freeTarget(m);
    }
    this.mips = [];
    this.width = w;
    this.height = h;

    const gl = this.gl;
    this.hdr = this.createTarget(w, h, this.hdrFormat, this.hdrType);
    // Nếu driver từ chối RGBA16F ở framebuffer, tự lùi về RGBA8
    if (this.isFloat && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      this.freeTarget(this.hdr);
      this.isFloat = false;
      this.hdrFormat = gl.RGBA8;
      this.hdrType = gl.UNSIGNED_BYTE;
      this.hdr = this.createTarget(w, h, this.hdrFormat, this.hdrType);
    }
    this.solid = this.createTarget(w, h, gl.RGBA8, gl.UNSIGNED_BYTE);

    let mw = w;
    let mh = h;
    for (let i = 0; i < 5; i++) {
      mw = Math.max(2, mw >> 1);
      mh = Math.max(2, mh >> 1);
      this.mips.push(this.createTarget(mw, mh, this.hdrFormat, this.hdrType));
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Chạy lọc bloom 5 tầng rồi tổng hợp ra canvas chính (kèm khung giữ rõ thân nhân vật khi có hiệu ứng chiêu) */
  finish(bloomStrength = 0.38, nen = 0, toi = 0, vp?: KhungNhin, than?: Float32Array, counts?: Int32Array, tranhCo = 0): void {
    const gl = this.gl;
    if (!this.hdr || !this.solid || this.mips.length < 4) {
      return;
    }
    let hx = 0;
    let hy = 0;
    let hrx = 0;
    let hry = 0;
    let giuEmit = 1;
    let giuSolid = 1;
    if (vp && than && counts && than[3] > 0 && vp.screenW > 0 && vp.screenH > 0) {
      const coNoChieu =
        tranhCo +
          counts[KieuPhanTu.NO] +
          counts[KieuPhanTu.COT] +
          counts[KieuPhanTu.SONG] +
          counts[KieuPhanTu.SET] +
          counts[KieuPhanTu.CHEM] +
          counts[KieuPhanTu.TIA] +
          counts[KieuPhanTu.CAU] +
          counts[KieuPhanTu.ANH] +
          counts[KieuPhanTu.KHOI] >
        0;
      if (coNoChieu) {
        const px = (vp.padX + than[0] * vp.unit - vp.camX) * vp.zoom;
        const py = (vp.padY + than[1] * vp.unit - than[2] - vp.camY) * vp.zoom;
        hx = px / vp.screenW;
        hy = 1 - py / vp.screenH;
        hrx = (than[3] * vp.zoom) / vp.screenW;
        hry = (than[4] * vp.zoom) / vp.screenH;
        giuEmit = 0.04;
        const coTranhDe = tranhCo > 0 || counts[KieuPhanTu.KHOI] > 0 || counts[KieuPhanTu.ANH] > 0;
        giuSolid = coTranhDe ? 0.05 : 1;
      }
    }
    gl.bindVertexArray(this.emptyVao);
    gl.disable(gl.BLEND);

    // 1. Thu nhỏ 5 tầng (Dual-Kawase Downsample)
    gl.useProgram(this.downProg);
    gl.activeTexture(gl.TEXTURE0);
    let src = this.hdr;
    for (let i = 0; i < this.mips.length; i++) {
      const dst = this.mips[i];
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
      gl.viewport(0, 0, dst.w, dst.h);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform2f(this.uDownTexel, 1 / src.w, 1 / src.h);
      gl.uniform1f(this.uDownFirst, i === 0 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = dst;
    }

    // 2. Phóng dần cộng dồn (Dual-Kawase Upsample)
    gl.useProgram(this.upProg);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = this.mips.length - 1; i > 0; i--) {
      const low = this.mips[i];
      const hi = this.mips[i - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, hi.fbo);
      gl.viewport(0, 0, hi.w, hi.h);
      gl.bindTexture(gl.TEXTURE_2D, low.tex);
      gl.uniform2f(this.uUpTexel, 1 / low.w, 1 / low.h);
      gl.uniform1f(this.uUpWeight, 0.62);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // 3. Tổng hợp + Tone Mapping mềm ra màn hình mặc định
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.disable(gl.BLEND);
    gl.useProgram(this.compProg);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.hdr.tex);
    gl.uniform1i(this.uCompHdr, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.mips[0].tex);
    gl.uniform1i(this.uCompBloom, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.solid.tex);
    gl.uniform1i(this.uCompSolid, 2);

    gl.uniform1f(this.uCompStrength, bloomStrength);
    gl.uniform1f(this.uCompNen, nen);
    gl.uniform1f(this.uCompToi, toi);
    gl.uniform4f(this.uCompHero, hx, hy, hrx, hry);
    gl.uniform2f(this.uCompHeroChe, giuEmit, giuSolid);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    this.freeTarget(this.hdr);
    this.freeTarget(this.solid);
    for (const m of this.mips) {
      this.freeTarget(m);
    }
    this.mips = [];
    this.gl.deleteProgram(this.downProg);
    this.gl.deleteProgram(this.upProg);
    this.gl.deleteProgram(this.compProg);
    if (this.emptyVao) {
      this.gl.deleteVertexArray(this.emptyVao);
    }
  }
}
