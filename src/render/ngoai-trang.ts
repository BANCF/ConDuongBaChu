// Vẽ hào quang và vết chân ngoại trang (T42, docs/47). Hình nhỏ nằm trong atlas (nt/...), đi quanh nhân vật bằng toán đơn giản, không nặng máy.
import { shownNt } from '../core/ngoai-trang';
import { TAU } from '../core/math';
import { game } from '../core/state';
import type { Hero } from '../types';
import { DEPTH_TOP, drawSprite, gfx } from './view';

/** Mấy hình nhỏ bay thành vòng quanh người; hình nằm phía sau thì mờ hơn chút */
function orbit(
  p: Hero,
  z0: number,
  n: number,
  r: number,
  speed: number,
  put: (a: number, i: number) => [string, number, number],
) {
  const T = game.t;
  for (let i = 0; i < n; i++) {
    const a = T * speed + (i * TAU) / n;
    const [f, high, turn] = put(a, i);
    drawSprite(f, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.45, { z: high + z0, r: turn, a: Math.sin(a) < 0 ? 0.7 : 1 });
  }
}

const HAO: Record<string, (p: Hero, z: number) => void> = {
  hao_kiem_anh: (p, z) => orbit(p, z, 6, 21, 1.5, (a, i) => ['nt/kiem', 24 + Math.sin(game.t * 2.2 + i) * 3, Math.cos(a) * 0.35]),
  hao_tuyet_vu: (p, z) =>
    orbit(p, z, 5, 20, 0.7, (_, i) => ['nt/tuyet', 14 + i * 7 + Math.sin(game.t * 1.6 + i * 2) * 4, game.t * 0.8 + i]),
  hao_lua_xanh: (p, z) =>
    orbit(p, z, 4, 20, 0.9, (_, i) => [`nt/lua/${Math.floor(game.t * 9 + i) % 3}`, 26 + Math.sin(game.t * 2 + i * 1.7) * 5, 0]),
  hao_vong_sao: (p, z) => orbit(p, z, 9, 22, -1.2, (a, i) => ['nt/sao', 22 + Math.sin(a + 0.6) * 13, i + game.t]),
  hao_dai_sen: (p) => {
    const k = 1 + Math.sin(game.t * 2.2) * 0.04;
    drawSprite('nt/sen', p.x, p.y, { s: k, a: 0.86, d: 20 });
    gfx.glow(p.x, p.y - 2, 26, '#ffd98a', 0.16);
  },
  hao_trang_long: (p, z) => {
    const up = 40 + z + Math.sin(game.t * 1.3) * 2;
    gfx.glow(p.x, p.y - 2, 30, '#cfc4ff', 0.22, up - 4);
    // lùi một chút theo chiều sâu nên luôn nằm sau lưng người
    drawSprite('nt/trang', p.x, p.y - 1.5, { z: up, a: 0.92 });
    for (let i = 0; i < 3; i++) {
      const a = game.t * 0.9 + (i * TAU) / 3;
      drawSprite('nt/sao', p.x + Math.cos(a) * 17, p.y - 1, {
        z: up + Math.sin(a) * 9,
        s: 0.7,
        r: a,
        a: 0.5 + 0.4 * Math.sin(game.t * 3 + i * 2),
      });
    }
  },
};
/** Món phát sáng thì soi ra xung quanh chút ít, đi đêm cho đẹp */
const LIGHT: Record<string, [string, number]> = {
  hao_kiem_anh: ['#bfe4ff', 0.35],
  hao_dai_sen: ['#ffd98a', 0.5],
  hao_lua_xanh: ['#5fd0ff', 0.55],
  hao_vong_sao: ['#c9b2ff', 0.4],
  hao_trang_long: ['#e6dcff', 0.7],
  lung_canh_diep: ['#7ecff4', 0.4],
  lung_den_long: ['#ffb45a', 0.8],
};

export function drawHalo(p: Hero, z: number): void {
  if (p.dead || p.form > 0) {
    return;
  }
  const id = shownNt('hao');
  if (id) {
    HAO[id]?.(p, z);
  }
  for (const k of [id, shownNt('lung')]) {
    const l = k && LIGHT[k];
    if (l) {
      gfx.light(p.x, p.y - 14, 60, l[0], l[1]);
    }
  }
}

