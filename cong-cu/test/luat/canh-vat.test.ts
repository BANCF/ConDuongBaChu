// Bài kiểm luật T20 đợt 2 & đợt 2 bổ sung: cảnh vật 4 khu, sầm uất (>= 4 nhà, >= 6 người), ngõ >= 44, không khoảng trống > 200, Bạch Hổ Nhai mới, tắt rồng/khí tức và lưới ô không gian.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS, WATER_MASK } from '../../../src/assets';
import { enterZone } from '../../../src/core/packs';
import { game } from '../../../src/core/state';
import { buildMap, world } from '../../../src/core/world';
import { opts } from '../../../src/core/tuy-chon';
import { BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from '../../../src/data/the-gioi/bang-thien/khu';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { drawAura } from '../../../src/render/aura';
import { FOLK_SPEED, getFolkLivePositions, resetFolkRuntime, stepFolkAgents, syncZoneFolk } from '../../../src/render/dan-lang';
import { PAD_X, PAD_Y, UNIT, gfx, lightCount, spriteCount, toPxX, toPxY, worldPxH, worldPxW } from '../../../src/render/view';
import type { Zone } from '../../../src/types';
import { drawMapDots } from '../../../src/ui/ban-do-nen';
import { ROOT, open } from '../san';

const HOUSE_FRAMES = new Set([
  'p/thall',
  'p/tsmith',
  'p/tteahouse',
  'p/tinn',
  'p/tbarn',
  'p/tstable',
  'p/ttavern',
  'p/tdabao',
  'p/tstage',
  'p/tmill',
  'p/tcell',
  'p/tfort',
  'p/ttemple',
  'p/ttower',
  'p/thome',
  'p/thome_nau',
  'p/thome_xam',
  'p/thome_do',
  'p/thut',
  'p/thut_tuyet',
  'p/thut_nau',
  'p/thut_xam',
  'p/tlibrary',
]);

const CIV_HOUSE_FRAMES = new Set([
  'p/thome',
  'p/thome_nau',
  'p/thome_xam',
  'p/thome_do',
  'p/thut',
  'p/thut_tuyet',
  'p/thut_nau',
  'p/thut_xam',
]);

function makeWetCheck(z: Zone) {
  const key = z.bg ?? z.id;
  const imgW = worldPxW(z.w);
  const imgH = worldPxH(z.h);
  const cols = imgW >> 3;
  const wb = readFileSync(join(ROOT, 'public/assets/nen', `${key}.nuoc.bin`));
  return (x: number, y: number) => {
    const X = Math.floor(toPxX(x));
    const Y = Math.floor(toPxY(y));
    if (X < 0 || Y < 0 || X >= imgW || Y >= imgH) return true;
    const i = (Y >> 3) * cols + (X >> 3);
    return !!((wb[i >> 3] >> (7 - (i & 7))) & 1);
  };
}

function footRadius(f: string): number {
  if (f === 'p/varch' || f === 'p/vdock' || f === 'p/tgate' || f === 'p/steps') return 10;
  if (HOUSE_FRAMES.has(f)) return f.startsWith('p/thut') ? 28 : 30;
  if (['p/tfood', 'p/tfish', 'p/tcloth', 'p/tawning', 'p/tlookout', 'p/vtent', 'p/twall'].includes(f)) return 18;
  if (f === 'p/vwall' || f === 'p/vfence') return 11;
  if (f === 'p/ruins' || f === 'p/altar' || f === 'p/shrine' || f === 'p/cot_bang') return 16;
  if (f === 'p/fir_to') return 16;
  if (f === 'p/fir' || f === 'p/pine' || f === 'p/pear' || f === 'p/snag') return 14;
  if (['p/fir_nho', 'p/pine_nho', 'p/bui_tuyet', 'p/xac_khoi'].includes(f)) return 10;
  if (
    [
      'p/vtable',
      'p/vbench',
      'p/vcart',
      'p/vhay',
      'p/vmill',
      'p/vwell',
      'p/vdrum',
      'p/vdummy',
      'p/vrack',
      'p/vboard',
      'p/vwheel',
    ].includes(f)
  ) {
    return 9;
  }
  if (
    [
      'p/vbasket',
      'p/vbarrel',
      'p/vwine',
      'p/vchest',
      'p/lamp',
      'p/vlantern',
      'p/vbanner',
      'p/vcamp',
      'p/vsign',
      'p/mushroom',
      'p/lingzhi',
      'p/moss',
      'p/bones',
      'p/skull',
    ].includes(f)
  ) {
    return 6;
  }
  return 10;
}

describe('T20 đợt 2 bổ sung: số lượng nhà, vật, người, thú và cụm cảnh bốn khu', () => {
  it('đủ số lượng nhà, nhà dân, vật, dân làng, thú và nhân vật có tên theo docs/30 đợt 2 bổ sung', () => {
    const thon = BANG_THIEN_ZONES.bt_thon;
    const nguyen = BANG_THIEN_ZONES.bt_nguyen;
    const dong = BANG_THIEN_ZONES.bt_dong;
    const nhai = BANG_THIEN_ZONES.bt_nhai;

    // Tuyết Khê Thôn: >= 26 nhà (>= 15 nhà dân, đủ nhiều màu mái), >= 36 dân làng, 5 NPC, >= 10 thú, safe.r = 430
    expect(thon.safe?.r).toBe(430);
    expect(thon.props.length).toBeGreaterThanOrEqual(200);
    const thonHouses = thon.props.filter((p) => HOUSE_FRAMES.has(p.f));
    const thonCivHouses = thon.props.filter((p) => CIV_HOUSE_FRAMES.has(p.f));
    expect(thonHouses.length).toBeGreaterThanOrEqual(26);
    expect(thonCivHouses.length).toBeGreaterThanOrEqual(15);
    expect(new Set(thonCivHouses.map((p) => p.f)).size, 'nhà dân dùng đa dạng màu mái').toBeGreaterThanOrEqual(6);
    expect(
      thon.props.some((p) => p.f === 'p/varch'),
      'đã bỏ cầu đá trên đất liền ở cổng đông',
    ).toBe(false);

    expect(thon.npcs).toHaveLength(6);
    const thonDan = thon.folk.filter((f) => f.kind !== 'thu');
    const thonThu = thon.folk.filter((f) => f.kind === 'thu');
    expect(thonDan.length).toBeGreaterThanOrEqual(36);
    expect(thonDan.filter((f) => f.path.length >= 2).length).toBeGreaterThanOrEqual(Math.ceil(thonDan.length / 2));
    expect(thonThu.length).toBeGreaterThanOrEqual(10);

    // Hàn Uyên Tuyết Nguyên: >= 260 vật, Tiêu Vệ, >= 3 lữ khách, >= 12 thú hoang
    expect(nguyen.props.length).toBeGreaterThanOrEqual(260);
    expect(nguyen.npcs).toHaveLength(1);
    expect(nguyen.npcs[0].id).toBe('tieuve');
    expect(nguyen.folk.filter((f) => f.kind !== 'thu').length).toBeGreaterThanOrEqual(3);
    expect(nguyen.folk.filter((f) => f.kind === 'thu').length).toBeGreaterThanOrEqual(12);

    // Băng Phách Động: >= 150 vật, 0 người, chỉ vài đèn động (<= 8) để giữ FPS
    expect(dong.props.length).toBeGreaterThanOrEqual(150);
    expect(dong.props.filter((p) => p.light).length).toBeLessThanOrEqual(8);
    expect(dong.npcs).toEqual([]);
    expect(dong.folk).toEqual([]);

    // Bạch Hổ Nhai mới: 1100 x 900, nền riêng (không dùng bg 'tuyet'), 4 cột băng mã riêng p/cot_bang
    expect(nhai.w).toBe(1100);
    expect(nhai.h).toBe(900);
    expect(nhai.bg).toBeUndefined();
    expect(nhai.props.filter((p) => p.f === 'p/cot_bang')).toHaveLength(4);
    expect(nhai.props.filter((p) => p.f === 'p/cot_bang').every((p) => p.r > 0)).toBe(true);
    expect(nhai.npcs).toEqual([]);
    expect(nhai.folk).toEqual([]);
  });

  it('đủ mọi cụm cảnh bắt buộc theo bảng docs/30 và không dùng Khách áo tím n/14', () => {
    const count = (z: Zone, ...fs: string[]) => z.props.filter((p) => fs.includes(p.f)).length;

    const thon = BANG_THIEN_ZONES.bt_thon;
    expect(count(thon, 'p/thall')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vbanner')).toBeGreaterThanOrEqual(4);
    expect(count(thon, 'p/vlantern')).toBeGreaterThanOrEqual(8);
    expect(count(thon, 'p/tfood', 'p/tfish', 'p/tcloth', 'p/tawning')).toBeGreaterThanOrEqual(8);
    expect(count(thon, 'p/tteahouse')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vtable')).toBeGreaterThanOrEqual(4);
    expect(count(thon, 'p/vbench')).toBeGreaterThanOrEqual(7);
    expect(count(thon, 'p/tsmith')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vdummy')).toBeGreaterThanOrEqual(2);
    expect(count(thon, 'p/tstage')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vdrum')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/tbarn')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vmill')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vhay')).toBeGreaterThanOrEqual(6);
    expect(count(thon, 'p/vfence')).toBeGreaterThanOrEqual(12);
    expect(count(thon, 'p/vdock')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vwall', 'p/twall')).toBeGreaterThanOrEqual(6);
    expect(count(thon, 'p/tlookout')).toBeGreaterThanOrEqual(2);
    expect(count(thon, 'p/fir', 'p/fir_nho', 'p/fir_to', 'p/pine', 'p/pine_nho')).toBeGreaterThanOrEqual(20);

    const nguyen = BANG_THIEN_ZONES.bt_nguyen;
    expect(count(nguyen, 'p/vtent')).toBeGreaterThanOrEqual(2);
    expect(count(nguyen, 'p/vcamp')).toBeGreaterThanOrEqual(1);
    expect(count(nguyen, 'p/ruins')).toBeGreaterThanOrEqual(2);
    expect(count(nguyen, 'p/column')).toBeGreaterThanOrEqual(3);
    expect(count(nguyen, 'p/grave')).toBeGreaterThanOrEqual(3);
    expect(count(nguyen, 'p/shrine')).toBeGreaterThanOrEqual(1);
    expect(count(nguyen, 'p/bones', 'p/skull')).toBeGreaterThanOrEqual(5);
    expect(count(nguyen, 'p/ttower')).toBeGreaterThanOrEqual(1);
    expect(count(nguyen, 'p/fir_to')).toBeGreaterThanOrEqual(10);
    expect(count(nguyen, 'p/fir_nho', 'p/pine_nho')).toBeGreaterThanOrEqual(15);
    expect(count(nguyen, 'p/bui_tuyet')).toBeGreaterThanOrEqual(8);
    expect(count(nguyen, 'p/fir', 'p/fir_to', 'p/fir_nho', 'p/pine', 'p/pine_nho')).toBeGreaterThanOrEqual(120);

    const dong = BANG_THIEN_ZONES.bt_dong;
    expect(count(dong, 'p/quartz')).toBeGreaterThanOrEqual(30);
    expect(count(dong, 'p/icicle', 'p/spike', 'p/cot_bang')).toBeGreaterThanOrEqual(20);
    expect(count(dong, 'p/mushroom', 'p/lingzhi', 'p/moss')).toBeGreaterThanOrEqual(20);
    expect(count(dong, 'p/column')).toBeGreaterThanOrEqual(10);
    expect(count(dong, 'p/xac_khoi')).toBeGreaterThanOrEqual(3);
    expect(count(dong, 'p/vtent')).toBeGreaterThanOrEqual(1);
    expect(count(dong, 'p/altar')).toBeGreaterThanOrEqual(2);
    expect(count(dong, 'p/vcart')).toBeGreaterThanOrEqual(2);
    expect(count(dong, 'p/copper')).toBeGreaterThanOrEqual(2);
    expect(count(dong, 'p/bones', 'p/skull')).toBeGreaterThanOrEqual(5);

    const nhai = BANG_THIEN_ZONES.bt_nhai;
    expect(count(nhai, 'p/steps')).toBeGreaterThanOrEqual(3);
    expect(count(nhai, 'p/statue')).toBeGreaterThanOrEqual(6);
    expect(count(nhai, 'p/vbanner')).toBeGreaterThanOrEqual(6);
    expect(count(nhai, 'p/cot_bang')).toBe(4);
    expect(count(nhai, 'p/bones', 'p/skull')).toBeGreaterThanOrEqual(8);

    // Không dùng Khách áo tím (n/14) trong đợt 2
    for (const id of BANG_THIEN_ZONE_IDS) {
      for (const fk of BANG_THIEN_ZONES[id].folk) {
        expect(fk.art, `${id} không dùng n/14`).not.toBe('n/14');
        expect(ATLAS[fk.art], `${id} folk ${fk.art} có trong atlas`).toBeDefined();
      }
    }
  });

  it('tên và hình 7 nhân vật có tên của Băng Thiên khớp docs/09 từng chữ', () => {
    // các đại lục khác (T24), thành lớn (T35) kiểm ở dai-luc.test.ts
    const here = Object.values(NPCS).filter((n) => BANG_THIEN_ZONES[n.zone] && !BANG_THIEN_ZONES[n.zone].city);
    expect(here.map((n) => n.id).sort()).toEqual([
      'bachtocam',
      'hanbatung',
      'thachdainguu',
      'thienvanbao',
      'tieutuyet',
      'tieuve',
      'tomacthu',
    ]);
    expect(NPCS.hanbatung).toMatchObject({ name: 'Hàn Bá Tùng', role: 'Trưởng thôn', art: 'n/0' });
    expect(NPCS.thachdainguu).toMatchObject({ name: 'Thạch Đại Ngưu', role: 'Thợ rèn', art: 'n/1' });
    expect(NPCS.bachtocam).toMatchObject({ name: 'Bạch Tố Cầm', role: 'Thầy thuốc', art: 'n/4' });
    expect(NPCS.tieutuyet).toMatchObject({ name: 'Tiểu Tuyết', role: 'Cháu gái trưởng thôn', art: 'n/9' });
    expect(NPCS.tieuve).toMatchObject({ name: 'Tiêu Vệ', role: 'Lính tuần của Băng Huyền Đế Quốc', art: 'n/13' });
    expect(NPCS.tomacthu).toMatchObject({ name: 'Tô Mặc Thư', role: 'Giữ Tàng Kinh Các', art: 'n/5' });
    expect(NPCS.thienvanbao).toMatchObject({ name: 'Thiên Vạn Bảo', role: 'Các chủ Đa Bảo Các', art: 'n/16' });
    for (const profile of Object.values(NPCS)) {
      expect(ATLAS[profile.art], profile.art).toBeDefined();
    }
    for (const id of BANG_THIEN_ZONE_IDS) {
      for (const npc of BANG_THIEN_ZONES[id].npcs) {
        const ref = NPCS[npc.id];
        expect(ref, `NPC ${npc.id}`).toBeDefined();
        expect(npc.name).toBe(ref.name);
        expect(npc.role).toBe(ref.role);
      }
    }
  });
});

describe('T20 đợt 2 bổ sung: sầm uất thôn, ngõ >= 44, không khoảng trống > 200, chống đè vật và lối đi', () => {
  it('sầm uất: đứng bất kỳ đâu trong vùng an toàn thôn (1920x1080 mức vừa) đều thấy >= 4 nhà và >= 6 người', () => {
    const thon = BANG_THIEN_ZONES.bt_thon;
    const safe = thon.safe!;
    const wet = makeWetCheck(thon);
    const halfW = 300;
    const halfH = 168.75;
    const houses = thon.props.filter((p) => HOUSE_FRAMES.has(p.f));
    const people = [
      ...thon.npcs.map((n) => ({ x: n.x, y: n.y })),
      ...thon.folk.filter((f) => f.kind !== 'thu').map((f) => ({ x: f.path[0][0], y: f.path[0][1] })),
    ];

    let checked = 0;
    let minH = Infinity;
    let minP = Infinity;
    for (let y = safe.y - safe.r; y <= safe.y + safe.r; y += 20) {
      for (let x = safe.x - safe.r; x <= safe.x + safe.r; x += 20) {
        if (Math.hypot(x - safe.x, y - safe.y) > safe.r) continue;
        if (x < 45 || x > thon.w - 45 || y < 70 || y > thon.h - 40) continue;
        if (wet(x, y)) continue;
        checked++;
        const cx = Math.max(halfW - PAD_X / UNIT, Math.min(thon.w + PAD_X / UNIT - halfW, x));
        const cy = Math.max(halfH - PAD_Y / UNIT, Math.min(thon.h + PAD_Y / UNIT - halfH, y));
        let vh = 0;
        for (const h of houses) {
          if (Math.abs(h.x - cx) <= halfW + 25 && Math.abs(h.y - cy) <= halfH + 30) vh++;
        }
        let vp = 0;
        for (const p of people) {
          if (Math.abs(p.x - cx) <= halfW + 10 && Math.abs(p.y - cy) <= halfH + 10) vp++;
        }
        if (vh < minH) minH = vh;
        if (vp < minP) minP = vp;
        expect(vh, `tại (${x},${y}) phải thấy >= 4 nhà`).toBeGreaterThanOrEqual(4);
        expect(vp, `tại (${x},${y}) phải thấy >= 6 người`).toBeGreaterThanOrEqual(6);
      }
    }
    expect(checked).toBeGreaterThan(800);
    expect(minH).toBeGreaterThanOrEqual(4);
    expect(minP).toBeGreaterThanOrEqual(6);
  });

  it('Tuyết Nguyên không còn khoảng trống nào rộng quá 200 đơn vị (trừ hồ, cầu, bãi quái)', () => {
    const z = BANG_THIEN_ZONES.bt_nguyen;
    const wet = makeWetCheck(z);
    const onBridge = (x: number, y: number) =>
      (z.bridges ?? []).some((br) => x >= br.x0 - 14 && x <= br.x1 + 14 && Math.abs(y - br.y) <= br.r + 14);
    let maxDist = 0;
    for (let y = 75; y <= 1000; y += 20) {
      for (let x = 55; x <= 1305; x += 20) {
        if (wet(x, y) || onBridge(x, y)) continue;
        if (z.packs.some((pk) => Math.hypot(x - pk.x, y - pk.y) <= pk.r + 16)) continue;
        let nearest = Infinity;
        for (const p of z.props) {
          const d = Math.hypot(x - p.x, y - p.y);
          if (d < nearest) nearest = d;
        }
        if (nearest > maxDist) maxDist = nearest;
      }
    }
    expect(maxDist * 2, 'đường kính khoảng trống lớn nhất trên Tuyết Nguyên <= 200').toBeLessThanOrEqual(200);
  });

  it('không vật nào đè lên vật khác; lối đi chính giữa các cổng rộng >= 60 không vật cản', () => {
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      for (let i = 0; i < z.props.length; i++) {
        for (let j = i + 1; j < z.props.length; j++) {
          const a = z.props[i];
          const b = z.props[j];
          if (a.f === 'p/vwall' && b.f === 'p/vwall' && Math.abs(a.x - b.x) < 4 && Math.abs(a.y - b.y) >= 24) continue;
          if (a.f === 'p/twall' && b.f === 'p/twall' && Math.abs(a.x - b.x) < 4 && Math.abs(a.y - b.y) >= 36) continue;
          if (a.f === 'p/vfence' && b.f === 'p/vfence' && Math.abs(a.y - b.y) < 4 && Math.abs(a.x - b.x) >= 26) continue;
          let minD = footRadius(a.f) + footRadius(b.f) - 4;
          if (a.f === 'p/steps' || b.f === 'p/steps') minD = 12;
          if ((a.f === 'p/vtable' && b.f === 'p/vbench') || (a.f === 'p/vbench' && b.f === 'p/vtable')) minD = 12;
          if (
            (a.f === 'p/vlantern' || b.f === 'p/vlantern' || a.f === 'p/vbanner' || b.f === 'p/vbanner') &&
            (a.f.startsWith('p/t') || b.f.startsWith('p/t'))
          ) {
            minD = Math.max(minD - 6, 18);
          }
          const d = Math.hypot(a.x - b.x, (a.y - b.y) * 1.15);
          expect(d, `${id}: ${a.f}(${a.x},${a.y}) đè ${b.f}(${b.x},${b.y})`).toBeGreaterThanOrEqual(minD);
        }
      }

      // Kiểm lối đi chính rộng >= 60 (bán kính 30 từ tim đường) không có vật cản r > 0 (kể cả sau buildMap)
      buildMap(z);
      expect(world.grid, `${id} có lưới ô không gian`).toBeDefined();
      const totalGridProps = world.grid!.props.reduce((s, cell) => s + cell.length, 0);
      expect(totalGridProps, `${id} lưới ô đủ mọi props`).toBe(world.props.length);

      const checkCorridor = (x0: number, y0: number, x1: number, y1: number) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const l2 = dx * dx + dy * dy + 1e-9;
        for (const pr of world.props) {
          if (!pr.r) continue;
          const t = Math.max(0, Math.min(1, ((pr.x - x0) * dx + (pr.y - y0) * dy) / l2));
          const d = Math.hypot(pr.x - (x0 + t * dx), pr.y - (y0 + t * dy));
          expect(d - pr.r, `${id}: vật cản ${pr.f}(${pr.x},${pr.y}) chắn lối đi`).toBeGreaterThanOrEqual(30);
        }
      };
      if (id === 'bt_thon') {
        checkCorridor(640, 530, 1275, 530);
      } else if (id === 'bt_nguyen') {
        checkCorridor(85, 530, 1275, 530);
      } else if (id === 'bt_dong') {
        checkCorridor(85, 410, 1275, 410);
      } else if (id === 'bt_nhai') {
        checkCorridor(550, 825, 550, 560);
      }
    }
  });

  it('mức vừa 1920x1080: đứng bất kỳ đâu đi tới được (trừ mặt hồ/vực) đều thấy >= 6 vật', () => {
    const halfW = 300;
    const halfH = 168.75;
    const step = 20;
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      const wet = makeWetCheck(z);
      const startKey = `${Math.floor(z.spawn.x / step)},${Math.floor(z.spawn.y / step)}`;
      const seen = new Set<string>([startKey]);
      const q: [number, number][] = [[Math.floor(z.spawn.x / step), Math.floor(z.spawn.y / step)]];
      while (q.length > 0) {
        const [gx, gy] = q.pop()!;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = gx + dx;
          const ny = gy + dy;
          const k = `${nx},${ny}`;
          if (seen.has(k)) continue;
          const px = nx * step + step / 2;
          const py = ny * step + step / 2;
          if (px < 45 || px > z.w - 45 || py < 70 || py > z.h - 40) continue;
          if (wet(px, py)) continue;
          seen.add(k);
          q.push([nx, ny]);
        }
      }
      let minVis = Infinity;
      for (const k of seen) {
        const [gx, gy] = k.split(',').map(Number);
        const x = gx * step + step / 2;
        const y = gy * step + step / 2;
        const cx = Math.max(halfW - PAD_X / UNIT, Math.min(z.w + PAD_X / UNIT - halfW, x));
        const cy = Math.max(halfH - PAD_Y / UNIT, Math.min(z.h + PAD_Y / UNIT - halfH, y));
        let vis = 0;
        for (const pr of z.props) {
          if (Math.abs(pr.x - cx) <= halfW + 15 && Math.abs(pr.y - cy) <= halfH + 15) vis++;
        }
        if (vis < minVis) minVis = vis;
      }
      expect(minVis, `${id} mật độ tối thiểu`).toBeGreaterThanOrEqual(6);
    }
  });

  it('ngõ vào cả 3 xóm của thôn rộng >= 44 đơn vị (BFS bán kính 22 tới được lõi cả ba xóm)', () => {
    const thon = BANG_THIEN_ZONES.bt_thon;
    const wet = makeWetCheck(thon);
    const obs = thon.props.filter((p) => p.r >= 24);
    const step = 12;
    const clear22 = (x: number, y: number) => {
      if (x < 45 || x > thon.w - 45 || y < 70 || y > thon.h - 40) return false;
      if (wet(x, y)) return false;
      for (const o of obs) {
        if (Math.hypot(x - o.x, (y - o.y) * 1.35) < o.r + 22) return false;
      }
      return true;
    };
    const sx = Math.round(thon.spawn.x / step);
    const sy = Math.round(thon.spawn.y / step);
    const seen = new Set<string>([`${sx},${sy}`]);
    const q: [number, number][] = [[sx, sy]];
    while (q.length > 0) {
      const [gx, gy] = q.pop()!;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = gx + dx;
        const ny = gy + dy;
        const k = `${nx},${ny}`;
        if (seen.has(k)) continue;
        if (!clear22(nx * step, ny * step)) continue;
        seen.add(k);
        q.push([nx, ny]);
      }
    }
    const targets: [string, number, number][] = [
      ['Xóm Bắc', 555, 210],
      ['Xóm Tây', 320, 415],
      ['Xóm Đông Nam', 845, 835],
    ];
    for (const [label, tx, ty] of targets) {
      let ok = false;
      for (const k of seen) {
        const [gx, gy] = k.split(',').map(Number);
        if (Math.hypot(gx * step - tx, gy * step - ty) <= 24) {
          ok = true;
          break;
        }
      }
      expect(ok, `ngõ rộng >= 44 dẫn tới ${label} (${tx},${ty})`).toBe(true);
    }
  });

  it('đường đi của dân làng và thú không cắt qua nhà hay nước', () => {
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      const wet = makeWetCheck(z);
      const houses = z.props.filter((p) => p.r >= 24);
      for (let idx = 0; idx < z.folk.length; idx++) {
        const fk = z.folk[idx];
        const pts = fk.path;
        expect(pts.length).toBeGreaterThanOrEqual(1);
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i];
          const [x1, y1] = pts.length > 1 ? pts[(i + 1) % pts.length] : [x0, y0];
          const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            expect(wet(px, py), `${id} folk[${idx}] bước xuống nước tại (${px.toFixed(0)},${py.toFixed(0)})`).toBe(false);
            for (const h of houses) {
              const d = Math.hypot(px - h.x, (py - h.y) * 1.35);
              expect(d, `${id} folk[${idx}] cắt qua nhà ${h.f}`).toBeGreaterThanOrEqual(h.r + 3);
            }
          }
        }
      }
    }
  });
});

