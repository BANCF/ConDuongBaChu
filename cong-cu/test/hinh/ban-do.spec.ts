// Bài kiểm hình T20 đợt 1: ba mức khung hình, bản đồ nhỏ mới, bản đồ lớn, cảm ứng, hiệu năng và ảnh xem thử.
import { expect, test, type Page } from '@playwright/test';
import { playHero, seedHero, playFor, SLOW } from './chung';

async function openBangThienWorld(page: Page, touch = false) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Theo dõi mọi cỡ chữ (px CSS) được vẽ lên hai canvas bản đồ (#minimapCv, #bigMapCv)
  await page.addInitScript(() => {
    const log: { id: string; px: number; font: string }[] = [];
    (window as any).__mapFonts = log;
    const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
    if (desc?.set) {
      Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', {
        configurable: true,
        get: desc.get,
        set(val: string) {
          const cid = (this as CanvasRenderingContext2D).canvas?.id;
          if (cid === 'minimapCv' || cid === 'bigMapCv') {
            const m = /(\d+(?:\.\d+)?)px/.exec(String(val));
            if (m) {
              log.push({ id: cid, px: Number(m[1]), font: String(val) });
            }
          }
          desc.set!.call(this, val);
        },
      });
    }
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page);
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await waitZoneReady(page, 'bt_thon', 260, !touch);
  return errors;
}

/** Khẳng định mọi chữ đã vẽ lên #minimapCv và #bigMapCv đều >= 13px CSS theo docs/03. */
async function expectMapCanvasFontsAtLeast13(page: Page, label: string) {
  const res = await page.evaluate(() => {
    const log = ((window as any).__mapFonts ?? []) as { id: string; px: number; font: string }[];
    const bad = log.filter((x) => x.px < 13);
    const ids = Array.from(new Set(log.map((x) => x.id)));
    return { count: log.length, bad, ids };
  });
  expect(res.count, `${label}: phải ghi nhận chữ trên canvas bản đồ`).toBeGreaterThan(0);
  expect(res.bad, `${label}: không cỡ chữ nào trên canvas bản đồ dưới 13px`).toEqual([]);
}

async function waitZoneReady(page: Page, zoneId: string, settleMs = 260, requireMap = true, timeoutMs = 15000) {
  await page.waitForFunction(
    ({ id, needMap }) => {
      const T = (window as any).T;
      const info = T?.info?.();
      return (
        T?.world?.zone?.id === id &&
        !T.game?.travel?.loading &&
        !T.game?.travel?.fade &&
        info?.phaserGroundTextures?.includes('g_' + (T.world.zone.bg ?? T.world.zone.id)) &&
        (!needMap || info?.mapStats?.cachedZoneId === id)
      );
    },
    { id: zoneId, needMap: requireMap },
    { timeout: timeoutMs * SLOW },
  );
  if (settleMs > 0) {
    await playFor(page, settleMs);
  }
}

/** Kiểm camera không lộ mép ảnh nền và zoom là số nguyên hợp lệ. */
async function expectNoBgEdgeExposed(page: Page, label: string) {
  const st = await page.evaluate(() => {
    const T = (window as any).T;
    const info = T.info();
    const bgW = Math.round(T.world.w * 1.6) + 192 * 2;
    const bgH = Math.round(T.world.h * 1.6) + 176 * 2;
    return {
      zoom: info.zoom,
      viewW: info.viewW,
      viewH: info.viewH,
      camX: info.camX,
      camY: info.camY,
      bgW,
      bgH,
      zone: T.world.zone?.id,
    };
  });
  // vẽ điểm ảnh thì phải tròn số; vẽ nét thật (T69) được nửa bậc vì hình đã lấy mẫu mịn
  const bac = (await page.evaluate(() => document.body.classList.contains('lam-net'))) ? 2 : 1;
  expect(Number.isInteger(st.zoom * bac) && st.zoom >= 1, `${label}: zoom phải tròn ${bac == 2 ? 'nửa bậc' : 'số'} và >= 1`).toBe(
    true,
  );
  expect(st.viewW, `${label}: viewW <= bgW`).toBeLessThanOrEqual(st.bgW);
  expect(st.viewH, `${label}: viewH <= bgH`).toBeLessThanOrEqual(st.bgH);
  expect(st.camX, `${label}: camX >= 0`).toBeGreaterThanOrEqual(0);
  expect(st.camY, `${label}: camY >= 0`).toBeGreaterThanOrEqual(0);
  expect(st.camX + st.viewW, `${label}: camX+viewW <= bgW`).toBeLessThanOrEqual(st.bgW);
  expect(st.camY + st.viewH, `${label}: camY+viewH <= bgH`).toBeLessThanOrEqual(st.bgH);
  return st;
}

