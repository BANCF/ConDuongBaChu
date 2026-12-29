// Khuôn dữ liệu bản lưu và hàm kiểm chặt từng trường (không dùng any).
import { BO_PRE } from '../data/bo-binh';
import { ORIGINS, PATHS } from '../data/builds';
import type { SoDiVat } from '../data/di-vat';
import type { SoCongTich } from '../data/cong-tich';
import type { SoKinhMach } from '../data/kinh-mach';
import type { SoThu } from '../data/thu-cuoi';
import type { SoTreo } from '../data/treo-may';
import { ELEMENTS } from '../data/elements';
import { BEASTS, BODIES, CLOTH_COLORS, DEFAULT_LOOK, HAIR_COLORS, SKIN_COLORS } from '../data/ngoai-hinh';
import { REGIONS } from '../data/regions';
import { ARTS } from '../data/cong-phap';
import { SKILLS } from '../data/skills';
import { CONTINENTS, ZONES } from '../data/the-gioi/dai-luc';
import { WEAPONS } from '../data/weapons';
import { chepPhucLoi, chepTu, chepVq, gieoHatVq, phucLoiMoi, tuMoi, vqMoi } from '../core/so-phuc-loi';
import { chepDi, diMoi } from '../core/so-di-vat';
import { chepCt, ctMoi } from '../core/so-cong-tich';
import { chepKm, kmMoi } from '../core/so-kinh-mach';
import { chepThu, thuMoi } from '../core/so-thu';
import { chepThap, thapMoi } from '../core/so-thap';
import { chepTreo, treoMoi } from '../core/so-treo';
import { chepYc, ycMoi, type SoYCanh } from '../core/so-y-canh';
import type {
  BeastId,
  BodyId,
  Build,
  ElementId,
  Look,
  OriginId,
  PathId,
  PhucLoi,
  RegionId,
  SoThap,
  SoVongQuay,
  TuNgoaiTrang,
  WeaponId,
  ZoneId,
  BoId,
} from '../types';
import { checkNameForm } from './name';
import { cloneTrove, createTrove, gonSo, validateTrove, type SaveTrove } from './hanh-trang';
import { cloneQuests, createQuests, validateQuests, type SaveQuests } from './nhiem-vu';
import { cloneSaveMon, createMon, validateMon, type SaveMon } from './tong-mon';
import { validatePhucLoi, validateTu } from './phuc-loi';
import { validateDi } from './di-vat';
import { validateThu } from './thu';
import { validateCt } from './cong-tich';
import { validateKm } from './kinh-mach';
import { validateThap } from './thap';
import { validateTreo } from './treo';
import { validateYc } from './y-canh';
import { validateVq } from './vong-quay';
import { NGUYEN_ANH } from '../data/hoi-sinh';
import { hasOwnKey, isNonNegFinite, isNonNegInt, isPosInt, isRecord, type ValidationResult } from './kiem';

export { hasOwnKey, isNonNegFinite, isNonNegInt, isPosInt, isRecord, type ValidationResult };

export const SAVE_VERSION = 27 as const;
export const SLOT_IDS = [1, 2, 3] as const;
export type SlotId = (typeof SLOT_IDS)[number];
export const MAX_IMPORT_BYTES = 200 * 1024;

