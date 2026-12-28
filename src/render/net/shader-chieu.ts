// Chương trình fragment shader cho 11 loại phần tử chiêu thức nét cao (CHEM, SONG, NO, COT, SET, TIA, TRAN, CAU, KHOI, ANH, HINH).
import { HANG_ANH, KieuPhanTu } from './loai';
import { FS_COMMON } from './shader-chung';
import { FS_HINH } from './shader-hinh';

const FS_CHEM =
  FS_COMMON +
  `
void main() {
  float flip = vP2 < 0.0 ? -1.0 : 1.0;
  float thickMul = max(0.5, abs(vP2));
  vec2 p = vec2(vUv.x, vUv.y * flip);
  float r = length(p);
  if (r > 1.02 || r < 0.12) discard;

  float ang = atan(p.y, p.x); // [-PI, PI]
  float arcHalf = clamp(vP1 * 0.5, 0.55, 3.05);
  // Quét từ -arcHalf sang +arcHalf
  float head = mix(-arcHalf * 0.7, arcHalf, smoothstep(0.0, 0.34, vAge));
  float tail = mix(-arcHalf, arcHalf * 0.92, smoothstep(0.18, 1.0, vAge));
  float span = max(0.18, head - tail);

  // Khoảng cách theo góc nằm trong cung đang quét
  float rel = (ang - tail) / span;
  // Hỗ trợ cung lớn (xoay gần 360 độ)
  if (arcHalf > 2.3 && rel < 0.0) {
    rel = (ang + TAU - tail) / span;
  }
  if (rel < -0.05 || rel > 1.05) discard;

  float u = clamp(rel, 0.0, 1.0);
  // Mép chém hình trăng khuyết: dày ở phần đầu-giữa, vuốt nhọn hai đầu
  float crescent = pow(sin(u * PI), 0.72) * mix(0.42, 1.0, smoothstep(0.0, 0.65, u));
  float n1 = fbm(vec2(ang * 3.6 - uTime * 3.0 * uMotion, r * 7.5 + vSeed * 19.0));
  float n2 = fbm(vec2(ang * 9.0 + vSeed * 11.0, r * 14.0 - uTime * 5.0 * uMotion));

  // Thân trăng khuyết chính: mép ngoài sắc lẹm, mép trong tan thành sợi theo fbm
  float rOut = 0.80 + 0.04 * sin(u * PI);
  float width = (0.14 + 0.16 * crescent) * thickMul;
  float distOut = rOut - r;
  float px = clamp(fwidth(r), 0.0005, 0.03);
  float edgeOut = smoothstep(-px, px, distOut);
  float innerCut = width * (0.72 + 0.55 * n1);
  float edgeIn = smoothstep(innerCut + 0.06, 0.02, distOut);
  float body = edgeOut * edgeIn * smoothstep(0.0, 0.08, u) * smoothstep(1.02, 0.86, u);

  // Lõi trắng mảnh sắc ngay đường sống lưỡi
  float ridge = vach(distOut - width * 0.20, 52.0 / thickMul) * pow(sin(u * PI), 0.9);
  // Đuôi tan rã thành sợi kiếm khí mảnh
  float dissolve = smoothstep(vAge * 0.95 - 0.15, vAge * 0.95 + 0.28, n2 + u * 0.68);
  body *= mix(1.0, dissolve, smoothstep(0.28, 0.95, vAge));

  // 2 vệt kiếm khí mảnh lệch pha (ngoài và trong)
  float sub1 = vach(r - (rOut + 0.11), 78.0) * pow(sin(clamp((u - 0.06) / 0.88, 0.0, 1.0) * PI), 1.15) * (0.5 + 0.5 * n2);
  float sub2 = vach(r - (rOut - width * 1.22), 64.0) * pow(sin(clamp((u + 0.05) / 0.92, 0.0, 1.0) * PI), 1.3) * (0.4 + 0.6 * n1);

  float energy = body * (0.58 + 0.48 * n2) + ridge * 0.92 + (sub1 + sub2) * 0.52;
  float fade = smoothstep(0.0, 0.06, vAge) * (1.0 - smoothstep(0.52, 1.0, vAge));
  float a = clamp(energy, 0.0, 1.6) * fade * vAlpha;
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(body * 0.45 + ridge * 0.82 + sub1 * 0.3, 0.0, 1.0), 0.95);
  fragColor = vec4(col * a, a);
}
`;

