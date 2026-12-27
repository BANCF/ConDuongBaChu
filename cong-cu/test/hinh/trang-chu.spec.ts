// Bài kiểm hình ảnh và bố cục cho trang chủ tĩnh (T95): chụp trọn trang ở ba cỡ, kiểm tràn ngang, cỡ nút, đổi vũ khí và lỗi trang.
import { expect, test, type Page } from '@playwright/test';

const CO_MAN = [
  { name: 'may-tinh-1440x900', width: 1440, height: 900, touch: false },
  { name: 'dien-thoai-ngang-844x390', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc-390x844', width: 390, height: 844, touch: true },
];

async function moTrangChu(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('./trang-chu.html');
  await page.waitForLoadState('networkidle');
  return errors;
}

/** Kiểm không tràn ngang, mọi nút và link cao từ 44px, chữ từ 13px, ảnh dưới màn đầu có lazy và kích thước */
async function kiemBoCuc(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const loi: string[] = [];
    if (document.documentElement.scrollWidth > window.innerWidth + 1) {
      loi.push(`tràn ngang: ${document.documentElement.scrollWidth} > ${window.innerWidth}`);
    }
    const nut = [...document.querySelectorAll<HTMLElement>('a, button, summary')];
    for (const el of nut) {
      if (el.classList.contains('bo-qua')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < 43.5) {
        loi.push(`nút thấp (${r.height.toFixed(1)}px): ${el.innerText.trim() || el.tagName}`);
      }
      if (r.left < -1 || r.right > window.innerWidth + 1) {
        loi.push(`nút tràn ngang: ${el.innerText.trim() || el.tagName}`);
      }
    }
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (el.closest('script, style')) continue;
      const coChu = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim().length > 0);
      if (!coChu) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const co = parseFloat(getComputedStyle(el).fontSize);
      if (co < 13) {
        loi.push(`chữ nhỏ (${co}px): ${el.innerText.trim().slice(0, 30)}`);
      }
    }
    for (const img of document.querySelectorAll<HTMLImageElement>('main img')) {
      if (img.getAttribute('loading') !== 'lazy') {
        loi.push(`ảnh thiếu lazy: ${img.getAttribute('src')}`);
      }
      if (!img.getAttribute('width') || !img.getAttribute('height')) {
        loi.push(`ảnh thiếu width/height: ${img.getAttribute('src')}`);
      }
    }
    return loi;
  });
}

for (const s of CO_MAN) {
  test.describe(`trang chủ ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('chụp trọn trang, không tràn ngang, nút đủ to và không lỗi', async ({ page }, info) => {
      const errors = await moTrangChu(page);

      await expect(page.locator('.nut-chinh')).toHaveAttribute('href', './index.html');
      // file cài không nằm trong bản dựng này thì nút tải phải ẩn, không dẫn vào trang lỗi
      await expect(page.locator('#taiApk')).toBeHidden();
      expect(await kiemBoCuc(page)).toEqual([]);

      // Cuộn nhẹ để kích hoạt ảnh lazy trước khi chụp trọn trang
      await page.evaluate(async () => {
        for (const img of document.querySelectorAll<HTMLImageElement>('main img')) {
          img.loading = 'eager';
        }
        await Promise.all(
          [...document.querySelectorAll<HTMLImageElement>('img')].map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((res) => {
                  img.onload = res;
                  img.onerror = res;
                }),
          ),
        );
      });

      await page.screenshot({ path: info.outputPath(`trang-chu-dau-${s.name}.png`) });
      await page.screenshot({ path: info.outputPath(`trang-chu-full-${s.name}.png`), fullPage: true });
      expect(errors).toEqual([]);
    });
  });
}

test.describe('tương tác và quy chuẩn trang chủ', () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });

  test('không tràn ngang ở 360px', async ({ page }) => {
    const errors = await moTrangChu(page);
    expect(await kiemBoCuc(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test('đổi sáu binh khí cập nhật clip và mô tả đúng', async ({ page }) => {
  const errors = await moTrangChu(page);

  await page.locator('[data-bk="dao"]').click();
  await expect(page.locator('[data-bk="dao"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bkTenDay')).toHaveText('Đoạn Nhạc Huyền Sát Đao');
  await expect(page.locator('#bkSource')).toHaveAttribute('src', './assets/trang-chu/dao.webm');
  await expect(page.locator('#bkVideo')).toHaveAttribute('poster', './assets/trang-chu/dao.webp');

  await page.locator('[data-bk="truong"]').click();
  await expect(page.locator('[data-bk="truong"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bkTenDay')).toHaveText('Cửu Khúc Linh Khu Trượng');
  await expect(page.locator('#bkSource')).toHaveAttribute('src', './assets/trang-chu/truong.webm');
  await expect(page.locator('#bkVideo')).toHaveAttribute('poster', './assets/trang-chu/truong.webp');

  // Dùng bàn phím mũi tên chuyển từ Trượng quay vòng về Kiếm
  await page.locator('[data-bk="truong"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-bk="kiem"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bkTenDay')).toHaveText('Thái Hư Lưu Quang Kiếm');

  expect(errors).toEqual([]);
});

test('giảm chuyển động tắt hoạt ảnh nền và không tự chạy clip', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await moTrangChu(page);
  const anim = await page.locator('.md-tranh').evaluate((el) => getComputedStyle(el).animationName);
  const khi = await page.locator('.md-khi').evaluate((el) => getComputedStyle(el).display);
  const paused = await page.locator('#bkVideo').evaluate((el) => (el as HTMLVideoElement).paused);
  expect(anim).toBe('none');
  expect(khi).toBe('none');
  expect(paused).toBe(true);
  expect(errors).toEqual([]);
});
