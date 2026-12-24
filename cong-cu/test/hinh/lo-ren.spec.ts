// Bài kiểm trình duyệt T31: Lò rèn của Thạch Đại Ngưu và Tàng Kinh Các của Tô Mặc Thư, mở bằng phím E cạnh người giữ.
import { expect, test, type Page } from '@playwright/test';
import { bookLayout, GOOD_LAYOUT, openWorld, richSave, SCREENS, T } from './chung';

const stand = async (page: Page, id: string) => {
  await page.evaluate((k) => {
    const T = (window as any).T;
    const n = T.world.zone.npcs.find((q: any) => q.id == k);
    T.game.p.x = n.x;
    T.game.p.y = n.y + 28;
  }, id);
  await expect(page.locator('#bTalk')).toBeVisible();
};

test.describe('lò rèn và Tàng Kinh Các trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('E cạnh thợ rèn mở Lò rèn; cường hóa, khai tương hợp, phân giải', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thachdainguu');
    await expect(page.locator('#bTalk')).toContainText('Lò rèn');
    await page.keyboard.press('KeyE');
    await expect(page.locator('#sachTen')).toHaveText('Lò rèn');
    // đe sẵn vũ khí đang cầm
    await expect(page.locator('.s-de')).toContainText('Sương Hoa Kiếm +3');
    await page.locator('[data-do="cuong"]').click();
    expect(await T(page, '[T.prog.gear.eq.wp.r, T.prog.mat.yeuCot, T.prog.coin]')).toEqual([4, 13, 1225]);
    await page.locator('[data-do="viec"][data-arg="hop"]').click();
    await page.locator('[data-tip="tui:0"]').click();
    await expect(page.locator('.s-de')).toContainText('Lôi Văn Cổ Kiếm');
    await expect(page.locator('[data-do="hop"][data-arg="hoa"]')).toBeDisabled();
    await page.locator('[data-do="hop"][data-arg="bang"]').click();
    expect(await T(page, '[T.prog.gear.bag[0].el, T.prog.mat.tinhThach.bang]')).toEqual(['bang', 1]);
    await page.locator('[data-do="viec"][data-arg="giai"]').click();
    await page.locator('[data-tip="tui:2"]').click();
    await page.locator('[data-do="giai"]').click();
    expect(await T(page, '[T.prog.gear.bag.length, T.prog.mat.yeuCot]')).toEqual([7, 14]);
    expect(errors).toEqual([]);
  });

  test('tinh luyện: tự chọn đủ 5 món Sơ phẩm, ra 1 món Trung phẩm', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thachdainguu');
    await page.keyboard.press('KeyE');
    await page.locator('[data-do="viec"][data-arg="luyen"]').click();
    await expect(page.locator('[data-do="luyen"]')).toBeDisabled();
    await page.locator('[data-do="tuchon"]').click();
    await expect(page.locator('.s-kq')).toContainText('Hoàng cấp Trung phẩm');
    await page.locator('[data-do="luyen"]').click();
    expect(await T(page, '[T.prog.gear.bag.length, T.prog.gear.bag[0].g, T.prog.coin]')).toEqual([4, 1, 1250]);
    expect(errors).toEqual([]);
  });

  test('E cạnh Tô Mặc Thư mở Tàng Kinh Các; chép công pháp, học chiêu trái đạo, thiếu linh thạch thì nút khóa', async ({
    page,
  }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'tomacthu');
    await page.keyboard.press('KeyE');
    await expect(page.locator('#sachTen')).toHaveText('Tàng Kinh Các');
    const book = page.locator('.s-ke [data-tip="cp:phong_anh"]');
    await book.click();
    await expect(page.locator('[data-do="chep"]')).toHaveText('Chép với 120 linh thạch');
    await page.locator('[data-do="chep"]').click();
    await expect(page.locator('[data-do="chep"]')).toHaveText('Đã học');
    expect(await T(page, '!!T.prog.arts.known.phong_anh')).toBe(true);
    await page.locator('[data-do="ke"][data-arg="book"]').click();
    await page.locator('[data-do="chep"]').click();
    expect(await T(page, '[T.prog.books, T.prog.coin]')).toEqual([['kiem_the'], 860]);
    await page.evaluate(() => ((window as any).T.prog.coin = 10));
    await page.locator('[data-do="ke"][data-arg="art"]').click();
    await expect(page.locator('[data-do="chep"]')).toBeDisabled();
    await expect(page.locator('[data-do="chep"]')).toContainText('Thiếu');
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`cửa hàng ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('Lò rèn và Tàng Kinh Các: không đè, không tràn, chữ từ 13px', async ({ page }, info) => {
      const errors = await openWorld(page, richSave());
      for (const [id, file] of [
        ['ren', 'lo-ren'],
        ['tk', 'tang-kinh-cac'],
      ]) {
        await page.evaluate((p) => {
          const T = (window as any).T;
          T.closeBook();
          T.openBook(p);
        }, id);
        await page.waitForTimeout(250);
        expect(await bookLayout(page), id).toEqual(GOOD_LAYOUT);
        await page.screenshot({ path: info.outputPath(`${file}.png`) });
      }
      expect(errors).toEqual([]);
    });
  });
}