const FS_SONG =
  FS_COMMON +
  `
void main() {
  vec2 p = vUv;
  float r = length(p);
  if (r > 1.0) discard;

  float ang = atan(p.y, p.x);
  float prog = 1.0 - pow(1.0 - clamp(vAge, 0.0, 1.0), 2.6);
  float rad = mix(0.16, 0.92, prog);
  float n = fbm(vec2(ang * 4.5 + vSeed * 13.0, r * 6.0 - uTime * 3.0 * uMotion));
  float streaks = fbm(vec2(ang * 14.0 + vSeed * 7.0, r * 2.5 - vAge * 4.0));

  float d = rad - r;
  // Mép ngoài sắc nét, bên trong mờ có vân tia
  float sharp = vach(d, mix(44.0, 26.0, vAge));
  float inner = smoothstep(0.36, 0.0, d) * smoothstep(-0.012, 0.004, d) * (0.28 + 0.72 * streaks);
  // Vòng sóng phụ chạy theo sau
  float rad2 = max(0.08, rad - 0.14);
  float ring2 = vach(rad2 - r, 52.0) * 0.48 * (1.0 - vAge * 0.7);

  float dissolve = smoothstep(vAge * 0.85 - 0.1, vAge * 0.85 + 0.35, n + 0.45);
  float energy = (sharp * 0.92 + inner * 0.42 + ring2 * 0.75) * dissolve;
  float fade = smoothstep(0.0, 0.05, vAge) * (1.0 - smoothstep(0.45, 1.0, vAge));
  float a = clamp(energy, 0.0, 1.4) * fade * vAlpha * clamp(vP2, 0.5, 1.3);
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(sharp * 0.88 + inner * 0.25, 0.0, 1.0), 0.75);
  fragColor = vec4(col * a, a);
}
`;

