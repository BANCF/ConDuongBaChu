// Luật T76 (docs/83): trang trí trên màn chơi chỉ động bằng transform và opacity; filter, bóng đổ động làm trình duyệt khựng ở lần vẽ đầu.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const MAN_CHOI = ['net.css', 'goc-trai.css', 'it-chu.css'];

it('không @keyframes nào của màn chơi đổi filter, bóng đổ, cỡ hay vị trí nền', () => {
  const loi: string[] = [];
  for (const f of MAN_CHOI) {
    const css = readFileSync(`src/styles/${f}`, 'utf8');
    for (const [, ten, than] of css.matchAll(/@keyframes (\S+) \{([\s\S]*?)\n\}/g)) {
      const xau = than.match(/filter|box-shadow|text-shadow|background-position|\b(width|height|left|top):/);
      if (xau) loi.push(`${f} ${ten}: ${xau[0]}`);
    }
  }
  expect(loi).toEqual([]);
});