/** Từ bản 6 có thêm linh thạch, trang bị, nguyên liệu rèn, sách chiêu, bộ chiêu nối (T31); từ bản 7 thêm tạp vật (T32), từ bản 8 thêm trận đã mở (T24), từ bản 9 thêm đan dược và quầy quý (T34), từ bản 10 thêm nhiệm vụ (T08), từ bản 11 thêm đồ giám yêu thú (T25), từ bản 12 thêm ngoại hình và bản thể trong build (T13), từ bản 13 thêm tông môn (T39), từ bản 14 thêm phúc lợi (T41) và tủ ngoại trang (T42), từ bản 15 thêm Vấn Tâm Tháp (T43) */
export interface SaveProgress extends SaveTrove {
  realm: number;
  stage: number;
  exp: number;
  failStreak: number;
  /** Từ bản 4 (T02, docs/11) */
  linhKhi: number;
  items: { yeuDan: number; tinhHuyet: number; yeuHon: Partial<Record<ElementId, number>> };
  mach: Record<PathId, number>;
  dropPity: number;
  /** Từ T28 (docs/32), bản lưu 4 thiếu thì lấy rỗng */
  lenh: Partial<Record<RegionId, number>>;
  secrets: Record<string, number>;
  /** Từ bản 5 (T29, docs/35): thuần thục vũ khí, số lần dùng chiêu, công pháp */
  mastery: Partial<Record<BoId, number>>;
  skillXp: Record<string, number>;
  arts: SaveArts;
  nv: SaveQuests;
  /** Từ bản 11 (T25): loài đã gặp và số con đã hạ */
  quai: Record<string, number>;
  /** Từ bản 13 (T39): tông môn, gia tộc đang theo */
  mon: SaveMon;
  /** Từ bản 14 (T41, T42): phúc lợi, sự kiện, ngoại trang */
  pl: PhucLoi;
  nt: TuNgoaiTrang;
  /** Từ bản 15 (T43): mốc trong tuần và phúc đang giữ */
  thap: SoThap;
  /** Từ bản 17 (T57): vòng quay cơ duyên */
  vq: SoVongQuay;
  /** Từ bản 18 (T58): dị vật thiên địa */
  di: SoDiVat;
  /** Từ bản 19 (T59): tọa kỵ và linh thú */
  thu: SoThu;
  /** Từ bản 20 (T79): sổ công tích */
  ct: SoCongTich;
  /** Từ bản 21 (T81): thiên phú kinh mạch */
  km: SoKinhMach;
  /** Từ bản 24 (T102): treo máy ngồi thiền */
  treo: SoTreo;
  /** Từ bản 25 (T105): ý cảnh vũ kỹ đã chọn */
  yc: SoYCanh;
  /** Từ bản 27 (T124): giây hồi còn lại của Tiểu Nguyên Anh */
  naCd: number;
}

export interface SaveArts {
  known: Record<string, { t: number; x: number }>;
  chu: string | null;
  phu: [string | null, string | null];
  boss: string[];
}

export const MAX_SAVE_REALM = 8;

export function createDefaultProgress(): SaveProgress {
  return {
    realm: 1,
    stage: 1,
    exp: 0,
    failStreak: 0,
    linhKhi: 0,
    items: { yeuDan: 0, tinhHuyet: 0, yeuHon: {} },
    mach: { linh: 0, the: 0, hon: 0 },
    dropPity: 0,
    lenh: {},
    secrets: {},
    mastery: {},
    skillXp: {},
    arts: { known: {}, chu: null, phu: [null, null], boss: [] },
    ...createTrove(),
    nv: createQuests(),
    quai: {},
    mon: createMon(),
    pl: phucLoiMoi(),
    nt: tuMoi(),
    thap: thapMoi(),
    vq: vqMoi(),
    di: diMoi(),
    thu: thuMoi(),
    ct: ctMoi(),
    km: kmMoi(),
    treo: treoMoi(),
    yc: ycMoi(),
    naCd: 0,
  };
}

export function cloneProgressSave(p: SaveProgress): SaveProgress {
  return {
    realm: p.realm,
    stage: p.stage,
    exp: p.exp,
    failStreak: p.failStreak,
    linhKhi: p.linhKhi,
    items: { yeuDan: p.items.yeuDan, tinhHuyet: p.items.tinhHuyet, yeuHon: { ...p.items.yeuHon } },
    mach: { linh: p.mach.linh, the: p.mach.the, hon: p.mach.hon },
    dropPity: p.dropPity,
    lenh: { ...p.lenh },
    secrets: { ...p.secrets },
    mastery: Object.fromEntries(Object.entries(p.mastery).map(([k, v]) => [k, gonSo(v, 2)])),
    skillXp: Object.fromEntries(Object.entries(p.skillXp).map(([k, v]) => [k, gonSo(v, 2)])),
    arts: {
      known: Object.fromEntries(Object.entries(p.arts.known).map(([k, v]) => [k, { t: v.t, x: gonSo(v.x, 2) }])),
      chu: p.arts.chu,
      phu: [p.arts.phu[0], p.arts.phu[1]],
      boss: [...p.arts.boss],
    },
    ...cloneTrove(p),
    nv: cloneQuests(p.nv),
    quai: { ...p.quai },
    mon: cloneSaveMon(p.mon),
    pl: chepPhucLoi(p.pl),
    nt: chepTu(p.nt),
    thap: chepThap(p.thap),
    vq: chepVq(p.vq),
    di: chepDi(p.di),
    thu: chepThu(p.thu),
    ct: chepCt(p.ct),
    km: chepKm(p.km),
    treo: chepTreo(p.treo),
    yc: chepYc(p.yc),
    naCd: gonSo(p.naCd ?? 0, 1),
  };
}

