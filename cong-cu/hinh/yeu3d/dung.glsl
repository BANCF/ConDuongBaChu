#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
// Dựng thú bằng danh sách khối nón tròn đầu, đi tia theo khoảng cách. Mỗi khối là một hàng trong bảng D.
uniform sampler2D D;
uniform int N;
uniform vec2 R;
uniform float S;
uniform mat3 M;
uniform vec3 C;
uniform int luot;
uniform int hu; // 1: hư ảnh, trong ở giữa và rực ở viền, chỉ có độ sáng (game nhuộm theo linh căn)
uniform vec3 Lc;
out vec4 o;

float bam(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float nhieu(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(bam(i), bam(i + vec2(1, 0)), f.x), mix(bam(i + vec2(0, 1)), bam(i + vec2(1, 1)), f.x), f.y);
}
float nhieu3(vec3 p) { return (nhieu(p.xy + p.z * 1.7) + nhieu(p.yz * 1.1 + 31.) + nhieu(p.zx * 0.9 + 57.)) / 3.; }

// Tấm lông, lông vũ, vảy xếp lợp: x theo chiều mọc, y quanh thân (đơn vị tấm). Trả độ nhô 0..1
float lop(vec2 uv, float K, float nhon, float lech) {
  float hang = floor(uv.x), t = 0.;
  for (int i = 0; i < 2; i++) {
    float hg = hang - float(i);
    float lx = (uv.x - hg) * 0.5;
    float y = uv.y + 0.5 * mod(hg, 2.);
    float c = floor(y);
    float h = bam(vec2(hg + 7., mod(c, K)));
    float fy = y - c - 0.5 + (h - 0.5) * lech * lx;
    float dai = 1. - 0.35 * h * lech;
    float x = lx / dai;
    float w = x < 1. ? 0.56 * pow(1. - x, nhon) : 0.;
    float trong = smoothstep(w + 0.02, w - 0.2, abs(fy)) * step(x, 1.);
    t = max(t, trong * (0.3 + 0.7 * x) * (0.85 + 0.15 * h));
  }
  return t;
}

struct Diem { float d; int id; vec2 uv; float r; };

vec4 L(int f, int i) { return texelFetch(D, ivec2(f, i), 0); }

// khoảng cách tới khối i, trả u dọc trục và góc quanh trục
float khoi(vec3 p, int i, out vec2 uv, out float ban) {
  vec4 A = L(0, i), B = L(1, i), Cc = L(2, i), Dd = L(3, i), E = L(4, i);
  vec3 ab = B.xyz - A.xyz; float bb = max(dot(ab, ab), 1e-4);
  float h = clamp(dot(p - A.xyz, ab) / bb, 0., 1.);
  float r = mix(A.w, B.w, h); ban = r;
  vec3 q = p - A.xyz - ab * h;
  vec3 n = Dd.xyz; float f = Cc.z;
  vec3 tr = ab / sqrt(bb);
  vec3 sd = cross(tr, n);
  float t = dot(q, n), s = dot(q, sd);
  uv = vec2(mix(Dd.w, E.x, h), atan(s, t));
  if (f > 1.01) {
    float rn = r / f;
    vec3 qq = q - n * t;
    float a = length(qq);
    float k0 = length(vec2(a / r, t / rn)), k1 = length(vec2(a / (r * r), t / (rn * rn)));
    return k0 * (k0 - 1.) / max(k1, 1e-4);
  }
  return length(q) - r;
}

// ô sáu cạnh trên mặt mai: x là khoảng tới rãnh (0 ở rãnh, 1 ở giữa ô), y là số riêng của ô
vec2 oMai(vec3 p) {
  vec2 q = p.xz / 7.4; q.x += .5;
  const vec2 s = vec2(1., 1.7320508);
  vec4 h = floor(vec4(q, q - vec2(.5, 1.)) / s.xyxy) + .5;
  vec4 g = vec4(q - h.xy * s, q - (h.zw + .5) * s);
  bool a = dot(g.xy, g.xy) < dot(g.zw, g.zw);
  vec2 c = a ? g.xy : g.zw, id = a ? h.xy : h.zw + 9.;
  c = abs(c);
  float d = .5 - max(dot(c, vec2(.5, .8660254)), c.x);
  return vec2(clamp(d * 2., 0., 1.), bam(id));
}
float nho(int i, vec2 uv, float r) {
  vec4 E = L(4, i);
  if (E.y <= 0.) return 0.;
  vec4 F = L(7, i);
  float K = max(3., floor(F.x + 0.5));
  return E.y * lop(vec2(uv.x / E.z, uv.y / 6.2831853 * K), K, F.y, F.z);
}

