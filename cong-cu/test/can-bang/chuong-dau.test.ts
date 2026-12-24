// Bot tự làm trọn chương đầu từ lúc trắng tay (T14, docs/28): đi bộ thật theo dòng theo dõi, đánh thật, nhặt thật, trả việc thật.
// Bot không lạc, không đứng ngắm, nên người mới chậm hơn bot khoảng 2 tới 3 lần: 15 tới 40 phút của bot là 60 tới 90 phút của người.
// In bảng phút từng việc. CHUONG=tuyet,truc đo riêng vài đại lục; DU=1 đo đủ 3 xuất thân × 3 đại đạo ở Băng Thiên, CA=4 đo riêng ca thứ 4 trong bảng.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { questWay, wayToNpc, type Way } from '../../../src/core/chi-duong';
import { grantStarterArt } from '../../../src/core/cong-phap';
import { killFoe } from '../../../src/core/damage';
import { drinkPotion } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import {
  activeQuests,
  chapterDone,
  goalsOf,
  isActive,
  isDone,
  isReady,
  mainId,
  openQuests,
  potionCap,
  questStep,
  weaponOpen,
} from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { danDienCap, defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { skillSlots } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { fillText, talkChoose, talkNext, talkTo } from '../../../src/core/thoai';
import { findPath } from '../../../src/core/tim-duong';
import { grantStarterGear } from '../../../src/core/trang-bi';
import { canMeditate, isMeditating, startThien } from '../../../src/core/thien';
import { world } from '../../../src/core/world';
import { CONTINENTS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { castSlot } from '../../../src/skills';
import type { Goal, OriginId, PathId, Point, Quest, RegionId, WeaponId } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

const LANDS = (process.env.CHUONG?.split(',') ?? ['tuyet', 'truc', 'viem', 'dao']) as RegionId[];
/** Người mới đọc chừng này chữ mỗi giây */
const READ = 16;
/** Quá chừng này phút game thì coi như kẹt */
const LIMIT = 100;

for (const z of Object.values(ZONES)) {
  const f = join(ROOT, `public/assets/nen/${z.bg ?? z.id}.nuoc.bin`);
  if (existsSync(f)) WATER_MASK[z.bg ?? z.id] = new Uint8Array(readFileSync(f));
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
/** Bấm hướng gần nhất trong tám hướng: chỗ cần tới gần như nằm ngang thì chỉ bấm một phím, không đi chéo rồi đâm vào khúc gỗ */
const go = (dx: number, dy: number, dead = 3) => {
  const x = Math.abs(dx) > dead && Math.abs(dx) > Math.abs(dy) * 0.41;
  const y = Math.abs(dy) > dead && Math.abs(dy) > Math.abs(dx) * 0.41;
  if (x) keys[dx > 0 ? 'KeyD' : 'KeyA'] = 1;
  if (y) keys[dy > 0 ? 'KeyS' : 'KeyW'] = 1;
};

/** Việc bot làm lúc này: việc chính trước, tới việc số 6 thì làm nốt việc phụ đã rồi mới lên gặp trùm */
function task(): { q: Quest; way: Way | null; g?: Goal; open: boolean } | null {
  const all = [...activeQuests(), ...openQuests()].filter((q) => q.loai != 'he_thong' && q.vung == build.reg);
  const last = mainId(6);
  const main = all.find((q) => q.loai == 'chinh' && q.id != last);
  const q = main ?? all.find((q) => q.loai == 'phu') ?? all.find((q) => q.id == last);
  if (!q) return null;
  if (!isActive(q.id)) return { q, way: wayToNpc(q.giao!), open: true };
  return { q, way: questWay(q.id), g: isReady(q.id) ? undefined : goalsOf(q)[questStep(q.id)], open: false };
}

interface Result {
  done: boolean;
  /** phút xong từng việc chính, gồm cả thời gian đọc */
  at: number[];
  stage: number[];
  deaths: number;
  farm: number;
  sit: number;
  read: number;
  kills: number;
  stuck: string;
}

function play(reg: RegionId, org: OriginId, path: PathId[], w: WeaponId, n: number, upTo = 6): Result {
  setProgress(defaultProgress());
  open({ reg, org, path, root: ['hoa', 'loi'], wp: [] }, 'world', n);
  enterZone(CONTINENTS.find((c) => c.region == reg)!.home, null);
  const at: number[] = [];
  const stage: number[] = [];
  let read = 0;
  let deaths = 0;
  let farm = 0;
  let sit = 0;
  let kills = 0;
  let path_: Point[] | null = null;
  let pathTo: Point | null = null;
  let pathT = 0;
  let still = 0;
  let last: Point = { x: 0, y: 0 };
  let side = 0;
  let sideT = 0;
  const far: Partial<Record<WeaponId, number>> = { cung: 120, truong: 108 };
  const total = LIMIT * 3600;
  let i = 0;
  let lastZone = '';
  let wasHp = 1;

  const walk = (to: Point) => {
    const p = game.p;
    // vừa qua cổng mà muốn quay lại ngay: bước ra khỏi vòng cổng đã, như người chơi phải làm
    const lock = world.zone!.gates.find((q) => q.id == game.travel?.lockGateId);
    if (lock && dist(to, lock) < 30) {
      go(world.zone!.w / 2 - p.x, world.zone!.h / 2 - p.y);
      return;
    }
    if (!pathTo || dist(pathTo, to) > 20 || i > pathT) {
      path_ = findPath(p, to);
      pathTo = { x: to.x, y: to.y };
      pathT = i + 240;
    }
    while (path_?.length && dist(p, path_[0]) < 7) path_.shift();
    const next = path_?.[0] ?? to;
    if (i < sideT) {
      go(Math.cos(side), Math.sin(side), 0.3);
    } else {
      go(next.x - p.x, next.y - p.y);
    }
  };

  const fight = (e: any) => {
    const p = game.p;
    const reach = (build.wp.length ? (far[w] ?? 24) : 22) + e.r;
    const d = dist(e, p);
    if (d > reach) {
      walk(e);
    } else if (d < reach * 0.5) {
      go(p.x - e.x, p.y - e.y, 5);
    }
    if (d < reach + 30) {
      keys.KeyJ = 1;
      if (build.wp.length && i % 24 == 0) {
        for (let j = skillSlots().length - 2; j >= 0; j--) {
          const was = game.casts ?? 0;
          castSlot(j);
          if ((game.casts ?? 0) > was) break;
        }
      }
    }
  };

  for (; i < total; i++) {
    release();
    const p = game.p;
    if (p.hp <= 0 || (wasHp < 0.35 && p.hp == p.max && game.travel)) {
      deaths++;
    }
    wasHp = p.hp / p.max;
    if (world.zone!.id != lastZone) {
      lastZone = world.zone!.id;
      pathTo = null;
    }
    for (let k = at.length + 1; k <= 6 && isDone(`*${k}`); k++) {
      at.push((i / 60 + read) / 60);
      stage.push(prog.stage);
    }
    if ((chapterDone() || at.length >= upTo) && !game.talk) {
      return { done: true, at, stage, deaths, farm: farm / 3600, sit: sit / 3600, read: read / 60, kills, stuck: '' };
    }
    if (game.talk) {
      const t = game.talk;
      read += fillText(t.lines[t.i], t.npc).length / READ + 0.6;
      if (t.i >= t.lines.length - 1 && t.choices.length) talkChoose('nhan');
      else talkNext();
      run(1 / 60);
      continue;
    }
    if (!build.wp.length && weaponOpen()) {
      build.wp = [w];
      prog.mastery[w] ??= 0;
      grantStarterArt();
      grantStarterGear();
      p.potions = potionCap();
    }
    if (p.hp < p.max * 0.4 && p.potionT <= 0) {
      drinkPotion();
    }
    // kẹt vào góc thì lách ngang một nhịp
    if (i % 45 == 0) {
      still = dist(p, last) < 4 && !p.swing ? still + 1 : 0;
      last = { x: p.x, y: p.y };
      if (still >= 2) {
        side = i * 1.7;
        sideT = i + 30;
        pathTo = null;
      }
    }
    const alive = game.foes.filter((e: any) => !e.dead && e.hp > 0 && e.born <= 0);
    const near = (list: any[]) => list.reduce((a: any, b: any) => (!a || dist(b, p) < dist(a, p) ? b : a), null);
    const t = task();
    const boss = alive.find((e: any) => e.k == 'boss');
    const angry = near(alive.filter((e: any) => e.aggro && !e.retreat && e.k != 'boss' && dist(e, p) < 130));
    if (boss && dist(boss, p) < 260 && isActive(mainId(6))) {
      // trận trùm đã có bài đo riêng (bach-ho, linh-thu): ở đây tính 2 phút rưỡi rồi cho thắng
      read += 150;
      killFoe(boss);
      run(1);
      continue;
    }
    if (t?.g?.t == 'boss' && prog.stage < 4) {
      farm++;
    }
    // đầy đan điền thì ngồi thiền ngay khi chung quanh vắng, như người chơi được chỉ dẫn (T30)
    if (isMeditating() && prog.linhKhi > 0) {
      sit++;
      run(1 / 60);
      continue;
    }
    if (!angry && prog.linhKhi >= danDienCap() * 0.95 && prog.stage < 4 && i % 30 == 0 && canMeditate()) {
      startThien();
      run(1 / 60);
      continue;
    }
    if (angry) {
      fight(angry);
    } else if (t?.g?.t == 'boss' && prog.stage < 4) {
      // chưa Viên mãn thì hạ thêm yêu thú vừa sức ở đây trước khi lên gặp trùm
      const e = near(alive.filter((e: any) => e.k != 'boss' && (e.realm ?? 1) >= 1 && (e.stage ?? 1) >= Math.min(3, prog.stage)));
      if (e) fight(e);
      else if (t.way) walk(t.way);
    } else if (t?.way) {
      const same = t.way.zone == world.zone!.id;
      if (same && (t.g?.t == 'kill' || t.g?.t == 'drop')) {
        const e = near(alive.filter((e: any) => dist(e, t.way!) < 40));
        if (e) fight(e);
        else walk(t.way);
      } else if ((!same && game.travel?.lockGateId) || dist(p, t.way) > (same && (!t.g || t.g.t == 'talk') ? 30 : 6)) {
        // vừa bị đẩy ra đúng giữa vòng cổng mà muốn vào lại: đứng yên thì cổng không mở, phải bước ra đã
        walk(t.way);
      } else if (same) {
        const npc = world.zone!.npcs.find((k) => dist(k, t.way!) < 2);
        if (npc) talkTo(npc.id);
        else walk(t.way);
      }
    }
    kills = game.kills;
    run(1 / 60);
  }
  const l = task();
  return {
    done: false,
    at,
    stage,
    deaths,
    farm: farm / 3600,
    sit: sit / 3600,
    read: read / 60,
    kills,
    stuck: `${world.zone!.id} (${game.p.x | 0}, ${game.p.y | 0}) ${l?.q.ten} ${JSON.stringify([prog.nv.active, l?.way])}`,
  };
}

type Case = [RegionId, OriginId, PathId[], WeaponId, number];
const ALL_WEAPONS: WeaponId[] = ['kiem', 'dao', 'thuong', 'quyen', 'cung', 'truong'];
// Bình thường: hai đại lục đi trọn chương, hai đại lục đi năm việc đầu cho nhanh. DU=1 thì đi trọn hết.
const CASES: Case[] = process.env.DU
  ? (['tien', 'ma', 'yeu'] as OriginId[]).flatMap((o, a) =>
      (['linh', 'the', 'hon'] as PathId[]).map((h, b): Case => ['tuyet', o, [h], ALL_WEAPONS[(a * 3 + b) % 6], 6]),
    )
  : [
      ['tuyet', 'tien', ['linh'], 'kiem', 6],
      ['truc', 'ma', ['hon'], 'truong', 5],
      ['viem', 'tien', ['the'], 'dao', 6],
      ['dao', 'yeu', ['linh'], 'cung', 5],
    ];

describe('chương đầu', () => {
  afterAll(() => setProgress(defaultProgress()));
  it('bot trắng tay làm hết chương của đại lục mình trong 15 tới 40 phút, không kẹt, không cày thêm quá 6 phút', () => {
    const rows = CASES.filter((c, i) => LANDS.includes(c[0]) && (!process.env.CA || +process.env.CA == i)).map(
      ([reg, org, path, w, upTo], k) => ({
        upTo,
        ten: `${reg} ${org}/${path} ${w}`,
        r: play(reg, org, path, w, 900 + (process.env.CA ? +process.env.CA : k), upTo),
      }),
    );
    console.table(
      rows.map(({ ten, r }) => ({
        ten,
        ...Object.fromEntries(r.at.map((t, k) => [`viec${k + 1}`, `${t.toFixed(1)} (kỳ ${r.stage[k]})`])),
        gucNga: r.deaths,
        phutDoc: +r.read.toFixed(1),
        phutCay: +r.farm.toFixed(1),
        phutThien: +r.sit.toFixed(1),
        ha: r.kills,
        ket: r.stuck,
      })),
    );
    for (const { ten, r, upTo } of rows) {
      expect(r.done, `${ten}: ${r.stuck}`).toBe(true);
      if (upTo == 6) {
        expect(r.farm, `${ten} cày thêm`).toBeLessThan(6);
        expect(r.at[5], ten).toBeGreaterThan(15);
        expect(r.at[5], ten).toBeLessThan(40);
      }
    }
  });
});