export interface SaveStats {
  wins: number;
  losses: number;
  kills: number;
  bossKills: number;
}

export interface SaveWorld {
  zone: ZoneId;
  x: number;
  y: number;
}

export interface SaveFile {
  version: typeof SAVE_VERSION;
  createdAt: number;
  updatedAt: number;
  playSeconds: number;
  /** Đạo hiệu. Để trống là nhân vật tạo từ trước khi có phần đặt tên. */
  name: string;
  build: Build;
  progress: SaveProgress;
  stats: SaveStats;
  world: SaveWorld;
}

/** Nhân vật mới bắt đầu ở khu 1 của đại lục đã chọn (T24) */
export function createDefaultWorld(reg: RegionId = 'tuyet'): SaveWorld {
  const home = ZONES[(CONTINENTS.find((c) => c.region === reg) ?? CONTINENTS[0]).home];
  return {
    zone: home.id,
    x: home.spawn.x,
    y: home.spawn.y,
  };
}

export function cloneWorld(w: SaveWorld): SaveWorld {
  return {
    zone: w.zone,
    x: w.x,
    y: w.y,
  };
}

/** Nhân vật mới: chỉ có đại lục, xuất thân, đại đạo, linh căn. Vũ khí nhận trong game. */
export function createDefaultBuild(): Build {
  return {
    reg: 'tuyet',
    org: 'tien',
    path: ['linh'],
    root: ['hoa'],
    wp: [],
    look: { ...DEFAULT_LOOK },
  };
}

export function cloneBuild(b: Build): Build {
  return {
    reg: b.reg,
    org: b.org,
    path: [...b.path],
    root: [...b.root],
    wp: [...b.wp],
    look: { ...b.look },
    ...(b.beast ? { beast: b.beast } : {}),
  };
}

export function cloneSave(s: SaveFile): SaveFile {
  return {
    version: s.version,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    playSeconds: s.playSeconds,
    name: s.name,
    build: cloneBuild(s.build),
    progress: cloneProgressSave(s.progress),
    stats: {
      wins: s.stats.wins,
      losses: s.stats.losses,
      kills: s.stats.kills,
      bossKills: s.stats.bossKills,
    },
    world: cloneWorld(s.world),
  };
}

export function createNewSave(now = Date.now(), initialBuild?: Build, name = ''): SaveFile {
  const progress = createDefaultProgress();
  progress.vq = vqMoi(gieoHatVq(now, name));
  return {
    version: SAVE_VERSION,
    createdAt: now,
    updatedAt: now,
    playSeconds: 0,
    name,
    build: initialBuild ? cloneBuild(initialBuild) : createDefaultBuild(),
    progress,
    stats: {
      wins: 0,
      losses: 0,
      kills: 0,
      bossKills: 0,
    },
    world: createDefaultWorld(initialBuild?.reg),
  };
}

function validateUniqueList<T extends object>(
  raw: unknown,
  dict: T,
  minLen: number,
  maxLen: number,
  label: string,
): ValidationResult<(keyof T & string)[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, error: `Danh sách ${label} phải là mảng.` };
  }
  if (raw.length < minLen || raw.length > maxLen) {
    return { ok: false, error: `Số lượng ${label} phải từ ${minLen} đến ${maxLen}.` };
  }
  const out: (keyof T & string)[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!hasOwnKey(dict, item)) {
      return { ok: false, error: `Mã ${label} không hợp lệ.` };
    }
    if (seen.has(item)) {
      return { ok: false, error: `Danh sách ${label} có mục bị trùng.` };
    }
    seen.add(item);
    out.push(item);
  }
  return { ok: true, value: out };
}

/** Dáng phải đúng giới, số màu phải có trong danh sách (docs/29) */
export function validateLook(raw: unknown): ValidationResult<Look> {
  if (!isRecord(raw) || !hasOwnKey(BODIES, raw.body)) {
    return { ok: false, error: 'Mã dáng người không hợp lệ.' };
  }
  if (raw.sex !== BODIES[raw.body].sex) {
    return { ok: false, error: 'Dáng người không đúng giới đã chọn.' };
  }
  const color = (v: unknown, list: unknown[]) => isNonNegInt(v) && v < list.length;
  if (!color(raw.hair, HAIR_COLORS) || !color(raw.cloth, CLOTH_COLORS) || !color(raw.skin, SKIN_COLORS)) {
    return { ok: false, error: 'Màu tóc, màu áo hoặc màu da không hợp lệ.' };
  }
  return {
    ok: true,
    value: {
      sex: BODIES[raw.body].sex,
      body: raw.body as BodyId,
      hair: raw.hair as number,
      cloth: raw.cloth as number,
      skin: raw.skin as number,
    },
  };
}

