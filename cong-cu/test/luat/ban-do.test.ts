// Luật T20 đợt 1 & đợt 3: ba mức khung hình, hồi từng con 160 đơn vị / 0,8s, dữ liệu places/folk, bản đồ nhỏ và nhãn bản đồ lớn.
import { describe, expect, it } from 'vitest';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { on } from '../../../src/core/events';
import { RESPAWN_BORN_T, RESPAWN_EACH_T, RESPAWN_MIN_DIST, enterZone } from '../../../src/core/packs';
import { game } from '../../../src/core/state';
import { BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from '../../../src/data/the-gioi/bang-thien/khu';
import { calcBaseZoom, computeZoomOptions, minZoomToFitBg, resolveZoom, worldPxH, worldPxW } from '../../../src/render/view';
import { bigMapFontSize, clusterPacksForLabels, formatPackLabel, placeMapLabels, type RawMapLabel } from '../../../src/ui/ban-do';
import { MIN_MAP_FONT_PX, drawMapDots } from '../../../src/ui/ban-do-nen';
import { WHEEL_ZOOM_COOLDOWN_MS, createWheelZoomLimiter } from '../../../src/ui/input';
import { computeMinimapWindow, targetMinimapSize } from '../../../src/ui/minimap';
import { open, run } from '../san';

describe('T20 đợt 1: ba mức khung hình', () => {
  const thonBgW = worldPxW(BANG_THIEN_ZONES.bt_thon.w); // 2560
  const thonBgH = worldPxH(BANG_THIEN_ZONES.bt_thon.h); // 2048
  const smallBgW = worldPxW(720); // 1536 (cỡ sân đấu cũ)
  const smallBgH = worldPxH(560); // 1248
  const nhaiBgW = worldPxW(BANG_THIEN_ZONES.bt_nhai.w); // 2144 (1100 x 900 mới)
  const nhaiBgH = worldPxH(BANG_THIEN_ZONES.bt_nhai.h); // 1792

  it('tính đúng 3 mức Gần / Vừa / Xa theo bảng docs/30', () => {
    // 1920x1080 dpr 1 ở thôn: z = 3 -> Gần 3, Vừa 2, Xa 1
    expect(calcBaseZoom(1920, 1080, false)).toBe(3);
    expect(computeZoomOptions(1920, 1080, false, thonBgW, thonBgH).map((o) => [o.level, o.zoom])).toEqual([
      ['gan', 3],
      ['vua', 2],
      ['xa', 1],
    ]);
    expect(resolveZoom(1920, 1080, false, 'vua', thonBgW, thonBgH).zoom).toBe(2);

    // 390x844 dpr 3 (1170x2532) ở thôn: z = 4 -> Gần 4, Vừa 3, Xa 2
    expect(calcBaseZoom(1170, 2532, true)).toBe(4);
    expect(computeZoomOptions(1170, 2532, true, thonBgW, thonBgH).map((o) => [o.level, o.zoom])).toEqual([
      ['gan', 4],
      ['vua', 3],
      ['xa', 2],
    ]);
    expect(resolveZoom(1170, 2532, true, 'vua', thonBgW, thonBgH).zoom).toBe(3);
  });

  it('gộp mức trùng số nguyên trên 1280x800, tự nâng mức phóng khi nền nhỏ và khớp cỡ mới của Bạch Hổ Nhai', () => {
    // 1280x800 dpr 1: z = 2, Gần = 2 và Vừa = 2 gộp làm một -> chỉ 2 mức 2 và 1
    expect(calcBaseZoom(1280, 800, false)).toBe(2);
    expect(computeZoomOptions(1280, 800, false, thonBgW, thonBgH).map((o) => o.zoom)).toEqual([2, 1]);

    // Nền nhỏ 1536x1248: 1920x1080 mức xa phải nâng lên 2, 390x844 dpr 3 mức xa phải nâng lên 3
    expect(minZoomToFitBg(1920, 1080, smallBgW, smallBgH)).toBe(2);
    expect(computeZoomOptions(1920, 1080, false, smallBgW, smallBgH).map((o) => o.zoom)).toEqual([3, 2]);
    expect(minZoomToFitBg(1170, 2532, smallBgW, smallBgH)).toBe(3);
    expect(computeZoomOptions(1170, 2532, true, smallBgW, smallBgH).map((o) => o.zoom)).toEqual([4, 3]);

    // Bạch Hổ Nhai cỡ mới 1100x900 (2144x1792): 1920x1080 đủ cả 3 mức [3,2,1], 390x844 dpr 3 đủ [4,3,2], không lộ mép
    expect(minZoomToFitBg(1920, 1080, nhaiBgW, nhaiBgH)).toBe(1);
    expect(computeZoomOptions(1920, 1080, false, nhaiBgW, nhaiBgH).map((o) => o.zoom)).toEqual([3, 2, 1]);
    const xaDesktop = resolveZoom(1920, 1080, false, 'xa', nhaiBgW, nhaiBgH);
    expect(xaDesktop.zoom).toBe(1);
    expect(Math.ceil(1920 / xaDesktop.zoom)).toBeLessThanOrEqual(nhaiBgW);
    expect(Math.ceil(1080 / xaDesktop.zoom)).toBeLessThanOrEqual(nhaiBgH);

    expect(minZoomToFitBg(1170, 2532, nhaiBgW, nhaiBgH)).toBe(2);
    expect(computeZoomOptions(1170, 2532, true, nhaiBgW, nhaiBgH).map((o) => o.zoom)).toEqual([4, 3, 2]);
    const xaPhone = resolveZoom(1170, 2532, true, 'xa', nhaiBgW, nhaiBgH);
    expect(xaPhone.zoom).toBe(2);
    expect(Math.ceil(1170 / xaPhone.zoom)).toBeLessThanOrEqual(nhaiBgW);
    expect(Math.ceil(2532 / xaPhone.zoom)).toBeLessThanOrEqual(nhaiBgH);
  });
});

describe('T20 đợt 1: dữ liệu places/folk, hồi quái 350 và sự kiện hurt', () => {
  it('places đủ 11 tên nhà của thôn theo docs/09 (Chợ, Sân khấu ở đợt 2, Tàng Kinh Các ở T31, Đa Bảo Các ở T32), 3 khu kia rỗng; npcs và folk đúng đợt 2', () => {
    const thon = BANG_THIEN_ZONES.bt_thon;
    const expectedNames = [
      'Từ đường',
      'Lò rèn',
      'Quán trà',
      'Nhà trọ',
      'Chợ',
      'Sân khấu',
      'Kho lúa',
      'Tửu lầu',
      'Bến cá',
      'Tàng Kinh Các',
      'Đa Bảo Các',
    ];
    expect(thon.places.map((p) => p.name)).toEqual(expectedNames);
    for (const pl of thon.places) {
      const hasProp = thon.props.some((pr) => pr.x === pl.x && pr.y === pl.y);
      expect(hasProp, `${pl.name} phải ứng với một công trình trong props`).toBe(true);
    }
    for (const id of ['bt_nguyen', 'bt_dong', 'bt_nhai']) {
      expect(BANG_THIEN_ZONES[id].places).toEqual([]);
    }
    expect(thon.npcs.map((n) => n.id)).toEqual([
      'hanbatung',
      'thachdainguu',
      'bachtocam',
      'tieutuyet',
      'tomacthu',
      'thienvanbao',
    ]);
    expect(BANG_THIEN_ZONES.bt_nguyen.npcs.map((n) => n.id)).toEqual(['tieuve']);
    expect(BANG_THIEN_ZONES.bt_dong.npcs).toEqual([]);
    expect(BANG_THIEN_ZONES.bt_nhai.npcs).toEqual([]);
  });

  it('quái hồi từng con sau 15 giây, cách người chơi ít nhất 160 đơn vị và chui lên trong 0,8 giây', () => {
    expect(RESPAWN_MIN_DIST).toBe(160);
    expect(RESPAWN_EACH_T).toBe(15);
    expect(RESPAWN_BORN_T).toBe(0.8);
    open({ reg: 'tuyet' }, 'world', 31);
    const pack = BANG_THIEN_ZONES.bt_thon.packs[0]; // (1110, 300), r = 60
    for (const e of [...game.foes]) {
      if (e.packId === pack.id) {
        killFoe(e);
      }
    }
    run(0.1);
    expect(game.foes.filter((e) => e.packId === pack.id)).toHaveLength(0);

    // Đứng cách tâm bãi 80 đơn vị: mọi điểm trong bãi bán kính 60 đều < 140 < 160 -> phải đợi
    game.p.x = pack.x - 80;
    game.p.y = pack.y;
    run(16);
    expect(game.foes.filter((e) => e.packId === pack.id)).toHaveLength(0);

    // Lùi ra cách tâm bãi 200 đơn vị -> vẫn trong tầm nhìn nhưng bãi có chỗ >= 160, hồi đủ và chui lên 0,8s
    game.p.x = pack.x - 200;
    game.p.y = pack.y;
    run(1 / 60);
    const spawned = game.foes.filter((e) => e.packId === pack.id);
    expect(spawned).toHaveLength(pack.n);
    for (const e of spawned) {
      expect(e.born).toBeGreaterThan(0.7);
      expect(e.born).toBeLessThanOrEqual(0.8);
      expect(Math.hypot(e.x - game.p.x, e.y - game.p.y)).toBeGreaterThanOrEqual(RESPAWN_MIN_DIST);
    }
    run(0.85);
    for (const e of spawned) {
      expect(e.born).toBeLessThanOrEqual(0);
    }
  });

  it('bị đánh ngoài vùng an toàn phát sự kiện hurt để bản đồ lớn tự đóng', () => {
    open({ reg: 'tuyet' }, 'world', 33);
    let hurts = 0;
    on('hurt', () => {
      hurts += 1;
    });
    // Trong vùng an toàn: không mất máu, không phát hurt
    hurtHero(30);
    expect(hurts).toBe(0);

    // Sang Tuyết Nguyên (ngoài vùng an toàn): bị đánh phát hurt
    enterZone('bt_nguyen', null);
    game.p.invulnT = 0;
    hurtHero(20);
    expect(hurts).toBe(1);
  });
});

describe('T20 đợt 1: bản đồ nhỏ và chống đè nhãn bản đồ lớn', () => {
  it('cỡ bản đồ nhỏ đúng 3 mức màn hình và khung nhìn không lộ khoảng đen ở bìa khu', () => {
    expect(targetMinimapSize(1920, 1080)).toEqual([236, 190]);
    expect(targetMinimapSize(1600, 900)).toEqual([236, 190]);
    expect(targetMinimapSize(1280, 800)).toEqual([190, 150]);
    expect(targetMinimapSize(844, 390)).toEqual([120, 80]);
    expect(targetMinimapSize(390, 844)).toEqual([190, 150]);

    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      for (const [cw, ch] of [
        [236, 190],
        [190, 150],
        [120, 80],
      ]) {
        for (const [px, py] of [
          [0, 0],
          [z.w, 0],
          [0, z.h],
          [z.w, z.h],
          [z.spawn.x, z.spawn.y],
        ]) {
          const w = computeMinimapWindow(z, px, py, cw, ch);
          expect(w.vx, `${id} vx`).toBeGreaterThanOrEqual(0);
          expect(w.vy, `${id} vy`).toBeGreaterThanOrEqual(0);
          expect(w.vx + w.viewW, `${id} vx+viewW`).toBeLessThanOrEqual(z.w + 0.01);
          expect(w.vy + w.viewH, `${id} vy+viewH`).toBeLessThanOrEqual(z.h + 0.01);
        }
      }
    }
  });

  it('nhãn bãi quái lấy từ REGIONS và Pack.realm/stage; dời nhãn không đè và không cắt mép ở mọi cỡ', () => {
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_thon, BANG_THIEN_ZONES.bt_thon.packs[0])).toBe('Sương Nha Lang, Luyện Khí Sơ kỳ');
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_nguyen, BANG_THIEN_ZONES.bt_nguyen.packs[4])).toBe(
      'Hàn Thạch Khôi, Luyện Khí Trung kỳ',
    );
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_dong, BANG_THIEN_ZONES.bt_dong.packs[0])).toBe('Huyễn Kính Yêu, Luyện Khí Hậu kỳ');
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_nhai, BANG_THIEN_ZONES.bt_nhai.packs[0])).toBe(
      'Hàn Uyên Bạch Hổ, Luyện Khí Viên mãn',
    );

    const sizes: [number, number][] = [
      [1100, 820],
      [600, 320],
      [350, 260],
    ];
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      for (const [cw, ch] of sizes) {
        const sc = Math.min(cw / z.w, ch / z.h);
        const mw = Math.round(z.w * sc);
        const mh = Math.round(z.h * sc);
        const raw: RawMapLabel[] = [];
        const add = (lid: string, text: string, lx: number, ly: number, priority: number, optional = false) => {
          raw.push({
            id: lid,
            text,
            ax: lx * sc,
            ay: ly * sc,
            w: Math.min(mw - 12, text.length * 7 + 8),
            h: 16,
            priority,
            color: '#fff',
            optional,
          });
        };
        const compact = mw < 560 || mh < 360;
        for (const g of z.gates) {
          // cổng Bí Cảnh Môn (T28) và cổng sang khu phụ (T24) như ui/ban-do.ts: bản đồ nhỏ thì xếp sau cùng, được nhường chỗ
          const secret = g.to.startsWith('bc_');
          const yields = (secret || !!BANG_THIEN_ZONES[g.to]?.side) && compact;
          add(`g:${g.id}`, secret ? `Bí cảnh ${g.to}` : `Tới ${g.to}`, g.x, g.y, secret || yields ? 6 : 1, yields);
        }
        // Thêm 4 NPC giả đứng gần nhau để kiểm tra dời chữ
        add('n:1', 'Hàn Bá Tùng', z.spawn.x - 15, z.spawn.y - 10, 2);
        add('n:2', 'Tiểu Tuyết', z.spawn.x + 15, z.spawn.y - 8, 2);
        add('n:3', 'Thạch Đại Ngưu', z.spawn.x + 12, z.spawn.y + 8, 2);
        add('n:4', 'Bạch Tố Cầm', z.spawn.x - 12, z.spawn.y + 10, 2);
        for (let i = 0; i < z.places.length; i++) add(`p:${i}`, z.places[i].name, z.places[i].x, z.places[i].y, 3);
        for (const cl of clusterPacksForLabels(z)) add(`pk:${cl.id}`, cl.text, cl.x, cl.y, 4);
        add('hero', 'Bạn', z.spawn.x, z.spawn.y, 5);

        const placed = placeMapLabels(raw, mw, mh, 6, 2);
        for (const lb of placed) {
          expect(lb.x, `${id} ${lb.id} x>=0`).toBeGreaterThanOrEqual(0);
          expect(lb.y, `${id} ${lb.id} y>=0`).toBeGreaterThanOrEqual(0);
          expect(lb.x + lb.w, `${id} ${lb.id} right<=mw`).toBeLessThanOrEqual(mw);
          expect(lb.y + lb.h, `${id} ${lb.id} bottom<=mh`).toBeLessThanOrEqual(mh);
        }
        for (let i = 0; i < placed.length; i++) {
          for (let j = i + 1; j < placed.length; j++) {
            const a = placed[i];
            const b = placed[j];
            const hit = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
            expect(hit, `${id} (${mw}x${mh}): ${a.id} đè ${b.id}`).toBe(false);
          }
        }
      }
    }
  });

  it('mọi cỡ chữ vẽ trên hai canvas bản đồ đều >= 13px CSS, rút chữ ở màn nhỏ, và lăn chuột chặn 200ms', () => {
    expect(MIN_MAP_FONT_PX).toBe(13);
    for (const cw of [120, 190, 236, 350, 420, 600, 720, 1100, 1600]) {
      expect(bigMapFontSize(cw), `bigMapFontSize(${cw})`).toBeGreaterThanOrEqual(13);
    }

    // Nhãn quái rút gọn bỏ cảnh giới khi màn nhỏ
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_thon, BANG_THIEN_ZONES.bt_thon.packs[0], true)).toBe('Sương Nha Lang');
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_nhai, BANG_THIEN_ZONES.bt_nhai.packs[0], true)).toBe('Hàn Uyên Bạch Hổ');

    // Ghi lại mọi ctx.font khi drawMapDots vẽ cổng ngoài tầm nhìn và dấu ! nhiệm vụ ở mọi cỡ nhỏ
    open({ reg: 'tuyet' }, 'world', 35);
    const zone = BANG_THIEN_ZONES.bt_thon;
    const seenFonts: number[] = [];
    const parseFontPx = (f: string) => {
      const m = /(\d+(?:\.\d+)?)px/.exec(f);
      return m ? Number(m[1]) : 0;
    };
    const fakeCtx = {
      _font: '',
      get font() {
        return this._font;
      },
      set font(v: string) {
        this._font = v;
        const px = parseFontPx(v);
        if (px > 0) seenFonts.push(px);
      },
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      closePath() {},
      arc() {},
      fill() {},
      stroke() {},
      fillRect() {},
      strokeRect() {},
      strokeText() {},
      fillText() {},
      measureText(t: string) {
        return { width: t.length * 7.5 };
      },
    } as unknown as CanvasRenderingContext2D;

    for (const [cw, ch, ds] of [
      [120, 80, 0.85],
      [190, 150, 1],
      [236, 190, 1],
      [350, 260, 0.95],
    ]) {
      const fontsOut: number[] = [];
      const win = computeMinimapWindow(zone, 400, 500, cw, ch);
      drawMapDots(
        fakeCtx,
        zone,
        { toX: (lx) => (lx - win.vx) * win.scale, toY: (ly) => (ly - win.vy) * win.scale, cw, ch },
        {
          dotScale: ds,
          edgeGates: true,
          getZoneName: () => 'Hàn Uyên Tuyết Nguyên',
          extraMarkers: [{ x: 420, y: 500, kind: 'quest', label: 'bt1' }],
          fontsOut,
        },
      );
      expect(fontsOut.length).toBeGreaterThan(0);
      for (const px of fontsOut) {
        expect(px, `fontsOut ${cw}x${ch}`).toBeGreaterThanOrEqual(13);
      }
    }
    expect(seenFonts.length).toBeGreaterThan(0);
    for (const px of seenFonts) {
      expect(px, 'ctx.font px').toBeGreaterThanOrEqual(13);
    }

    // Lăn chuột / bàn di: mỗi 200ms chỉ cho đổi tối đa một mức (kể cả khi resize mất thời gian)
    expect(WHEEL_ZOOM_COOLDOWN_MS).toBe(200);
    const limiter = createWheelZoomLimiter(200);
    expect(limiter.canStep(1000)).toBe(true);
    limiter.touch(1260);
    expect(limiter.canStep(1265)).toBe(false);
    expect(limiter.canStep(1459)).toBe(false);
    expect(limiter.canStep(1460)).toBe(true);
    expect(limiter.canStep(1500)).toBe(false);
    expect(limiter.canStep(1660)).toBe(true);
  });
});
