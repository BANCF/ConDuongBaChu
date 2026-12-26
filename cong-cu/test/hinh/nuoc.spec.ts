// Bài kiểm hình T73 (docs/80): mặt nước, dung nham, biển mây sống đúng chỗ, có chuyển động; tắt khi bật Gọn; đổi khu không để rơi hình trong bộ nhớ.
import { expect, test, type Page } from '@playwright/test';
import { openWorld, playFor } from './chung';

const go = async (page: Page, z: string, x: number, y: number) => {
  await page.evaluate(([z, x, y]) => (window as any).T.enterZone(z, null, '', { x, y }), [z, x, y] as [string, number, number]);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, z);
  await playFor(page, 700);
};
const mat = (page: Page) =>
  page.evaluate(() => {
    const T = (window as any).T;
    const s = T.scene.children.list.find((o: any) => o.type === 'Shader');
    return {
      net: document.body.classList.contains('lam-net'),
      co: !!s?.visible,
      rong: s?.width ?? 0,
      nen: T.scene.children.list[0]?.displayWidth ?? 0,
      tam: Object.keys(T.scene.textures.list).filter((k) => k.startsWith('mn_')).length,
    };
  });

test('nước, dung nham, biển mây sống: đúng khu, đổi khu gọn, bật Gọn thì tắt', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await openWorld(page);
  await page.evaluate(() => (window as any).T.fixSky({ h: 11, n: 'trời quang' }));
  for (const [z, x, y] of [
    ['hc_dao', 600, 190],
    ['hs_coc', 660, 540],
    ['pc_do', 600, 480],
  ] as [string, number, number][]) {
    await go(page, z, x, y);
    const m = await mat(page);
    await page.screenshot({ path: info.outputPath(`nuoc-${z}.png`) });
    // máy không có card đồ họa vẽ kiểu cũ: không có tấm nào là đúng
    expect(m.co, z).toBe(m.net);
    if (m.net) {
      expect(m.tam, `${z}: chỉ giữ mặt nạ của khu đang đứng`).toBe(1);
      expect(m.rong, z).toBeGreaterThan(800);
    }
  }
  await page.evaluate(() => (window as any).T.setFxLite(true));
  await playFor(page, 200);
  expect((await mat(page)).co).toBe(false);
  await page.evaluate(() => (window as any).T.setFxLite(false));
  // khu không có nước thì tấm nằm yên
  await go(page, 'hs_thach', 600, 500);
  expect((await mat(page)).co).toBe(false);
  expect(errors).toEqual([]);
});
