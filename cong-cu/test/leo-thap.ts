// Người máy leo Vấn Tâm Tháp (T43), dùng chung cho bài luật và bài đo cân bằng: né vòng đỏ chậm nửa nhịp, đánh con gần nhất, uống bình khi yếu,
// chọn phúc bừa hoặc theo ý. Máu không được đầy lại như người máy ở danh-thu.ts.
import { readFileSync } from 'node:fs';
import { WATER_MASK } from '../../src/assets';
import { equipArt, learnArt } from '../../src/core/cong-phap';
import { keys } from '../../src/core/input';
import { trapAt } from '../../src/core/bay';
import { enterZone } from '../../src/core/packs';
import { capForRealm } from '../../src/core/pham-cap';
import { killInfoOf } from '../../src/core/loot';
import { defaultProgress, killExp, prog, setProgress } from '../../src/core/progress';
import { potionCap } from '../../src/core/nhiem-vu';
import { refreshHeroStats } from '../../src/core/rules';
import { build, game } from '../../src/core/state';
import { bongCon, chonBia, thapRun } from '../../src/core/thap';
import { makeGear } from '../../src/core/trang-bi';
import { isPointInDangerZone } from '../../src/core/vung-do';
import { world } from '../../src/core/world';
import { ARTS } from '../../src/data/cong-phap';
import { GEAR, GEAR_SLOTS } from '../../src/data/trang-bi';
import { THAP_DINH, THAP_SAN as SAN } from '../../src/data/van-tam-thap';
import type { Build, Foe, Point, WeaponId } from '../../src/types';
import { ROOT, open, release, run } from './san';

