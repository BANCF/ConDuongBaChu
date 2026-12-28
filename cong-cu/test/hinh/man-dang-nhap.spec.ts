// Màn đăng nhập (T93): bố cục năm cỡ màn, logo dự phòng, không cuộn ở điện thoại ngang, giảm chuyển động và các trạng thái.
import { expect, test, type Page } from '@playwright/test';

const CO_MAN = [
  { name: 'may-tinh-1920x1080', width: 1920, height: 1080, touch: false, mode: 'desktop' as const },
  { name: 'may-tinh-1366x768', width: 1366, height: 768, touch: false, mode: 'desktop' as const },
  { name: 'dien-thoai-ngang-844x390', width: 844, height: 390, touch: true, mode: 'landscape' as const },
  { name: 'dien-thoai-ngang-915x412', width: 915, height: 412, touch: true, mode: 'landscape' as const },
  { name: 'dien-thoai-doc-390x844', width: 390, height: 844, touch: true, mode: 'portrait' as const },
];

// Ảnh PNG 1x1 trong suốt hợp lệ để thử nhánh ảnh tải thành công mà không cần file đóng sẵn trong kho.
const PNG_MAU = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function moDangNhap(page: Page, query = 'auth=guest') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(`./?thu&${query}`);
  await page.waitForSelector('body.ready');
  await expect(page.locator('#login')).toBeVisible();
  return errors;
}

/** Kiểm tra nút và link đủ 44px, không đè nhau, không ra ngoài màn, chữ từ 13px và không tràn ngang */
const loiBoCuc = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const box = [...document.querySelectorAll<HTMLElement>('#login button, #login a')]
      .map((e) => ({ n: e.innerText.trim() || e.tagName, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width > 0);
    box.forEach((a, i) => {
      if (a.r.height < 43.5) out.push(`${a.n} cao ${a.r.height}`);
      if (a.r.left < -1 || a.r.right > innerWidth + 1) out.push(`${a.n} ra ngoài ngang`);
      if (a.r.top < -1 || a.r.bottom > innerHeight + 1) out.push(`${a.n} ra ngoài dọc`);
      box.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 2) out.push(`${a.n} đè ${b.n}`);
      });
    });
    for (const e of document.querySelectorAll<HTMLElement>('#login *')) {
      const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim());
      if (
        own &&
        e.getBoundingClientRect().width > 0 &&
        parseFloat(getComputedStyle(e).fontSize) <
          (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      ) {
        out.push(`chữ nhỏ: ${e.innerText}`);
      }
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('tràn ngang');
    return out;
  });

