// Dùng chung cho bài có hai người chơi (O07A, O07B): hai cửa sổ trong một trình duyệt, mỗi cửa sổ một nhân vật, nối nhau bằng kênh trên máy.
import { type BrowserContext, type Page } from '@playwright/test';
import { SLOW, T, fullSave } from './chung';
import { createNewSave } from '../../../src/save/schema';

const moi = createNewSave(
  1734800000000,
  {
    reg: 'tuyet',
    org: 'tien',
    path: ['linh'],
    root: ['bang', 'phong'],
    wp: ['truong', 'cung'],
    look: { sex: 'nu', body: 'tuyet_nu', hair: 2, cloth: 3, skin: 0 },
  },
  'Tô Nguyệt',
);

/** Ô 1 là Vân Hạc, ô 2 là Tô Nguyệt, cùng đứng ở Hàn Uyên Tuyết Nguyên */
export const HAI_NGUOI = (at1 = { x: 560, y: 470 }, at2 = { x: 520, y: 452 }): Record<number, any> => ({
  1: fullSave({ world: { zone: 'bt_nguyen', ...at1 } }),
  2: { ...moi, progress: { ...moi.progress, realm: 2, stage: 1 }, world: { ...moi.world, zone: 'bt_nguyen', ...at2 } },
});

/** Mở một cửa sổ rồi vào thế giới bằng nhân vật ở ô `o` */
export async function vao(
  ctx: BrowserContext,
  o: 1 | 2,
  luu: Record<number, any> = HAI_NGUOI(),
): Promise<{ page: Page; errors: string[] }> {
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000 * SLOW);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.addInitScript((s) => {
    for (const [k, v] of Object.entries(s))
      if (!localStorage.getItem('lkk.o' + k)) localStorage.setItem('lkk.o' + k, JSON.stringify(v));
  }, luu);
  await page.goto('./?thu');
  await page.waitForSelector('#saves:not([hidden])');
  await page.locator(`#slot-${o} [data-act="play"]`).click({ timeout: 15000 * SLOW });
  await page.waitForSelector('#game:not([hidden])');
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  await page.waitForFunction(() => !(window as any).T.game?.travel?.fade);
  return { page, errors };
}

/** Tên những người đang thấy trong khu */
export const nguoi = (p: Page) => T<string[]>(p, 'T.dongDao().filter((o) => o.hien > 0.9).map((o) => o.gt.ten)');

/** Bấm hoặc chạm vào người đầu tiên đang thấy */
export async function chamNguoi(p: Page, touch = false) {
  const at = await T<{ x: number; y: number }>(p, 'T.toScreen(T.dongDao()[0].van.game.p.x, T.dongDao()[0].van.game.p.y - 12)');
  if (touch) await p.touchscreen.tap(at.x, at.y);
  else await p.mouse.click(at.x, at.y);
}
