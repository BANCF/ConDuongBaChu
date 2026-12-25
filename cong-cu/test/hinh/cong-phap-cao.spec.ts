// T56 đợt 2b (docs/78): 20 công pháp Địa, Thiên, Linh cấp vận lên vẽ đủ thần thông ở ba mốc, không lỗi trang, không vượt trần hình.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, openWorld, playFor, SLOW } from './chung';
import { CAO_ARTS } from '../../../src/data/cong-phap-cao';

const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);
const IDS = Object.keys(CAO_ARTS);

/** Đứng giữa Tuyết Nguyên với năm cọc quanh mình, dừng đồng hồ để tự đẩy từng bước */
const stage = (page: Page) =>
  page.evaluate(() => {
    const T = (window as any).T;
    T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: ['kiem', 'dao'] });
    T.prog.mastery = { kiem: 900 };
    T.prog.realm = 8;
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
    for (const [x, y] of [
      [64, 0],
      [88, 26],
      [88, -26],
      [112, 6],
      [-48, 10],
    ]) {
      T.spawnFoe('coc', 560 + x, 470 + y);
    }
    for (let i = 0; i < 20; i++) {
      T.stepGame(1 / 60);
    }
  });

async function field(page: Page) {
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    T.game.p.x = 560;
    T.game.p.y = 470;
  });
  await playFor(page, 1200);
}

/** Đẩy n bước, kiểm tra không vượt trần số hình rồi chụp quanh nhân vật */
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
  expect(peak, path).toBeLessThan(220);
  await playFor(page, 120);
  const at = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  await page.screenshot({ path, clip: { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 240), width: 680, height: 420 } });
}

test.describe('20 công pháp Địa, Thiên, Linh cấp', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('mỗi công pháp vận vào kích thần thông, chụp ba mốc, không lỗi và không vượt trần hình', async ({ page }, info) => {
    test.setTimeout(150_000 * SLOW);
    const errors = await openWorld(page);
    await field(page);
    for (const id of IDS) {
      await stage(page);
      await page.evaluate((k) => {
        const T = (window as any).T;
        T.prog.arts.known = { [k]: { t: 1, x: 0 } };
        T.prog.arts.chu = k;
        T.prog.arts.phu = [null, null];
        for (let i = 0; i < 16; i++) {
          T.stepGame(1 / 60);
        }
        const s = T.powerState();
        s.ready = {};
        const d = T.POWERS[k];
        const e = T.game.foes[0];
        T.game.p.hp = T.game.p.max * 0.5;
        s.n[k] = (d.every ?? 1) - 1;
        if (d.when != 'nhip') {
          T.firePowers(d.when, d.when == 'ha' ? { x: e.x, y: e.y, a: 0 } : { e, x: d.when == 'luot' ? 560 : e.x, y: 470, a: 0 });
        }
      }, id);
      await expect(page.locator('#than span')).toHaveCount(1);
      await snap(page, 18, info.outputPath(`cp-cao-${id}-1.png`));
      await snap(page, 26, info.outputPath(`cp-cao-${id}-2.png`));
      await snap(page, 34, info.outputPath(`cp-cao-${id}-3.png`));
    }
    expect(errors).toEqual([]);
  });

  test('Tàng Kinh Các hiện đủ thẻ Địa, Thiên, Linh cấp với bìa sách hợp lệ', async ({ page }, info) => {
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.realm = 8;
      T.addCoin(1e10);
      T.openBook('tk');
    });
    for (const [cap, mau, ten] of [
      [2, 'ngoc_lo', 'Địa'],
      [3, 'huyet_lien', 'Thiên'],
      [4, 'khai_thien', 'Linh'],
    ] as const) {
      await page.locator(`[data-do="cap"][data-arg="${cap}"]`).click();
      await page.locator(`.s-ke [data-tip="cp:${mau}"]`).click();
      await expect(page.locator('.s-xem')).toContainText(CAO_ARTS[mau].n);
      const ok = await page.evaluate(() => {
        const imgs = [...document.querySelectorAll('.s-ke .s-bia img, .s-xem .s-bia img')] as HTMLImageElement[];
        return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
      });
      expect(ok, `bìa ${ten} cấp phải hiện hình`).toBe(true);
      await playFor(page, 200);
      await page.screenshot({ path: info.outputPath(`tang-kinh-cp-cap-${cap}.png`) });
    }
    expect(errors).toEqual([]);
  });
});
