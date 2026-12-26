// Bài kiểm hình cường hóa tới +15 (T82, docs/90): máy tính 1280x800 và điện thoại ngang 844x390.
// Bố cục GOOD_LAYOUT, thanh 15 nấc, bấm hai lần mới đập khi có thể vỡ, vỡ thì món biến mất khỏi túi, đồ +15 có hào quang.
import { expect, test, type Page } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

/** Nút trong khung cường hóa phải đủ 44px */
const smallForgeTaps = (page: Page) =>
  page.evaluate(() => {
    const sel = '#book [data-do="cuong"], #book [data-do="phu"], #book [data-do="muaphu"]';
    return [...document.querySelectorAll(sel)]
      .map((e) => [e.textContent?.trim().slice(0, 22) || e.className, e.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5))
      .map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`);
  });

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`cường hóa +15 (${ten}): bố cục, bấm hai lần khi có thể vỡ, vỡ mất món, hào quang +15`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());

    // Cấp sẵn vũ khí +15 đang mặc, vài món trong túi (một món +14 chuẩn bị đập vỡ), yêu cốt, linh thạch, Duyên Ngọc
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.coin = 5_000_000;
      T.prog.mat.yeuCot = 5000;
      T.prog.mat.hoPhu = 2;
      T.prog.pl.ngoc = 120;
      T.prog.gear.eq.wp = { b: 'suong_hoa_kiem', g: 3, r: 15, af: [['crit', 0.02]], el: 'bang' };
      T.prog.gear.bag = [
        { b: 'loi_van_kiem', g: 2, r: 14, af: [['atk', 0.02]] },
        { b: 'han_ngoc_boi', g: 1, r: 10, af: [['cd', 0.01]] },
        { b: 'tuyet_an_non', g: 0, r: 7, af: [] },
        { b: 'truy_phong_ngoa', g: 0, r: 2, af: [] },
      ];
      T.openBook('ren');
    });
    await playFor(page, 250);

    // 1. Kiểm tra giao diện khi xem món +15 đang mặc: ô có lớp hào quang ch-b4, thanh 15 nấc
    await expect(page.locator('#sachTen')).toHaveText('Lò rèn');
    await expect(page.locator('#book .ch-nac')).toHaveCount(15);
    await expect(page.locator('#book [data-tip="mac:wp"]')).toHaveClass(/ch-b4/);
    await expect(page.locator('#book [data-tip="tui:1"]')).toHaveClass(/ch-b2/);
    await expect(page.locator('#book [data-tip="tui:2"]')).toHaveClass(/ch-b1/);
    expect(await bookLayout(page), `${ten} xem +15`).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`cuong-hoa-1-15-${ten}.png`) });

    // 2. Chọn món +14 trong túi (tỉ lệ 15%, có thể vỡ)
    await page.locator('#book [data-tip="tui:0"]').click();
    await playFor(page, 200);
    await expect(page.locator('#book .ch-ti-le-so b')).toHaveText('15%');
    await expect(page.locator('#book .ch-hau-qua')).toContainText('Xịt thì vỡ, mất hẳn món này');
    expect(await bookLayout(page), `${ten} xem +14`).toEqual(GOOD_LAYOUT);
    expect(await smallForgeTaps(page), `${ten} cỡ nút`).toEqual([]);

    // Mua 1 Hộ Khí Phù ngay tại trang cường hóa (tốn 40 Duyên Ngọc)
    await page.locator('#book [data-do="muaphu"]').click();
    await playFor(page, 180);
    expect(await T<number>(page, 'T.prog.mat.hoPhu')).toBe(3);
    expect(await T<number>(page, 'T.prog.pl.ngoc')).toBe(80);

    // 3. Bấm lần đầu khi KHÔNG bật phù: chưa đập, nút đổi thành "Đập, chấp nhận vỡ"
    const bagTruoc = await T<number>(page, 'T.prog.gear.bag.length');
    await page.locator('#book [data-do="cuong"]').click();
    await playFor(page, 180);
    await expect(page.locator('#book [data-do="cuong"]')).toHaveText('Đập, chấp nhận vỡ');
    expect(await T<number>(page, 'T.prog.gear.bag.length')).toBe(bagTruoc);
    await page.screenshot({ path: info.outputPath(`cuong-hoa-2-xac-nhan-${ten}.png`) });

    // 4. Bấm lần hai (hoặc đập tới khi vỡ với tỉ lệ xịt 85%): món vỡ tan và biến mất khỏi túi
    let vo = false;
    for (let lan = 0; lan < 12; lan++) {
      const btn = page.locator('#book [data-do="cuong"]');
      if (!(await btn.isVisible())) {
        break;
      }
      if ((await btn.textContent())?.trim() !== 'Đập, chấp nhận vỡ') {
        await btn.click();
        await playFor(page, 120);
      }
      await btn.click();
      // búa đang nện thì chưa mất gì, cảnh rèn phải nằm trong tầm mắt
      expect(await T<number>(page, 'T.prog.gear.bag.length')).toBe(bagTruoc);
      await expect(page.locator('#book .dr-khung')).toBeInViewport({ ratio: 0.8 });
      await playFor(page, 950);
      const lenNow = await T<number>(page, 'T.prog.gear.bag.length');
      if (lenNow < bagTruoc) {
        vo = true;
        break;
      }
      // Nếu lỡ may mắn lên +15 ở lần này thì đặt lại món +14 để kiểm chứng cảnh vỡ
      await page.evaluate(() => {
        const T = (window as any).T;
        T.prog.gear.bag[0].r = 14;
      });
      await playFor(page, 150);
    }
    expect(vo).toBe(true);
    expect(await T<number>(page, 'T.prog.gear.bag.length')).toBe(bagTruoc - 1);
    await expect(page.locator('#book .ch-kq-dai.vo')).toContainText('Vỡ tan');
    await page.screenshot({ path: info.outputPath(`cuong-hoa-3-vo-${ten}.png`) });

    // 5. Đóng sách, ra sân đứng yên với vũ khí +15 đang cầm: kiểm tra hào quang +15 trên người
    await page.evaluate(() => {
      const T = (window as any).T;
      T.closeBook();
      T.game.foes = [];
      T.game.packs = [];
      Object.assign(T.game.p, { x: 640, y: 555, weaponIdx: 0 });
    });
    await playFor(page, 450);

    const netBat = await T<boolean>(page, 'T.net.bat()');
    if (netBat) {
      const stat = await T<{ tongPhanTu: number; soHat: number; cpuAvgMs: number }>(page, 'T.net.thongKe()');
      expect(stat.tongPhanTu).toBeGreaterThan(0);
      // Tắt bằng fxLite thì lớp nét cao dừng
      await page.evaluate(() => (window as any).T.setFxLite(true));
      await playFor(page, 180);
      expect(await T<boolean>(page, 'T.net.bat()')).toBe(false);
      await page.evaluate(() => (window as any).T.setFxLite(false));
      await playFor(page, 350);
    }

    const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
    await page.screenshot({
      path: info.outputPath(`cuong-hoa-4-hao-quang-15-${ten}.png`),
      clip: {
        x: Math.max(0, Math.min(w - 320, Math.round(at.x - 160))),
        y: Math.max(0, Math.min(h - 240, Math.round(at.y - 140))),
        width: 320,
        height: 240,
      },
    });
    expect(errors).toEqual([]);
  });
}