export function validateBuild(raw: unknown): ValidationResult<Build> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Bộ nhân vật không đúng định dạng.' };
  }
  if (!hasOwnKey(REGIONS, raw.reg) || REGIONS[raw.reg].hoang) {
    return { ok: false, error: 'Mã nơi khởi đầu không hợp lệ.' };
  }
  if (!hasOwnKey(ORIGINS, raw.org)) {
    return { ok: false, error: 'Mã xuất thân không hợp lệ.' };
  }
  const pathRes = validateUniqueList(raw.path, PATHS, 1, 3, 'đại đạo');
  if ('error' in pathRes) {
    return pathRes;
  }
  const rootRes = validateUniqueList(raw.root, ELEMENTS, 1, 3, 'linh căn');
  if ('error' in rootRes) {
    return rootRes;
  }
  const wpRes = validateUniqueList(raw.wp, WEAPONS, 0, 2, 'vũ khí');
  if ('error' in wpRes) {
    return wpRes;
  }
  const lookRes = validateLook(raw.look);
  if ('error' in lookRes) {
    return lookRes;
  }
  // chỉ Yêu tu có bản thể, và phải là bản thể đã mở
  const yeu = raw.org === 'yeu';
  if (yeu ? !hasOwnKey(BEASTS, raw.beast) || !BEASTS[raw.beast].mo : raw.beast !== undefined) {
    return { ok: false, error: 'Bản thể không hợp lệ.' };
  }
  return {
    ok: true,
    value: {
      reg: raw.reg as RegionId,
      org: raw.org as OriginId,
      path: pathRes.value as PathId[],
      root: rootRes.value as ElementId[],
      wp: wpRes.value as WeaponId[],
      look: lookRes.value,
      ...(yeu ? { beast: raw.beast as BeastId } : {}),
    },
  };
}

export function validateWorld(raw: unknown): ValidationResult<SaveWorld> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Thiếu hoặc sai vị trí trong thế giới.' };
  }
  if (!hasOwnKey(ZONES, raw.zone)) {
    return { ok: false, error: 'Mã khu trong thế giới không hợp lệ.' };
  }
  const z = ZONES[raw.zone];
  if (!isNonNegFinite(raw.x) || !isNonNegFinite(raw.y) || raw.x > z.w || raw.y > z.h) {
    return { ok: false, error: 'Tọa độ trong khu không hợp lệ.' };
  }
  return {
    ok: true,
    value: {
      zone: raw.zone as ZoneId,
      x: raw.x,
      y: raw.y,
    },
  };
}

/** Thuần thục, số lần dùng chiêu, công pháp (T29). Mã lạ thì bỏ qua, không làm hỏng cả bản lưu. */
function validateGrowth(raw: Record<string, unknown>): ValidationResult<Pick<SaveProgress, 'mastery' | 'skillXp' | 'arts'>> {
  const { mastery = {}, skillXp = {}, arts = {} } = raw;
  if (!isRecord(mastery) || !isRecord(skillXp) || !isRecord(arts)) {
    return { ok: false, error: 'Thuần thục vũ khí hoặc công pháp không hợp lệ.' };
  }
  const m: Partial<Record<BoId, number>> = {};
  for (const [w, n] of Object.entries(mastery)) {
    if (!isNonNegFinite(n)) {
      return { ok: false, error: 'Điểm thuần thục vũ khí không hợp lệ.' };
    }
    if (Object.hasOwn(WEAPONS, w) || Object.hasOwn(BO_PRE, w)) {
      m[w as BoId] = n;
    }
  }
  const sx: Record<string, number> = {};
  for (const [k, n] of Object.entries(skillXp)) {
    if (!isNonNegInt(n)) {
      return { ok: false, error: 'Số lần dùng chiêu không hợp lệ.' };
    }
    if (Object.hasOwn(SKILLS, k)) {
      sx[k] = n;
    }
  }
  const { known = {}, chu = null, phu = [null, null], boss = [] } = arts;
  if (!isRecord(known) || !Array.isArray(phu) || phu.length != 2 || !Array.isArray(boss)) {
    return { ok: false, error: 'Công pháp trong bản lưu không hợp lệ.' };
  }
  const kn: Record<string, { t: number; x: number }> = {};
  for (const [id, v] of Object.entries(known)) {
    if (!isRecord(v) || !isPosInt(v.t) || !isNonNegFinite(v.x) || v.t > 9) {
      return { ok: false, error: 'Tầng công pháp không hợp lệ.' };
    }
    if (Object.hasOwn(ARTS, id)) {
      kn[id] = { t: v.t, x: v.x };
    }
  }
  const slot = (v: unknown) => (typeof v == 'string' && Object.hasOwn(kn, v) ? v : null);
  const p0 = slot(phu[0]);
  const p1 = slot(phu[1]);
  const c = slot(chu);
  return {
    ok: true,
    value: {
      mastery: m,
      skillXp: sx,
      arts: {
        known: kn,
        chu: c,
        phu: [p0 != c ? p0 : null, p1 != c && p1 != p0 ? p1 : null],
        boss: boss.filter((b): b is string => typeof b == 'string' && /^[a-z_]{1,40}$/.test(b)),
      },
    },
  };
}

