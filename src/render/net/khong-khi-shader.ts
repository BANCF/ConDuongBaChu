// Các chương trình shader WebGL2 300 es cho lớp không khí T67: nước/sương/nắng, hạt trời 3 tầng GPU, đèn/lửa/khói/cột đồ rơi.
import { VS_FULLSCREEN } from './shader-chung';

const GLSL_NOISE = `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
`;

/** Pass nền không khí nửa độ phân giải: xuất đồng thời solid (sương, mây, bọt) và hdr (nắng, lấp lánh nước, dung nham) */
export const FS_NEN_KK = `#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uWaterMask;
uniform vec2 uCam;       // cam.sx, cam.sy (điểm ảnh cảnh)
uniform vec2 uView;      // viewW, viewH (điểm ảnh cảnh)
uniform vec2 uMaskSize;  // kích thước thế giới phủ bởi mặt nạ nước (px cảnh)
uniform float uTime;
uniform float uMotion;   // 1 bình thường, 0 reducedMotion
uniform float uWind;     // sức gió tức thời
uniform float uWaterMode; // 0 không, 1 nước, 2 dung nham, 3 biển mây Vấn Kiếp Đài
uniform float uNight;    // 0 ngày, 1 đêm
uniform float uFogAmt;   // độ dày sương 0..0.22 (kẹp cứng trong shader)
uniform vec3 uFogCol;
uniform float uCloudAmt; // độ mờ bóng mây ngoài trời ban ngày 0..0.11
uniform float uRayAmt;   // độ mạnh tia nắng 0..1
uniform vec3 uRayCol;
uniform vec2 uKiepMid;   // tâm Vấn Kiếp Đài (px cảnh)

layout(location = 0) out vec4 outSolid;
layout(location = 1) out vec4 outHdr;
${GLSL_NOISE}

void main() {
  // vUv.y = 0 ở dưới, 1 ở trên -> đổi sang tọa độ điểm ảnh cảnh (y đi xuống)
  vec2 screenFrac = vec2(vUv.x, 1.0 - vUv.y);
  vec2 wPx = uCam + screenFrac * uView;
  float t = uTime * uMotion;

  vec3 solidRgb = vec3(0.0);
  float solidA = 0.0;
  vec3 hdrRgb = vec3(0.0);

  // 1. Mặt nước / Dung nham / Biển mây Vấn Kiếp Đài
  if (uWaterMode > 0.5 && uWaterMode < 2.5 && uMaskSize.x > 1.0) {
    vec2 mUv = wPx / uMaskSize;
    if (mUv.x > 0.002 && mUv.x < 0.998 && mUv.y > 0.002 && mUv.y < 0.998) {
      float m = texture(uWaterMask, mUv).r;
      if (m > 0.25) {
        if (uWaterMode < 1.5) {
          // MẶT NƯỚC: gợn sóng ngang sáng chạy, ánh lấp lánh mảnh theo sóng và mép bọt trắng sát bờ
          float inW = smoothstep(0.30, 0.60, m);
          vec2 wp = wPx * vec2(0.018, 0.068);
          float s1 = fbm3(wp + vec2(t * (0.28 + uWind * 0.14), t * 0.10));
          float s2 = fbm3(wp * vec2(1.45, 1.85) - vec2(t * 0.24, -t * 0.14));
          float ridge = pow(clamp(s1 * s2 * 2.45, 0.0, 1.0), 2.3);
          // Lấp lánh mảnh kéo ngang theo gợn sóng thay vì chấm tròn
          vec2 gp = wPx * vec2(0.052, 0.165);
          float sparkN = vnoise(gp + vec2(t * 1.15, -t * 0.42)) * vnoise(gp * 1.3 - vec2(t * 0.85, t * 0.36));
          float glint = smoothstep(0.54, 0.82, sparkN) * inW;
          vec3 waveCol = mix(vec3(0.76, 0.95, 1.0), vec3(0.55, 0.78, 1.0), uNight);
          vec3 glintCol = mix(vec3(1.0, 0.98, 0.90), vec3(0.82, 0.94, 1.0), uNight);
          hdrRgb += waveCol * ridge * inW * mix(0.46, 0.22, uNight);
          hdrRgb += glintCol * glint * mix(0.85, 0.42, uNight);

          // Mép bọt sát bờ mảnh mềm
          float shore = smoothstep(0.24, 0.48, m) * smoothstep(0.80, 0.50, m);
          float foamN = fbm3(wPx * vec2(0.055, 0.095) + vec2(t * 0.36, -t * 0.22));
          float foam = shore * smoothstep(0.34, 0.72, foamN) * mix(0.45, 0.22, uNight);
          solidRgb += vec3(0.92, 0.98, 1.0) * foam;
          solidA = max(solidA, foam);
        } else {
          // DUNG NHAM: vân nóng chảy cam vàng chạy chậm và quầng nhiệt thở nhẹ
          float inL = smoothstep(0.32, 0.64, m);
          vec2 lp = wPx * 0.025;
          float n1 = fbm3(lp + vec2(t * 0.14, t * 0.09));
          float n2 = fbm3(lp * 1.85 + vec2(n1 * 1.6 - t * 0.12, t * 0.08));
          float vein = smoothstep(0.38, 0.74, n2);
          float hot = smoothstep(0.64, 0.88, n2);
          float pulse = 0.85 + 0.15 * sin(t * 1.8 + n1 * 6.0);
          vec3 lavaCol = mix(vec3(0.88, 0.20, 0.04), vec3(1.0, 0.60, 0.14), vein);
          lavaCol = mix(lavaCol, vec3(1.0, 0.95, 0.62), hot);
          hdrRgb += lavaCol * inL * (0.34 + 0.78 * vein + 0.45 * hot) * pulse;
        }
      }
    }
  } else if (uWaterMode > 2.5) {
    // VẤN KIẾP ĐÀI: biển mây trôi cuồn cuộn quanh rìa đài, giữ thoáng ở sân giữa
    float dMid = length((wPx - uKiepMid) * vec2(1.0, 1.32));
    float ring = smoothstep(135.0, 360.0, dMid);
    float c1 = fbm3(wPx * 0.0052 + vec2(t * 0.11, t * 0.025));
    float c2 = fbm3(wPx * 0.0102 - vec2(t * 0.072, -t * 0.028));
    float cloud = smoothstep(0.28, 0.74, c1 * 0.60 + c2 * 0.50) * ring;
    float aCloud = cloud * 0.42;
    vec3 cCol = mix(vec3(0.80, 0.88, 0.98), vec3(0.44, 0.50, 0.70), uNight);
    solidRgb = solidRgb * (1.0 - aCloud) + cCol * aCloud;
    solidA = clamp(solidA + aCloud * (1.0 - solidA), 0.0, 0.46);
  }

  // 2. Sương và mây trôi sát đất (hai lớp fbm trôi ngược chiều, bám thế giới, độ mờ tối đa 0.22)
  if (uFogAmt > 0.004) {
    float f1 = fbm3(wPx * 0.0042 + vec2(t * (0.045 + uWind * 0.03), t * 0.012));
    float f2 = fbm3(wPx * 0.0078 - vec2(t * 0.032, -t * 0.018));
    float mist = smoothstep(0.28, 0.78, f1 * 0.58 + f2 * 0.52);
    // Dày hơn nhẹ ở gần mép trên/dưới, giữa màn hình thoáng để nhìn rõ nhân vật và quái
    float edgeLift = mix(0.68, 1.0, smoothstep(0.18, 0.82, length(vUv - 0.5) * 1.45));
    float fa = min(0.22, uFogAmt) * mist * edgeLift;
    solidRgb = solidRgb * (1.0 - fa) + uFogCol * fa;
    solidA = clamp(solidA + fa * (1.0 - solidA), 0.0, 0.44);
  }

  // Bóng mây trôi cực nhẹ trên đồng ngoài trời ban ngày
  if (uCloudAmt > 0.003) {
    float sh = fbm3(wPx * 0.0022 + vec2(t * (0.028 + uWind * 0.02), t * 0.01));
    float shade = smoothstep(0.50, 0.78, sh) * min(0.11, uCloudAmt);
    // Làm tối nhẹ (RGB gần đen, alpha = shade)
    solidRgb = solidRgb * (1.0 - shade) + vec3(0.02, 0.04, 0.08) * shade;
    solidA = clamp(solidA + shade * (1.0 - solidA), 0.0, 0.46);
  }

  // 3. Tia nắng xuyên tán (God Rays) mềm có nhiễu chảy dọc, màu theo giờ
  if (uRayAmt > 0.004) {
    // Chiếu xiên từ trên-trái xuống dưới-phải, bám chậm theo camera (parallax 0.32)
    float slant = (wPx.x * 0.32 + screenFrac.x * uView.x * 0.68) * 0.0095 - screenFrac.y * 0.95;
    float beams = pow(0.5 + 0.5 * sin(slant * 4.5 + 0.6), 3.4) * 0.68
                + pow(0.5 + 0.5 * sin(slant * 8.9 - 1.4), 4.0) * 0.32;
    float streak = fbm3(vec2(slant * 2.8, screenFrac.y * 2.5 - t * 0.20));
    float vFade = smoothstep(0.0, 0.08, screenFrac.y) * smoothstep(1.0, 0.12, screenFrac.y);
    float hFade = smoothstep(0.0, 0.08, screenFrac.x) * smoothstep(1.0, 0.08, screenFrac.x);
    float ray = beams * (0.45 + 0.55 * streak) * vFade * hFade * uRayAmt;
    hdrRgb += uRayCol * ray * 0.56;
  }

  outSolid = vec4(solidRgb, solidA);
  outHdr = vec4(hdrRgb, 1.0);
}
`;

