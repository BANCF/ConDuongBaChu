// Phúc lợi, kỳ ngộ, lễ hội (T41) và tủ ngoại trang (T42) bằng thao tác thật: điểm danh, mở rương, đổi quà, đi tới kỳ ngộ, mua và mặc đồ.
import { expect, test, type Page } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { GOOD_LAYOUT, SCREENS, SLOW, T, bookLayout, openWorld, playFor, richSave } from './chung';

/** 14:03 ngày 25/12/2026: đang có Hội Tuyết Đông Chí, Thú Triều mở được ba phút */
const FEAST = 'new Date(2026, 11, 25, 14, 3).getTime()';
const hero = () => ({ ...(richSave() as any), version: SAVE_VERSION, world: { zone: 'bt_thon', x: 760, y: 700 } });

/** Nút trong hai trang mới đủ to để chạm */
const smallTaps = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.q-muc, .q-ruong, .nt-an, .nt-muc, .nt-xem, #kyNgo')]
      .map((e) => [e.className || e.id, e.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5))
      .map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`),
  );

for (const s of SCREENS) {
  test(`phúc lợi ${s.name}: dòng báo kỳ ngộ, năm mục, tủ ngoại trang`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero());
    const good = async (n: string) => {
      await playFor(page, 200);
      await page.screenshot({ path: info.outputPath(`${n}.png`) });
      expect(await bookLayout(page), n).toEqual(GOOD_LAYOUT);
      expect(await smallTaps(page), n).toEqual([]);
    };
    const tap = (sel: string) => (s.touch ? page.locator(sel).tap() : page.locator(sel).click());

    // giờ thường thì không có dòng báo; tới giờ thì hiện, không đè nút nào
    await expect(page.locator('#kyNgo')).toBeHidden();
    await T(page, `T.fixNow(${FEAST})`);
    await expect(page.locator('#kyNgo')).toBeVisible();
    await expect(page.locator('#kyNgo')).toContainText('Thú Triều');
    await page.screenshot({ path: info.outputPath('1-man-choi.png') });
    const hit = await page.evaluate(() => {
      const a = document.querySelector('#kyNgo')!.getBoundingClientRect();
      return [...document.querySelectorAll('#sk button, #pads button, #top button, #minimapBox, #bMap, #bars, .pad')]
        .map((e) => [e.id || e.className, e.getBoundingClientRect()] as const)
        .filter(([, r]) => r.width && Math.min(a.right, r.right) - Math.max(a.left, r.left) > 1)
        .filter(([, r]) => Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 1)
        .map(([n]) => n);
    });
    expect(hit).toEqual([]);

    // nút Phúc lợi có chấm đỏ, bấm vào là mở đúng chỗ đang có quà
    if (s.portrait) {
      await expect(page.locator('#bMenu')).toHaveClass(/cham/);
      await tap('#bMenu');
    }
    await expect(page.locator('#bQua')).toHaveClass(/cham/);
    await tap('#bQua');
    await expect(page.locator('#sachTen')).toHaveText('Phúc lợi');
    await expect(page.locator('.q-muc.on')).toContainText('Điểm danh');
    await tap('[data-do="diem"]');
    await expect(page.locator('.q-o.roi')).toHaveCount(1);
    await expect(page.locator('[data-do="diem"]')).toBeDisabled();
    await good('2-diem-danh');

    await tap('[data-do="muc"][data-arg="khoa"]');
    await page.evaluate(() => Object.assign((window as any).T.prog.pl.viec, { ha: 40 }));
    await expect(page.locator('.q-viec.ok')).toHaveCount(2);
    await tap('[data-do="hop"][data-arg="0"]');
    await expect(page.locator('[data-do="hop"][data-arg="0"]')).toHaveClass(/roi/);
    await good('3-nhat-khoa');

    await tap('[data-do="muc"][data-arg="kn"]');
    await expect(page.locator('.q-gio')).toHaveCount(5);
    await expect(page.locator('[data-do="toi"]')).toBeEnabled();
    await good('4-ky-ngo');

    await page.evaluate(() => Object.assign((window as any).T.prog.pl.le, { co: 140, tong: 140 }));
    await tap('[data-do="muc"][data-arg="le"]');
    await tap('[data-do="moc"][data-arg="0"]');
    await tap('[data-do="doi"][data-arg="dau_mu_long"]');
    await expect(page.locator('[data-do="doi"][data-arg="dau_mu_long"]')).toBeDisabled();
    await good('5-le-hoi');

    await tap('[data-do="muc"][data-arg="ky"]');
    await good('6-tien-canh');

    // tủ ngoại trang: thử, mua, mặc, ẩn
    await page.evaluate(() => ((window as any).T.prog.pl.ngoc = 1000));
    await tap('[data-do="tu"]');
    await expect(page.locator('#sachTen')).toHaveText('Ngoại trang');
    const face = () => page.locator('.nt-hinh').getAttribute('src');
    const first = await face();
    await tap('.nt-xem[data-arg="ao_mac_van"]');
    await expect(page.locator('.nt-thu')).toContainText('Mặc Vân Bào');
    await expect.poll(face).not.toBe(first);
    await tap('[data-do="mua"][data-arg="ao_mac_van"]');
    expect(await T(page, 'T.prog.nt.mac.ao')).toBe('ao_mac_van');
    await good('7-y-phuc');
    for (const o of ['dau', 'lung', 'hao', 'buoc', 'hieu']) {
      await tap(`.nt-the-hang [data-arg="${o}"]`);
      await good(`8-${o}`);
    }
    await tap('.nt-the-hang [data-arg="lung"]');
    await tap('[data-do="mua"][data-arg="lung_canh_diep"]');
    const worn = await face();
    await tap('[data-do="an"][data-arg="lung"]');
    await expect.poll(face).not.toBe(worn);
    await tap('[data-do="an"][data-arg="lung"]');
    await expect.poll(face).toBe(worn);

    // đóng sách, đi vài bước: có vết chân, hào quang, danh hiệu, không lỗi
    await page.evaluate(() => {
      const w = (window as any).T;
      ['hao_kiem_anh', 'buoc_canh_dao', 'hieu_can_man'].forEach(w.ownNt);
      w.closeBook();
      w.keys.KeyD = true;
    });
    await playFor(page, 700);
    await page.screenshot({ path: info.outputPath('9-mac-du.png') });
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('bấm dòng báo thì tự đi sang khu có kỳ ngộ; xong thì dòng báo tắt, tải lại trang vẫn nhớ', async ({ page }) => {
  test.setTimeout(90_000 * SLOW);
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openWorld(page, hero());
  await T(page, `T.fixNow(${FEAST})`);
  await page.locator('#kyNgo').click();
  await expect(page.locator('#game')).toContainText('Hàn Uyên');
  // máy vẽ chậm thì phải chờ vài khung mới thấy nhân vật nhấc chân
  await expect.poll(() => T(page, 'T.game.p.moving')).toBe(true);
  const at = await T<string>(page, 'T.knZoneOf(T.luotAt(T.now()).luot)');
  await page.evaluate((z) => (window as any).T.enterZone(z, null), at);
  await page.waitForFunction((z) => (window as any).T.world.zone.id == z && !(window as any).T.game.travel?.fade, at);
  await expect.poll(() => T(page, 'T.knRun()?.id')).toBe('thu');
  // vào vòng, cứ có quái của đợt là hạ
  await page.evaluate(() => {
    const w = (window as any).T;
    w.game.p.max = w.game.p.hp = 1e7;
    const iv = setInterval(() => {
      const r = w.knRun();
      if (!r) {
        clearInterval(iv);
        return;
      }
      Object.assign(w.game.p, { x: r.x, y: r.y });
      for (const e of w.game.foes) {
        if (e.packId == 'kn' && !e.dead) {
          e.hp = 0;
          w.killFoe(e);
        }
      }
    }, 60);
  });
  await expect.poll(() => T(page, 'T.prog.pl.knTong'), { timeout: 40_000 * SLOW }).toBe(1);
  await expect(page.locator('#kyNgo')).toBeHidden();
  const ngoc = await T<number>(page, 'T.prog.pl.ngoc');
  expect(ngoc).toBeGreaterThan(0);
  await page.waitForTimeout(1800);
  await page.reload();
  await page.waitForSelector('#saves:not([hidden])');
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id);
  expect(await T(page, '[T.prog.pl.knTong, T.prog.pl.ngoc]')).toEqual([1, ngoc]);
  expect(errors).toEqual([]);
});