function validateProgress(raw: Record<string, unknown>): ValidationResult<SaveProgress> {
  const { realm, stage, exp, failStreak, linhKhi, items, mach, dropPity, lenh = {}, secrets = {} } = raw;
  if (!isPosInt(realm) || !isPosInt(stage) || realm > MAX_SAVE_REALM || stage > 4) {
    return { ok: false, error: 'Cảnh giới hoặc tầng tu luyện không hợp lệ.' };
  }
  if (!isNonNegFinite(exp) || !isNonNegInt(failStreak)) {
    return { ok: false, error: 'Tu vi hoặc số lần đột phá hỏng không hợp lệ.' };
  }
  if (!isNonNegFinite(linhKhi) || !isNonNegInt(dropPity)) {
    return { ok: false, error: 'Linh khí trong đan điền không hợp lệ.' };
  }
  if (!isRecord(items) || !isNonNegInt(items.yeuDan) || !isNonNegInt(items.tinhHuyet) || !isRecord(items.yeuHon)) {
    return { ok: false, error: 'Món rơi trong bản lưu không hợp lệ.' };
  }
  const yeuHon: Partial<Record<ElementId, number>> = {};
  for (const [el, n] of Object.entries(items.yeuHon)) {
    if (!Object.hasOwn(ELEMENTS, el) || !isNonNegInt(n)) {
      return { ok: false, error: 'Yêu hồn trong bản lưu không hợp lệ.' };
    }
    yeuHon[el as ElementId] = n;
  }
  if (!isRecord(mach) || !isNonNegInt(mach.linh) || !isNonNegInt(mach.the) || !isNonNegInt(mach.hon)) {
    return { ok: false, error: 'Tầng ba mạch không hợp lệ.' };
  }
  if (!isRecord(lenh) || !isRecord(secrets)) {
    return { ok: false, error: 'Bí cảnh lệnh hoặc kỷ lục bí cảnh không hợp lệ.' };
  }
  const lenhOk: Partial<Record<RegionId, number>> = {};
  for (const [r, n] of Object.entries(lenh)) {
    if (!Object.hasOwn(REGIONS, r) || !isNonNegInt(n)) {
      return { ok: false, error: 'Bí cảnh lệnh không hợp lệ.' };
    }
    lenhOk[r as RegionId] = n;
  }
  const secretsOk: Record<string, number> = {};
  for (const [id, sec] of Object.entries(secrets)) {
    if (!/^[a-z_]{1,40}$/.test(id) || !isNonNegFinite(sec)) {
      return { ok: false, error: 'Kỷ lục bí cảnh không hợp lệ.' };
    }
    secretsOk[id] = sec;
  }
  const { quai = {} } = raw;
  if (!isRecord(quai)) {
    return { ok: false, error: 'Đồ giám yêu thú không hợp lệ.' };
  }
  const quaiOk: Record<string, number> = {};
  for (const [id, n] of Object.entries(quai)) {
    if (!/^[a-z_.]{1,40}$/.test(id) || !isNonNegInt(n)) {
      return { ok: false, error: 'Đồ giám yêu thú không hợp lệ.' };
    }
    quaiOk[id] = n;
  }
  const growth = validateGrowth(raw);
  if ('error' in growth) {
    return growth;
  }
  const trove = validateTrove(raw);
  if ('error' in trove) {
    return trove;
  }
  const quests = validateQuests(raw.nv);
  if ('error' in quests) {
    return quests;
  }
  const mon = validateMon(raw.mon);
  if ('error' in mon) {
    return mon;
  }
  const pl = validatePhucLoi(raw.pl);
  if ('error' in pl) {
    return pl;
  }
  const nt = validateTu(raw.nt);
  if ('error' in nt) {
    return nt;
  }
  const thap = validateThap(raw.thap);
  if ('error' in thap) {
    return thap;
  }
  const vq = validateVq(raw.vq);
  if ('error' in vq) {
    return vq;
  }
  const di = validateDi(raw.di);
  if ('error' in di) {
    return di;
  }
  const thu = validateThu(raw.thu);
  if ('error' in thu) {
    return thu;
  }
  const ct = validateCt(raw.ct);
  if ('error' in ct) {
    return ct;
  }
  const km = validateKm(raw.km, { linh: mach.linh, the: mach.the, hon: mach.hon });
  if ('error' in km) {
    return km;
  }
  const treo = validateTreo(raw.treo);
  if ('error' in treo) {
    return treo;
  }
  const yc = validateYc(raw.yc);
  if ('error' in yc) {
    return yc;
  }
  const naCdRaw = raw.naCd === undefined ? 0 : raw.naCd;
  if (!isNonNegFinite(naCdRaw)) {
    return { ok: false, error: 'Thời gian hồi Tiểu Nguyên Anh không hợp lệ.' };
  }
  const naCd = Math.min(naCdRaw, NGUYEN_ANH.hoiMax);
  return {
    ok: true,
    value: {
      ...growth.value,
      ...trove.value,
      nv: quests.value,
      quai: quaiOk,
      mon: mon.value,
      pl: pl.value,
      nt: nt.value,
      thap: thap.value,
      vq: vq.value,
      di: di.value,
      thu: thu.value,
      ct: ct.value,
      km: km.value,
      treo: treo.value,
      yc: yc.value,
      naCd,
      realm,
      stage,
      exp,
      failStreak,
      linhKhi,
      items: { yeuDan: items.yeuDan, tinhHuyet: items.tinhHuyet, yeuHon },
      mach: { linh: mach.linh, the: mach.the, hon: mach.hon },
      dropPity,
      lenh: lenhOk,
      secrets: secretsOk,
    },
  };
}