describe('T20 đợt 2 bổ sung: bản lưu cũ rơi xuống vực Bạch Hổ Nhai và cờ tắt rồng/khí tức', () => {
  it('bản lưu cũ ở Bạch Hổ Nhai có tọa độ rơi xuống vực thì tự đưa về đầu đường (spawn)', () => {
    WATER_MASK.bt_nhai = new Uint8Array(readFileSync(join(ROOT, 'public/assets/nen/bt_nhai.nuoc.bin')));
    open({ reg: 'tuyet' }, 'world', 43);
    const nhai = BANG_THIEN_ZONES.bt_nhai;
    // Tọa độ cũ (180, 220) nằm ngoài mỏm đá, rơi xuống vực
    enterZone('bt_nhai', null, '', { x: 180, y: 220 });
    expect(world.zone?.id).toBe('bt_nhai');
    expect(game.p.x).toBe(nhai.spawn.x);
    expect(game.p.y).toBe(nhai.spawn.y);
    // Tọa độ trong sân đấu (550, 420) vẫn giữ nguyên
    enterZone('bt_nhai', null, '', { x: 550, y: 420 });
    expect(game.p.x).toBe(550);
    expect(game.p.y).toBe(420);
  });

  it('Cài đặt chọn khí tức Tắt: aura.ts không vẽ gì ở mọi chế độ kể cả menu và lúc ra chiêu (T37)', () => {
    opts.khi = 'tat';
    let gfxCalls = 0;
    const origI = gfx.I;
    const origRing = gfx.ring;
    const origLight = gfx.light;
    const origGlow = gfx.glow;
    const origLine = gfx.line;
    gfx.I = (() => {
      gfxCalls++;
      return null;
    }) as typeof gfx.I;
    gfx.ring = () => {
      gfxCalls++;
    };
    gfx.light = () => {
      gfxCalls++;
    };
    gfx.glow = () => {
      gfxCalls++;
    };
    gfx.line = () => {
      gfxCalls++;
    };
    try {
      for (const mode of ['menu', 'train', 'fight', 'world'] as const) {
        open({ reg: 'tuyet', root: ['hoa', 'loi', 'bang'] }, mode, 45);
        game.t = 5;
        game.casts = 3;
        game.dmgLog.push([4.8, 100]);
        const beforeSprites = spriteCount;
        const beforeLights = lightCount;
        // Nếu aura.ts gọi drawSprite khi scene = null thì sẽ ném lỗi ngay; cờ tắt phải return trước khi đụng render
        expect(() => drawAura(game.p)).not.toThrow();
        expect(spriteCount).toBe(beforeSprites);
        expect(lightCount).toBe(beforeLights);
        expect(gfxCalls).toBe(0);
      }
    } finally {
      opts.khi = 'gon';
      gfx.I = origI;
      gfx.ring = origRing;
      gfx.light = origLight;
      gfx.glow = origGlow;
      gfx.line = origLine;
    }
  });
});