for (const z of ['vt_tuyet', 'vt_truc', 'vt_viem', 'vt_dao', 'van_tam']) {
  WATER_MASK[z] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/van_tam.nuoc.bin`));
}

/** Đồ đạc của người leo: trần là vừa đủ vũ khí thợ rèn tặng, vừa là đồ phẩm hai rơi ngoài đồng, đủ là đồ phẩm bốn luyện cao */
export type Do = 'tran' | 'vua' | 'du';

/** Dựng nhân vật rồi bước vào lòng tháp */
export function vaoThap(b: Partial<Build>, realm: number, stage: number, deo: Do = 'tran', n = 7) {
  setProgress({ ...defaultProgress(), realm, stage });
  open({ reg: 'tuyet', org: 'tien', path: ['linh', 'the'], root: ['hoa', 'loi'], wp: ['kiem'], ...b }, 'world', n);
  if (deo != 'tran') {
    const ph = deo == 'vua' ? 1 : 3;
    for (const s of GEAR_SLOTS) {
      const mon = Object.keys(GEAR).find((k) => GEAR[k].k == s.kind && (!GEAR[k].w || GEAR[k].w == build.wp[0]) && !GEAR[k].dau);
      if (mon && s.id != 'wp2') {
        const g = makeGear(mon, ph);
        prog.gear.eq[s.id] = { ...g, g: capForRealm(realm) * 4 + ph, r: deo == 'vua' ? 1 : 5 };
      }
    }
    const hop = Object.keys(ARTS).filter((k) => ARTS[k].el && build.root.includes(ARTS[k].el!));
    [hop[0], ...Object.keys(ARTS).filter((k) => k != hop[0])].slice(0, 3).forEach((id, i) => {
      learnArt(id);
      equipArt(id, i ? ((i - 1) as 0 | 1) : 'chu');
      prog.arts.known[id].t = deo == 'vua' ? 2 : 5;
    });
    refreshHeroStats(true);
  }
  prog.nv.done = [];
  enterZone('vt_tuyet', 'ra');
  game.p.potions = potionCap();
  return game;
}

const TAM: Partial<Record<WeaponId, number>> = { cung: 120, truong: 105 };

function go(dx: number, dy: number) {
  if (dx > 1.5) keys.KeyD = 1;
  if (dx < -1.5) keys.KeyA = 1;
  if (dy > 1.5) keys.KeyS = 1;
  if (dy < -1.5) keys.KeyW = 1;
}

/** Hướng ra khỏi vùng đỏ hay chỗ hiểm gần nhất; null là chỗ lành */
function ne(cham: number): Point | null {
  const p = game.p;
  const thay = (game.dangerZones ?? []).filter((z) => game.t - z.createdAt > cham);
  const nong = (q: Point) => thay.some((z) => isPointInDangerZone(q, z)) || !!trapAt(q);
  if (!nong(p)) return null;
  for (const d of [24, 44, 70, 100]) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
      if (!nong(q) && !world.wet?.(q.x, q.y)) return { x: q.x - p.x, y: q.y - p.y };
    }
  }
  return null;
}

export interface KetLeo {
  /** tầng cao nhất đã qua */
  qua: number;
  /** giây đánh từng tầng, tính cả lúc chờ */
  giay: number[];
  /** phần sinh lực mất ở từng tầng */
  mat: number[];
  /** phần sinh lực lớn nhất mất trong một đòn, tới tầng đỉnh và trên đỉnh */
  don: number;
  donCao: number;
  /** giây đứng trong tháp tới lúc dừng */
  t: number;
  guc: boolean;
  /** tu vi nhận được, tính bằng số quái thường ngang kỳ */
  tuVi: number;
}

/** Leo tới khi gục, hết giờ hoặc qua tầng `toi`. `chon` cho biết lấy bia nào, mặc định bia đầu (đã xáo sẵn). */
export function leo(
  toi = 40,
  phut = 20,
  o: { cham?: number; chon?: (ids: string[]) => number; dung?: boolean; luot?: boolean } = {},
): KetLeo {
  const w = build.wp[0];
  const tam = TAM[w] ?? 24;
  const cham = o.cham ?? 0.35;
  const ra: KetLeo = { qua: 0, giay: [], mat: [], don: 0, donCao: 0, t: 0, guc: false, tuVi: 0 };
  const dem = new Set<Foe>();
  let tang = 0;
  let t0 = 0;
  let mat = 0;
  let truoc = game.p.hp;
  for (let i = 0; i < phut * 3600; i++) {
    const r = thapRun();
    if (!r || game.p.hp <= 0) {
      ra.guc = true;
      break;
    }
    ra.t = i / 60;
    release();
    const p = game.p;
    if (r.phase == 'chon' || r.phase == 'cua') {
      if (tang) {
        ra.qua = tang;
        ra.giay.push((i - t0) / 60);
        ra.mat.push(mat);
        tang = 0;
        if (ra.qua >= toi) break;
      }
      chonBia(o.chon?.(r.bia.map((b) => b.id)) ?? 0);
      run(1 / 60);
      truoc = p.hp;
      continue;
    }
    if (tang != r.tang) {
      tang = r.tang;
      t0 = i;
      mat = 0;
    }
    if (truoc > p.hp) {
      mat += (truoc - p.hp) / p.max;
      const k = tang > THAP_DINH ? 'donCao' : 'don';
      ra[k] = Math.max(ra[k], (truoc - p.hp) / p.max);
    }
    truoc = p.hp;
    for (const e of game.foes) {
      if (e.bong && (e.dead || e.hp <= 0) && !dem.has(e)) {
        dem.add(e);
        const k = killInfoOf(e);
        const ai = { org: build.org, roots: build.root.length };
        ra.tuVi += killExp(k, ai) / killExp({ ...k, cls: 'thuong', scale: 1 }, ai);
      }
    }
    if (!o.dung) {
      if (p.hp < p.max * 0.4) keys.KeyH = 1;
      const song = bongCon().filter((e) => e.born <= 0);
      const d = (a: Point) => Math.hypot(a.x - p.x, a.y - p.y);
      const e = song.length ? song.reduce((a, c) => (d(a) < d(c) ? a : c)) : null;
      const thoat = ne(cham);
      if (thoat) {
        go(thoat.x, thoat.y);
        if (o.luot && i % 30 == 0) keys.Space = 1;
      } else if (e && d(e) > tam + e.r) {
        go(e.x - p.x, e.y - p.y);
      } else if (e && tam > 60 && d(e) < tam * 0.5) {
        // lùi mà không ra khỏi sàn thì lùi, tới mép thì vòng về giữa
        const mep = Math.hypot(p.x - SAN.x, (p.y - SAN.y) / SAN.dep) > SAN.r * 0.8;
        if (mep) go(SAN.x - p.x, SAN.y - p.y);
        else go(p.x - e.x, p.y - e.y);
      }
      if (e && d(e) < tam + e.r + 30) {
        keys.KeyJ = 1;
        if (i % 40 == 0) keys['Digit' + (1 + ((i / 40) % 4))] = 1;
      }
    }
    run(1 / 60);
  }
  release();
  return ra;
}
