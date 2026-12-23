// Dùng chung cho bài kiểm trình duyệt: nhân vật có sẵn đủ đồ, và thao tác tạo nhân vật mới như người chơi.
import type { Page } from '@playwright/test';

/** Bản lưu version 3 đủ hai vũ khí, đứng ở thôn */
export const fullSave = (over: Record<string, unknown> = {}) => ({
  version: 3,
  createdAt: 1734800000000,
  updatedAt: 1734850000000,
  playSeconds: 0,
  name: 'Vân Hạc',
  build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
  progress: { realm: 1, stage: 1, exp: 0, failStreak: 0 },
  stats: { wins: 0, losses: 0, kills: 0, bossKills: 0 },
  world: { zone: 'bt_thon', x: 640, y: 555 },
  ...over,
});

/** Đặt sẵn nhân vật vào ô 1 trước khi mở trang. Ô đã có thì để nguyên, nên tải lại trang không mất tiến trình. */
export const seedHero = (page: Page, save = fullSave()) =>
  page.addInitScript((s) => {
    if (!localStorage.getItem('lkk.o1')) {
      localStorage.setItem('lkk.o1', JSON.stringify(s));
    }
  }, save);

/** Ô 1 đã có nhân vật: bấm là vào thẳng thế giới */
export async function playHero(page: Page) {
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#game:not([hidden])');
}

/** Đang ở màn tạo: đặt tên, bấm tạo, đồng ý */
export async function finishMaking(page: Page, name = 'Vân Hạc') {
  await page.locator('#nameInput').fill(name);
  await page.locator('#bCreate').click();
  await page.locator('#saveDlg').getByRole('button', { name: 'Tạo nhân vật' }).click();
  await page.waitForSelector('#game:not([hidden])');
}