/** Kiểm tra không có hai hộp nhãn nào đè nhau và không nhãn nào vượt biên canvas bản đồ lớn. */
async function expectBigMapLabelsClean(page: Page, contextName: string) {
  const res = await page.evaluate(() => {
    const st = (window as any).T.getBigMapState();
    if (!st) return { ok: false, reason: 'chưa có trạng thái bản đồ lớn', count: 0 };
    const bad: string[] = [];
    for (const lb of st.labels) {
      if (lb.x < 0 || lb.y < 0 || lb.x + lb.w > st.cw + 0.5 || lb.y + lb.h > st.ch + 0.5) {
        bad.push(`cắt mép: ${lb.id} (${lb.x},${lb.y},${lb.w}x${lb.h} trong ${st.cw}x${st.ch})`);
      }
    }
    for (let i = 0; i < st.labels.length; i++) {
      for (let j = i + 1; j < st.labels.length; j++) {
        const a = st.labels[i];
        const b = st.labels[j];
        if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
          bad.push(`đè nhau: ${a.id} đè ${b.id}`);
        }
      }
    }
    return { ok: bad.length === 0, bad, count: st.labels.length, cw: st.cw, ch: st.ch };
  });
  expect(res.count, `${contextName}: phải có nhãn`).toBeGreaterThan(0);
  expect(res.ok, `${contextName}: ${(res as any).bad?.join('; ') ?? (res as any).reason}`).toBe(true);
}

/** Kiểm tra pixel màu thật trên canvas trong bán kính maxErr px quanh (mx, my). */
async function expectCanvasColorNear(
  page: Page,
  canvasSelector: string,
  mx: number,
  my: number,
  hexColor: string,
  maxErr: number,
  label: string,
) {
  const found = await page.evaluate(
    ({ sel, cx, cy, hex, rad }) => {
      const cv = document.querySelector(sel) as HTMLCanvasElement | null;
      if (!cv) return { ok: false, minDist: 999 };
      const ctx = cv.getContext('2d');
      if (!ctx) return { ok: false, minDist: 999 };
      const sx = cv.width / (cv.clientWidth || cv.width);
      const sy = cv.height / (cv.clientHeight || cv.height);
      const px = Math.round(cx * sx);
      const py = Math.round(cy * sy);
      const rPx = Math.ceil(rad * Math.max(sx, sy));
      const x0 = Math.max(0, px - rPx);
      const y0 = Math.max(0, py - rPx);
      const x1 = Math.min(cv.width - 1, px + rPx);
      const y1 = Math.min(cv.height - 1, py + rPx);
      const data = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1).data;
      const tr = parseInt(hex.slice(1, 3), 16);
      const tg = parseInt(hex.slice(3, 5), 16);
      const tb = parseInt(hex.slice(5, 7), 16);
      let best = 999;
      const w = x1 - x0 + 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = ((y - y0) * w + (x - x0)) * 4;
          const dr = Math.abs(data[i] - tr);
          const dg = Math.abs(data[i + 1] - tg);
          const db = Math.abs(data[i + 2] - tb);
          if (dr <= 28 && dg <= 28 && db <= 28 && data[i + 3] > 200) {
            const d = Math.hypot((x - px) / sx, (y - py) / sy);
            if (d < best) best = d;
          }
        }
      }
      return { ok: best <= rad, minDist: Math.round(best * 100) / 100 };
    },
    { sel: canvasSelector, cx: mx, cy: my, hex: hexColor, rad: maxErr },
  );
  expect(found.ok, `${label}: màu ${hexColor} lệch ${found.minDist}px (trần ${maxErr}px)`).toBe(true);
}

