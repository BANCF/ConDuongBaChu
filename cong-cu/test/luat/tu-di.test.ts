// Luật T21: bấm bản đồ, tên người, nhiệm vụ là tự đi; né quái và cổng không định qua; người chơi cầm lái là dừng.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hurtHero } from '../../../src/core/damage';
import { keys } from '../../../src/core/input';
import { dist } from '../../../src/core/math';
import { AGGRO_R, enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { build, game } from '../../../src/core/state';
import { startThien, isMeditating } from '../../../src/core/thien';
import { findPath } from '../../../src/core/tim-duong';
import {
  gateToward,
  stopWalk,
  takeArrived,
  walkDeny,
  walkToNpc,
  walkToPoint,
  walkToQuest,
  walkToZone,
  walking,
} from '../../../src/core/tu-di';
import { world } from '../../../src/core/world';
import { questWay, questWho } from '../../../src/core/chi-duong';
import { goalNeed, questOf } from '../../../src/core/nhiem-vu';
import { QUEST_LIST } from '../../../src/data/nhiem-vu';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import type { Point } from '../../../src/types';
import { open, release, run } from '../san';

const go = (max: number, until: () => boolean = () => !walking()) => {
  let t = 0;
  while (t < max && !until()) {
    run(1 / 60);
    t += 1 / 60;
  }
  return t;
};

describe('tự đi (T21)', () => {
  beforeEach(() => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet', wp: ['kiem'] }, 'world');
    enterZone('bt_thon', null);
    game.foes = [];
  });
  afterEach(() => {
    stopWalk();
    release();
  });

  it('bấm một chỗ trong khu thì đi tới đúng chỗ đó, vòng qua nhà', () => {
    const z = world.zone!;
    const far = z.npcs.map((n) => ({ x: n.x, y: n.y + 24 })).sort((a, b) => b.x - a.x)[0];
    const end = findPath(game.p, far)!.at(-1)!;
    expect(walkToPoint(far)).toBe(true);
    go(60);
    expect(walking()).toBeNull();
    expect(Math.hypot(game.p.x - end.x, game.p.y - end.y)).toBeLessThan(10);
  });

  it('bấm tên người thì tới sát người đó và báo để mở lời thoại', () => {
    const n = world.zone!.npcs.at(-1)!;
    expect(walkToNpc(n.id)).toBe(true);
    go(60);
    expect(Math.hypot(game.p.x - n.x, game.p.y - n.y)).toBeLessThan(44);
    expect(takeArrived()).toBe(n.id);
    expect(takeArrived()).toBeNull();
  });

  it('đi bộ qua hai cổng tới khu khác, quay về cũng được', () => {
    expect(gateToward('bt_dong')?.to).toBe('bt_nguyen');
    expect(walkToZone('bt_dong')).toBe(true);
    go(120, () => {
      game.foes = [];
      return !walking();
    });
    expect(world.zone!.id).toBe('bt_dong');
    // cổng vừa bước ra đang khóa: phải tự bước ra khỏi vòng rồi quay vào
    expect(walkToZone('bt_thon')).toBe(true);
    go(120, () => {
      game.foes = [];
      return !walking();
    });
    expect(world.zone!.id).toBe('bt_thon');
  });

  it('bấm phím đi, bị đánh hay ngồi thiền thì dừng', () => {
    const to = { x: world.zone!.gates[0].x, y: world.zone!.gates[0].y };
    walkToPoint(to);
    run(0.2);
    expect(walking()).toBeTruthy();
    keys.KeyA = 1;
    run(1 / 60);
    expect(walking()).toBeNull();
    release();

    walkToPoint(to);
    run(0.1);
    expect(startThien()).toBe(true);
    run(0.1);
    expect(isMeditating()).toBe(true);
    expect(walking()).toBeNull();

    // ra ngoài đồng mới bị đánh được
    enterZone('bt_nguyen', null);
    game.foes = [];
    walkToPoint({ x: game.p.x + 300, y: game.p.y });
    run(0.1);
    expect(walking()).toBeTruthy();
    game.p.invulnT = 0;
    hurtHero(30);
    expect(walking()).toBeNull();
  });

  it('đang ngồi thiền mà bấm đi thì đứng dậy đi luôn', () => {
    run(1);
    expect(startThien()).toBe(true);
    expect(walkToPoint(world.zone!.gates[0])).toBe(true);
    expect(isMeditating()).toBe(false);
  });

  it('một con quái chắn giữa bãi trống thì đi vòng ngoài tầm nó thấy, không cắt ngang', () => {
    enterZone('bt_nguyen', null);
    game.foes = [];
    const from = { x: game.p.x, y: game.p.y };
    const to = world.zone!.gates.map((g) => ({ x: g.x, y: g.y })).sort((a, b) => dist(b, from) - dist(a, from))[0];
    const plain = findPath(from, to)!;
    const way = [from, ...plain];
    // đặt quái đúng giữa đoạn dài nhất của đường thẳng
    const seg = way
      .slice(1)
      .map((b, i) => ({ a: way[i], b, d: dist(way[i], b) }))
      .sort((x, y) => y.d - x.d)[0];
    expect(seg.d).toBeGreaterThan(AGGRO_R * 2 + 40);
    const foe = { x: (seg.a.x + seg.b.x) / 2, y: (seg.a.y + seg.b.y) / 2 };
    const near = (path: Point[]) => {
      let m = 1e9;
      let a = from;
      for (const b of path) {
        const k = Math.max(1, Math.ceil(dist(a, b) / 4));
        for (let i = 0; i <= k; i++)
          m = Math.min(m, dist(foe, { x: a.x + ((b.x - a.x) * i) / k, y: a.y + ((b.y - a.y) * i) / k }));
        a = b;
      }
      return m;
    };
    expect(near(plain)).toBeLessThan(10);
    expect(near(findPath(from, to, [{ ...foe, r: AGGRO_R, nang: 3 }])!)).toBeGreaterThan(AGGRO_R - 24);
  });

  it('không tự bước vào bí cảnh, không đi bộ sang đại lục khác', () => {
    expect(walkDeny('bc_kiem_trung')).toContain('Bí cảnh');
    expect(walkDeny('un_truc')).toMatch(/đại lục/);
    expect(walkToZone('un_truc')).toBe(false);
    expect(walking()).toBeNull();
  });

  it('bấm dòng nhiệm vụ thì tới đúng người giao việc đầu tiên', () => {
    build.wp = [];
    prog.nv = defaultProgress().nv;
    const g = game.p;
    expect(walkToQuest('bt1')).toBe(true);
    const who = walking()!.nguoi!;
    go(60);
    const n = world.zone!.npcs.find((k) => k.id === who)!;
    expect(Math.hypot(g.x - n.x, g.y - n.y)).toBeLessThan(44);
  });

  // người chơi máy từng đứng chết ở việc thứ ba của Băng Thiên: Tiểu Mai ra phế tích mà G vẫn tìm em ấy ở nhà
  it('việc nào, bước nào có chỗ phải tới thì phím G cũng lên đường, dù người cần gặp không ở nhà', () => {
    const truoc = (id: string, ra = new Set<string>()): Set<string> => {
      const q = questOf(id)!;
      for (const k of [...(q.sau ?? []), ...(q.sauMot ?? []).slice(0, 1)]) {
        if (!ra.has(k)) {
          ra.add(k);
          truoc(k, ra);
        }
      }
      return ra;
    };
    const hong: string[] = [];
    // tìm đường tốn công: hai bước cùng nơi đi, cùng nơi tới thì dò một lần
    const daDo = new Set<string>();
    for (const q of QUEST_LIST) {
      if (!q.vung || !q.giao) {
        continue;
      }
      const que = NPCS[q.giao].zone;
      for (let b = -1; b <= q.goals.length; b++) {
        const g = q.goals[b];
        if (g && (g.t == 'realm' || g.t == 'feat')) {
          continue;
        }
        // việc ở Tinh Không cần Hóa Thần tới Độ Kiếp mới có cổng (T97)
        setProgress({ ...defaultProgress(), realm: q.vung == 'sao' ? 8 : 4, stage: 4 });
        prog.nv.done = [...truoc(q.id)];
        if (b >= 0) {
          prog.nv.active[q.id] = q.goals.map((k, i) => (i < b ? goalNeed(k) : 0));
        }
        stopWalk();
        enterZone(que, null);
        game.travel = undefined as never;
        const way = questWay(q.id);
        const khoa = [que, questWho(q.id), way?.zone, way && Math.round(way.x / 40), way && Math.round(way.y / 40)].join();
        if (way && daDo.has(khoa)) {
          continue;
        }
        daDo.add(khoa);
        if (!walkToQuest(q.id)) {
          hong.push(`${q.id} bước ${b} từ ${que}: ${game.zoneNotice?.text ?? 'im lặng'}`);
        }
      }
    }
    expect(hong).toEqual([]);
  }, 120_000);
});
