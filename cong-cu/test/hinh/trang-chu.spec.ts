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

      await expect(page.locator('.nut-chinh')).toHaveAttribute('href', './?choi');
      // nút tải app chỉ hiện khi file cài thật sự nằm cạnh trang (T116), file đó phải là gói Android
      await expect(page.locator('#taiApk')).toBeVisible();
      const goi = await page.request.get((await page.locator('#taiApk').evaluate((a: HTMLAnchorElement) => a.href))!);
      expect((await goi.body()).subarray(0, 2).toString()).toBe('PK');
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
  test('không có file cài thì ẩn cả hai nút tải app', async ({ page }) => {
    await page.route('**/tai/*.apk', (r) => r.fulfill({ status: 404, body: '' }));
    const hoi = page.waitForResponse('**/tai/*.apk');
    await moTrangChu(page);
    await hoi;
    await expect(page.locator('#taiApk')).toBeHidden();
    await expect(page.locator('#taiApk2')).toBeHidden();
  });

  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });

  test('không tràn ngang ở 360px', async ({ page }) => {
    const errors = await moTrangChu(page);
    expect(await kiemBoCuc(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test('đổi binh khí thì đổi phim, lời và ba chiêu; bấm tên chiêu thì tua tới', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await moTrangChu(page);

  await page.locator('[data-bk="dao"]').click();
  await expect(page.locator('[data-bk="dao"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bkTenDay')).toHaveText('Đoạn Nhạc Huyền Sát Đao');
  await expect(page.locator('#bkSource')).toHaveAttribute('src', './phim/dao.webm');
  await expect(page.locator('#bkRap img')).toHaveAttribute('src', './phim/dao.webp');
  await expect(page.locator('#bkCanh button')).toHaveText(['Đòn thường', 'Huyết Hải Vô Nhai', 'Hồng Hoang Phá Nhật']);

  // Phím mũi tên từ Trượng quay vòng về Kiếm
  await page.locator('[data-bk="truong"]').click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-bk="kiem"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bkTenDay')).toHaveText('Thái Hư Lưu Quang Kiếm');

  await page.locator('#bkRap').scrollIntoViewIfNeeded();
  await expect(page.locator('#bkVideo.co-clip')).toBeVisible();
  await page.locator('#bkCanh button').nth(2).click();
  await expect(page.locator('#bkRap .rap-chu')).toHaveText('Vạn Kiếm Thần Vực');
  expect(await page.locator('#bkVideo').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(4.8);
  expect(errors).toEqual([]);
});

test('hết phim thì tự sang món kế; đã tự chọn thì phim đó chiếu lại', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await moTrangChu(page);
  const toiCuoi = () => page.locator('#bkVideo').evaluate((v: HTMLVideoElement) => (v.currentTime = v.duration - 0.2));
  await page.locator('#bkRap').scrollIntoViewIfNeeded();
  await expect(page.locator('#bkVideo.co-clip')).toBeVisible();
  await toiCuoi();
  await expect(page.locator('[data-bk="dao"]')).toHaveAttribute('aria-selected', 'true');
  await page.locator('[data-bk="cung"]').click();
  await expect(page.locator('#bkVideo.co-clip')).toBeVisible();
  await toiCuoi();
  await expect.poll(() => page.locator('#bkVideo').evaluate((v: HTMLVideoElement) => v.currentTime < 3 && !v.paused)).toBe(true);
  await expect(page.locator('[data-bk="cung"]')).toHaveAttribute('aria-selected', 'true');
});

test('tên binh khí và công pháp nằm gọn trong nút ở mọi bề ngang', async ({ page }) => {
  await moTrangChu(page);
  for (const w of [1440, 1021, 1020, 844, 821, 820, 701, 700, 390, 360]) {
    await page.setViewportSize({ width: w, height: 844 });
    const tran = await page.evaluate(() =>
      [...document.querySelectorAll('.bk-nut, .cp-nut')]
        .filter((n) => {
          const o = n.getBoundingClientRect();
          return [...n.querySelectorAll('span, i')].some((c) => {
            const r = c.getBoundingClientRect();
            return r.right > o.right - 1 || r.left < o.left - 1 || c.scrollWidth > c.clientWidth + 1;
          });
        })
        .map((n) => n.textContent),
    );
    expect(tran, `rộng ${w}`).toEqual([]);
  }
});

test('chưa cuộn tới thì không tải phim; cuộn tới chỉ tải đúng phim đang xem', async ({ page }) => {
  const phim: string[] = [];
  page.on('request', (r) => r.url().endsWith('.webm') && phim.push(r.url().split('/').pop()!));
  await page.setViewportSize({ width: 390, height: 844 });
  await moTrangChu(page);
  await page.waitForTimeout(500);
  expect(phim).toEqual([]);
  await page.locator('#bkRap').scrollIntoViewIfNeeded();
  await expect(page.locator('#bkVideo.co-clip')).toBeVisible();
  expect(new Set(phim)).toEqual(new Set(['kiem.webm']));
});

test('nút Dừng giữ phim đứng yên, bấm lại thì chạy; ra khỏi màn hình thì phim nghỉ', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await moTrangChu(page);
  const dung = () => page.locator('#bkVideo').evaluate((el) => (el as HTMLVideoElement).paused);
  await page.locator('#bkRap').scrollIntoViewIfNeeded();
  await expect.poll(dung).toBe(false);
  await page.locator('#bkDung').click();
  await expect.poll(dung).toBe(true);
  await page.locator('[data-bk="cung"]').click();
  await page.waitForTimeout(400);
  expect(await dung()).toBe(true);
  await page.locator('#bkDung').click();
  await expect.poll(dung).toBe(false);
  await page.locator('#hoi-dap, footer').first().scrollIntoViewIfNeeded();
  await expect.poll(dung).toBe(true);
});

test('sáu công pháp Linh cấp: đổi phim, thần thông, chỉ số và nơi lấy', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await moTrangChu(page);
  await expect(page.locator('.cp-nut')).toHaveCount(6);
  await page.locator('#cpRap').scrollIntoViewIfNeeded();
  for (const [ma, tt] of [
    ['thanh_tieu_loi_dien', 'Kiếp Lôi Diệt Thế'],
    ['hao_kim_phap_kinh', 'Hạo Kim Lưỡng Chưởng'],
  ]) {
    await page.locator(`.cp-nut[data-cp="${ma}"]`).click();
    await expect(page.locator('#cpTt')).toHaveText(tt);
    await expect(page.locator('#cpSo li')).toHaveCount(4);
    await expect(page.locator('#cpLay')).toContainText('Nơi lấy: ');
    await expect(page.locator('#cpVideo source')).toHaveAttribute('src', `./phim/${ma}.webm`);
    await expect(page.locator('#cpVideo.co-clip')).toBeVisible();
    await expect(page.locator('#cpRap .rap-chu')).toHaveText(tt);
  }
  await page.locator('#cong-phap').screenshot({ path: info.outputPath('cong-phap.png') });
  expect(errors).toEqual([]);
});

test('phim hỏng thì còn ảnh bìa, trang không lỗi', async ({ page }) => {
  await page.route('**/phim/*.webm', (r) => r.abort());
  const errors = await moTrangChu(page);
  await page.locator('#bkRap').scrollIntoViewIfNeeded();
  await expect(page.locator('#bkDung')).toBeHidden();
  await expect(page.locator('#bkRap img')).toBeVisible();
  expect(errors).toEqual([]);
});

/** Màn đầu của game: có máy chủ thì là đăng nhập, không có (bản dựng để kiểm) thì là ô nhân vật */
const manGame = (page: Page) => page.locator('#login, #slotList').filter({ visible: true }).first();

// Tên miền thật được dựng lại ngay trên máy: mọi địa chỉ của nó lấy file từ trang đang kiểm
for (const [ten, duong, vaoGame, app] of [
  ['trình duyệt mở tên miền thì ra trang giới thiệu', '/', false, false],
  ['bấm Chơi ngay thì vào game', '/?choi', true, false],
  ['Google trả mã về thì vào game', '/?code=abcdefgh12', true, false],
  ['app Android mở tên miền thì vào thẳng game', '/', true, true],
] as const)
  test(`lối vào: ${ten}`, async ({ page, baseURL }) => {
    const goc = 'https://conduongbachu.io.vn';
    await page.route(`${goc}/**`, async (r) => {
      const u = new URL(r.request().url());
      const tep = u.pathname === '/trang-chu' ? 'trang-chu.html' : u.pathname.slice(1);
      await r.fulfill({ response: await page.request.get(new URL(tep + u.search, baseURL).href) });
    });
    if (app) await page.addInitScript(() => Object.assign(window, { AppGame: {} }));
    await page.goto(goc + duong);
    if (vaoGame) await expect(manGame(page)).toBeVisible({ timeout: 20_000 });
    else await expect(page.locator('#binh-khi')).toBeAttached();
    expect(new URL(page.url()).pathname).toBe(vaoGame ? '/' : '/trang-chu');
    if (!vaoGame) {
      await page.locator('.nut-chinh').click();
      await expect(manGame(page)).toBeVisible({ timeout: 20_000 });
      await page.goBack();
      await expect(page.locator('#binh-khi')).toBeAttached();
    } else if (duong === '/?choi') {
      await page.reload();
      await expect(manGame(page)).toBeVisible({ timeout: 20_000 });
    }
    // game còn tải hình ở nền; bỏ các lượt đang dở để bài sau không bị vạ lây
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  });

for (const giam of [false, true])
  test(`khẩu quyết đủ câu, cuộn tới thì hiện rõ${giam ? ' (giảm chuyển động)' : ''}`, async ({ page }, info) => {
    if (giam) await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await moTrangChu(page);
    const cau = page.locator('.kq-kho span');
    await expect(cau).toHaveText([
      'Thế nào Phàm?',
      'Thế nào Tiên?',
      'Truy cầu Bất Hủ',
      'Vạn linh bình đẳng',
      '…',
      'Không cần thể chất',
      'Không nhìn thiên tư',
      'Truy cầu Diễn Sinh',
      'Tâm tính duy nhất.',
    ]);
    await page.locator('#khau-quyet').scrollIntoViewIfNeeded();
    await expect.poll(() => cau.last().evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    await page.locator('#khau-quyet').screenshot({ path: info.outputPath('khau-quyet.png') });
    expect(errors).toEqual([]);
  });

test('mục Hôm nay có đủ lượt kỳ ngộ, lễ và vòng quay', async ({ page }) => {
  const errors = await moTrangChu(page);
  await expect(page.locator('#hnLich li')).toHaveCount(5);
  await expect(page.locator('#hnTinh')).toContainText(/Kỳ ngộ (đang mở|lúc \d\d:\d\d)/);
  await expect(page.locator('#leNgay')).toContainText(/Đang mở, đến hết|Mở ngày/);
  await expect(page.locator('#vqCon')).toContainText(/Còn \d+ ngày|Ngày cuối/);
  expect(errors).toEqual([]);
});

for (const [w, h] of [
  [1440, 900],
  [1100, 800],
  [844, 390],
  [390, 844],
])
  test(`linh thú không che chữ, chữ nằm gọn trong thẻ (${w}x${h})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await moTrangChu(page);
    const loi = await page.evaluate(() => {
      const ra: string[] = [];
      for (const lk of document.querySelectorAll('.lk')) {
        const thu = lk.querySelector('.lk-thu')!.getBoundingClientRect();
        const chu = lk.querySelector('.the-chu > *')!.getBoundingClientRect();
        if (thu.bottom > chu.top + 14) ra.push(`${lk.getAttribute('data-lk')} che ${Math.round(thu.bottom - chu.top)}`);
      }
      for (const the of document.querySelectorAll('.the, .lk')) {
        const t = the.getBoundingClientRect();
        const c = the.querySelector('.the-chu')!.getBoundingClientRect();
        if (c.top < t.top || c.height > t.height * 0.72) ra.push(`chữ quá nửa thẻ: ${the.querySelector('h3')!.textContent}`);
      }
      return ra;
    });
    expect(loi).toEqual([]);
  });

test('lượt kỳ ngộ nào lên thẻ lớn thì chữ cũng không che quá phần ảnh', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const goc = Date.UTC(2026, 11, 28, 3, 1);
  const ten = new Set<string>();
  for (let i = 0; i < 4; i++) {
    await page.clock.setFixedTime(goc + i * 20 * 60_000);
    await moTrangChu(page);
    ten.add(await page.locator('#hnTen').innerText());
    const phan = await page
      .locator('.hn-chinh')
      .evaluate((e) => e.querySelector('.the-chu')!.getBoundingClientRect().height / e.getBoundingClientRect().height);
    expect(phan, [...ten].join(', ')).toBeLessThan(0.72);
  }
  expect(ten.size).toBe(4);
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

test.describe('nền động WebGL màn đầu (T113)', () => {
  test('canvas hiện ở máy tính và hai lần chụp cách nhau 1,5 giây phải khác nhau', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await moTrangChu(page);
    const canvas = page.locator('canvas.md-canvas.san-sang');
    await expect(canvas).toBeVisible();

    // Đợi xong giai đoạn hiện dần opacity rồi mới chụp để kiểm đúng chuyển động của shader
    await page.waitForTimeout(600);
    const khung1 = Number(await canvas.getAttribute('data-khung'));
    expect(khung1).toBeGreaterThan(0);

    const anh1 = await canvas.screenshot();
    await page.waitForTimeout(1500);
    const khung2 = Number(await canvas.getAttribute('data-khung'));
    const anh2 = await canvas.screenshot();

    expect(khung2).toBeGreaterThan(khung1);
    expect(anh1.equals(anh2)).toBe(false);
    expect(errors).toEqual([]);
  });

  test('canvas hiện ở điện thoại dọc', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    try {
      const errors = await moTrangChu(page);
      const canvas = page.locator('canvas.md-canvas.san-sang');
      await expect(canvas).toBeVisible();
      const khung = Number(await canvas.getAttribute('data-khung'));
      expect(khung).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test('giảm chuyển động thì không có canvas và đổi giữa chừng có tác dụng', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await moTrangChu(page);
    await expect(page.locator('.md-canvas')).toHaveCount(0);

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('canvas.md-canvas.san-sang')).toBeVisible();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.md-canvas')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('chặn file mặt nạ thì trang vẫn hiện ảnh tĩnh và không lỗi', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(/dong-(ngang|doc)\.webp/, (r) => r.abort());
    const errors = await moTrangChu(page);

    await page.waitForTimeout(300);
    await expect(page.locator('.md-canvas')).toHaveCount(0);
    const anhTinh = page.locator('.md-tranh img');
    await expect(anhTinh).toBeVisible();
    const rong = await anhTinh.evaluate((el) => (el as HTMLImageElement).naturalWidth);
    expect(rong).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  test('cuộn khỏi màn đầu thì số khung vẽ đứng yên', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await moTrangChu(page);
    const canvas = page.locator('canvas.md-canvas.san-sang');
    await expect(canvas).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const khungSauCuon = Number(await canvas.getAttribute('data-khung'));
    await page.waitForTimeout(600);
    const khungSauDoi = Number(await canvas.getAttribute('data-khung'));
    expect(khungSauDoi).toBe(khungSauCuon);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);
    const khungQuayLai = Number(await canvas.getAttribute('data-khung'));
    expect(khungQuayLai).toBeGreaterThan(khungSauDoi);
    expect(errors).toEqual([]);
  });
});