test('1920x1080: ba mức khung hình, nhớ sau tải lại, Bạch Hổ Nhai mức xa không lộ mép, chụp 4 khu mức vừa và bản đồ lớn', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  const errors = await openBangThienWorld(page);

  // Mặc định mức vừa: vẽ nét thật thì phóng 2,5 (T69, docs/76), máy vẽ điểm ảnh thì 2; cỡ bản đồ nhỏ tròn 204
  const vua = (await page.evaluate(() => document.body.classList.contains('lam-net'))) ? 2.5 : 2;
  const initInfo = await page.evaluate(() => (window as any).T.info());
  expect(initInfo.zoomLevel).toBe('vua');
  expect(initInfo.zoom).toBe(vua);
  expect(initInfo.zoomOptions.map((o: any) => o.zoom)).toEqual([3, vua, 1]);
  const miniSize = await page.evaluate(() => {
    const cv = document.querySelector('#minimapCv') as HTMLCanvasElement;
    return [cv.width, cv.height];
  });
  expect(miniSize).toEqual([204, 204]);
  await expect(page.locator('#minimapName')).toHaveText('Tuyết Khê Thôn');
  await expect(page.locator('#minimapHint')).toHaveText('Bấm: bản đồ lớn');
  await expectNoBgEdgeExposed(page, '1920 bt_thon vua');

  // Chụp 4 khu ở mức vừa 1920x1080
  await page.screenshot({ path: info.outputPath('thon-vua-1920x1080.png') });

  // Mở bản đồ lớn ở Tuyết Khê Thôn và chụp ảnh 1920x1080
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeVisible();
  await expectBigMapLabelsClean(page, '1920 bt_thon');
  await page.screenshot({ path: info.outputPath('ban-do-lon-1920x1080.png') });
  // Cuộn bảng cột bên trên bản đồ lớn KHÔNG được đổi khung hình
  const sideBox = await page.locator('#bigMapSide').boundingBox();
  await page.mouse.move(sideBox!.x + sideBox!.width / 2, sideBox!.y + sideBox!.height / 2);
  await page.mouse.wheel(0, 240);
  await playFor(page, 100);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(vua);
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeHidden();

  // Chụp 3 khu còn lại ở mức vừa 1920x1080 + kiểm nhãn bản đồ lớn sạch ở cả 4 khu
  for (const [zId, pos, file] of [
    ['bt_nguyen', { x: 645, y: 530 }, 'tuyet-nguyen-vua-1920x1080.png'],
    ['bt_dong', { x: 480, y: 410 }, 'dong-vua-1920x1080.png'],
    ['bt_nhai', { x: 550, y: 500 }, 'nhai-vua-1920x1080.png'],
  ] as const) {
    await page.evaluate(
      ({ id, p }) => {
        (window as any).T.enterZone(id, null, '', p);
      },
      { id: zId, p: pos },
    );
    await waitZoneReady(page, zId);
    await expectNoBgEdgeExposed(page, `1920 ${zId} vua`);
    await page.screenshot({ path: info.outputPath(file) });

    await page.keyboard.press('KeyM');
    await expect(page.locator('#bigMap')).toBeVisible();
    await expectBigMapLabelsClean(page, `1920 ${zId}`);
    await page.keyboard.press('Escape');
    await expect(page.locator('#bigMap')).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
  }

  // Kiểm Bạch Hổ Nhai (cỡ mới 1100x900 = 2144x1792) ở 1920x1080 mức xa: zoom 1 vừa khít không lộ mép
  await page.evaluate(() => (window as any).T.setZoomLevel('xa'));
  await playFor(page, 150);
  const nhaiXa = await expectNoBgEdgeExposed(page, '1920 bt_nhai xa');
  expect(nhaiXa.zoom).toBe(1);

  // Quay về thôn: mức ưa thích vẫn là 'xa' -> zoom phải về 1, không lộ mép ở cả 4 góc
  await page.evaluate(() => (window as any).T.enterZone('bt_thon', null, '', { x: 80, y: 90 }));
  await waitZoneReady(page, 'bt_thon', 260, true, 30000);
  expect((await expectNoBgEdgeExposed(page, '1920 bt_thon xa top-left')).zoom).toBe(1);
  await page.evaluate(() => {
    const T = (window as any).T;
    T.game.p.x = 1290;
    T.game.p.y = 990;
  });
  await playFor(page, 300);
  await expectNoBgEdgeExposed(page, '1920 bt_thon xa bottom-right');

  // Đổi khung hình bằng phím '=' -> Vừa (2) rồi '=' -> Gần (3), kiểm lăn chuột nhanh nhiều phát (vuốt bàn di) chỉ đổi 1 mức trong 200ms
  await page.keyboard.press('Equal');
  await playFor(page, 120);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(vua);
  await page.keyboard.press('Equal');
  await playFor(page, 120);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(3);

  await page.mouse.move(960, 540);
  // Từ 3 (Gần), bắn 6 sự kiện lăn xuống liên tiếp trong cùng khung: nếu không chặn sẽ nhảy hết Gần, Vừa, Xa; có chặn 200ms phải dừng ở Vừa
  const zoomAfterBurst = await page.evaluate(() => {
    const hit = document.getElementById('hit')!;
    for (let i = 0; i < 6; i++) {
      hit.dispatchEvent(new WheelEvent('wheel', { deltaY: 60, cancelable: true }));
    }
    return (window as any).T.info().zoom;
  });
  expect(zoomAfterBurst, 'vuốt nhanh nhiều phát chỉ đổi 1 mức (Gần xuống Vừa)').toBe(vua);
  // Sau 250ms, lăn lên trên khung game -> về lại 3 (Gần)
  await playFor(page, 250);
  await page.mouse.wheel(0, -180);
  await playFor(page, 120);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(3);

  await expectMapCanvasFontsAtLeast13(page, '1920x1080');

  // Mở Tạm dừng: lăn chuột trên bảng tạm dừng KHÔNG đổi khung, đổi bằng nút "Khung hình" sang Xa (1) rồi sang Gần (3) để kiểm nhớ mức sau tải lại
  await page.keyboard.press('Escape');
  await expect(page.locator('#ov')).toBeVisible();
  const pauseBox = await page.locator('#ov > div').boundingBox();
  await page.mouse.move(pauseBox!.x + pauseBox!.width / 2, pauseBox!.y + pauseBox!.height / 2);
  await page.mouse.wheel(0, 200);
  await playFor(page, 100);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(3);
  await page.locator('#zoomRow [data-zoom="xa"]').click();
  await playFor(page, 120);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(1);
  await page.locator('#zoomRow [data-zoom="gan"]').click();
  await playFor(page, 120);
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(3);

  // Tải lại trang vẫn nhớ mức 'gan' (khác mặc định 'vua'), và bản lưu nhân vật không chứa trường khung hình
  const savedSlot = await page.evaluate(() => localStorage.getItem('lkk.o1') || '');
  expect(savedSlot).not.toContain('khung');
  expect(await page.evaluate(() => localStorage.getItem('lkk.khung'))).toBe('gan');
  await page.reload();
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await waitZoneReady(page, 'bt_thon');
  expect(await page.evaluate(() => (window as any).T.info().zoom)).toBe(3);

  expect(errors).toEqual([]);
});

