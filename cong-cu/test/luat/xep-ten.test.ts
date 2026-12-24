// Tên trên đầu người và quái không đè lên nhau.
import { describe, expect, it } from 'vitest';
import { boxesTouch, placeLabel, type LabelBox } from '../../../src/render/xep-ten';

const box = (x: number, y: number, w = 100, h = 14): LabelBox => ({ x, y, w, h });

describe('xếp tên', () => {
  it('chỗ trống thì đứng nguyên, vướng thì nhấc lên trên chữ đang chắn, vẫn vướng thì thôi', () => {
    const taken: LabelBox[] = [];
    expect(placeLabel(taken, box(100, 100), 1)).toEqual(box(100, 100));
    const second = placeLabel(taken, box(120, 102), 1)!;
    expect(second.x).toBe(120);
    expect(second.y).toBe(100 - 14 - 2);
    expect(placeLabel(taken, box(110, 98), 1)).toBeNull();
    expect(taken).toHaveLength(2);
  });

  it('không cho nhích thì vướng là ẩn', () => {
    const taken = [box(0, 0)];
    expect(placeLabel(taken, box(99, 5))).toBeNull();
    expect(placeLabel(taken, box(110, 5))).not.toBeNull();
  });

  it('bầy ba mươi con đứng chụm: không cặp tên nào chạm nhau', () => {
    const taken: LabelBox[] = [];
    for (let i = 0; i < 30; i++) placeLabel(taken, box(200 + ((i * 37) % 90), 200 + ((i * 53) % 60), 130, 13), 1);
    expect(taken.length).toBeGreaterThan(2);
    taken.forEach((a, i) => taken.slice(i + 1).forEach((b) => expect(boxesTouch(a, b)).toBe(false)));
  });
});
