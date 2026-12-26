// Số liệu cho bảng nhân vật (docs/31). Lấy đúng giá trị trận đang dùng, làm tròn một lần khi hiện.
import { ORIGINS, PATHS, PATH_SHARE } from '../data/builds';
import { DANG_BINH } from '../data/dang-binh';
import { ELEMENTS } from '../data/elements';
import { REALM_NAMES, STAGE_NAMES } from '../data/realms';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { HO_THE, WEAPONS } from '../data/weapons';
import { ITEM_NAMES, MACH_ITEM, MACH_STEP } from '../data/tu-vi';
import type { HeldId, Hero, PathId, RegionId } from '../types';
import { dangO } from './dang-binh';
import { khiLine } from './linh-khi';
import { ganh } from './linh-luc';
import {
  canRefine,
  danDienCap,
  expNeed,
  itemCount,
  lenhCount,
  lenhName,
  machCap,
  machTotal,
  prog,
  refineCost,
  waitingBreakthrough,
} from './progress';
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
  /** số tầng đã luyện, món đang có, tên món */
  tang: number;
  items: number;
  itemName: string;
  /** "Công +5%" do tầng mang lại */
  tangFx: string;
  canRefine: boolean;
}

export interface SheetTuVi {
  exp: number;
  need: number;
  linhKhi: number;
  cap: number;
  /** Viên mãn đầy, chờ đột phá */
  waiting: boolean;
  /** tên kỳ kế tiếp */
  next: string;
  machTotal: number;
  machCap: number;
  cost: number;
  /** Bí cảnh lệnh các vùng đang có, dạng "Bí cảnh lệnh Băng Thiên: 2" (T28) */
  lenh: string[];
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
  tuVi: SheetTuVi;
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

/** Cầm món này thì mỗi đòn phải chịu nặng nhẹ ra sao (T45), nói cho người chơi ở lò rèn, bảng món và trang Nhân vật */
export function takenText(w: HeldId): string {
  const v = Math.round((HO_THE[w] - 1) * 100);
  return v < 0 ? `Mỗi đòn phải chịu nhẹ đi ${-v}%` : v > 0 ? `Mỗi đòn phải chịu nặng thêm ${v}%` : 'Đòn phải chịu giữ nguyên';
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

/** Phần tầng mạch mang lại, theo MACH_STEP */
const TANG_FX: Record<PathId, (n: number) => string> = {
  linh: (n) => `Công ${signed(MACH_STEP.linh.atk * n)}`,
  the: (n) => `Sinh lực ${signed(MACH_STEP.the.max * n)}, Thủ ${signed(MACH_STEP.the.df * n)}`,
  hon: (n) =>
    `Bạo kích ${signed(MACH_STEP.hon.crit * n)}, Xuyên giáp ${signed(MACH_STEP.hon.pen * n)}, Giảm hồi chiêu ${signed(MACH_STEP.hon.cooldownCut * n)}`,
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
      tang: prog.mach[id],
      items: itemCount(MACH_ITEM[id]),
      itemName: ITEM_NAMES[MACH_ITEM[id]],
      tangFx: TANG_FX[id](prog.mach[id]),
      canRefine: canRefine(id, build.path),
    };
  });
  const nextStage = prog.stage < 4 ? realmName(build.path[0], prog.realm, prog.stage + 1) : 'đột phá';
  const tuVi: SheetTuVi = {
    exp: prog.exp,
    need: expNeed(),
    linhKhi: prog.linhKhi,
    cap: danDienCap(),
    waiting: waitingBreakthrough(),
    next: nextStage,
    machTotal: machTotal(),
    machCap: machCap(),
    lenh: (Object.keys(prog.lenh) as RegionId[]).filter((r) => lenhCount(r) > 0).map((r) => `${lenhName(r)}: ${lenhCount(r)}`),
    cost: refineCost(),
  };
  const w = heldWeapon();
  const spare = spareWeapon();
  const dHeld = dangO(p.weaponIdx === 1 ? 'wp2' : 'wp');
  const dSpare = dangO(p.weaponIdx === 1 ? 'wp' : 'wp2');
  return {
    name: heroName || 'Vô danh',
    realm: realmName(build.path[0], prog.realm, prog.stage),
    region: REGIONS[build.reg].dl,
    origin: ORIGINS[build.org].n,
    paths: build.path.map((q) => PATHS[q].n).join(', '),
    roots: build.root.map((r) => ELEMENTS[r].n).join(', '),
    rootChips: build.root.map((r) => ({ name: ELEMENTS[r].n, color: ELEMENTS[r].c })),
    pathRows,
    tuVi,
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
          ['Linh lực', `${Math.round(p.mp)} / ${p.mpMax}`],
          ...(ganh() ? ([['Tiêu hao vì cưỡng vận', `+${Math.round(ganh() * 100)}%`]] as [string, string][]) : []),
          ['Linh khí nơi này', khiLine().replace('Linh khí ', '')],
          ['Hút sinh lực', pct(p.lifesteal)],
        ],
      },
    ],
    weapon: {
      held: w == 'tay' ? 'Tay không' : dHeld ? DANG_BINH[dHeld].n : WEAPONS[w].n,
      spare: spare ? (dSpare ? DANG_BINH[dSpare].n : WEAPONS[spare].n) : null,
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