test('1280x800: chấm bản đồ nhỏ/lớn đúng vị trí < 3px (kèm NPC/folk/nhiệm vụ/người chơi khác giả), phím M, game không dừng, bị đánh tự đóng, hiệu năng < 60ms và 20 lượt qua lại không rò bộ nhớ', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openBangThienWorld(page);

  // 1280x800 chỉ có 2 mức khung hình (2 và 1)
  const opts1280 = await page.evaluate(() => (window as any).T.info().zoomOptions.map((o: any) => o.zoom));
  expect(opts1280).toEqual([2, 1]);
  await page.keyboard.press('Minus');
  await playFor(page, 120);
  expect((await expectNoBgEdgeExposed(page, '1280 bt_thon xa')).zoom).toBe(1);
  await page.keyboard.press('Equal');
  await playFor(page, 120);
  expect((await expectNoBgEdgeExposed(page, '1280 bt_thon vua')).zoom).toBe(2);

  // Cỡ bản đồ nhỏ ở 1280x800 là tròn 168
  const miniSize = await page.evaluate(() => {
    const cv = document.querySelector('#minimapCv') as HTMLCanvasElement;
    return [cv.width, cv.height];
  });
  expect(miniSize).toEqual([168, 168]);

  // Dùng sẵn npcs & folk thật của bt_thon (đợt 2), chỉ thêm markers nhiệm vụ và người chơi khác giả để kiểm đủ chấm và cột bên
  await page.evaluate(() => {
    const T = (window as any).T;
    const z = T.world.zone;
    const han = z.npcs.find((n: any) => n.id === 'hanbatung');
    T.game.markers = [{ x: han ? han.x : 608, y: han ? han.y : 468, kind: 'quest', label: 'bt1' }];
    // vài người đứng rải rác: trên bản đồ lớn, nhãn tên đất có thể nằm trùm lên một người
    T.game.others = [
      { id: 'ban_1', name: 'Đạo hữu A', x: 580, y: 540 },
      { id: 'ban_2', name: 'Đạo hữu B', x: 700, y: 640 },
      { id: 'ban_3', name: 'Đạo hữu C', x: 560, y: 700 },
    ];
    // Đặt người chơi ở trung tâm thôn để thấy các chấm gần + cổng đông ngoài tầm nhìn
    T.game.p.x = 640;
    T.game.p.y = 555;
  });
  await playFor(page, 200);

  // Kiểm tọa độ hiển thị dưới bản đồ nhỏ
  await expect(page.locator('#minimapCoord')).toHaveText(`${Math.round(640 / 8)}, ${Math.round(555 / 8)}`);

  // So sánh từng chấm trên bản đồ nhỏ với công thức tọa độ và pixel màu thật (< 3px)
  const miniDots = await page.evaluate(() => {
    const st = (window as any).T.getMinimapState();
    return {
      vx: st.vx,
      vy: st.vy,
      scale: st.scale,
      dots: st.dots,
    };
  });
  for (const d of miniDots.dots) {
    const ex = (d.x - miniDots.vx) * miniDots.scale;
    const ey = (d.y - miniDots.vy) * miniDots.scale;
    expect(Math.hypot(d.mx - ex, d.my - ey), `minimap dot ${d.kind}`).toBeLessThan(0.5);
  }
  const npcMini = miniDots.dots.find((d: any) => d.kind === 'npc' && d.id === 'hanbatung');
  const folkMini = miniDots.dots.find((d: any) => d.kind === 'folk');
  const otherMini = miniDots.dots.find((d: any) => d.kind === 'other');
  const playerMini = miniDots.dots.find((d: any) => d.kind === 'player');
  const gateMini = miniDots.dots.find((d: any) => d.kind === 'gate');
  expect(gateMini.inView, 'cổng đông ở xa phải ra ngoài tầm nhìn bản đồ nhỏ').toBe(false);
  await expectCanvasColorNear(page, '#minimapCv', npcMini.mx, npcMini.my, '#ffd84a', 3, 'minimap npc');
  await expectCanvasColorNear(page, '#minimapCv', folkMini.mx, folkMini.my, '#d9b23c', 3, 'minimap folk');
  await expectCanvasColorNear(page, '#minimapCv', otherMini.mx, otherMini.my, '#6fb4ff', 3, 'minimap other');
  await expectCanvasColorNear(page, '#minimapCv', playerMini.mx, playerMini.my, '#ffffff', 3, 'minimap player');

  // Mở bản đồ lớn bằng bấm chuột vào bản đồ nhỏ
  await page.locator('#minimapBox').click();
  await expect(page.locator('#bigMap')).toBeVisible();
  await expect(page.locator('#bigMapNpcs')).toContainText('Hàn Bá Tùng');
  await expect(page.locator('#bigMapNpcs')).toContainText('Trưởng thôn');
  await expect(page.locator('#bigMapNpcs')).toContainText('Thạch Đại Ngưu');
  await expectBigMapLabelsClean(page, '1280 bt_thon voi NPC gia');

  // Kiểm chấm trên bản đồ lớn đúng chỗ < 3px cả công thức lẫn pixel màu thật
  const bigDots = await page.evaluate(() => {
    const st = (window as any).T.getBigMapState();
    return { scale: st.scale, dots: st.dots, labels: st.labels };
  });
  for (const d of bigDots.dots) {
    const ex = d.x * bigDots.scale;
    const ey = d.y * bigDots.scale;
    expect(Math.hypot(d.mx - ex, d.my - ey), `bigmap dot ${d.kind}`).toBeLessThan(0.5);
  }
  const coveredByLabel = (d: any) =>
    bigDots.labels.some((lb: any) => d.mx >= lb.x - 3 && d.mx <= lb.x + lb.w + 3 && d.my >= lb.y - 3 && d.my <= lb.y + lb.h + 3);
  const bigGate = bigDots.dots.find((d: any) => d.kind === 'gate');
  // sói đi lại, có lúc chui dưới nhãn tên bãi: lấy con không bị nhãn trùm, như dân làng và bạn ở dưới
  const bigFoe =
    bigDots.dots.find((d: any) => d.kind === 'foe' && !coveredByLabel(d)) ?? bigDots.dots.find((d: any) => d.kind === 'foe');
  const bigNpc = bigDots.dots.find((d: any) => d.kind === 'npc' && d.id === 'hanbatung');
  const bigFolk =
    bigDots.dots.find((d: any) => d.kind === 'folk' && !coveredByLabel(d)) ?? bigDots.dots.find((d: any) => d.kind === 'folk');
  const bigOther = bigDots.dots.find((d: any) => d.kind === 'other' && !coveredByLabel(d));
  const bigPlayer = bigDots.dots.find((d: any) => d.kind === 'player');
  await expectCanvasColorNear(page, '#bigMapCv', bigGate.mx, bigGate.my, '#78ecff', 3, 'bigmap gate');
  await expectCanvasColorNear(page, '#bigMapCv', bigFoe.mx, bigFoe.my, '#ff5a4a', 3, 'bigmap foe');
  await expectCanvasColorNear(page, '#bigMapCv', bigNpc.mx, bigNpc.my, '#ffd84a', 3, 'bigmap npc');
  await expectCanvasColorNear(page, '#bigMapCv', bigFolk.mx, bigFolk.my, '#d9b23c', 3, 'bigmap folk');
  await expectCanvasColorNear(page, '#bigMapCv', bigOther.mx, bigOther.my, '#6fb4ff', 3, 'bigmap other');
  await expectCanvasColorNear(page, '#bigMapCv', bigPlayer.mx, bigPlayer.my, '#ffffff', 3, 'bigmap player');

  // Game KHÔNG dừng khi mở bản đồ lớn: giữ phím D phải đi được
  const beforeX = await page.evaluate(() => (window as any).T.game.p.x);
  await page.keyboard.down('KeyD');
  try {
    await page.waitForFunction((x0) => (window as any).T.game.p.x - x0 > 10, beforeX, { timeout: 6000 * SLOW });
  } finally {
    await page.keyboard.up('KeyD');
  }
  const afterX = await page.evaluate(() => (window as any).T.game.p.x);
  expect(afterX - beforeX, 'vẫn đi được khi bản đồ lớn mở').toBeGreaterThan(10);

  // Đóng bằng nút Đóng
  await page.locator('#bBigMapClose').click();
  await expect(page.locator('#bigMap')).toBeHidden();

  // Dọn dữ liệu giả khỏi bt_thon
  await page.evaluate(() => {
    const T = (window as any).T;
    T.game.markers = [];
    T.game.others = [];
  });

  // Phím M KHÔNG chạy khi đang gõ trong ô nhập
  await page.evaluate(() => {
    const inp = document.createElement('input');
    inp.id = 'testTypingInput';
    inp.style.cssText = 'position:fixed;left:10px;top:10px;z-index:99';
    document.body.appendChild(inp);
    inp.focus();
  });
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeHidden();
  await page.evaluate(() => document.getElementById('testTypingInput')?.remove());

  // Bị đánh ở Tuyết Nguyên thì bản đồ lớn tự đóng
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null, '', { x: 455, y: 390 });
  });
  await waitZoneReady(page, 'bt_nguyen');
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeVisible();
  // Chờ quái đánh trúng hoặc đẩy người chơi vào sát quái cho nó chém
  await page.evaluate(() => {
    const T = (window as any).T;
    const foe = T.game.foes[0];
    T.game.p.x = foe.x + 12;
    T.game.p.y = foe.y;
    T.game.p.invulnT = 0;
    for (let i = 0; i < 60 * 4; i++) {
      T.stepGame(1 / 60);
      if (!T.isBigMapOpen()) break;
    }
  });
  await expect(page.locator('#bigMap'), 'bị đánh phải tự đóng bản đồ lớn').toBeHidden();

  // Phím M KHÔNG chạy khi ở mode train
  await page.evaluate(() => (window as any).T.startMode('train'));
  await playFor(page, 200);
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigMap')).toBeHidden();

  // Đo hiệu năng dựng hình bản đồ ở cả 4 khu (< 60 ms) và qua lại 2 khu 20 lần bộ nhớ không tăng dần
  await page.evaluate(() => (window as any).T.startMode('world'));
  await waitZoneReady(page, 'bt_thon');
  const buildTimes: Record<string, number> = {};
  for (const id of ['bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai']) {
    await page.evaluate((zid) => (window as any).T.enterZone(zid, null), id);
    await waitZoneReady(page, id);
    const ms = await page.evaluate(() => (window as any).T.info().mapStats.lastBuildMs);
    buildTimes[id] = ms;
    expect(ms, `dựng bản đồ ${id} phải dưới 60 ms`).toBeLessThan(60);
  }

  // Qua lại bt_thon <-> bt_nguyen 20 lần (40 lần đổi khu)
  // Dọn rác trước khi đo, để chỉ đếm phần game còn giữ thật chứ không đếm rác trình duyệt chưa kịp dọn
  const cdp = await page.context().newCDPSession(page);
  const memSamples: number[] = [];
  for (let round = 1; round <= 20; round++) {
    for (const id of ['bt_thon', 'bt_nguyen']) {
      await page.evaluate((zid) => (window as any).T.enterZone(zid, null), id);
      await waitZoneReady(page, id, 0, true);
    }
    await cdp.send('HeapProfiler.collectGarbage');
    const snap = await page.evaluate(() => {
      const T = (window as any).T;
      const info = T.info();
      const mem = (performance as any).memory?.usedJSHeapSize ?? 0;
      return {
        groundTex: info.phaserGroundTextures.length,
        cachedZoneId: info.mapStats.cachedZoneId,
        zoneImages: info.zoneImages.length,
        memMb: Math.round((mem / 1e6) * 100) / 100,
      };
    });
    expect(snap.groundTex).toBeLessThanOrEqual(2);
    expect(snap.zoneImages).toBeLessThanOrEqual(2);
    expect(snap.cachedZoneId).toBe('bt_nguyen');
    if (round === 1 || round === 5 || round === 10 || round === 15 || round === 20) {
      memSamples.push(snap.memMb);
    }
  }
  console.log('T20-DOT1-METRICS', JSON.stringify({ buildTimes, memSamples }));
  if (memSamples[0] > 0) {
    expect(memSamples[memSamples.length - 1] - memSamples[0], 'JS heap không tăng dần sau 20 lượt').toBeLessThan(12);
  }
  await expectMapCanvasFontsAtLeast13(page, '1280x800');
  expect(errors).toEqual([]);
});

