// Nhân vật thử của thầy (T61, docs/68): dựng một bản lưu mở sẵn mọi thứ, theo cảnh giới, mức đồ, vũ khí, xuất thân đã chọn. Chỉ dựng dữ liệu, không vẽ gì.
import { capForRealm } from '../core/pham-cap';
import { beasts } from '../core/do-giam';
import { ARTS, ART_GRADES, MASTERY_TIERS, SKILL_RANKS } from '../data/cong-phap';
import { BM } from '../data/ban-menh';
import { SECRETS } from '../data/bi-canh';
import { DAN } from '../data/dan-duoc';
import { THU, THU_IDS, THU_KY_IDS, THU_LINH_IDS } from '../data/thu-cuoi';
import { DI_IDS, DI_SAN, DI_VAT } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import { NGOC_IDS } from '../data/ngoc-kham';
import { DEFAULT_LOOK, ORIGIN_CLOTH } from '../data/ngoai-hinh';
import { QUEST_LIST } from '../data/nhiem-vu';
import { PHAM } from '../data/pham-cap';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { TAP_VAT, TAP_VAT_PHAM } from '../data/tap-vat';
import { monThuong } from '../core/trang-bi';
import { AFFIX, GEAR, GEAR_BAG_CAP, GEAR_SLOTS, REN, type GearKind } from '../data/trang-bi';
import { ZONES } from '../data/the-gioi/dai-luc';
import { DAN_DIEN_SHARE, EXP_NEED, MACH_CAP_PER_KY, MACH_CAP_PER_REALM } from '../data/tu-vi';
import { THAP_DINH } from '../data/van-tam-thap';
import { WEAPONS } from '../data/weapons';
import type { SaveGearItem } from '../save/hanh-trang';
import { createNewSave, type SaveFile, type SaveWorld } from '../save/schema';
import type { BeastId, ElementId, OriginId, PathId, RegionId, WeaponId } from '../types';

/** Mức đồ: mở hết, đúng tầm người chơi thường, mới tới cảnh giới đó còn đồ xấu */
export type MucThu = 'full' | 'vua' | 'moi';
export const MUC_THU: Record<MucThu, { n: string; pham: number; ren: number; mach: number; tang: number }> = {
  full: { n: 'Mở hết: đồ Cực phẩm +15, mạch và công pháp tối đa', pham: 3, ren: REN.max, mach: 1, tang: 1 },
  vua: { n: 'Người chơi thường: đồ Trung phẩm +2, mạch và công pháp nửa chừng', pham: 1, ren: 2, mach: 0.5, tang: 0.5 },
  moi: { n: 'Vừa lên cảnh giới: đồ Hạ phẩm, chưa luyện mạch', pham: 0, ren: 0, mach: 0, tang: 0 },
};

export interface ChonThu {
  realm: number;
  stage: number;
  muc: MucThu;
  org: OriginId;
  beast: BeastId;
  path: PathId[];
  root: ElementId[];
  wp: [WeaponId, WeaponId];
}

export const CHON_DAU: ChonThu = {
  realm: 4,
  stage: 4,
  muc: 'full',
  org: 'tien',
  beast: 'ho_ly',
  path: ['linh', 'the', 'hon'],
  root: ['hoa', 'bang', 'loi'],
  wp: ['kiem', 'truong'],
};

export const TEN_THU = 'Người Thử';

const nhieu = <T extends string>(ids: string[], n: number) => Object.fromEntries(ids.map((k) => [k, n])) as Record<T, number>;
const TOP_CAP = Math.max(...Object.values(GEAR).map((d) => d.cap));

/** Dòng phụ chọn sẵn theo thứ tự này cho lần nào dựng cũng ra một món như nhau */
const DONG = ['crit', 'pen', 'max', 'atk'];

function mon(b: string, pham: number, r: number, el?: ElementId): SaveGearItem {
  const af = DONG.filter((s) => s != GEAR[b].main[0])
    .slice(0, PHAM[pham].lines)
    .map((s) => {
      const a = AFFIX.find((q) => q.s == s)!;
      return [a.s, Math.round(a.v * PHAM[pham].share * 1e4) / 1e4] as SaveGearItem['af'][number];
    });
  return { b, g: GEAR[b].cap * 4 + pham, r, af, ...(el && pham >= REN.hop.pham ? { el } : {}) };
}

/** Các món gốc của một loại đồ ở một cấp; binh khí trấn phái, kỳ trân xếp cuối */
const goc = (k: GearKind, cap: number, w?: WeaponId) =>
  Object.keys(GEAR)
    .filter((b) => GEAR[b].k == k && GEAR[b].cap == cap && !GEAR[b].dau && (!w || GEAR[b].w == w))
    .sort((a, b) => Number(!monThuong(a)) - Number(!monThuong(b)));

