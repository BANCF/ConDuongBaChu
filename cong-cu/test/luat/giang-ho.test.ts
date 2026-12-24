// Luật trang Giang hồ (T38, docs/45): đủ 32 tin theo thứ tự truyện, lên kỳ thì nghe thêm, bảng vàng và thế lực không mâu thuẫn, tên đất trên tranh không đè nhau.
import { afterEach, describe, expect, it } from 'vitest';
import { boards, factionLater, factions, heardNews, kyNow, wildName } from '../../../src/core/giang-ho';
import { defaultProgress, gainExp, prog, setProgress } from '../../../src/core/progress';
import { clearNews, news } from '../../../src/core/tin';
import { HOANG_KIM_BANG, TIN_DON } from '../../../src/data/giang-ho';
import { TEN_DAT, THE_LUC } from '../../../src/data/the-luc';
import { HIEM_DIA, LAND_SPOTS, WORLD_ART } from '../../../src/data/the-gioi/ban-do';
import { open, release } from '../san';

afterEach(() => {
  setProgress(defaultProgress());
  clearNews();
  release();
});

const SENTENCES = [
  ...TIN_DON.map((t) => t.chu),
  ...HOANG_KIM_BANG.map((b) => b.ghi),
  ...THE_LUC.flatMap((f) => [f.chu, ...(f.doi ?? []).map(([, s]) => s)]),
];

describe('tin đồn', () => {
  it('mỗi kỳ một tin, đi đúng thứ tự chương của truyện', () => {
    expect(TIN_DON).toHaveLength(32);
    expect(new Set(TIN_DON.map((t) => t.ten)).size).toBe(32);
    let last = 0;
    for (const t of TIN_DON) {
      expect(t.ch[0], t.ten).toBeLessThanOrEqual(t.ch[1]);
      // các thành biến mất (chương 240, 270) kể sau tiệc ở Tinh Linh Đảo: người ngoài phát hiện muộn
      if (t.ten !== 'Những thành không còn ai') {
        expect(t.ch[0], t.ten).toBeGreaterThanOrEqual(last);
        last = t.ch[0];
      }
    }
  });

  it('câu nào cũng gọn, có dấu câu cuối, không gạch ngang dài, không chữ thô', () => {
    for (const s of SENTENCES) {
      expect(s.length, s).toBeLessThanOrEqual(240);
      expect(s, s).toMatch(/[.!?]$/);
      expect(s, s).not.toMatch(/[—–]|Lăng nhục|song tu|lô đỉnh/i);
    }
  });

  it('nghe tới đúng kỳ của mình; lên kỳ thì bảng tin báo chuyện mới', () => {
    open({}, 'world');
    expect(heardNews().map(([i]) => i)).toEqual([0]);
    Object.assign(prog, { realm: 2, stage: 1 });
    expect(kyNow()).toBe(4);
    expect(heardNews()[0][1].ten).toBe(TIN_DON[4].ten);
    expect(heardNews()).toHaveLength(5);
    clearNews();
    expect(gainExp(1e9)).toBeGreaterThan(0);
    expect(news.map((n) => n.s)).toContain(`Giang hồ: ${TIN_DON[kyNow()].ten}`);
  });
});

describe('Hoàng Kim Bảng', () => {
  it('chưa tới lúc thì chưa có, có tân bảng thì vẫn xem được bảng đầu', () => {
    expect(boards(2)).toEqual([]);
    expect(boards(3).map((b) => b.ten)).toEqual(['Bảng đầu']);
    expect(boards(18).map((b) => b.ten)).toEqual(['Tân bảng', 'Bảng đầu']);
    // bảng ra đúng lúc có tin về nó
    expect(TIN_DON[3].chu).toContain('Hoàng Kim Bảng');
    expect(TIN_DON[18].chu).toContain('Hoàng Kim Bảng mới');
  });

  it('hạng tăng dần, không ai đứng hai chỗ trên một bảng', () => {
    for (const b of HOANG_KIM_BANG) {
      const h = b.ds.map((x) => x.hang);
      expect(h).toEqual([...new Set(h)].sort((x, y) => x - y));
      expect(new Set(b.ds.map((x) => x.ten)).size).toBe(b.ds.length);
    }
    expect(HOANG_KIM_BANG[1].ds.find((x) => x.hang === 10)?.ten).toBe('Lạc Nam');
  });
});

describe('thế lực', () => {
  it('mã không trùng, chuyện về sau xếp theo kỳ và không lộ trước', () => {
    expect(new Set(THE_LUC.map((f) => f.id)).size).toBe(THE_LUC.length);
    for (const f of THE_LUC) {
      const ks = (f.doi ?? []).map(([k]) => k);
      expect(ks, f.n).toEqual([...ks].sort((a, b) => a - b));
      for (const k of ks) expect(k > (f.tu ?? -1) && k < 32, f.n).toBe(true);
      expect(factionLater(f, 31)).toHaveLength(ks.length);
      if (ks.length) expect(factionLater(f, ks[0] - 1)).toEqual([]);
    }
    expect(factions(0).some((f) => f.id === 'hau_cung')).toBe(false);
    expect(factions(17).some((f) => f.id === 'hau_cung')).toBe(true);
  });

  it('Hiểm Địa Tứ Lục đổi chủ đúng lúc rồi trở lại', () => {
    expect([20, 21, 28, 29].map((k) => wildName(k)[1].includes('Huyết Hoàng Địa'))).toEqual([false, true, true, false]);
  });

  it('tên đất trên tranh nằm trong khung, không đè nhau và không đè tên đại lục', () => {
    // tranh hẹp nhất còn hiện tên đất là 640 điểm; chữ 13 điểm rộng chừng 7.6 điểm mỗi chữ
    const k = WORLD_ART.w / 640;
    const box = (n: string, [x, y]: [number, number], cw: number, h: number) => {
      const w = n.length * cw * k;
      return { n, l: x - w / 2, r: x + w / 2, t: y - (h * k) / 2, b: y + (h * k) / 2 };
    };
    const names = TEN_DAT.map((d) => box(`◆ ${d.n}`, d.at, 7.6, 16));
    const lands = [...Object.entries(LAND_SPOTS).map(([r, at]) => box(r === 'tuyet' ? 'Băng Thiên' : 'Hoàng Sa', at, 14, 48))];
    lands.push(box('Hiểm Địa Tứ Lục', HIEM_DIA, 9, 40));
    const all = [...names, ...lands];
    for (const a of names) {
      expect(a.l > 8 && a.r < WORLD_ART.w - 8 && a.t > 8 && a.b < WORLD_ART.h - 8, a.n).toBe(true);
      for (const b of all) {
        if (a !== b) expect(a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, `${a.n} đè ${b.n}`).toBe(false);
      }
    }
  });
});