const FS_NO =
  FS_COMMON +
  `
void main() {
  vec2 p = vUv;
  float r = length(p);
  if (r > 1.02) discard;

  float ang = atan(p.y, p.x);
  int vr = int(floor(vVar + 0.5));
  float t = uTime * uMotion;
  float grow = mix(0.28, 0.95, 1.0 - pow(1.0 - clamp(vAge, 0.0, 1.0), 2.4));
  float fade = smoothstep(0.0, 0.06, vAge) * (1.0 - smoothstep(0.45, 1.0, vAge));
  float energy = 0.0;
  float core = 0.0;

  if (vr == 3) {
    // BANG: tinh thể nhọn sắc 8 cánh có cạnh phản quang trắng, tách vỡ ra ngoài
    vec2 q = rot2(vSeed * TAU) * p;
    float a8 = atan(q.y, q.x);
    float star = 0.42 + 0.58 * pow(abs(cos(a8 * 4.0)), 2.2);
    float burst = r / max(0.08, grow * star);
    float cell = voronoiEdge(q * 7.2 - normalize(q + 1e-4) * vAge * 2.4 + vSeed * 9.0);
    float facet = smoothstep(0.18, 0.015, cell);
    float shards = smoothstep(1.02, 0.52, burst) * (0.28 + 0.72 * facet);
    float rim = vach(burst - 0.90, 26.0) * 0.82;
    core = exp(-r * 10.5) * (1.0 - vAge * 0.75) * 0.85;
    energy = shards * 0.88 + rim + core;
  } else if (vr == 2) {
    // NUOC: vòng sóng nước văng kèm bọt trắng sắc nét và giọt bắn
    float wave = fbm(vec2(ang * 5.5 + vSeed * 11.0, r * 7.5 - vAge * 5.0));
    float ring = vach(r - grow * 0.80, 24.0) * (0.45 + 0.65 * wave);
    float foam = smoothstep(0.60, 0.82, wave) * smoothstep(grow * 1.04, grow * 0.35, r) * 0.85;
    float drops = smoothstep(0.76, 0.93, vnoise(vec2(ang * 18.0, r * 14.0 - vAge * 8.5 + vSeed * 17.0))) * smoothstep(1.0, 0.35, r) * 0.95;
    core = exp(-r * 9.5) * (1.0 - vAge * 0.85) * 0.65;
    energy = ring * 0.85 + foam + drops + core;
  } else if (vr == 4) {
    // GIO: các sợi xoáy mảnh quay nhanh, sắc như phong nhận
    float swirl = ang + r * 5.2 - t * 9.0 + vSeed * TAU;
    float bands = pow(0.5 + 0.5 * sin(swirl * 4.0), 5.0);
    float n = fbm(vec2(swirl * 2.0, r * 6.5 - vAge * 3.0));
    float shell = smoothstep(grow + 0.04, grow * 0.18, r) * smoothstep(0.08, 0.36, r);
    float blades = bands * shell * (0.45 + 0.75 * n);
    core = exp(-r * 11.0) * (1.0 - vAge * 0.7) * 0.6;
    energy = blades * 1.15 + core;
  } else if (vr == 5) {
    // DAT: mảnh đá vỡ góc cạnh và khe nứt sáng nóng
    vec2 q = rot2(vSeed * TAU) * p;
    float cell = voronoiEdge(q * 6.2 + vSeed * 15.0);
    float crack = smoothstep(0.11, 0.012, cell) * smoothstep(grow, 0.08, r);
    float chunks = smoothstep(0.16, 0.42, cell) * smoothstep(grow * 0.98, grow * 0.42, r) * 0.32;
    float shock = vach(r - grow * 0.86, 26.0) * 0.62;
    core = exp(-r * 9.5) * (1.0 - vAge * 0.75) * 0.65;
    energy = crack * 1.15 + chunks + shock + core;
  } else if (vr == 6) {
    // LOI: cầu điện tím chớp giật kèm 6 tia sét con đổi hình mỗi 40ms
    float st = floor((t + vSeed * 10.0) / 0.04);
    float jag = (vnoise(vec2(r * 10.0, st * 3.7 + floor((ang + PI) * 1.91))) - 0.5) * 0.45;
    float rays = pow(abs(cos((ang + jag) * 3.0 + st * 0.7)), 18.0) * smoothstep(grow * 1.05, 0.06, r);
    float ring = vach(r - grow * 0.76, 28.0) * (0.45 + 0.55 * vnoise(vec2(ang * 8.0, st)));
    core = exp(-r * 9.5) * (1.0 - vAge * 0.7) * 0.9;
    energy = rays * 1.25 + ring * 0.7 + core;
  } else if (vr == 7) {
    // KIM: chữ thập kiếm quang sắc lẹm và vòng ánh kim
    vec2 q = rot2(vSeed * TAU + vAge * 0.8) * p;
    float cross1 = vach(q.x, 36.0) * smoothstep(grow, 0.0, abs(q.y));
    float cross2 = vach(q.y, 36.0) * smoothstep(grow, 0.0, abs(q.x));
    float ring = vach(r - grow * 0.78, 32.0);
    core = exp(-r * 10.5) * (1.0 - vAge * 0.7) * 0.85;
    energy = (cross1 + cross2) * 1.05 + ring * 0.72 + core;
  } else if (vr == 8) {
    // MOC: hoa linh quang nở xoáy theo 5 cánh và đốm sáng
    float swirl = ang + r * 2.6 - vAge * 2.5 + vSeed * TAU;
    float petals = pow(0.5 + 0.5 * cos(swirl * 5.0), 3.0) * smoothstep(grow, 0.12, r);
    float n = fbm(vec2(swirl * 2.4, r * 6.5 - vAge * 3.5));
    core = exp(-r * 10.0) * (1.0 - vAge * 0.7) * 0.72;
    energy = petals * (0.55 + 0.65 * n) * 1.0 + core;
  } else {
    // LUA & MAC_DINH: lửa cuộn vòng ngoài cam-đỏ rõ vân fbm, tia bắn ra, lõi trắng nhỏ không cháy trắng cả quả
    vec2 flow = p / max(0.18, grow) * 3.2 - normalize(p + 1e-4) * (vAge * 2.8 + t * 1.1);
    float n = fbm(flow + vSeed * 17.0);
    float flameRing = smoothstep(grow + 0.01, grow * 0.6, r + (n - 0.5) * 0.42);
    float hollow = smoothstep(0.05, 0.55, r + (1.0 - vAge) * 0.55);
    float streaks = pow(vnoise(vec2(ang * 12.0 + vSeed * 5.0, r * 5.0 - vAge * 7.0)), 3.2) * smoothstep(1.0, 0.28, r);
    float diss = smoothstep(vAge * 0.92 - 0.12, vAge * 0.92 + 0.28, n + (1.0 - r) * 0.35);
    core = exp(-r * 10.0) * (1.0 - vAge * 0.82) * 0.88;
    energy = flameRing * hollow * diss * (0.48 + 0.78 * n) + streaks * 0.72 + core;
  }

  float a = clamp(energy, 0.0, 1.35) * fade * vAlpha * clamp(vP2, 0.5, 1.25);
  if (a < 0.004) discard;
  vec3 col = triColor(clamp(energy * 0.42 + core * 0.82, 0.0, 1.0), 0.78);
  fragColor = vec4(col * a, a);
}
`;