/** Đồ mặc đủ chín ô đúng cấp của cảnh giới, túi có thêm món khác loại để thay thử */
function sam(c: ChonThu): SaveFile['progress']['gear'] {
  const m = MUC_THU[c.muc];
  const cap = Math.min(TOP_CAP, capForRealm(c.realm));
  const eq: SaveFile['progress']['gear']['eq'] = {};
  const dung = new Set<string>();
  for (const s of GEAR_SLOTS) {
    const w = s.id == 'wp' ? c.wp[0] : s.id == 'wp2' ? c.wp[1] : undefined;
    const b = goc(s.kind, cap, w)[0] ?? goc(s.kind, 0, w)[0];
    dung.add(b);
    eq[s.id] = mon(b, m.pham, m.ren, c.root[0]);
  }
  if (c.muc == 'full' && c.realm >= BM.realm) {
    eq.wp!.bm = BM.need[BM.need.length - 1];
    eq.wp!.bmP = 2;
  }
  // chừa 12 ô trống để còn nhặt đồ
  const bag = Object.keys(GEAR)
    .filter((b) => !GEAR[b].dau && !dung.has(b))
    .sort(
      (a, b) =>
        Number(!!GEAR[b].ky) - Number(!!GEAR[a].ky) || GEAR[b].cap - GEAR[a].cap || Number(!!GEAR[b].w) - Number(!!GEAR[a].w),
    )
    .slice(0, GEAR_BAG_CAP - 12)
    .map((b) => mon(b, m.pham, 0));
  return { bag, eq };
}

