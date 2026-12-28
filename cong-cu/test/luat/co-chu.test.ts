// T118: chữ vẽ trong cảnh trên điện thoại nhỏ hơn máy tính, số bạo kích có trần.
import { afterEach, describe, expect, it, vi } from 'vitest';

async function nap(nho: boolean) {
  vi.resetModules();
  vi.stubGlobal('matchMedia', () => ({ matches: nho }));
  return import('../../../src/render/co-chu');
}
afterEach(() => vi.unstubAllGlobals());

describe('cỡ chữ trong cảnh', () => {
  it('máy tính giữ cỡ cũ, điện thoại nhỏ hơn và số lớn mấy cũng không quá 13', async () => {
    const may = await nap(false);
    expect([may.heTen(), may.coSo(1), may.coSo(2)]).toEqual([1, 16, 32]);
    const dt = await nap(true);
    expect(dt.heTen()).toBeLessThan(0.8);
    expect(dt.coSo(1)).toBeLessThan(11);
    for (const z of [1.6, 2, 3, 6]) expect(dt.coSo(z)).toBeLessThanOrEqual(13);
    expect(dt.coSo(1.6)).toBeGreaterThan(dt.coSo(1));
  });
});
