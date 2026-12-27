// Trạng thái một lượt bí cảnh và việc gọi quái ra (T28): khung lượt, luật riêng, trùm và phần vẽ cùng đọc ở đây.
import { SECRET_EXP_MUL, type SecretDef, type SecretSpawn } from '../data/bi-canh';
import type { Foe, Point } from '../types';
import { spawnFoe } from './foes';
import { TAU, rand } from './math';
import { trieuTheo } from './linh-trieu';
import { game } from './state';
import { world } from './world';

export type SecretPhase = 'nghi' | 'danh' | 'tru' | 'thang' | 'thua';

/** Bọt khí ở Thận Lâu Hải Cung */
export interface Bubble extends Point {
  t: number;
  l: number;
}

/** Một khe lửa đang báo hoặc đang phun ở Hỏa Linh Hạp */
export interface FireVent {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** giây đã trôi từ lúc hiện vạch báo, và đã đốt trúng người chưa */
  t: number;
  hit: boolean;
  zone: number;
}

export interface SecretRun {
  def: SecretDef;
  /** giây còn lại */
  t: number;
  /** đợt đang đánh, 0 tới số đợt; bằng số đợt là tới trùm */
  wave: number;
  phase: SecretPhase;
  /** đếm ngược nghỉ giữa hai đợt, hoặc đếm ngược tự đưa ra sau khi xong */
  wait: number;
  chestOpen: boolean;
  /** lần này có dùng lệnh không (vào thẳng bằng lệnh thử thì không ghi kỷ lục) */
  paid: boolean;
  /** kiếm bia đã dựng, các bia còn đứng, số bia đã phá */
  stelesUp: boolean;
  steles: Foe[];
  broken: number;
  /** Vạn Đằng: quả nào hái rồi, cửa dây leo mở chưa */
  qua: boolean[];
  cuaMo: boolean;
  /** Huyết Nguyệt: phút thứ mấy (0, 1, 2), giây tới lượt quái kế */
  trang: number;
  moi: number;
  /** Sa Táng: hố còn lặng mấy giây, từng phiến đá còn nghỉ mấy giây */
  tat: number;
  phien: number[];
  /** Hỏa Linh Hạp: giây tới nhịp phun kế, các khe đang báo hoặc đang phun */
  nhip: number;
  khe: FireVent[];
  /** Thận Lâu: bọt khí đang nổi, giây tới bọt kế */
  bot: Bubble[];
  botT: number;
}

let run: SecretRun | null = null;

export const secretRun = (): SecretRun | null => run;
export const setSecretRun = (r: SecretRun | null) => {
  run = r;
};

export function newRun(def: SecretDef, paid: boolean): SecretRun {
  return {
    def,
    t: def.timeSec,
    wave: 0,
    phase: 'nghi',
    wait: 1.2,
    chestOpen: false,
    paid,
    stelesUp: false,
    steles: [],
    broken: 0,
    qua: [],
    cuaMo: false,
    trang: 0,
    moi: 0,
    tat: 0,
    phien: [],
    nhip: 4,
    khe: [],
    bot: [],
    botT: 1,
  };
}

/** Quái của bí cảnh còn đứng */
export const secretFoes = () => game.foes.filter((e) => e.secret && !e.dead && e.hp > 0);

const openAt = (x: number, y: number) =>
  !(world.block && world.wet?.(x, y)) &&
  !(world.obs ?? []).some((q) => Math.abs(q.x - x) < q.r + 10 && Math.hypot(q.x - x, q.y - y) < q.r + 10);

/** near: gọi quanh một điểm (kiếm bia vừa vỡ, quả vừa hái) thay cho các điểm hiện sẵn. Trả về các con vừa gọi. */
export function spawnGroup(def: SecretDef, g: SecretSpawn, boss = false, near?: Point): Foe[] {
  const pts = def.spawnPts;
  const out: Foe[] = [];
  for (let i = 0; i < g.n; i++) {
    const q = (i / g.n) * TAU + rand(0.4);
    let [x, y] = boss
      ? (def.bossAt ?? [480, 330])
      : near
        ? [near.x + Math.cos(q) * 70, near.y + Math.sin(q) * 50]
        : pts[(i + Math.floor(rand(pts.length))) % pts.length];
    x += rand(-18, 18);
    y += rand(-12, 12);
    // rơi trúng vách hay cột thì lùi dần về tâm nhóm
    if (near) {
      for (let k = 0; k < 6 && !openAt(x, y); k++) {
        x += (near.x - x) * 0.35;
        y += (near.y - y) * 0.35;
      }
    }
    const e = spawnFoe(g.k, x, y, g.loai, trieuTheo(g.realm, g.stage));
    e.secret = true;
    // tu vi gấp 1,5, không đổi sinh lực
    e.scale = SECRET_EXP_MUL;
    e.aggro = true;
    if (boss) {
      e.slamT = 2.5;
    }
    out.push(e);
  }
  return out;
}

export const low = (e: Foe) => e.hp < e.max * 0.5;

/** Giữ yên một con tại chỗ trong t giây */
export function hold(e: Foe, t: number, at: Point = e) {
  e.holdT = Math.max(e.holdT ?? 0, t);
  e.holdX = at.x;
  e.holdY = at.y;
}

/** Diễn một khung: 2 lấy đà, 3 ra đòn */
export function pose(e: Foe, p: number, t: number) {
  e.pose = p;
  e.poseT = t;
}
