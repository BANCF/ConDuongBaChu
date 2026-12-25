// Màn chơi nét thật (T66, docs/72): máy có card đồ họa vẽ đúng từng điểm màn hình và dùng tranh nhân vật vẽ tay; chọn Nhẹ thì về cách cũ; máy không có card vẫn chơi được.
import { expect, test } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { openWorld, playFor, richSave } from './chung';

const hero = () => ({ ...(richSave() as any), version: SAVE_VERSION, world: { zone: 'bt_thon', x: 760, y: 700 } });

/** bề ngang canvas của game, bề ngang khung nhìn tính theo điểm màn hình, và tranh nhân vật đã vào chưa */
const do_ = () => {
  const c = (window as any).T.scene.game.canvas as HTMLCanvasElement;
  return {
    co: document.body.classList.contains('lam-net'),
    canvas: c.width,
    man: Math.round(innerWidth * devicePixelRatio),
    tay: (window as any).T.scene.textures.exists('N'),
  };
};

test('nét thật, chuyển sang vẽ nhẹ rồi về lại, nhớ sau khi tải lại', async ({ page }, info) => {
  const errors = await openWorld(page, hero());
  await playFor(page, 900);
  const a = await page.evaluate(do_);
  if (a.co) {
    // canvas phủ kín màn, chênh không quá một điểm ảnh cảnh
    expect(Math.abs(a.canvas - a.man)).toBeLessThan(6);
    await expect.poll(() => page.evaluate(do_).then((q) => q.tay)).toBe(true);
  } else {
    expect(a.canvas).toBeLessThan(a.man);
  }
  await page.screenshot({ path: info.outputPath('net-tu-chon.png') });

  const chon = async (v: string) => {
    await page.keyboard.press('Escape');
    await page.getByRole('tab', { name: 'Hình, tiếng' }).click();
    const nut = page.locator(`[data-tc="net"][data-v="${v}"]`);
    await nut.scrollIntoViewIfNeeded();
    await nut.click();
    await expect(nut).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await playFor(page, 300);
  };
  await chon('nhe');
  const b = await page.evaluate(do_);
  expect(b.canvas).toBeLessThan(b.man);
  await page.screenshot({ path: info.outputPath('net-nhe.png') });

  await page.reload();
  await page.waitForSelector('body.ready');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.tuyChon')!).net)).toBe('nhe');
  expect(errors).toEqual([]);
});

test('đổi nét liên tục khi đang chơi không lỗi, nhân vật vẫn đi được', async ({ page }) => {
  const errors = await openWorld(page, hero());
  const x0 = await page.evaluate(() => (window as any).T.game.p.x);
  await page.keyboard.down('KeyD');
  for (const [w, h] of [
    [1000, 700],
    [1366, 768],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await playFor(page, 250);
  }
  await page.keyboard.up('KeyD');
  expect(await page.evaluate(() => (window as any).T.game.p.x)).toBeGreaterThan(x0);
  expect(errors).toEqual([]);
});

test('qua khu: mở màn thì nền đã nét, có vân mặt đất, không nạp lặp khu kề bên (T68)', async ({ page }) => {
  const errors = await openWorld(page, hero());
  await playFor(page, 600);
  const net = await page.evaluate(() => document.body.classList.contains('lam-net'));
  const so = await page.evaluate(async () => {
    const T = (window as any).T;
    let nap = 0;
    const cu = T.scene.textures.create;
    T.scene.textures.create = function (k: string, ...a: unknown[]) {
      nap += k.startsWith('g_') ? 1 : 0;
      return cu.call(this, k, ...a);
    };
    T.enterZone('un_truc', null, '');
    const het = performance.now() + 8000;
    while ((T.game.travel?.loading || !T.scene.textures.exists('g_un_truc')) && performance.now() < het) {
      await new Promise((r) => setTimeout(r, 30));
    }
    const rong = T.scene.textures.get('g_un_truc').source[0].width;
    await new Promise((r) => setTimeout(r, 1500));
    return { rong, nap, che: !!T.game.travel?.loading };
  });
  expect(so.che).toBe(false);
  // bản nét to gấp đôi tấm gốc; tấm gốc rộng 2560
  expect(so.rong).toBeGreaterThan(net ? 4000 : 2000);
  // khu đang đứng và nhiều nhất hai lần nạp trước
  expect(so.nap).toBeLessThanOrEqual(4);
  expect(errors).toEqual([]);
});

test('card đồ họa khởi động lại (máy ngủ dậy): nền, người và lớp hiệu ứng tự dựng lại (T69)', async ({ page }) => {
  const errors = await openWorld(page, hero());
  await playFor(page, 800);
  const net = await page.evaluate(() => document.body.classList.contains('lam-net'));
  await page.evaluate(async () => {
    const cs = [(window as any).T.scene.game.canvas, document.getElementById('hd')] as (HTMLCanvasElement | null)[];
    const es = cs.map((c) => (c?.getContext('webgl2') ?? c?.getContext('webgl'))?.getExtension('WEBGL_lose_context'));
    es.forEach((e) => e?.loseContext());
    await new Promise((r) => setTimeout(r, 400));
    es.forEach((e) => e?.restoreContext());
  });
  await playFor(page, 2500);
  const so = await page.evaluate(() => {
    const T = (window as any).T;
    const hd = document.getElementById('hd') as
      (HTMLCanvasElement & { __netStat?: () => { bat: boolean; anhSanSang: boolean } }) | null;
    return { nen: T.scene.textures.exists('g_' + (T.world.bg ?? '')), hd: hd?.__netStat?.() };
  });
  if (net) {
    expect(so.hd?.bat).toBe(true);
    expect(so.hd?.anhSanSang).toBe(true);
    // lớp hiệu ứng thật sự có màu: đọc lại ảnh chụp của riêng #hd qua một canvas trung gian ngay trong khung vẽ
    const sang = await page.evaluate(
      () =>
        new Promise<number>((xong) => {
          const hd = document.getElementById('hd') as HTMLCanvasElement;
          let lan = 0;
          let nhat = 0;
          const doc = () => {
            const c = document.createElement('canvas');
            c.width = 160;
            c.height = 90;
            const x = c.getContext('2d')!;
            x.drawImage(hd, 0, 0, 160, 90);
            const d = x.getImageData(0, 0, 160, 90).data;
            let t = 0;
            for (let i = 3; i < d.length; i += 4) {
              t += d[i];
            }
            nhat = Math.max(nhat, t);
            if (++lan > 20 || nhat > 2000) {
              xong(nhat);
            } else {
              requestAnimationFrame(doc);
            }
          };
          requestAnimationFrame(doc);
        }),
    );
    expect(sang).toBeGreaterThan(500);
  }
  expect(errors).toEqual([]);
});
