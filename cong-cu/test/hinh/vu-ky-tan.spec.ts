// T91 (docs/97): chụp đủ 60 vũ kỹ mới ở hai mốc (giữa chiêu và lúc chốt), chia năm cấp Hoàng, Huyền, Địa, Thiên, Linh.
import { expect, test, type Page } from '@playwright/test';
import { openWorld, playFor, SLOW } from './chung';
import { TAN_ARTS_B } from '../../../src/data/cong-phap-tan-b';
import { SKILLS_TAN } from '../../../src/data/skills-tan';

const capOf = (g: number) => Math.floor(g / 4);
const isCommon = (k: string) => k.startsWith('chung_');
const OUT = 'test-results/anti';

const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);

const CAP_CFG: { cap: number; ten: string; giua: number; chot: number }[] = [
  { cap: 0, ten: 'hoang', giua: 6, chot: 11 },
  { cap: 1, ten: 'huyen', giua: 14, chot: 22 },
  { cap: 2, ten: 'dia', giua: 32, chot: 70 },
  { cap: 3, ten: 'thien', giua: 54, chot: 98 },
  { cap: 4, ten: 'linh', giua: 72, chot: 128 },
];

const stage = (page: Page, w: string) =>
  page.evaluate((wp) => {
    const T = (window as any).T;
    T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: [wp, wp == 'dao' ? 'kiem' : 'dao'] });
    T.prog.mastery = { [wp]: 900 };
    T.prog.realm = 8;
    T.prog.stage = 1;
    T.game.p.weaponIdx = 0;
    T.setRunning(false);
    const g = T.game;
    g.foes = [];
    g.shots = [];
    g.fx = [];
    g.texts = [];
    g.seals = [];
    g.p.x = 560;
    g.p.y = 470;
    g.p.aim = 0;
    g.p.moving = false;
    g.p.link = 1;
    g.p.after = 0.5;
    for (const [x, y] of [
      [58, 0],
      [78, 22],
      [78, -22],
      [104, 6],
      [120, -14],
    ]) {
      T.spawnFoe('coc', 560 + x, 470 + y);
    }
    for (const f of g.foes) {
      f.burn = 3;
      f.slow = 3;
    }
    T.seedSeals(wp, 3);
    for (let i = 0; i < 16; i++) {
      T.stepGame(1 / 60);
    }
  }, w);

async function field(page: Page) {
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    T.game.p.x = 560;
    T.game.p.y = 470;
  });
  await playFor(page, 1200);
}

async function snap(page: Page, steps: number, path: string) {
  const peak = (await page.evaluate((n) => {
    const T = (window as any).T;
    let most = 0;
    for (let i = 0; i < n; i++) {
      T.stepGame(1 / 60);
      most = Math.max(most, T.game.fx.length + T.game.shots.length);
    }
    return most;
  }, steps)) as number;
  expect(peak, path).toBeLessThan(240);
  await playFor(page, 110);
  const at = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  await page.screenshot({ path, clip: { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 240), width: 680, height: 420 } });
}

test.describe('60 vũ kỹ mới T91 chia theo cấp', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const cfg of CAP_CFG) {
    test(`chụp vũ kỹ cấp ${cfg.ten} ở hai mốc giữa chiêu và lúc chốt`, async ({ page }) => {
      test.setTimeout(180_000 * SLOW);
      const ids = Object.keys(SKILLS_TAN).filter((k) => capOf(SKILLS_TAN[k].g!) == cfg.cap);
      expect(ids.length).toBeGreaterThan(0);
      const errors = await openWorld(page);
      await field(page);
      for (const k of ids) {
        const w = isCommon(k) ? 'kiem' : k.split('_')[0];
        await stage(page, w);
        await page.evaluate((id) => {
          const T = (window as any).T;
          T.castNow(id, T.game.foes[0]);
        }, k);
        await snap(page, cfg.giua, `${OUT}/vk-tan-${cfg.ten}-${k}-giua.png`);
        await snap(page, cfg.chot, `${OUT}/vk-tan-${cfg.ten}-${k}-chot.png`);
      }
      expect(errors).toEqual([]);
    });
  }

  test('chụp 16 thần thông công pháp mới đợt 2 lúc đang nở', async ({ page }) => {
    test.setTimeout(180_000 * SLOW);
    const errors = await openWorld(page);
    await field(page);
    for (const id of Object.keys(TAN_ARTS_B)) {
      await stage(page, 'kiem');
      await page.evaluate((k) => {
        const T = (window as any).T;
        T.prog.arts.known = { [k]: { t: 1, x: 0 } };
        T.prog.arts.chu = k;
        T.prog.arts.phu = [null, null];
        T.game.p.mpMax = 50000;
        T.game.p.mp = 50000;
        for (let i = 0; i < 16; i++) {
          T.stepGame(1 / 60);
        }
        const s = T.powerState();
        s.ready = {};
        const d = T.POWERS[k];
        const e = T.game.foes[0];
        T.game.p.hp = T.game.p.max * 0.5;
        T.game.p.mp = T.game.p.mpMax;
        T.game.p.moving = false;
        T.game.neLan = T.game.t;
        e.burn = 3;
        e.slow = 3;
        s.n[k] = (d.every ?? 1) - 1;
        if (d.when != 'nhip') {
          T.firePowers(d.when, d.when == 'ha' ? { x: e.x, y: e.y, a: 0 } : { e, x: d.when == 'luot' ? 560 : e.x, y: 470, a: 0 });
        }
      }, id);
      await snap(page, 18, `${OUT}/cp-tan-b-${id}-giua.png`);
      await snap(page, 38, `${OUT}/cp-tan-b-${id}-chot.png`);
    }
    expect(errors).toEqual([]);
  });
});
