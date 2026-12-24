// Đường đi của người chơi mới: đặt tên, tạo, tay không, tới thợ rèn đánh thử rồi nhận vũ khí, vào lại không đổi được gì.
import { expect, test, type Page } from '@playwright/test';
import { finishMaking, playHero, SLOW } from './chung';
import { REGIONS } from '../../../src/data/regions';
import { SAVE_VERSION } from '../../../src/save/schema';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true },
];

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1') || 'null'));

const worldReady = (page: Page) =>
  page.waitForFunction(() => {
    const g = (window as any).T?.game;
    return g?.mode === 'world' && !g.travel?.loading && !g.travel?.fade;
  });

/** Đi bộ bằng phím thật trong lõi game, có va chạm, tới trước mặt thợ rèn */
const walkToSmith = (page: Page) =>
  page.evaluate(() => {
    const T = (window as any).T;
    const p = T.game.p;
    const clear = () => ['KeyA', 'KeyD', 'KeyW', 'KeyS'].forEach((k) => delete T.keys[k]);
    for (const [x, y] of [
      [700, 530],
      [706, 440],
      [790, 436],
    ]) {
      for (let i = 0; i < 400 && Math.hypot(p.x - x, p.y - y) > 4; i++) {
        clear();
        if (x - p.x > 2) T.keys.KeyD = 1;
        if (p.x - x > 2) T.keys.KeyA = 1;
        if (y - p.y > 2) T.keys.KeyS = 1;
        if (p.y - y > 2) T.keys.KeyW = 1;
        T.stepGame(1 / 60);
      }
    }
    clear();
  });

