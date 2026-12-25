// Tự đi không bao giờ bó tay (T44): lách ra khỏi hốc đá hẹp được, và việc ở đại lục khác thì dẫn tới Truyền Tống Trận.
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { questWay, wayToNpc } from '../../../src/core/chi-duong';
import { mainId, questStep } from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { crossDeny, nearTran, travelDeny, travelTo } from '../../../src/core/truyen-tong';
import { thong } from '../../../src/core/tim-duong';
import { stopWalk, walkToPoint, walkToQuest, walking } from '../../../src/core/tu-di';
import { collide, getZone, world } from '../../../src/core/world';
import { QUEST_LIST } from '../../../src/data/nhiem-vu';
import { CONTINENTS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import type { HomeRegion, ZoneId } from '../../../src/types';
import { ROOT, open, release, run, seed } from '../san';

beforeAll(() => {
  for (const z of Object.values(ZONES)) {
    const id = z.bg ?? z.id;
    const f = `${ROOT}public/assets/nen/${id}.nuoc.bin`;
    if (existsSync(f)) WATER_MASK[id] = WATER_MASK[z.id] ??= new Uint8Array(readFileSync(f));
  }
});
afterEach(() => {
  stopWalk();
  release();
  setProgress(defaultProgress());
});

/** Đi tới khi dừng, không cho quái xen vào */
function di(giay: number) {
  for (let i = 0; i < 60 * giay && walking(); i++) {
    Object.assign(game, { foes: [], talk: null, canhCho: [] });
    run(1 / 60);
  }
}

const vua = (x: number, y: number, r: number): boolean => {
  if (world.block && world.wet(x, y + 2)) return false;
  const o = { x, y };
  collide(o, r);
  return Math.abs(o.x - x) + Math.abs(o.y - y) < 0.01;
};

/** Mọi chỗ người chơi tới được bằng chân, dò từng 4 điểm từ chỗ xuất hiện */
function toiDuoc(from: { x: number; y: number }): [number, number][] {
  const W = Math.ceil(world.w / 4);
  const s = Math.round(from.y / 4) * W + Math.round(from.x / 4);
  const seen = new Set([s]);
  const q = [s];
  for (let i = 0; i < q.length; i++)
    for (const w of [q[i] - 1, q[i] + 1, q[i] - W, q[i] + W])
      if (w >= 0 && !seen.has(w) && vua((w % W) * 4, Math.floor(w / W) * 4, 7)) {
        seen.add(w);
        q.push(w);
      }
  return q.map((v) => [(v % W) * 4, Math.floor(v / W) * 4]);
}

describe('hốc đá hẹp', () => {
  // người chơi máy từng đứng chết ở đây ngay sau khi hạ Bạch Hổ: G báo "Không có đường tới chỗ đó"
  it('hốc giữa hai tảng đá ở Bạch Hổ Nhai: bấm G là lách ra, tới nơi', () => {
    open({ reg: 'tuyet' }, 'world');
    enterZone('bt_nhai', null, 'thử');
    game.foes = [];
    Object.assign(game.p, { x: 413, y: 209 });
    expect(walkToPoint({ x: 550, y: 560 })).toBe(true);
    di(20);
    expect(Math.hypot(game.p.x - 550, game.p.y - 560)).toBeLessThan(20);
  });

  it('khu nào, chỗ nào chật chỉ vừa người thì tự đi cũng ra được và vào được', () => {
    open({ reg: 'tuyet' }, 'world', 11);
    const ket: string[] = [];
    let lan = 0;
    for (const z of Object.values(ZONES)) {
      if (z.instance) continue;
      enterZone(z.id, null, 'thử');
      const chat = toiDuoc(z.spawn).filter(([x, y]) => !vua(x, y, 10));
      for (let n = 0; n < 8 && chat.length; n++) {
        const [x, y] = chat[Math.floor(Math.random() * chat.length)];
        const xa = Math.hypot(z.spawn.x - x, z.spawn.y - y);
        if (xa < 60) continue;
        lan++;
        // lượt trước có khi vừa bước vào vòng cổng
        if (game.travel?.fade || world.zone!.id != z.id) {
          if (game.travel) game.travel.fade = undefined;
          enterZone(z.id, null, 'thử');
        }
        Object.assign(game, { foes: [], talk: null, canhCho: [] });
        Object.assign(game.p, { x, y, vx: 0, vy: 0, hp: game.p.max });
        if (!walkToPoint({ ...z.spawn })) {
          ket.push(`${z.id} ${x},${y} không có đường`);
          continue;
        }
        di(4);
        // dẫm trúng bẫy thì dừng bước là đúng luật
        if (game.p.hp == game.p.max && Math.hypot(game.p.x - x, game.p.y - y) < 30)
          ket.push(`${z.id} ${x},${y} vướng ở ${game.p.x | 0},${game.p.y | 0}`);
        stopWalk();
      }
    }
    expect(lan).toBeGreaterThan(250);
    expect(ket).toEqual([]);
  }, 180000);
});

describe('tới bãi quái', () => {
  // người chơi máy từng đứng đây mãi: quái cách 130 bước nhưng có vật chắn, bấm G bao nhiêu lần cũng coi là đã tới
  it.each([
    ['un_moc', 692, 313, 822, 309],
    ['un_trai', 1007, 435, 1130, 417],
    ['un_truc', 703, 215, 562, 267],
  ] as const)('%s: đứng cách vật chắn thì đi vòng tới chỗ có lối thẳng vào', (khu, x, y, qx, qy) => {
    open({ reg: 'truc' }, 'world');
    enterZone(khu, null, 'thử');
    Object.assign(game.p, { x, y });
    expect(walkToPoint({ x: qx, y: qy }, 'bãi quái', 150)).toBe(true);
    di(20);
    expect(walking()).toBeNull();
    expect(thong(game.p, { x: qx, y: qy })).toBe(true);
    expect(Math.hypot(game.p.x - qx, game.p.y - qy)).toBeLessThanOrEqual(151);
  });
});

describe('việc ở đại lục khác', () => {
  const homeOf = (r: string) => CONTINENTS.find((c) => c.region == r)!.home;
  /** Xong chương của đại lục nhà, chưa nhận việc bên đại lục kế */
  const sang = (reg: HomeRegion, den: HomeRegion, khu?: ZoneId) => {
    setProgress({ ...defaultProgress(), stage: 4 });
    open({ reg, wp: ['kiem'] }, 'world', 3);
    prog.nv.done = [1, 2, 3, 4, 5, 6].map((i) => mainId(i, reg));
    prog.coin = 500;
    enterZone(khu ?? homeOf(reg), null, 'thử');
    seed(3);
  };

  it('mũi tên chỉ tới Truyền Tống Trận gần nhất, không chỉ vào cổng còn khóa', () => {
    for (const c of CONTINENTS)
      for (const d of CONTINENTS) {
        if (c == d) continue;
        sang(c.region as HomeRegion, d.region as HomeRegion);
        const w = questWay(mainId(1, d.region as HomeRegion))!;
        expect(w, `${c.region} sang ${d.region}`).not.toBeNull();
        expect(getZone(w.zone)!.region).toBe(d.region);
        expect(w.tran).toBe(d.home);
        expect([w.x, w.y]).toEqual([world.zone!.tran!.x, world.zone!.tran!.y]);
      }
  });

  it('bấm G: đi bộ tới trận, đứng trong trận thì bước sang được, sang rồi thì G đi tiếp tới người cần gặp', () => {
    sang('viem', 'tuyet');
    const id = mainId(1, 'tuyet');
    game.foes = [];
    expect(walkToQuest(id)).toBe(true);
    expect(walking()!.tran).toBe('bt_thon');
    di(40);
    expect(walking()).toBeNull();
    expect(nearTran()).toBe(true);
    expect(game.zoneNotice?.text).toContain(getZone('bt_thon')!.name);
    // đứng sẵn trong trận mà bấm nữa thì chỉ nhắc, không đi vòng vòng
    expect(walkToQuest(id)).toBe(false);
    expect(walking()).toBeNull();
    expect(travelDeny('bt_thon')).toBeNull();
    expect(travelTo('bt_thon')).toBe(true);
    game.foes = [];
    run(2.5);
    expect(world.zone!.id).toBe('bt_thon');
    expect(questWay(id)!.tran).toBeUndefined();
    expect(walkToQuest(id)).toBe(true);
    expect(walking()!.nguoi).toBeTruthy();
  });

  it('đang làm dở việc bên kia mà về nhà thì bước nào cũng có mũi tên dẫn tới trận', () => {
    for (const reg of ['truc', 'dao'] as HomeRegion[])
      for (const q of QUEST_LIST.filter((v) => v.vung && v.vung != reg && v.vung != 'giua')) {
        sang(reg, q.vung as HomeRegion);
        q.goals.forEach((g, i) => {
          if (g.t == 'realm' || g.t == 'boss' || !['talk', 'reach', 'collect', 'kill', 'drop'].includes(g.t)) return;
          prog.nv.active = { [q.id]: q.goals.map((k, j) => (j < i ? ('n' in k && k.n) || 1 : 0)) };
          if (questStep(q.id) != i) return;
          const w = questWay(q.id);
          // người chỉ có mặt khi đủ điều kiện, quái dùng chung mọi đại lục: không bắt buộc phải sang
          if (w) expect(getZone(w.zone)!.region == reg || !!w.tran, `${q.id} bước ${i}`).toBe(true);
          else expect(['talk', 'collect'], `${q.id} bước ${i} ${g.t}`).toContain(g.t);
        });
      }
  });

  it('đang ở khu không có trận thì đi qua cổng tới khu có trận', () => {
    sang('tuyet', 'dao', 'bt_nguyen');
    game.foes = [];
    expect(world.zone!.tran).toBeUndefined();
    expect(walkToQuest(mainId(1, 'dao'))).toBe(true);
    di(90);
    expect(nearTran()).toBe(true);
  });

  it('chưa đủ cảnh giới hay chưa đủ linh thạch thì nói rõ, không dắt đi cho mất công', () => {
    sang('truc', 'viem');
    prog.coin = 0;
    expect(crossDeny()).toMatch(/tốn/);
    expect(walkToQuest(mainId(1, 'viem'))).toBe(false);
    expect(game.zoneNotice?.text).toMatch(/tốn/);
    prog.coin = 500;
    prog.stage = 1;
    expect(walkToQuest(mainId(1, 'viem'))).toBe(false);
    expect(game.zoneNotice?.text).toMatch(/cần đạt/);
  });

  it('Vấn Kiếp Đài và tháp không bị coi là lối đi sang đại lục khác', () => {
    sang('dao', 'truc');
    const nguoi = getZone(homeOf('truc'))!.npcs[0].id;
    const w = wayToNpc(nguoi)!;
    expect(w.tran).toBe(homeOf('truc'));
    const cong = world.zone!.gates.find((g) => getZone(g.to)?.kiep)!;
    expect([w.x, w.y]).not.toEqual([cong.x, cong.y]);
  });
});