// ===== Vết chân =====

interface Step {
  x: number;
  y: number;
  t: number;
  id: string;
  /** số riêng để mỗi vết xoay, trôi một kiểu */
  k: number;
}
const LIFE = 1.5;
const GAP = 13;
const MAX = 14;
const steps: Step[] = [];
let last = { x: 0, y: 0 };
let side = 1;

const DRAW: Record<string, (s: Step, u: number) => void> = {
  // bay lên khỏi đất, xoay rồi rơi
  buoc_canh_dao: (s, u) => leaf(s, u, 'nt/canh_dao/'),
  buoc_la_truc: (s, u) => leaf(s, u, 'nt/la_truc/'),
  buoc_vet_tuyet: (s, u) => void drawSprite('nt/vet_tuyet', s.x, s.y, { a: 0.95 * (1 - u ** 3), d: 19 }),
  buoc_muc_loang: (s, u) =>
    void drawSprite('nt/muc', s.x, s.y, { a: 0.8 * (1 - u ** 2), s: 0.6 + Math.min(1, u * 5) * 0.55, fx: s.k > 0.5, d: 19 }),
  buoc_vet_sen: (s, u) =>
    void drawSprite('nt/sen_nho', s.x, s.y, {
      a: 0.95 * (1 - u ** 3),
      s: Math.min(1, u * 6) * (1 + 0.12 * Math.sin(u * 9)),
      d: 20,
    }),
  buoc_dom_lua: (s, u) => {
    for (let i = 0; i < 2; i++) {
      const w = s.k * 9 + i * 2.4;
      drawSprite('nt/dom_lua', s.x + Math.sin(w + u * 4) * 6, s.y, { z: u * (16 + i * 9), a: 1 - u, d: DEPTH_TOP + 20 });
    }
  },
};

function leaf(s: Step, u: number, f: string) {
  for (let i = 0; i < 2; i++) {
    const w = s.k * 11 + i * 3;
    drawSprite(f + ((i + Math.floor(u * 6)) % 2), s.x + Math.sin(w + u * 5) * (5 + u * 7), s.y + i * 3, {
      z: Math.sin(Math.min(1, u * 1.25) * Math.PI) * (13 + i * 5),
      r: w + u * 5,
      a: 1 - u ** 4,
      d: i ? undefined : 20,
    });
  }
}

/** Gọi mỗi khung: thêm vết mới theo quãng đường đi, vẽ mấy vết còn lại */
export function drawSteps(p: Hero, dt: number): void {
  const id = shownNt('buoc');
  const gone = Math.hypot(p.x - last.x, p.y - last.y);
  if (gone > 90) {
    // sang khu khác hoặc dịch chuyển
    last = { x: p.x, y: p.y };
    steps.length = 0;
  } else if (id && gone > GAP && !p.dead && p.form <= 0) {
    const a = Math.atan2(p.y - last.y, p.x - last.x) + (side * Math.PI) / 2;
    steps.push({ x: p.x + Math.cos(a) * 3.5, y: p.y + Math.sin(a) * 2.5, t: 0, id, k: (steps.length * 0.37 + p.x * 0.013) % 1 });
    last = { x: p.x, y: p.y };
    side = -side;
    if (steps.length > MAX) {
      steps.shift();
    }
  }
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i];
    s.t += dt;
    if (s.t >= LIFE) {
      steps.splice(i, 1);
    } else {
      DRAW[s.id]?.(s, s.t / LIFE);
    }
  }
}

/** Hình minh họa trong tủ ngoại trang: mấy khung atlas đại diện cho một hào quang hoặc vết chân */
export const NT_ART: Record<string, string> = {
  hao_kiem_anh: 'nt/kiem',
  hao_dai_sen: 'nt/sen',
  hao_tuyet_vu: 'nt/tuyet',
  hao_lua_xanh: 'nt/lua/1',
  hao_vong_sao: 'nt/sao',
  hao_trang_long: 'nt/trang',
  buoc_canh_dao: 'nt/canh_dao/0',
  buoc_vet_tuyet: 'nt/vet_tuyet',
  buoc_muc_loang: 'nt/muc',
  buoc_la_truc: 'nt/la_truc/0',
  buoc_dom_lua: 'nt/dom_lua',
  buoc_vet_sen: 'nt/sen_nho',
};
