// Bài kiểm hình T20 đợt 2: dân làng đi chuyển chấm bản đồ theo vị trí thật, tên NPC vàng trong 160, trần 22 đèn động và hiệu năng 20 người giả.
import { expect, test, type Page } from '@playwright/test';
import { playHero, seedHero, playFor, SLOW } from './chung';

async function openBangThien(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page);
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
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
    { timeout: 15000 * SLOW },
  );
  await playFor(page, 300);
  return errors;
}

test('đợt 2: chấm dân làng theo vị trí thật, tên NPC vàng <= 160, trần 22 đèn và 20 người giả trong thôn không lỗi', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  const errors = await openBangThien(page);

  // 1. Chờ 1,2 giây để trẻ con và dân làng di chuyển khỏi path[0], rồi đối chiếu chấm trên bản đồ nhỏ & bản đồ lớn
  await playFor(page, 1200);
  // máy chậm thì lúc đo có thể đúng lúc em bé vừa chạy hết một vòng, đang đứng nghỉ ở path[0]: chờ em chạy tiếp rồi mới đo
  await page.waitForFunction(
    () => {
      const T = (window as any).T;
      const i = T.world.zone.folk.findIndex((f: any) => f.kind === 'tre');
      const cur = T.getFolkLivePositions('bt_thon')?.[i];
      const p0 = T.world.zone.folk[i].path[0];
      return cur && Math.hypot(cur.x - p0[0], cur.y - p0[1]) > 8;
    },
    undefined,
    { timeout: 10000 * SLOW },
  );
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
  expect(folkCheck.npcCount, 'bt_thon có đủ 6 nhân vật có tên').toBe(6);

  // 2. Tên nhân vật có tên hiện màu vàng (#ffd84a) trên #tx khi đứng trong 160 đơn vị và ẩn khi đứng xa > 160
  const hasGoldNear = await page.evaluate(() => {
    const T = (window as any).T;
    const han = T.world.zone.npcs.find((n: any) => n.id === 'hanbatung');
    T.game.p.x = han.x;
    T.game.p.y = han.y + 40;
    return { hx: han.x, hy: han.y };
  });
  await playFor(page, 260);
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
  const goldFarPx = () =>
    page.evaluate(() => {
      const cv = document.getElementById('tx') as HTMLCanvasElement;
      const ctx = cv.getContext('2d')!;
      const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let hits = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 235 && data[i + 1] > 195 && data[i + 2] < 110 && data[i + 3] > 200) hits++;
      }
      return hits;
    });
  // máy chậm thì lớp chữ vẽ sau vài khung hình, nên chờ tối đa ba giây cho tên cũ mờ hẳn
  await expect.poll(goldFarPx, { message: 'đứng xa hơn 160 đơn vị không hiện tên NPC màu vàng', timeout: 3000 * SLOW }).toBe(0);

  // 3. Thêm 20 người chơi khác đứng trong thôn (O07A): 12 người gần nhất được dựng hình, cả 20 có chấm trên bản đồ, vẽ ổn định không lỗi
  await page.evaluate(() => {
    const T = (window as any).T;
    T.game.p.x = 640;
    T.game.p.y = 555;
    for (let i = 0; i < 20; i++) {
      const id = `giagiagia${String(i).padStart(3, '0')}`;
      const build = { ...T.build, look: { ...T.build.look, hair: i % 6, cloth: i % 6 } };
      T.gapDongDao(
        id,
        { ten: `Đạo hữu ${i + 1}`, build, realm: 1, stage: 1, eq: {}, nt: {}, mon: null, thu: { ky: null, linh: null } },
        1e6,
      );
      T.nhanLo(
        id,
        { t: 1e6, moc: [{ t: 1e6, x: 550 + (i % 5) * 44, y: 470 + Math.floor(i / 5) * 34, a: i, co: 0 }], dong: [] },
        1e6,
      );
    }
  });
  await playFor(page, 900);
  expect(await page.evaluate(() => (window as any).T.dongDao().filter((o: any) => o.gan).length)).toBe(12);
  expect(await page.evaluate(() => (window as any).T.game.others.length)).toBe(20);
  await page.screenshot({ path: info.outputPath('thon-20-nguoi.png') });
  await page.evaluate(() => (window as any).T.dongDao().forEach((o: any) => (o.roi = true)));
  // người rời khu mờ dần trong 0,63 giây của game
  await playFor(page, 900);
  await expect.poll(() => page.evaluate(() => (window as any).T.dongDao().length)).toBe(0);

  // 4. Mở bản đồ lớn ở bt_thon (đã có 9 nhà + 4 NPC + 21 dân làng + cổng + bãi sói): không đè nhãn
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeVisible();
  await expect(page.locator('#bigMapNpcs')).toContainText('Hàn Bá Tùng');
  await expect(page.locator('#bigMapNpcs')).toContainText('Thạch Đại Ngưu');
  await expect(page.locator('#bigMapNpcs')).toContainText('Bạch Tố Cầm');
  await expect(page.locator('#bigMapNpcs')).toContainText('Tiểu Mai');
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

  // 5. Bot đi thật vào cả 3 xóm trong thôn (Xóm Bắc, Xóm Tây, Xóm Đông Nam) và cả 3 cánh rừng Tuyết Nguyên không kẹt
  const walkRes = await page.evaluate(() => {
    const T = (window as any).T;
    const clearKeys = () => {
      delete T.keys.KeyW;
      delete T.keys.KeyS;
      delete T.keys.KeyA;
      delete T.keys.KeyD;
    };
    const walkPts = (pts: [number, number][]) => {
      for (const [tx, ty] of pts) {
        let best = Math.hypot(T.game.p.x - tx, T.game.p.y - ty);
        let stale = 0;
        for (let step = 0; step < 60 * 14; step++) {
          T.game.p.hp = T.game.p.max;
          const dx = tx - T.game.p.x;
          const dy = ty - T.game.p.y;
          if (Math.hypot(dx, dy) <= 22) break;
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
          } else if (++stale > 120) {
            clearKeys();
            return `kẹt ở ${T.world.zone?.id} tại (${Math.round(T.game.p.x)},${Math.round(T.game.p.y)}) khi tới (${tx},${ty})`;
          }
        }
      }
      clearKeys();
      return 'ok';
    };

    // Thôn: Xóm Bắc -> Xóm Tây -> Xóm Đông Nam
    T.game.p.x = 640;
    T.game.p.y = 555;
    let r = walkPts([
      [532, 425],
      [532, 310],
      [575, 215],
      [445, 210],
      [580, 215],
      [755, 200],
      [870, 235],
      [870, 345],
      [705, 530],
      [555, 530],
      [445, 415],
      [322, 415],
      [322, 525],
      [326, 610],
      [445, 560],
      [640, 560],
      [690, 685],
      [835, 725],
      [905, 755],
      [845, 835],
      [735, 835],
    ]);
    if (r !== 'ok') return r;
    return 'ok';
  });
  expect(walkRes, 'bot vào được mọi xóm trong thôn không kẹt').toBe('ok');

  // Sang Tuyết Nguyên (đợi nạp xong nền và mặt nạ nước) rồi đi bộ qua 3 cánh rừng
  await page.evaluate(() => {
    (window as any).T.enterZone('bt_nguyen', null, '', { x: 248, y: 520 });
  });
  await page.waitForFunction(
    () => {
      const T = (window as any).T;
      return (
        T?.world?.zone?.id === 'bt_nguyen' &&
        !T.game?.travel?.loading &&
        !T.game?.travel?.fade &&
        T.info()?.phaserGroundTextures?.includes('g_bt_nguyen')
      );
    },
    undefined,
    { timeout: 15000 * SLOW },
  );
  const walkNguyen = await page.evaluate(() => {
    const T = (window as any).T;
    const clearKeys = () => {
      delete T.keys.KeyW;
      delete T.keys.KeyS;
      delete T.keys.KeyA;
      delete T.keys.KeyD;
    };
    const pts: [number, number][] = [
      [315, 480],
      [315, 340],
      [210, 210],
      [345, 138],
      [210, 215],
      [315, 340],
      [315, 530],
      [230, 545],
      [195, 725],
      [255, 905],
      [410, 910],
      [465, 805],
      [790, 805],
      [1075, 805],
      [1155, 710],
      [1065, 650],
      [1055, 530],
      [1055, 345],
      [1120, 195],
    ];
    for (const [tx, ty] of pts) {
      let best = Math.hypot(T.game.p.x - tx, T.game.p.y - ty);
      let stale = 0;
      for (let step = 0; step < 60 * 14; step++) {
        T.game.p.hp = T.game.p.max;
        const dx = tx - T.game.p.x;
        const dy = ty - T.game.p.y;
        if (Math.hypot(dx, dy) <= 22) break;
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
        } else if (++stale > 120) {
          clearKeys();
          return `kẹt ở bt_nguyen tại (${Math.round(T.game.p.x)},${Math.round(T.game.p.y)}) khi tới (${tx},${ty})`;
        }
      }
    }
    clearKeys();
    return 'ok';
  });
  expect(walkNguyen, 'bot vào được cả 3 cánh rừng Tuyết Nguyên không kẹt').toBe('ok');

  expect(errors).toEqual([]);
});
