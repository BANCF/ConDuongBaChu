// Luật đột phá đại cảnh giới và Thiên Kiếp (T03, docs/12): ai được lên đài, trượt mất gì, sét báo trước bao lâu, qua kiếp được gì.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { WATER_MASK } from '../../../src/assets';
import { guideText } from '../../../src/core/chi-dan';
import { smiteHero } from '../../../src/core/damage';
import { on } from '../../../src/core/events';
import { mainId } from '../../../src/core/nhiem-vu';
import { checkGateNeed, enterZone } from '../../../src/core/packs';
import { defaultProgress, expNeed, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { whyCannotMeditate } from '../../../src/core/thien';
import {
  atKiep,
  closeKiep,
  condense,
  kiepDeny,
  kiepHit,
  kiepRate,
  kiepRunning,
  kiepStatus,
  kiepWaveSec,
  kiepWaves,
  startKiep,
  wavePlan,
} from '../../../src/core/thien-kiep';
import { mapObstacles, world } from '../../../src/core/world';
import { CONTINENTS } from '../../../src/data/the-gioi/dai-luc';
import { KIEP_ZONES, KIEP_ZONE_ID } from '../../../src/data/the-gioi/van-kiep';
import {
  KIEP,
  KIEP_BIG_WARN,
  KIEP_DAI,
  KIEP_GAP,
  KIEP_HIT,
  KIEP_LOI,
  KIEP_LOI_DAN,
  KIEP_LOSS,
  KIEP_REST,
  KIEP_SEC,
  KIEP_TU,
  KIEP_WARN,
} from '../../../src/data/thien-kiep';
import { exitSpot } from '../../../src/core/bi-canh';
import { cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import type { Build, RegionId } from '../../../src/types';
import { ROOT, open, run, seed } from '../san';

beforeAll(() => {
  WATER_MASK.van_kiep = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/van_kiep.nuoc.bin`));
});
afterEach(() => setProgress(defaultProgress()));

/** Sáu việc của chương đầu */
const chapter = () => [1, 2, 3, 4, 5, 6].map((i) => mainId(i));

/** Viên mãn đầy tu vi, xong chương đầu, đứng giữa đài */
function ready(b: Partial<Build> = {}, n = 1, done = true) {
  setProgress({ ...defaultProgress(), stage: 4 });
  open({ reg: 'tuyet', org: 'tien', root: ['hoa'], wp: ['kiem'], ...b }, 'world', n);
  prog.exp = expNeed();
  if (done) prog.nv.done = chapter();
  enterZone(KIEP_ZONE_ID[(b.reg ?? 'tuyet') as RegionId], 'ra');
  run(0.6);
  game.talk = null;
  game.canhCho = [];
  game.p.x = KIEP_DAI.x;
  game.p.y = KIEP_DAI.y;
}

describe('lên Vấn Kiếp Đài', () => {
  it('cổng ở khu 1 của cả bốn đại lục, chỉ mở khi Viên mãn đầy tu vi và xong chương đầu', () => {
    for (const c of CONTINENTS) {
      setProgress({ ...defaultProgress(), stage: 4 });
      open({ reg: c.region, wp: ['kiem'] }, 'world');
      enterZone(c.home, null);
      const g = world.zone!.gates.find((q) => q.id === 'kiep')!;
      expect(g.to, c.region).toBe(KIEP_ZONE_ID[c.region]);
      expect(checkGateNeed(g.need)).toContain('đầy tu vi');
      prog.exp = expNeed();
      expect(checkGateNeed(g.need)).toContain('nhiệm vụ');
      expect(guideText(false)).toContain('Vấn Kiếp Đài mở cổng');
      prog.nv.done = chapter();
      expect(checkGateNeed(g.need)).toBeNull();
      expect(guideText(false)).toContain('Vấn Kiếp Đài');
      const back = KIEP_ZONES[g.to].gates[0];
      expect(back).toMatchObject({ to: world.zone!.id, at: 'kiep' });
      expect(exitSpot(KIEP_ZONES[g.to])).toEqual({ zone: world.zone!.id, x: g.x, y: g.y });
    }
  });

  it('mặt đài không vướng gì: không cột, không vực trong tầm né sét', () => {
    ready();
    const obs = mapObstacles();
    for (let a = 0; a < 48; a++)
      for (const k of [0, 0.4, 0.8, 0.96]) {
        const x = KIEP_DAI.x + Math.cos((a / 24) * Math.PI) * KIEP_DAI.r * k;
        const y = KIEP_DAI.y + Math.sin((a / 24) * Math.PI) * KIEP_DAI.r * 0.75 * k;
        expect(world.wet(x, y), `${x},${y}`).toBe(false);
        expect(obs.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 8)).toBe(false);
      }
  });

  it('lần đầu đặt chân lên thì Hệ Thống dẫn lời, lần sau thôi', () => {
    ready();
    run(0.6);
    setProgress({ ...defaultProgress(), stage: 4 });
    open({ reg: 'tuyet', wp: ['kiem'] }, 'world');
    prog.exp = expNeed();
    prog.nv.done = chapter();
    enterZone('vk_tuyet', 'ra');
    run(1);
    expect(game.talk?.lines).toEqual(KIEP_LOI_DAN);
    game.talk = null;
    enterZone('bt_thon', 'kiep');
    enterZone('vk_tuyet', 'ra');
    run(1);
    expect(game.talk?.lines).not.toEqual(KIEP_LOI_DAN);
  });
});

describe('ngưng tụ', () => {
  it('phải đứng giữa đài; đang ngưng tụ thì cổng khóa, không ngồi thiền được', () => {
    ready();
    game.p.x += 120;
    expect(atKiep()).toBe(false);
    expect(condense()).toBe(false);
    game.p.x -= 100;
    expect(condense()).toBe(true);
    expect(kiepRunning()).toBe(true);
    expect(whyCannotMeditate()).toBeTruthy();
    expect(kiepStatus()).toContain('Trúc Cơ');
    run(KIEP_TU * 0.8);
    expect(Math.hypot(game.p.x - KIEP_DAI.x, game.p.y - KIEP_DAI.y)).toBeLessThan(2);
  });

  it('trượt: mất đúng 10% tu vi, lần sau thêm 10%, không quá 95%, và lưu lại được', () => {
    ready();
    expect(kiepRate()).toBeCloseTo(KIEP[0][0]);
    const need = expNeed();
    condense();
    Math.random = () => 0.999;
    run(KIEP_TU + 0.1);
    expect(game.kiep?.phase).toBe('truot');
    expect(prog.exp).toBe(need - Math.round(need * KIEP_LOSS));
    expect(prog.stage).toBe(4);
    expect(kiepRate()).toBeCloseTo(KIEP[0][0] + 0.1);
    expect(kiepDeny()).toContain('đầy tu vi');
    closeKiep();
    expect(game.kiep ?? null).toBeNull();
    prog.failStreak = 9;
    expect(kiepRate()).toBe(0.95);
    const s = createNewSave(
      1,
      { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'], look: DEFAULT_LOOK } as Build,
      'Vân Hạc',
    );
    s.progress = cloneProgressSave(prog);
    const back = validateSave(JSON.parse(JSON.stringify(s)));
    expect(back.ok && back.value.progress.failStreak).toBe(9);
  });

  it('tỷ lệ thành gần đúng 80% qua 400 lần', () => {
    let win = 0;
    ready();
    seed(77);
    for (let i = 0; i < 400; i++) {
      game.kiep = null;
      game.fx = [];
      prog.exp = expNeed();
      prog.failStreak = 0;
      condense();
      game.kiep!.w = KIEP_TU;
      run(1 / 60);
      if ((game.kiep!.phase as string) == 'mo') win++;
    }
    expect(win / 400).toBeGreaterThan(0.74);
    expect(win / 400).toBeLessThan(0.86);
  });

  it('càng lên cao càng khó và càng nhiều sét', () => {
    for (let i = 1; i < KIEP.length; i++) {
      expect(KIEP[i][0]).toBeLessThan(KIEP[i - 1][0]);
      expect(KIEP[i][1]).toBeGreaterThan(KIEP[i - 1][1]);
    }
    setProgress({ ...defaultProgress(), stage: 4 });
    open({ org: 'tien' }, 'world');
    expect(kiepWaves()).toBe(3);
    open({ org: 'ma' }, 'world');
    expect(kiepWaves()).toBe(5);
  });
});

describe('Thiên Kiếp', () => {
  it('trận đầu dài đúng một phút, đợt sau dày sét hơn đợt trước, luôn có quãng nghỉ', () => {
    for (const n of [3, 5, 7]) {
      expect(kiepWaveSec(n) * n).toBeGreaterThanOrEqual(KIEP_SEC);
      let last = 0;
      for (let i = 0; i < n; i++) {
        const plan = wavePlan(i, n);
        expect(plan.length).toBeGreaterThanOrEqual(Math.min(last, plan.length));
        last = plan.length;
        for (let j = 1; j < plan.length; j++) expect(plan[j][0] - plan[j - 1][0]).toBeGreaterThanOrEqual(KIEP_GAP - 1e-9);
        // loạt cuối đánh xong trước lúc nghỉ
        expect(plan.at(-1)![1]).toBe('lon');
        expect(plan.at(-1)![0] + KIEP_BIG_WARN).toBeLessThanOrEqual(kiepWaveSec(n) - KIEP_REST + 1e-9);
      }
    }
  });

  it('tia nào cũng có vòng đỏ báo trước ít nhất 0,9 giây; không quá 3 lần chớp trong một giây', () => {
    ready();
    startKiep();
    const seen = new Set<number>();
    const flashes: number[] = [];
    let n = 0;
    run(64, () => {
      game.p.hp = game.p.max;
      for (const z of game.dangerZones) {
        if (!seen.has(z.id)) {
          seen.add(z.id);
          expect(z.endAt - z.createdAt).toBeGreaterThanOrEqual(KIEP_WARN - 1e-9);
          expect(z.createdAt).toBeGreaterThanOrEqual(game.t - 0.02);
        }
      }
      if (game.kiep!.flashes > n) {
        n = game.kiep!.flashes;
        flashes.push(game.t);
      }
    });
    expect(seen.size).toBeGreaterThan(50);
    expect(game.kiep?.phase).toBe('qua');
    for (let i = 3; i < flashes.length; i++) expect(flashes[i] - flashes[i - 3]).toBeGreaterThan(1);
  });

  it('người chưa có gì trên mình trúng một tia mất 22% sinh lực đầy, linh căn Lôi nhẹ hơn 20% (T55); lướt né thì không mất', () => {
    ready();
    expect(kiepHit()).toBe(KIEP_HIT);
    startKiep();
    const p = game.p;
    p.hp = p.max;
    expect(smiteHero(kiepHit())).toBe(true);
    expect(p.hp / p.max).toBeCloseTo(1 - KIEP_HIT, 6);
    p.invulnT = 0.3;
    expect(smiteHero(kiepHit())).toBe(false);
    ready({ root: ['loi'] });
    expect(kiepHit()).toBeCloseTo(KIEP_HIT * KIEP_LOI, 6);
  });

  it('không bị đẩy khỏi mặt đài, sét đang giáng thì không tự hồi máu', () => {
    ready();
    startKiep();
    game.p.hp = game.p.max * 0.5;
    run(5, () => {
      game.p.x += 9;
      game.p.invulnT = 1;
    });
    expect(Math.hypot(game.p.x - KIEP_DAI.x, (game.p.y - KIEP_DAI.y) / 0.75)).toBeLessThanOrEqual(KIEP_DAI.r);
    expect(game.p.hp).toBeCloseTo(game.p.max * 0.5, 0);
  });

  it('qua kiếp: lên Trúc Cơ Sơ kỳ, tu vi về 0, chỉ số tăng, quên các lần trượt', () => {
    ready();
    prog.failStreak = 2;
    const before = heroStats();
    let ups = 0;
    on('levelup', () => ups++);
    startKiep();
    run(64, () => (game.p.hp = game.p.max));
    expect([prog.realm, prog.stage, prog.exp, prog.failStreak]).toEqual([2, 1, 0, 0]);
    expect(ups).toBe(1);
    const r = game.kiep!;
    expect(r.truoc.max).toBeCloseTo(before.max);
    expect(r.sau!.max).toBeGreaterThan(r.truoc.max * 1.2);
    expect(r.sau!.atk).toBeGreaterThan(r.truoc.atk);
    expect(kiepDeny()).toBeTruthy();
    // xuống núi được ngay
    closeKiep();
    expect(checkGateNeed(world.zone!.gates[0].need)).toBeNull();
  });

  it('gục giữa kiếp: về khu 1, mất 10% tu vi như trượt, không mất gì khác', () => {
    ready();
    prog.coin = 500;
    const need = expNeed();
    startKiep();
    run(3);
    game.p.invulnT = 0;
    game.p.hp = 1;
    expect(smiteHero(kiepHit())).toBe(true);
    run(2);
    expect(world.zone!.id).toBe('bt_thon');
    expect(game.kiep ?? null).toBeNull();
    expect(prog.exp).toBe(need - Math.round(need * KIEP_LOSS));
    expect(prog.failStreak).toBe(1);
    expect(prog.realm).toBe(1);
    expect(prog.coin).toBe(500);
  });

  it('bỏ giữa chừng (tải lại trang) thì không mất cũng không được', () => {
    ready();
    startKiep();
    run(10, () => (game.p.hp = game.p.max));
    const s = cloneProgressSave(prog);
    expect([s.realm, s.stage, s.exp, s.failStreak]).toEqual([1, 4, expNeed(), 0]);
  });

  it('Yêu tu không hiện bản thể được, đang hiện thì phải thu lại', () => {
    ready({ org: 'yeu' });
    game.p.form = 6;
    startKiep();
    expect(game.p.form).toBe(0);
  });
});
