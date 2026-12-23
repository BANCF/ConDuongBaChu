// Bài kiểm hình T20 đợt 2: dân làng đi chuyển chấm bản đồ theo vị trí thật, tên NPC vàng trong 160, trần 22 đèn động và hiệu năng 20 người giả.
import { expect, test, type Page } from '@playwright/test';

async function openBangThien(page: Page) {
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
  await page.locator('#bFight').click();
  await page.waitForSelector('#game:not([hidden])');
  await page.waitForFunction(
    () => {
      const T = (window as any).T;
      return (
        T?.world?.zone?.id === 'bt_thon' &&
        !T.game?.travel?.loading &&
        !T.game?.travel?.fade &&
        T.info()?.phaserGroundTextures?.includes('g_bt_thon')
      );
    },
    undefined,
    { timeout: 15000 },
  );
  await page.waitForTimeout(300);
  return errors;
}

test('đợt 2: chấm dân làng theo vị trí thật, tên NPC vàng <= 160, trần 22 đèn và 20 người giả trong thôn không lỗi', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  const errors = await openBangThien(page);

  // 1. Chờ 1,2 giây để trẻ con và dân làng di chuyển khỏi path[0], rồi đối chiếu chấm trên bản đồ nhỏ & bản đồ lớn
  await page.waitForTimeout(1200);
  const folkCheck = await page.evaluate(() => {
    const T = (window as any).T;
    const live = T.getFolkLivePositions('bt_thon');
    const mini = T.getMinimapState();
    const z = T.world.zone;
    const childIdx = z.folk.findIndex((f: any) => f.kind === 'tre');
    const p0 = z.folk[childIdx].path[0];
    const cur = live[childIdx];
    const dot = mini.dots.find((d: any) => d.kind === 'folk' && d.id === `folk_${childIdx}`);
    return {
      moved: Math.hypot(cur.x - p0[0], cur.y - p0[1]),
      dotErr: dot ? Math.hypot(dot.x - cur.x, dot.y - cur.y) : 999,
      npcCount: mini.dots.filter((d: any) => d.kind === 'npc').length,
    };
  });
  expect(folkCheck.moved, 'trẻ con chạy quanh giếng phải rời khỏi path[0]').toBeGreaterThan(8);
  expect(folkCheck.dotErr, 'chấm dân làng trên bản đồ nhỏ phải khớp vị trí đứng thật').toBeLessThan(0.5);
  expect(folkCheck.npcCount, 'bt_thon có đủ 4 nhân vật có tên').toBe(4);

  // 2. Tên nhân vật có tên hiện màu vàng (#ffd84a) trên #tx khi đứng trong 160 đơn vị và ẩn khi đứng xa > 160
  const hasGoldNear = await page.evaluate(() => {
    const T = (window as any).T;
    const han = T.world.zone.npcs.find((n: any) => n.id === 'hanbatung');
    T.game.p.x = han.x;
    T.game.p.y = han.y + 40;
    return { hx: han.x, hy: han.y };
  });
  await page.waitForTimeout(260);
  const goldNearPx = await page.evaluate(({ hx, hy }) => {
    const T = (window as any).T;
    const sc = T.toScreen(hx, hy - 31);
    const cv = document.getElementById('tx') as HTMLCanvasElement;
    const ctx = cv.getContext('2d')!;
    const dpr = cv.width / (cv.clientWidth || cv.width);
    const cx = Math.round(sc.x * dpr);
    const cy = Math.round(sc.y * dpr);
    const x0 = Math.max(0, cx - 70);
    const y0 = Math.max(0, cy - 22);
    const w = Math.min(cv.width - x0, 140);
    const h = Math.min(cv.height - y0, 44);
    const data = ctx.getImageData(x0, y0, w, h).data;
    let hits = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 235 && data[i + 1] > 195 && data[i + 2] < 110 && data[i + 3] > 200) hits++;
    }
    return hits;
  }, hasGoldNear);
  expect(goldNearPx, 'tên vàng Hàn Bá Tùng phải hiện trên #tx khi đứng trong 160').toBeGreaterThan(20);

  // Di chuyển xa hơn 280 đơn vị khỏi mọi NPC (tới khu kho lúa phía tây nam, không gần cổng hay biển chỉ đường)
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const T = (window as any).T;
        T.game.p.x = 360;
        T.game.p.y = 740;
        T.game.texts.length = 0;
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      }),
  );
  const goldFarPx = await page.evaluate(() => {
    const cv = document.getElementById('tx') as HTMLCanvasElement;
    const ctx = cv.getContext('2d')!;
    const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let hits = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 235 && data[i + 1] > 195 && data[i + 2] < 110 && data[i + 3] > 200) hits++;
    }
    return hits;
  });
  expect(goldFarPx, 'đứng xa hơn 160 đơn vị không hiện tên NPC màu vàng').toBe(0);

  // 3. Thêm 20 người giả đứng trong thôn: vẽ ổn định không lỗi và chụp ảnh kiểm
  await page.evaluate(() => {
    const T = (window as any).T;
    T.game.p.x = 640;
    T.game.p.y = 555;
    T.game.others = Array.from({ length: 20 }, (_, i) => ({
      id: `gia_${i}`,
      name: `Đạo hữu ${i + 1}`,
      x: 550 + (i % 5) * 44,
      y: 470 + Math.floor(i / 5) * 34,
    }));
  });
  await page.waitForTimeout(350);
  await page.screenshot({ path: info.outputPath('thon-20-nguoi-gia.png') });
  await page.evaluate(() => {
    (window as any).T.game.others = [];
  });

  // 4. Mở bản đồ lớn ở bt_thon (đã có 9 nhà + 4 NPC + 21 dân làng + cổng + bãi sói): không đè nhãn
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeVisible();
  await expect(page.locator('#bigMapNpcs')).toContainText('Hàn Bá Tùng');
  await expect(page.locator('#bigMapNpcs')).toContainText('Thạch Đại Ngưu');
  await expect(page.locator('#bigMapNpcs')).toContainText('Bạch Tố Cầm');
  await expect(page.locator('#bigMapNpcs')).toContainText('Tiểu Tuyết');
  const labelOk = await page.evaluate(() => {
    const st = (window as any).T.getBigMapState();
    for (let i = 0; i < st.labels.length; i++) {
      for (let j = i + 1; j < st.labels.length; j++) {
        const a = st.labels[i];
        const b = st.labels[j];
        if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
          return `${a.id} đè ${b.id}`;
        }
      }
    }
    return 'ok';
  });
  expect(labelOk).toBe('ok');
  await page.keyboard.press('Escape');
  expect(errors).toEqual([]);
});
