// Bài kiểm trình duyệt cho thế giới Băng Thiên: đi đủ cổng, tải lại giữ chỗ đứng, biển chỉ đường, bản đồ nhỏ và ảnh 4 khu ở 3 cỡ.
import { expect, test, type Page } from '@playwright/test';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false, portrait: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true, portrait: false },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true, portrait: true },
];

async function openBangThienWorld(page: Page, touch = false) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('/?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  await page.locator('#o-reg-tuyet').click();
  if (touch) {
    await page.locator('#bFight').tap();
  } else {
    await page.locator('#bFight').click();
  }
  await page.waitForSelector('#game:not([hidden])');
  await waitZoneReady(page, 'bt_thon');
  return errors;
}

async function waitZoneReady(page: Page, zoneId: string) {
  await page.waitForFunction(
    (id) => {
      const T = (window as any).T;
      return (
        T?.world?.zone?.id === id &&
        !T.game?.travel?.loading &&
        !T.game?.travel?.fade &&
        T.info().phaserGroundTextures.includes('g_' + (T.world.zone.bg ?? T.world.zone.id))
      );
    },
    zoneId,
    { timeout: 15000 },
  );
  // đợi thêm vài khung để vẽ xong
  await page.waitForTimeout(250);
}

/** Cho bot đi bộ thật qua các điểm mốc bằng phím di chuyển (chạy qua walkTo và collide), kiểm không kẹt. */
async function walkWaypoints(page: Page, waypoints: [number, number][], stopRadius = 22) {
  const result = await page.evaluate(
    ({ pts, rad }) => {
      const T = (window as any).T;
      const startZone = T.world.zone?.id;
      const clearKeys = () => {
        delete T.keys.KeyW;
        delete T.keys.KeyS;
        delete T.keys.KeyA;
        delete T.keys.KeyD;
      };
      try {
        for (const [tx, ty] of pts) {
          let best = Math.hypot(T.game.p.x - tx, T.game.p.y - ty);
          let stale = 0;
          for (let step = 0; step < 60 * 14; step++) {
            // giữ sinh lực khi thử đường đi dài xuyên qua bãi quái
            T.game.p.hp = T.game.p.max;
            if (T.world.zone?.id !== startZone || T.game.travel?.fade) {
              clearKeys();
              return { ok: true, faded: true, x: T.game.p.x, y: T.game.p.y };
            }
            const dx = tx - T.game.p.x;
            const dy = ty - T.game.p.y;
            const d = Math.hypot(dx, dy);
            if (d <= rad) {
              break;
            }
            clearKeys();
            if (dx > 8) T.keys.KeyD = 1;
            else if (dx < -8) T.keys.KeyA = 1;
            if (dy > 8) T.keys.KeyS = 1;
            else if (dy < -8) T.keys.KeyW = 1;
            T.stepGame(1 / 60);
            const nd = Math.hypot(tx - T.game.p.x, ty - T.game.p.y);
            if (nd < best - 1) {
              best = nd;
              stale = 0;
            } else {
              stale++;
              if (stale > 120) {
                clearKeys();
                return {
                  ok: false,
                  reason: `kẹt tại (${Math.round(T.game.p.x)}, ${Math.round(T.game.p.y)}) khi đi tới (${tx}, ${ty}) ở ${startZone}`,
                };
              }
            }
          }
          const finalD = Math.hypot(tx - T.game.p.x, ty - T.game.p.y);
          if (finalD > rad + 12 && T.world.zone?.id === startZone && !T.game.travel?.fade) {
            clearKeys();
            return {
              ok: false,
              reason: `chưa tới điểm (${tx}, ${ty}), dừng ở (${Math.round(T.game.p.x)}, ${Math.round(T.game.p.y)})`,
            };
          }
        }
        clearKeys();
        return { ok: true, faded: false, x: T.game.p.x, y: T.game.p.y };
      } finally {
        clearKeys();
      }
    },
    { pts: waypoints, rad: stopRadius },
  );
  expect(result.ok, (result as any).reason ?? 'bot di chuyển').toBe(true);
}

