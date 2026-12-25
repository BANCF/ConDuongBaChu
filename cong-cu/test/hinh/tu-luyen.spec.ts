// Bài kiểm trình duyệt T29, T30, T31: trang Vũ kỹ (L) và Công pháp (P), thay chiêu, vận công pháp,
// ô chiêu khóa và lĩnh ngộ ở nhân vật mới, chỉ dẫn, bảng tin, bảng chiêu trên hàng nút, bốn cỡ màn.
import { expect, test } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, richSave, SCREENS, T, playFor, keoTha } from './chung';

/** Nhân vật vừa nhận kiếm ở thảo nguyên: thuần thục 22, chưa lĩnh ngộ chiêu nào ngoài chiêu Khởi */
const newHero = () =>
  fullSave({
    version: 5,
    build: { reg: 'tuyet', org: 'tien', path: ['linh', 'hon'], root: ['bang', 'loi'], wp: ['kiem'] },
    progress: {
      realm: 1,
      stage: 1,
      exp: 120,
      failStreak: 0,
      linhKhi: 0,
      items: { yeuDan: 0, tinhHuyet: 0, yeuHon: {} },
      mach: { linh: 0, the: 0, hon: 0 },
      dropPity: 0,
      mastery: { kiem: 22 },
      skillXp: {},
      arts: { known: { dan_khi: { t: 1, x: 0 } }, chu: 'dan_khi', phu: [null, null], boss: [] },
    },
    world: { zone: 'bt_nguyen', x: 700, y: 640 },
  });

