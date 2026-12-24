// Luật nói chuyện (T07, docs/25): mọi câu vừa khung, đủ người, hai giới; phiên nói chạy đúng thứ tự, không tự nhận việc thay người chơi.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { keys } from '../../../src/core/input';
import { acceptQuest, bumpGoal, goalCount, isActive, isDone } from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game, setHeroName } from '../../../src/core/state';
import {
  TALK_GAP,
  callName,
  fillText,
  hasQuestTalk,
  speakerArt,
  speakerName,
  talkChoose,
  talkNext,
  talkSkip,
  talkTo,
} from '../../../src/core/thoai';
import { QUEST_ITEMS, QUEST_LIST, SPEAKERS } from '../../../src/data/nhiem-vu';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import type { Cau } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

const LONG_NAME = 'Vân Hạc Tiên Nhân';

const LINES: { at: string; npc: string | null; c: Cau }[] = QUEST_LIST.flatMap((q) => {
  const say = (at: string, npc: string | null, list: readonly Cau[]) =>
    list.map((c, i) => ({ at: `${q.id} ${at} ${i + 1}`, npc, c }));
  return [
    ...say('giao', q.giao ?? null, q.thoai.giao),
    ...say('đang', q.giao ?? null, q.thoai.dang),
    ...say('trả', q.tra ?? q.giao ?? null, q.thoai.tra),
    ...q.goals.flatMap((g, i) => [
      ...(g.t == 'talk' ? say(`bước ${i + 1}`, g.npc, g.thoai) : []),
      ...say(`cảnh ${i + 1}`, null, g.canh ?? []),
    ]),
  ];
});

const HELLO = Object.entries(NPCS).flatMap(([id, n]) =>
  [n.hello, n.xong, n.tay].filter(Boolean).map((s) => ({ at: `chào ${id}`, npc: id, c: [id, s!] as Cau })),
);

beforeEach(() => {
  setProgress(defaultProgress());
  open({ reg: 'tuyet', wp: [], root: ['hoa', 'loi'] }, 'world', 3);
  setHeroName('Vân Hạc');
  enterZone('bt_thon', null);
  game.t = 5;
});
afterEach(() => {
  release();
  setHeroName('');
  setProgress(defaultProgress());
});