for (const s of SCREENS) {
  test.describe(`tao-nhan-vat ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('từ đặt tên tới lúc có vũ khí, vào lại đi thẳng vào thế giới', async ({ page }, info) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
      await page.goto('./?thu');
      await page.waitForSelector('body.ready');
      await page.waitForFunction('window.T');
      await page.locator('#slot-1 [data-act="play"]').click();
      await page.waitForSelector('#make:not([hidden])');

      // màn tạo: không có vũ khí, đại lục chưa dựng thì khóa
      await expect(page.locator('#make')).not.toContainText('Vũ khí');
      for (const [r, v] of Object.entries(REGIONS)) {
        // Hiểm Địa Tứ Lục là đất hoang, không hiện trong danh sách quê
        if (v.hoang) await expect(page.locator(`#o-reg-${r}`)).toHaveCount(0);
        else if (v.mo) await expect(page.locator(`#o-reg-${r}`)).toBeEnabled();
        else await expect(page.locator(`#o-reg-${r}`)).toBeDisabled();
      }

      // tên sai thì báo, chưa ghi gì vào máy; quay lại thì ô vẫn trống
      await page.locator('#nameInput').fill('Hàn Bá Tùng');
      await page.locator('#bCreate').click();
      await expect(page.locator('#nameErr')).toBeVisible();
      await page.locator('#bBack').click();
      expect(await saved(page)).toBeNull();
      await page.locator('#slot-1 [data-act="play"]').click();
      await page.locator('#o-org-ma').click();
      await finishMaking(page, 'Vân Hạc');
      await worldReady(page);
      const made = await saved(page);
      expect([made.version, made.name, made.build.org, made.build.wp]).toEqual([SAVE_VERSION, 'Vân Hạc', 'ma', []]);

      // tay không: chỉ có đánh, lướt, bình; dòng theo dõi chỉ người có việc cho mình (T08)
      await expect(page.locator('.sk')).toHaveCount(3);
      await expect(page.locator('#viec')).toContainText('Gặp Hàn Bá Tùng');
      // vũ khí chỉ mở sau việc số 2 (T15): làm nhanh hai việc đầu, đường đi thật đã có bài nhiem-vu
      await page.evaluate(() => {
        const T = (window as any).T;
        T.acceptQuest('bt1');
        T.turnIn('bt1');
        T.acceptQuest('bt2');
        T.bumpGoal('bt2', 0, 3);
        T.turnIn('bt2');
      });
      await expect(page.locator('#thoai')).toBeVisible();
      if (s.touch) await page.locator('#bThoaiBo').tap();
      else await page.keyboard.press('Escape');
      await expect(page.locator('#thoai')).toBeHidden();
      await expect(page.locator('#viec')).toContainText('Tìm thợ rèn Thạch Đại Ngưu');
      await expect(page.locator('#bTalk')).toBeHidden();
      if (s.touch) await page.touchscreen.tap(60, s.height / 2);

      await walkToSmith(page);
      const talk = page.locator('#bTalk');
      await expect(talk).toBeVisible();
      const over = await page.evaluate(() => {
        const a = document.querySelector('#bTalk')!.getBoundingClientRect();
        return [...document.querySelectorAll('.sk .ic, #top button')].some((e) => {
          const b = e.getBoundingClientRect();
          return (
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
          );
        });
      });
      expect(over).toBe(false);

      // Esc đóng bảng thợ rèn, không mở tạm dừng, game chạy tiếp
      if (s.touch) await talk.tap();
      else await page.keyboard.press('KeyE');
      await expect(page.locator('#smithDlg')).toBeVisible();
      await expect(page.locator('#bSmithTake')).toBeDisabled();
      await page.keyboard.press('Escape');
      await expect(page.locator('#smithDlg')).toBeHidden();
      await expect(page.locator('#ov')).toBeHidden();

      // đánh thử: có chiêu trong sân tập nhưng bản lưu vẫn tay không
      await talk.click();
      await page.locator('#w-cung').click();
      await expect(page.locator('#w-cung')).toContainText('Chiêu:');
      const fit = await page.evaluate(() => {
        const r = document.querySelector('#smithDlg .btns')!.getBoundingClientRect();
        return r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth;
      });
      expect(fit).toBe(true);
      await page.screenshot({ path: info.outputPath('tho-ren.png') });
      await page.locator('#bSmithTry').click();
      await page.waitForFunction(() => (window as any).T.game.mode === 'train');
      await expect(page.locator('.sk')).toHaveCount(8);
      expect((await saved(page)).build.wp).toEqual([]);

      // về lại thì bảng tự mở, nhận kiếm là ghi luôn
      await talk.click();
      await expect(page.locator('#smithDlg')).toBeVisible({ timeout: 15000 * SLOW });
      await page.locator('#w-kiem').click();
      await page.locator('#bSmithTake').click();
      await page.locator('#saveDlg').getByRole('button', { name: 'Nhận món này' }).click();
      await expect(page.locator('#smithDlg')).toBeHidden();
      expect((await saved(page)).build.wp).toEqual(['kiem']);
      // có vũ khí rồi thì đứng cạnh thợ rèn là mở được Lò rèn, món vừa nhận nằm sẵn ở ô vũ khí (T31)
      await expect(talk).toContainText('Lò rèn');
      expect((await saved(page)).progress.gear.eq).toEqual({ wp: { b: 'kiem_dau', g: 0, r: 0, af: [] } });
      // có vũ khí thì dòng theo dõi chuyển sang việc kế tiếp (T08); chiêu mở dần theo thuần thục (T29)
      await expect(page.locator('#viec')).toContainText('Dấu chân nhỏ');
      await expect(page.locator('.sk')).toHaveCount(8);
      await expect(page.locator('#s0')).not.toHaveClass(/lock/);
      await expect(page.locator('#s1')).toHaveClass(/lock/);
      await expect.poll(async () => (await saved(page)).progress.arts.chu).toBe('dan_khi');

      // tải lại trang: vào thẳng thế giới, không qua màn tạo
      await page.reload();
      await page.waitForSelector('#saves:not([hidden])');
      await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
      await playHero(page);
      await worldReady(page);
      await expect(page.locator('#make')).toBeHidden();
      expect(await page.evaluate(() => [(window as any).T.build.org, ...(window as any).T.build.wp])).toEqual(['ma', 'kiem']);
      expect(errors).toEqual([]);
    });
  });
}
