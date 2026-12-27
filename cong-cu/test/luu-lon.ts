// Bản lưu to nhất người chơi có thể có: học hết, túi đầy, nhận hết việc, số nào cũng dài. Dùng để đặt trần dung lượng trên mạng (O02).
import { ARTS } from '../../src/data/cong-phap';
import { ELEMENTS } from '../../src/data/elements';
import { DAN } from '../../src/data/dan-duoc';
import { BEAST_NOTES } from '../../src/data/do-giam';
import { QUAY } from '../../src/data/gia';
import { LORDS } from '../../src/data/chua-vung';
import { QUEST_LIST, QUEST_TRACK } from '../../src/data/nhiem-vu';
import { REGIONS } from '../../src/data/regions';
import { SECRETS } from '../../src/data/bi-canh';
import { SKILLS } from '../../src/data/skills';
import { TAP_VAT, TAP_VAT_PHAM } from '../../src/data/tap-vat';
import { AFFIX, GEAR, GEAR_BAG_CAP, GEAR_SLOTS, REN } from '../../src/data/trang-bi';
import { CAP, PHAM } from '../../src/data/pham-cap';
import { ZONES } from '../../src/data/the-gioi/dai-luc';
import { WEAPONS } from '../../src/data/weapons';
import { cloneProgressSave, createNewSave, type SaveFile } from '../../src/save/schema';
import type { SaveGearItem } from '../../src/save/hanh-trang';

const LONG = 12345.678901234567;

export function biggestSave(): SaveFile {
  const s = createNewSave(1734800000000.123, undefined, 'Vân Hạc Trường S');
  const all = <T>(o: object, f: (k: string) => T) => Object.fromEntries(Object.keys(o).map((k) => [k, f(k)]));
  const longest = (kind?: string) =>
    Object.keys(GEAR)
      .filter((k) => !kind || GEAR[k].k == kind)
      .sort((a, b) => b.length - a.length)[0];
  const item = (b: string): SaveGearItem => ({
    b,
    g: CAP.length * PHAM.length - 1,
    r: REN.max,
    af: AFFIX.slice(0, PHAM.length).map((a) => [a.s, 0.012345678901234567]),
    el: Object.keys(ELEMENTS)[0] as SaveGearItem['el'],
  });
  s.playSeconds = LONG * 1000;
  Object.assign(s.progress, {
    exp: LONG,
    linhKhi: LONG,
    coin: 999_999_999,
    items: { yeuDan: 99999, tinhHuyet: 99999, yeuHon: all(ELEMENTS, () => 99999) },
    lenh: all(REGIONS, () => 999),
    secrets: all(SECRETS, () => LONG),
    mastery: all(WEAPONS, () => LONG),
    skillXp: all(SKILLS, () => 999999),
    arts: {
      known: all(ARTS, () => ({ t: 9, x: LONG })),
      chu: Object.keys(ARTS)[0],
      phu: [Object.keys(ARTS)[1], Object.keys(ARTS)[2]],
      boss: [...Object.keys(LORDS), ...Object.keys(SECRETS)],
    },
    gear: {
      bag: Array.from({ length: GEAR_BAG_CAP }, () => item(longest())),
      eq: Object.fromEntries(GEAR_SLOTS.map((q) => [q.id, item(longest(q.kind))])),
    },
    mat: { yeuCot: 99999, tinhThach: all(ELEMENTS, () => 99999) },
    books: Object.keys(SKILLS),
    junk: Object.fromEntries(Object.keys(TAP_VAT).flatMap((k) => TAP_VAT_PHAM.map((_, i) => [`${k}.${i}`, 9999]))),
    dan: all(DAN, () => 999),
    danT: Object.fromEntries(
      Object.entries(DAN)
        .filter(([, d]) => d.sec)
        .map(([k]) => [k, 123.45678901234567]),
    ),
    quay: { left: QUAY.moi, hang: Array.from({ length: QUAY.mon }, () => item(longest())), lenh: 1 },
    nv: {
      done: QUEST_LIST.slice(QUEST_TRACK).map((q) => q.id),
      active: Object.fromEntries(QUEST_LIST.slice(0, QUEST_TRACK).map((q) => [q.id, q.goals.map(() => 0)])),
      theo: QUEST_LIST.slice(0, QUEST_TRACK).map((q) => q.id),
      diem: 999999,
    },
    tran: Object.keys(ZONES).filter((z) => ZONES[z].tran),
    quai: all(BEAST_NOTES, () => 999999),
  });
  // main.ts lần nào ghi cũng đi qua hàm này
  s.progress = cloneProgressSave(s.progress);
  return s;
}
