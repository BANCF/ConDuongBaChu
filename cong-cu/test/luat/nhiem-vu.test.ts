// Luật nhiệm vụ (T08, T14, T15, T16, docs/26 tới docs/28): bảng việc đúng, chỗ phải tới đi được, đếm, trả, lưu, mở vũ khí.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ATLAS, WATER_MASK } from '../../../src/assets';
import { questWay, syncMarkers, trackLines, wayToNpc } from '../../../src/core/chi-duong';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { foeQuestCountKey, spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import {
  CHAPTER_ONE,
  acceptQuest,
  activeQuests,
  bumpGoal,
  canOffer,
  chapterDone,
  goalCount,
  goalNeed,
  goalsOf,
  isActive,
  isDone,
  isReady,
  mainId,
  noteFeat,
  openQuests,
  questOf,
  rewardExp,
  setTracked,
  turnIn,
  weaponOpen,
} from '../../../src/core/nhiem-vu';
import { checkGateNeed, enterZone, npcHere } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { build, game } from '../../../src/core/state';
import { findPath } from '../../../src/core/tim-duong';
import { getZone, world } from '../../../src/core/world';
import { QUEST_ITEMS, QUEST_LIST, QUEST_PLACES } from '../../../src/data/nhiem-vu';
import { CONTINENTS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { REGIONS } from '../../../src/data/regions';
import { migrateSave } from '../../../src/save/migrate';
import { createNewSave, validateSave } from '../../../src/save/schema';
import type { RegionId } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

const LANDS = CONTINENTS.map((c) => c.region);
const mains = (r: RegionId) => QUEST_LIST.filter((q) => q.loai == 'chinh' && q.vung == r);
const zonesOf = (r: RegionId) =>
  Object.keys(ZONES)
    .map((id) => getZone(id)!)
    .filter((z) => z.region == r);

function start(reg: RegionId = 'tuyet', wp: any[] = [], root: any[] = ['hoa', 'loi']) {
  setProgress(defaultProgress());
  open({ reg, wp, root }, 'world', 5);
  enterZone(CONTINENTS.find((c) => c.region == reg)!.home, null);
}

/** Làm xong một việc bằng luật, không cần đánh */
function doQuest(id: string) {
  const q = questOf(id)!;
  if (!isActive(id)) expect(acceptQuest(id), `nhận ${id}`).toBe(true);
  q.goals.forEach((g, i) => bumpGoal(id, i, goalNeed(g)));
  expect(isReady(id), `đủ ${id}`).toBe(true);
  expect(turnIn(id), `trả ${id}`).toBe(true);
}

beforeEach(() => start());
afterEach(() => {
  release();
  setProgress(defaultProgress());
});

describe('bảng nhiệm vụ', () => {
  it('mỗi đại lục có chương đầu sáu việc chính, chương hai bốn việc (T35), nối tiếp nhau, và ba việc phụ; mã không trùng', () => {
    expect(new Set(QUEST_LIST.map((q) => q.id)).size).toBe(QUEST_LIST.length);
    for (const r of LANDS) {
      const m = mains(r);
      expect(m, r).toHaveLength(CHAPTER_ONE + 4);
      // chương hai mở đầu bằng việc lên Trúc Cơ
      expect(m[CHAPTER_ONE].goals[0]).toEqual({ t: 'realm', realm: 2, stage: 1 });
      expect(m[CHAPTER_ONE].lanLuot).toBe(true);
      m.forEach((q, i) => expect(q.sau ?? [], q.id).toEqual(i ? [m[i - 1].id] : []));
      expect(QUEST_LIST.filter((q) => q.loai == 'phu' && q.vung == r)).toHaveLength(3);
    }
    expect(QUEST_LIST.filter((q) => q.loai == 'he_thong')).toHaveLength(3);
  });

  it('người giao, quái, món, chỗ tới đều có thật trong đại lục đó', () => {
    for (const q of QUEST_LIST) {
      for (const s of q.sau ?? []) expect(s[0] == '*' || !!questOf(s), `${q.id} sau ${s}`).toBe(true);
      if (q.loai == 'he_thong') continue;
      const zs = zonesOf(q.vung!);
      const people = zs.flatMap((z) => z.npcs.map((n) => n.id));
      for (const who of [q.giao!, q.tra ?? q.giao!]) expect(people, `${q.id} ${who}`).toContain(who);
      for (const g of q.goals) {
        const packs = zs.flatMap((z) => z.packs);
        if (g.t == 'kill' || g.t == 'drop')
          expect(
            packs.some((p) => foeQuestCountKey(p) == g.la),
            `${q.id} ${g.la}`,
          ).toBe(true);
        if (g.t == 'collect') {
          const n = zs.flatMap((z) => z.pickups).filter((k) => k.item == g.item).length;
          expect(n, `${q.id} ${g.item}`).toBeGreaterThanOrEqual(g.n);
        }
        if (g.t == 'collect' || g.t == 'drop') expect(QUEST_ITEMS[g.item], g.item).toBeDefined();
        if (g.t == 'reach')
          expect(
            zs.some((z) => z.spots.some((s) => s.id == g.spot)),
            `${q.id} ${g.spot}`,
          ).toBe(true);
        if (g.t == 'talk') expect(people, `${q.id} ${g.npc}`).toContain(g.npc);
        if (g.t == 'boss') expect(packs.some((p) => p.k == 'boss')).toBe(true);
      }
    }
    for (const [k, d] of Object.entries(QUEST_ITEMS)) if (d.ic) expect(ATLAS[d.ic], `${k} ${d.ic}`).toBeDefined();
  });

  for (const [id, add] of Object.entries(QUEST_PLACES))
    it(`${id}: mọi người, món, chỗ tới, bãi quái của nhiệm vụ đều đi bộ tới được từ cổng`, () => {
      const z = getZone(id)!;
      const f = join(ROOT, `public/assets/nen/${z.bg ?? id}.nuoc.bin`);
      expect(existsSync(f), f).toBe(true);
      WATER_MASK[z.bg ?? id] = new Uint8Array(readFileSync(f));
      start(REGIONS[z.region].hoang ? 'tuyet' : z.region);
      enterZone(id, z.gates[0].id);
      const from = { x: game.p.x, y: game.p.y };
      const all = [...(add.npcs ?? []), ...(add.spots ?? []), ...(add.pickups ?? []), ...(add.packs ?? [])];
      for (const o of all) {
        const way = findPath(from, o);
        const end = way?.at(-1);
        const name = `${id} ${(o as any).item ?? (o as any).id} ${o.x},${o.y}`;
        expect(way, name).not.toBeNull();
        // nhặt trong tầm 22, đứng trong vòng chỗ tới, nói chuyện trong tầm 44
        expect(Math.hypot(end!.x - o.x, end!.y - o.y), name).toBeLessThan((add.pickups as any[])?.includes(o) ? 20 : 34);
      }
    });
});

describe('nhận, làm, trả', () => {
  it('nhân vật mới chỉ thấy việc của đại lục mình, xong chương mới thấy nơi khác', () => {
    for (const r of LANDS) {
      start(r);
      expect(openQuests().map((q) => q.id)).toEqual([mainId(1)]);
      for (let n = 1; n <= 6; n++) doQuest(mainId(n));
      expect(chapterDone()).toBe(true);
      const lands = new Set(
        openQuests()
          .filter((q) => q.loai == 'chinh')
          .map((q) => q.vung),
      );
      // chương đầu của ba nơi kia, và chương hai ở nơi mình (T35)
      expect(lands, r).toEqual(new Set(LANDS));
      expect(
        openQuests()
          .filter((q) => q.loai == 'chinh' && q.vung == r)
          .map((q) => q.id),
      ).toEqual([mainId(CHAPTER_ONE + 1)]);
    }
  });

  it('việc số 1 cho bình, việc số 2 mở vũ khí', () => {
    expect(game.p.potions).toBe(0);
    doQuest('bt1');
    expect(game.p.potions).toBe(build.org == 'tien' ? 4 : 3);
    expect(weaponOpen()).toBe(false);
    doQuest('bt2');
    expect(weaponOpen()).toBe(true);
    expect(trackLines()[0]).toMatchObject({ ten: 'Nhận vũ khí', xong: true });
  });

  it('đếm dư thì dừng ở mức cần, trả hai lần chỉ thưởng một lần', () => {
    doQuest('bt1');
    acceptQuest('bt2');
    const { exp, coin } = prog;
    expect(turnIn('bt2')).toBe(false);
    bumpGoal('bt2', 0, 99);
    expect(goalCount('bt2', 0)).toBe(3);
    expect(turnIn('bt2')).toBe(true);
    expect([prog.exp - exp, prog.coin - coin]).toEqual([rewardExp(questOf('bt2')!), 90]);
    expect(turnIn('bt2')).toBe(false);
    expect(acceptQuest('bt2')).toBe(false);
    expect(prog.coin - coin).toBe(90);
  });

  it('hạ quái trước khi nhận thì không tính; hạ đúng loại, đúng đại lục mới tính', () => {
    const kill = (k: string) => {
      const e = spawnFoe(k as 'da', game.p.x + 60, game.p.y);
      killFoe(e);
    };
    doQuest('bt1');
    kill('da');
    acceptQuest('bt2');
    expect(goalCount('bt2', 0)).toBe(0);
    kill('truc');
    expect(goalCount('bt2', 0)).toBe(0);
    kill('da');
    expect(goalCount('bt2', 0)).toBe(1);
  });

  it('việc làm lần lượt: bước sau chỉ tính khi bước trước đã xong', () => {
    doQuest('bt1');
    doQuest('bt2');
    acceptQuest('bt3');
    expect(bumpGoal('bt3', 1, 5)).toBe(false);
    expect(goalCount('bt3', 1)).toBe(0);
    expect(bumpGoal('bt3', 0)).toBe(true);
    expect(bumpGoal('bt3', 1, 5)).toBe(true);
  });

  it('nhặt món nằm trên đất: chỉ khi đang có việc, nhặt xong thì chờ rồi hiện lại', () => {
    prog.nv.done.push('bt1', 'bt2', 'bt3');
    enterZone('bt_nguyen', 'tay');
    game.foes = [];
    const at = getZone('bt_nguyen')!.pickups.find((k) => k.item == 'han_tinh')!;
    const stand = () => {
      game.p.x = at.x;
      game.p.y = at.y + 4;
      run(0.1);
    };
    stand();
    expect(game.nhat!.find((k) => k.x == at.x)!.t).toBe(0);
    acceptQuest('bt4');
    stand();
    expect(goalCount('bt4', 0)).toBe(1);
    stand();
    expect(goalCount('bt4', 0)).toBe(1);
    expect(game.nhat!.find((k) => k.x == at.x)!.t).toBeGreaterThan(15);
  });

  it('quái để lại món nhiệm vụ không quá ba con thì chắc chắn có một', () => {
    prog.nv.done.push('bt1', 'bt2', 'bt3');
    acceptQuest('btp1');
    for (let i = 0; i < 15; i++) {
      const e = spawnFoe('truc', game.p.x + 8, game.p.y);
      killFoe(e);
      run(1.4);
    }
    expect(goalCount('btp1', 0)).toBe(5);
  });

  it('mục tiêu Hệ Thống: né xuyên đòn, hạ liền mất máu thì đếm lại', () => {
    prog.nv.active.ht1 = [0];
    prog.nv.active.ht3 = [4];
    game.p.x = 1100;
    game.p.y = 120;
    game.foes = [];
    game.chuoiSach = 4;
    game.p.ma = 0;
    dodgeRoll();
    hurtHero(10);
    expect(goalCount('ht1', 0)).toBe(1);
    expect(goalCount('ht3', 0)).toBe(4);
    run(1);
    game.p.invulnT = 0;
    hurtHero(10);
    expect(goalCount('ht3', 0)).toBe(0);
  });

  it('đơn linh căn thì việc phản ứng đổi thành đòn kết chuỗi', () => {
    expect(goalsOf(questOf('ht2')!)[0]).toMatchObject({ feat: 'phan_ung' });
    build.root = ['hoa'];
    expect(goalsOf(questOf('ht2')!)[0]).toMatchObject({ feat: 'don_ket' });
    prog.nv.active.ht2 = [0];
    noteFeat('phan_ung');
    expect(goalCount('ht2', 0)).toBe(0);
    noteFeat('don_ket');
    expect(goalCount('ht2', 0)).toBe(1);
  });

  it('Hệ Thống tự giao sau việc số 2, xong thì tự thưởng', () => {
    doQuest('bt1');
    run(0.1);
    expect(isActive('ht1')).toBe(false);
    doQuest('bt2');
    run(0.1);
    expect(isActive('ht1')).toBe(true);
    game.talk = null;
    game.canhCho = [];
    bumpGoal('ht1', 0, 5);
    run(0.1);
    expect(isDone('ht1')).toBe(true);
    expect(prog.nv.diem).toBe(1);
  });

  it('theo dõi tối đa ba việc, việc chính mới nhận lên đầu', () => {
    doQuest('bt1');
    doQuest('bt2');
    prog.nv.active.ht1 = [0];
    prog.nv.done.push('bt3');
    acceptQuest('btp1');
    acceptQuest('btp2');
    acceptQuest('btp3');
    acceptQuest('bt4');
    expect(prog.nv.theo).toHaveLength(3);
    expect(prog.nv.theo[0]).toBe('bt4');
    setTracked('bt4', false);
    expect(prog.nv.theo).not.toContain('bt4');
    setTracked('btp3', true);
    expect(prog.nv.theo[0]).toBe('btp3');
  });
});

describe('chỉ đường và người trong khu', () => {
  it('việc chưa nhận thì chỉ tới người giao, trả xong thì thôi (lỗi cũ: mở trang Nhiệm vụ trước khi nhận việc đầu là văng lỗi)', () => {
    const giver = getZone('bt_thon')!.npcs.find((n) => n.id == 'hanbatung')!;
    expect(questWay('bt1')).toEqual({ zone: 'bt_thon', x: giver.x, y: giver.y });
    prog.nv.done = ['bt1', 'bt2'];
    prog.nv.active = {};
    expect(questWay('bt1')).toBeNull();
    expect(questWay('bt2')).toBeNull();
  });

  it('dòng theo dõi chỉ tới người giao, rồi tới bãi quái, rồi về trả', () => {
    expect(trackLines()[0]).toMatchObject({ id: 'bt1', chu: 'Gặp Hàn Bá Tùng', way: { zone: 'bt_thon' } });
    doQuest('bt1');
    acceptQuest('bt2');
    expect(questWay('bt2')?.zone).toBe('bt_thon');
    bumpGoal('bt2', 0, 3);
    const smith = getZone('bt_thon')!.npcs.find((n) => n.id == 'thachdainguu')!;
    expect(questWay('bt2')).toEqual({ zone: 'bt_thon', x: smith.x, y: smith.y });
    syncMarkers();
    expect(game.markers!.find((m) => m.x == smith.x)?.chu).toBe('?');
  });

  it('mục tiêu ở khu khác thì chỉ tới cổng phải đi', () => {
    prog.nv.done.push('bt1', 'bt2', 'bt3', 'bt4');
    acceptQuest('bt5');
    const w = questWay('bt5')!;
    const gate = getZone('bt_thon')!.gates.find((g) => g.to == 'bt_nguyen')!;
    expect(w).toEqual({ zone: 'bt_dong', x: gate.x, y: gate.y });
  });

  it('Tiểu Mai rời thôn trong việc Dấu chân nhỏ, về lại khi việc xong', () => {
    const kid = () => getZone('bt_thon')!.npcs.find((n) => n.id == 'tieutuyet')!;
    expect(npcHere(kid())).toBe(true);
    prog.nv.done.push('bt1', 'bt2');
    acceptQuest('bt3');
    expect(npcHere(kid())).toBe(false);
    expect(wayToNpc('tieutuyet')?.zone).toBe('bt_nguyen');
    bumpGoal('bt3', 0);
    bumpGoal('bt3', 1, 10);
    expect(npcHere(kid())).toBe(true);
  });

  it('bãi quái riêng của việc số 2 chỉ có lúc đang làm việc đó', () => {
    for (const r of LANDS) {
      start(r);
      const id = mainId(2);
      const z = getZone(world.zone!.id)!;
      const pack = z.packs.find((p) => p.need?.luc?.[0] == id)!;
      const n = () => game.foes.filter((e) => e.packId == pack.id && !e.dead).length;
      expect(n(), r).toBe(0);
      doQuest(mainId(1));
      acceptQuest(id);
      run(1);
      expect(n(), r).toBe(3);
      expect(game.foes.find((e) => e.packId == pack.id)!.them, r).toBeTruthy();
      bumpGoal(id, 0, 3);
      run(1);
      expect(n(), r).toBe(0);
    }
  });

  it('không cổng nào khóa bằng nhiệm vụ', () => {
    for (const z of Object.values(ZONES)) {
      for (const g of z.gates) expect(checkGateNeed({ done: g.need?.done }), `${z.id}.${g.id}`).toBeNull();
    }
  });
});

describe('bản lưu', () => {
  it('đang làm dở thì lưu và mở lại đúng số đã đếm', () => {
    const s = createNewSave(1, { ...build }, 'Vân Hạc');
    s.progress.nv = { active: { bt4: [3, 2] }, done: ['bt1', 'bt2', 'bt3'], theo: ['bt4'], diem: 1 };
    const back = validateSave(JSON.parse(JSON.stringify(s)));
    expect(back.ok && back.value.progress.nv).toEqual(s.progress.nv);
  });

  it('số đếm dư, việc lạ, việc vừa xong vừa đang làm thì được dọn', () => {
    const s = createNewSave(1, { ...build }, 'Vân Hạc') as any;
    s.progress.nv = {
      active: { bt4: [99], zzz: [1], bt1: [] },
      done: ['bt1', 'bt1', 'la'],
      theo: ['bt4', 'zzz', 'bt1'],
      diem: 0,
    };
    const back = validateSave(s);
    expect(back.ok && back.value.progress.nv).toEqual({ active: { bt4: [6, 0] }, done: ['bt1'], theo: ['bt4'], diem: 0 });
    s.progress.nv.diem = -1;
    expect(validateSave(s).ok).toBe(false);
  });

  it('bản 9 lên bản 10: có sổ nhiệm vụ trống, đồ đạc giữ nguyên', () => {
    const s = createNewSave(1, { ...build, wp: ['kiem'] }, 'Vân Hạc') as any;
    delete s.progress.nv;
    s.version = 9;
    s.progress.coin = 777;
    const r = migrateSave(s);
    expect(r.status).toBe('ok');
    if (r.status == 'ok') {
      expect(r.save.progress.nv).toEqual({ active: {}, done: [], theo: [], diem: 0 });
      expect(r.save.progress.coin).toBe(777);
    }
  });
});

it('người có tên đều có cách gọi và câu chào', () => {
  for (const [id, n] of Object.entries(NPCS)) {
    expect(n.call.length, id).toBeGreaterThan(0);
    expect(n.hello.length, id).toBeGreaterThan(10);
  }
  expect(activeQuests()).toEqual([]);
  expect(canOffer(questOf('bt1')!)).toBe(true);
});
