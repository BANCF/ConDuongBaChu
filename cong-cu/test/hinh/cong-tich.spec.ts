// Bài kiểm hình Sổ công tích (T79, docs/88): máy tính 1280x800 và điện thoại ngang 844x390.
// Mở trang, bố cục đạt GOOD_LAYOUT, nhận từng mốc và nhận hết, chấm đỏ mất, đeo danh hiệu mới thấy trên đầu.
import { expect, test, type Page } from '@playwright/test';
import { NGOAI_TRANG } from '../../../src/data/ngoai-trang';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

/** Nút trong trang Công tích đủ to để chạm */
const smallCtTaps = (page: Page) =>
  page.evaluate(() => {
    const sel = '#book .ct-tab, #book .ct-nhan, #book .ct-sap-nut, #book [data-do="bac"], #book [data-do="het"]';
    return [...document.querySelectorAll(sel)]
      .map((e) => [e.textContent?.trim().slice(0, 20) || e.className, e.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5))
      .map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`);
  });

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`trang Công tích ${ten}: bố cục đạt chuẩn, nhận thưởng, mất chấm đỏ, đeo danh hiệu`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());

    // Tắt hết quà Phúc lợi đang chờ để chấm đỏ chỉ do Công tích quyết định, rồi cấp sẵn tiến độ cũ
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.pl.ngay = 20991231;
      T.prog.pl.ky = 31;
      T.prog.pl.ngoc = 25;
      T.prog.vq.mien = 0;
      T.prog.vq.ky = 999;
      T.prog.realm = 2;
      T.prog.stage = 4;
      T.prog.quai = { 'tuyet.da': 1250, 'tuyet.truc': 85, bach_ho: 2 };
      T.prog.mach = { linh: 10, the: 12, hon: 0 };
      T.prog.tran = ['bt_thon', 'bt_nguyen', 'bt_thanh', 'un_trai'];
      T.prog.nv.done = ['bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6'];
      T.prog.ct.dem.ne = 52;
      T.prog.ct.dem.buoc = 420;
      T.prog.ct.dem.khongTrung = 10;
      T.ctTinhLai(false);
    });
    await playFor(page, 350);

    // Chấm đỏ xuất hiện trên nút Phúc lợi (nhóm mở sách phần thưởng)
    await expect(page.locator('#bQua')).toHaveClass(/cham/);

    // Mở trang Công tích
    await page.evaluate(() => (window as any).T.openBook('ct'));
    await expect(page.locator('#sachTen')).toHaveText('Sổ công tích');
    await expect(page.locator('#sachThe [data-page="ct"]')).toHaveClass(/cham/);
    await expect(page.locator('#book .ct-tab')).toHaveCount(6);
    await expect(page.locator('#book .ct-sap')).toHaveCount(3);
    await expect(page.locator('#book .ct-the')).toHaveCount(9);
    await playFor(page, 300);

    expect(await bookLayout(page), `${ten} mở đầu`).toEqual(GOOD_LAYOUT);
    expect(await smallCtTaps(page), `${ten} cỡ nút`).toEqual([]);
    await page.screenshot({ path: info.outputPath(`cong-tich-1-${ten}.png`) });

    // Nhận từng công tích một lần
    const ngocTruoc = await T<number>(page, 'T.prog.pl.ngoc');
    await page.locator('#book [data-do="nhan"]').first().click();
    await playFor(page, 200);
    expect(await T<number>(page, 'T.prog.pl.ngoc')).toBeGreaterThan(ngocTruoc);

    // Chuyển sang nhóm Ngao du kiểm tra bố cục
    await page.locator('#book .ct-tab[data-arg="ngao_du"]').click();
    await playFor(page, 200);
    expect(await bookLayout(page), `${ten} nhóm ngao du`).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`cong-tich-2-ngao-du-${ten}.png`) });

    // Bấm Nhận hết: mọi thưởng và bậc công tích đều được nhận, chấm đỏ biến mất
    await page.locator('#book [data-do="het"]').click();
    await playFor(page, 350);
    await expect(page.locator('#book [data-do="het"]')).toBeDisabled();
    await expect(page.locator('#sachThe [data-page="ct"]')).not.toHaveClass(/cham/);
    await expect(page.locator('#bQua')).not.toHaveClass(/cham/);
    expect(await T<boolean>(page, 'T.ctAny()')).toBe(false);
    expect(await T<boolean>(page, 'T.prog.nt.co.includes("hieu_tieu_danh")')).toBe(true);
    expect(await T<boolean>(page, 'T.prog.nt.co.includes("hieu_vo_thuong")')).toBe(true);
    await page.screenshot({ path: info.outputPath(`cong-tich-3-da-nhan-${ten}.png`) });

    // Đeo danh hiệu mới và đóng sách: thấy danh hiệu hiện trên đầu nhân vật
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.nt.mac.hieu = 'hieu_vo_thuong';
      T.prog.nt.an = T.prog.nt.an.filter((x: string) => x !== 'hieu');
      T.closeBook();
      T.game.foes = [];
      T.game.packs = [];
      Object.assign(T.game.p, { x: 640, y: 555 });
    });
    await playFor(page, 400);
    expect(await T<string>(page, 'T.prog.nt.mac.hieu')).toBe('hieu_vo_thuong');
    expect(NGOAI_TRANG.hieu_vo_thuong.n).toBe('Bất Bại Trảm Vương');

    // Kiểm tra trên canvas chữ (#tx) phía trên đầu nhân vật thật sự có điểm ảnh vẽ chữ danh hiệu
    const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
    const coChuTrenDau = await page.evaluate(({ x, y }) => {
      const cv = document.querySelector('#tx') as HTMLCanvasElement;
      const ctx = cv.getContext('2d')!;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rx = Math.max(0, Math.round((x - 90) * dpr));
      const ry = Math.max(0, Math.round((y - 140) * dpr));
      const rw = Math.min(cv.width - rx, Math.round(180 * dpr));
      const rh = Math.min(cv.height - ry, Math.round(90 * dpr));
      const d = ctx.getImageData(rx, ry, rw, rh).data;
      let px = 0;
      for (let i = 3; i < d.length; i += 4) {
        if (d[i] > 180) {
          px++;
        }
      }
      return px;
    }, at);
    expect(coChuTrenDau).toBeGreaterThan(200);
    await page.screenshot({
      path: info.outputPath(`cong-tich-4-danh-hieu-${ten}.png`),
      clip: {
        x: Math.max(0, Math.min(w - 360, Math.round(at.x - 180))),
        y: Math.max(0, Math.min(h - 260, Math.round(at.y - 170))),
        width: 360,
        height: 260,
      },
    });
    expect(errors).toEqual([]);
  });
}
