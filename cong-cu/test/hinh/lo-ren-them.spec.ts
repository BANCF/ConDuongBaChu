// Bài kiểm hình Tẩy luyện, Khảm ngọc và Thưởng đủ bộ (T83, docs/91): máy tính 1280x800 và điện thoại ngang 844x390.
// Bố cục GOOD_LAYOUT, bảy việc lò rèn 1 hàng ở 1280px, tẩy giữ cũ và lấy mới, khảm và tháo ngọc, chấm màu ô đồ, thẻ món có tên bộ.
import { expect, test, type Page } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

/** Nút trong khung tẩy luyện và khảm ngọc phải đủ 44px */
const smallExtraTaps = (page: Page) =>
  page.evaluate(() => {
    const sel =
      '#book .lr-viec button, #book .tl-khoa, #book .ng-lo.co, #book .ng-vien, #book .ng-thao-nut, #book .ng-nut-nho, #book [data-do="tay"], #book [data-do="taylay"], #book [data-do="taygiu"]';
    return [...document.querySelectorAll(sel)]
      .map((e) => [e.textContent?.trim().slice(0, 22) || e.className, e.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5))
      .map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`);
  });

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`tẩy luyện, khảm ngọc, đủ bộ (${ten}): bố cục, tẩy giữ/lấy, khảm/tháo, thẻ bộ`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());

    // Chuẩn bị đồ: đủ 3 món bộ Hàn Tơ Tuyết Ảnh đang mặc, vũ khí Cực phẩm có 3 dòng phụ, nguyên liệu và ngọc khảm
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.realm = 2;
      T.prog.coin = 500_000;
      T.prog.mat.yeuCot = 500;
      T.prog.mat.tinhThach = { hoa: 30, bang: 30 };
      T.prog.gear.eq = {
        wp: {
          b: 'suong_hoa_kiem',
          g: 3,
          r: 6,
          af: [
            ['crit', 0.0085],
            ['max', 0.022],
            ['df', 0.044],
          ],
          el: 'bang',
        },
        mu: {
          b: 'huyen_vu_quan',
          g: 2,
          r: 0,
          af: [
            ['atk', 0.015],
            ['df', 0.035],
          ],
        },
        ao: {
          b: 'han_to_bao',
          g: 2,
          r: 0,
          af: [
            ['max', 0.018],
            ['mp', 0.035],
          ],
        },
        giay: { b: 'dap_tuyet_ngoa', g: 1, r: 0, af: [['spd', 0.01]] },
      };
      T.prog.gear.bag = [
        {
          b: 'han_ngoc_boi',
          g: 3,
          r: 2,
          af: [
            ['atk', 0.019],
            ['crit', 0.009],
            ['df', 0.046],
          ],
        },
        {
          b: 'tui_can_khon',
          g: 2,
          r: 0,
          af: [
            ['max', 0.02],
            ['pen', 0.015],
          ],
        },
      ];
      T.addNgoc('cong', 3, 6);
      T.addNgoc('bao', 4, 4);
      T.addNgoc('sinh', 5, 4);
      T.addNgoc('thu', 1, 9);
      T.openBook('ren');
    });
    await playFor(page, 250);

    // 1. Kiểm tra 7 việc lò rèn: trên 1280px phải nằm vừa 1 hàng, không tràn ra ngoài trang trái
    await expect(page.locator('#book .lr-viec button')).toHaveCount(7);
    if (ten == 'may-tinh') {
      const rowCheck = await page.evaluate(() => {
        const bar = document.querySelector('#book .lr-viec') as HTMLElement;
        const pageRect = bar.closest('.s-trang')!.getBoundingClientRect();
        const btns = [...bar.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
        const sameLine = btns.every((r) => Math.abs(r.top - btns[0].top) <= 2);
        const fits = bar.scrollWidth <= bar.clientWidth + 1 && btns.every((r) => r.right <= pageRect.right + 1);
        return { sameLine, fits };
      });
      expect(rowCheck).toEqual({ sameLine: true, fits: true });
    }

    // 2. Việc Tẩy luyện: khóa dòng 0, tẩy rồi bấm "Giữ dòng cũ", tẩy tiếp rồi bấm "Lấy dòng mới"
    await page.locator('#book [data-do="viec"][data-arg="tay"]').click();
    await playFor(page, 200);
    expect(await bookLayout(page), `${ten} tẩy luyện`).toEqual(GOOD_LAYOUT);
    expect(await smallExtraTaps(page), `${ten} cỡ nút tẩy`).toEqual([]);

    const afBefore = await T<[string, number][]>(page, 'T.prog.gear.eq.wp.af.map(x => [...x])');
    const cotBefore = await T<number>(page, 'T.prog.mat.yeuCot');
    await page.locator('#book [data-do="taykhoa"][data-arg="0"]').click();
    await playFor(page, 120);
    await page.locator('#book [data-do="tay"]').click();
    await playFor(page, 200);
    await expect(page.locator('#book [data-do="taygiu"]')).toBeVisible();
    await expect(page.locator('#book [data-do="taylay"]')).toBeVisible();
    await page.screenshot({ path: info.outputPath(`lo-ren-1-tay-${ten}.png`) });

    // Giữ dòng cũ: nguyên liệu mất, dòng phụ giữ nguyên
    await page.locator('#book [data-do="taygiu"]').click();
    await playFor(page, 180);
    expect(await T<[string, number][]>(page, 'T.prog.gear.eq.wp.af')).toEqual(afBefore);
    expect(await T<number>(page, 'T.prog.mat.yeuCot')).toBe(cotBefore - 12);

    // Tẩy lần hai rồi Lấy dòng mới: dòng 0 khóa giữ nguyên, món cập nhật
    await page.locator('#book [data-do="tay"]').click();
    await playFor(page, 180);
    await page.locator('#book [data-do="taylay"]').click();
    await playFor(page, 180);
    const afAfter = await T<[string, number][]>(page, 'T.prog.gear.eq.wp.af');
    expect(afAfter[0]).toEqual(afBefore[0]);
    expect(afAfter).toHaveLength(3);

    // 3. Việc Khảm ngọc: bấm viên trong kho để khảm vào lỗ hoa, kiểm tra chấm màu trên ô đồ, tháo trả lại kho
    await page.locator('#book [data-do="viec"][data-arg="ngoc"]').click();
    await playFor(page, 200);
    expect(await bookLayout(page), `${ten} khảm ngọc`).toEqual(GOOD_LAYOUT);
    expect(await smallExtraTaps(page), `${ten} cỡ nút khảm`).toEqual([]);

    await page.locator('#book [data-do="ngockham"][data-arg="cong.3"]').click();
    await playFor(page, 180);
    await page.locator('#book [data-do="ngockham"][data-arg="bao.4"]').click();
    await playFor(page, 180);
    expect(await T(page, 'T.prog.gear.eq.wp.ng')).toEqual([
      ['cong', 3],
      ['bao', 4],
    ]);
    // Ô đồ đang mặc có 2 chấm màu ngọc
    await expect(page.locator('#book [data-tip="mac:wp"] .o-ngoc b')).toHaveCount(2);
    await page.screenshot({ path: info.outputPath(`lo-ren-2-kham-${ten}.png`) });

    // Tháo viên đầu tiên: trả về kho
    const congTruoc = await T<number>(page, 'T.prog.ngoc["cong.3"]');
    await page.locator('#book .ng-thao-nut[data-arg="0"]').click();
    await playFor(page, 180);
    expect(await T<number>(page, 'T.prog.ngoc["cong.3"]')).toBe(congTruoc + 1);
    expect(await T(page, 'T.prog.gear.eq.wp.ng')).toEqual([['bao', 4]]);

    // Thử trang Ghép ngọc và nút Ghép hết tới bậc 5
    await page.locator('#book [data-do="ngocchedo"][data-arg="ghep"]').click();
    await playFor(page, 180);
    expect(await bookLayout(page), `${ten} ghép ngọc`).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`lo-ren-3-ghep-${ten}.png`) });

    // 4. Mở trang Nhân vật: thấy dòng nhỏ đủ bộ và thẻ món có tên bộ + 5 món + 2 nấc thưởng
    await page.evaluate(() => {
      const T = (window as any).T;
      T.closeBook();
      T.openBook('nv');
    });
    await playFor(page, 220);
    expect(await bookLayout(page), `${ten} nhân vật đủ bộ`).toEqual(GOOD_LAYOUT);
    await expect(page.locator('#book .bo-dong')).toContainText('Hàn Tơ Tuyết Ảnh');
    await expect(page.locator('#book .bo-dong')).toContainText('3/5');

    // Bấm vào món mũ để ghim thẻ món: thấy tên bộ, 5 món và 2 nấc thưởng
    await page.locator('#book [data-tip="mac:mu"]').click();
    await playFor(page, 180);
    await expect(page.locator('#tips .bo-tip')).toContainText('Bộ: Hàn Tơ Tuyết Ảnh (3/5)');
    await expect(page.locator('#tips .bo-mon > div')).toHaveCount(5);
    await expect(page.locator('#tips .bo-nac.on')).toHaveCount(1);
    await page.screenshot({ path: info.outputPath(`lo-ren-4-do-bo-${ten}.png`) });

    expect(errors).toEqual([]);
  });
}
