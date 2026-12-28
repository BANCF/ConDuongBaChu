// Bài kiểm hình danh hiệu có khung (T108, docs/115): năm độ quý trên đầu nhân vật, biển trong tủ ngoại trang không tràn thẻ.
import { expect, test } from '@playwright/test';
import { HIEU_KHUNG } from '../../../src/data/danh-hieu';
import { NGOAI_TRANG } from '../../../src/data/ngoai-trang';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW } from './chung';

const HIEU = Object.keys(NGOAI_TRANG).filter((id) => NGOAI_TRANG[id].o === 'hieu');
/** Mỗi độ quý một danh hiệu, tên dài nhất của độ quý đó */
const MAU = HIEU_KHUNG.map(
  (_, ph) => HIEU.filter((id) => NGOAI_TRANG[id].ph === ph).sort((a, b) => NGOAI_TRANG[b].n.length - NGOAI_TRANG[a].n.length)[0],
);

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`danh hiệu ${ten}: khung trên đầu và trong tủ`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());
    await page.evaluate((ids) => {
      const { prog } = (window as any).T;
      prog.nt.co = [...new Set([...prog.nt.co, ...ids])];
      prog.nt.an = [];
    }, HIEU);
    for (const [ph, id] of MAU.entries()) {
      await page.evaluate((ma) => ((window as any).T.prog.nt.mac.hieu = ma), id);
      await playFor(page, 250);
      await page.screenshot({
        path: info.outputPath(`dau-${ten}-${ph}.png`),
        clip: { x: w / 2 - 200, y: Math.max(0, h / 2 - 170), width: 400, height: 260 },
      });
    }

    await page.evaluate(() => (window as any).T.openBook('nt'));
    await page.locator('#book [data-do="o"][data-arg="hieu"]').last().click();
    await playFor(page, 300);
    await expect(page.locator('#book .nt-luoi .nt-hieu')).toHaveCount(HIEU.length);
    expect(await bookLayout(page), ten).toEqual(GOOD_LAYOUT);
    // biển nằm gọn trong ô, chữ nằm gọn trong biển
    const tran = await page.evaluate(() =>
      [...document.querySelectorAll('#book .nt-luoi .nt-anh')]
        .filter((o) => {
          const b = o.querySelector('.nt-hieu')!.getBoundingClientRect();
          const c = o.querySelector('.nt-hieu i')!.getBoundingClientRect();
          const r = o.getBoundingClientRect();
          return b.left < r.left - 1 || b.right > r.right + 1 || c.left < b.left - 1 || c.right > b.right + 1;
        })
        .map((o) => o.textContent),
    );
    expect(tran).toEqual([]);
    await page.screenshot({ path: info.outputPath(`tu-${ten}.png`) });
    expect(errors).toEqual([]);
  });
}
