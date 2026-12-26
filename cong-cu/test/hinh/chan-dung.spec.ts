// Chân dung nhân vật có tên (T50) trên màn hình: khung thoại, ba cửa hàng và trang Nhiệm vụ ở bốn cỡ màn.
import { expect, test, type Page } from '@playwright/test';
import { GOOD_LAYOUT, SCREENS, T, bookLayout, openWorld, playFor, richSave } from './chung';

/** Khung mặt đang hiện: có hình thật, đúng người. Máy có card đồ họa thì tấm mặt đã làm nét to gấp bốn và thu phóng mịn (T66) */
const mat = (page: Page, sel: string) =>
  page.evaluate(async (s) => {
    const e = document.querySelector(s) as HTMLElement | null;
    if (!e) return null;
    const c = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    // tải thật hình mà CSS đang trỏ tới: đúng tên file mà sai thư mục thì khung mặt trống trơn
    const im = new Image();
    im.src = /^url\("(.+)"\)$/.exec(c.backgroundImage)?.[1] ?? '';
    const hinh = await im.decode().then(
      () => im.naturalWidth == 572 * (document.body.classList.contains('lam-net') && im.src.startsWith('blob:') ? 4 : 1),
      () => false,
    );
    return {
      hinh,
      net: c.imageRendering,
      can: document.body.classList.contains('lam-net') ? 'auto' : 'pixelated',
      x: +e.style.getPropertyValue('--x'),
      y: +e.style.getPropertyValue('--y'),
      vi: c.backgroundPosition,
      co: c.backgroundSize,
      w: Math.round(r.width),
      h: Math.round(r.height),
    };
  }, sel);

for (const s of SCREENS) {
  test(`${s.name}: người nói có mặt riêng trong khung thoại, cửa hàng và trang Nhiệm vụ`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    const errors = await openWorld(page, richSave());
    for (const [ma, chu] of [
      ['hanbatung', 'Hàn Bá Tùng'],
      ['tieutuyet', 'Tiểu Mai'],
    ]) {
      await T(page, `T.playScene([['${ma}', 'Trời còn gió lắm, đi đâu cũng nhớ ngó đường về trước khi tối.']], '${ma}')`);
      await expect(page.locator('#thoaiTen')).toHaveText(chu);
      await playFor(page, 300);
      const m = (await mat(page, '#thoaiMat .mat-nguoi'))!;
      expect(m.hinh).toBe(true);
      expect(m.net).toBe(m.can);
      expect([m.w, m.h]).toEqual([104, 108]);
      expect(m.co.startsWith('1144px')).toBe(true);
      expect(m.vi).toBe(`${-104 * m.x}px ${-108 * m.y}px`);
      await page.screenshot({ path: info.outputPath(`thoai-${ma}-${s.name}.png`) });
      await T(page, 'T.talkNext()');
      await expect(page.locator('#thoai')).toBeHidden();
    }
    for (const trang of ['db', 'tk', 'ren', 'viec']) {
      await T(page, `T.openBook('${trang}')`);
      if (trang == 'ren') {
        // việc Cường hóa nhường chỗ cho cảnh rèn (T82), người thợ đứng ở các việc còn lại
        await page.locator('[data-do="viec"][data-arg="hop"]').click();
      }
      await playFor(page, 250);
      const m = (await mat(page, '.s-loi .mat-nguoi'))!;
      expect(m?.hinh, trang).toBe(true);
      expect(await bookLayout(page), trang).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath(`${trang}-${s.name}.png`) });
      await T(page, 'T.closeBook()');
      await playFor(page, 120);
    }
    expect(errors).toEqual([]);
    await ctx.close();
  });
}