test.describe('dien-thoai-ngang 844x390: bản đồ nhỏ tròn 62, chạm mở bản đồ lớn, chụp ảnh', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test('chạm bản đồ nhỏ không bị #hit/#stick nuốt, mở/đóng bản đồ lớn, không đè chữ 4 khu', async ({ page }, info) => {
    const errors = await openBangThienWorld(page, true);
    await expect(page.locator('#stick')).toBeVisible();
    await expect(page.locator('#minimapHint')).toHaveText('Chạm: bản đồ lớn');

    const miniSize = await page.evaluate(() => {
      const cv = document.querySelector('#minimapCv') as HTMLCanvasElement;
      return [cv.width, cv.height];
    });
    expect(miniSize).toEqual([62, 62]);
    await expectNoBgEdgeExposed(page, '844x390 bt_thon');

    // Chạm thật vào bản đồ nhỏ -> mở bản đồ lớn
    await page.locator('#minimapBox').tap();
    await expect(page.locator('#bigMap')).toBeVisible();
    await expectBigMapLabelsClean(page, '844x390 bt_thon');
    await page.screenshot({ path: info.outputPath('ban-do-lon-844x390.png') });

    // Kiểm 3 khu còn lại không đè chữ
    for (const id of ['bt_nguyen', 'bt_dong', 'bt_nhai']) {
      await page.evaluate((zid) => (window as any).T.enterZone(zid, null), id);
      await waitZoneReady(page, id);
      await expectBigMapLabelsClean(page, `844x390 ${id}`);
    }

    const closeBox = await page.locator('#bBigMapClose').boundingBox();
    expect(closeBox!.height).toBeGreaterThanOrEqual(44);
    await page.locator('#bBigMapClose').tap();
    await expect(page.locator('#bigMap')).toBeHidden();
    await expectMapCanvasFontsAtLeast13(page, '844x390');
    expect(errors).toEqual([]);
  });
});

