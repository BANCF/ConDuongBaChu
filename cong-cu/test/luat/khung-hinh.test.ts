// Luật T69: khung hình gần hơn khi vẽ nét thật, và một lỗi trong khung hình không làm đứng cả game.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chayAn } from '../../../src/net/report';
import { computeZoomOptions, resolveZoom, zoomDienThoai, zoomVuaNet } from '../../../src/render/view';

describe('T69: mức Vừa khi vẽ nét thật', () => {
  it('màn to thì nhân vật to theo, laptop 1366 giữ như cũ', () => {
    expect(zoomVuaNet(1366, 768, false)).toBe(2);
    expect(zoomVuaNet(1920, 1080, false)).toBe(2.5);
    expect(zoomVuaNet(2560, 1440, false)).toBe(3.5);
  });
  it('nhân vật (49 điểm ở mức 1) cao từ 1/10 tới 1/6 màn hình ở mọi cỡ thường gặp', () => {
    for (const [w, h] of [
      [1280, 720],
      [1366, 768],
      [1600, 900],
      [1920, 1080],
      [2560, 1440],
      [3440, 1440],
      [3840, 2160],
    ]) {
      const cao = (49 * zoomVuaNet(w, h, false)) / h;
      expect(cao, `${w}x${h}`).toBeGreaterThan(0.1);
      expect(cao, `${w}x${h}`).toBeLessThan(1 / 6);
    }
  });
  it('ba mức vẫn xếp Gần, Vừa, Xa; máy vẽ hình điểm ảnh thì không đổi gì', () => {
    const net = computeZoomOptions(1920, 1080, false, 2560, 2048, true).map((o) => [o.level, o.zoom]);
    expect(net).toEqual([
      ['gan', 3],
      ['vua', 2.5],
      ['xa', 1],
    ]);
    expect(resolveZoom(1920, 1080, false, 'vua', 2560, 2048, true).zoom).toBe(2.5);
    expect(resolveZoom(1920, 1080, false, 'vua', 2560, 2048).zoom).toBe(2);
  });
});

describe('T114: điện thoại cố định mức Xa', () => {
  it('người cao từ 1/16 tới 1/10 cạnh ngắn, xa hơn mức Vừa cũ, ở mọi cỡ máy thường gặp', () => {
    for (const [w, h] of [
      [2532, 1170],
      [2400, 1080],
      [2340, 1080],
      [1600, 720],
      [3088, 1440],
      [2048, 1536],
    ]) {
      const xa = zoomDienThoai(w, h, false, 2560, 2048, true);
      expect(xa.level).toBe('xa');
      expect((49 * xa.zoom) / h, `${w}x${h}`).toBeGreaterThan(1 / 17);
      expect((49 * xa.zoom) / h, `${w}x${h}`).toBeLessThan(1 / 10);
      expect(xa.zoom, `${w}x${h}`).toBeLessThan(resolveZoom(w, h, false, 'vua', 2560, 2048, true).zoom);
      expect(Math.ceil(w / xa.zoom)).toBeLessThanOrEqual(2560);
    }
  });
  it('vẽ hình điểm ảnh thì vẫn phóng số nguyên lần', () => {
    expect(zoomDienThoai(2400, 1080, false, 2560, 2048).zoom).toBe(2);
    expect(zoomDienThoai(1170, 2532, true, 2560, 2048).zoom).toBe(2);
  });
});

describe('T69: một lỗi vẽ không làm đứng game', () => {
  afterEach(() => vi.useRealTimers());
  it('nhịp hỏng thì nhịp sau vẫn chạy, lỗi vẫn được báo nhưng không dồn dập', () => {
    vi.useFakeTimers();
    let chay = 0;
    for (let i = 0; i < 30; i++) {
      chayAn(() => {
        chay++;
        throw new Error('thử');
      });
    }
    chayAn(() => chay++);
    expect(chay).toBe(31);
    expect(vi.getTimerCount()).toBe(1);
    expect(() => vi.runAllTimers()).toThrow('thử');
  });
});
