// Bài kiểm trình duyệt T31, T32: Lò rèn, Tàng Kinh Các và Đa Bảo Các, mở bằng phím E cạnh người giữ.
import { expect, test, type Page } from '@playwright/test';
import { bookLayout, GOOD_LAYOUT, openWorld, richSave, SCREENS, T, playFor } from './chung';

const stand = async (page: Page, id: string) => {
  await page.evaluate((k) => {
    const T = (window as any).T;
    const n = T.world.zone.npcs.find((q: any) => q.id == k);
    T.game.p.x = n.x;
    T.game.p.y = n.y + 28;
  }, id);
  await expect(page.locator('#bTalk')).toBeVisible();
};

test.describe('lò rèn và Tàng Kinh Các trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('E cạnh thợ rèn mở Lò rèn; cường hóa, khai tương hợp, phân giải', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thachdainguu');
    await expect(page.locator('#bTalk')).toContainText('Lò rèn');
    await page.keyboard.press('KeyE');
    await expect(page.locator('#sachTen')).toHaveText('Lò rèn');
    // đe sẵn vũ khí đang cầm
    await expect(page.locator('.dr-ten')).toContainText('Sương Hoa Kiếm +3');
    // búa nện ba nhát rồi mới gieo kết quả (T82)
    await page.locator('[data-do="cuong"]').click();
    await expect(page.locator('.ch-kq-dai')).toContainText('+4');
    expect(await T(page, '[T.prog.gear.eq.wp.r, T.prog.mat.yeuCot, T.prog.coin]')).toEqual([4, 13, 11840]);
    await page.locator('[data-do="viec"][data-arg="hop"]').click();
    await page.locator('[data-tip="tui:0"]').click();
    await expect(page.locator('.ch-de-khung')).toContainText('Lôi Văn Cổ Kiếm');
    await expect(page.locator('[data-do="hop"][data-arg="hoa"]')).toBeDisabled();
    await page.locator('[data-do="hop"][data-arg="bang"]').click();
    expect(await T(page, '[T.prog.gear.bag[0].el, T.prog.mat.tinhThach.bang]')).toEqual(['bang', 1]);
    await page.locator('[data-do="viec"][data-arg="giai"]').click();
    await page.locator('[data-tip="tui:2"]').click();
    await page.locator('[data-do="giai"]').click();
    expect(await T(page, '[T.prog.gear.bag.length, T.prog.mat.yeuCot]')).toEqual([7, 14]);
    expect(errors).toEqual([]);
  });

  test('T10: nhỏ máu nhận chủ, có khí linh theo sau, đổi món phải bấm hai lần', async ({ page }, info) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thachdainguu');
    await page.keyboard.press('KeyE');
    await page.locator('[data-do="viec"][data-arg="menh"]').click();
    // Luyện Khí thì chưa nhận được, nút nói rõ vì sao
    await expect(page.locator('[data-do="menh"]')).toBeDisabled();
    await expect(page.locator('[data-do="menh"]')).toContainText('Trúc Cơ');
    await page.evaluate(() => Object.assign((window as any).T.prog, { realm: 2, stage: 1, exp: 0 }));
    await page.evaluate(() => Object.assign((window as any).T.prog.mat, { yeuCot: 60 }));
    await page.locator('[data-tip="mac:wp"]').click();
    await page.locator('[data-do="menh"]').click();
    expect(await T(page, '[T.prog.gear.eq.wp.bm, T.prog.mat.yeuCot]')).toEqual([0, 45]);
    await expect(page.locator('.s-linhTinh')).toContainText('Nhất trọng');
    await page.evaluate(() => ((window as any).T.prog.gear.eq.wp.bm = 900));
    await expect(page.locator('.s-mocs .co')).toHaveCount(3);
    await page.screenshot({ path: info.outputPath('ban-menh.png') });
    // món khác: bấm một lần chỉ hỏi lại
    await page.locator('[data-tip="tui:0"]').click();
    await page.locator('[data-do="menh"]').click();
    await expect(page.locator('[data-do="menh"]')).toHaveText('Bấm lần nữa để đổi');
    expect(await T(page, '[T.prog.gear.eq.wp.bm, T.prog.gear.bag[0].bm ?? -1]')).toEqual([900, -1]);
    await page.keyboard.press('Escape');
    await playFor(page, 400);
    await page.screenshot({ path: info.outputPath('khi-linh.png') });
    expect(errors).toEqual([]);
  });

  test('tinh luyện: tự chọn đủ 5 món Hạ phẩm, ra 1 món Trung phẩm', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thachdainguu');
    await page.keyboard.press('KeyE');
    await page.locator('[data-do="viec"][data-arg="luyen"]').click();
    await expect(page.locator('[data-do="luyen"]')).toBeDisabled();
    await page.locator('[data-do="tuchon"]').click();
    await expect(page.locator('.s-kq')).toContainText('Hoàng cấp Trung phẩm');
    await page.locator('[data-do="luyen"]').click();
    expect(await T(page, '[T.prog.gear.bag.length, T.prog.gear.bag[0].g, T.prog.coin]')).toEqual([4, 1, 12448]);
    expect(errors).toEqual([]);
  });

  test('E cạnh Tô Mặc Thư mở Tàng Kinh Các; chép công pháp, học chiêu trái đạo, thiếu linh thạch thì nút khóa', async ({
    page,
  }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'tomacthu');
    await page.keyboard.press('KeyE');
    await expect(page.locator('#sachTen')).toHaveText('Tàng Kinh Các');
    const book = page.locator('.s-ke [data-tip="cp:phong_anh"]');
    await book.click();
    await expect(page.locator('[data-do="chep"]')).toHaveText('Chép với 80');
    await page.locator('[data-do="chep"]').click();
    await expect(page.locator('[data-do="chep"]')).toHaveText('Đã học');
    expect(await T(page, '!!T.prog.arts.known.phong_anh')).toBe(true);
    await page.locator('[data-do="ke"][data-arg="book"]').click();
    await page.locator('.s-ke [data-tip="sk:kiem_the"]').click();
    await page.locator('[data-do="chep"]').click();
    expect(await T(page, '[T.prog.books, T.prog.coin]')).toEqual([['kiem_the'], 11950]);
    await page.evaluate(() => ((window as any).T.prog.coin = 10));
    await page.locator('[data-do="ke"][data-arg="art"]').click();
    await expect(page.locator('[data-do="chep"]')).toBeDisabled();
    await expect(page.locator('[data-do="chep"]')).toContainText('Còn thiếu');
    expect(errors).toEqual([]);
  });

  test('E cạnh Thiên Vạn Bảo mở Đa Bảo Các; bán tạp vật, bán trang bị, mua lại, mua nguyên liệu', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    await stand(page, 'thienvanbao');
    await expect(page.locator('#bTalk')).toContainText('Đa Bảo Các');
    await page.keyboard.press('KeyE');
    await expect(page.locator('#sachTen')).toHaveText('Đa Bảo Các');
    const coin = () => T<number>(page, 'T.prog.coin');
    // 6 nanh Hạ phẩm, mỗi cái 3 hạ phẩm
    await page.locator('[data-tip="hang:tv:nanh.0"]').click();
    await page.locator('[data-do="ban"][data-arg="1"]').click();
    expect(await coin()).toBe(12483);
    await page.locator('[data-do="ban"][data-arg="5"]').click();
    expect(await coin()).toBe(12498);
    await expect(page.locator('[data-tip="hang:tv:nanh.0"]')).toHaveCount(0);
    // 2 da Trung phẩm và 1 tàn hồn thạch Thượng phẩm
    await page.locator('[data-do="hetvun"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.junk]')).toEqual([12539, {}]);
    await expect(page.locator('[data-do="hetvun"]')).toBeDisabled();
    // bán nhầm món Cực phẩm rồi mua lại đúng giá
    await page.locator('[data-tip="tui:0"]').click();
    await page.locator('[data-do="banmon"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.gear.bag.length]')).toEqual([13539, 7]);
    await page.locator('[data-do="the"][data-arg="lai"]').click();
    await page.locator('[data-do="lai"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.gear.bag.length, T.prog.gear.bag[0].b]')).toEqual([12539, 8, 'loi_van_kiem']);
    await page.locator('[data-do="the"][data-arg="mua"]').click();
    await page.locator('[data-do="quay"][data-arg="nl"]').click();
    await page.locator('[data-do="mua"][data-arg="5"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.mat.yeuCot]')).toEqual([12479, 26]);
    expect(errors).toEqual([]);
  });

  test('T34: mua vũ khí loại khác rồi mặc vào ô phụ, mua hàng quý, mua và uống đan', async ({ page }, info) => {
    const errors = await openWorld(page, richSave());
    await page.evaluate(() => (window as any).T.openBook('db'));
    await page.locator('[data-do="the"][data-arg="mua"]').click();
    // quầy vũ khí mở đầu tiên: đủ mười hai món Hạ phẩm, giá 40
    await expect(page.locator('.s-luoi [data-tip^="so:"]')).toHaveCount(12);
    await page.locator('[data-tip="so:tuyet_linh_thuong"]').click();
    await page.locator('[data-do="muamon"]').click();
    expect(await T(page, '[T.prog.coin, T.prog.gear.bag[0].b, T.build.wp]')).toEqual([12440, 'tuyet_linh_thuong', ['kiem']]);
    await page.screenshot({ path: info.outputPath('mua-vu-khi.png') });
    await page.locator('[data-do="quay"][data-arg="quy"]').click();
    // 12 món đúng cấp + 1 món trấn quầy cấp trên (T56, docs/63 mục 3)
    await expect(page.locator('.s-luoi [data-tip^="quy:"]')).toHaveCount(13);
    await page.screenshot({ path: info.outputPath('hang-quy.png') });
    await page.locator('[data-tip="quy:0"]').click();
    await page.locator('[data-do="muamon"]').click();
    await expect(page.locator('.s-luoi [data-tip^="quy:"]')).toHaveCount(12);
    await page.locator('[data-do="quay"][data-arg="dan"]').click();
    await page.locator('[data-tip="hang:dn:bao_linh"]').click();
    await page.locator('[data-do="mua"][data-arg="1"]').click();
    expect(await T(page, 'T.prog.dan')).toEqual({ bao_linh: 1 });
    // mặc thương vào ô phụ: đổi vũ khí được, bản lưu ghi lại
    await page.evaluate(() => (window as any).T.openBook('tui'));
    const at = await T<number>(page, "T.prog.gear.bag.findIndex((i) => i.b == 'tuyet_linh_thuong')");
    await page.locator(`[data-tip="tui:${at}"]`).dblclick();
    expect(await T(page, '[T.build.wp, T.prog.gear.eq.wp2.b]')).toEqual([['kiem', 'thuong'], 'tuyet_linh_thuong']);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1')!).build.wp)).toEqual(['kiem', 'thuong']);
    const atk = await T<number>(page, 'T.game.p.atk');
    await page.locator('[data-tip="mon:bao_linh"]').dblclick();
    expect(await T<number>(page, 'T.game.p.atk')).toBeGreaterThan(atk);
    await page.keyboard.press('Escape');
    await expect(page.locator('#swap')).toBeVisible();
    await expect(page.locator('#buffs')).toContainText('Bạo Linh Đan 5 phút');
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`cửa hàng ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('Lò rèn, Tàng Kinh Các, Đa Bảo Các: không đè, không tràn, chữ từ 13px', async ({ page }, info) => {
      const errors = await openWorld(page, richSave());
      for (const [id, file] of [
        ['ren', 'lo-ren'],
        ['tk', 'tang-kinh-cac'],
        ['db', 'da-bao-cac'],
      ]) {
        await page.evaluate((p) => {
          const T = (window as any).T;
          T.closeBook();
          T.openBook(p);
        }, id);
        await playFor(page, 250);
        expect(await bookLayout(page), id).toEqual(GOOD_LAYOUT);
        await page.screenshot({ path: info.outputPath(`${file}.png`) });
      }
      // thẻ Bản mệnh (T10), món đã nhận chủ
      await page.evaluate(() => {
        const T = (window as any).T;
        T.prog.realm = 2;
        T.prog.gear.eq.wp.bm = 2100;
        T.closeBook();
        T.openBook('ren');
      });
      await page.locator('[data-do="viec"][data-arg="menh"]').click();
      await playFor(page, 250);
      expect(await bookLayout(page), 'bản mệnh').toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath('ban-menh.png') });
      await page.evaluate(() => {
        const T = (window as any).T;
        T.closeBook();
        T.openBook('db');
      });
      // năm quầy của thẻ Mua (T34)
      await page.locator('[data-do="the"][data-arg="mua"]').click();
      for (const q of ['vk', 'tb', 'quy', 'dan', 'nl']) {
        await page.locator(`[data-do="quay"][data-arg="${q}"]`).click();
        await playFor(page, 120);
        expect(await bookLayout(page), `quầy ${q}`).toEqual(GOOD_LAYOUT);
        await page.screenshot({ path: info.outputPath(`quay-${q}.png`) });
      }
      expect(errors).toEqual([]);
    });
  });
}
