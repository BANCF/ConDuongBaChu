// Chất liệu mặt đất (T68, docs/74): lúc làm nét tấm nền, nhìn màu gốc để biết chỗ nào là cỏ, tuyết, đường, đá, nước rồi phủ vân của đúng chất ấy.
// Chạy một lần lúc nạp khu, lúc chơi không tốn thêm. Vân nằm trong hinh/chat-dat.webp, tám ô 512 điểm liền mép.
import type { LoaiDat, MauNen } from '../data/chat-dat';

/** Thứ tự ô trong chat-dat.webp */
const O_CHAT: Record<LoaiDat | 'soi' | 'da', number> = { co: 0, tuyet: 1, soi: 2, da: 3, cat: 4, dat: 5, bang: 6 };

/** Đậm nhạt của vân theo từng chất: nền tối phải đậm hơn mới thấy, tuyết sáng sẵn nên nhẹ */
const DAM: Record<LoaiDat, [number, number, number]> = {
  // mặt đất thường, đường, đá lát
  co: [0.95, 1, 1],
  tuyet: [1.05, 0.75, 0.95],
  bang: [1.3, 1.1, 1.1],
  cat: [1, 0.95, 1],
  dat: [1.25, 1.15, 1.1],
};

/** Đoạn mã GLSL chèn vào chương trình làm nét. uMau: g 0..3, d 4..6, s 7..10, w 11..15 */
export const GLSL_CHAT = `
uniform sampler2D uChat;
uniform float uCoChat;
uniform vec3 uMau[16];
uniform vec3 uO, uDam;
uniform sampler2D uDa;
uniform float uCoDa;
float doan(vec3 c, vec3 a, vec3 b){
  vec3 d = b - a;
  vec3 q = c - a - d * clamp(dot(c - a, d) / max(dot(d, d), 1e-6), 0.0, 1.0);
  return dot(q, q);
}
/* hai lượt lấy vân lệch nhau, đổi chỗ theo nhiễu lớn để không thấy ô lặp lại */
vec3 vanChat(vec2 p, float o, float doi){
  ivec2 a = ivec2(mod(p, 512.0));
  ivec2 b = ivec2(mod(vec2(-p.x, p.y) + vec2(197.0, 263.0), 512.0));
  int x = int(o) * 512;
  return mix(texelFetch(uChat, ivec2(x + a.x, a.y), 0).rgb, texelFetch(uChat, ivec2(x + b.x, b.y), 0).rgb, doi) * 2.0 - 1.0;
}
vec3 phuChat(vec3 c, vec2 vP, float k, float n1){
  float g = min(min(doan(c, uMau[0], uMau[1]), doan(c, uMau[1], uMau[2])), doan(c, uMau[2], uMau[3]));
  float d = min(doan(c, uMau[4], uMau[5]), doan(c, uMau[5], uMau[6]));
  float s = min(min(doan(c, uMau[7], uMau[8]), doan(c, uMau[8], uMau[9])), doan(c, uMau[9], uMau[10]));
  float w = min(min(doan(c, uMau[11], uMau[12]), doan(c, uMau[12], uMau[13])), min(doan(c, uMau[13], uMau[14]), doan(c, uMau[14], uMau[15])));
  /* ván cầu gỗ: ô vân thứ tám, thớ chạy dọc theo ván (T77) */
  float go = min(doan(c, vec3(0.349, 0.227, 0.141), vec3(0.463, 0.306, 0.192)), doan(c, vec3(0.463, 0.306, 0.192), vec3(0.569, 0.388, 0.247)));
  float it = min(min(min(g, d), min(s, w)), go);
  vec4 t = exp(-(vec4(g, d, s, min(w, go)) - it) * 900.0);
  t /= t.x + t.y + t.z + t.w;
  /* màu lạ (vật vẽ sẵn trên nền) thì vân nhạt dần */
  t *= 1.0 - smoothstep(0.012, 0.06, it) * 0.65;
  vec2 p = floor(vP * k);
  float doi = smoothstep(0.44, 0.56, n1);
  vec3 v = vec3(0.0);
  if (t.x > 0.02) v += t.x * uDam.x * vanChat(p, uO.x, doi);
  if (t.y > 0.02) v += t.y * uDam.y * vanChat(p, uO.y, doi);
  if (t.z > 0.02) v += t.z * uDam.z * vanChat(p, uO.z, 1.0 - doi);
  if (go < w && t.w > 0.02) v += t.w * 1.15 * vanChat(p, 7.0, doi);
  return c * (1.0 + v);
}
vec2 daGoc(vec2 o){ return o + 0.5 + (vec2(bam(o + 3.7), bam(o + 91.3)) - 0.5) * 0.5; }
/* phiến đá: ô Voronoi dẹt. Trả về độ xa mép (điểm của tấm gốc), hướng tới mép gần nhất; q là phiến đang đứng */
vec3 phien(vec2 p, out vec2 q){
  vec2 n = floor(p), g = vec2(0.0);
  float it = 9.0, d = 9.0;
  vec2 h = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = n + vec2(x, y), r = daGoc(o) - p;
    if (dot(r, r) < it) { it = dot(r, r); g = r; q = o; }
  }
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = q + vec2(x, y), r = daGoc(o) - p;
    if (x == 0 && y == 0) continue;
    vec2 t = r - g;
    float e = dot(0.5 * (r + g), normalize(t));
    /* bo góc: hai mép gần nhau thì kéo lại */
    float m = clamp(0.5 + 0.5 * (d - e) / 0.09, 0.0, 1.0);
    d = mix(d, e, m) - 0.09 * m * (1.0 - m);
    h = mix(h, normalize(t), m);
  }
  return vec3(d, h);
}
const vec2 CO_DA = vec2(34.0, 23.0);
/* lát lại sân gạch thành phiến đá: giữ độ sáng và màu chung của chỗ ấy, bỏ hết đường kẻ cũ */
vec3 latDa(vec3 c, vec2 vP, float k){
  vec2 co = vec2(textureSize(uDa, 0)) * 2.0;
  if (textureLod(uDa, vP / co, 0.0).b < 0.5) return c;
  vec2 lech = vec2(van(vP * 0.09), van(vP * 0.09 + 31.0)) - 0.5;
  vec2 q, p = (vP + lech * 5.0 + (vec2(van(vP * 0.6 + 7.0), van(vP * 0.6 + 47.0)) - 0.5) * 0.7) / CO_DA;
  vec3 e = phien(p, q);
  vec2 giua = daGoc(q) * CO_DA;
  float o = textureLod(uDa, vP / co, 0.0).r;
  float coDa = step(0.5, textureLod(uDa, giua / co, 0.0).r);
  float chua = max(textureLod(uDa, vP / co, 0.0).g, textureLod(uDa, (vP + lech * 3.0) / co, 0.0).g);
  float phu = max(o, coDa) * (1.0 - smoothstep(0.3, 0.7, chua));
  if (phu < 0.01) return c;
  /* màu chung của chỗ này, lấy quanh tâm phiến: cả phiến một màu nên chấm xen kẽ của tấm gốc không lọt vào */
  vec3 tb = vec3(0.0);
  float n = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 2.4, r = 3.0 + float(i) * 1.3;
    vec2 z = giua + vec2(cos(a), sin(a)) * r;
    float g = 1.0 - textureLod(uDa, z / co, 0.0).g;
    tb += lay(ivec2(z)).rgb * g; n += g;
  }
  if (n < 1.5) return c;
  tb /= n;
  float d = e.x * CO_DA.y;
  vec2 h = normalize(e.yz * CO_DA.yx + 1e-5);
  float r1 = bam(q + 11.0), r2 = bam(q + 57.0), r3 = bam(q + 131.0);
  float khe = 0.8 + 0.6 * van(vP * 0.35);
  float mat = smoothstep(khe, khe + 0.9, d) * coDa;
  /* mặt phiến: mỗi viên một sắc, hơi nghiêng, vân đá, sứt cạnh */
  vec3 m = tb * (0.98 + (r1 - 0.5) * 0.2);
  m *= mix(vec3(1.03, 1.0, 0.965), vec3(0.97, 1.0, 1.035), r2);
  m *= 1.0 + dot((vP - giua) / CO_DA, vec2(r2 - 0.5, r3 - 0.7)) * 0.22;
  m *= 1.0 + (van(vP * 0.16 + r1 * 40.0) - 0.5) * 0.2;
  m *= 1.0 + 1.35 * vanChat(floor(vP * k), uO.z, step(0.5, r3));
  /* cạnh vát: nắng từ trên trái */
  float vat = 1.0 - smoothstep(khe + 0.6, khe + 3.0, d);
  m *= 1.0 + vat * (dot(h, normalize(vec2(-0.5, -0.86))) * 0.34 + 0.03);
  /* vết nứt trên vài phiến */
  if (r3 > 0.8) {
    vec2 s = (vP - giua) * mat2(cos(r1 * 6.3), sin(r1 * 6.3), -sin(r1 * 6.3), cos(r1 * 6.3));
    float nut = abs(s.y + (van(vec2(s.x * 0.22 + r2 * 50.0, 3.0)) - 0.5) * 9.0);
    m *= 1.0 - (1.0 - smoothstep(0.25, 0.95, nut)) * 0.42 * smoothstep(0.2, 0.5, van(vP * 0.2 + 70.0));
  }
  /* mạch: đất tối, chỗ thì rêu, tuyết hay cát của vùng lấn vào */
  vec3 dat = tb * (0.44 + 0.2 * van(vP * 0.8 + 90.0));
  float reu = smoothstep(0.5, 0.72, van(vP * 0.045 + 21.0) * 0.75 + van(vP * 0.3 + 5.0) * 0.25);
  vec3 la = mix(uMau[1], uMau[2], van(vP * 0.7)) * (0.8 + 0.3 * van(vP * 1.7));
  dat = mix(dat, la, reu * 0.7);
  m = mix(m, la, reu * (1.0 - smoothstep(khe + 0.5, khe + 1.0 + 5.0 * van(vP * 0.4 + 15.0), d)) * 0.7);
  /* chỗ rìa sân không trọn phiến: đất nện */
  if (coDa < 0.5) dat = tb * (0.86 + 0.14 * van(vP * 0.5 + 33.0)) * (1.0 + vanChat(floor(vP * k), uO.y, 0.0));
  return mix(c, mix(dat, m, mat), phu);
}`;

