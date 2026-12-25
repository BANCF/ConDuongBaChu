// Bài kiểm hình T26: đêm tối hơn ngày mà vẫn thấy rõ, dòng giờ và trời cạnh bản đồ nhỏ, nút tắt trong Cài đặt, bốn cỡ màn, sức vẽ lúc bão đêm.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, fullSave, openWorld, playFor } from './chung';

const fixSky = (page: Page, h: number, n: string) =>
  page.evaluate(([h, n]) => (window as any).T.fixSky({ h, n }), [h, n] as [number, string]);

const go = async (page: Page, z: string, x: number, y: number) => {
  await page.evaluate(([z, x, y]) => (window as any).T.enterZone(z, null, '', { x, y }), [z, x, y] as [string, number, number]);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, z);
  await playFor(page, 700);
};

/** Độ sáng trung bình của phần cảnh giữa màn, 0 tới 255 */
async function bright(page: Page, w: number, h: number) {
  const clip = { x: Math.round(w * 0.25), y: Math.round(h * 0.3), width: Math.round(w * 0.45), height: Math.round(h * 0.35) };
  const b64 = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async (b) => {
    const im = new Image();
    im.src = 'data:image/png;base64,' + b;
    await im.decode();
    const cv = document.createElement('canvas');
    cv.width = im.width;
    cv.height = im.height;
    const c = cv.getContext('2d')!;
    c.drawImage(im, 0, 0);
    const d = c.getImageData(0, 0, cv.width, cv.height).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    return s / (d.length / 4);
  }, b64);
}

test('đêm tối hơn ngày mà vẫn thấy đường; đổi khu lúc đêm không lóe sáng; tắt trong Cài đặt thì về như cũ', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openWorld(page);
  const line = page.locator('#minimapTroi');
  const shots: [string, string, number, number, string][] = [
    ['tuyet', 'bt_thon', 640, 555, 'bão tuyết'],
    ['truc', 'un_truc', 640, 500, 'mưa bụi'],
    ['viem', 'hs_tran', 640, 668, 'bão cát'],
    ['dao', 'hc_thon', 640, 600, 'mưa giông'],
  ];
  const ratios: number[] = [];
  for (const [reg, z, x, y, storm] of shots) {
    await fixSky(page, 12, 'trời quang');
    await go(page, z, x, y);
    await expect(line).toHaveText('Giờ Ngọ, trời quang');
    const day = await bright(page, 1280, 800);
    await fixSky(page, 23.5, 'trời quang');
    await playFor(page, 400);
    await expect(line).toHaveText('Giờ Tý, đêm quang');
    const night = await bright(page, 1280, 800);
    await page.screenshot({ path: info.outputPath(`${reg}-dem.png`) });
    ratios.push(night / day);
    // đứng cạnh lửa trại, đèn đá thì phần đó sáng lên, nên từng chỗ chỉ cần tối hơn ngày
    expect(night / day, `${z} ngày ${day.toFixed(0)} đêm ${night.toFixed(0)}`).toBeLessThan(0.95);
    expect(night / day, `${z} ngày ${day.toFixed(0)} đêm ${night.toFixed(0)}`).toBeGreaterThan(0.35);
    await fixSky(page, 13, storm);
    await playFor(page, 500);
    await expect(line).toHaveText(`Giờ Mùi, ${storm}`);
    await page.screenshot({ path: info.outputPath(`${reg}-${storm.replace(' ', '-')}.png`) });
  }
  if (process.env.CI) {
    const fps = await page.evaluate(() => (window as any).T.info().fps);
    console.log(`::notice title=Máy GitHub vẽ::${fps.toFixed(1)} khung mỗi giây ở 1280x800`);
  }
  console.log('đêm so với ngày', ratios.map((q) => q.toFixed(2)).join(' '));
  expect(ratios.reduce((a, b) => a + b, 0) / ratios.length).toBeLessThan(0.85);
  // trong hang không có trời
  await go(page, 'bt_dong', 400, 410);
  await expect(line).toBeHidden();
  await go(page, 'bt_thon', 640, 555);
  await expect(line).toBeVisible();

  // tắt trong Cài đặt: hết dòng giờ, cảnh sáng lại như ban ngày
  await fixSky(page, 23.5, 'bão tuyết');
  await playFor(page, 300);
  const dark = await bright(page, 1280, 800);
  await page.keyboard.press('Escape');
  await page.locator('.set-tabs [role="tab"]').nth(1).click();
  await page.locator('[data-tc="troi"][data-v="tat"]').click();
  await page.screenshot({ path: info.outputPath('cai-dat.png') });
  await page.keyboard.press('Escape');
  await expect(line).toBeHidden();
  await playFor(page, 300);
  expect(await bright(page, 1280, 800)).toBeGreaterThan(dark * 1.06);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.tuyChon')!).troi)).toBe('tat');
  expect(errors).toEqual([]);
});