test.describe('dien-thoai-doc 390x844 dpr 3: khung hình mức xa ở Bạch Hổ Nhai, chạm bản đồ nhỏ mở bản đồ lớn, chụp ảnh', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });

  test('khung hình cố định mức xa kể cả Bạch Hổ Nhai, mở bản đồ lớn bằng chạm và kiểm 4 khu', async ({ page }, info) => {
    const errors = await openBangThienWorld(page, true);
    await expect(page.locator('#stick')).toBeVisible();

    // Luật mới (T114): điện thoại chỉ có mức Xa = 2, Cài đặt không bày hàng nút khung hình
    const stThon = await page.evaluate(() => (window as any).T.info());
    expect(stThon.zoom).toBe(2);
    expect(stThon.zoomLevel).toBe('xa');
    expect(stThon.zoomOptions.map((o: any) => o.zoom)).toEqual([2]);
    await expectNoBgEdgeExposed(page, '390x844 dpr3 bt_thon');

    // điện thoại dọc phải mở Mục trước mới thấy Cài đặt (docs/31)
    await page.locator('#bMenu').tap();
    await page.locator('#bPause').tap();
    await expect(page.locator('#ov')).toBeVisible();
    await expect(page.locator('#optSnd')).toBeVisible();
    await expect(page.locator('#zoomRow')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).T.setZoomLevel('gan'))).toBe(false);
    await page.getByRole('button', { name: 'Chơi tiếp' }).tap();
    await expect(page.locator('#ov')).toBeHidden();

    // Sang Bạch Hổ Nhai (2144x1792) khi đang ở mức Xa trên 390x844 dpr 3: zoom 2 vừa khít không lộ mép
    await page.evaluate(() => (window as any).T.enterZone('bt_nhai', null, '', { x: 550, y: 770 }));
    await waitZoneReady(page, 'bt_nhai', 200, false);
    const stNhai = await expectNoBgEdgeExposed(page, '390x844 dpr3 bt_nhai xa');
    expect(stNhai.zoom).toBe(2);

    // Quay về thôn, bấm nút "Bản đồ" -> hiện bản đồ nhỏ -> chạm bản đồ nhỏ -> mở bản đồ lớn
    await page.evaluate(() => (window as any).T.enterZone('bt_thon', null));
    await waitZoneReady(page, 'bt_thon', 200, false);
    await page.locator('#bMap').tap();
    await expect(page.locator('#minimapBox')).toBeVisible();
    await expect(page.locator('#minimapHint')).toHaveText('Chạm: bản đồ lớn');
    // Bản đồ nhỏ phải nhân devicePixelRatio (tối đa 2) trên màn dpr 3, cỡ CSS giữ nguyên tròn 168
    const miniHiDpi = await page.evaluate(() => {
      const cv = document.querySelector('#minimapCv') as HTMLCanvasElement;
      return { w: cv.width, h: cv.height, cw: cv.clientWidth, ch: cv.clientHeight };
    });
    expect(miniHiDpi).toEqual({ w: 336, h: 336, cw: 168, ch: 168 });
    const dung = await page.evaluate(() => [(window as any).T.game.p.x, (window as any).T.game.p.y]);
    await page.locator('#minimapBox').tap();
    await expect(page.locator('#bigMap')).toBeVisible();
    // cú chạm mở bản đồ không được lọt xuống bản đồ lớn thành lệnh tự đi
    await playFor(page, 500);
    expect(await page.evaluate(() => [(window as any).T.game.p.x, (window as any).T.game.p.y])).toEqual(dung);

    // Cột bên phải nằm dưới bản đồ trên điện thoại dọc và không tràn ngang
    const layout = await page.evaluate(() => {
      const stage = document.querySelector('#bigMapStage')!.getBoundingClientRect();
      const side = document.querySelector('#bigMapSide')!.getBoundingClientRect();
      return {
        sideBelow: side.top >= stage.bottom - 2,
        noOverflowX: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    expect(layout.sideBelow, 'cột bên phải nằm dưới bản đồ trên điện thoại dọc').toBe(true);
    expect(layout.noOverflowX, 'không tràn ngang').toBe(true);
    await expectBigMapLabelsClean(page, '390x844 bt_thon');
    await page.screenshot({ path: info.outputPath('ban-do-lon-390x844.png') });

    // Kiểm 3 khu còn lại không đè chữ
    for (const id of ['bt_nguyen', 'bt_dong', 'bt_nhai']) {
      await page.evaluate((zid) => (window as any).T.enterZone(zid, null), id);
      await waitZoneReady(page, id);
      await expectBigMapLabelsClean(page, `390x844 ${id}`);
    }

    await page.locator('#bBigMapClose').tap();
    await expect(page.locator('#bigMap')).toBeHidden();
    await expectMapCanvasFontsAtLeast13(page, '390x844');
    expect(errors).toEqual([]);
  });
});
