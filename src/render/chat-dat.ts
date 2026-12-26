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
}`;

const TEN = ['uChat', 'uCoChat', 'uMau', 'uO', 'uDam'] as const;
const u: Partial<Record<(typeof TEN)[number], WebGLUniformLocation | null>> = {};
let tam: WebGLTexture | null = null;
let cua: WebGL2RenderingContext | null = null;
const mau = new Float32Array(48);

export function noiChat(g: WebGL2RenderingContext, p: WebGLProgram): void {
  for (const n of TEN) {
    u[n] = g.getUniformLocation(p, n);
  }
  if (cua !== g) {
    cua = g;
    tam = null;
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
export function datChat(g: WebGL2RenderingContext, hinh?: TexImageSource, m?: MauNen): void {
  g.uniform1i(u.uChat!, 1);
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
  g.activeTexture(g.TEXTURE0);
  xepMau(m);
  g.uniform3fv(u.uMau!, mau);
  g.uniform3f(u.uO!, O_CHAT[m.loai], m.loai === 'tuyet' ? O_CHAT.tuyet : O_CHAT.soi, O_CHAT.da);
  g.uniform3f(u.uDam!, ...DAM[m.loai]);
}