for (const s of SCREENS) {
  test.describe(`trời ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });
    test('dòng giờ nằm gọn trong khung bản đồ nhỏ, không đẩy bản đồ dài ra', async ({ page }, info) => {
      const errors = await openWorld(page, fullSave());
      if (s.portrait) {
        await page.locator('#bMap').tap();
      }
      await fixSky(page, 20, 'bão tuyết');
      await expect(page.locator('#minimapTroi')).toHaveText(s.height <= 560 ? 'Tuất, bão tuyết' : 'Giờ Tuất, bão tuyết');
      const q = await page.evaluate(() => {
        const r = (id: string) => document.getElementById(id)!.getBoundingClientRect();
        const el = document.getElementById('minimapTroi')!;
        const meta = document.getElementById('minimapFoot')!.getBoundingClientRect();
        return {
          box: r('minimapBox'),
          t: r('minimapTroi'),
          foot: meta,
          cut: el.scrollWidth - el.clientWidth,
          cv: r('minimapCv'),
        };
      });
      if (s.height <= 560) {
        // điện thoại ngang (T65): dưới bản đồ tròn là cụm nút chiêu nên cất dòng chữ, chỉ còn vòng bản đồ
        expect(q.foot.height).toBe(0);
        expect(q.box.height / q.cv.height).toBeLessThan(1.3);
        await page.screenshot({ path: info.outputPath(`${s.name}.png`) });
        expect(errors).toEqual([]);
        return;
      }
      expect(q.cut, 'chữ không bị cắt').toBeLessThanOrEqual(1);
      expect(q.t.right).toBeLessThanOrEqual(q.box.right + 0.5);
      expect(q.t.left).toBeGreaterThanOrEqual(q.box.left - 0.5);
      expect(q.foot.bottom, 'chân bảng không thò ra ngoài').toBeLessThanOrEqual(q.box.bottom + 0.5);
      await page.screenshot({ path: info.outputPath(`${s.name}.png`) });
      expect(errors).toEqual([]);
    });
  });
}

test('bão đêm giữa thành lớn không vẽ chậm hơn hẳn ban ngày', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openWorld(page);
  await go(page, 'hc_thanh', 680, 560);
  const ms = () =>
    page.evaluate(
      () =>
        new Promise<number>((done) => {
          const T: number[] = [];
          let last = performance.now();
          const tick = () => {
            const n = performance.now();
            T.push(n - last);
            last = n;
            if (T.length < 90) requestAnimationFrame(tick);
            else done(T.sort((a, b) => a - b)[45]);
          };
          requestAnimationFrame(tick);
        }),
    );
  await fixSky(page, 12, 'trời quang');
  await playFor(page, 500);
  const day = await ms();
  await fixSky(page, 23, 'mưa giông');
  await playFor(page, 500);
  const night = await ms();
  console.log(`ngày ${day.toFixed(1)} ms, bão đêm ${night.toFixed(1)} ms`);
  expect(night).toBeLessThan(day * 1.8 + 4);
});
