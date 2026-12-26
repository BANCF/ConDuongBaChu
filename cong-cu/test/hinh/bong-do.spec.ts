// Bài kiểm hình T75 (docs/82): ban ngày mọi vật có bóng đổ, trong hang thì không, bể bóng dùng lại chứ không phình ra.
import { expect, test, type Page } from '@playwright/test';
import { openWorld, playFor } from './chung';

const dem = (page: Page) =>
  page.evaluate(() => {
    const T = (window as any).T;
    const k = T.scene.children.list.find((o: any) => o.type === 'Container' && o.depth === 18);
    return {
      gl: !!T.scene.lights?.active,
      hien: !!k?.visible,
      so: k ? k.list.filter((o: any) => o.visible).length : 0,
      be: k?.list.length ?? 0,
    };
  });
const go = async (page: Page, z: string, x: number, y: number) => {
  await page.evaluate(([z, x, y]) => (window as any).T.enterZone(z, null, '', { x, y }), [z, x, y] as [string, number, number]);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, z);
  await playFor(page, 500);
};

test('bóng đổ theo nắng', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await openWorld(page);
  await page.evaluate(() => (window as any).T.fixSky({ h: 8, n: 'trời quang' }));
  await go(page, 'bt_thon', 640, 555);
  await page.screenshot({ path: info.outputPath('bong-sang.png') });
  const a = await dem(page);
  if (a.gl) {
    expect(a.hien).toBe(true);
    expect(a.so).toBeGreaterThan(8);
  }
  for (let i = 0; i < 6; i++) {
    await go(page, i % 2 ? 'bt_thon' : 'bt_nguyen', 640, 555);
  }
  expect((await dem(page)).be).toBeLessThan(260);
  await go(page, 'bt_vuc', 600, 480);
  expect((await dem(page)).hien).toBe(false);
  expect(errors).toEqual([]);
});
