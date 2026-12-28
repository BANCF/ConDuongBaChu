// Luật T68 (docs/74): tấm nền nào cũng có bảng màu để phủ vân, tấm vân đúng cỡ và nhẹ; đứng giữa hai cổng không nạp khu kề bên lặp mãi.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { on } from '../../../src/core/events';
import { enterZone, PREFETCH_R, stepPacks } from '../../../src/core/packs';
import { game } from '../../../src/core/state';
import { world } from '../../../src/core/world';
import { MAU_NEN } from '../../../src/data/chat-dat';
import { SAN_DA } from '../../../src/data/san-da';
import { ROOT, open } from '../san';

const TS = join(ROOT, 'public/assets');

describe('vân mặt đất (T68)', () => {
  it('mỗi tấm nền trong nen/ có đủ bảng màu mặt đất, đường và đá', () => {
    const thieu: string[] = [];
    for (const f of readdirSync(join(TS, 'nen')).filter((n) => n.endsWith('.webp'))) {
      const m = MAU_NEN[f.replace('.webp', '')];
      if (!m || !m.g.length || !m.d.length || !m.s.length) {
        thieu.push(f);
      }
    }
    // hai đài trời không có mặt đất để phủ
    expect(thieu.filter((f) => !/^van_(kiep|tam)\./.test(f))).toEqual([]);
  });

  it('bảng màu không có khu lạ', () => {
    for (const k of Object.keys(MAU_NEN)) {
      expect(existsSync(join(TS, 'nen', `${k}.webp`)), k).toBe(true);
    }
  });

  it('tấm vân có tám ô 512 điểm, dưới 150 KB', () => {
    const f = join(TS, 'hinh/chat-dat.webp');
    const b = readFileSync(f);
    // VP8: bề ngang và cao là hai số 14 bit sau mã khởi đầu
    expect(b.toString('latin1', 12, 16)).toBe('VP8 ');
    expect([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]).toEqual([512 * 8, 512]);
    expect(statSync(f).size).toBeLessThan(150 * 1024);
  });
});

describe('sân lát đá (T77)', () => {
  it('danh sách khớp với mặt nạ trong nen/da/, khu nào cũng có tấm nền; cả bộ dưới 60 KB', () => {
    const co = readdirSync(join(TS, 'nen/da')).map((f) => f.replace('.webp', ''));
    expect([...SAN_DA].sort()).toEqual(co.sort());
    let nang = 0;
    for (const k of SAN_DA) {
      expect(existsSync(join(TS, 'nen', `${k}.webp`)), k).toBe(true);
      nang += statSync(join(TS, 'nen/da', `${k}.webp`)).size;
    }
    expect(nang).toBeLessThan(60 * 1024);
  });
});

describe('nạp trước khu kề bên', () => {
  it('đứng giữa hai cổng cùng gần thì chỉ báo nạp một lần, không đổi qua đổi lại mỗi khung', () => {
    open({ reg: 'tuyet' }, 'world', 7);
    enterZone('bt_nguyen', null, '');
    const z = world.zone!;
    const goc = z.gates.map((g) => [g.x, g.y]);
    let lan = 0;
    on('prefetch', () => lan++);
    try {
      game.p.x = 900;
      game.p.y = 900;
      // các cổng khác đưa ra xa, kéo hai cổng về hai bên, đều trong tầm nạp trước và ngoài vòng bước qua
      z.gates.forEach((g) => ([g.x, g.y] = [90, 90]));
      [z.gates[0].x, z.gates[0].y] = [900 - PREFETCH_R / 2, 900];
      [z.gates[1].x, z.gates[1].y] = [900 + PREFETCH_R / 2 + 1, 900];
      for (let i = 0; i < 60; i++) {
        stepPacks(1 / 60);
      }
      expect(lan).toBe(1);
      expect(game.prefetchZone).toBe(z.gates[0].to);
      game.p.x += 40;
      stepPacks(1 / 60);
      expect(lan).toBe(2);
      expect(game.prefetchZone).toBe(z.gates[1].to);
    } finally {
      z.gates.forEach((g, i) => ([g.x, g.y] = goc[i]));
    }
  });
});