describe('lời thoại', () => {
  it('mỗi câu tối đa 140 chữ với cả hai giới, hết câu có dấu, không gạch ngang dài, không còn chỗ trống chưa thay', () => {
    setHeroName(LONG_NAME);
    for (const { at, npc, c } of [...LINES, ...HELLO]) {
      for (const g of ['nam', 'nu'] as const) {
        const s = fillText(c, npc, g);
        expect(s.length, `${at} (${g}): ${s}`).toBeLessThanOrEqual(140);
        expect(s, at).not.toMatch(/[{}—–]/);
        expect(s, at).toMatch(/[.!?…]$/);
        expect(s, at).toMatch(/^["“]?[A-ZÀ-ỸĐ0-9]/);
      }
    }
  });

  it('ai nói cũng có tên và mặt thật', () => {
    for (const { at, c } of [...LINES, ...HELLO]) {
      const who = c[0];
      if (who == 'toi' || who == 'ke') continue;
      expect(NPCS[who] ?? SPEAKERS[who], `${at}: ${who}`).toBeDefined();
      expect(speakerName(who), at).toBeTruthy();
      const art = speakerArt(who);
      if (who != 'he_thong') expect(ATLAS[art!], `${who} ${art}`).toBeDefined();
    }
  });

  it('lúc giao 2 tới 6 câu, trả 1 tới 9 câu, hỏi lại 1 tới 2 câu', () => {
    for (const q of QUEST_LIST) {
      expect(q.thoai.giao.length, q.id).toBeGreaterThanOrEqual(2);
      expect(q.thoai.giao.length, q.id).toBeLessThanOrEqual(6);
      expect(q.thoai.tra.length, q.id).toBeLessThanOrEqual(9);
      if (q.loai != 'he_thong') expect(q.thoai.dang.length, q.id).toBeGreaterThan(0);
      expect(q.thoai.dang.length, q.id).toBeLessThanOrEqual(2);
      expect(q.tom.length, q.id).toBeLessThanOrEqual(110);
      expect(q.ket.length, q.id).toBeLessThanOrEqual(110);
    }
  });

  it('cách gọi đổi theo giới, không nhắc điều truyện chưa cho nói', () => {
    const two = Object.keys(NPCS).filter((id) => callName(id, 'nam') != callName(id, 'nu'));
    expect(two.length).toBeGreaterThan(5);
    for (const { at, c } of LINES) expect(c[1], at).not.toMatch(/Lạc Nam|Huyết Hoàng/);
  });

  it('mọi tên người, tên món, tên việc đều đã ghi trong docs/09', () => {
    const doc = readFileSync(join(ROOT, 'docs/09-noi-dung-truyen.md'), 'utf8').toLowerCase();
    const names = [
      ...Object.values(NPCS).map((n) => n.name),
      ...Object.values(SPEAKERS).map((n) => n.name),
      ...Object.values(QUEST_ITEMS).map((n) => n.n),
      ...QUEST_LIST.map((q) => q.ten),
      'Tiểu Bạch',
      'Huyết tinh',
      'Vọng Quy',
    ].filter(Boolean);
    expect(names.filter((n) => !doc.includes(n.toLowerCase()))).toEqual([]);
  });
});

describe('phiên nói chuyện', () => {
  const skipAll = () => {
    for (let i = 0; i < 20 && game.talk; i++) talkSkip();
  };

  it('bỏ qua chỉ tới câu cuối, để sau thì không nhận, chọn nhận mới nhận', () => {
    expect(hasQuestTalk('hanbatung')).toBe(true);
    talkTo('hanbatung');
    talkSkip();
    expect(game.talk?.i).toBe(game.talk!.lines.length - 1);
    talkNext();
    expect(game.talk).not.toBeNull();
    talkSkip();
    expect(game.talk).toBeNull();
    expect(isActive('bt1')).toBe(false);
    run(TALK_GAP + 0.1);
    talkTo('hanbatung');
    talkChoose('nhan');
    expect(isActive('bt1'), 'chưa tới câu cuối thì chưa chọn được').toBe(false);
    talkSkip();
    talkChoose('nhan');
    expect(isActive('bt1')).toBe(true);
  });

  it('vừa nói xong thì chưa mở lại ngay', () => {
    talkTo('hanbatung');
    talkSkip();
    talkChoose('thoi');
    expect(talkTo('hanbatung')).toBe(false);
    run(TALK_GAP + 0.1);
    expect(talkTo('hanbatung')).toBe(true);
  });

  it('trả việc là nói hết câu cuối, thưởng đúng một lần', () => {
    acceptQuest('bt1');
    talkTo('bachtocam');
    for (let i = 0; i < 10 && game.talk; i++) talkNext();
    expect(isDone('bt1')).toBe(true);
    expect(prog.coin).toBe(60);
    run(1);
    talkTo('bachtocam');
    skipAll();
    expect(prog.coin).toBe(60);
  });

  it('đang nói thì đứng yên, không đánh, không mất máu, quái bỏ đuổi', () => {
    enterZone('bt_nguyen', 'tay');
    run(1);
    const p = game.p;
    p.invulnT = 0;
    const e = game.foes.find((k) => k.packId && !k.dead)!;
    p.x = e.x + 50;
    p.y = e.y;
    game.foes = [e];
    e.aggro = true;
    talkTo('tieuve');
    expect(game.talk).not.toBeNull();
    const at = [p.x, p.y, p.hp];
    keys.KeyD = 1;
    keys.KeyJ = 1;
    run(1);
    hurtHero(50);
    expect([p.x, p.y, p.hp]).toEqual(at);
    expect(p.swing).toBeNull();
    expect(e.aggro && !e.retreat).toBeFalsy();
  });

  it('cảnh kể sau trận chờ hết giao chiến và chờ đóng sách mới mở', () => {
    prog.nv.done.push('bt1', 'bt2', 'ht1');
    enterZone('bt_nguyen', 'tay');
    run(1);
    acceptQuest('bt3');
    bumpGoal('bt3', 0);
    game.foes = [];
    const e = spawnFoe('da', game.p.x + 140, game.p.y);
    e.aggro = true;
    game.p.invulnT = 1e9;
    bumpGoal('bt3', 1, 10);
    expect(goalCount('bt3', 1)).toBe(10);
    run(0.2);
    expect(game.talk).toBeFalsy();
    game.foes = [];
    game.banTay = true;
    run(0.2);
    expect(game.talk).toBeFalsy();
    game.banTay = false;
    run(0.2);
    expect(game.talk?.lines[0][0]).toBe('ke');
  });

  it('thợ rèn chưa tới lúc đưa vũ khí thì nói câu riêng; xong chương thì đổi lời chào', () => {
    talkTo('thachdainguu');
    expect(game.talk?.lines[0][1]).toBe(NPCS.thachdainguu.tay ?? NPCS.thachdainguu.hello);
    skipAll();
    run(1);
    prog.nv.done.push('bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6', 'btp1', 'btp2', 'btp3', 'ht1', 'ht2', 'ht3');
    const free = (id: string) => !hasQuestTalk(id); // trưởng thôn còn việc của chương hai (T35)
    const who = Object.keys(NPCS).find((id) => NPCS[id].zone == 'bt_thon' && NPCS[id].xong && free(id))!;
    talkTo(who);
    expect(game.talk?.lines[0][1]).toBe(NPCS[who].xong);
  });
});
