// Khối mã GLSL 300 es dùng chung: chiếu tọa độ instanced, noise fbm, voronoi, SDF và phối ba tầng màu.

export const VS_INSTANCED = `#version 300 es
precision highp float;

// Hình vuông đơn vị [-1, 1] x [-1, 1] vẽ bằng TRIANGLE_STRIP (4 đỉnh)
layout(location = 0) in vec2 aQuad;
// Dữ liệu từng phần tử: 5 vec4 = 20 float
layout(location = 1) in vec4 aRect;  // cx, cy, halfW, halfH (screen physical px)
layout(location = 2) in vec4 aXform; // rot, age, alpha, seed
layout(location = 3) in vec4 aCol1;  // c0.rgb, c1.r
layout(location = 4) in vec4 aCol2;  // c1.gb, c2.rg
layout(location = 5) in vec4 aMeta;  // c2.b, variant, p1, p2

uniform vec2 uScreen; // bề rộng, chiều cao màn hình (physical px)

out vec2 vUv;
out float vAge;
out float vAlpha;
out float vSeed;
out float vVar;
out float vP1;
out float vP2;
out vec3 vC0;
out vec3 vC1;
out vec3 vC2;

void main() {
  vUv = aQuad;
  vAge = aXform.y;
  vAlpha = aXform.z;
  vSeed = aXform.w;
  vVar = aMeta.y;
  vP1 = aMeta.z;
  vP2 = aMeta.w;
  vC0 = aCol1.rgb;
  vC1 = vec3(aCol1.a, aCol2.rg);
  vC2 = vec3(aCol2.ba, aMeta.x);

  float c = cos(aXform.x);
  float s = sin(aXform.x);
  vec2 local = aQuad * aRect.zw;
  vec2 rot = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 pos = aRect.xy + rot;
  vec2 ndc = vec2((pos.x / uScreen.x) * 2.0 - 1.0, 1.0 - (pos.y / uScreen.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const FS_COMMON = `#version 300 es
precision highp float;

in vec2 vUv;
in float vAge;
in float vAlpha;
in float vSeed;
in float vVar;
in float vP1;
in float vP2;
in vec3 vC0;
in vec3 vC1;
in vec3 vC2;

uniform float uTime;
uniform float uMotion; // 1.0 bình thường, 0.0 khi reducedMotion

out vec4 fragColor;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = m * p * 2.04 + vec2(13.1, 7.7);
    a *= 0.5;
  }
  return v;
}

float voronoiEdge(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float d1 = 8.0;
  float d2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < d1) {
        d2 = d1;
        d1 = d;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }
  return sqrt(d2) - sqrt(d1);
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// Phối ba tầng màu: giữ sắc đậm và sắc chủ đạo bão hòa sâu, chỉ chuyển sang lõi trắng ở đỉnh rất hẹp
vec3 triColor(float intensity, float boost) {
  float t = clamp(intensity, 0.0, 1.0);
  vec3 c = mix(vC2, vC1, smoothstep(0.06, 0.62, t));
  c = mix(c, vC0, smoothstep(0.76, 0.99, t));
  float hdr = 0.88 + boost * 0.55 * smoothstep(0.68, 1.0, t);
  return c * hdr;
}

// Nét mảnh cách tâm d: lõi hẹp sắc (mép khử răng cưa đúng một điểm ảnh), hai bên giữ màu hệ rồi tắt nhanh
float vach(float d, float k) {
  float a = abs(d);
  float w = 0.16 / k;
  float aa = clamp(fwidth(d), 0.0005, 0.06);
  return max(1.0 - smoothstep(w, w + aa * 1.25, a), exp(-a * k * 1.3) * 0.74);
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}
`;

export const VS_FULLSCREEN = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  // Tam giác lớn phủ trọn màn hình (3 đỉnh: (-1,-1), (3,-1), (-1,3))
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;
