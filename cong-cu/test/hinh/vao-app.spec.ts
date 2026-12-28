// T116: trang quay về app Android sau khi đăng nhập Google: đủ mã thì gọi app, thiếu mã thì chỉ đường, không để mã trên thanh địa chỉ.
import { expect, test } from '@playwright/test';

test('trang quay về app gọi đúng app và không giữ mã đăng nhập trên thanh địa chỉ', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./vao-app.html?code=0a1b2c3d-1111-2222-3333-444455556666');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Đăng nhập xong');
  await expect(page.locator('#ve')).toHaveAttribute(
    'href',
    'intent://dang-nhap?code=0a1b2c3d-1111-2222-3333-444455556666#Intent;scheme=conduongbachu;package=vn.conduongbachu.thu;end',
  );
  expect(page.url()).not.toContain('code=');
  await page.screenshot({ path: info.outputPath('vao-app.png') });

  for (const q of ['?error=access_denied', '?code=%22%3E%3Cb%3E', '']) {
    await page.goto(`./vao-app.html${q}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chưa đăng nhập được');
    await expect(page.locator('#ve')).toHaveAttribute(
      'href',
      'intent://dang-nhap#Intent;scheme=conduongbachu;package=vn.conduongbachu.thu;end',
    );
  }
});