describe('T20 đợt 2: tốc độ dân/trẻ/thú, thú shy 90 bỏ chạy 20s và chấm bản đồ dùng vị trí thật', () => {
  it('dân đi 22, trẻ 55, thú 30; thú shy 90 bỏ chạy khi người chơi lại gần và quay về sau 20 giây; bản đồ lấy vị trí thật', () => {
    expect(FOLK_SPEED).toEqual({ dan: 22, tre: 55, thu: 30 });
    open({ reg: 'tuyet' }, 'world', 41);
    const thon = BANG_THIEN_ZONES.bt_thon;
    resetFolkRuntime();
    syncZoneFolk(thon);

    for (let i = 0; i < 240; i++) {
      stepFolkAgents(1 / 60, 640, 555);
    }
    const live = getFolkLivePositions('bt_thon')!;
    expect(live).not.toBeNull();
    const movingIdx = thon.folk.findIndex((f) => f.kind === 'tre' && f.path.length >= 2);
    expect(movingIdx).toBeGreaterThanOrEqual(0);
    const p0 = thon.folk[movingIdx].path[0];
    const movedDist = Math.hypot(live[movingIdx].x - p0[0], live[movingIdx].y - p0[1]);
    expect(movedDist, 'trẻ con chạy quanh giếng phải rời khỏi path[0]').toBeGreaterThan(5);

    const fakeCtx = {
      font: '',
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineJoin: 'round',
      textAlign: 'left',
      textBaseline: 'middle',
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
        return { width: t.length * 7 };
      },
    } as unknown as CanvasRenderingContext2D;
    const dots = drawMapDots(fakeCtx, thon, { toX: (x) => x, toY: (y) => y, cw: thon.w, ch: thon.h });
    const childDot = dots.find((d) => d.kind === 'folk' && d.id === `folk_${movingIdx}`)!;
    expect(childDot).toBeDefined();
    expect(Math.hypot(childDot.x - live[movingIdx].x, childDot.y - live[movingIdx].y)).toBeLessThan(0.01);
    expect(Math.hypot(childDot.x - p0[0], childDot.y - p0[1])).toBeGreaterThan(5);

    const shyIdx = thon.folk.findIndex((f) => (f.shy ?? 0) === 90);
    expect(shyIdx).toBeGreaterThanOrEqual(0);
    const beforeX = live[shyIdx].x;
    const beforeY = live[shyIdx].y;
    for (let i = 0; i < 90; i++) {
      stepFolkAgents(1 / 60, beforeX + 20, beforeY);
    }
    const fledDist = Math.hypot(live[shyIdx].x - (beforeX + 20), live[shyIdx].y - beforeY);
    expect(fledDist, 'thú shy 90 phải chạy ra xa người chơi').toBeGreaterThan(80);
    const home = thon.folk[shyIdx].path[0];
    for (let i = 0; i < 60 * 16; i++) {
      stepFolkAgents(1 / 60, 1200, 120);
    }
    expect(Math.hypot(live[shyIdx].x - home[0], live[shyIdx].y - home[1]), 'chưa qua 20 giây chưa quay về').toBeGreaterThan(80);
    for (let i = 0; i < 60 * 14; i++) {
      stepFolkAgents(1 / 60, 1200, 120);
    }
    expect(Math.hypot(live[shyIdx].x - home[0], live[shyIdx].y - home[1]), 'thú quay về sau 20 giây').toBeLessThan(45);
    resetFolkRuntime();
  });
});