/** Vertex shader hạt trời 3 tầng gần-xa, tính vị trí 100% bằng công thức trên GPU */
export const VS_HAT_TROI = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuad;

uniform vec2 uScreen;    // kích thước thật của màn hình (physical px)
uniform vec2 uCam;       // cam.sx, cam.sy (điểm ảnh cảnh)
uniform vec2 uView;      // viewW, viewH (điểm ảnh cảnh)
uniform float uTime;
uniform float uWind;     // sức gió tức thời
uniform float uMode;     // 0 tuyết, 1 hoa/lá, 2 tàn lửa, 3 đom đóm, 4 bụi nắng, 5 linh khí, 6 mưa, 7 gió cát
uniform float uStrength; // cường độ 0..1
uniform float uZoom;     // tỉ lệ px màn hình / px cảnh

out vec2 vUv;
out float vLayer;
out float vSeed;
out float vPhase;
out float vSub; // 0 bình thường, 1 vòng gợn mưa

float h1(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453123);
}

void main() {
  vUv = aQuad;
  float id = float(gl_InstanceID);
  int m = int(floor(uMode + 0.5));
  float layer = mod(id, 3.0); // 0 xa (nhỏ nét), 1 trung, 2 gần (to mờ nhòe)
  vLayer = layer;

  float r1 = h1(id * 1.13 + 0.7);
  float r2 = h1(id * 2.37 + 19.1);
  float r3 = h1(id * 3.91 + 47.3);
  float r4 = h1(id * 5.17 + 83.9);
  vSeed = r3;
  vSub = 0.0;

  float depthMul = layer < 0.5 ? 0.62 : (layer < 1.5 ? 0.92 : 1.32);
  float par = layer < 0.5 ? 0.58 : (layer < 1.5 ? 0.85 : 1.15);
  vec2 span = uView + vec2(80.0, 80.0);
  float x = r1 * span.x;
  float y = r2 * span.y;
  float rot = r4 * 6.28318;
  float sz = 4.0;
  float stretchX = 1.0;
  float stretchY = 1.0;
  vPhase = uTime * (1.2 + r4 * 1.6) + r3 * 6.28318;

  if (m == 0) {
    // Bông tuyết 6 cánh xoay và chùm tuyết mềm, nghiêng theo cơn gió
    float fall = (24.0 + 52.0 * uStrength) * depthMul;
    float drift = (14.0 + 115.0 * uStrength * uWind) * depthMul;
    x += uTime * drift + sin(uTime * (1.1 + r3) + r2 * 18.0) * (12.0 + 10.0 * uWind);
    y += uTime * fall;
    rot = uTime * (0.8 + r3 * 1.4) * (r4 > 0.5 ? 1.0 : -1.0) + r1 * 6.28;
    sz = (layer < 0.5 ? 3.2 : (layer < 1.5 ? 5.6 : 9.0)) * (0.75 + 0.5 * r4);
  } else if (m == 1) {
    // Cánh hoa đào và lá xoay 3D
    float fall = (15.0 + 18.0 * uStrength) * depthMul;
    float drift = (18.0 + 36.0 * uWind) * depthMul;
    x += uTime * drift + sin(uTime * (1.3 + r4) + r1 * 12.0) * 18.0;
    y += uTime * fall + cos(uTime * 1.6 + r2 * 9.0) * 5.0;
    rot = sin(uTime * 1.7 + r3 * 12.0) * 0.9 + uWind * 0.35;
    sz = (layer < 0.5 ? 3.8 : (layer < 1.5 ? 6.0 : 9.0)) * (0.82 + 0.4 * r3);
    stretchX = 1.25;
    stretchY = max(0.32, abs(cos(vPhase * 0.85)));
  } else if (m == 2) {
    // Tàn lửa bay lên, chớp sáng
    float rise = (26.0 + 28.0 * uStrength) * depthMul;
    x += sin(uTime * (1.8 + r3) + r1 * 15.0) * 18.0 + uTime * 12.0 * uWind;
    y -= uTime * rise;
    rot = -1.57 + sin(uTime * 3.0 + r4 * 10.0) * 0.35;
    sz = (layer < 0.5 ? 2.4 : (layer < 1.5 ? 3.8 : 5.8)) * (0.75 + 0.5 * r4);
    stretchX = 1.7;
    stretchY = 0.72;
  } else if (m == 3) {
    // Đom đóm ban đêm lượn vòng mềm và thở sáng
    x += sin(uTime * (0.42 + r3 * 0.25) + r1 * 18.0) * 34.0 + cos(uTime * 0.21 + r2 * 9.0) * 26.0;
    y += cos(uTime * (0.37 + r4 * 0.22) + r2 * 15.0) * 24.0;
    sz = (layer < 0.5 ? 4.2 : (layer < 1.5 ? 6.4 : 9.4)) * (0.8 + 0.4 * r4);
  } else if (m == 4 || m == 5) {
    // Bụi nắng lấp lánh ban ngày / bụi linh khí xanh trong hang
    x += sin(uTime * (0.38 + r3 * 0.28) + r2 * 14.0) * 16.0 + uTime * (m == 4 ? 6.0 : 3.0) * uWind;
    y += (m == 4 ? 4.0 : -11.0) * uTime * depthMul + cos(uTime * 0.5 + r1 * 12.0) * 10.0;
    sz = (layer < 0.5 ? 2.8 : (layer < 1.5 ? 4.6 : 7.0)) * (0.7 + 0.5 * r4);
  } else if (m == 6) {
    // Mưa: 80% vệt mưa mảnh đầu sáng, 20% vòng gợn mềm chạm đất
    if (r4 > 0.80) {
      vSub = 1.0;
      float cyc = fract(uTime * (1.2 + r3 * 0.6) + r1);
      float jump = floor(uTime * (1.2 + r3 * 0.6) + r1);
      x = h1(id * 3.1 + jump * 7.3) * span.x;
      y = h1(id * 5.7 + jump * 11.9) * span.y;
      par = 1.0;
      vPhase = cyc;
      sz = (3.5 + cyc * 11.5) * (0.7 + 0.5 * uStrength);
      stretchX = 1.0;
      stretchY = 0.62;
      rot = 0.0;
    } else {
      float fall = (380.0 + 190.0 * uStrength) * depthMul;
      float slant = -(84.0 + 105.0 * uWind) * depthMul;
      x += uTime * slant;
      y += uTime * fall;
      rot = atan(fall, slant);
      sz = (layer < 0.5 ? 5.2 : (layer < 1.5 ? 7.6 : 10.2));
      stretchX = 2.9 + 1.6 * uStrength;
      stretchY = 0.24;
    }
  } else {
    // Gió cát: dải cát lướt ngang mạnh theo cơn gió
    float drift = (170.0 + 180.0 * uStrength * uWind) * depthMul;
    float fall = (18.0 + 22.0 * uStrength) * depthMul;
    x += uTime * drift;
    y += uTime * fall + sin(uTime * 2.2 + r1 * 12.0) * 10.0;
    rot = atan(fall, drift);
    sz = (layer < 0.5 ? 3.5 : (layer < 1.5 ? 5.6 : 8.2));
    stretchX = 2.8 + 1.4 * uWind;
    stretchY = 0.26;
  }

  vec2 rel = mod(vec2(x, y) - uCam * par, span) - vec2(40.0, 40.0);
  vec2 screenPos = rel * uZoom;

  float c = cos(rot);
  float s = sin(rot);
  vec2 local = aQuad * sz * uZoom * 0.55 * vec2(stretchX, stretchY);
  vec2 rLocal = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 pos = screenPos + rLocal;
  vec2 ndc = vec2((pos.x / uScreen.x) * 2.0 - 1.0, 1.0 - (pos.y / uScreen.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const FS_HAT_TROI = `#version 300 es
precision highp float;

in vec2 vUv;
in float vLayer;
in float vSeed;
in float vPhase;
in float vSub;

uniform float uMode;
uniform float uAlpha;
uniform vec3 uColor;
uniform vec3 uColor2;

out vec4 fragColor;

void main() {
  int m = int(floor(uMode + 0.5));
  float r = length(vUv);
  if (r > 1.0) discard;

  // Tầng gần mờ nhòe bokeh nhẹ, tầng xa nhỏ và sắc
  float soft = vLayer > 1.5 ? 0.52 : (vLayer > 0.5 ? 0.30 : 0.16);
  float depthA = vLayer > 1.5 ? 0.62 : (vLayer > 0.5 ? 0.88 : 0.78);
  vec3 col = mix(uColor, uColor2, vSeed);
  float a = 0.0;

  if (m == 0) {
    // Bông tuyết 6 cánh xoay (65%) và chùm tuyết mềm bokeh (35%)
    if (vSeed < 0.65 && vLayer < 1.5) {
      float ang = atan(vUv.y, vUv.x);
      float arms = pow(abs(cos(ang * 3.0)), 5.0);
      float star = smoothstep(0.95, 0.22, r / (0.36 + 0.64 * arms));
      float core = smoothstep(0.30, 0.0, r);
      a = max(star * 0.92, core);
    } else {
      a = smoothstep(1.0, soft, r) * 0.84;
    }
  } else if (m == 1) {
    // Cánh hoa đào / chiếc lá cong mềm
    float shape = length(vec2(vUv.x * 0.92, vUv.y * 1.25 + abs(vUv.x) * 0.35));
    a = smoothstep(0.96, 0.42 + soft * 0.3, shape);
    float vein = smoothstep(0.18, 0.0, abs(vUv.y)) * a * 0.22;
    col += vec3(vein);
  } else if (m == 2) {
    // Tàn lửa bay lên, chớp sáng
    float flick = 0.52 + 0.48 * sin(vPhase * 3.2);
    a = exp(-r * r * 3.6) * smoothstep(1.0, 0.55, r) * flick;
    col = mix(col, vec3(1.0, 0.96, 0.82), smoothstep(0.45, 0.0, r) * 0.7);
  } else if (m == 3) {
    // Đom đóm thở sáng nhịp dịu
    float breath = pow(max(0.0, 0.5 + 0.5 * sin(vPhase * 0.85)), 2.2);
    float halo = exp(-r * r * 3.4) * smoothstep(1.0, 0.65, r);
    float core = exp(-r * r * 14.0);
    a = (halo * 0.65 + core) * breath;
    col = mix(col, vec3(1.0, 1.0, 0.90), core * 0.85);
  } else if (m == 4 || m == 5) {
    // Bụi nắng lấp lánh / bụi linh khí xanh
    float tw = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(vPhase * 1.4), 2.0);
    float halo = exp(-r * r * 4.5) * smoothstep(1.0, 0.65, r);
    float core = exp(-r * r * 16.0);
    a = (halo * 0.6 + core * 0.9) * tw;
    col = mix(col, vec3(1.0), core * 0.65);
  } else if (m == 6) {
    if (vSub > 0.5) {
      // Vòng gợn mưa chạm đất nở mềm rõ nét
      float ring = exp(-abs(r - 0.76) * 12.0);
      a = ring * (1.0 - vPhase) * smoothstep(0.0, 0.10, vPhase) * 0.86;
      col = mix(col, vec3(0.95, 0.99, 1.0), 0.5);
    } else {
      // Vệt mưa mảnh có đầu sáng (vUv.x = +1 là đầu giọt rơi xuống)
      float head = smoothstep(-1.0, 0.80, vUv.x);
      float line = exp(-abs(vUv.y) * 2.7) * smoothstep(1.0, 0.82, abs(vUv.x));
      a = line * (0.34 + 0.66 * head) * 0.86;
      col = mix(col, vec3(0.96, 0.99, 1.0), smoothstep(0.50, 0.94, vUv.x) * 0.68);
    }
  } else {
    // Gió cát: sợi cát mảnh mềm
    float line = exp(-abs(vUv.y) * 2.6) * smoothstep(1.0, 0.25, abs(vUv.x));
    a = line * 0.55;
  }

  a *= uAlpha * depthA;
  if (a < 0.004) discard;
  fragColor = vec4(col * a, a);
}
`;

/** Instanced đèn HDR, ngọn lửa trại, khói mềm, cột sáng đồ rơi và màn sáng cổng khu */
export const VS_DEN_LUA = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuad;
layout(location = 1) in vec4 aRect;  // cx, cy, halfW, halfH (physical px)
layout(location = 2) in vec4 aMeta;  // kind, phase, intensity, extra
layout(location = 3) in vec4 aCol;   // r, g, b, alpha

uniform vec2 uScreen;

out vec2 vUv;
out float vKind;
out float vPhase;
out float vInt;
out float vExtra;
out vec3 vCol;
out float vAlpha;

void main() {
  vUv = aQuad;
  vKind = aMeta.x;
  vPhase = aMeta.y;
  vInt = aMeta.z;
  vExtra = aMeta.w;
  vCol = aCol.rgb;
  vAlpha = aCol.a;

  vec2 pos = aRect.xy + aQuad * aRect.zw;
  vec2 ndc = vec2((pos.x / uScreen.x) * 2.0 - 1.0, 1.0 - (pos.y / uScreen.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const FS_DEN_LUA = `#version 300 es
precision highp float;

in vec2 vUv;
in float vKind;
in float vPhase;
in float vInt;
in float vExtra;
in vec3 vCol;
in float vAlpha;

uniform float uTime;
uniform float uMotion;
uniform float uPass; // 0 = solidFbo (khói bếp), 1 = hdrFbo (đèn, lửa, cột đồ rơi, màn cổng)

out vec4 fragColor;
${GLSL_NOISE}

void main() {
  int k = int(floor(vKind + 0.5));
  float t = uTime * uMotion;

  // Lượt solid chỉ vẽ khói mềm (k == 2)
  if (uPass < 0.5) {
    if (k != 2) discard;
    float r = length(vUv);
    if (r > 1.0) discard;
    vec2 p = vUv * 2.4 + vec2(vPhase * 7.0 - t * 0.18, t * 0.52);
    float n = fbm3(p);
    float soft = smoothstep(0.96, 0.20, r + (n - 0.5) * 0.42);
    float a = soft * (0.45 + 0.55 * n) * vAlpha;
    if (a < 0.004) discard;
    fragColor = vec4(vCol * a, a);
    return;
  }
  if (k == 2) discard;

  if (k == 0) {
    // QUẦNG ĐÈN HDR NHIỀU TẦNG THỞ NHẸ + TIA BỐN CÁNH RẤT MẢNH
    float r = length(vUv);
    if (r > 1.0) discard;
    float breath = 0.91 + 0.09 * sin(t * 3.1 + vPhase * 9.0) + 0.04 * sin(t * 7.7 + vPhase * 15.0);
    float outer = exp(-r * r * 2.8) * smoothstep(1.0, 0.58, r) * 0.46;
    float inner = exp(-r * r * 11.0) * 0.48;
    float core = exp(-r * r * 32.0) * 0.52;
    // Tia sao bốn cánh mảnh tinh tế
    float sx = exp(-abs(vUv.y) * 26.0) * exp(-abs(vUv.x) * 3.2);
    float sy = exp(-abs(vUv.x) * 26.0) * exp(-abs(vUv.y) * 3.2);
    float star = (sx + sy) * 0.34 * vExtra;
    float e = (outer + inner + core + star) * breath * vInt;
    vec3 col = mix(vCol, vec3(1.0, 0.98, 0.90), clamp(core * 0.65 + star * 0.5, 0.0, 0.82));
    float a = e * vAlpha;
    if (a < 0.004) discard;
    fragColor = vec4(col * a, a);
  } else if (k == 1) {
    // NGỌN LỬA TRẠI SHADER CAO VỪA PHẢI, LƯỠI LỬA SẮC NÉT LÕI TRẮNG VÀNG
    float h = clamp((0.86 - vUv.y) / 1.72, 0.0, 1.0);
    float sway = sin(t * 7.8 + h * 5.6 + vPhase * 11.0) * (0.12 + 0.08 * vExtra) * h;
    float dx = abs(vUv.x - sway);
    float n1 = fbm3(vec2(vUv.x * 4.4 + vPhase * 9.0, h * 5.2 - t * 5.8));
    float n2 = fbm3(vec2(vUv.x * 8.2 - vPhase * 5.0, h * 7.8 - t * 8.4));
    float lick = n1 * 0.65 + n2 * 0.35;
    float w = mix(0.44, 0.03, pow(h, 0.78)) * (0.62 + 0.72 * lick);
    float flame = smoothstep(w + 0.11, w * 0.10, dx) * smoothstep(0.0, 0.10, h) * smoothstep(1.0, 0.55, h);
    float core = exp(-dx * 15.0) * smoothstep(0.60, 0.04, h) * smoothstep(0.0, 0.12, h);
    float base = exp(-length(vec2(vUv.x * 1.15, (vUv.y - 0.66) * 2.5)) * 3.0) * 0.52;
    vec3 c = mix(vec3(0.92, 0.22, 0.04), vec3(1.0, 0.62, 0.16), smoothstep(0.12, 0.58, flame * (0.7 + 0.5 * n2)));
    c = mix(c, vec3(1.0, 0.97, 0.80), clamp(core * 1.05, 0.0, 1.0));
    float a = (flame * 0.92 + core * 1.05 + base) * vInt * vAlpha;
    if (a < 0.004) discard;
    fragColor = vec4(c * a, a);
  } else if (k == 3) {
    // CỘT SÁNG ĐỒ RƠI THEO PHẨM + VÒNG ĐẤT + TIA XOAY CHO PHẨM CAO NHẤT (vExtra > 0.5)
    float h = clamp((0.88 - vUv.y) / 1.82, 0.0, 1.0);
    float ax = abs(vUv.x);
    float pulse = 0.88 + 0.12 * sin(t * 4.2 + vPhase * 7.0);
    float beamW = mix(0.28, 0.09, h);
    float beam = exp(-ax / max(0.035, beamW)) * smoothstep(1.0, 0.04, h) * smoothstep(0.0, 0.06, h);
    float core = exp(-ax * 22.0) * smoothstep(0.94, 0.02, h) * 0.84;
    // Vòng sáng elip dưới chân
    float bd = length(vec2(vUv.x * 1.1, (vUv.y - 0.82) * 4.4));
    float ring = exp(-abs(bd - 0.56) * 16.0) * 0.95 + exp(-bd * 3.4) * 0.55;
    // Đốm nhỏ chạy dọc lên thân cột
    float mote = smoothstep(0.76, 0.94, vnoise(vec2(vUv.x * 10.0 + vPhase * 5.0, h * 9.0 - t * 2.4))) * exp(-ax * 6.0) * (1.0 - h);
    // Tia xoay cho phẩm cao nhất
    float rays = 0.0;
    if (vExtra > 0.5) {
      vec2 rp = vec2(vUv.x, (vUv.y - 0.78) * 1.8);
      float rr = length(rp);
      float ang = atan(rp.y, rp.x) + t * 1.4;
      rays = pow(abs(cos(ang * 4.0)), 10.0) * exp(-rr * 2.2) * 0.75;
    }
    float e = (beam * 0.65 + core + ring * 0.75 + mote * 0.85 + rays) * pulse * vInt;
    vec3 col = mix(vCol, vec3(1.0, 0.99, 0.94), clamp(core * 0.75 + mote * 0.5, 0.0, 0.85));
    float a = e * vAlpha;
    if (a < 0.004) discard;
    fragColor = vec4(col * a, a);
  } else {
    // MÀN SÁNG MỎNG DÂNG LÊN CHO CỔNG KHU VÀ TRẬN TRUYỀN TỐNG (k == 4)
    float h = clamp((0.88 - vUv.y) / 1.78, 0.0, 1.0);
    float ax = abs(vUv.x);
    float n = fbm3(vec2(vUv.x * 4.2 + vPhase * 5.0, h * 4.0 - t * (1.4 + vExtra)));
    float curtain = smoothstep(0.95, 0.25, ax) * (0.28 + 0.72 * pow(ax, 1.5)) * smoothstep(1.0, 0.05, h) * smoothstep(0.0, 0.14, h);
    float streaks = (0.45 + 0.75 * n) * curtain;
    float motes = smoothstep(0.74, 0.93, vnoise(vec2(vUv.x * 11.0, h * 10.0 - t * 2.2 + vPhase * 8.0))) * smoothstep(0.95, 0.2, ax) * (1.0 - h * 0.8);
    float e = (streaks * 0.72 + motes * 0.95) * vInt;
    vec3 col = mix(vCol, vec3(1.0, 0.99, 0.95), clamp(motes * 0.7, 0.0, 0.8));
    float a = e * vAlpha;
    if (a < 0.004) discard;
    fragColor = vec4(col * a, a);
  }
}
`;

export const FS_COPY_HALF = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
out vec4 fragColor;
void main() {
  fragColor = texture(uTex, vUv);
}
`;

export const VS_FULL_KK = VS_FULLSCREEN;
