// Bài kiểm trình duyệt T49 (docs/54): Thượng Không Phù Châu vào được mọi khu, cột gió bay được, chúa vùng ra đòn, chương bốn, thẻ Thế giới.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, T, fullSave, openWorld, playFor, SLOW } from './chung';

const KHU = ['pc_do', 'pc_ruong', 'pc_dien', 'pc_loi', 'pc_nhai'];
const hero = (zone = 'pc_do') =>
  fullSave({
    build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
    progress: { realm: 4, stage: 3, exp: 0, failStreak: 0 },
    world: { zone, x: 600, y: 560 },
  });

async function goZone(page: Page, zone: string) {
  await page.evaluate((z) => (window as any).T.enterZone(z, null), zone);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, zone);
  await page.waitForFunction(() => document.querySelector<HTMLElement>('#fade')?.hidden !== false);
  await playFor(page, 300);
}

for (const nhom of [KHU.slice(0, 2), KHU.slice(2, 4), KHU.slice(4)])
  test(`vào ${nhom.join(', ')}: nền nạp tối đa hai, chúa vùng ra đòn, không lỗi trang`, async ({ page }, info) => {
    test.setTimeout(90000 * SLOW);
    const errors = await openWorld(page, hero());
    for (const z of nhom) {
      await goZone(page, z);
      expect(await T<number>(page, 'T.info().groundKeys.length'), z).toBeLessThanOrEqual(2);
      expect(await T<number>(page, 'T.world.props.length'), z).toBeGreaterThan(70);
      await page.screenshot({ path: info.outputPath(`${z}.png`) });
      if (z === 'pc_do') continue;
      await page.evaluate(() => {
        const G = (window as any).T;
        const b = G.game.foes.find((e: any) => /_vuong$/.test(e.packId));
        G.game.p.x = b.x + 20;
        G.game.p.y = b.y + 70;
        let n = 0;
        for (let i = 0; i < 1500 && n < 3; i++) {
          G.game.p.invulnT = 9;
          G.stepGame(1 / 60);
          n = G.game.dangerZones?.length ?? 0;
        }
      });
      await playFor(page, 350);
      expect(await T<number>(page, 'T.game.dangerZones?.length ?? 0'), z).toBeGreaterThan(0);
      await page.screenshot({ path: info.outputPath(`${z}-chua.png`) });
    }
    expect(errors).toEqual([]);
  });

test('bước vào cột gió thì bay lên rồi đáp sang đảo kia; bản đồ lớn vẽ được lối gió', async ({ page }, info) => {
  test.setTimeout(90000 * SLOW);
  const errors = await openWorld(page, hero());
  await goZone(page, 'pc_ruong');
  const g = await T<{ x: number; y: number; toi: [number, number] }>(page, 'T.world.zone.gio[0]');
  await page.evaluate((q) => {
    const G = (window as any).T;
    G.game.foes = [];
    G.game.p.x = q.x - 60;
    G.game.p.y = q.y + 6;
  }, g);
  await playFor(page, 500);
  await page.screenshot({ path: info.outputPath('cot-gio.png') });
  await page.evaluate((q) => {
    const G = (window as any).T;
    G.setRunning(false);
    G.game.p.x = q.x;
    for (let i = 0; i < 30; i++) G.stepGame(1 / 60);
  }, g);
  expect(await T<boolean>(page, '!!T.game.gio')).toBe(true);
  await playFor(page, 60);
  await page.screenshot({ path: info.outputPath('dang-bay.png') });
  await page.evaluate(() => {
    const G = (window as any).T;
    for (let i = 0; i < 80; i++) G.stepGame(1 / 60);
    G.setRunning(true);
  });
  const p = await T<{ x: number; y: number }>(page, '({ x: T.game.p.x, y: T.game.p.y })');
  expect(Math.hypot(p.x - g.toi[0], p.y - g.toi[1])).toBeLessThan(12);
  await page.evaluate(() => (window as any).T.openBigMap());
  await playFor(page, 300);
  await page.screenshot({ path: info.outputPath('ban-do-lon.png') });
  expect(errors).toEqual([]);
});

test('trưởng bến giao việc đầu; bướm sao đi rồi thì tổ trống', async ({ page }, info) => {
  test.setTimeout(90000 * SLOW);
  const errors = await openWorld(page, hero());
  await page.evaluate(() => {
    const G = (window as any).T;
    G.prog.nv.done = ['tl6'];
    const n = G.world.zone.npcs.find((q: any) => q.id === 'vetruongkhong');
    G.game.p.x = n.x;
    G.game.p.y = n.y + 22;
  });
  await playFor(page, 300);
  await page.locator('#bTalk').click({ timeout: 15000 * SLOW });
  await playFor(page, 400);
  expect(await T<string>(page, 'T.game.talk?.sau.quest')).toBe('tk1');
  await page.screenshot({ path: info.outputPath('giao-viec.png') });
  await page.evaluate(() => {
    const G = (window as any).T;
    G.game.talk = null;
    G.prog.nv.done = ['tl6', 'tk1', 'tk2', 'tk3', 'tk4', 'tk5'];
  });
  await goZone(page, 'pc_nhai');
  const look = async (name: string) => {
    await page.evaluate(() => {
      const G = (window as any).T;
      G.game.foes = [];
      G.game.p.x = 590;
      G.game.p.y = 246;
    });
    await playFor(page, 900);
    await page.screenshot({ path: info.outputPath(name) });
    return T<string>(page, `T.world.props.find((o) => o.f.startsWith('p/to_nga')).f`);
  };
  expect(await look('to-day.png')).toBe('p/to_nga');
  await page.evaluate(() => {
    const G = (window as any).T;
    G.acceptQuest('tk6');
    G.bumpGoal('tk6', 1);
    G.bumpGoal('tk6', 2);
    G.game.canhCho = [];
  });
  expect(await look('to-trong.png')).toBe('p/to_nga_bay');
  expect(errors).toEqual([]);
});

for (const s of SCREENS)
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('thẻ Thế giới có tranh gần của Phù Châu, năm chấm bấm được, chữ không tràn', async ({ page }, info) => {
      test.setTimeout(90000 * SLOW);
      const errors = await openWorld(page, hero());
      await page.evaluate(() => (window as any).T.openBigMap());
      await page.locator('#bMapWorld').click();
      await expect(page.locator('.tg-khu')).toHaveCount(5);
      await expect(page.locator('.tg-tua')).toContainText('Phù Châu');
      await page.locator('.tg-khu[data-khu="pc_ruong"]').click();
      await playFor(page, 250);
      await expect(page.locator('#tgTin')).toContainText('cột gió');
      await page.screenshot({ path: info.outputPath(`gan-${s.name}.png`) });
      const bad = await page.evaluate(() => {
        const out: string[] = [];
        for (const e of document.querySelectorAll<HTMLElement>('#bigMap button')) {
          const r = e.getBoundingClientRect();
          if (!r.width) continue;
          if (r.width < 43.5 || r.height < 43.5) out.push(`nhỏ ${e.id || e.dataset.khu}`);
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1) out.push(`tràn ${e.id || e.dataset.khu}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
      await page.locator('.tg-ve').click();
      await expect(page.locator('.tg-ten.may[data-luc="troi"]')).toContainText('Bạn đang ở đây');
      await playFor(page, 200);
      await page.screenshot({ path: info.outputPath(`ca-${s.name}.png`) });
      expect(errors).toEqual([]);
    });
  });