/** Đứng trong vòng cổng để kích tối màn 0,4s + 0,25s rồi chờ sang khu đích. */
async function triggerGateAndWait(page: Page, destZone: string) {
  await page.evaluate(() => {
    const T = (window as any).T;
    for (let i = 0; i < 55; i++) {
      T.game.p.hp = T.game.p.max;
      T.stepGame(1 / 60);
    }
  });
  await waitZoneReady(page, destZone);
  const texCount = await page.evaluate(() => (window as any).T.info().phaserGroundTextures.length);
  expect(texCount, `tối đa 2 nền Phaser ở ${destZone}`).toBeLessThanOrEqual(2);
}

const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({ id: e.id || e.className, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width > 0 && b.r.height > 0);
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 4 && h > 4) bad.push(`${a.id} đè ${b.id}`);
      }),
    );
    return bad;
  }, selector);

const outside = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id || e.className, r: e.getBoundingClientRect() }))
        .filter(
          ({ r }) =>
            r.width > 0 && r.height > 0 && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1),
        )
        .map((b) => b.id),
    selector,
  );

test('bot đi đủ mọi cổng từ thôn tới nhai rồi về, không kẹt; bấm biển chỉ đường hiện đúng đích', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openBangThienWorld(page);

  // Đi tới gần biển chỉ đường của thôn rồi đợi camera trượt tới ổn định và bấm chuột thật vào biển
  await walkWaypoints(page, [
    [820, 530],
    [905, 520],
  ]);
  await page.waitForFunction(
    () => {
      const T = (window as any).T;
      const p = T.toScreen(935, 484);
      return p.x > 160 && p.x < 1120 && p.y > 120 && p.y < 680;
    },
    undefined,
    { timeout: 10000 },
  );
  await page.waitForTimeout(300);
  const signScreen = await page.evaluate(() => (window as any).T.toScreen(935, 484));
  await page.mouse.click(signScreen.x, signScreen.y);
  await expect(page.locator('#signBox')).toBeVisible();
  await expect(page.locator('#signList')).toContainText('Cổng Đông');
  await expect(page.locator('#signList')).toContainText('Hàn Uyên Tuyết Nguyên');
  // Esc đóng biển chỉ đường trước, không mở Tạm dừng
  await page.keyboard.press('Escape');
  await expect(page.locator('#signBox')).toBeHidden();
  await expect(page.locator('#ov')).toBeHidden();

  // 1. bt_thon -> bt_nguyen qua cổng đông
  await walkWaypoints(page, [[1275, 530]], 18);
  await triggerGateAndWait(page, 'bt_nguyen');

  // 2. bt_nguyen -> bt_dong đi qua cầu gỗ chính (y = 530)
  await walkWaypoints(
    page,
    [
      [560, 530],
      [780, 530],
      [1275, 530],
    ],
    18,
  );
  await triggerGateAndWait(page, 'bt_dong');

  // 3. bt_dong -> bt_nhai đi dọc lối hang
  await walkWaypoints(
    page,
    [
      [420, 410],
      [680, 355],
      [960, 410],
      [1275, 410],
    ],
    18,
  );
  await triggerGateAndWait(page, 'bt_nhai');
  await expect(page.locator('#boss')).toBeVisible();

  // 4. bt_nhai -> bt_dong: bước ra khỏi vòng cổng nam rồi quay lại
  await walkWaypoints(
    page,
    [
      [550, 740],
      [550, 825],
    ],
    16,
  );
  await triggerGateAndWait(page, 'bt_dong');

  // 5. bt_dong -> bt_nguyen: đi ngược lại cổng tây
  await walkWaypoints(
    page,
    [
      [960, 410],
      [680, 355],
      [420, 410],
      [85, 410],
    ],
    18,
  );
  await triggerGateAndWait(page, 'bt_nguyen');

  // 6. bt_nguyen -> bt_thon: đi qua cầu gỗ phía nam (y = 805) rồi về cổng tây
  await walkWaypoints(
    page,
    [
      [1120, 530],
      [1080, 805],
      [780, 805],
      [560, 805],
      [340, 620],
      [85, 530],
    ],
    18,
  );
  await triggerGateAndWait(page, 'bt_thon');
  expect(errors).toEqual([]);
});

