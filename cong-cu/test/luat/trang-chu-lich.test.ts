// Lịch trên trang chủ phải nói đúng như lịch trong game (T119)
import { expect, test } from 'vitest';
import { luotList } from '../../../src/core/ky-ngo-lich';
import { leNext, leNow } from '../../../src/core/le-hoi';
import { vqKy } from '../../../src/core/vong-quay';
import { leTrang, luotToi, quayTrang, tinhTrang } from '../../../src/trang-chu-lich';

const MOC = [
  new Date(2026, 11, 28, 20, 3).getTime(),
  new Date(2026, 11, 28, 20, 7, 59).getTime(),
  new Date(2026, 11, 28, 20, 8).getTime(),
  new Date(2027, 0, 4, 0, 0, 1).getTime(),
  new Date(2027, 0, 10, 23, 59).getTime(),
  new Date(2027, 5, 9, 12).getTime(),
];

test('sáu lượt kỳ ngộ tới trùng với trong game', () => {
  for (const t of MOC) {
    expect(luotToi(t, 6).map((l) => [l.id, l.tu, l.den])).toEqual(luotList(6, t).map((l) => [l.id, l.tu, l.den]));
  }
});

test('lễ đang mở hoặc lễ sắp tới trùng với trong game', () => {
  for (const t of MOC) {
    const trong = leNow(t);
    expect(leTrang(t)?.dang, String(new Date(t))).toBe(!!trong);
    expect(leTrang(t)?.ten).toBe((trong ?? leNext(t))?.def.n);
  }
});

test('kỳ vòng quay trùng tên và còn đúng số ngày', () => {
  for (const t of MOC) {
    const k = vqKy(t)!;
    expect(quayTrang(t)!.ten).toBe(k.ten);
    expect(quayTrang(t)!.con).toBe(Math.ceil((k.dong - t) / 86_400_000));
  }
  expect(quayTrang(new Date(2026, 11, 20).getTime())).toBeNull();
});

test('câu báo giờ đọc được', () => {
  const l = luotToi(MOC[0], 5);
  expect(tinhTrang(l[0], MOC[0])).toBe('đang mở, còn 5 phút');
  expect(tinhTrang(l[1], MOC[0])).toBe('còn 17 phút');
  expect(tinhTrang(l[4], MOC[0])).toBe('còn 1 giờ 17 phút');
});