const TEN = ['uChat', 'uCoChat', 'uMau', 'uO', 'uDam', 'uDa', 'uCoDa'] as const;
const u: Partial<Record<(typeof TEN)[number], WebGLUniformLocation | null>> = {};
let tam: WebGLTexture | null = null;
/** Mặt nạ sân đá của khu đang làm */
let da: WebGLTexture | null = null;
let daCua: TexImageSource | null = null;
let cua: WebGL2RenderingContext | null = null;
const mau = new Float32Array(48);

export function noiChat(g: WebGL2RenderingContext, p: WebGLProgram): void {
  for (const n of TEN) {
    u[n] = g.getUniformLocation(p, n);
  }
  if (cua !== g) {
    cua = g;
    tam = da = daCua = null;
  }
}

function xepMau(m: MauNen): void {
  mau.fill(-9);
  const dat = (tu: number, so: number, c: number[]) => {
    for (let i = 0; i < so && c.length; i++) {
      const v = c[Math.min(i, c.length - 1)];
      mau.set([((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255], (tu + i) * 3);
    }
  };
  dat(0, 4, m.g);
  dat(4, 3, m.d);
  dat(7, 4, m.s);
  dat(11, 5, m.w);
}

/** Đặt vân cho lượt làm nét sắp chạy; bỏ trống thì lượt ấy không phủ vân */
export function datChat(g: WebGL2RenderingContext, hinh?: TexImageSource, m?: MauNen, san?: TexImageSource): void {
  g.uniform1i(u.uChat!, 1);
  g.uniform1i(u.uDa!, 2);
  g.uniform1f(u.uCoDa!, hinh && m && san ? 1 : 0);
  g.uniform1f(u.uCoChat!, hinh && m ? 1 : 0);
  if (!hinh || !m) {
    return;
  }
  g.activeTexture(g.TEXTURE1);
  if (!tam) {
    tam = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, tam);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, hinh);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  } else {
    g.bindTexture(g.TEXTURE_2D, tam);
  }
  if (san) {
    g.activeTexture(g.TEXTURE2);
    if (!da || daCua !== san) {
      da ??= g.createTexture();
      daCua = san;
      g.bindTexture(g.TEXTURE_2D, da);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, san);
      for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) {
        g.texParameteri(g.TEXTURE_2D, q, g.LINEAR);
      }
      for (const q of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) {
        g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE);
      }
    } else {
      g.bindTexture(g.TEXTURE_2D, da);
    }
  }
  g.activeTexture(g.TEXTURE0);
  xepMau(m);
  g.uniform3fv(u.uMau!, mau);
  g.uniform3f(u.uO!, O_CHAT[m.loai], m.loai === 'tuyet' ? O_CHAT.tuyet : O_CHAT.soi, O_CHAT.da);
  g.uniform3f(u.uDam!, ...DAM[m.loai]);
}
