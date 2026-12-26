// Vòng quay cơ duyên (T57, docs/64) trên trình duyệt: ba cỡ màn, đĩa sáu ô, nút >= 44px, chữ >= 13px, quay miễn phí và quay ngọc, thẻ mô tả ô và chế độ giảm chuyển động.
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { GOOD_LAYOUT, T, bookLayout, openWorld, playFor, richSave } from './chung';

const KY0 = 'new Date(2026, 11, 25, 10, 0).getTime()';
const VIEWPORTS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false, portrait: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true, portrait: false },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true, portrait: true },
];

const hero = () => ({
  ...(richSave() as any),
  version: SAVE_VERSION,
  world: { zone: 'bt_thon', x: 760, y: 700 },
});

/** Mọi nút riêng của Vòng quay đều từ 44x44 trở lên và sáu ô trên đĩa không đè nhau */
const wheelCheck = (page: Page) =>
  page.evaluate(() => {
    const small = [...document.querySelectorAll('.vq-o, .vq-nut-quay, .vq-nut-mien, .vq-dong, .q-muc')]
      .map((e) => [e.className, e.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5))
      .map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`);
    const cells = [...document.querySelectorAll('.vq-o')].map((e) => ({
      o: e.getAttribute('data-o'),
      r: e.getBoundingClientRect(),
    }));
    const overlap: string[] = [];
    cells.forEach((a, i) =>
      cells.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 1 && h > 1) overlap.push(`ô ${a.o} đè ô ${b.o}`);
      }),
    );
    const dia = document.querySelector('.vq-dia')?.getBoundingClientRect();
    const out: string[] = [];
    if (dia) {
      for (const c of cells) {
        if (c.r.left < dia.left - 1 || c.r.right > dia.right + 1 || c.r.top < dia.top - 1 || c.r.bottom > dia.bottom + 1) {
          out.push(`ô ${c.o}`);
        }
      }
    }
    return { small, overlap, out };
  });

for (const s of VIEWPORTS) {
  test(`vòng quay ${s.name}: đủ sáu ô, quay miễn phí và quay 20 ngọc, hiện thẻ món`, async ({ browser }, info) => {
    mkdirSync('.viec', { recursive: true });
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero());
    if (s.touch) {
      // openWorld bấm nút "Chơi tiếp" ở giữa màn bằng click chuột; dời chuột ra góc để không kích hover giả trên màn cảm ứng
      await page.mouse.move(0, 0);
    }
    const tap = (sel: string) => (s.touch ? page.locator(sel).tap() : page.locator(sel).click());

    await T(page, `T.fixNow(${KY0})`);
    await page.evaluate(() => {
      const w = (window as any).T;
      w.prog.pl.ngoc = 200;
      w.prog.vq.hat = 424242;
    });

    if (s.portrait) {
      await tap('#bMenu');
    }
    await tap('#bQua');
    await expect(page.locator('#sachTen')).toHaveText('Phúc lợi');
    await expect(page.locator('[data-do="muc"][data-arg="vq"]')).toHaveClass(/cham/);
    await tap('[data-do="muc"][data-arg="vq"]');
    await playFor(page, s.portrait ? 550 : 250);

    // Đủ 6 ô, 2 ô hiếm, tỉ lệ hiện trên đĩa, bố cục đạt chuẩn
    await expect(page.locator('.vq-o')).toHaveCount(6);
    await expect(page.locator('.vq-o.hiem')).toHaveCount(2);
    await expect(page.locator('.vq-tl')).toHaveCount(6);
    await expect(page.locator('.vq-nut-quay')).toContainText('10');
    await expect(page.locator('.vq-nut-mien')).toContainText('(1/3)');
    await expect(page.locator('.vq-sau')).toContainText('Kỳ sau:');
    await expect(page.locator('.vq-luat')).toContainText('Trúng ô nào thì ô đó mất');
    expect(await bookLayout(page), 'trước khi quay').toEqual(GOOD_LAYOUT);
    expect(await wheelCheck(page), 'đĩa trước khi quay').toEqual({ small: [], overlap: [], out: [] });

    // Chụp ảnh trước khi quay
    await page.screenshot({ path: info.outputPath('1-truoc.png') });
    await page.screenshot({ path: `.viec/t57-${s.name}-truoc.png` });

    // Lượt 1: bấm Lượt miễn phí, kim quay rồi bấm Dừng ngay để dừng tức thì
    const ngocTruocMien = await T<number>(page, 'T.prog.pl.ngoc');
    await tap('.vq-nut-mien');
    await expect(page.locator('.vq-dia')).toHaveClass(/dang-quay/);
    await tap('.vq-nut-quay');
    await expect(page.locator('.vq-nhan')).toBeVisible();
    await expect(page.locator('.vq-o.roi')).toHaveCount(1);
    await expect(page.locator('.vq-o.roi .vq-ok')).toHaveCount(1);
    await expect(page.locator('.vq-tl')).toHaveCount(5);
    await expect(page.locator('.vq-nut-quay')).toContainText('20');
    await expect(page.locator('.vq-nut-mien')).toBeDisabled();
    const o1 = await T<number>(page, 'T.prog.vq.o[0]');
    const ngocSauMien = await T<number>(page, 'T.prog.pl.ngoc');
    expect(ngocSauMien - ngocTruocMien).toBe(o1 == 5 ? 30 : 0);

    await tap('.vq-dong');
    await expect(page.locator('.vq-nhan')).toBeHidden();
    await playFor(page, 200);

    // Chụp ảnh sau khi quay (thấy rõ ô trúng tối đi, dấu ✓, tỉ lệ mới và giá lượt sau 20)
    await page.screenshot({ path: info.outputPath('2-sau-mien-phi.png') });
    await page.screenshot({ path: `.viec/t57-${s.name}-sau.png` });
    expect(await bookLayout(page), 'sau lượt miễn phí').toEqual(GOOD_LAYOUT);
    expect(await wheelCheck(page), 'đĩa sau lượt miễn phí').toEqual({ small: [], overlap: [], out: [] });

    // Lượt 2: quay mất 20 Duyên Ngọc
    const ngocTruoc2 = await T<number>(page, 'T.prog.pl.ngoc');
    await tap('.vq-nut-quay');
    await expect(page.locator('.vq-dia')).toHaveClass(/dang-quay/);
    await tap('.vq-nut-quay');
    await expect(page.locator('.vq-nhan')).toBeVisible();
    await expect(page.locator('.vq-o.roi')).toHaveCount(2);
    await expect(page.locator('.vq-nut-quay')).toContainText('40');
    const o2 = await T<number>(page, 'T.prog.vq.o[1]');
    const ngocSau2 = await T<number>(page, 'T.prog.pl.ngoc');
    expect(ngocTruoc2 - ngocSau2 + (o2 == 5 ? 30 : 0)).toBe(20);
    await tap('.vq-dong');
    await expect(page.locator('.vq-nhan')).toBeHidden();

    // Bấm vào ô hiếm 0 thì mở thẻ mô tả đúng chuẩn Hành trang (tên, phẩm cấp, nội tại)
    await tap('.vq-o[data-o="0"]');
    const tip = page.locator('#tips .s-tip').first();
    await expect(tip).toBeVisible();
    await expect(tip).toContainText('Dạ Vũ Kiếm');
    await expect(tip).toContainText('Địa cấp');
    await expect(tip).toContainText('Mang đủ đôi');
    await expect(tip).toContainText('Nội tại');
    expect(await bookLayout(page), 'mở thẻ món').toEqual(GOOD_LAYOUT);

    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('chế độ giảm chuyển động: kim nhảy thẳng tới ô trúng và hiện thẻ Nhận được ngay', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  const errors = await openWorld(page, hero());
  await T(page, `T.fixNow(${KY0})`);
  await page.evaluate(() => {
    const w = (window as any).T;
    w.prog.pl.ngoc = 200;
    w.prog.vq.hat = 13579;
  });

  await page.locator('#bQua').click();
  await page.locator('[data-do="muc"][data-arg="vq"]').click();
  await expect(page.locator('.vq-o')).toHaveCount(6);

  await page.locator('.vq-nut-mien').click();
  // Nhảy thẳng tới ô trúng mà không qua trạng thái đang quay
  await expect(page.locator('.vq-dia')).not.toHaveClass(/dang-quay/);
  await expect(page.locator('.vq-nhan')).toBeVisible({ timeout: 1000 });
  const o0 = await T<number>(page, 'T.prog.vq.o[0]');
  const style = (await page.locator('.vq-kim').getAttribute('style')) ?? '';
  expect(style).toContain(`rotate(${(o0 * 60).toFixed(2)}deg)`);
  expect(errors).toEqual([]);
  await ctx.close();
});
