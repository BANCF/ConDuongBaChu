// Bài kiểm trình duyệt T31, T32: Lò rèn, Tàng Kinh Các và Đa Bảo Các, mở bằng phím E cạnh người giữ.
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
    expect(await T(page, '[T.prog.gear.eq.wp.r, T.prog.mat.yeuCot, T.prog.coin]')).toEqual([4, 13, 11840]);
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
    expect(await T(page, '[T.prog.gear.bag.length, T.prog.gear.bag[0].g, T.prog.coin]')).toEqual([4, 1, 12448]);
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
    await expect(page.locator('[data-do="chep"]')).toHaveText('Chép với 80');
    await page.locator('[data-do="chep"]').click();
    await expect(page.locator('[data-do="chep"]')).toHaveText('Đã học');
    expect(await T(page, '!!T.prog.arts.known.phong_anh')).toBe(true);
    await page.locator('[data-do="ke"][data-arg="book"]').click();
    await page.locator('.s-ke [data-tip="sk:kiem_the"]').click();
    await page.locator('[data-do="chep"]').click();
    expect(await T(page, '[T.prog.books, T.prog.coin]')).toEqual([['kiem_the'], 11950]);
    await page.evaluate(() => ((window as any).T.prog.coin = 10));
    await page.locator('[data-do="ke"][data-arg="art"]').click();
    await expect(page.locator('[data-do="chep"]')).toBeDisabled();
    await expect(page.locator('[data-do="chep"]')).toContainText('Còn thiếu');
    expect(errors).toEqual([]);
  });

  test('E cạnh Thiên Vạn Bảo mở Đa Bảo Các; bán tạp vật, bán trang bị, mua lại, mua nguyên liệu', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thienvanbao');
    await expect(page.locator('#bTalk')).toContainText('Đa Bảo Các');
    await page.keyboard.press('KeyE');
    await expect(page.locator('#sachTen')).toHaveText('Đa Bảo Các');
    const coin = () => T<number>(page, 'T.prog.coin');
    // 6 nanh Hạ phẩm, mỗi cái 3 hạ phẩm
    await page.locator('[data-tip="hang:tv:nanh.0"]').click();
    await page.locator('[data-do="ban"][data-arg="1"]').click();
    expect(await coin()).toBe(12483);
    await page.locator('[data-do="ban"][data-arg="5"]').click();
    expect(await coin()).toBe(12498);
    await expect(page.locator('[data-tip="hang:tv:nanh.0"]')).toHaveCount(0);
    // 2 da Trung phẩm và 1 tàn hồn thạch Thượng phẩm
    await page.locator('[data-do="hetvun"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.junk]')).toEqual([12539, {}]);
    await expect(page.locator('[data-do="hetvun"]')).toBeDisabled();
    // bán nhầm món Cực phẩm rồi mua lại đúng giá
    await page.locator('[data-tip="tui:0"]').click();
    await page.locator('[data-do="banmon"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.gear.bag.length]')).toEqual([13539, 7]);
    await page.locator('[data-do="the"][data-arg="lai"]').click();
    await page.locator('[data-do="lai"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.gear.bag.length, T.prog.gear.bag[0].b]')).toEqual([12539, 8, 'loi_van_kiem']);
    await page.locator('[data-do="the"][data-arg="mua"]').click();
    await page.locator('[data-do="mua"][data-arg="5"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.mat.yeuCot]')).toEqual([12479, 26]);
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`cửa hàng ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('Lò rèn, Tàng Kinh Các, Đa Bảo Các: không đè, không tràn, chữ từ 13px', async ({ page }, info) => {
      const errors = await openWorld(page, richSave());
      for (const [id, file] of [
        ['ren', 'lo-ren'],
        ['tk', 'tang-kinh-cac'],
        ['db', 'da-bao-cac'],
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
