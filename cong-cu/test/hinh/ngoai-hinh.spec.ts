// Bài kiểm trình duyệt T13: màn tạo có dáng, màu, bản thể; vào game đúng hình đó; đồ mặc hiện lên người; đổi hình nhiều lần không phình bộ nhớ.
import { expect, test, type Page } from '@playwright/test';
import { BEASTS, BODIES } from '../../../src/data/ngoai-hinh';
import { SAVE_VERSION } from '../../../src/save/schema';
import { finishMaking, openWorld, richSave, SCREENS, T, playFor } from './chung';

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1') || 'null'));

const openMake = async (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  return errors;
};

/** Vẽ một khung của tấm hình nhân vật ra mảng điểm ảnh rồi rút thành một số */
const frameHash = (page: Page, f: string) =>
  page.evaluate((name) => {
    const t = (window as any).T.scene.textures.get('n').get(name);
    const g = t.source.image.getContext('2d') as CanvasRenderingContext2D;
    const d = g.getImageData(t.cutX, t.cutY, t.cutWidth, t.cutHeight).data;
    let h = 0;
    for (let i = 0; i < d.length; i++) h = (Math.imul(h, 31) + d[i]) | 0;
    return h;
  }, f);

for (const s of SCREENS) {
  test.describe(`ngoại hình ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('chọn nữ, Xà tộc, đổi màu, tạo xong vào game đúng hình; ô lưu có ảnh nhân vật', async ({ page }, info) => {
      const errors = await openMake(page);
      await expect(page.locator('#nhBanThe')).toBeHidden();
      await expect(page.locator('#nhDang .op')).toHaveCount(3);
      await page.locator('#o-org-yeu').click();
      await expect(page.locator('#nhBanThe')).toBeVisible();
      await expect(page.locator('#o-beast-ho_ly')).toHaveAttribute('aria-pressed', 'true');
      // từ T48 cả năm bản thể đều chọn được
      await expect(page.locator('#nhBanThe .op:enabled')).toHaveCount(5);
      await page.locator('#nhBanThe').scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath('ban-the.png') });
      await page.locator('#o-beast-xa').click();
      await page.locator('#o-sex-nu').click();
      await expect(page.locator('#nhDang .op')).toHaveCount(4);
      await page.locator('#o-body-nu_tuong').click();
      await page.locator('#o-hair-5').click();
      await page.locator('#o-cloth-4').click();
      await page.locator('#o-skin-1').focus();
      await page.keyboard.press('Enter');
      // đã tự chọn màu áo thì đổi xuất thân không đổi màu áo nữa
      await page.locator('#o-org-tien').click();
      await expect(page.locator('#o-cloth-4')).toHaveAttribute('aria-pressed', 'true');
      await page.locator('#o-org-yeu').click();
      await page.locator('#o-beast-xa').click();
      await page.locator('#nhNgoai').scrollIntoViewIfNeeded();
      const fit = await page.evaluate(() => {
        const small = [...document.querySelectorAll('#nhNgoai button, #nhBanThe button')]
          .map((b) => b.getBoundingClientRect())
          .filter((r) => r.width < 43.5 || r.height < 43.5).length;
        return { small, wide: document.documentElement.scrollWidth > innerWidth };
      });
      expect(fit).toEqual({ small: 0, wide: false });
      await page.screenshot({ path: info.outputPath('tao.png') });
      await finishMaking(page, 'Vân Hạc');
      await page.waitForFunction(() => (window as any).T.game?.mode === 'world' && !(window as any).T.game.travel?.loading);
      const made = await saved(page);
      expect(made.version).toBe(SAVE_VERSION);
      expect(made.build.look).toEqual({ sex: 'nu', body: 'nu_tuong', hair: 5, cloth: 4, skin: 1 });
      expect(made.build.beast).toBe('xa');
      await playFor(page, 400);
      await page.screenshot({ path: info.outputPath('vao-game.png') });
      await page.reload();
      await page.waitForSelector('#saves:not([hidden])');
      expect(await page.locator('#slot-1 .slot-hero img').getAttribute('src')).toMatch(/^data:image\/png/);
      await page.screenshot({ path: info.outputPath('o-luu.png') });
      expect(errors).toEqual([]);
    });
  });
}

test.describe('ngoại hình trong game', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('mặc đồ thì hình đổi, tắt ở Cài đặt thì về màu đã chọn; trang Nhân vật cùng một hình', async ({ page }, info) => {
    const errors = await openWorld(page, richSave());
    const bare = await frameHash(page, 'h/1/0/0');
    await page.evaluate(() => {
      const T = (window as any).T;
      const g = (b: string) => ({ b, g: 1, r: 0, af: [] });
      Object.assign(T.prog.gear.eq, {
        mu: g('tuyet_an_non'),
        ao: g('han_to_bao'),
        giay: g('truy_phong_ngoa'),
        phapBao: g('tui_can_khon'),
      });
    });
    await playFor(page, 150);
    const worn = await frameHash(page, 'h/1/0/0');
    expect(worn).not.toBe(bare);
    await page.keyboard.press('KeyC');
    const src = await page.locator('.s-hinh').getAttribute('src');
    await page.screenshot({ path: info.outputPath('mac-do.png') });
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.getByRole('tab', { name: 'Hình, tiếng' }).click();
    await page.locator('[data-tc="mac"][data-v="tat"]').scrollIntoViewIfNeeded();
    await page.locator('[data-tc="mac"][data-v="tat"]').click();
    await page.keyboard.press('Escape');
    await playFor(page, 150);
    expect(await frameHash(page, 'h/1/0/0')).toBe(bare);
    await page.keyboard.press('KeyC');
    expect(await page.locator('.s-hinh').getAttribute('src')).not.toBe(src);
    expect(errors).toEqual([]);
  });

  test('mọi dáng chạy, đánh, trúng đòn, niệm chú đều vẽ được; ba yêu thân đổi đúng hình', async ({ page }, info) => {
    const errors = await openWorld(page, richSave());
    for (const [body, b] of Object.entries(BODIES)) {
      await page.evaluate(
        ([body, sex]) => Object.assign((window as any).T.build.look, { body, sex, hair: 2, cloth: 3 }),
        [body, b.sex],
      );
      await page.keyboard.down('KeyD');
      await playFor(page, 180);
      await page.keyboard.up('KeyD');
      await page.keyboard.press('KeyJ');
      await playFor(page, 90);
      await page.screenshot({ path: info.outputPath(`${body}.png`), clip: { x: 480, y: 240, width: 320, height: 300 } });
      await page.evaluate(() => ((window as any).T.game.p.flash = 0.1));
      await playFor(page, 60);
    }
    for (const beast of ['ho_ly', 'ho', 'xa', 'ung', 'quy'] as const) {
      await page.evaluate((q) => {
        const T = (window as any).T;
        Object.assign(T.build, { org: 'yeu', beast: q });
        T.game.p.form = 5;
      }, beast);
      await playFor(page, 120);
      // tấm hình yêu thân chỉ tải khi cần (T51), tải xong mới thay khung chân dung trong atlas
      await page.waitForFunction(
        (t) => (window as any).T.scene.children.list.some((o: any) => o.visible && String(o.frame?.name).startsWith(`Y/${t}/`)),
        BEASTS[beast].tam[0],
      );
      await page.screenshot({ path: info.outputPath(`yeu-${beast}.png`), clip: { x: 480, y: 240, width: 320, height: 300 } });
    }
    expect(errors).toEqual([]);
  });

  test('đổi qua lại 8 kiểu hình 20 lần: số tấm hình trong bộ nhớ không tăng, ghép lại dưới 60 ms', async ({ page }) => {
    const errors = await openWorld(page, richSave());
    const r = await page.evaluate(async () => {
      const T = (window as any).T;
      const next = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      const count = () => Object.keys(T.scene.textures.list).length;
      const bodies = ['hiep_khach', 'vo_tang', 'anh_ve', 'cam_nu', 'tuyet_nu', 'liep_nu', 'nu_tuong', 'hiep_khach'];
      // mặc thử mỗi dáng một lượt trước: tranh vẽ tay và bản làm nét chỉ nạp khi cần tới (T66), nạp xong mới đếm
      for (const body of bodies) {
        Object.assign(T.build.look, { body });
        T.syncHero();
        for (let i = 0; i < 20; i++) await next();
      }
      const from = count();
      const ms: number[] = [];
      for (let k = 0; k < 20; k++) {
        for (let i = 0; i < 8; i++) {
          Object.assign(T.build.look, { body: bodies[i], hair: i, cloth: (i + k) % 8 });
          const t = performance.now();
          T.syncHero();
          ms.push(performance.now() - t);
          await next();
        }
      }
      ms.sort((a, b) => a - b);
      return { from, to: count(), mid: ms[80], top: ms[158] };
    });
    console.log('ghép lại hình nhân vật', JSON.stringify(r));
    expect(r.to).toBe(r.from);
    expect(r.mid).toBeLessThan(60);
    expect(errors).toEqual([]);
  });
});

test('nhân vật cũ (bản lưu 3) vào game không lỗi và mặc áo theo xuất thân', async ({ page }) => {
  const errors = await openWorld(page);
  expect(await T(page, 'T.build.look')).toEqual({ sex: 'nam', body: 'hiep_khach', hair: 0, cloth: 0, skin: 0 });
  expect(errors).toEqual([]);
});