const FS_COT =
  FS_COMMON +
  `
void main() {
  // vUv.y = +1 ở chân đất, -1 ở đỉnh trời
  float h = clamp((0.84 - vUv.y) / 1.76, 0.0, 1.0);
  float ax = abs(vUv.x);
  int vr = int(floor(vVar + 0.5));
  float t = uTime * uMotion;

  float rise = smoothstep(0.0, 0.18, vAge);
  float topCut = smoothstep(rise + 0.08, rise - 0.06, h);
  float fade = smoothstep(0.0, 0.07, vAge) * (1.0 - smoothstep(0.55, 1.0, vAge));

  // Chân cột tỏa sáng hình elip trên mặt đất
  float baseD = length(vec2(vUv.x * 1.15, (vUv.y - 0.78) * 3.8));
  float baseGlow = exp(-baseD * 3.6) * (1.0 - vAge * 0.45);
  float baseRing = exp(-abs(baseD - mix(0.2, 0.85, vAge)) * 18.0) * 0.75;

  float body = 0.0;
  float core = 0.0;

  if (vr == 3 || vr == 5) {
    // BANG / DAT: cụm 3 mũi tinh thể băng hoặc gai đá nhọn góc cạnh sắc nét, có cạnh vát rõ khối
    float s1 = smoothstep(mix(0.46, 0.01, pow(h, 0.85)), mix(0.42, 0.0, pow(h, 0.85)), abs(vUv.x)) * topCut;
    float h2 = clamp(h / 0.72, 0.0, 1.0);
    float s2 = smoothstep(mix(0.32, 0.01, h2), mix(0.28, 0.0, h2), abs(vUv.x - 0.34 + h * 0.16)) * smoothstep(0.75, 0.68, h) * topCut;
    float s3 = smoothstep(mix(0.30, 0.01, h2), mix(0.26, 0.0, h2), abs(vUv.x + 0.32 - h * 0.14)) * smoothstep(0.68, 0.60, h) * topCut;
    float shape = max(s1, max(s2, s3));
    float facet = voronoiEdge(vec2(vUv.x * 6.5, h * 7.5) + vSeed * 11.0);
    float edgeBright = smoothstep(0.18, 0.015, facet);
    float ridge = vach(vUv.x, 32.0) * s1 * 0.65;
    float rim = vach(abs(vUv.x) - mix(0.44, 0.01, pow(h, 0.85)), 40.0) * topCut * 0.78;
    body = shape * (0.34 + 0.68 * edgeBright) + rim;
    core = ridge * (vr == 3 ? 0.9 : 0.45);
  } else if (vr == 6) {
    // LOI: cột sét giật đổi hình mỗi 40ms kèm vòng điện xoáy sắc
    float st = floor((t + vSeed * 10.0) / 0.04);
    float offset = (vnoise(vec2(h * 11.0, st * 4.3)) - 0.5) * 0.24 + (vnoise(vec2(h * 26.0, st * 7.1)) - 0.5) * 0.09;
    float dx = abs(vUv.x - offset);
    core = vach(dx, 36.0) * topCut * 1.15;
    float halo = exp(-dx * 9.5) * topCut * 0.68;
    float rings = pow(0.5 + 0.5 * sin(h * 22.0 - t * 18.0), 7.0) * exp(-ax * 5.0) * topCut * 0.65;
    body = halo + rings;
  } else if (vr == 4) {
    // GIO: lốc xoáy hình phễu trên rộng dưới hẹp
    float width = mix(0.18, 0.68, h);
    float sway = sin(h * 5.0 - t * 7.0 + vSeed * TAU) * 0.08;
    float dx = abs(vUv.x - sway);
    float spiral = pow(0.5 + 0.5 * sin(h * 18.0 + vUv.x * 7.0 - t * 14.0), 3.5);
    body = smoothstep(width + 0.03, width * 0.5, dx) * (0.38 + 0.8 * spiral) * topCut;
    core = exp(-dx * 16.0) * topCut * 0.45;
  } else {
    // LUA, NUOC, MOC, KIM: cột sáng có dải xoáy ốc 3D sắc nét, trục lõi mảnh không cháy bệt
    float n = fbm(vec2(vUv.x * 4.5 + vSeed * 13.0, h * 6.0 - t * 6.0));
    float width = mix(0.42, 0.22, h) * (0.78 + 0.42 * n);
    float spiral = pow(0.5 + 0.5 * sin(h * 18.0 - t * 11.0 + vUv.x * 7.5), 3.4);
    float pillar = smoothstep(width + 0.03, width * 0.5, ax) * topCut;
    core = exp(-ax * 20.0) * topCut * (0.65 + 0.3 * n);
    body = pillar * (0.42 + 0.72 * spiral + 0.32 * n);
  }

  float energy = body + core + baseGlow * 0.62 + baseRing * 0.72;
  // bo mềm mép khung để cột đậm không lộ cạnh hình chữ nhật
  float mep = smoothstep(1.0, 0.84, ax) * smoothstep(1.0, 0.93, abs(vUv.y));
  float a = clamp(energy, 0.0, 1.35) * fade * mep * vAlpha * clamp(vP2, 0.5, 1.25);
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(body * 0.48 + core * 0.85, 0.0, 1.0), 0.82);
  fragColor = vec4(col * a, a);
}
`;

