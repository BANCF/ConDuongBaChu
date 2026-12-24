// Ngày đêm và thời tiết (T26, docs/33 mục 6): giờ, độ tối, bảng trời của từng đại lục, và chuyện nó chỉ là cảnh.
import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { ambientOf, hourName, nightOf, openSky, skyAt, skyLine, weatherAt } from '../../../src/core/troi';
import { DEFAULT_OPTIONS, loadOptions, opts } from '../../../src/core/tuy-chon';
import { getZone } from '../../../src/core/world';
import { REGIONS } from '../../../src/data/regions';
import { DAY_MS, SLOT_HOURS, WEATHER } from '../../../src/data/troi';
import type { RegionId } from '../../../src/types';
import { ROOT } from '../san';

const LANDS = Object.keys(WEATHER) as RegionId[];
const at = (h: number, day = 0) => (day + h / 24) * DAY_MS;
/** độ sáng mắt thấy, 0 tới 1 */
const lum = (c: number) => (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;

describe('ngày đêm', () => {
  it('một ngày dài 24 phút thật, trưa sáng hẳn, nửa đêm tối hẳn, chuyển từ từ', () => {
    expect(DAY_MS).toBe(24 * 60 * 1000);
    expect(nightOf(12)).toBe(0);
    expect(nightOf(0)).toBe(1);
    expect(nightOf(22)).toBe(1);
    for (let h = 0; h < 24; h += 0.05) {
      expect(Math.abs(nightOf((h + 0.05) % 24) - nightOf(h)), `giờ ${h}`).toBeLessThan(0.05);
    }
  });

  it('canh giờ đúng tên, giờ Tý bắc qua nửa đêm', () => {
    expect([23, 0.5, 1, 5, 12, 17, 19.5, 22].map(hourName)).toEqual(['Tý', 'Tý', 'Sửu', 'Mão', 'Ngọ', 'Dậu', 'Tuất', 'Hợi']);
  });

  it('đêm vẫn đủ sáng để thấy đường, trưa thì không đổi màu cảnh cũ', () => {
    for (const reg of LANDS) {
      const quiet = { h: 0, dem: 1, am: 0, tiet: WEATHER[reg][0], k: 0 };
      const dark = lum(ambientOf(REGIONS[reg].amb, reg, quiet, false));
      expect(dark, reg).toBeGreaterThan(0.42);
      expect(dark, reg).toBeLessThan(0.68);
      expect(ambientOf(REGIONS[reg].amb, reg, { ...quiet, h: 12, dem: 0 }, false)).toBe(REGIONS[reg].amb);
      // mưa giông lúc nửa đêm là lúc tối nhất
      for (const w of WEATHER[reg]) {
        expect(lum(ambientOf(REGIONS[reg].amb, reg, { ...quiet, tiet: w, k: w.s }, false)), `${reg} ${w.n}`).toBeGreaterThan(0.4);
      }
    }
  });
});

describe('thời tiết', () => {
  it('bảng nào cũng cộng đủ 100, có trời quang, tên không trùng', () => {
    for (const reg of LANDS) {
      const list = WEATHER[reg];
      expect(list.reduce((a, w) => a + w.w, 0)).toBe(100);
      expect(list[0].k).toBe('quang');
      expect(new Set(list.map((w) => w.n)).size).toBe(list.length);
    }
    // đúng đặc trưng từng nơi: tuyết Băng Thiên, cát Hoàng Sa, mưa Hải Châu
    expect(WEATHER.tuyet.some((w) => w.k == 'tuyet')).toBe(true);
    expect(WEATHER.viem.some((w) => w.k == 'cat')).toBe(true);
    expect(WEATHER.dao.some((w) => w.k == 'mua')).toBe(true);
  });

  it('cùng một mốc thì ai cũng thấy một bầu trời, lâu dài thì đúng tỉ lệ của bảng', () => {
    for (const reg of LANDS) {
      const n = new Map<string, number>();
      for (let i = 0; i < 6000; i++) {
        const w = weatherAt(480000 + i, reg);
        expect(weatherAt(480000 + i, reg)).toBe(w);
        n.set(w.n, (n.get(w.n) ?? 0) + 1);
      }
      for (const w of WEATHER[reg]) {
        expect((n.get(w.n) ?? 0) / 60, `${reg} ${w.n}`).toBeGreaterThan(w.w - 5);
        expect((n.get(w.n) ?? 0) / 60, `${reg} ${w.n}`).toBeLessThan(w.w + 5);
      }
    }
  });

  it('trời đổi từ từ, không bật tắt đột ngột', () => {
    for (const reg of LANDS) {
      let last = skyAt(at(0, 20000), reg);
      for (let i = 1; i < 24 * 60 * 4; i++) {
        const s = skyAt(at(0, 20000) + i * 1000, reg);
        // mỗi giây thật đổi không quá 5%, và chỉ đổi kiểu trời lúc đang quang
        if (s.tiet === last.tiet) {
          expect(Math.abs(s.k - last.k), `${reg} giây ${i}`).toBeLessThan(0.05);
        } else {
          expect(Math.max(s.k, last.k), `${reg} giây ${i}`).toBeLessThan(0.06);
        }
        last = s;
      }
    }
    expect(24 % SLOT_HOURS).toBe(0);
  });

  it('dòng chữ cạnh bản đồ nhỏ', () => {
    expect(skyLine({ h: 20, dem: 1, am: 0, tiet: WEATHER.tuyet[2], k: 1 })).toBe('Giờ Tuất, bão tuyết');
    expect(skyLine({ h: 22, dem: 1, am: 0, tiet: WEATHER.tuyet[0], k: 0 })).toBe('Giờ Hợi, đêm quang');
    expect(skyLine({ h: 12, dem: 0, am: 0, tiet: WEATHER.dao[0], k: 0 })).toBe('Giờ Ngọ, trời quang');
  });
});

describe('chỗ có trời và nút tắt', () => {
  afterEach(() => loadOptions(null));

  it('trong hang, bí cảnh và Vấn Kiếp Đài thì không có trời', () => {
    for (const id of ['bt_dong', 'bc_kiem_trung', 'bc_cu_kinh', 'vk_tuyet'] as const) {
      expect(openSky(getZone(id)), id).toBe(false);
    }
    for (const id of ['bt_thon', 'un_trai', 'hs_kim', 'hc_loi', 'un_moc'] as const) {
      expect(openSky(getZone(id)), id).toBe(true);
    }
  });

  it('mặc định bật, đọc bản cũ hay bản hỏng đều về mặc định, tắt thì nhớ', () => {
    loadOptions({ am: 0.5 });
    expect(opts.troi).toBe(DEFAULT_OPTIONS.troi);
    loadOptions({ troi: 'la' });
    expect(opts.troi).toBe('day');
    loadOptions({ troi: 'tat' });
    expect(opts.troi).toBe('tat');
  });

  it('chỉ là cảnh: không file luật nào hỏi tới trời', () => {
    for (const dir of ['src/core', 'src/combat', 'src/skills']) {
      for (const f of readdirSync(ROOT + dir).filter((q) => q.endsWith('.ts') && q !== 'troi.ts')) {
        expect(readFileSync(`${ROOT}${dir}/${f}`, 'utf8'), `${dir}/${f}`).not.toMatch(/from '[^']*\/troi'/);
      }
    }
  });
});
