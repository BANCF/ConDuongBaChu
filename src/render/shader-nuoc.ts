// Mã GLSL của mặt nước, dung nham, biển mây (T73, docs/80). uMat là khoảng cách tới bờ: 128 đúng bờ, 255 là cách bờ 48 điểm nền.
export const FRAG_NUOC = /* glsl */ `
#pragma phaserTemplate(shaderName)
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uMat;
uniform vec2 uCo;
uniform vec2 uCam;
uniform float uT;
uniform float uMua;
uniform float uDem;
uniform float uLoai;
uniform vec3 uM0;
uniform vec3 uM1;
uniform vec3 uM2;
uniform vec3 uM3;
uniform vec3 uAmb;
varying vec2 outTexCoord;

float bam(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 bam2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float nhieu(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(bam(i), bam(i + vec2(1.0, 0.0)), f.x), mix(bam(i + vec2(0.0, 1.0)), bam(i + vec2(1.0, 1.0)), f.x), f.y);
}
float may3(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  for (int i = 0; i < 3; i++) {
    v += a * nhieu(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    a *= 0.48;
  }
  return v;
}
float may5(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  for (int i = 0; i < 5; i++) {
    v += a * nhieu(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    a *= 0.5;
  }
  return v;
}
// Khoảng cách tới vách ngăn giữa hai ô, các ô trôi lượn: vân sáng dưới nước, vết nứt trên vỏ dung nham
float vach(vec2 p, float t) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float a = 9.0;
  float b = 9.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 h = bam2(n + g);
      h = 0.5 + 0.38 * sin(t + 6.2831 * h);
      vec2 r = g + h - f;
      float d = dot(r, r);
      if (d < a) {
        b = a;
        a = d;
      } else if (d < b) {
        b = d;
      }
    }
  }
  return sqrt(b) - sqrt(a);
}

vec4 matNuoc(vec2 P, float d) {
  float t = uT;
  float n1 = may3(P * 0.011 + vec2(t * 0.018, -t * 0.013));
  vec2 lac = vec2(nhieu(P * 0.028 + vec2(t * 0.25, 0.0)), nhieu(P * 0.028 + vec2(7.3, t * 0.21))) - 0.5;
  vec2 Q = P + lac * 16.0;
  float bo = d + (nhieu(P * 0.055 + t * 0.12) - 0.5) * 5.0;

  float sau = smoothstep(1.0, 42.0, d + (n1 - 0.5) * 22.0);
  vec3 c = mix(uM2, uM1, smoothstep(0.0, 0.5, sau));
  c = mix(c, uM0, smoothstep(0.4, 1.0, sau) * 0.82);
  c *= 0.86 + 0.32 * n1;

  // sóng lăn tăn: sườn sáng, sườn tối, nhìn ra mặt nước có hình khối
  vec2 e = vec2(1.6, 0.0);
  vec2 R = vec2(Q.x * 0.05, Q.y * 0.085) + vec2(t * 0.16, t * 0.1);
  vec2 R2 = vec2(Q.x * 0.11, Q.y * 0.17) + vec2(-t * 0.21, t * 0.14);
  float h0 = nhieu(R) + 0.45 * nhieu(R2);
  float h1 = nhieu(R + e.yx * 0.18) + 0.45 * nhieu(R2 + e.yx * 0.18);
  float doc = h1 - h0;
  c += uM2 * clamp(doc, 0.0, 1.0) * 0.42;
  c -= c * clamp(-doc, 0.0, 1.0) * 0.4;

  // vân nắng khúc xạ: hai tầng ô lệch nhịp nhân nhau, đứt quãng cho đỡ đều
  vec2 V = Q + (vec2(nhieu(P * 0.07 + vec2(t * 0.3, 0.0)), nhieu(P * 0.07 + vec2(17.0, -t * 0.27))) - 0.5) * 21.0;
  V.y *= 1.5;
  float v1 = vach(V * 0.026, t * 0.85);
  float v2 = vach(V * 0.043 + 4.7, t * 1.05);
  float van = smoothstep(0.2, 0.0, v1) * 0.7 + smoothstep(0.15, 0.0, v2) * 0.45;
  van *= smoothstep(0.32, 0.72, nhieu(P * 0.017 + vec2(-t * 0.05, t * 0.03)));
  float ngay = 1.0 - uDem * 0.72;
  c += (uM3 - c * 0.35) * van * mix(0.5, 0.2, sau) * ngay;

  // lấp lánh: đốm nhỏ nháy trên đỉnh sóng
  vec2 g = floor(P / 5.0);
  float nh = bam(g);
  float chop = smoothstep(0.965, 1.0, nh) * pow(max(0.0, sin(t * (1.4 + nh * 9.0) + nh * 90.0)), 14.0);
  vec2 gp = (fract(P / 5.0) - 0.5) * vec2(1.0, 1.5);
  chop *= smoothstep(0.5, 0.0, abs(gp.x) + abs(gp.y));
  c += vec3(1.0, 0.98, 0.9) * chop * (0.55 + 0.45 * ngay) * smoothstep(5.0, 16.0, d);

  // bọt sóng: một viền ôm bờ, hai lượt chạy vào rồi tan
  float bot = smoothstep(2.4, 0.4, abs(bo - 2.0));
  float pha = fract(bo * 0.05 + t * 0.14 + n1 * 0.5);
  float dai = smoothstep(0.0, 0.05, pha) * smoothstep(0.2, 0.07, pha);
  dai *= smoothstep(26.0, 5.0, bo) * smoothstep(0.0, 4.0, bo) * smoothstep(0.36, 0.62, nhieu(P * 0.07 + vec2(t * 0.1, 0.0)));
  float b2 = clamp(bot * 0.85 + dai * 0.7, 0.0, 1.0);
  c = mix(c, mix(uM3, vec3(1.0), 0.45), b2);

  // mưa: vòng loang nhỏ
  if (uMua > 0.02) {
    vec2 q = P / 24.0;
    vec2 o = floor(q);
    float k = bam(o + 3.1);
    float nhip = t * 1.25 + k * 9.0;
    vec2 tam = 0.25 + 0.5 * bam2(o + floor(nhip) * 1.7);
    float r = length((fract(q) - tam) * vec2(1.0, 1.55));
    float u = fract(nhip);
    float vong = smoothstep(0.05, 0.0, abs(r - u * 0.3)) * (1.0 - u) * step(k, uMua * 1.1);
    c += uM3 * vong * 0.7;
  }

  c *= uAmb * 1.04;
  // trăng rọi: dải bạc mảnh lúc đêm
  c += vec3(0.42, 0.55, 0.78) * smoothstep(0.9, 1.25, h0) * uDem * 0.32;
  float a = smoothstep(-1.2, 1.4, d) * mix(0.86, 0.98, sau);
  return vec4(c, a);
}

vec4 dungNham(vec2 P, float d) {
  float t = uT;
  vec2 Q = P * 0.0125;
  vec2 w = vec2(may3(Q + vec2(t * 0.018, 0.0)), may3(Q + vec2(5.2, 1.3 - t * 0.016)));
  float n = may3(Q * 1.7 + w * 1.9 + vec2(t * 0.02, -t * 0.028));
  float v = vach(P * 0.0165 + w * 1.3 + vec2(t * 0.01, 0.0), t * 0.09);
  float v2 = vach(P * 0.05 + w * 2.0 + (vec2(nhieu(P * 0.13), nhieu(P * 0.13 + 9.0)) - 0.5) * 0.9, t * 0.13);
  // vỏ đá nguội: dày giữa mảng, mỏng dần về vết nứt
  float vo = smoothstep(0.06, 0.4, v + (n - 0.5) * 0.55);
  float nhip = 0.86 + 0.14 * sin(t * 1.1 + n * 9.0);
  float nong = clamp(1.0 - vo * 1.02, 0.0, 1.0);
  vec3 chay = mix(uM1, uM2, smoothstep(0.25, 0.7, nong * 0.65 + n * 0.45));
  chay = mix(chay, uM3, smoothstep(0.72, 1.0, nong) * smoothstep(0.42, 0.75, n + 0.12) * 0.85);
  vec3 da = mix(vec3(0.085, 0.035, 0.04), vec3(0.24, 0.1, 0.085), smoothstep(0.3, 0.85, n) * 0.8);
  da += uM1 * smoothstep(0.1, 0.0, v2) * 0.5 * nhip * smoothstep(0.35, 0.65, w.x);
  // gờ sáng quanh mảng vỏ
  da += uM2 * smoothstep(0.55, 0.12, vo) * 0.3;
  vec3 c = mix(chay * nhip * 1.12, da, vo);
  // mép bờ: nóng rực rồi sẫm lại
  float bo = d + (n - 0.5) * 8.0;
  c = mix(c, uM2 * 1.1 + uM3 * 0.14, smoothstep(9.0, 1.0, bo) * 0.8);
  // bọt nóng nổ lách tách
  vec2 g = P / 34.0;
  vec2 o = floor(g);
  float k = bam(o);
  float pha = fract(t * 0.35 + k * 7.0);
  float r = length((fract(g) - 0.5 - (bam2(o + floor(t * 0.35 + k * 7.0)) - 0.5) * 0.5) * vec2(1.0, 1.4));
  float bong = smoothstep(0.05, 0.0, abs(r - pha * 0.2)) * (1.0 - pha) * step(0.6, k);
  c += (uM2 + uM3 * 0.5) * bong * 0.9 * nong;
  c *= mix(vec3(1.0), uAmb, vo * 0.6);
  return vec4(c, smoothstep(-1.6, 1.6, d));
}

vec4 bienMay(vec2 P, float d) {
  float t = uT;
  vec2 troi = vec2(t * 0.012, t * 0.0035);
  // tầng xa: thấp, chậm, trôi lệch theo khung nhìn cho thấy chiều sâu
  vec2 A = (P - uCam * 0.16) * 0.0052 + troi * 0.6;
  float xa = may5(A + may3(A * 1.7 + 2.0) * 0.55);
  // tầng gần: cuộn to, có sườn sáng về phía trái trên
  vec2 B = (P - uCam * 0.05) * 0.0072 + troi * 1.25 + 9.0;
  vec2 u = vec2(may3(B * 1.3 + t * 0.008), may3(B * 1.3 + 4.1 - t * 0.007));
  float gan = may5(B + u * 0.75);
  float gan2 = may5(B + u * 0.75 + vec2(-0.045, -0.07));
  float khoi = clamp((gan - gan2) * 5.0 + 0.5, 0.0, 1.0);
  vec3 c = mix(uM0, uM1, smoothstep(0.3, 0.62, xa));
  c = mix(c, uM2, smoothstep(0.52, 0.8, xa) * 0.7);
  float day = smoothstep(0.42, 0.62, gan);
  vec3 bong = mix(uM1, uM2, 0.45);
  vec3 cuon = mix(bong, uM3, smoothstep(0.22, 0.72, khoi));
  cuon = mix(cuon, uM3, smoothstep(0.66, 0.86, gan) * 0.55);
  c = mix(c, cuon, day * 0.94);
  // rìa mây bắt sáng mảnh
  c += uM3 * smoothstep(0.05, 0.0, abs(gan - 0.46)) * smoothstep(0.45, 0.75, khoi) * 0.14;
  c *= mix(vec3(1.0), uAmb * 1.03, 0.85);
  float a = smoothstep(-8.0, 22.0, d + (gan - 0.5) * 34.0);
  return vec4(c, a * 0.985);
}

void main() {
  float d = (texture2D(uMat, outTexCoord).r * 255.0 - 128.0) / 127.0 * 48.0;
  if (d < -12.0) discard;
  vec2 P = vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uCo;
  vec4 c;
  if (uLoai < 0.5) {
    if (d < -1.5) discard;
    c = matNuoc(P, d);
  } else if (uLoai < 1.5) {
    if (d < -2.0) discard;
    c = dungNham(P, d);
  } else {
    c = bienMay(P, d);
  }
  if (c.a < 0.004) discard;
  gl_FragColor = vec4(clamp(c.rgb, 0.0, 1.2) * c.a, c.a);
}
`;