/** Bản lưu của nhân vật thử. `cho` là chỗ đang đứng, bỏ trống thì về thôn đầu tiên. */
export function nhanVatThu(c: ChonThu = CHON_DAU, now = Date.now(), cho?: SaveWorld): SaveFile {
  const m = MUC_THU[c.muc];
  const wp = c.wp[0] == c.wp[1] ? [c.wp[0]] : [...c.wp];
  const save = createNewSave(
    now,
    {
      reg: 'tuyet',
      org: c.org,
      path: [...c.path],
      root: [...c.root],
      wp,
      look: { ...DEFAULT_LOOK, cloth: ORIGIN_CLOTH[c.org] },
      ...(c.org == 'yeu' ? { beast: c.beast } : {}),
    },
    TEN_THU,
  );
  const need = EXP_NEED[c.realm - 1][c.stage - 1];
  const ky = (c.realm - 1) * 4 + c.stage;
  const mach = Math.floor((MACH_CAP_PER_KY * ky + MACH_CAP_PER_REALM * (c.realm - 1)) * m.mach);
  const els = Object.keys(ELEMENTS) as ElementId[];
  // công pháp mạnh nhất hợp linh căn đứng đầu, sau đó tới bậc cao
  const arts = Object.keys(ARTS).sort(
    (a, b) => ARTS[b].g - ARTS[a].g || Number(ARTS[b].el == c.root[0]) - Number(ARTS[a].el == c.root[0]),
  );
  const tang = (id: string) => Math.max(1, Math.round(ART_GRADES[ARTS[id].g].max * m.tang));
  // mức thấp thì chỉ tu công pháp Hoàng cấp, như người mới tới
  const tu = arts.filter((id) => c.muc == 'full' || ARTS[id].g <= (c.muc == 'vua' ? 2 : 0));
  const p = save.progress;
  Object.assign(p, {
    realm: c.realm,
    stage: c.stage,
    // gần đầy: ngồi thiền vài giây là lên kỳ hoặc gọi được Thiên Kiếp
    exp: Math.floor(need * 0.98),
    linhKhi: Math.floor(need * DAN_DIEN_SHARE * 0.98),
    items: { yeuDan: 999, tinhHuyet: 999, yeuHon: nhieu(els, 999) },
    mach: { linh: mach, the: mach, hon: mach },
    lenh: nhieu<RegionId>(
      Object.keys(REGIONS).filter((r) => !REGIONS[r as RegionId].hoang),
      50,
    ),
    secrets: nhieu(Object.keys(SECRETS), 600),
    mastery: nhieu<WeaponId>(Object.keys(WEAPONS), MASTERY_TIERS[MASTERY_TIERS.length - 1].need),
    skillXp: nhieu(Object.keys(SKILLS), SKILL_RANKS[SKILL_RANKS.length - 1].need),
    arts: {
      known: Object.fromEntries(arts.map((id) => [id, { t: tang(id), x: 0 }])),
      chu: tu[0],
      phu: [tu[1], tu[2]],
      boss: [],
    },
    coin: 9_999_999,
    gear: sam({ ...c, wp: [wp[0], wp[1] ?? wp[0]] }),
    mat: { yeuCot: 99999, tinhThach: nhieu(els, 999), hoPhu: 50 },
    ngoc:
      c.muc == 'full'
        ? Object.fromEntries(
            NGOC_IDS.flatMap((id) => [
              [`${id}.5`, 60],
              [`${id}.7`, 12],
            ]),
          )
        : {},
    books: Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined || /_(linh|the|hon)$/.test(k)),
    junk: nhieu(
      Object.keys(TAP_VAT).flatMap((k) => TAP_VAT_PHAM.map((_, i) => `${k}.${i}`)),
      9,
    ),
    tran: Object.values(ZONES).flatMap((z) => (z.tran ? [z.id] : [])),
    dan: nhieu(Object.keys(DAN), 99),
    quai: Object.fromEntries(beasts().map((b) => [b.id, b.boss ? 10 : 200])),
  });
  // dị vật: mức đủ thì luyện trọn cả tám, còn thiếu một con nữa là dị tượng hiện để đấu thử ngay
  if (m.tang) {
    p.di = {
      dau: nhieu([...DI_IDS], c.muc == 'full' ? DI_SAN.can - 1 : 20),
      phan: nhieu([...DI_IDS], c.muc == 'full' ? 9 : 1),
      tang: nhieu([...DI_IDS], Math.max(1, Math.round(5 * m.tang) - 1 + Number(c.muc == 'full'))),
      dung: DI_IDS.find((d) => DI_VAT[d].el == c.root[0]) ?? null,
    };
  }
  // thú: mức đủ thì có hết trừ một con, để thử cả hai đường ký khế ước và đổi ngọc
  p.thu = {
    co: THU_IDS.filter((t) => (c.muc != 'full' ? t == 'o_van' : t != 'viem_lan')),
    duyen: { viem_lan: THU.viem_lan.can - 1 },
    ky: c.muc == 'full' ? THU_KY_IDS[THU_KY_IDS.length - 1] : 'o_van',
    linh: c.muc == 'full' ? 'lam_ho' : null,
    cuoi: true,
    // linh thú nuôi dở, đủ phiến để thử học yêu kỹ (T84)
    nuoi:
      c.muc == 'full'
        ? Object.fromEntries(THU_LINH_IDS.map((t, i) => [t, { cap: 30 + i * 3, exp: 0, sao: i % 6, xit: 0, ky: [] }]))
        : {},
    phien: 99,
  };
  p.nv.done = QUEST_LIST.map((q) => q.id);
  p.nv.diem = 999;
  p.pl.ngoc = 99_999;
  p.nt.co = Object.keys(NGOAI_TRANG);
  p.thap.cao = THAP_DINH;
  if (wp.length < 2) {
    delete p.gear.eq.wp2;
  }
  if (cho) {
    save.world = { ...cho };
  }
  return save;
}

/** Đọc lại lựa chọn đã cất; thiếu hoặc lạ thì lấy mặc định */
export function docChon(raw: unknown): ChonThu {
  const c = structuredClone(CHON_DAU);
  if (typeof raw != 'object' || !raw) {
    return c;
  }
  const r = raw as Record<string, unknown>;
  const trong = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= max;
  const ds = (v: unknown, dict: object, min: number, max: number) =>
    Array.isArray(v) &&
    v.length >= min &&
    v.length <= max &&
    new Set(v).size == v.length &&
    v.every((k) => typeof k == 'string' && Object.hasOwn(dict, k));
  if (trong(r.realm, EXP_NEED.length)) c.realm = r.realm as number;
  if (trong(r.stage, 4)) c.stage = r.stage as number;
  if (typeof r.muc == 'string' && Object.hasOwn(MUC_THU, r.muc)) c.muc = r.muc as MucThu;
  if (r.org == 'tien' || r.org == 'ma' || r.org == 'yeu') c.org = r.org as OriginId;
  if (typeof r.beast == 'string' && Object.hasOwn(BEASTS_MO, r.beast)) c.beast = r.beast as BeastId;
  if (ds(r.path, { linh: 1, the: 1, hon: 1 }, 1, 3)) c.path = r.path as PathId[];
  if (ds(r.root, ELEMENTS, 1, 3)) c.root = r.root as ElementId[];
  if (ds(r.wp, WEAPONS, 2, 2)) c.wp = r.wp as [WeaponId, WeaponId];
  return c;
}
const BEASTS_MO = { ho_ly: 1, ho: 1, xa: 1, ung: 1, quy: 1 };
