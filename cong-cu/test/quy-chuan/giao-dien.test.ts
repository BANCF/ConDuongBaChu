// Quy chuẩn giao diện, cảm giác đánh và tài nguyên: docs/02, 03, 06
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REGION_IDS, SOUND_IDS } from '../../../src/assets';
import { HINH_NET } from '../../../src/data/hinh-net';
import { YEU_TAM } from '../../../src/data/yeu-tam';
import { ROOT } from '../san';
import { webpSize, webpSizeAny } from '../webp';

const css = readFileSync(join(ROOT, 'src/styles/main.css'), 'utf8');
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const token = (n: string) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`))![1];
const code = (d: string): string =>
  readdirSync(join(ROOT, d))
    .map((n) => (statSync(join(ROOT, d, n)).isDirectory() ? code(join(d, n)) : readFileSync(join(ROOT, d, n), 'utf8')))
    .join('\n');

describe('giao diện', () => {
  it('chữ nhỏ nhất 13px', () => {
    for (const m of css.matchAll(/font(?:-size)?:[^;}]*?(\d+)px/g)) expect(+m[1], m[0]).toBeGreaterThanOrEqual(13);
  });

  it('mọi cỡ chữ trong game theo hệ số --chu, điện thoại nhỏ hơn máy tính nhưng không dưới 10,5px (T118)', () => {
    const nho = [...css.matchAll(/--chu-nho:\s*([\d.]+)px/g)].map((m) => +m[1]);
    expect(nho[0]).toBe(13);
    expect(nho.length).toBe(3);
    for (const n of nho.slice(1)) {
      expect(n).toBeGreaterThanOrEqual(10.5);
      expect(n).toBeLessThan(13);
    }
    for (const f of readdirSync(join(ROOT, 'src/styles')).filter((n) => n.endsWith('.css') && n != 'trang-chu.css')) {
      const s = readFileSync(join(ROOT, 'src/styles', f), 'utf8');
      const cung = [...s.matchAll(/font-size:\s*[\d.]+px/g)].map((m) => m[0]);
      expect(cung, `${f}: viết max(var(--chu-nho), Npx * var(--chu))`).toEqual([]);
    }
  });

  it('chữ đủ tương phản 4,5:1 trên cả hai màu nền bảng', () => {
    for (const bg of ['lac', 'lac2'])
      for (const fg of ['paper', 'soft', 'gold'])
        expect(contrast(token(fg), token(bg)), `${fg} trên ${bg}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#ffffff', token('son'))).toBeGreaterThanOrEqual(4.5);
  });

  it('nút trên màn chơi chỉ có hình: đủ nhãn rê chuột và tên cho trình đọc màn hình, không dùng nhãn title của máy (T52)', () => {
    const trang = readFileSync(join(ROOT, 'index.html'), 'utf8');
    const man = trang.slice(trang.indexOf('<div class="hud" id="bars">'), trang.indexOf('<div id="bigMap"'));
    expect(man.length).toBeGreaterThan(1000);
    expect(man).not.toContain('title=');
    const nut = [...man.matchAll(/<button[^>]*class="mn"[^>]*>/g)].map((m) => m[0]);
    expect(nut.length).toBe(7);
    for (const n of nut) {
      expect(n).toMatch(/aria-label="[^"]+"/);
      if (!n.includes('bMenu')) expect(n).toMatch(/data-nhan="[^"]+" data-nhan-phim="[^"]+"/);
    }
  });

  it('có viền khi chọn bằng bàn phím và có chừa tai thỏ', () => {
    expect(css).toContain(':focus-visible');
    expect(css).toContain('safe-area-inset-bottom');
  });
});

describe('cảm giác đánh', () => {
  it('khựng hình không quá 0,12 giây (boss chết: 0,2)', () => {
    const all = code('src/combat') + code('src/skills');
    const stops = [...all.matchAll(/\bstop(?: =|:) (0?\.\d+)/g)].map((m) => +m[1]);
    expect(stops.length).toBeGreaterThan(20);
    expect(Math.max(...stops)).toBeLessThanOrEqual(0.12);
  });

  it('rung màn hình không quá 14 và tắt khi máy bật giảm chuyển động', () => {
    const all = code('src/combat') + code('src/skills') + code('src/core');
    for (const m of all.matchAll(/shakeScreen\((\d+)\)/g)) expect(+m[1]).toBeLessThanOrEqual(14);
    expect(all).toMatch(/shakeScreen[\s\S]{0,60}reducedMotion/);
  });
});