const FS_SET =
  FS_COMMON +
  `
float boltCurve(float u, float seed, float amp) {
  float env = sin(clamp(u, 0.0, 1.0) * PI);
  float n1 = (vnoise(vec2(u * 5.5, seed)) - 0.5) * 2.0;
  float n2 = (vnoise(vec2(u * 14.0, seed + 19.3)) - 0.5) * 1.0;
  float n3 = (vnoise(vec2(u * 32.0, seed + 47.1)) - 0.5) * 0.45;
  return (n1 * 0.56 + n2 * 0.30 + n3 * 0.14) * amp * env;
}

void main() {
  float u = vUv.x * 0.5 + 0.5;
  if (u < 0.0 || u > 1.0) discard;

  // Đổi hình mỗi 40ms
  float stepT = floor((uTime * uMotion + vSeed * 10.0) / 0.04);
  float seed = stepT * 1.73 + vSeed * 53.0;
  float flicker = uMotion > 0.5 ? (0.76 + 0.24 * hash12(vec2(stepT, vSeed))) : 1.0;

  float yMain = boltCurve(u, seed, 0.46);
  float dMain = abs(vUv.y - yMain);

  // Hai nhánh phụ rẽ ra từ thân chính
  float dBr = 9.0;
  if (u > 0.22 && u < 0.82) {
    float bu = (u - 0.22) / 0.60;
    float y0 = boltCurve(0.22, seed, 0.46);
    float y1 = y0 + 0.44 * bu + boltCurve(bu, seed + 31.7, 0.26);
    dBr = min(dBr, abs(vUv.y - y1) * 1.45);
  }
  if (u > 0.42 && u < 0.92) {
    float bu = (u - 0.42) / 0.50;
    float y0 = boltCurve(0.42, seed, 0.46);
    float y2 = y0 - 0.42 * bu + boltCurve(bu, seed + 67.3, 0.24);
    dBr = min(dBr, abs(vUv.y - y2) * 1.55);
  }

  float thick = max(0.6, vP2);
  float core = vach(dMain, 42.0 / thick) * 1.45 + vach(dBr, 46.0 / thick) * 0.85;
  float glow = exp(-dMain * 8.5 / thick) * 0.85 + exp(-dBr * 12.0 / thick) * 0.42;

  float endPin = smoothstep(0.0, 0.05, u) * smoothstep(1.0, 0.95, u);
  float fade = (1.0 - smoothstep(0.35, 1.0, vAge)) * flicker * endPin;
  float energy = core + glow;
  float a = energy * fade * vAlpha;
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(core * 0.78 + glow * 0.35, 0.0, 1.0), 1.55);
  fragColor = vec4(col * a, a);
}
`;

const FS_TIA =
  FS_COMMON +
  `
void main() {
  // vUv.x = -1 ở đuôi, +1 ở đầu mũi nhọn
  float u = vUv.x * 0.5 + 0.5;
  float ay = abs(vUv.y);
  float t = uTime * uMotion;

  // Thân mũi kiếm khí / tia thương: đầu nhọn sắc, đuôi vuốt dài thon
  float tip = smoothstep(1.0, 0.68, u);
  float tail = pow(smoothstep(0.0, 0.74, u), 1.25);
  float halfW = (0.08 + 0.42 * tip * tail) * max(0.5, vP2);

  float flow = fbm(vec2(u * 5.0 - t * 14.0 + vSeed * 11.0, vUv.y * 4.5));
  float body = smoothstep(halfW + 0.015, halfW * 0.5, ay) * smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.92, u);
  float core = exp(-ay * (18.0 / max(0.08, halfW))) * smoothstep(0.08, 0.85, u) * smoothstep(1.0, 0.84, u);

  // Hai vệt phụ mảnh ôm hai bên cánh
  float wing = vach(ay - halfW * 1.15, 42.0) * smoothstep(0.15, 0.72, u) * smoothstep(0.95, 0.65, u) * (0.45 + 0.55 * flow);

  float fade = smoothstep(0.0, 0.06, vAge) * (1.0 - smoothstep(0.45, 1.0, vAge));
  float energy = body * (0.65 + 0.6 * flow) + core * 1.35 + wing * 0.65;
  float a = energy * fade * vAlpha;
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(core * 0.85 + body * 0.45, 0.0, 1.0), 1.35);
  fragColor = vec4(col * a, a);
}
`;

