// Shader tranh động vẽ tay (T89, docs/107): chạy từng khung trong tấm hinh/tranh/, nhuộm được sang màu bất kỳ.
import { FS_COMMON } from './shader-chung';

/**
 * c0 = góc trái trên và bề rộng một ô (theo tỉ lệ tấm); c1 = màu nhuộm; c2 = bề cao ô, số ô mỗi hàng, số khung.
 * seed = 1 là cảnh lặp; variant = 1 là lật ngang; p1 = lượng nhuộm; p2 = độ phát sáng.
 * Lượt 0 vẽ thân tranh đè lên cảnh, lượt 1 cộng phần sáng để lớp hào quang bắt được.
 */
export const FS_TRANH =
  FS_COMMON +
  `
uniform sampler2D uSheet;
uniform float uPass;

vec4 khung(float i, vec2 k) {
  vec2 o = vec2(mod(i, vC2.y), floor(i / vC2.y));
  return texture(uSheet, vC0.xy + (o + k) * vec2(vC0.z, vC2.x));
}

void main() {
  vec2 k = vUv * 0.5 + 0.5;
  if (vVar > 0.5) k.x = 1.0 - k.x;
  k = mix(vec2(0.006), vec2(0.994), k);

  float n = vC2.z;
  float f = vSeed > 0.5 ? fract(vAge) * n : clamp(vAge, 0.0, 0.9999) * (n - 1.0);
  float i = floor(f);
  float j = vSeed > 0.5 ? mod(i + 1.0, n) : min(i + 1.0, n - 1.0);
  // chỉ hòa ở cuối mỗi khung: nét vẽ tay vẫn gọn mà chiêu chạy chậm không giật
  float h = smoothstep(0.45, 1.0, f - i);
  vec4 a = khung(i, k);
  vec4 b = khung(j, k);
  float al = mix(a.a, b.a, h);
  if (al * vAlpha < 0.004) discard;
  // tấm chép lên card đã nhân sẵn độ đục, nên mép tranh không viền đen
  vec3 col = min(mix(a.rgb, b.rgb, h) / max(al, 0.004), vec3(1.0));

  // nhuộm: giữ đậm nhạt của tranh, thay sắc
  float lum = max(col.r, max(col.g, col.b)) * 0.55 + dot(col, vec3(0.3, 0.5, 0.2)) * 0.45;
  vec3 dam = vC1 * vec3(0.30, 0.26, 0.36);
  vec3 loi = mix(vC1, vec3(1.0), 0.72);
  vec3 nhuom = lum < 0.62 ? mix(dam, vC1, lum / 0.62) : mix(vC1, loi, smoothstep(0.62, 1.0, lum));
  col = mix(col, nhuom, vP1);

  float hien = al * vAlpha;
  if (uPass < 0.5) {
    fragColor = vec4(col * hien, hien);
    return;
  }
  float sang = smoothstep(0.5, 1.0, lum);
  fragColor = vec4(col * sang * hien * vP2, hien * sang);
}
`;
