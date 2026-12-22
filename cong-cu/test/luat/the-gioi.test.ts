// Luật dữ liệu thế giới (khu, cổng, bãi quái, ảnh nền, mặt nạ nước): docs/23 và docs/24.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from '../../../src/data/the-gioi/bang-thien/khu';
import { PAD_X, PAD_Y, UNIT, toPxX, toPxY, worldPxH, worldPxW } from '../../../src/render/view';
import type { Zone } from '../../../src/types';
import { ROOT } from '../san';

const ZONES: Record<string, Zone> = BANG_THIEN_ZONES;
const ZONE_LIST = BANG_THIEN_ZONE_IDS.map((id) => ZONES[id]);

function readPngSize(rel: string): [number, number] {
  const buf = readFileSync(join(ROOT, 'public/assets/nen', rel));
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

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

describe('thế giới Băng Thiên', () => {
  it('đủ bốn khu theo bảng docs/24', () => {
    expect(BANG_THIEN_ZONE_IDS).toEqual(['bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai']);
    for (const z of ZONE_LIST) {
      expect(z.region).toBe('tuyet');
      expect(z.w).toBeGreaterThan(0);
      expect(z.h).toBeGreaterThan(0);
    }
    expect(ZONES.bt_thon.safe?.r).toBe(330);
    expect(ZONES.bt_thon.packs).toHaveLength(1);
    expect(ZONES.bt_thon.packs[0]).toMatchObject({ k: 'da', n: 3, scale: 0.5 });
    expect(ZONES.bt_nguyen.packs).toHaveLength(7);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.k === 'da' && p.n === 5)).toHaveLength(4);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.k === 'truc' && p.n === 3)).toHaveLength(3);
    expect(ZONES.bt_dong.packs).toHaveLength(5);
    expect(ZONES.bt_dong.packs.every((p) => p.k === 'den' && p.n === 4)).toBe(true);
    expect(ZONES.bt_nhai.packs).toHaveLength(1);
    expect(ZONES.bt_nhai.packs[0]).toMatchObject({ k: 'boss', n: 1 });
  });

  it('mỗi cổng đều có cổng đối ứng và mọi khu tới được từ khu 1', () => {
    for (const z of ZONE_LIST) {
      for (const g of z.gates) {
        const dest = ZONES[g.to];
        expect(dest, `${z.id}.${g.id} -> ${g.to}`).toBeDefined();
        const back = dest.gates.find((o) => o.id === g.at);
        expect(back, `${z.id}.${g.id} cần cổng đối ứng ${g.to}.${g.at}`).toBeDefined();
        expect(back!.to, `${dest.id}.${back!.id}`).toBe(z.id);
        expect(back!.at, `${dest.id}.${back!.id}`).toBe(g.id);
      }
    }
    const visited = new Set<string>(['bt_thon']);
    const queue = ['bt_thon'];
    while (queue.length) {
      const id = queue.shift()!;
      for (const g of ZONES[id].gates) {
        if (!visited.has(g.to)) {
          visited.add(g.to);
          queue.push(g.to);
        }
      }
    }
    for (const id of BANG_THIEN_ZONE_IDS) expect(visited.has(id), `tới được ${id}`).toBe(true);
  });

  it('không có bãi quái trong 150 đơn vị quanh cổng hoặc chồng lên vùng an toàn', () => {
    for (const z of ZONE_LIST) {
      for (const pk of z.packs) {
        for (const g of z.gates) {
          const d = Math.hypot(pk.x - g.x, pk.y - g.y);
          expect(d - pk.r, `${z.id}: bãi ${pk.id} quá gần cổng ${g.id}`).toBeGreaterThanOrEqual(150);
        }
        if (z.safe) {
          const d = Math.hypot(pk.x - z.safe.x, pk.y - z.safe.y);
          expect(d - pk.r, `${z.id}: bãi ${pk.id} đè vùng an toàn`).toBeGreaterThanOrEqual(z.safe.r);
        }
      }
    }
  });

  it('cỡ ảnh nền và mặt nạ nước khớp cỡ khu cộng viền', () => {
    for (const z of ZONE_LIST) {
      const key = z.bg ?? z.id;
      const pngPath = join(ROOT, 'public/assets/nen', `${key}.png`);
      const binPath = join(ROOT, 'public/assets/nen', `${key}.nuoc.bin`);
      expect(existsSync(pngPath), pngPath).toBe(true);
      expect(existsSync(binPath), binPath).toBe(true);
      const [imgW, imgH] = readPngSize(`${key}.png`);
      const expW = Math.round(z.w * UNIT) + PAD_X * 2;
      const expH = Math.round(z.h * UNIT) + PAD_Y * 2;
      expect([imgW, imgH], `${z.id} (${key}.png)`).toEqual([expW, expH]);
      expect(imgW % 8, `${key}.png rộng chia hết cho 8`).toBe(0);
      expect(imgH % 8, `${key}.png cao chia hết cho 8`).toBe(0);
      const expectedBytes = Math.ceil(((imgW / 8) * (imgH / 8)) / 8);
      expect(readFileSync(binPath).length, `${key}.nuoc.bin`).toBe(expectedBytes);
    }
  });

  it('spawn, cổng, bãi quái và vật thể không nằm ngoài biên hay trên nước, ảnh vật có trong atlas', () => {
    for (const z of ZONE_LIST) {
      const wet = makeWetCheck(z);
      const inBounds = (x: number, y: number) => x >= 40 && x <= z.w - 40 && y >= 50 && y <= z.h - 40;
      expect(inBounds(z.spawn.x, z.spawn.y), `${z.id} spawn trong biên`).toBe(true);
      expect(wet(z.spawn.x, z.spawn.y), `${z.id} spawn trên nước`).toBe(false);

      for (const g of z.gates) {
        expect(inBounds(g.x, g.y), `${z.id} cổng ${g.id} trong biên`).toBe(true);
        expect(wet(g.x, g.y), `${z.id} cổng ${g.id} trên nước`).toBe(false);
      }
      for (const pk of z.packs) {
        expect(inBounds(pk.x, pk.y), `${z.id} bãi ${pk.id} trong biên`).toBe(true);
        expect(wet(pk.x, pk.y), `${z.id} bãi ${pk.id} trên nước`).toBe(false);
      }
      for (const pr of z.props) {
        expect(ATLAS[pr.f], `${z.id} khung hình ${pr.f}`).toBeDefined();
        expect(inBounds(pr.x, pr.y), `${z.id} vật ${pr.f} (${pr.x},${pr.y}) trong biên`).toBe(true);
        expect(wet(pr.x, pr.y), `${z.id} vật ${pr.f} (${pr.x},${pr.y}) trên nước`).toBe(false);
      }
    }
  });
});
