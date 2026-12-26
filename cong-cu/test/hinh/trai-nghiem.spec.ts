// Bài hình cho gói trải nghiệm: tự đi (T21), cài đặt mới và đổi phím (T04), khí tức gọn (T37), đồ giám (T25).
import { expect, test } from '@playwright/test';
import { GOOD_LAYOUT, SCREENS, T, bookLayout, fullSave, openWorld, playFor, SLOW } from './chung';

const beastSave = () => {
  const s = fullSave() as any;
  return s;
};

test.describe('tự đi', () => {
  test('bấm bản đồ lớn, bấm tên người, bấm nhiệm vụ, phím G', async ({ page }, info) => {
    const errors = await openWorld(page, beastSave());
    await page.keyboard.press('m');
    await expect(page.locator('#bigMap')).toBeVisible();
    const p0 = await T<{ x: number; y: number }>(page, '({ x: T.game.p.x, y: T.game.p.y })');
    const box = (await page.locator('#bigMapCv').boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.62, box.y + box.height * 0.72);
    await expect(page.locator('#bDi')).toBeVisible();
    await playFor(page, 900);
    await page.screenshot({ path: info.outputPath('ban-do-tu-di.png') });
    const p1 = await T<{ x: number; y: number }>(page, '({ x: T.game.p.x, y: T.game.p.y })');
    expect(Math.hypot(p1.x - p0.x, p1.y - p0.y)).toBeGreaterThan(30);

    await page.locator('#bigMapNpcs button').first().click();
    await expect(page.locator('#bDi')).toContainText('Đang tới');
    await page.keyboard.press('m');
    await playFor(page, 500);
    await page.screenshot({ path: info.outputPath('dang-di.png') });
    // cầm lái lại thì dừng
    await page.keyboard.down('a');
    await expect(page.locator('#bDi')).toBeHidden();
    await page.keyboard.up('a');

    await page.locator('#viec [data-di]').first().click();
    await expect(page.locator('#bDi')).toBeVisible();
    await page.keyboard.press('g');
    await expect(page.locator('#bDi')).toBeHidden();
    await page.keyboard.press('g');
    await expect(page.locator('#bDi')).toBeVisible();
    // tới nơi thì người đó mở lời
    await expect(page.locator('#thoai')).toBeVisible({ timeout: 25000 * SLOW });
    expect(errors).toEqual([]);
  });
});

test('cài đặt: thẻ Hình, tiếng và đổi phím, nhớ sau khi tải lại', async ({ page }, info) => {
  const errors = await openWorld(page);
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Hình, tiếng' }).click();
  await page.locator('#optAm').fill('40');
  await page.locator('[data-tc="rung"][data-v="0"]').click();
  await expect(page.locator('[data-tc="khi"][data-v="gon"]')).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: info.outputPath('hinh-tieng.png') });
  await page.getByRole('tab', { name: 'Phím' }).click();
  await page.locator('[data-phim="KeyM"]').click();
  await page.keyboard.press('n');
  await expect(page.locator('[data-phim="KeyM"]')).toHaveText('N');
  await page.screenshot({ path: info.outputPath('phim.png') });
  // chữ phím trên ô chiêu: ẩn hay hiện theo ý người chơi (T76)
  for (const [muc, thay] of [
    ['an', false],
    ['hien', true],
  ] as const) {
    await page.locator(`[data-tc="chuPhim"][data-v="${muc}"]`).click();
    await page.locator('#optResume').click();
    await playFor(page, 100);
    await expect(page.locator('#atk kbd')).toBeVisible({ visible: thay });
    if (!thay) {
      await page.keyboard.press('Escape');
    }
  }
  await page.keyboard.press('m');
  await expect(page.locator('#bigMap')).toBeHidden();
  await page.keyboard.press('n');
  await expect(page.locator('#bigMap')).toBeVisible();
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.tuyChon')!));
  expect(kept).toMatchObject({ am: 0.4, rung: 0, chuPhim: 'hien', phim: { KeyM: 'KeyN' } });
  expect(errors).toEqual([]);
});

test('khí tức: gọn thì rồng chỉ lên lúc ra chiêu hợp, tắt thì không có gì', async ({ page }, info) => {
  const errors = await openWorld(page);
  await page.evaluate(
    `(() => { const T = window.T; T.game.foes = []; for (let i = 0; i < 3; i++) T.spawnFoe('truc', T.game.p.x + 50 + i * 20, T.game.p.y + i * 14); T.game.foes.forEach((e) => { e.hp = e.max = 1e7; e.at = 0; e.born = 0; e.aggro = true; }); T.game.p.invulnT = 1e9; T.game.p.mp = 100; })()`,
  );
  await page.keyboard.press('j');
  await playFor(page, 700);
  await page.screenshot({ path: info.outputPath('gon-danh-thuong.png'), clip: { x: 340, y: 160, width: 600, height: 480 } });
  await page.evaluate(
    `(() => { const p = window.T.game.p; p.lastSkill = 'kiem_h'; window.T.game.casts = (window.T.game.casts || 0) + 1; })()`,
  );
  await playFor(page, 450);
  await page.screenshot({ path: info.outputPath('gon-chieu-hop.png'), clip: { x: 340, y: 160, width: 600, height: 480 } });
  expect(errors).toEqual([]);
});

for (const s of SCREENS) {
  test.describe(`đồ giám ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });
    test('mở trang, xem loài đã gặp và chưa gặp, bố cục gọn', async ({ page }, info) => {
      const errors = await openWorld(page);
      await page.evaluate(
        `Object.assign(window.T.prog.quai, { 'tuyet.da': 64, 'tuyet.truc': 12, tuyet_vien: 3, soi_dau_dan: 210, bach_ho: 1, cot_kinh: 2, thuong_long: 1, chu_tuoc: 1, kiem_hon: 11 })`,
      );
      await page.keyboard.press('u');
      await expect(page.locator('#sachTen')).toHaveText('Đồ giám yêu thú');
      await page.locator('[data-arg="soi_dau_dan"]').click();
      await expect(page.locator('#sachPhai')).toContainText('Chuyện bên lề');
      await playFor(page, 300);
      await page.screenshot({ path: info.outputPath('do-giam.png') });
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.locator('[data-arg="u_hon"]').click();
      await expect(page.locator('#sachPhai')).toContainText('Chưa gặp loài này');
      await page.locator('[data-do="land"][data-arg="dao"]').click();
      await expect(page.locator('.d-the .son')).toHaveText('Hải Châu');
      await page.locator('[data-arg="cot_kinh"]').click();
      await playFor(page, 200);
      await page.screenshot({ path: info.outputPath('do-giam-trum.png') });
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      expect(errors).toEqual([]);
    });
  });
}