Diem canh(vec3 p) {
  Diem m = Diem(1e5, -1, vec2(0), 1.);
  float dg = 1e5; int gid = -1; vec2 guv = vec2(0); float gr = 1.; float gd = 1e5; float nh = -1.;
  for (int i = 0; i <= N; i++) {
    float g = i < N ? L(2, i).w : -99.;
    if (g != nh) {
      if (gid >= 0) {
        float d = dg;
        if (d < 5.) d -= L(5, gid).w == 5. ? 2.2 * smoothstep(0., .42, oMai(p).x) + .5 * sin(oMai(p).x * 15.) * step(.4, oMai(p).x) : nho(gid, guv, gr);
        if (d < m.d) m = Diem(d, gid, guv, gr);
      }
      if (i == N) break;
      nh = g; dg = 1e5; gd = 1e5; gid = -1;
      // cầu bao của cả nhóm: xa hơn chỗ gần nhất đang có thì bỏ qua cả nhóm
      vec4 Q = L(8, i);
      float xa = length(p - Q.xyz) - Q.w;
      if (xa > m.d || xa > 24.) { if (xa < m.d) m = Diem(xa + 1., i, vec2(0), 1.); i = int(L(4, i).w + .5) - 1; nh = -1.; continue; }
    }
    vec2 uv; float r;
    float d = khoi(p, i, uv, r);
    float k = L(2, i).y;
    if (d < gd) { gd = d; gid = i; guv = uv; gr = r; }
    if (dg > 9e4) dg = d;
    else { float h = clamp(0.5 + 0.5 * (dg - d) / max(k, 1e-3), 0., 1.); dg = mix(dg, d, h) - k * h * (1. - h); }
  }
  return m;
}
float kc(vec3 p) { return canh(p).d; }

vec3 mauKhoi(Diem m, vec3 p, vec3 n, out float sang, out float bong) {
  vec4 F1 = L(5, m.id), F2 = L(6, m.id), G = L(7, m.id);
  int kieu = int(F1.w + 0.5);
  vec3 c = F1.rgb; sang = 0.; bong = G.w;
  if (kieu == 1) { // đổi màu theo chiều dài khối: F2.w là chỗ bắt đầu đổi (theo u)
    float t = m.uv.x + (nhieu(vec2(m.uv.y * 3., m.uv.x * .3)) - .5) * 5.;
    c = mix(c, F2.rgb, smoothstep(F2.w - 1.5, F2.w + 2.5, t));
    if (G.w < 0.) { // chót lửa: sáng vàng dần, |bong| là quãng từ chỗ đổi màu tới chót
      float s = smoothstep(.45, 1., (t - F2.w) / -G.w);
      c = mix(c, vec3(1., .78, .3), s); sang = s * .35; bong = 0.;
    }
  } else if (kieu == 2) { // bụng sáng: theo hướng pháp tuyến chúc xuống
    c = mix(c, F2.rgb, smoothstep(F2.w, F2.w + .35, -n.y + (nhieu3(p * .5) - .5) * .5));
  } else if (kieu == 3) { // vằn hổ, bụng sáng
    // F2.w = 0: vằn đứng theo thân; > 0: vằn khoanh theo chiều dài khối, F2.w là quãng giữa hai vằn
    float w = F2.w > 0. ? m.uv.x / F2.w + (nhieu3(p * .3) - .5) * .9 : p.x * .165 + (nhieu3(p * .15) - .5) * 1.5 + abs(p.z) * .035;
    float v = abs(fract(w) - .5) * 2.;
    float day = (.34 + .3 * nhieu3(p * .25 + 9.)) * (F2.w > 0. ? 1. : .55 + .6 * smoothstep(-.4, .7, n.y));
    float bung = F2.w > 0. ? 0. : smoothstep(.25, .7, -n.y);
    c = mix(c, vec3(.9, .82, .68), bung);
    c = mix(c, F2.rgb, smoothstep(day, day - .16, v) * (1. - bung * .8));
  } else if (kieu == 4) { // rắn: |góc| lớn là bụng (đốt ngang), lưng có hoa văn thoi
    float g = abs(m.uv.y);
    float bung = smoothstep(2.0, 2.25, g);
    vec3 b = F2.rgb * (.8 + .3 * smoothstep(.1, .5, abs(fract(m.uv.x / 3.2) - .5) * 2.));
    float th = abs(fract(m.uv.x / F2.w) - .5) * 2.;
    float hv = smoothstep(.12, .0, abs(g - .25 - th * .85) - .12);
    vec3 l = c * mix(1., .52, hv) * mix(1., 1.25, smoothstep(.9, 0., g) * smoothstep(.35, .75, th));
    c = mix(l, b, bung); bong *= 1. - bung;
  } else if (kieu == 6) { // lông vũ: gốc màu một, chót màu hai, sống lông sáng, rìa tối
    float t = clamp((m.uv.x - L(3, m.id).w) / max(L(4, m.id).x - L(3, m.id).w, .01), 0., 1.);
    c = mix(c, F2.rgb, smoothstep(F2.w, F2.w + .3, t));
    float g = abs(sin(m.uv.y));
    c *= mix(1.28, .72, smoothstep(.1, 1., g)) * (.9 + .2 * step(.5, fract(m.uv.x * .42)));
  } else if (kieu == 5) { // mai: rãnh sẫm có rêu ngọc, giữa ô sáng
    vec2 q = oMai(p);
    c = mix(F2.rgb, c * (.8 + .5 * q.y), smoothstep(.12, .34, q.x));
    c *= 1. + .3 * smoothstep(.55, 1., q.x);
    sang = (1. - smoothstep(.03, .16, q.x)) * .0;
  } else if (kieu == 9) { sang = 1.; }
  // đầu tấm lông sáng hơn, kẽ tối hơn
  if (L(4, m.id).y > 0. && kieu != 5) {
    float K = max(3., floor(G.x + .5));
    float t = lop(vec2(m.uv.x / L(4, m.id).z, m.uv.y / 6.2831853 * K), K, G.y, G.z);
    // lông trắng thì kẽ chỉ ngả nhẹ, kẻo nhìn như vữa nứt
    float sg = dot(F1.rgb, vec3(.3, .5, .2));
    c *= mix(.74 + .42 * t, .9 + .16 * t, smoothstep(.55, .85, sg));
  }
  return c;
}