export function validateSave(raw: unknown): ValidationResult<SaveFile> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Dữ liệu bản lưu phải là đối tượng JSON.' };
  }
  if (raw.version !== SAVE_VERSION) {
    return { ok: false, error: 'Phiên bản bản lưu không khớp.' };
  }
  if (!isNonNegFinite(raw.createdAt) || !isNonNegFinite(raw.updatedAt) || !isNonNegFinite(raw.playSeconds)) {
    return { ok: false, error: 'Thời gian lưu hoặc thời gian chơi không hợp lệ.' };
  }
  if (typeof raw.name !== 'string') {
    return { ok: false, error: 'Thiếu đạo hiệu của nhân vật.' };
  }
  if (raw.name !== '') {
    const nameRes = checkNameForm(raw.name);
    if (nameRes.ok === false || nameRes.name !== raw.name) {
      return { ok: false, error: 'Đạo hiệu trong bản lưu không hợp lệ.' };
    }
  }
  const buildRes = validateBuild(raw.build);
  if ('error' in buildRes) {
    return buildRes;
  }
  if (!isRecord(raw.progress)) {
    return { ok: false, error: 'Thiếu hoặc sai phần tiến trình tu luyện.' };
  }
  const progRes = validateProgress(raw.progress);
  if ('error' in progRes) {
    return progRes;
  }
  if (!isRecord(raw.stats)) {
    return { ok: false, error: 'Thiếu hoặc sai phần thống kê chiến đấu.' };
  }
  const { wins, losses, kills, bossKills } = raw.stats;
  if (!isNonNegInt(wins) || !isNonNegInt(losses) || !isNonNegInt(kills) || !isNonNegInt(bossKills)) {
    return { ok: false, error: 'Chỉ số thống kê phải là số nguyên không âm.' };
  }
  const worldRes = validateWorld(raw.world);
  if ('error' in worldRes) {
    return worldRes;
  }
  return {
    ok: true,
    value: {
      version: SAVE_VERSION,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      playSeconds: raw.playSeconds,
      name: raw.name,
      build: cloneBuild(buildRes.value),
      progress: progRes.value,
      stats: {
        wins,
        losses,
        kills,
        bossKills,
      },
      world: cloneWorld(worldRes.value),
    },
  };
}

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}