const FS_TRAN =
  FS_COMMON +
  `
// SDF ngôi sao N cánh bằng 2 đa giác xoay ngược nhau
float sdRegPoly(vec2 p, float r, float n) {
  float a = atan(p.y, p.x);
  float seg = TAU / n;
  float d = cos(floor(0.5 + a / seg) * seg - a) * length(p);
  return d - r;
}

void main() {
  float r = length(vUv);
  if (r > 1.0) discard;

  float t = uTime * uMotion;
  // Hiện dần theo góc khi mới mở trận
  float reveal = smoothstep(0.0, 0.24, vAge);
  float rawAng = mod(atan(vUv.y, vUv.x) + TAU, TAU);
  float arcMask = reveal > 0.99 ? 1.0 : smoothstep(reveal * TAU + 0.15, reveal * TAU - 0.08, rawAng);

  // Hai lớp xoay ngược chiều nhau (vP1 điều chỉnh tốc độ: 0.35 cổng khóa, 1.0 chuẩn, >1 khi tích lực)
  float spd = max(0.25, vP1);
  vec2 p1 = rot2(t * 0.45 * spd + vSeed * TAU) * vUv;
  vec2 p2 = rot2(-t * 0.35 * spd + vSeed * TAU) * vUv;

  // Vòng tròn đồng tâm sắc nét
  float cOut = vach(r - 0.92, 58.0);
  float cMid = vach(r - 0.78, 64.0);
  float cIn  = vach(r - 0.46, 56.0);
  float cCore = vach(r - 0.18, 52.0);

  // Đa giác sao 6 cánh lồng trong vòng giữa
  float tri1 = vach(sdRegPoly(p1, 0.56, 3.0), 52.0) * smoothstep(0.80, 0.72, r);
  float tri2 = vach(sdRegPoly(rot2(PI) * p1, 0.56, 3.0), 52.0) * smoothstep(0.80, 0.72, r);
  float star = max(tri1, tri2);

  // Tám quẻ Bát Quái ở vành r trong [0.54, 0.72]
  float ang2 = mod(atan(p2.y, p2.x) + TAU, TAU);
  float sector = floor(ang2 / (TAU / 8.0));
  float locA = abs(fract(ang2 / (TAU / 8.0)) - 0.5);
  float bagua = 0.0;
  if (r > 0.52 && r < 0.74 && locA < 0.32) {
    float idx = floor((r - 0.54) / 0.068);
    float barD = abs(fract((r - 0.54) / 0.068) - 0.5);
    if (idx >= 0.0 && idx < 3.0 && barD < 0.24) {
      // Quẻ âm (đứt giữa) hay dương (liền) theo bit của chỉ số quẻ
      float bit = mod(floor(sector / pow(2.0, idx)), 2.0);
      if (bit > 0.5 || locA > 0.075) {
        bagua = 0.95;
      }
    }
  }

  // Vành chữ triện giả nét gãy ở r trong [0.80, 0.90]
  float ang1 = mod(atan(p1.y, p1.x) + TAU, TAU);
  float glyph = 0.0;
  if (r > 0.80 && r < 0.90) {
    float cell = floor(ang1 / (TAU / 24.0));
    float gx = fract(ang1 / (TAU / 24.0)) - 0.5;
    float gy = (r - 0.85) / 0.05;
    float h = hash12(vec2(cell, floor(vSeed * 31.0)));
    float vbar = smoothstep(0.11, 0.03, abs(gx - (h - 0.5) * 0.35)) * smoothstep(0.85, 0.65, abs(gy));
    float hbar = smoothstep(0.24, 0.08, abs(gy - (fract(h * 7.3) - 0.5) * 0.9)) * smoothstep(0.38, 0.25, abs(gx));
    glyph = max(vbar, hbar) * 0.82;
  }

  // Nền linh quang cực mảnh để thấy rõ mặt đất và không cháy tâm trận
  float floorGlow = smoothstep(0.95, 0.2, r) * 0.05;
  float lines = cOut * 0.95 + cMid * 0.72 + cIn * 0.75 + cCore * 0.55 + star * 0.78 + bagua * 0.76 + glyph * 0.62;
  float fade = smoothstep(0.0, 0.08, vAge) * (1.0 - smoothstep(0.72, 1.0, vAge));
  float pulse = 0.9 + 0.1 * sin(t * 6.0 + vSeed * 9.0);
  float energy = clamp(lines * pulse + floorGlow, 0.0, 1.15) * arcMask;
  float a = energy * fade * vAlpha;
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(lines * 0.58, 0.0, 1.0), 0.55);
  fragColor = vec4(col * a, a);
}
`;

