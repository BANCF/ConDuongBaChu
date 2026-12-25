// T47 (docs/52): 22 vũ kỹ trấn phái vẽ được trên máy thật, chụp từng nhịp để xem; kho đổi được binh khí và vũ kỹ; bảng món ghi truyền thừa.
import { expect, test, type Page } from '@playwright/test';
import { bookLayout, GOOD_LAYOUT, openWorld, playFor, richSave, SCREENS, SLOW, T } from './chung';
import { SAVE_VERSION } from '../../../src/save/schema';
import { SKILLS } from '../../../src/data/skills';
import { TRAN_PHAI } from '../../../src/data/tran-phai';
import { GEAR } from '../../../src/data/trang-bi';

/** Người của nơi `mon`, bậc cao nhất, dư công */
const hero = (mon: string, over: Record<string, unknown> = {}) => {
  const s = richSave() as any;
  return {
    ...s,
    version: SAVE_VERSION,
    progress: { ...s.progress, realm: 3, stage: 4, mon: { id: mon, cong: 6000, tong: 9000, viec: [], ta: false }, ...over },
    world: { zone: 'bt_thanh', x: 886, y: 690 },
  } as any;
};

/** Đứng giữa Tuyết Nguyên với năm cọc trước mặt, cầm binh khí của nơi dạy chiêu, dừng đồng hồ để tự đẩy từng bước */
const stage = (page: Page, b: string, w: string) =>
  page.evaluate(
    ([gear, wp]) => {
      const T = (window as any).T;
      T.setBuild({ path: ['linh'], root: ['hoa', 'bang'], wp: [wp] });
      T.prog.mastery = { [wp]: 9000 };
      T.prog.gear.eq = { wp: T.makeGear(gear, 3) };
      T.emit('gear');
      T.syncHero();
      T.setRunning(false);
      const g = T.game;
      Object.assign(g, { foes: [], shots: [], fx: [], texts: [], seals: [] });
      Object.assign(g.p, { x: 560, y: 470, aim: 0, weaponIdx: 0 });
      for (const [x, y] of [
        [62, 0],
        [84, 24],
        [84, -24],
        [106, 4],
        [120, 26],
      ])
        T.spawnFoe('coc', 560 + x, 470 + y);
      for (let i = 0; i < 30; i++) T.stepGame(1 / 60);
    },
    [b, w] as const,
  );

async function snap(page: Page, steps: number, path: string) {
  await page.evaluate((n) => {
    for (let i = 0; i < n; i++) (window as any).T.stepGame(1 / 60);
  }, steps);
  await playFor(page, 90);
  const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
  await page.screenshot({ path, clip: { x: Math.max(0, at.x - 160), y: Math.max(0, at.y - 220), width: 640, height: 400 } });
}

test.describe('vũ kỹ trấn phái', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  const ds = Object.entries(TRAN_PHAI);
  for (const phan of [0, 1, 2, 3])
    test(`phần ${phan + 1}: chiêu nào cũng vẽ đủ, không lỗi`, async ({ page }, info) => {
      test.setTimeout(90_000 * SLOW);
      const errors = await openWorld(page);
      await page.evaluate(() => {
        const T = (window as any).T;
        T.enterZone('bt_nguyen', null);
        T.game.p.x = 560;
        T.game.p.y = 470;
      });
      await playFor(page, 1500);
      for (const [mon, [b, k]] of ds.filter((_, i) => i % 4 == phan)) {
        await stage(page, b, GEAR[b].w!);
        await page.evaluate((id) => {
          const T = (window as any).T;
          T.castNow(id, T.game.foes[0]);
        }, k);
        for (let i = 1; i <= 6; i++) await snap(page, i == 1 ? 14 : 24, info.outputPath(`${mon}-${i}.png`));
      }
      expect(errors).toEqual([]);
    });
});

for (const s of SCREENS)
  test(`kho ${s.name}: đổi vũ kỹ và binh khí trấn phái, bảng ghi truyền thừa, mặc vào thì đạt`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const mon = 'thanh_van';
    const [b, k] = TRAN_PHAI[mon];
    const errors = await openWorld(page, hero(mon));
    const good = async (n: string) => {
      await playFor(page, 250);
      await page.screenshot({ path: info.outputPath(`${n}.png`) });
      expect(await bookLayout(page), n).toEqual(GOOD_LAYOUT);
    };
    await page.evaluate(() => (window as any).T.setBuild({ wp: ['kiem', 'truong'] }));
    if (s.touch) {
      await page.locator('#bTalk').tap();
    } else {
      await page.keyboard.press('KeyE');
    }
    await expect(page.locator('[data-do="lay"][data-arg="vu"]')).toBeEnabled();
    await page.locator('.m-kho', { hasText: SKILLS[k].n }).scrollIntoViewIfNeeded();
    await good('1-kho');
    if (!s.touch) {
      await page.locator('.m-kho', { hasText: SKILLS[k].n }).hover();
      await expect(page.locator('#tips .s-tip').first()).toContainText('Truyền thừa: Thanh Vân Tông');
      await good('2-bang-vu-ky');
      await page.locator('.m-kho', { hasText: GEAR[b].n }).first().hover();
      await expect(page.locator('#tips .s-tip').first()).toContainText('Trấn phái: Thanh Vân Tông');
      await good('3-bang-binh-khi');
    }
    await page.locator('[data-do="lay"][data-arg="vu"]').click();
    await page.locator('[data-do="lay"][data-arg="binh_cuc"]').click();
    expect(await T(page, 'T.prog.books')).toContain(k);
    expect(await T(page, `T.prog.gear.bag.some((g) => g.b == '${b}')`)).toBe(true);
    // trang giới thiệu một nơi cũng bày binh khí và vũ kỹ của nơi ấy
    await page.locator('[data-do="nha"][data-arg="0"]').click();
    await page.locator('.m-noi[data-arg="bach_hoa"]').click();
    await expect(page.locator('#sachPhai')).toContainText('Binh khí và vũ kỹ trấn phái');
    await page.locator('#sachPhai .m-phap').last().scrollIntoViewIfNeeded();
    await good('4-noi-khac');
    // cầm binh khí lên, xem lại ở trang Vũ kỹ
    await page.evaluate((id) => {
      const T = (window as any).T;
      T.equipGear(T.prog.gear.bag.findIndex((g: any) => g.b == id));
      T.openBook('vk');
    }, b);
    await expect(page.locator('.s-quyen', { hasText: SKILLS[k].n })).toBeVisible();
    await page.locator('.s-quyen', { hasText: SKILLS[k].n }).scrollIntoViewIfNeeded();
    await good('5-vu-ky');
    if (!s.touch) {
      await page.locator('.s-quyen', { hasText: SKILLS[k].n }).hover();
      await expect(page.locator('#tips .s-tip').first()).toContainText(`✓ Cầm ${GEAR[b].n}`);
      await good('6-truyen-thua');
    }
    expect(errors).toEqual([]);
    await ctx.close();
  });