test('tải lại trang giữa Tuyết Nguyên vẫn đứng đúng chỗ; bản lưu version 1 mở ra ở thôn giữ nguyên đồ', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openBangThienWorld(page);

  // Sang bt_nguyen rồi đi bộ ra giữa Tuyết Nguyên
  await walkWaypoints(page, [[1275, 530]], 18);
  await triggerGateAndWait(page, 'bt_nguyen');
  await walkWaypoints(page, [[430, 530]], 14);
  // Kích ẩn trang để tự lưu giống khi đóng/tải lại trang
  const beforePos = await page.evaluate(() => {
    const T = (window as any).T;
    window.dispatchEvent(new Event('pagehide'));
    return { zone: T.world.zone.id, x: T.game.p.x, y: T.game.p.y };
  });
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1') || 'null'));
  expect(stored.version).toBe(2);
  expect(stored.world.zone).toBe('bt_nguyen');
  expect(Math.abs(stored.world.x - beforePos.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(stored.world.y - beforePos.y)).toBeLessThanOrEqual(1);

  // Tải lại trang, vào lại ô 1 -> phải đứng đúng chỗ cũ ở bt_nguyen
  await page.reload();
  await page.waitForSelector('#saves:not([hidden])');
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  await page.locator('#bFight').click();
  await page.waitForSelector('#game:not([hidden])');
  await waitZoneReady(page, 'bt_nguyen');

  const afterPos = await page.evaluate(() => {
    const T = (window as any).T;
    return { zone: T.world.zone.id, x: T.game.p.x, y: T.game.p.y };
  });
  expect(afterPos.zone).toBe('bt_nguyen');
  expect(Math.abs(afterPos.x - beforePos.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(afterPos.y - beforePos.y)).toBeLessThanOrEqual(2);

  // Kiểm bản lưu version 1 đặt ở ô 2: mở ra ở thôn, không mất vũ khí hay số trận
  await page.evaluate(() => {
    localStorage.setItem(
      'lkk.o2',
      JSON.stringify({
        version: 1,
        createdAt: 1734800000000,
        updatedAt: 1734850000000,
        playSeconds: 300,
        build: { reg: 'tuyet', org: 'ma', path: ['linh'], root: ['bang'], wp: ['dao', 'cung'] },
        progress: { realm: 1, stage: 1, exp: 0, failStreak: 0 },
        stats: { wins: 4, losses: 1, kills: 30, bossKills: 2 },
      }),
    );
  });
  await page.reload();
  await page.waitForSelector('#saves:not([hidden])');
  await expect(page.locator('#slot-2')).toContainText('Đao');
  await expect(page.locator('#slot-2')).toContainText('Cung');
  await expect(page.locator('#slot-2')).toContainText('Thắng 4');
  await page.locator('#slot-2 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  await page.locator('#bFight').click();
  await page.waitForSelector('#game:not([hidden])');
  await waitZoneReady(page, 'bt_thon');
  const v1Opened = await page.evaluate(() => {
    const T = (window as any).T;
    return { zone: T.world.zone.id, x: T.game.p.x, y: T.game.p.y, wp: [...T.build.wp] };
  });
  expect(v1Opened).toEqual({ zone: 'bt_thon', x: 640, y: 555, wp: ['dao', 'cung'] });
  expect(errors).toEqual([]);
});

for (const s of SCREENS) {
  test.describe(`the-gioi ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('chụp 4 khu và kiểm bản đồ nhỏ không đè nút', async ({ page }, info) => {
      const errors = await openBangThienWorld(page, s.touch);
      if (s.touch) {
        await page.touchscreen.tap(60, s.height / 2);
        await page.waitForTimeout(200);
      }

      if (s.portrait) {
        // Điện thoại dọc: bản đồ nhỏ ẩn sau nút #bMap
        await expect(page.locator('#bMap')).toBeVisible();
        await expect(page.locator('#minimapBox')).toBeHidden();
        const btnBox = await page.locator('#bMap').boundingBox();
        expect(btnBox!.height).toBeGreaterThanOrEqual(44);
        expect(await overlaps(page, '#top button, #bMap, .sk .ic')).toEqual([]);
        expect(await outside(page, '#top button, #bMap, #bars')).toEqual([]);
        // Bấm mở bản đồ nhỏ rồi kiểm không đè, sau đó đóng lại để xem toàn cảnh
        await page.locator('#bMap').tap();
        await expect(page.locator('#minimapBox')).toBeVisible();
        expect(await overlaps(page, '#top button, #bMap, #minimapBox, .sk .ic')).toEqual([]);
        expect(await outside(page, '#minimapBox')).toEqual([]);
        await page.locator('#bMap').tap();
        await expect(page.locator('#minimapBox')).toBeHidden();
      } else {
        await expect(page.locator('#bMap')).toBeHidden();
        await expect(page.locator('#minimapBox')).toBeVisible();
        expect(await overlaps(page, '#top button, #minimapBox, .sk .ic')).toEqual([]);
        expect(await outside(page, '#top button, #minimapBox, #bars')).toEqual([]);
      }

      // Ảnh 1: Tuyết Khê Thôn
      await page.screenshot({ path: info.outputPath('bt-thon.png') });

      // Ảnh 2: Hàn Uyên Tuyết Nguyên (đứng gần cầu gỗ chính để thấy rõ cầu không còn ván đè)
      await page.evaluate(() => {
        const T = (window as any).T;
        T.enterZone('bt_nguyen', null, '', { x: 645, y: 530 });
      });
      await waitZoneReady(page, 'bt_nguyen');
      await page.screenshot({ path: info.outputPath('bt-nguyen.png') });

      // Ảnh 3: Băng Phách Động
      await page.evaluate(() => {
        const T = (window as any).T;
        T.enterZone('bt_dong', null, '', { x: 480, y: 410 });
      });
      await waitZoneReady(page, 'bt_dong');
      await page.screenshot({ path: info.outputPath('bt-dong.png') });

      // Ảnh 4: Bạch Hổ Nhai
      await page.evaluate(() => {
        const T = (window as any).T;
        T.enterZone('bt_nhai', null, '', { x: 550, y: 500 });
      });
      await waitZoneReady(page, 'bt_nhai');
      await page.screenshot({ path: info.outputPath('bt-nhai.png') });

      expect(errors).toEqual([]);
    });

    if (s.touch) {
      test('chạm biển ở 4 khu kể cả nửa trái mở bảng, chạm ngoài biển đóng bảng, kéo cần từ biển không mở bảng', async ({
        page,
      }) => {
        const errors = await openBangThienWorld(page, true);
        // Bảo đảm chế độ cảm ứng (#stick) đã bật
        await expect(page.locator('#stick')).toBeVisible();

        const cases: {
          zone: string;
          player: { x: number; y: number };
          sign: { x: number; y: number };
          zoneName: string;
          destText: string;
          expectInStick: boolean;
        }[] = [
          {
            zone: 'bt_thon',
            player: { x: 905, y: 520 },
            sign: { x: 935, y: 482 },
            zoneName: 'Tuyết Khê Thôn',
            destText: 'Hàn Uyên Tuyết Nguyên',
            expectInStick: false,
          },
          {
            zone: 'bt_nguyen',
            player: { x: 240, y: 465 },
            sign: { x: 195, y: 476 },
            zoneName: 'Hàn Uyên Tuyết Nguyên',
            destText: 'Băng Phách Động',
            expectInStick: true,
          },
          {
            zone: 'bt_dong',
            player: { x: 245, y: 345 },
            sign: { x: 190, y: 355 },
            zoneName: 'Băng Phách Động',
            destText: 'Bạch Hổ Nhai',
            expectInStick: true,
          },
          {
            zone: 'bt_nhai',
            player: { x: 550, y: 770 },
            sign: { x: 495, y: 780 },
            zoneName: 'Bạch Hổ Nhai',
            destText: 'Băng Phách Động',
            expectInStick: true,
          },
        ];

        const waitSignPos = async (sx: number, sy: number) => {
          await page.waitForTimeout(350);
          let prev = await page.evaluate(({ x, y }) => (window as any).T.toScreen(x, y), { x: sx, y: sy });
          for (let i = 0; i < 12; i++) {
            await page.waitForTimeout(80);
            const cur = await page.evaluate(({ x, y }) => (window as any).T.toScreen(x, y), { x: sx, y: sy });
            if (
              Math.hypot(cur.x - prev.x, cur.y - prev.y) < 1 &&
              cur.x > 12 &&
              cur.x < s.width - 12 &&
              cur.y > 12 &&
              cur.y < s.height - 12
            ) {
              return cur;
            }
            prev = cur;
          }
          return prev;
        };

        let leftStickTested = 0;
        for (const c of cases) {
          await page.evaluate(
            ({ zone, player }) => {
              const T = (window as any).T;
              T.enterZone(zone, null, '', player);
              T.game.p.hp = T.game.p.max;
            },
            { zone: c.zone, player: c.player },
          );
          await waitZoneReady(page, c.zone);
          const pt = await waitSignPos(c.sign.x, c.sign.y);

          if (c.expectInStick) {
            expect(pt.x, `biển ${c.zone} phải ở nửa trái màn hình`).toBeLessThan(s.width / 2);
            const hitId = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id ?? '', { x: pt.x, y: pt.y });
            expect(hitId, `biển ${c.zone} phải nằm trong vùng #stick`).toBe('stick');
            leftStickTested++;
          }

          await page.touchscreen.tap(pt.x, pt.y);
          await expect(page.locator('#signBox'), `mở bảng ở ${c.zone}`).toBeVisible();
          await expect(page.locator('#signTitle')).toContainText(c.zoneName);
          await expect(page.locator('#signList')).toContainText(c.destText);

          // Bảng đang mở: chạm nhanh vào vùng #stick ngoài biển (và ngoài bảng) thì đóng bảng
          const closeX = 40;
          const closeY = s.height - 40;
          const closeHitId = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id ?? '', {
            x: closeX,
            y: closeY,
          });
          expect(closeHitId).toBe('stick');
          await page.touchscreen.tap(closeX, closeY);
          await expect(page.locator('#signBox'), `đóng bảng ở ${c.zone}`).toBeHidden();
        }
        expect(leftStickTested).toBeGreaterThanOrEqual(3);

        // Kéo cần điều khiển bắt đầu từ đúng chỗ có biển ở bt_nguyen: nhân vật đi, bảng không mở
        await page.evaluate(() => {
          const T = (window as any).T;
          T.enterZone('bt_nguyen', null, '', { x: 240, y: 465 });
          T.game.p.hp = T.game.p.max;
        });
        await waitZoneReady(page, 'bt_nguyen');
        const dragStart = await waitSignPos(195, 476);
        const startHitId = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id ?? '', {
          x: dragStart.x,
          y: dragStart.y,
        });
        expect(startHitId).toBe('stick');

        const beforePos = await page.evaluate(() => {
          const T = (window as any).T;
          return { x: T.game.p.x, y: T.game.p.y };
        });
        const cdp = await page.context().newCDPSession(page);
        try {
          // Giữ yên quá 250 ms ngay trên biển cũng không mở bảng
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: Math.round(dragStart.x), y: Math.round(dragStart.y), id: 1 }],
          });
          await page.waitForTimeout(320);
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchEnd',
            touchPoints: [],
          });
          await expect(page.locator('#signBox'), 'giữ lâu trên biển không được mở bảng').toBeHidden();

          // Kéo cần từ đúng chỗ có biển: nhân vật đi, bảng không mở
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: Math.round(dragStart.x), y: Math.round(dragStart.y), id: 1 }],
          });
          for (let step = 1; step <= 6; step++) {
            await cdp.send('Input.dispatchTouchEvent', {
              type: 'touchMove',
              touchPoints: [{ x: Math.round(dragStart.x + step * 8), y: Math.round(dragStart.y), id: 1 }],
            });
            await page.waitForTimeout(35);
          }
          await page.waitForTimeout(160);
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchEnd',
            touchPoints: [],
          });
        } finally {
          await cdp.detach();
        }

        const afterPos = await page.evaluate(() => {
          const T = (window as any).T;
          return { x: T.game.p.x, y: T.game.p.y };
        });
        expect(afterPos.x - beforePos.x, 'kéo cần sang phải từ biển phải làm nhân vật đi').toBeGreaterThan(10);
        await expect(page.locator('#signBox'), 'kéo cần từ biển không được mở bảng').toBeHidden();

        expect(errors).toEqual([]);
      });
    }
  });
}