const FS_CAU =
  FS_COMMON +
  `
void main() {
  // Đầu cầu nằm ở x = +0.42, đuôi kéo dài về x = -1.0
  float t = uTime * uMotion;
  vec2 headP = (vUv - vec2(0.42, 0.0)) * vec2(1.85, 1.85);
  float r = length(headP);

  // Vỏ cầu cuộn theo fbm + lõi trắng sáng rực
  float ang = atan(headP.y, headP.x);
  float swirl = fbm(vec2(ang * 2.2 - t * 6.0, r * 4.5 - t * 4.0) + vSeed * 13.0);
  float core = exp(-r * 4.2) * 1.45;
  float shell = smoothstep(0.84, 0.5, r + (swirl - 0.5) * 0.32) * (0.55 + 0.65 * swirl);
  float halo = exp(-abs(r - 0.64) * 14.0) * 0.55;

  // Đuôi năng lượng vuốt nhọn về sau
  float tailU = clamp((0.42 - vUv.x) / 1.42, 0.0, 1.0);
  float tailW = mix(0.36, 0.02, pow(tailU, 0.85));
  float wave = sin(tailU * 9.0 - t * 18.0 + vSeed * TAU) * 0.055 * tailU;
  float tn = fbm(vec2(tailU * 5.0 - t * 11.0, vUv.y * 5.0 + vSeed * 7.0));
  float tail = smoothstep(tailW + 0.02, tailW * 0.4, abs(vUv.y - wave)) * smoothstep(0.0, 0.14, tailU) * (1.0 - tailU) * (0.5 + 0.7 * tn);

  float energy = core + shell * 0.85 + halo + tail * 0.95;
  float a = energy * vAlpha;
  if (a < 0.004) discard;

  vec3 col = triColor(clamp(core * 0.72 + shell * 0.35 + tail * 0.28, 0.0, 1.0), 1.3);
  fragColor = vec4(col * a, a);
}
`;

const FS_KHOI =
  FS_COMMON +
  `
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;

  // Biến thể 9: đĩa tối nhẹ nền quanh tâm nổ lớn cho nổi bật
  if (vVar > 8.5) {
    float d = smoothstep(1.0, 0.12, r);
    float fade = smoothstep(0.0, 0.08, vAge) * (1.0 - smoothstep(0.45, 1.0, vAge));
    float a = d * d * fade * vAlpha;
    if (a < 0.004) discard;
    fragColor = vec4(0.0, 0.0, 0.0, a);
    return;
  }

  float t = uTime * uMotion;
  vec2 p = rot2(vSeed * TAU + vAge * 0.45) * vUv;
  float n = fbm(p * 3.2 + vec2(vSeed * 11.0, -vAge * 1.4 - t * 0.3));
  float mask = smoothstep(0.96, 0.22, r + (n - 0.5) * 0.42);
  float diss = smoothstep(vAge * 0.9 - 0.15, vAge * 0.9 + 0.35, n + 0.28);
  float fade = smoothstep(0.0, 0.14, vAge) * (1.0 - smoothstep(0.55, 1.0, vAge));
  float a = mask * diss * fade * vAlpha;
  if (a < 0.004) discard;

  // Khói / bụi vẽ đè premultiplied alpha
  vec3 col = mix(vC2, vC1, smoothstep(0.25, 0.8, n));
  fragColor = vec4(col * a, a);
}
`;

