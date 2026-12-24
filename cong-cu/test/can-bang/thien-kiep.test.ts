// Đo Thiên Kiếp đầu tiên (T03, docs/12): đứng yên thì gần như chết chắc, biết bước ra khỏi vòng đỏ thì gần như luôn qua.
// Bot chỉ thấy vòng đỏ sau 0,25 giây như mắt người, chỉ đi bộ, không lướt, không uống bình.
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { keys } from '../../../src/core/input';
import { mainId } from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, expNeed, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { kiepWaveSec, kiepWaves, startKiep } from '../../../src/core/thien-kiep';
import { isPointInDangerZone } from '../../../src/core/vung-do';
import { KIEP_DAI, KIEP_INTRO } from '../../../src/data/thien-kiep';
import type { ElementId, OriginId, Point } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

WATER_MASK.van_kiep = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/van_kiep.nuoc.bin`));

/** Bao lâu thì bot thấy vòng đỏ */
let SEEN = 0.25;
const flat = (q: Point) => Math.hypot(q.x - KIEP_DAI.x, (q.y - KIEP_DAI.y) / 0.75);

/** Đi tới chỗ trống gần nhất ngoài mọi vòng đỏ đang thấy, trên mặt đài; hòa thì chọn chỗ gần giữa đài */
function dodge() {
  release();
  const p = game.p;
  const zs = game.dangerZones.filter((z) => game.t - z.createdAt >= SEEN);
  // đứng sát mép vòng cũng coi là nguy hiểm, vì người thật không đo được từng đơn vị
  const bad = (q: Point) => zs.some((z) => isPointInDangerZone(q, { ...z, r: z.r + 5 }));
  if (!bad(p)) return;
  let best = 1e9;
  let to: Point | null = null;
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    for (let k = 8; k <= 150 && k < best; k += 6) {
      const q = { x: p.x + Math.cos(a) * k, y: p.y + Math.sin(a) * k };
      if (flat(q) > KIEP_DAI.r - 12) break;
      const cost = k + flat(q) * 0.12;
      if (cost < best && !bad(q)) {
        best = cost;
        to = q;
      }
    }
  }
  if (!to) return;
  // tám hướng như bàn phím
  const a = Math.round(Math.atan2(to.y - p.y, to.x - p.x) / (Math.PI / 4)) * (Math.PI / 4);
  const x = Math.round(Math.cos(a));
  const y = Math.round(Math.sin(a));
  if (x) keys[x > 0 ? 'KeyD' : 'KeyA'] = 1;
  if (y) keys[y > 0 ? 'KeyS' : 'KeyW'] = 1;
}

function tryOnce(seed: number, move: boolean, org: OriginId, root: ElementId) {
  setProgress({ ...defaultProgress(), stage: 4 });
  open({ reg: 'tuyet', org, path: ['linh'], root: [root], wp: ['kiem'] }, 'world', seed);
  prog.exp = expNeed();
  prog.nv.done = [1, 2, 3, 4, 5, 6].map((i) => mainId(i));
  enterZone('vk_tuyet', 'ra');
  run(0.5);
  game.talk = null;
  game.canhCho = [];
  game.p.x = KIEP_DAI.x;
  game.p.y = KIEP_DAI.y;
  startKiep();
  const r = game.kiep!;
  const max = (KIEP_INTRO + kiepWaveSec(kiepWaves()) * kiepWaves() + 1) * 60;
  for (let i = 0; i < max && r.phase != 'qua' && r.phase != 'guc'; i++) {
    if (move) dodge();
    run(1 / 60);
  }
  release();
  return { win: r.phase == 'qua', hits: r.hits, sec: r.t };
}

const rows: string[] = [];
const measure = (name: string, n: number, move: boolean, org: OriginId = 'tien', root: ElementId = 'hoa') => {
  const all = Array.from({ length: n }, (_, i) => tryOnce(1000 + i, move, org, root));
  const win = all.filter((q) => q.win).length / n;
  const hits = all.reduce((s, q) => s + q.hits, 0) / n;
  const sec = all.reduce((s, q) => s + q.sec, 0) / n;
  rows.push(`| ${name} | ${n} | ${Math.round(win * 100)}% | ${hits.toFixed(1)} | ${sec.toFixed(0)} s |`);
  return win;
};

afterAll(() => {
  console.log('| Cách chơi | Lượt | Qua kiếp | Trúng TB | Sống TB |\n|---|---|---|---|---|\n' + rows.join('\n'));
  setProgress(defaultProgress());
});

describe('Thiên Kiếp lên Trúc Cơ', () => {
  it('đứng yên: qua dưới 5%', () => {
    expect(measure('Đứng yên', 100, false)).toBeLessThan(0.05);
  }, 60000);
  it('bước ra khỏi vòng đỏ: qua trên 90%', () => {
    expect(measure('Né vòng đỏ, chỉ đi bộ', 100, true)).toBeGreaterThan(0.9);
  }, 60000);
  it('phản xạ chậm 0,5 giây vẫn qua được phần lớn', () => {
    SEEN = 0.5;
    const win = measure('Né vòng đỏ, phản xạ 0,5 giây', 100, true);
    SEEN = 0.25;
    expect(win).toBeGreaterThan(0.6);
  }, 60000);
  it('Ma tu 5 đợt vẫn qua được, linh căn Lôi dễ thở hơn', () => {
    expect(measure('Ma tu, né vòng đỏ', 40, true, 'ma')).toBeGreaterThan(0.75);
    expect(measure('Linh căn Lôi, né vòng đỏ', 40, true, 'tien', 'loi')).toBeGreaterThan(0.9);
    measure('Linh căn Lôi, đứng yên', 40, false, 'tien', 'loi');
  }, 90000);
});