for (const s of CO_MAN) {
  test.describe(`màn đăng nhập ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('bố cục chuẩn, chữ đủ rõ, vùng bấm đủ to và không tràn', async ({ page }, info) => {
      const errors = await moDangNhap(page);

      const logo = page.locator('#login h1.dn-logo');
      const btns = page.locator('#loginBtns');
      await expect(logo).toBeVisible();
      await expect(page.locator('#login [data-act="signin"]')).toHaveText('Đăng nhập bằng Google');
      await expect(page.locator('#login [data-act="guest"]')).toHaveText('Chơi thử');
      await expect(page.locator('#loginNote')).toContainText('Game chỉ lấy tên và email từ Google');
      await expect(page.locator('#loginTag')).toHaveText('Bản thử kín');

      // Khi chưa có file logo.webp, hiện chữ thay thế bằng phông Charm và ẩn thẻ img hỏng
      const logoImg = page.locator('#login .dn-logo img');
      const logoTen = page.locator('#login .dn-ten');
      if (await logoImg.isHidden()) {
        await expect(logoTen).toBeVisible();
        await expect(logoTen).toHaveText('Con Đường Bá Chủ');
        const font = await logo.evaluate((el) => getComputedStyle(el).fontFamily);
        expect(font).toContain('Charm');
      }

      expect(await loiBoCuc(page)).toEqual([]);

      const logoBox = (await logo.boundingBox())!;
      const btnsBox = (await btns.boundingBox())!;
      if (s.mode === 'landscape') {
        // Điện thoại ngang: logo bên trái, nút bên phải, không phải cuộn
        expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(btnsBox.x + 2);
        const cuonDoc = await page.locator('#login').evaluate((el) => el.scrollHeight - el.clientHeight);
        expect(cuonDoc).toBeLessThanOrEqual(1);
      } else if (s.mode === 'portrait') {
        // Điện thoại dọc: logo trên, nút dưới
        expect(logoBox.y + logoBox.height).toBeLessThan(btnsBox.y);
      } else {
        // Máy tính: logo bên trái, nút bên phải
        expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(btnsBox.x + 2);
      }

      await page.screenshot({ path: info.outputPath(`dang-nhap-${s.name}.png`) });
      expect(errors).toEqual([]);
    });
  });
}

test('khi ảnh logo và nền có sẵn thì hiện ảnh và ẩn chữ thay thế', async ({ page }) => {
  await page.route('**/assets/hinh/dang-nhap/*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: PNG_MAU }));
  const errors = await moDangNhap(page);
  await expect(page.locator('#login .dn-logo img')).toBeVisible();
  await expect(page.locator('#login .dn-ten')).toBeHidden();
  await expect(page.locator('#login .dn-tranh img')).toBeVisible();
  expect(errors).toEqual([]);
});

test('giảm chuyển động tắt kéo nền và đốm linh khí', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await moDangNhap(page);
  const anim = await page.locator('#login .dn-tranh').evaluate((el) => getComputedStyle(el).animationName);
  const khi = await page.locator('#login .dn-khi').evaluate((el) => getComputedStyle(el).display);
  expect(anim).toBe('none');
  expect(khi).toBe('none');
  expect(errors).toEqual([]);
});

test('trạng thái lỗi và bấm nút hoạt động đúng', async ({ page }) => {
  const errors = await moDangNhap(page, 'auth=error');
  await expect(page.locator('#loginBody')).not.toBeEmpty();
  await expect(page.locator('#login [data-act="retry"]')).toBeVisible();
  await expect(page.locator('#login [data-act="guest"]')).toBeVisible();
  expect(await loiBoCuc(page)).toEqual([]);

  await page.locator('#login [data-act="guest"]').click();
  await expect(page.locator('#saves')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const s of [CO_MAN[1], CO_MAN[2], CO_MAN[4]]) {
  test.describe(`nền động màn đăng nhập ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('nền chuyển động, vào màn chọn nhân vật thì gỡ hẳn', async ({ page }, info) => {
      const errors = await moDangNhap(page);
      const canvas = page.locator('#login canvas.md-canvas.san-sang');
      await expect(canvas).toBeVisible();
      await page.waitForTimeout(700);
      const anh1 = await page.screenshot({ path: info.outputPath(`nen-1-${s.name}.png`) });
      const khung = Number(await canvas.getAttribute('data-khung'));
      await page.waitForTimeout(1500);
      const anh2 = await page.screenshot({ path: info.outputPath(`nen-2-${s.name}.png`) });
      expect(Number(await canvas.getAttribute('data-khung'))).toBeGreaterThan(khung);
      expect(anh1.equals(anh2)).toBe(false);
      expect(await loiBoCuc(page)).toEqual([]);

      await page.locator('#login [data-act="guest"]').click();
      await expect(page.locator('#saves')).toBeVisible();
      await expect(page.locator('.md-canvas')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });
}

test('bật giảm chuyển động thì màn đăng nhập giữ ảnh tĩnh', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await moDangNhap(page);
  await page.waitForTimeout(500);
  await expect(page.locator('.md-canvas')).toHaveCount(0);
  await expect(page.locator('#login .dn-tranh img')).toBeVisible();
});
