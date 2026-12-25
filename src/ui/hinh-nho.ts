// Hình nhỏ của màn chơi (T52): mặt trời, trăng, tuyết, mưa, gió cát, người, lời nói. Chấm từng điểm, tự viền tối quanh mép
// để đứng trên nền nào cũng rõ. Dùng cho chỗ chỉ rộng vài điểm, hình trong atlas thu xuống đó thì nát.
const MAU: Record<string, string> = {
  y: '#ffe9a8',
  o: '#e0a94e',
  w: '#f4fbff',
  b: '#a8d4ff',
  l: '#7fb6ee',
  c: '#dfe9f6',
  d: '#a9b8d0',
  s: '#eccb8f',
  n: '#3a2c4a',
};
const VIEN = '#140f1e';

const HINH = {
  nang: [
    '......o......',
    '..o...o...o..',
    '...o.....o...',
    '.....yyy.....',
    '....yyyyy....',
    '...yyyyyyy...',
    'oo.yyyyyyy.oo',
    '...yyyyyyo...',
    '....yyyoo....',
    '.....ooo.....',
    '...o.....o...',
    '..o...o...o..',
    '......o......',
  ],
  trang: [
    '....yyyy.....',
    '..yyyyo......',
    '.yyyyo.......',
    '.yyyo........',
    'yyyyo........',
    'yyyyo........',
    'yyyyo........',
    'yyyyyo.......',
    'yyyyyyo....yo',
    '.yyyyyyyyyyo.',
    '.yyyyyyyyyyo.',
    '..oyyyyyyoo..',
    '....ooooo....',
  ],
  tuyet: [
    '......w......',
    '....w.w.w....',
    '.w...www...w.',
    '..ww..w..ww..',
    '..www.w.www..',
    '.....bwb.....',
    'wwwwwwwwwwwww',
    '.....bwb.....',
    '..www.w.www..',
    '..ww..w..ww..',
    '.w...www...w.',
    '....w.w.w....',
    '......w......',
  ],
  mua: [
    '.....ccc.....',
    '...cccccc....',
    '..cccccccccc.',
    '.cccccccccccc',
    'ccccccccccccc',
    'dcccccccccccd',
    '.ddddddddddd.',
    '.............',
    '...b...b...b.',
    '..b...b...b..',
    '.............',
    '.b...b...b...',
    'b...b...b....',
  ],
  cat: [
    '......sss....',
    '.....s...s...',
    '.........s...',
    'sssssssss....',
    '.............',
    '..ssssssssss.',
    '............s',
    '.........s..s',
    '..........ss.',
    'sssssss......',
    '.......s.....',
    '....s..s.....',
    '.....ss......',
  ],
  nguoi: [
    '....bbbbb....',
    '...bbbbbbb...',
    '...bbbbbbb...',
    '...bbbbbbl...',
    '....bbbbl....',
    '.....bbl.....',
    '..bbbbbbbbb..',
    '.bbbbbbbbbbb.',
    'bbbbbbbbbbbbl',
    'bbbbbbbbbbbbl',
    'bbbbbbbbbbbll',
  ],
  noi: [
    '..wwwwwwwwwwwww..',
    '.wwwwwwwwwwwwwww.',
    'wwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwww',
    'wwwnnwwwnnwwwnnww',
    'wwwnnwwwnnwwwnnww',
    'wwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwww',
    '.wwwwwwwwwwwwwwb.',
    '..bwwwwwbbbbbbb..',
    '...wwww..........',
    '...www...........',
    '...ww............',
    '...w.............',
  ],
} as const;

export type HinhNho = keyof typeof HINH;

const kho = new Map<HinhNho, string>();

/** Địa chỉ ảnh của một hình nhỏ, vẽ một lần rồi giữ. Rộng hơn bảng điểm hai điểm vì có viền. */
export function hinhNho(k: HinhNho): string {
  const cu = kho.get(k);
  if (cu) {
    return cu;
  }
  const h: readonly string[] = HINH[k];
  const c = document.createElement('canvas');
  c.width = h[0].length + 2;
  c.height = h.length + 2;
  const g = c.getContext('2d')!;
  const co = (x: number, y: number) => (h[y]?.[x] ?? '.') != '.';
  for (let y = -1; y <= h.length; y++) {
    for (let x = -1; x <= h[0].length; x++) {
      const m = co(x, y) ? MAU[h[y][x]] : co(x - 1, y) || co(x + 1, y) || co(x, y - 1) || co(x, y + 1) ? VIEN : '';
      if (m) {
        g.fillStyle = m;
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    }
  }
  const url = c.toDataURL();
  kho.set(k, url);
  return url;
}
