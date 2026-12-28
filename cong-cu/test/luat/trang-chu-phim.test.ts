// Lời trên trang giới thiệu phải đúng như trong game, và phim nào cũng có đủ file (T120)
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { ARTS, ART_GRADES, ART_STAT_NAME, type ArtStat } from '../../../src/data/cong-phap';
import { SKILLS } from '../../../src/data/skills';
import { POWERS } from '../../../src/data/than-thong';
import { WEAPONS, WEAPON_TITLE } from '../../../src/data/weapons';
import { keepInGame } from '../../../src/net/config';
import { BINH_KHI, CONG_PHAP, type MaBinhKhi } from '../../../src/trang-chu-phim';

const TRANG = readFileSync('trang-chu.html', 'utf8');

test('sáu binh khí: tên, bộ chiêu và tên vũ kỹ trong phim trùng với game', () => {
  expect(Object.keys(BINH_KHI)).toEqual(Object.keys(WEAPONS));
  for (const [ma, m] of Object.entries(BINH_KHI) as [MaBinhKhi, (typeof BINH_KHI)[MaBinhKhi]][]) {
    expect([m.ngan, m.day, m.hieu]).toEqual([WEAPONS[ma].t, WEAPONS[ma].n, WEAPON_TITLE[ma]]);
    for (const [, ten, k] of m.canh.slice(1)) {
      expect(ten).toBe(SKILLS[k!].n);
      expect(k!.startsWith(ma)).toBe(true);
    }
    expect(m.canh.map(([tu]) => tu)).toEqual([...m.canh.map(([tu]) => tu)].sort((a, b) => a - b));
  }
});

test('sáu công pháp: đúng Linh cấp, lời kể, thần thông, chỉ số và nơi lấy trùng với game', () => {
  for (const [id, m] of Object.entries(CONG_PHAP)) {
    const d = ARTS[id];
    expect(ART_GRADES[d.g].n).toMatch(/^Linh cấp/);
    expect([m.ke, m.tt, m.lay]).toEqual([d.d, POWERS[id].n, d.src]);
    expect(m.so).toEqual(
      (Object.entries(d.fx) as [ArtStat, number][]).map(([k, v]) => [ART_STAT_NAME[k], +(v * 100).toFixed(1)]),
    );
    const pham = ART_GRADES[d.g].n.replace('Linh cấp ', '');
    expect(TRANG).toMatch(new RegExp(`data-cp="${id}".*<b>${d.n}</b><small>${pham}</small>`, 'i'));
  }
});

test('phim nào cũng có đủ phim và ảnh bìa', () => {
  for (const ma of [...Object.keys(BINH_KHI), ...Object.keys(CONG_PHAP)])
    for (const duoi of ['webm', 'webp']) expect(existsSync(`public/phim/${ma}.${duoi}`), `${ma}.${duoi}`).toBe(true);
});

test('phim ghi dải màu thường: ghi đủ dải (pc) thì card đồ họa báo lỗi giải mã giữa chừng', () => {
  // ô Range của webm: mã 55B9, dài 1 byte, 1 là dải thường, 2 là đủ dải
  for (const ma of [...Object.keys(BINH_KHI), ...Object.keys(CONG_PHAP)])
    expect(readFileSync(`public/phim/${ma}.webm`).includes(Buffer.from([0x55, 0xb9, 0x81, 1])), ma).toBe(true);
});

test('đăng nhập xong ở tên miền thật thì giữ dấu ?choi, nơi khác giữ nguyên', () => {
  expect(keepInGame('https://conduongbachu.io.vn/')).toBe('https://conduongbachu.io.vn/?choi');
  expect(keepInGame('https://conduongbachu.io.vn/?phong=a')).toBe('https://conduongbachu.io.vn/?phong=a');
  expect(keepInGame('http://localhost:5180/')).toBe('http://localhost:5180/');
});
