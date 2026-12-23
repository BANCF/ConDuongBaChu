// Số liệu cho bảng nhân vật (docs/31). Lấy đúng giá trị trận đang dùng, làm tròn một lần khi hiện.
import { ORIGINS, PATHS, PATH_SHARE } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { REALM_NAMES, STAGE_NAMES } from '../data/realms';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { WEAPONS } from '../data/weapons';
import type { Hero, PathId } from '../types';
import { heldWeapon, skillSlots, spareWeapon } from './rules';
import { build, heroName } from './state';

/** Tên cảnh giới theo đại đạo đầu tiên. Bậc và kỳ đếm từ 1. Chưa có T02 thì mọi nhân vật ở 1, 1. */
export function realmName(firstPath: PathId | undefined, realm = 1, stage = 1): string {
  const names = REALM_NAMES[firstPath == 'the' ? 'the' : 'linh'];
  const r = Math.min(Math.max(realm, 1), names.length);
  const s = Math.min(Math.max(stage, 1), STAGE_NAMES.length);
  return `${names[r - 1]} ${STAGE_NAMES[s - 1]}`;
}

export interface SheetPath {
  id: PathId;
  name: string;
  on: boolean;
  /** phần sức mạnh mạch này nhận, 0 tới 1 */
  share: number;
  /** "Công +18%" ... */
  effects: string[];
}

export interface CharSheet {
  name: string;
  realm: string;
  region: string;
  origin: string;
  paths: string;
  roots: string;
  /** linh căn theo thứ tự, kèm màu hệ */
  rootChips: { name: string; color: string }[];
  pathRows: SheetPath[];
  /** chỉ số chia nhóm Tấn công, Phòng thủ, Hồi phục */
  groups: { title: string; rows: [string, string][] }[];
  weapon: { held: string; spare: string | null; skills: string[]; bare: boolean };
  record: [string, string][];
}

export interface SheetRecord {
  kills: number;
  bossKills: number;
  playSeconds: number;
}

/** Phần trăm: dưới 10% thì một chữ số thập phân, còn lại số nguyên */
export function pct(v: number): string {
  const x = v * 100;
  const s = Math.abs(x) < 10 ? (Math.round(x * 10) / 10).toString() : Math.round(x).toString();
  return s.replace('.', ',') + '%';
}

const signed = (v: number) => (v >= 0 ? '+' : '-') + pct(Math.abs(v));

/** Mạch nâng gì, theo đúng hệ số trong heroStats (src/core/rules.ts) */
const PATH_EFFECTS: Record<PathId, [string, number][]> = {
  linh: [
    ['Công', 0.18],
    ['Sinh lực', -0.1],
  ],
  the: [
    ['Sinh lực', 0.22],
    ['Thủ', 0.35],
    ['Công', -0.04],
  ],
  hon: [
    ['Bạo kích', 0.15],
    ['Giảm hồi chiêu', 0.2],
    ['Xuyên giáp', 0.3],
    ['Sinh lực', -0.04],
  ],
};

export function playTime(sec: number): string {
  const m = Math.floor(sec / 60);
  if (m < 1) {
    return `${Math.floor(sec)} giây`;
  }
  const h = Math.floor(m / 60);
  return h ? `${h} giờ ${m % 60} phút` : `${m} phút`;
}

export function charSheet(p: Hero, rec: SheetRecord): CharSheet {
  const s = PATH_SHARE[build.path.length];
  const pathRows: SheetPath[] = (['linh', 'the', 'hon'] as PathId[]).map((id) => {
    const on = build.path.includes(id);
    const share = on ? s : 0;
    return {
      id,
      name: PATHS[id].n,
      on,
      share,
      effects: PATH_EFFECTS[id].map(([n, k]) => `${n} ${signed(k * (on ? s : 1))}`),
    };
  });
  const w = heldWeapon();
  const spare = spareWeapon();
  return {
    name: heroName || 'Vô danh',
    realm: realmName(build.path[0]),
    region: REGIONS[build.reg].dl,
    origin: ORIGINS[build.org].n,
    paths: build.path.map((q) => PATHS[q].n).join(', '),
    roots: build.root.map((r) => ELEMENTS[r].n).join(', '),
    rootChips: build.root.map((r) => ({ name: ELEMENTS[r].n, color: ELEMENTS[r].c })),
    pathRows,
    groups: [
      {
        title: 'Tấn công',
        rows: [
          ['Công', `${Math.round(p.atk)}`],
          ['Bạo kích', pct(p.crit)],
          ['Xuyên giáp', pct(p.pen)],
          ['Giảm hồi chiêu', pct(p.cooldownCut)],
          ['Thưởng linh căn', signed(p.rootBonus - 1)],
        ],
      },
      {
        title: 'Phòng thủ',
        rows: [
          ['Sinh lực', `${Math.round(p.hp)} / ${Math.round(p.max)}`],
          ['Thủ', `${Math.round(p.df)}`],
        ],
      },
      {
        title: 'Hồi phục',
        rows: [
          ['Linh lực', `${Math.round(p.mp)} / 100`],
          ['Hút sinh lực', pct(p.lifesteal)],
        ],
      },
    ],
    weapon: {
      held: w == 'tay' ? 'Tay không' : WEAPONS[w].n,
      spare: spare ? WEAPONS[spare].n : null,
      skills: skillSlots().map((k) => SKILLS[k].n),
      bare: w == 'tay',
    },
    record: [
      ['Quái đã hạ', `${rec.kills}`],
      ['Trùm đã hạ', `${rec.bossKills}`],
      ['Thời gian chơi', playTime(rec.playSeconds)],
    ],
  };
}