describe('tài nguyên', () => {
  const dir = join(ROOT, 'public/assets');
  const walkFiles = (sub: string): string[] => {
    const abs = join(dir, sub);
    if (!existsSync(abs)) return [];
    return readdirSync(abs).flatMap((n) => {
      const rel = sub ? `${sub}/${n}` : n;
      return statSync(join(dir, rel)).isDirectory() ? walkFiles(rel) : [rel];
    });
  };
  const files = ['hinh', 'nen', 'am-thanh'].flatMap((d) => walkFiles(d));
  const register = readFileSync(join(ROOT, 'docs/06-nguon-va-giay-phep.md'), 'utf8');

  it('mã hình viết trong mã nguồn đều có thật trong atlas', () => {
    const atlas = JSON.parse(readFileSync(join(dir, 'hinh/atlas.json'), 'utf8'));
    const ma = [...code('src').matchAll(/['"`]((?:i|p|nt)\/[a-z_0-9]+)['"`]/g)].map((m) => m[1]);
    expect(ma.length).toBeGreaterThan(500);
    expect([...new Set(ma)].filter((m) => !atlas[m])).toEqual([]);
  });

  it('có đủ file game cần', () => {
    for (const s of SOUND_IDS) expect(files).toContain(`am-thanh/${s}.mp3`);
    for (const r of REGION_IDS) expect(files).toEqual(expect.arrayContaining([`nen/${r}.webp`, `nen/${r}.nuoc`]));
  });

  it('mọi file đều có tên trong sổ nguồn', () => {
    for (const f of files) expect(register, f).toContain(f.split('/').at(-1)!);
  });

  it('giữ thông báo bản quyền MIT của Jade Pass trong kho và trong game', () => {
    const lic = readFileSync(join(ROOT, 'GIAY-PHEP-BEN-THU-BA.md'), 'utf8');
    const page = readFileSync(join(ROOT, 'index.html'), 'utf8');
    for (const t of [lic, page]) expect(t).toMatch(/Permission is hereby granted, free of charge/);
  });

  it('đạt giới hạn dung lượng (docs/02 và docs/24) và atlas không quá 2048 x 4096', () => {
    const sizeOf = (rel: string) => statSync(join(dir, rel)).size;
    const nenFiles = walkFiles('nen');
    const thanFiles = walkFiles('hinh/than');
    const yeuFiles = walkFiles('hinh/yeu');
    const soundFiles = walkFiles('am-thanh');

    // Mỗi file trong nen/ dưới 1,2 MB
    for (const f of nenFiles) expect(sizeOf(f), f).toBeLessThan(1.2e6);

    // Mỗi file trong hinh/than/ (có từ T13) dưới 400 KB
    for (const f of thanFiles) expect(sizeOf(f), f).toBeLessThan(400e3);

    // Tấm yêu hình (T51): lưới 14 cột 3 hàng đúng cỡ ô trong data/yeu-tam.ts, mỗi tấm dưới 400 KB
    expect(yeuFiles.map((f) => f.slice(9, -5)).sort()).toEqual(Object.keys(YEU_TAM).sort());
    for (const f of yeuFiles) {
      const [w, h] = YEU_TAM[f.slice(9, -5)];
      expect(webpSize(join(dir, f)), f).toEqual([w * 14, h * 3]);
      expect(sizeOf(f), f).toBeLessThan(400e3);
    }

    // Tải lúc mở game: atlas.webp, atlas.json, cả thư mục am-thanh/, cộng file nền lớn nhất và file thân lớn nhất < 5 MB
    const maxNen = nenFiles.reduce((m, f) => Math.max(m, sizeOf(f)), 0);
    const maxThan = thanFiles.reduce((m, f) => Math.max(m, sizeOf(f)), 0);
    const soundsTotal = soundFiles.reduce((a, f) => a + sizeOf(f), 0);
    // khung giao diện vẽ sẵn (T65) nằm trong biến CSS nên tải ngay từ đầu; tấm biểu tượng vat.webp tải phía sau, không bắt chờ
    const khungTotal = walkFiles('')
      .filter((f) => f.startsWith('hinh/khung/'))
      .reduce((a, f) => a + sizeOf(f), 0);
    expect(khungTotal, 'khung giao diện').toBeLessThan(400e3);
    const startupTotal = sizeOf('hinh/atlas.webp') + sizeOf('hinh/atlas.json') + soundsTotal + khungTotal + maxNen + maxThan;
    expect(startupTotal, 'tải lúc mở game').toBeLessThan(5e6);

    // Tấm biểu tượng nét cao (T65): lưới 16 cột ô 96 điểm, đúng số biểu tượng trong data/hinh-net.ts, dưới 2,5 MB
    expect(new Set(HINH_NET).size, 'biểu tượng trùng mã').toBe(HINH_NET.length);
    expect(webpSizeAny(join(dir, 'hinh/vat.webp'))).toEqual([16 * 96, Math.ceil(HINH_NET.length / 16) * 96]);
    expect(sizeOf('hinh/vat.webp'), 'vat.webp').toBeLessThan(2.5e6);

    // Cả thư mục public/assets/ dưới 50 MB (T65: thêm tranh nét cao cho món đồ, chiêu, khung, hiệu ứng; trước là 40 MB cho 49 khu
    // và 8 bí cảnh). Người chơi chỉ tải khu đang đứng và khu kế bên, nên trần lúc mở game và trần từng nền ở trên mới là thứ giữ
    // cho game nhẹ. Chờ thầy duyệt, docs/71.
    const allAssets = walkFiles('');
    const totalAll = allAssets.reduce((a, f) => a + sizeOf(f), 0);
    expect(totalAll, 'tổng public/assets/').toBeLessThan(50e6);

    // Phim của trang giới thiệu (T120) nằm riêng ở public/phim/: game không bao giờ tải, trang chỉ tải phim đang xem.
    // Có trần riêng để trang mở trên 4G vẫn nhanh.
    const phim = readdirSync(join(ROOT, 'public/phim'));
    const co = (f: string) => statSync(join(ROOT, 'public/phim', f)).size;
    for (const f of phim) {
      expect(f).toMatch(/^[a-z_]+\.(webm|webp)$/);
      expect(co(f), f).toBeLessThan(f.endsWith('.webm') ? 1.8e6 : 130e3);
    }
    expect(
      phim.reduce((a, f) => a + co(f), 0),
      'tổng public/phim/',
    ).toBeLessThan(14e6);

    // Atlas rộng tối đa 2048, cao tối đa 4096
    const [rong, cao] = webpSize(join(dir, 'hinh/atlas.webp'));
    expect(rong).toBeLessThanOrEqual(2048);
    expect(cao).toBeLessThanOrEqual(4096);
  });
});
