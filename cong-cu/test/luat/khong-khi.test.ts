// Bài kiểm luật cho lớp không khí cảnh vật (T67): gió cây cỏ, giới hạn sương, cấu hình không khí, fallback và không dùng rand().
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { setFxLite } from '../../../src/combat/vfx';
import { KieuDenLua, KieuHatTroi, conGio, gocLacCay, gocRungCo, net } from '../../../src/render/net';
import { taoCauHinhKhongKhi } from '../../../src/render/net/khong-khi';
import { CO_HOA_SPRITES } from '../../../src/render/net/canh-khong-khi';
import { ROOT } from '../san';

function walkTs(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...walkTs(full));
    } else if (name.endsWith('.ts')) {
      out.push(full);
    }
  }
  return out;
}

describe('lớp không khí cảnh vật (T67)', () => {
  it('cơn gió biến thiên mượt theo thời gian và bị kẹp an toàn trong [0.05, 1.85]', () => {
    const vals: number[] = [];
    for (let t = 0; t < 20; t += 0.5) {
      const g = conGio(t, 0.5);
      expect(g).toBeGreaterThanOrEqual(0.05);
      expect(g).toBeLessThanOrEqual(1.85);
      vals.push(g);
    }
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    expect(max - min).toBeGreaterThan(0.18);
  });

  it('cây lắc lệch pha theo vị trí và mạnh hơn khi cơn gió mạnh', () => {
    const a1 = gocLacCay(1.5, 120, 200, 0.2, 0.05);
    const a2 = gocLacCay(1.5, 290, 200, 0.2, 0.05);
    expect(a1).not.toBeCloseTo(a2, 4);

    let peakLow = 0;
    let peakHigh = 0;
    for (let t = 0; t < 10; t += 0.1) {
      peakLow = Math.max(peakLow, Math.abs(gocLacCay(t, 120, 200, 0.15, 0.05)));
      peakHigh = Math.max(peakHigh, Math.abs(gocLacCay(t, 120, 200, 1.4, 0.05)));
    }
    expect(peakHigh).toBeGreaterThan(peakLow * 1.8);
  });

  it('bụi cỏ và hoa rung mạnh hơn khi người chơi chạy ngang qua gần', () => {
    let peakFar = 0;
    let peakNear = 0;
    for (let t = 0; t < 6; t += 0.05) {
      peakFar = Math.max(peakFar, Math.abs(gocRungCo(t, 300, 300, 600, 600, 160, 0.3)));
      peakNear = Math.max(peakNear, Math.abs(gocRungCo(t, 300, 300, 308, 304, 160, 0.3)));
    }
    expect(peakNear).toBeGreaterThan(peakFar * 2.0);
    expect(CO_HOA_SPRITES.has('p/fern')).toBe(true);
    expect(CO_HOA_SPRITES.has('p/orchid')).toBe(true);
  });

  it('cấu hình không khí khởi tạo tĩnh có sẵn 3 khe hạt trời và đủ các kiểu hạt/đèn', () => {
    const cfg = taoCauHinhKhongKhi();
    expect(cfg.sky).toHaveLength(3);
    expect(cfg.fogAmt).toBeLessThanOrEqual(0.22);
    expect(KieuHatTroi.TUYET).toBe(0);
    expect(KieuHatTroi.GIO_CAT).toBe(7);
    expect(KieuDenLua.DEN).toBe(0);
    expect(KieuDenLua.MAN_CONG).toBe(4);
  });

  it('khi bật Gọn (fxLite) hoặc không có WebGL2 thì khongKhi() trả về null để rơi về đường vẽ cũ', () => {
    setFxLite(true);
    expect(net.bat()).toBe(false);
    expect(net.khongKhi()).toBeNull();
    setFxLite(false);
  });

  it('mọi file mới trong src/render/net dưới 700 dòng, dòng đầu //, không gọi rand() hay import phaser', () => {
    const files = walkTs(join(ROOT, 'src/render/net'));
    expect(files.length).toBeGreaterThanOrEqual(10);
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      const lines = text.split('\n');
      expect(lines.length, f).toBeLessThan(700);
      expect(lines[0].startsWith('//'), `${f} thiếu chú thích đầu file`).toBe(true);
      expect(code, `${f} không được import phaser`).not.toMatch(/from\s+['"]phaser['"]/);
      expect(code, `${f} không được gọi rand() của luật chơi`).not.toMatch(/\brand\s*\(/);
      expect(text, `${f} không dùng gạch ngang dài`).not.toMatch(/[—–]/);
    }
  });
});