const FS_ANH =
  FS_COMMON +
  `
uniform sampler2D uSheet;

uniform float uPass; // 0: thân tranh vẽ đặc, 1: phần sáng cộng lên trên

void main() {
  vec2 p = vUv;
  float t = uTime * uMotion;

  // Lay động nhẹ theo noise fbm cho hư ảnh sống động, đủ nhỏ để nét vẽ không bị méo
  float sway = (fbm(p * 2.2 + vec2(t * 1.2, -t * 1.6) + vSeed * 9.0) - 0.5) * 0.03 * uMotion;
  vec2 q = p + vec2(sway, sway * 0.7);
  if (abs(q.x) > 0.98 || abs(q.y) > 0.98) discard;

  // Lấy đúng ô trong lưới ba cột
  float cell = floor(vVar + 0.5);
  vec2 o = vec2(mod(cell, 3.0), floor(cell / 3.0));
  vec2 luoi = vec2(3.0, ${HANG_ANH}.0);
  // Lề an toàn tránh rò sang ô kề
  vec2 uv = (o + mix(vec2(0.015), vec2(0.985), q * 0.5 + 0.5)) / luoi;

  // Làm nét: cộng lại phần chênh giữa điểm ảnh và bốn điểm quanh nó
  vec2 tx = max(1.0 / vec2(textureSize(uSheet, 0)), fwidth(uv) * 0.75);
  vec3 tex = texture(uSheet, uv).rgb;
  vec3 quanh = (texture(uSheet, uv + vec2(tx.x, 0.0)).rgb + texture(uSheet, uv - vec2(tx.x, 0.0)).rgb +
                texture(uSheet, uv + vec2(0.0, tx.y)).rgb + texture(uSheet, uv - vec2(0.0, tx.y)).rgb) * 0.25;
  tex = clamp(tex + (tex - quanh) * 0.6, 0.0, 1.0);
  // Khử nền đen dư; càng ra rìa càng khử mạnh để ánh mờ quanh hình không lộ ra ô vuông, nét sáng vẫn còn
  float khu = 0.025 + 0.36 * smoothstep(0.5, 1.1, length(p));
  tex = max(tex - vec3(khu), vec3(0.0));
  float lum = max(tex.r, max(tex.g, tex.b));
  // Bóng hình lấp cả nét tối nằm trong thân (lấy từ mức mip nhỏ), để cảnh sau không lọt qua kẽ
  vec3 nho = textureLod(uSheet, uv, 2.5).rgb;
  float than = max(lum, (max(nho.r, max(nho.g, nho.b)) - khu) * 0.85);
  if (than < 0.015) discard;

  // Mép tan rã dissolve lúc mở và lúc kết thúc
  float n = fbm(p * 4.5 + vSeed * 15.0 + vec2(0.0, -t * 1.4));
  float inMask = smoothstep(0.0, 0.16, vAge);
  float outDiss = smoothstep(vAge * 1.05 - 0.35, vAge * 1.05 + 0.15, n + than * 0.55);
  float fade = inMask * mix(1.0, outDiss, smoothstep(0.50, 1.0, vAge));

  // Bo mềm 4 cạnh của quad, hỗ trợ làm mờ dần phần đáy khi cần (catDuoi gói trong phần nguyên của vP1)
  float catDuoi = floor(vP1) * 0.01;
  float nhuom = fract(vP1);
  float edge = smoothstep(1.0, 0.82, max(abs(p.x), abs(p.y)));
  float duoiMask = catDuoi > 0.005 ? smoothstep(1.0 - catDuoi, 1.0 - catDuoi - 0.28, p.y) : 1.0;
  vec3 vivid = pow(tex, vec3(0.94)) * 1.16;
  vec3 tinted = mix(vivid, triColor(clamp(lum * 1.05, 0.0, 1.0), 0.25) * (0.3 + lum * 0.9), clamp(nhuom, 0.0, 0.65));
  float k = fade * edge * duoiMask * clamp(vAlpha, 0.0, 1.0);

  if (uPass < 0.5) {
    float a = smoothstep(0.10, 0.42, than) * 0.94 * k;
    if (a < 0.004) discard;
    // Nén đỉnh sáng theo cả ba kênh rồi tăng sắc, để chỗ sáng giữ màu hệ chứ không ngả trắng
    float dinhSang = max(tinted.r, max(tinted.g, tinted.b));
    vec3 c = tinted * (1.0 / (1.0 + 0.28 * dinhSang * dinhSang));
    c = clamp(mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.35), 0.0, 1.0);
    fragColor = vec4(c * a, a);
    return;
  }
  // Phần mờ quanh hình và đỉnh sáng: chỉ cộng nhẹ, để thân tranh vẫn là thứ mắt nhìn thấy
  float ngoai = 1.0 - smoothstep(0.10, 0.42, than);
  float dinh = smoothstep(0.72, 1.0, lum) * (0.22 + max(0.0, vP2) * 0.2);
  vec3 col = tinted * (ngoai * 0.8 + dinh) * k;
  float a = lum * k;
  if (a < 0.004) discard;
  fragColor = vec4(col, a);
}
`;

export const SHADER_PHAN_TU: Record<KieuPhanTu, string> = {
  [KieuPhanTu.CHEM]: FS_CHEM,
  [KieuPhanTu.SONG]: FS_SONG,
  [KieuPhanTu.NO]: FS_NO,
  [KieuPhanTu.COT]: FS_COT,
  [KieuPhanTu.SET]: FS_SET,
  [KieuPhanTu.TIA]: FS_TIA,
  [KieuPhanTu.TRAN]: FS_TRAN,
  [KieuPhanTu.CAU]: FS_CAU,
  [KieuPhanTu.KHOI]: FS_KHOI,
  [KieuPhanTu.ANH]: FS_ANH,
  [KieuPhanTu.HINH]: FS_HINH,
};
