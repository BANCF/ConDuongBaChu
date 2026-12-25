// Shader binh khí nét cao (T64): lượt 0 vẽ hình đặc có vệt sáng chạy dọc thân, lượt 1 vẽ quầng sáng quanh viền.
import { FS_COMMON } from './shader-chung';

/** c0 = góc và bề rộng ô trong tấm (theo tỉ lệ), seed = bề cao ô; p1 = lượng nhuộm, p2 = quầng sáng */
export const FS_HINH =
  FS_COMMON +
  `
uniform sampler2D uSheet;
uniform float uPass;

void main() {
  vec2 k = vUv * 0.5 + 0.5;
  if (vVar > 0.5) k.y = 1.0 - k.y;
  vec2 uv = vC0.xy + k * vec2(vC0.z, vSeed);
  vec4 tex = texture(uSheet, uv);

  if (uPass < 0.5) {
    float a = tex.a * vAlpha;
    if (a < 0.004) discard;
    float lum = dot(tex.rgb, vec3(0.35, 0.5, 0.15));
    vec3 col = mix(tex.rgb, (vC1 * 0.75 + 0.25) * (0.25 + lum * 1.35), vP1);
    // vệt sáng quét dọc thân từ chuôi tới mũi
    float s = fract(uTime * 0.7 * uMotion + vAge * 3.0) * 1.8 - 0.4;
    float q = smoothstep(0.09, 0.0, abs(k.x - s + (k.y - 0.5) * 0.18));
    col = min(col * 1.08 + q * 0.55 * uMotion, vec3(1.0));
    fragColor = vec4(col * a, a);
    return;
  }

  // Quầng sáng: hình bóng nhòe lấy từ các mức mip nhỏ
  float w = textureLod(uSheet, uv, 3.0).a * 0.55 + textureLod(uSheet, uv, 2.0).a * 0.45;
  float edge = smoothstep(1.0, 0.8, max(abs(vUv.x), abs(vUv.y)));
  float g = w * (1.0 - tex.a * 0.82) * edge * vP2 * vAlpha;
  if (g < 0.003) discard;
  float nhip = 0.86 + 0.14 * sin(uTime * 6.0 * uMotion + vAge * 20.0);
  fragColor = vec4(mix(vC2, vC1, 0.75) * g * 1.5 * nhip, g);
}
`;
