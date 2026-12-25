// Hệ hạt WebGL2 riêng (mảng Float32Array vòng tối đa 3000 hạt) cho lửa, tia, băng, nước, lá, bụi và sét con.
import { LoaiHat, PART_FLOATS } from './loai';
import { layMau, netRand, netRange } from './mau';
import type { KhungNhin } from './toa-do';
import { worldLenToPx, worldToScreenPx } from './toa-do';

export const MAX_HAT = 3000;

export const VS_HAT = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuad;
layout(location = 1) in vec4 aPosVel;  // px, py, vxPx, vyPx
layout(location = 2) in vec4 aProp;    // sizePx, age, alpha, kind
layout(location = 3) in vec4 aCol;     // r, g, b, seed

uniform vec2 uScreen;

out vec2 vUv;
out float vAge;
out float vAlpha;
out float vKind;
out vec3 vCol;
out float vSeed;

void main() {
  vUv = aQuad;
  vAge = aProp.y;
  vAlpha = aProp.z;
  vKind = aProp.w;
  vCol = aCol.rgb;
  vSeed = aCol.a;

  float sz = aProp.x * (1.0 - vAge * 0.45);
  vec2 vel = aPosVel.zw;
  float spd = length(vel);
  int k = int(floor(vKind + 0.5));

  vec2 local;
  if (k == 1 || k == 6) {
    // TIA_LUA và SET_CON: kéo dài dọc theo hướng vận tốc
    float stretch = clamp(1.4 + spd * 0.008, 1.4, 5.2);
    float ang = spd > 1.0 ? atan(vel.y, vel.x) : vSeed * 6.28318;
    float c = cos(ang);
    float s = sin(ang);
    vec2 stretched = vec2(aQuad.x * sz * stretch, aQuad.y * sz * 0.55);
    local = vec2(stretched.x * c - stretched.y * s, stretched.x * s + stretched.y * c);
  } else if (k == 2 || k == 4) {
    // MANH_BANG và LA: xoay theo thời gian
    float ang = vSeed * 6.28318 + vAge * (k == 4 ? 7.0 : 4.5);
    float c = cos(ang);
    float s = sin(ang);
    vec2 shp = k == 4 ? vec2(aQuad.x * sz * 1.45, aQuad.y * sz * 0.75) : vec2(aQuad.x * sz * 1.25, aQuad.y * sz * 0.72);
    local = vec2(shp.x * c - shp.y * s, shp.x * s + shp.y * c);
  } else {
    local = aQuad * sz;
  }

  vec2 pos = aPosVel.xy + local;
  vec2 ndc = vec2((pos.x / uScreen.x) * 2.0 - 1.0, 1.0 - (pos.y / uScreen.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const FS_HAT = `#version 300 es
precision highp float;

in vec2 vUv;
in float vAge;
in float vAlpha;
in float vKind;
in vec3 vCol;
in float vSeed;

out vec4 fragColor;

void main() {
  int k = int(floor(vKind + 0.5));
  float fade = smoothstep(0.0, 0.08, vAge) * (1.0 - smoothstep(0.45, 1.0, vAge));
  float m = 0.0;
  float core = 0.0;

  if (k == 1) {
    // TIA_LUA: vệt sáng nhọn hai đầu
    float d = length(vec2(vUv.x * 0.9, vUv.y * 1.35));
    m = smoothstep(1.0, 0.08, d);
    core = smoothstep(0.52, 0.0, d);
  } else if (k == 2) {
    // MANH_BANG: tinh thể hình thoi nhọn có cạnh sáng
    float d = abs(vUv.x) + abs(vUv.y);
    m = smoothstep(1.0, 0.72, d);
    core = smoothstep(0.45, 0.0, d) + smoothstep(0.18, 0.0, abs(d - 0.78)) * 0.7;
  } else if (k == 3) {
    // GIOT_NUOC: giọt tròn có đốm phản quang trắng
    float d = length(vUv);
    m = smoothstep(1.0, 0.35, d);
    core = smoothstep(0.42, 0.0, length(vUv - vec2(-0.22, -0.22)));
  } else if (k == 4) {
    // LA: hình chiếc lá thon hai đầu
    float d = length(vec2(vUv.x, vUv.y * 1.4 + abs(vUv.x) * 0.45));
    m = smoothstep(0.95, 0.45, d);
    core = smoothstep(0.2, 0.0, abs(vUv.y)) * m * 0.45;
  } else if (k == 5) {
    // BUI_DA: hạt bụi/đá mềm vẽ đè premultiplied
    float d = length(vUv);
    m = smoothstep(1.0, 0.25, d);
    float a = m * fade * vAlpha;
    if (a < 0.005) discard;
    fragColor = vec4(vCol * a, a);
    return;
  } else if (k == 6) {
    // SET_CON: tia sét con gãy khúc
    float jag = sin(vUv.x * 9.0 + vSeed * 25.0) * 0.28;
    float d = abs(vUv.y - jag);
    m = exp(-d * 7.5) * smoothstep(1.0, 0.65, abs(vUv.x));
    core = exp(-d * 22.0) * smoothstep(1.0, 0.65, abs(vUv.x));
  } else {
    // DOM: đốm lửa tròn rực lõi
    float d = length(vUv);
    m = exp(-d * d * 4.2) * smoothstep(1.0, 0.7, d);
    core = exp(-d * d * 12.0);
  }

  float a = m * fade * vAlpha;
  if (a < 0.005) discard;
  vec3 col = mix(vCol, vec3(1.0, 0.99, 0.94), clamp(core * 0.75, 0.0, 1.0)) * (1.0 + core * 0.85);
  fragColor = vec4(col * a, a);
}
`;

export interface ThamSoHat {
  x: number;
  y: number;
  z?: number;
  el?: string;
  loai?: LoaiHat;
  soLuong?: number;
  tocDo?: number;
  co?: number;
  doi?: number;
  bayLen?: number;
  trongLuc?: number;
  alpha?: number;
  goc?: number;
  xoe?: number;
}

/** Bể hạt vòng cố định 3000 phần tử, không cấp phát bộ nhớ khi chạy */
export class BeHat {
  // Mảng phẳng ở CPU: [x, y, z, vx, vy, vz, age, life, size, alpha, kind, r, g, b, grav, seed]
  private static readonly STRIDE = 16;
  private readonly data = new Float32Array(MAX_HAT * BeHat.STRIDE);
  private writeIdx = 0;
  private aliveCount = 0;

  // Hai bộ đệm xuất ra GPU mỗi khung: phát sáng (additive) và đặc/bụi (premultiplied)
  readonly addBuf = new Float32Array(MAX_HAT * PART_FLOATS);
  readonly solidBuf = new Float32Array(MAX_HAT * PART_FLOATS);
  addCount = 0;
  solidCount = 0;

  conSong(): number {
    return this.aliveCount;
  }

  xoaHet(): void {
    const S = BeHat.STRIDE;
    for (let i = 0; i < MAX_HAT; i++) {
      this.data[i * S + 7] = 0;
    }
    this.aliveCount = 0;
    this.addCount = 0;
    this.solidCount = 0;
  }

  sinh(o: ThamSoHat, mo = 1): void {
    const n = Math.min(48, Math.max(1, o.soLuong ?? 8));
    const pal = layMau(o.el);
    const kind = o.loai ?? LoaiHat.DOM;
    const speed = o.tocDo ?? 95;
    const baseSize = o.co ?? 4.2;
    const baseLife = o.doi ?? 0.42;
    const up = o.bayLen ?? 35;
    const grav = o.trongLuc ?? 140;
    const baseAlpha = (o.alpha ?? 0.92) * mo;
    const hasDir = o.goc !== undefined;
    const spread = o.xoe ?? 0.7;
    const S = BeHat.STRIDE;

    for (let i = 0; i < n; i++) {
      const idx = this.writeIdx * S;
      this.writeIdx = (this.writeIdx + 1) % MAX_HAT;

      const ang = hasDir ? o.goc! + netRange(-spread, spread) : netRand() * Math.PI * 2;
      const spd = speed * netRange(0.42, 1.28);
      const col = i % 3 === 0 ? pal.loi : pal.sang;

      this.data[idx] = o.x + netRange(-4, 4);
      this.data[idx + 1] = o.y + netRange(-3, 3);
      this.data[idx + 2] = (o.z ?? 0) + netRange(0, 6);
      this.data[idx + 3] = Math.cos(ang) * spd;
      this.data[idx + 4] = Math.sin(ang) * spd * 0.75;
      this.data[idx + 5] = up * netRange(0.4, 1.35);
      this.data[idx + 6] = 0;
      this.data[idx + 7] = baseLife * netRange(0.65, 1.35);
      this.data[idx + 8] = baseSize * netRange(0.65, 1.35);
      this.data[idx + 9] = baseAlpha;
      this.data[idx + 10] = kind;
      this.data[idx + 11] = col[0];
      this.data[idx + 12] = col[1];
      this.data[idx + 13] = col[2];
      this.data[idx + 14] = grav;
      this.data[idx + 15] = netRand();
    }
    this.aliveCount = Math.min(MAX_HAT, this.aliveCount + n);
  }

  /** Cập nhật vật lý nhẹ và đóng gói các hạt trong màn hình vào bộ đệm GPU */
  capNhat(dt: number, vp: KhungNhin): void {
    const S = BeHat.STRIDE;
    const drag = Math.pow(0.28, dt);
    let alive = 0;
    let aCnt = 0;
    let sCnt = 0;
    const margin = 48;
    const sw = vp.screenW;
    const sh = vp.screenH;

    for (let i = 0; i < MAX_HAT; i++) {
      const idx = i * S;
      const life = this.data[idx + 7];
      if (life <= 0) {
        continue;
      }
      const age = this.data[idx + 6] + dt;
      if (age >= life) {
        this.data[idx + 7] = 0;
        continue;
      }
      alive++;
      this.data[idx + 6] = age;

      const vx = this.data[idx + 3] * drag;
      const vy = this.data[idx + 4] * drag;
      const vz = this.data[idx + 5] - this.data[idx + 14] * dt;
      const x = this.data[idx] + vx * dt;
      const y = this.data[idx + 1] + vy * dt;
      let z = this.data[idx + 2] + vz * dt;
      if (z < 0) {
        z = 0;
      }
      this.data[idx] = x;
      this.data[idx + 1] = y;
      this.data[idx + 2] = z;
      this.data[idx + 3] = vx;
      this.data[idx + 4] = vy;
      this.data[idx + 5] = z === 0 && vz < 0 ? -vz * 0.25 : vz;

      const pt = worldToScreenPx(x, y, z * vp.unit, vp);
      if (pt.x < -margin || pt.x > sw + margin || pt.y < -margin || pt.y > sh + margin) {
        continue;
      }
      const kind = this.data[idx + 10];
      const isSolid = kind === LoaiHat.BUI_DA;
      const out = isSolid ? this.solidBuf : this.addBuf;
      const base = (isSolid ? sCnt++ : aCnt++) * PART_FLOATS;

      out[base] = pt.x;
      out[base + 1] = pt.y;
      out[base + 2] = vx * vp.unit * vp.zoom;
      out[base + 3] = (vy - vz) * vp.unit * vp.zoom;
      out[base + 4] = Math.max(2.2, worldLenToPx(this.data[idx + 8], vp) * 0.45);
      out[base + 5] = age / life;
      out[base + 6] = this.data[idx + 9];
      out[base + 7] = kind;
      out[base + 8] = this.data[idx + 11];
      out[base + 9] = this.data[idx + 12];
      out[base + 10] = this.data[idx + 13];
      out[base + 11] = this.data[idx + 15];
    }

    this.aliveCount = alive;
    this.addCount = aCnt;
    this.solidCount = sCnt;
  }
}
