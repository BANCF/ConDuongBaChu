// Bài kiểm trình duyệt cho màn chọn ô lưu, tự lưu, xuất/nhập, bản hỏng, lỗi ghi.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { finishMaking } from './chung';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true },
];

const sampleSave = (overrides: Record<string, unknown> = {}) => ({
  version: 1,
  createdAt: 1734800000000,
  updatedAt: 1734850000000,
  playSeconds: 325,
  build: {
    reg: 'truc',
    org: 'tien',
    path: ['linh', 'hon'],
    root: ['hoa', 'loi'],
    wp: ['kiem', 'truong'],
  },
  progress: { realm: 1, stage: 1, exp: 0, failStreak: 0 },
  stats: { wins: 2, losses: 1, kills: 24, bossKills: 2 },
  ...overrides,
});

const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({ txt: (e as HTMLElement).innerText.trim(), r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width > 0 && b.r.height > 0);
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 4 && h > 4) bad.push(`${a.txt} đè ${b.txt}`);
      }),
    );
    return bad;
  }, selector);

async function openSaves(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForSelector('#saves:not([hidden])');
  await page.waitForFunction('window.T');
  return errors;
}

for (const s of SCREENS) {
  test.describe(`chon-o-luu ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('hiển thị đẹp 3 trạng thái, không tràn, nút >= 44px, không đè nhau', async ({ page }, info) => {
      await page.addInitScript((save) => {
        localStorage.setItem('lkk.dang', '1');
        localStorage.setItem('lkk.o1', JSON.stringify(save));
        localStorage.setItem('lkk.o3', '{hong-json');
      }, sampleSave());
      const errors = await openSaves(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const b of await page.locator('#saves button').all()) {
        const box = await b.boundingBox();
        if (box) expect(box.height, await b.innerText()).toBeGreaterThanOrEqual(44);
      }
      expect(await overlaps(page, '#saves button')).toEqual([]);
      await page.waitForTimeout(300);
      await page.screenshot({ path: info.outputPath('chon-o-luu.png'), fullPage: true });
      expect(errors).toEqual([]);
    });
  });
}

test('tạo nhân vật ở ô 1, thắng trận, tải lại trang vẫn còn; đóng trang trước 1,4s không mất/nhân đôi', async ({ page }) => {
  const errors = await openSaves(page);
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  await page.locator('#o-org-ma').click();
  await finishMaking(page);
  await page.evaluate(() => (window as any).T.startMode('fight'));

  // Thắng trận nhưng dừng trước mốc 1,4s rồi kích visibilitychange ẩn trang
  await page.evaluate(() => {
    const T = (window as any).T;
    T.game.wave = 5;
    T.game.foes = [];
    T.game.kills = 12;
    T.game.bossKills = 1;
    for (let i = 0; i < 80; i++) T.stepGame(1 / 60);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });

  // Kiểm đã ghi ngay trước khi emit('over')
  const midSave = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1') || 'null'));
  expect(midSave.stats.wins).toBe(1);
  expect(midSave.stats.bossKills).toBe(1);

  // Chạy tiếp qua 1,4s để emit('over') phát ra: không được cộng đôi
  await page.evaluate(() => {
    const T = (window as any).T;
    for (let i = 0; i < 120; i++) T.stepGame(1 / 60);
  });
  await page.waitForSelector('#ov:not([hidden])');

  await page.reload();
  await page.waitForSelector('#saves:not([hidden])');
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1') || 'null'));
  expect(after.build.org).toBe('ma');
  expect(after.stats.wins).toBe(1);
  expect(after.stats.kills).toBe(12);
  expect(after.stats.bossKills).toBe(1);
  await expect(page.locator('#slot-1')).toContainText('Ma tu');
  await expect(page.locator('#slot-1')).toContainText('Thắng 1');
  expect(errors).toEqual([]);
});

test('3 ô độc lập, đổi ô lưu qua lại không lẫn dữ liệu; bỏ trận giữa chừng giữ playSeconds không cộng stats', async ({
  page,
}) => {
  await openSaves(page);
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.locator('#o-org-ma').click();
  await finishMaking(page, 'Vân Hạc');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Về chọn nhân vật' }).click();
  await page.waitForSelector('#saves:not([hidden])');

  await page.locator('#slot-2 [data-act="play"]').click();
  await page.locator('#o-org-yeu').click();
  // tên của ô 1 thì ô 2 không dùng lại được, kể cả khác hoa thường
  await page.locator('#nameInput').fill('vân hạc');
  await page.locator('#bCreate').click();
  await expect(page.locator('#nameErr')).toContainText('đã có nhân vật khác dùng');
  await finishMaking(page, 'Mặc Vũ');
  await page.evaluate(() => (window as any).T.startMode('fight'));
  await page.waitForTimeout(600);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Về chọn nhân vật' }).click();

  const o1 = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1') || 'null'));
  const o2 = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o2') || 'null'));
  expect(o1.build.org).toBe('ma');
  expect(o2.build.org).toBe('yeu');
  expect(o2.stats.wins).toBe(0);
  expect(o2.stats.losses).toBe(0);
  expect(o2.playSeconds).toBeGreaterThan(0);
});

test('chuyển khóa lkk cũ và không sinh lại khóa lkk khi vào chơi (Bẫy 1)', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('lkk', JSON.stringify({ reg: 'dao', org: 'yeu', path: ['the'], root: ['bang'], wp: ['dao', 'cung'] }));
  });
  await openSaves(page);
  expect(await page.evaluate(() => localStorage.getItem('lkk'))).toBeNull();
  await expect(page.locator('#slot-1')).toContainText('Yêu tu');
  await page.locator('#slot-1 [data-act="play"]').click();
  // Hải Châu đã mở (T24 đợt 3): nhân vật cũ về thẳng đại lục của mình, chỉ hỏi đạo hiệu, giữ nguyên đồ
  await expect(page.locator('#renameInput')).toBeVisible();
  await expect(page.locator('#saveDlg')).not.toContainText('chưa mở');
  await page.locator('#renameInput').fill('x');
  await page.keyboard.press('Enter');
  await expect(page.locator('#renameErr')).toContainText('2 đến 16');
  await page.locator('#renameInput').fill('Mặc Vũ');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#game:not([hidden])');
  expect(await page.evaluate(() => localStorage.getItem('lkk'))).toBeNull();
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1')!));
  expect(kept.name).toBe('Mặc Vũ');
  // T13: nhân vật cũ được mặc sẵn ngoại hình mặc định, Yêu tu cũ là Hồ tộc
  expect(kept.build).toEqual({
    reg: 'dao',
    org: 'yeu',
    path: ['the'],
    root: ['bang'],
    wp: ['dao', 'cung'],
    look: { sex: 'nam', body: 'hiep_khach', hair: 0, cloth: 2, skin: 0 },
    beast: 'ho_ly',
  });
  expect(await page.evaluate(() => (window as any).T.world.zone.id)).toBe('hc_thon');
});

test('bản lưu hỏng giữ lại .hong, tải về được; bản version lớn hơn nhắc tải lại trang', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('lkk.o1', '{sai-cu-phap');
    localStorage.setItem('lkk.o2', JSON.stringify({ version: 99 }));
  });
  await openSaves(page);
  await expect(page.locator('#slot-1')).toContainText('Bản lưu này bị hỏng');
  expect(await page.evaluate(() => localStorage.getItem('lkk.o1.hong'))).toBe('{sai-cu-phap');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#slot-1 [data-act="download-corrupt"]').click();
  const dl = await downloadPromise;
  expect(dl.suggestedFilename()).toMatch(/^linh-khu-ky-o1-hong-\d{4}-\d{2}-\d{2}\.json$/);

  await expect(page.locator('#slot-2')).toContainText('phiên bản mới hơn');
});

test('xuất/nhập, hỏi ghi đè bằng dialog, từ chối file sai, xóa bằng dialog có Esc', async ({ page }) => {
  await page.addInitScript((s) => {
    localStorage.setItem('lkk.o1', JSON.stringify(s));
  }, sampleSave());
  await openSaves(page);

  const exportedJson = await page.evaluate(() => localStorage.getItem('lkk.o1')!);

  // Nhập sang ô 2 trống
  await page.locator('#slot-2 [data-act="import"]').click();
  await page.locator('#importInput').setInputFiles({
    name: 'save.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exportedJson),
  });
  await expect(page.locator('#saveMsg')).toContainText('Đã nhập nhân vật vào ô lưu 2');

  // Nhập file sai vào ô 1: từ chối, ô 1 không đổi
  await page.locator('#slot-1 [data-act="import"]').click();
  await page.locator('#importInput').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1,"build":{"reg":"constructor"}}'),
  });
  await expect(page.locator('#saveMsg')).toContainText('Từ chối nhập file');

  // Nhập file hợp lệ vào ô 1 đã có nhân vật: phải mở dialog hỏi ghi đè
  const other = sampleSave({ build: { reg: 'viem', org: 'ma', path: ['the'], root: ['hoa'], wp: ['dao', 'quyen'] } });
  await page.locator('#slot-1 [data-act="import"]').click();
  await page.locator('#importInput').setInputFiles({
    name: 'other.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(other)),
  });
  await expect(page.locator('#saveDlg')).toBeVisible();
  await page.getByRole('button', { name: 'Giữ ô cũ' }).click();
  await expect(page.locator('#slot-1')).toContainText('Tiên tu');

  await page.locator('#slot-1 [data-act="import"]').click();
  await page.locator('#importInput').setInputFiles({
    name: 'other.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(other)),
  });
  await page.getByRole('button', { name: 'Ghi đè ô lưu' }).click();
  await expect(page.locator('#slot-1')).toContainText('Ma tu');

  // Xóa ô bằng dialog, Esc không xóa, xác nhận thì xóa
  await page.locator('#slot-1 [data-act="delete"]').click();
  await expect(page.locator('#saveDlg')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#saveDlg')).toBeHidden();
  await expect(page.locator('#slot-1')).toContainText('Ma tu');

  await page.locator('#slot-1 [data-act="delete"]').click();
  await page.getByRole('button', { name: 'Xóa ô lưu' }).click();
  await expect(page.locator('#slot-1')).toContainText('Tạo nhân vật mới');
});

test('bản lưu hỏng: chưa sao lưu được thì không xóa lkk.o1; bỏ xong ô trống vẫn còn nút tải bản hỏng', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('lkk.o1', '{hong-khong-chep-duoc');
    }
    const origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) {
      if (k === 'lkk.o1.hong' && sessionStorage.getItem('unblockHong') !== '1') {
        throw new Error('QuotaExceededError');
      }
      return origSet.call(this, k, v);
    };
  });
  await openSaves(page);
  await expect(page.locator('#slot-1')).toContainText('Bản lưu này bị hỏng');
  await expect(page.locator('#slot-1')).toContainText('Chưa sao lưu được bản hỏng');
  expect(await page.evaluate(() => localStorage.getItem('lkk.o1.hong'))).toBeNull();

  await page.locator('#slot-1 [data-act="reset-corrupt"]').click();
  await expect(page.locator('#saveMsg')).toContainText('Tải bản hỏng về');
  expect(await page.evaluate(() => localStorage.getItem('lkk.o1'))).toBe('{hong-khong-chep-duoc');
  await expect(page.locator('#slot-1 [data-act="reset-corrupt"]')).toBeFocused();

  // Cho phép chép sang lkk.o1.hong rồi tải lại để bỏ bản hỏng
  await page.evaluate(() => {
    sessionStorage.setItem('unblockHong', '1');
  });
  await page.reload();
  await page.waitForSelector('#saves:not([hidden])');
  expect(await page.evaluate(() => localStorage.getItem('lkk.o1.hong'))).toBe('{hong-khong-chep-duoc');

  await page.locator('#slot-1 [data-act="reset-corrupt"]').click();
  await page.locator('#saveDlg').getByRole('button', { name: 'Bỏ, chơi mới' }).click();
  await expect(page.locator('#slot-1')).toContainText('Tạo nhân vật mới');
  const dlBtn = page.locator('#slot-1 [data-act="download-corrupt"]');
  await expect(dlBtn).toBeVisible();
  const dlPromise = page.waitForEvent('download');
  await dlBtn.click();
  const dl = await dlPromise;
  expect(dl.suggestedFilename()).toMatch(/^linh-khu-ky-o1-hong-\d{4}-\d{2}-\d{2}\.json$/);
});

test('máy không cất được bản sao: tải bản hỏng về rồi thì bỏ được; lời nhắc luôn nằm trong màn 360x640 (T17)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('lkk.o3', '{hong-moi');
      localStorage.setItem('lkk.o3.hong', '{hong-cu');
    }
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) {
      if (k.startsWith('lkk')) throw new Error('QuotaExceededError');
      return set.call(this, k, v);
    };
  });
  await openSaves(page);
  await page.locator('#slot-3 [data-act="reset-corrupt"]').click();
  await expect(page.locator('#saveMsg')).toBeInViewport({ ratio: 0.9 });
  const got = page.waitForEvent('download');
  await page.locator('#slot-3 [data-act="download-corrupt"]').click();
  const file = await (await got).path();
  expect(readFileSync(file, 'utf8')).toBe('{hong-moi');
  await page.locator('#slot-3 [data-act="reset-corrupt"]').click();
  await expect(page.locator('#saveDlg')).toContainText('chỉ còn trong file');
  await page.locator('#saveDlg').getByRole('button', { name: 'Bỏ, chơi mới' }).click();
  await expect(page.locator('#slot-3')).toContainText('Tạo nhân vật mới');
});

test('giả lập setItem ném lỗi: game vẫn chơi và có dòng báo; ghi lại được thì tự tắt cảnh báo', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = Storage.prototype.setItem;
    (window as any).__failSave = true;
    Storage.prototype.setItem = function (k: string, v: string) {
      if ((window as any).__failSave) {
        throw new Error('QuotaExceededError');
      }
      return orig.call(this, k, v);
    };
  });
  await openSaves(page);
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  await expect(page.locator('#makeWarn')).toBeVisible();
  await expect(page.locator('#makeWarn')).toContainText('Máy không cho lưu. Xuất file để giữ nhân vật.');

  // Tạo khi máy chưa lưu được: vẫn chơi được, bảng tạm dừng có báo
  await finishMaking(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#ov')).toContainText('Máy không cho lưu');

  // Khôi phục lưu được: về chọn nhân vật thì ghi lại ô 1 -> cảnh báo tự tắt
  await page.evaluate(() => {
    (window as any).__failSave = false;
  });
  await page.getByRole('button', { name: 'Về chọn nhân vật' }).click();
  await page.waitForSelector('#saves:not([hidden])');
  await expect(page.locator('#saveWarn')).toBeHidden();
});

test('dùng màn chọn ô chỉ bằng bàn phím và giữ đúng tiêu điểm sau khi dựng lại', async ({ page }) => {
  await page.addInitScript((save) => {
    localStorage.setItem('lkk.o1', JSON.stringify(save));
    localStorage.setItem('lkk.o3', '{hong-json');
  }, sampleSave());
  await openSaves(page);
  const playBtn = page.locator('#slot-1 [data-act="play"]');
  await expect(playBtn).toBeFocused();

  // Xuất file: giữ tiêu điểm ở đúng nút export
  const expPromise = page.waitForEvent('download');
  const exportBtn = page.locator('#slot-1 [data-act="export"]');
  await exportBtn.focus();
  await page.keyboard.press('Enter');
  await expPromise;
  await expect(page.locator('#slot-1 [data-act="export"]')).toBeFocused();

  // Tải bản hỏng: giữ tiêu điểm ở đúng nút download-corrupt
  const corPromise = page.waitForEvent('download');
  const corBtn = page.locator('#slot-3 [data-act="download-corrupt"]');
  await corBtn.focus();
  await page.keyboard.press('Enter');
  await corPromise;
  await expect(page.locator('#slot-3 [data-act="download-corrupt"]')).toBeFocused();

  // Nhập file bị từ chối: giữ tiêu điểm ở đúng nút import
  const impBtn = page.locator('#slot-1 [data-act="import"]');
  await impBtn.focus();
  await page.keyboard.press('Enter');
  await page.locator('#importInput').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1,"build":{"reg":"constructor"}}'),
  });
  await expect(page.locator('#saveMsg')).toContainText('Từ chối nhập file');
  await expect(page.locator('#slot-1 [data-act="import"]')).toBeFocused();

  // Mở hộp thoại xóa rồi Esc: trả tiêu điểm về nút delete
  const delBtn = page.locator('#slot-1 [data-act="delete"]');
  await delBtn.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#saveDlg')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#slot-1 [data-act="delete"]')).toBeFocused();

  // Vào màn tạo nhân vật bằng Enter
  await page.locator('#slot-2 [data-act="play"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('#make:not([hidden])');
});
