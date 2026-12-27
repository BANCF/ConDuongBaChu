// Tranh động của chiêu thức (T89, docs/107) và khí tượng ngồi thiền (T101, docs/108): cắt ô đúng trong tấm, linh căn nào cũng có tranh cho mọi việc.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { game } from '../../../src/core/state';
import { ELEMENTS } from '../../../src/data/elements';
import { DANG } from '../../../src/data/nguoi-net';
import { TRANH_DONG } from '../../../src/data/tranh-dong';
import { chonTranh, tamCuaHe, type ViecTranh } from '../../../src/render/net/tranh';
import { choDai, soDai } from '../../../src/render/thien-khi';
import { tuThe } from '../../../src/render/ve-nguoi';
import type { Hero } from '../../../src/types';
import { open } from '../san';

const VIEC: ViecTranh[] = ['no', 'cot', 'dan'];

describe('tranh động của chiêu (T89)', () => {
  it('tấm nào cũng có file, đúng cỡ đã ghi và mọi ô nằm gọn trong tấm', () => {
    for (const [ten, t] of Object.entries(TRANH_DONG)) {
      const f = `public/assets/hinh/tranh/${ten}.webp`;
      expect(existsSync(f), f).toBe(true);
      const b = readFileSync(f);
      // khung VP8X ghi bề rộng và cao trừ 1, mỗi số ba byte
      expect(b.toString('latin1', 12, 16), f).toBe('VP8X');
      expect([b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1], f).toEqual([t.w, t.h]);
      for (const [canh, [x, y, w, h, cot, so, goc]] of Object.entries(t.canh)) {
        expect(x + w * Math.min(cot, so), `${ten}.${canh}`).toBeLessThanOrEqual(t.w);
        expect(y + h * Math.ceil(so / cot), `${ten}.${canh}`).toBeLessThanOrEqual(t.h);
        expect(so).toBeGreaterThanOrEqual(8);
        expect(goc).toBeGreaterThan(0);
        expect(goc).toBeLessThanOrEqual(1);
      }
    }
  });

  it('linh căn nào, biến thể nào, nhịp nhỏ hay lớn cũng chọn ra một cảnh có thật', () => {
    for (const el of [...Object.keys(ELEMENTS), '#ffcf5a', undefined]) {
      for (const viec of VIEC) {
        for (const lon of [false, true]) {
          for (let bt = 0; bt < 10; bt++) {
            const q = chonTranh(viec, el, bt, lon);
            expect(TRANH_DONG[q.tam]?.canh[q.canh], `${el} ${viec} ${bt}`).toBeDefined();
          }
        }
      }
    }
  });

  it('tấm nạp trước của một linh căn đủ để vẽ mọi việc của linh căn đó', () => {
    for (const el of Object.keys(ELEMENTS)) {
      const co = new Set(['chung', ...tamCuaHe(el)]);
      for (const viec of VIEC) {
        expect(co.has(chonTranh(viec, el, 0, true).tam), `${el} ${viec}`).toBe(true);
      }
    }
  });

  it('cả bộ tranh nhẹ dưới 2,6 MB', () => {
    const tong = Object.keys(TRANH_DONG).reduce((s, t) => s + statSync(`public/assets/hinh/tranh/${t}.webp`).size, 0);
    expect(tong).toBeLessThan(2.6e6);
  });

  it('trong game có dòng ghi công theo giấy phép', () => {
    for (const f of ['index.html', 'trang-chu.html']) {
      expect(readFileSync(f, 'utf8'), f).toContain('VFX: KanaWorks_AI (@KanaWorks_AI)');
    }
  });
});

describe('khí tượng ngồi thiền (T101)', () => {
  it('chỗ linh khí càng đậm càng nhiều dải, chế độ nhẹ bớt một nửa', () => {
    expect(soDai(2, false)).toBeGreaterThan(soDai(1, false));
    expect(soDai(1, false)).toBeGreaterThan(soDai(0.5, false));
    expect(soDai(1, true)).toBeLessThan(soDai(1, false));
    expect(soDai(99, false)).toBeLessThanOrEqual(11);
    // T109: cảnh giới càng cao dải càng dày, vẫn có trần
    expect(soDai(1, false, 8)).toBeGreaterThan(soDai(1, false, 1));
    expect(soDai(99, false, 8)).toBeLessThanOrEqual(14);
  });

  it('dải nào cũng đi vào gần đan điền, mỗi bước gần hơn bước trước', () => {
    for (let i = 0; i < 8; i++) {
      let xa = Infinity;
      for (let u = 0; u <= 1.0001; u += 0.1) {
        const [x, y] = choDai(i, 8, Math.min(1, u));
        const r = Math.hypot(x, y / 0.62);
        if (u > 0.2) {
          expect(r).toBeLessThan(xa);
        }
        xa = r;
      }
      expect(xa).toBeLessThan(1);
    }
  });
});

describe('dáng ngồi thiền (T101)', () => {
  const nguoi = { flash: 0, castT: 0, moving: false, dead: false } as unknown as Hero;
  const huong = { r: 0, fx: false, i: 0 } as Parameters<typeof tuThe>[1];

  it('đang thiền thì xếp bằng và nhấc khỏi đất, thôi thiền thì đứng dậy', () => {
    open({});
    expect(tuThe(nguoi, huong, true)).toMatchObject({ i: DANG.ngoi, r: 0 });
    expect(tuThe(nguoi, huong, true).z).toBeGreaterThan(2);
    expect(tuThe(nguoi, huong).i).toBe(DANG.dung);
  });

  it('trúng đòn hay gục thì không còn dáng ngồi', () => {
    expect(tuThe({ ...nguoi, flash: 0.2 } as Hero, huong, true).i).toBe(DANG.dung);
  });
});