test.describe('Tu luyện trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('L và P mở đúng trang, bấm lại thì đóng, đổi trang bằng thẻ, Esc đóng sách trước', async ({ page }) => {
    const errors = await openWorld(page);
    const book = page.locator('#book');
    const title = page.locator('#sachTen');
    await page.keyboard.press('KeyL');
    await expect(title).toHaveText('Vũ kỹ');
    await expect(page.locator('#bArts')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('KeyL');
    await expect(book).toBeHidden();
    await page.keyboard.press('KeyP');
    await expect(title).toHaveText('Công pháp');
    await page.keyboard.press('KeyB');
    await expect(title).toHaveText('Hành trang');
    await page.locator('#sachThe [data-page="vk"]').click();
    await expect(title).toHaveText('Vũ kỹ');
    await page.keyboard.press('Escape');
    await expect(book).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
    await page.locator('#bArts').click();
    await expect(book).toBeVisible();
    await page.locator('#bSachDong').click();
    await expect(book).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('bản lưu cũ đã mở đủ chiêu; chọn vũ khí thì đổi ô chiêu và kệ', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('KeyL');
    await expect(page.locator('.s-loc button')).toHaveCount(2);
    await expect(page.locator('.s-chieu .o')).toHaveCount(4);
    await expect(page.locator('.s-chieu .o.khoa')).toHaveCount(0);
    await page.locator('[data-do="vk"][data-arg="truong"]').click();
    await expect(page.locator('[data-do="vk"][data-arg="truong"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#sachPhai')).toContainText('Tam Tài Bố Trận');
    // chưa có sách thì chiêu trái đạo mờ, chỉ chỗ học
    await expect(page.locator('.s-ke .s-quyen.mo').first()).toContainText('Sách ở Tàng Kinh Các');
    expect(errors).toEqual([]);
  });

  test('thay chiêu: bấm sách rồi chọn ô, hoặc kéo vào ô; hàng nút dưới màn đổi theo, có bảng chiêu khi rê chuột', async ({
    page,
  }) => {
    const errors = await openWorld(page, richSave());
    await page.evaluate(() => (window as any).T.prog.books.push('kiem_the'));
    await page.keyboard.press('KeyL');
    await page.locator('.s-ke [data-tip="chieu:kiem_the"]').click();
    await expect(page.locator('#tips')).toContainText('còn 80% sát thương');
    await page.locator('#tips .s-nut', { hasText: 'Đặt vào ô 2' }).click();
    // T52: ô chiêu chỉ còn hình, tên chiêu là tên của nút
    await expect(page.locator('#s1')).toHaveAccessibleName('Nhân Kiếm Hợp Nhất');
    await keoTha(page, '.s-ke [data-tip="chieu:kiem_hon"]', '.s-chieu [data-drop="noi:0"]');
    await expect(page.locator('#s1')).toHaveAccessibleName('Kiếm Phách Tỏa Hồn');
    await expect(page.locator('#s2')).toHaveAccessibleName('Nhân Kiếm Hợp Nhất');
    expect(await T(page, 'T.prog.sets')).toEqual({ kiem: ['hon', 'the'] });
    await page.keyboard.press('Escape');
    await page.locator('#s2').hover();
    await expect(page.locator('#tips .s-tip')).toContainText('Nhân Kiếm Hợp Nhất');
    await page.mouse.move(400, 300);
    await expect(page.locator('#tips .s-tip')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('vận công pháp vào ô chủ tu bằng nút hoặc kéo; ô phụ chưa mở thì ghi điều kiện', async ({ page }) => {
    const errors = await openWorld(page);
    await page.evaluate(() => (window as any).T.learnArt('thiet_cot'));
    await page.keyboard.press('KeyP');
    // bản lưu cũ có vũ khí thì được Dẫn Khí Quyết làm chủ tu
    await expect(page.locator('.s-van.chu')).toContainText('Dẫn Khí Quyết');
    await expect(page.locator('.s-van.phu0')).toContainText('Mở ở Luyện Khí');
    await page.locator('.s-ke [data-tip="cp:thiet_cot"]').click();
    await expect(page.locator('#tips .s-nut')).toHaveText(['Đặt chủ tu']);
    await page.locator('#tips .s-nut').click();
    expect(await T(page, 'T.prog.arts.chu')).toBe('thiet_cot');
    await keoTha(page, '.s-ke [data-tip="cp:dan_khi"]', '[data-drop="van:chu"]');
    expect(await T(page, 'T.prog.arts.chu')).toBe('dan_khi');
    await page.locator('[data-do="loc"][data-arg="all"]').click();
    await expect(page.locator('.s-ke .s-quyen.mo').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('nhân vật mới: chiêu chưa lĩnh ngộ bị khóa, có chỉ dẫn; đủ thuần thục thì mở, sáng lên, có bảng tin', async ({ page }) => {
    const errors = await openWorld(page, newHero());
    await expect(page.locator('#s0')).not.toHaveClass(/lock/);
    for (const id of ['#s1', '#s2', '#s3', '#s4']) await expect(page.locator(id)).toHaveClass(/lock/);
    await expect(page.locator('#goal')).toContainText('Thuần thục kiếm 22/30');
    await page.evaluate(() => (window as any).T.gainMastery('kiem', 10));
    await expect(page.locator('#s1')).not.toHaveClass(/lock/);
    await expect(page.locator('#s1')).toHaveClass(/new/);
    await expect(page.locator('#news')).toContainText('Lĩnh ngộ vũ kỹ');
    await expect(page.locator('#goal')).toContainText('/90');
    await page.keyboard.press('KeyL');
    await expect(page.locator('.s-chieu .o.khoa')).toHaveCount(3);
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`Tu luyện ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('trang Vũ kỹ và Công pháp: không đè, không tràn, chữ từ 13px', async ({ page }, info) => {
      const errors = await openWorld(page, richSave());
      if (s.portrait) await page.locator('#bMenu').tap();
      await page.locator('#bArts').click();
      await expect(page.locator('#sachTen')).toHaveText('Vũ kỹ');
      await playFor(page, 250);
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath('vu-ky.png') });
      await page.locator('#sachThe [data-page="cp"]').click();
      await playFor(page, 150);
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath('cong-phap.png') });
      expect(errors).toEqual([]);
    });
  });
}
