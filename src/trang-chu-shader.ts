// Shader WebGL cho nền động trang chủ (T113): mây sương hai pha, rồng uốn, sét hai nhịp, vải lá, cổng và hạt linh khí.

export const VERTEX_SHADER = `
attribute vec2 aPos;
uniform vec4 uCover;
varying vec2 vScreenUv;
varying vec2 vImageUv;

void main() {
  vScreenUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  vImageUv = uCover.xy + vScreenUv * uCover.zw;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uImage;
uniform sampler2D uMask;
uniform float uTime;
uniform float uLightning;
uniform float uAspect;
uniform float uWindDir;
uniform float uMaskHalfTexelY;
uniform vec2 uMouse;
uniform vec2 uUvPerCssPx;
uniform vec4 uClothBox;

varying vec2 vScreenUv;
varying vec2 vImageUv;

vec2 uvTop(vec2 uv) {
  return vec2(uv.x, clamp(uv.y * 0.5, uMaskHalfTexelY, 0.5 - uMaskHalfTexelY));
}

vec2 uvBot(vec2 uv) {
  return vec2(uv.x, clamp(0.5 + uv.y * 0.5, 0.5 + uMaskHalfTexelY, 1.0 - uMaskHalfTexelY));
}

vec3 hatLinhKhi(vec2 suv, float aspect, float t) {
  vec3 tong = vec3(0.0);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float seed = fi * 1.6180339 + 0.37;
    float tocDo = 0.042 + fract(sin(seed * 19.31) * 43758.54) * 0.052;
    float phaY = fract(sin(seed * 73.17) * 19231.11);
    float y = 1.08 - fract(phaY + t * tocDo) * 1.16;

    float gocX = fract(sin(seed * 41.73) * 28411.77);
    // Trải hạt khắp khung nhưng tập trung nhẹ về giữa và bên phải, tránh rối vùng chữ trái
    float xNen = mix(0.14, 0.96, gocX);
    float lac = sin(t * (0.65 + fract(seed) * 0.85) + fi * 2.1) * (0.018 + 0.014 * fract(seed * 3.1));
    vec2 pos = vec2(xNen + lac, y);

    vec2 delta = (suv - pos) * vec2(aspect, 1.0);
    float d2 = dot(delta, delta);
    float r = 0.0022 + fract(sin(seed * 91.7) * 8191.3) * 0.0032;
    float r2 = r * r;

    float loi = exp(-d2 / r2);
    float quang = exp(-d2 / (r2 * 11.5)) * 0.36;
    float lapLanh = 0.62 + 0.38 * sin(t * (2.1 + fract(seed * 5.7) * 2.2) + fi * 3.7);
    float moMep = smoothstep(0.02, 0.16, y) * smoothstep(1.02, 0.82, y);
    float giuChu = smoothstep(0.10, 0.44, suv.x) * 0.68 + 0.32;

    vec3 mau = mix(vec3(1.0, 0.87, 0.56), vec3(0.84, 0.94, 0.96), step(0.68, fract(seed * 4.3)) * 0.45);
    tong += mau * (loi * 0.72 + quang) * lapLanh * moMep * giuChu;
  }
  return tong;
}

void main() {
  vec2 uvP = vImageUv;

  // Lệch lớp nhẹ theo chuột trên máy tính (tối đa 10px tiền cảnh, tối đa 1 lần dò thêm)
  float mouseMag = abs(uMouse.x) + abs(uMouse.y);
  if (mouseMag > 0.001) {
    float rawDepth = texture2D(uMask, uvBot(vImageUv)).b;
    float zoom = 1.0 - min(0.016, length(uMouse) * 0.016);
    vec2 paraUv = -uMouse * (1.0 + rawDepth * 9.0) * uUvPerCssPx;
    uvP = clamp((vImageUv - 0.5) * zoom + 0.5 + paraUv, vec2(0.001), vec2(0.999));
  }

  // Hai lần dò mặt nạ: nửa trên (mây, vải/lá, rồng) và nửa dưới (sét, cổng, độ sâu)
  vec3 mA = texture2D(uMask, uvTop(uvP)).rgb;
  vec3 mB = texture2D(uMask, uvBot(uvP)).rgb;

  float cloudMask = mA.r;
  float swayMask = mA.g;
  float dragonMask = mA.b;

  // Chuyển động 2: rồng nhấp nhô chậm, thân gợn sóng dọc theo thân, râu và bờm lay
  vec2 dragonOff = vec2(0.0);
  if (dragonMask > 0.01) {
    float bodyW = smoothstep(0.04, 0.62, dragonMask);
    float whiskerW = smoothstep(0.68, 0.96, dragonMask);
    float along = (uvP.x * 16.0 - uvP.y * 8.0) * uWindDir;
    float bob = sin(uTime * 1.25) * 0.0036;
    float waveY = sin(along - uTime * 2.15) * 0.0030;
    float waveX = cos(along * 0.8 - uTime * 1.75) * 0.0017;
    vec2 whisker = vec2(
      sin(uTime * 3.5 + uvP.y * 36.0),
      cos(uTime * 3.0 + uvP.x * 32.0)
    ) * 0.0023 * whiskerW;
    dragonOff = vec2(waveX, bob + waveY) * bodyW + whisker;
  }

  // Chuyển động 4 và 5: tóc, dải áo, vạt áo kiếm khách bay theo gió và tán lá tùng rung khẽ
  vec2 swayOff = vec2(0.0);
  if (swayMask > 0.01) {
    float inX = step(uClothBox.x, uvP.x) * step(uvP.x, uClothBox.z);
    float inY = step(uClothBox.y, uvP.y) * step(uvP.y, uClothBox.w);
    float isCloth = inX * inY;

    float phase = uvP.x * uWindDir * 32.0 + uvP.y * 10.0 - uTime * 3.9;
    float phase2 = uvP.x * uWindDir * 54.0 - uTime * 5.7;
    vec2 clothVec = vec2(
      cos(phase * 0.85) * 0.0028,
      sin(phase) * 0.0056 + sin(phase2) * 0.0020
    );

    float gust = 0.65 + 0.35 * sin(uTime * 1.15 + uvP.x * 5.2);
    vec2 leafVec = vec2(
      sin(uTime * 3.3 + uvP.y * 42.0 + uvP.x * 18.0) * 0.0025 * gust,
      cos(uTime * 2.8 + uvP.x * 36.0) * 0.0017 * gust
    );

    swayOff = mix(leafVec, clothVec, isCloth) * swayMask;
  }

  // Lần dò tranh gốc chính (giữ trọn độ sắc nét của rồng, kiếm khách, cổng, núi)
  vec2 uvObj = clamp(uvP + dragonOff + swayOff, vec2(0.001), vec2(0.999));
  vec3 col = texture2D(uImage, uvObj).rgb;

  // Chuyển động 1: mây trời và biển sương trôi ngang hai pha lệch nửa chu kỳ (flow map)
  if (cloudMask > 0.005) {
    float isMist = smoothstep(0.32, 0.56, uvP.y);
    vec2 flowSky = vec2(-0.022, -0.0022);
    vec2 flowMist = vec2(-0.0115, 0.0020);
    vec2 flow = mix(flowSky, flowMist, isMist);
    flow.y += flow.x * sin(uvP.y * 9.0 + uvP.x * 4.0) * 0.16;

    float p0 = fract(uTime / 8.5);
    float p1 = fract(p0 + 0.5);
    float phaTron = smoothstep(0.0, 1.0, abs(2.0 * p0 - 1.0));
    vec2 bienDo = flow * (cloudMask * 3.1);

    vec2 uvC0 = clamp(uvP + bienDo * (p0 - 0.5), vec2(0.001), vec2(0.999));
    vec2 uvC1 = clamp(uvP + bienDo * (p1 - 0.5), vec2(0.001), vec2(0.999));
    // điểm lấy mẫu rơi vào núi, rồng, người thì bỏ, dùng màu tại chỗ: mây không kéo theo bóng ma của viền vật
    vec3 c0 = mix(col, texture2D(uImage, uvC0).rgb, smoothstep(0.35, 0.9, texture2D(uMask, uvTop(uvC0)).r));
    vec3 c1 = mix(col, texture2D(uImage, uvC1).rgb, smoothstep(0.35, 0.9, texture2D(uMask, uvTop(uvC1)).r));
    vec3 colCloud = mix(c0, c1, phaTron);

    col = mix(col, colCloud, smoothstep(0.04, 0.42, cloudMask));
  }

  // Chuyển động 6: cổng sơn môn thở sáng vàng chậm, vệt sáng tỏa xuống bậc đá
  float gateMask = mB.g;
  if (gateMask > 0.005) {
    float tho = 0.5 + 0.5 * sin(uTime * 1.35);
    float chayXuong = 0.5 + 0.5 * sin(uvP.y * 28.0 - uTime * 1.9);
    float anhCong = gateMask * (0.26 + 0.74 * tho) * (0.84 + 0.16 * chayXuong);
    col += vec3(0.32, 0.22, 0.08) * anhCong;
  }

  // Chuyển động 3: sét bình thường tối bớt, thỉnh thoảng lóe hai nhịp và hắt sáng mây quanh nó
  float boltRaw = mB.r;
  if (boltRaw > 0.005) {
    float boltCore = smoothstep(0.46, 0.88, boltRaw);
    float boltHalo = smoothstep(0.03, 0.44, boltRaw);
    col = mix(col, col * vec3(0.42, 0.40, 0.48), boltCore * (1.0 - uLightning));
    if (uLightning > 0.001) {
      col += vec3(1.15, 0.96, 0.62) * boltCore * uLightning * 0.95;
      col += vec3(0.36, 0.30, 0.24) * boltHalo * uLightning * 0.85;
    }
  }

  // Chuyển động 7: 14 hạt linh khí tròn mềm mép có quầng bay lên
  col += hatLinhKhi(vScreenUv, uAspect, uTime);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export const TEN_UNIFORM = [
  'uCover',
  'uImage',
  'uMask',
  'uTime',
  'uLightning',
  'uAspect',
  'uWindDir',
  'uMaskHalfTexelY',
  'uMouse',
  'uUvPerCssPx',
  'uClothBox',
] as const;

export type UniformMap = Record<(typeof TEN_UNIFORM)[number], WebGLUniformLocation | null>;

function bienDichShader(gl: WebGLRenderingContext, loai: number, ma: string): WebGLShader | null {
  const s = gl.createShader(loai);
  if (!s) return null;
  gl.shaderSource(s, ma);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  gl.deleteShader(s);
  return null;
}

export function taoChuongTrinhNen(gl: WebGLRenderingContext): { program: WebGLProgram; u: UniformMap } | null {
  const vs = bienDichShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = bienDichShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = vs && fs ? gl.createProgram() : null;
  if (vs && fs && program) {
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
  }
  if (vs) gl.deleteShader(vs);
  if (fs) gl.deleteShader(fs);
  if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (program) gl.deleteProgram(program);
    return null;
  }
  const u = {} as UniformMap;
  for (const ten of TEN_UNIFORM) u[ten] = gl.getUniformLocation(program, ten);
  return { program, u };
}

export function taoTextureNen(gl: WebGLRenderingContext, unit: number, anh: HTMLImageElement): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, anh);
  return tex;
}
