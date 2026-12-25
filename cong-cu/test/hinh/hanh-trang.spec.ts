// Bài kiểm trình duyệt T09, T31: Hành trang trong cuốn sách. Mở đóng, rê chuột mở bảng cạnh món và so món đang mặc,
// mặc tháo bằng bấm đúp, chuột phải, nút ghim, kéo thả, tìm không dấu, bốn cỡ màn.
import { expect, test } from '@playwright/test';
import { bookLayout, GOOD_LAYOUT, openWorld, richSave, SCREENS, T, playFor, keoTha } from './chung';

const bagAt = (b: string) => `T.prog.gear.bag.findIndex((i) => i.b == '${b}')`;

test.describe('Hành trang trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('B mở và đóng, Esc đóng sách trước rồi mới mở Cài đặt, bị đánh thì sách tự đóng', async ({ page }) => {
    const errors = await openWorld(page);
    const book = page.locator('#book');
    await page.keyboard.press('KeyB');
    await expect(book).toBeVisible();
    await expect(page.locator('#sachTen')).toHaveText('Hành trang');
    await expect(page.locator('#bBag')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('KeyB');
    await expect(book).toBeHidden();
    await page.locator('#bBag').click();
    await expect(book).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(book).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
    await page.keyboard.press('KeyB');
    await expect(book).toBeHidden();
    await page.getByRole('button', { name: 'Chơi tiếp' }).click();
    // sách che giữa màn nên bị đánh thì đóng, máy nào cũng vậy (docs/37)
    await page.keyboard.press('KeyB');
    await expect(book).toBeVisible();
    await page.evaluate(() => (window as any).T.emit('hurt'));
    await expect(book).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('rê chuột vào món thì bảng thuộc tính mở ngay cạnh, có bảng đang mặc để so; rời ra thì đóng', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await page.keyboard.press('KeyB');
    const item = page.locator('[data-tip="tui:0"]');
    await item.hover();
    const tips = page.locator('#tips .s-tip');
    await expect(tips).toHaveCount(2);
    await expect(tips.first()).toContainText('Lôi Văn Cổ Kiếm');
    await expect(tips.first()).toContainText('Hoàng cấp Cực phẩm');
    await expect(tips.first()).toContainText('Nội tại: Dẫn Lôi');
    await expect(tips.nth(1)).toContainText('Đang mặc');
    await expect(tips.nth(1)).toContainText('Tương hợp Băng');
    // sát cạnh món, không nằm dưới đáy và không đè lên món đang xem
    const [a, b] = [(await item.boundingBox())!, (await tips.first().boundingBox())!];
    const gap = Math.min(Math.abs(b.x - (a.x + a.width)), Math.abs(a.x - (b.x + b.width)));
    expect(gap).toBeLessThan(24);
    expect(b.y).toBeLessThan(a.y + a.height);
    await page.mouse.move(4, 4);
    await expect(tips).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('đang giữ chuột trên món mà số trong sách đổi thì trang chưa vẽ lại, thả ra mới vẽ', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await page.keyboard.press('KeyB');
    const item = page.locator('[data-tip="tui:0"]');
    const con = () => page.evaluate(() => (window as any).MON.isConnected);
    await item.hover();
    await page.mouse.down();
    await item.evaluate((e) => ((window as any).MON = e));
    await T(page, 'T.prog.coin += 7');
    await page.waitForTimeout(600);
    expect(await con()).toBe(true);
    await page.mouse.up();
    await T(page, 'T.prog.coin += 7');
    await expect.poll(con).toBe(false);
    expect(errors).toEqual([]);
  });

  test('mặc bằng bấm đúp, chuột phải, nút trên bảng ghim, kéo thả; kéo về túi là tháo; lưu lại sau khi tải trang', async ({
    page,
  }) => {
    const errors = await openWorld(page, richSave());
    await page.keyboard.press('KeyB');
    const eq = (s: string) => T<string | null>(page, `T.prog.gear.eq.${s}?.b ?? null`);
    const at = async (b: string) => `[data-tip="tui:${await T<number>(page, bagAt(b))}"]`;
    await page.dblclick(await at('han_ngoc_boi'));
    await expect.poll(() => eq('ngoc')).toBe('han_ngoc_boi');
    await page.click(await at('tuyet_an_non'), { button: 'right' });
    await expect.poll(() => eq('mu')).toBe('tuyet_an_non');
    await page.click(await at('thu_van_dai'));
    await page.locator('#tips .s-nut', { hasText: 'Mặc vào' }).click();
    await expect.poll(() => eq('dai')).toBe('thu_van_dai');
    await keoTha(page, await at('truy_phong_ngoa'), '[data-tip="o:giay"]');
    await expect.poll(() => eq('giay')).toBe('truy_phong_ngoa');
    await keoTha(page, '[data-tip="mac:giay"]', '.s-luoi');
    await expect.poll(() => eq('giay')).toBeNull();
    // trước Hậu kỳ đao không mặc được khi chỉ có kiếm, bảng nói rõ lý do
    await T(page, 'T.prog.stage = 2');
    await page.hover(await at('dao_dau'));
    await expect(page.locator('#tips')).toContainText('Chưa dùng được');
    await page.dblclick(await at('dao_dau'));
    await expect.poll(() => eq('wp')).toBe('suong_hoa_kiem');
    expect(await eq('wp2')).toBeNull();
    // từ Hậu kỳ đao vào ô vũ khí phụ, kiếm vẫn ở ô chính (T34)
    await T(page, 'T.prog.stage = 3');
    await page.dblclick(await at('dao_dau'));
    await expect.poll(() => eq('wp2')).toBe('dao_dau');
    expect(await eq('wp')).toBe('suong_hoa_kiem');
    await page.reload();
    await page.waitForSelector('#saves:not([hidden])');
    await page.locator('#slot-1 [data-act="play"]').click();
    await page.waitForSelector('#game:not([hidden])');
    expect([await eq('ngoc'), await eq('mu'), await eq('dai'), await eq('giay')]).toEqual([
      'han_ngoc_boi',
      'tuyet_an_non',
      'thu_van_dai',
      null,
    ]);
    expect(await eq('wp2')).toBe('dao_dau');
    expect(errors).toEqual([]);
  });

  test('số món cập nhật khi đang mở; lọc và tìm không dấu', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await page.keyboard.press('KeyB');
    const n = (k: string) => page.locator(`[data-tip="mon:${k}"] i`);
    await expect(n('yeuDan')).toHaveText('7');
    await expect(n('yeuHon.hoa')).toHaveText('3');
    await expect(n('yeuCot')).toHaveText('21');
    await expect(n('tinhThach.bang')).toHaveText('4');
    await page.evaluate(() => ((window as any).T.prog.items.yeuDan = 8));
    await expect(n('yeuDan')).toHaveText('8');
    await page.locator('[data-tip="mon:tinhHuyet"]').hover();
    await expect(page.locator('#tips')).toContainText('Luyện hóa khi ngồi thiền');
    const full = page.locator('.s-luoi .o.co');
    await page.fill('.s-loc input', 'yeu hon');
    await expect(full).toHaveCount(2);
    await page.fill('.s-loc input', 'han ngoc');
    await expect(full).toHaveCount(1);
    await page.fill('.s-loc input', '');
    await page.locator('[data-do="loc"][data-arg="tb"]').click();
    await expect(full).toHaveCount(8);
    await page.locator('[data-do="loc"][data-arg="nl"]').click();
    await expect(full).toHaveCount(8);
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`Hành trang ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('ô đủ to, không đè, không tràn trang, bảng thuộc tính nằm trong màn', async ({ page }, info) => {
      const errors = await openWorld(page, richSave());
      if (s.portrait) await page.locator('#bMenu').tap();
      await page.locator('#bBag').click();
      await expect(page.locator('#book')).toBeVisible();
      await playFor(page, 250);
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath('hanh-trang.png') });
      const item = page.locator('[data-tip="tui:0"]');
      if (s.touch) {
        // cảm ứng: chạm một lần là ghim bảng kèm nút, nút phải bấm tới được
        await item.tap();
        await expect(page.locator('#tips .s-nut')).toBeInViewport();
      } else {
        await item.hover();
      }
      await expect(page.locator('#tips .s-tip').first()).toBeVisible();
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath('bang-thuoc-tinh.png') });
      if (s.touch) {
        await page.locator('#tips .s-nut').tap();
        expect(await T(page, 'T.prog.gear.eq.wp.b')).toBe('loi_van_kiem');
      }
      expect(errors).toEqual([]);
    });
  });
}