void main() {
  vec2 px = (gl_FragCoord.xy - R * .5) * S;
  // máy ảnh vuông góc: M đưa toạ độ máy ảnh (phải, lên, về phía mắt) sang toạ độ thú
  vec3 ro = C + M * vec3(px, 160.), rd = M * vec3(0., 0., -1.);
  float t = 0.; Diem m; bool trung = false;
  for (int i = 0; i < 170; i++) {
    m = canh(ro + rd * t);
    if (m.d < .02) { trung = true; break; }
    t += m.d * .62;
    if (t > 330.) break;
  }
  if (!trung) { o = vec4(0); return; }
  vec3 p = ro + rd * t;
  vec2 e = vec2(hu == 1 ? .75 : .09, 0.); // hư ảnh lấy pháp tuyến thưa cho mặt mượt, lông không thành vệt vụn
  vec3 n = normalize(vec3(kc(p + e.xyy) - kc(p - e.xyy), kc(p + e.yxy) - kc(p - e.yxy), kc(p + e.yyx) - kc(p - e.yyx)));
  if (luot == 1) { o = vec4(float(L(2, m.id).w) / 255., fract(t / 64.), floor(t / 64.) / 8., 1.); return; }
  float phat, bong;
  vec3 c = mauKhoi(m, p, n, phat, bong);
  vec3 lc = M * normalize(Lc);
  float dl = max((dot(n, lc) + .22) / 1.22, 0.);
  // bóng đổ mềm
  float sh = 1., st = 1.2;
  for (int i = 0; i < 22; i++) { float h = kc(p + n * .4 + lc * st); sh = min(sh, 7. * h / st); st += clamp(h, .6, 5.); if (sh < .02 || st > 60.) break; }
  sh = clamp(sh, 0., 1.);
  float ao = 0., w = 1.;
  for (int i = 1; i <= 4; i++) { float h = float(i) * 1.7; ao += w * max(0., h - kc(p + n * h)); w *= .55; }
  ao = clamp(1. - ao * .16, 0., 1.);
  vec3 v = -rd;
  float ven = pow(1. - max(dot(n, v), 0.), 2.6);
  if (hu == 1) {
    float x0 = mix(.55, dot(c, vec3(.3, .5, .2)), .7);
    float f = pow(1. - max(dot(n, v), 0.), 2.2);
    float s = .08 + (.18 + .7 * x0) * (.3 * (.5 + .5 * n.y) * ao + .66 * dl * (.42 + .58 * sh)) + .5 * f;
    s = mix(s, 1., phat);
    float a = clamp(.46 + .5 * f + .5 * max(s - .45, 0.) + phat, 0., 1.);
    o = vec4(vec3(clamp(s, 0., 1.)), a);
    return;
  }
  vec3 lv = M * normalize(vec3(.75, .35, -.55));
  float r2 = ven * max(dot(n, lv) + .25, 0.);
  float troi = .5 + .5 * n.y;
  vec3 a = c * (vec3(.36, .33, .52) * (.5 + .75 * troi) * ao + vec3(1.16, 1.08, .94) * dl * (.18 + .82 * sh));
  a += c * vec3(.35, .24, .2) * max(-n.y, 0.) * .5 * ao;
  a += r2 * vec3(.55, .62, .85) * .7 * ao;
  vec3 hv = normalize(lc + v);
  a += bong * pow(max(dot(n, hv), 0.), 26.) * sh * vec3(1., .97, .9);
  a = mix(a, L(5, m.id).rgb * 1.25, phat);
  a = a / (1. + max(vec3(0), a - .75) * .55);
  o = vec4(pow(clamp(a, 0., 1.), vec3(1. / 1.6)), 1.);
}
