// Tu vi, cảnh giới, linh khí trong đan điền, món rơi và tầng ba mạch (docs/11). Chỉ luật, không vẽ.
import { CANH, LINH_LUC, UY_AP } from '../data/canh-gioi';
import {
  DAN_DIEN_SHARE,
  DIFF_TABLE,
  DIRECT_SHARE,
  DROP_BOSS,
  DROP_PITY,
  DROP_RATE,
  EXP_NEED,
  KILL_BASE,
  KILL_KIND,
  KILL_PACE,
  KILL_STAGE_STEP,
  MACH_CAP_PER_KY,
  MACH_CAP_PER_REALM,
  MACH_ITEM,
  ORIGIN_RATE,
  REFINE_ITEMS_PER_REALM,
  ROOT_RATE,
} from '../data/tu-vi';
import type { SoTreo } from '../data/treo-may';
import { chepPhucLoi, chepTu, chepVq, phucLoiMoi, tuMoi, vqMoi } from './so-phuc-loi';
import { chepDi, diMoi } from './so-di-vat';
import { chepCt, ctMoi } from './so-cong-tich';
import { chepKm, kmMoi } from './so-kinh-mach';
import { chepTreo, treoMoi } from './so-treo';
import { chepYc, ycMoi, type SoYCanh } from './so-y-canh';
import { chepThu, thuMoi } from './so-thu';
import { chepThap, thapMoi } from './so-thap';
import type { ElementId, PathId, PhucLoi, QuestLog, RegionId, SoThap, SoVongQuay, TuNgoaiTrang, ZoneId, BoId } from '../types';
import { REGIONS } from '../data/regions';
import type { GearSlot, GearStat } from '../data/trang-bi';
import type { NgocId } from '../data/ngoc-kham';
import type { SoDiVat } from '../data/di-vat';
import type { SoCongTich } from '../data/cong-tich';
import { HUYET_MOI_KINH, XUNG, type SoKinhMach } from '../data/kinh-mach';
import type { SoThu } from '../data/thu-cuoi';
import type { ViecLoai } from '../data/tong-mon';
import { trainArts } from './cong-phap';
import { emit } from './events';
import { rand } from './math';

export type ItemKind = 'yeuDan' | 'tinhHuyet' | 'yeuHon';

/** Một công pháp đã lĩnh ngộ: tầng và tu vi đã vào tầng đang luyện */
export interface ArtProgress {
  t: number;
  x: number;
}

/** Công pháp (T29, docs/35) */
export interface ArtsState {
  known: Record<string, ArtProgress>;
  /** mã công pháp chủ tu, hoặc null */
  chu: string | null;
  /** hai ô phụ tu */
  phu: [string | null, string | null];
  /** trùm đã rơi công pháp riêng lần đầu */
  boss: string[];
}

export const defaultArts = (): ArtsState => ({ known: {}, chu: null, phu: [null, null], boss: [] });

export const cloneArts = (a: ArtsState): ArtsState => ({
  known: Object.fromEntries(Object.entries(a.known).map(([k, v]) => [k, { t: v.t, x: v.x }])),
  chu: a.chu,
  phu: [a.phu[0], a.phu[1]],
  boss: [...a.boss],
});

/** Một món trang bị (T31, docs/37): món gốc, bậc phẩm cấp, cường hóa, dòng phụ, hệ tương hợp đã khai */
export interface GearItem {
  b: string;
  g: number;
  r: number;
  af: [GearStat, number][];
  el?: ElementId;
  /** tu vi của vũ khí bản mệnh (T10, docs/43); món thường thì không có */
  bm?: number;
  /** đã thăng phẩm mấy lần nhờ linh tính */
  bmP?: number;
  /** ngọc đã khảm [loại, bậc 1..8] (T83, docs/91) */
  ng?: [NgocId, number][];
}

export interface GearState {
  bag: GearItem[];
  eq: Partial<Record<GearSlot, GearItem>>;
}

/** Nguyên liệu rèn */
export interface ForgeMat {
  yeuCot: number;
  tinhThach: Partial<Record<ElementId, number>>;
  /** Hộ Khí Phù bảo vệ món khi cường hóa xịt từ +6 trở đi (T82) */
  hoPhu: number;
}

/** Quầy quý của Đa Bảo Các (T34): còn bấy nhiêu yêu thú nữa thì đổi hàng, các món đang bày, số Bí cảnh lệnh còn bán */
export interface Quay {
  left: number;
  hang: GearItem[];
  lenh: number;
}

export const cloneGearItem = (i: GearItem): GearItem => ({
  b: i.b,
  g: i.g,
  r: i.r,
  af: i.af.map(([s, v]) => [s, v]),
  ...(i.el ? { el: i.el } : {}),
  ...(i.bm !== undefined ? { bm: i.bm } : {}),
  ...(i.bmP ? { bmP: i.bmP } : {}),
  ...(i.ng?.length ? { ng: i.ng.map(([id, b]) => [id, b] as [NgocId, number]) } : {}),
});

export const cloneGear = (s: GearState): GearState => ({
  bag: s.bag.map(cloneGearItem),
  eq: Object.fromEntries(Object.entries(s.eq).map(([k, v]) => [k, cloneGearItem(v!)])),
});

export const defaultQuestLog = (): QuestLog => ({ active: {}, done: [], theo: [], diem: 0 });

export const cloneQuestLog = (q: QuestLog): QuestLog => ({
  active: Object.fromEntries(Object.entries(q.active).map(([k, v]) => [k, [...v]])),
  done: [...q.done],
  theo: [...q.theo],
  diem: q.diem,
});

/** Một việc của tông môn: loại, đối tượng, số cần và số đã làm (T39) */
export interface MonViec {
  k: ViecLoai;
  la: string;
  n: number;
  at: number;
}

/** Tông môn, gia tộc đang theo (T39, docs/46) */
export interface MonState {
  id: string | null;
  /** công còn để đổi đồ, tổng công từ lúc vào (tính bậc) */
  cong: number;
  tong: number;
  viec: MonViec[];
  /** mang tiếng tà: từng theo phe phản diện mà chưa rửa tay */
  ta: boolean;
}

export const defaultMon = (): MonState => ({ id: null, cong: 0, tong: 0, viec: [], ta: false });
export const cloneMon = (m: MonState): MonState => ({ ...m, viec: m.viec.map((v) => ({ ...v })) });

export interface Progress {
  realm: number;
  stage: number;
  exp: number;
  failStreak: number;
  linhKhi: number;
  items: { yeuDan: number; tinhHuyet: number; yeuHon: Partial<Record<ElementId, number>> };
  mach: Record<PathId, number>;
  dropPity: number;
  /** Bí cảnh lệnh theo vùng (T28, docs/32) */
  lenh: Partial<Record<RegionId, number>>;
  /** số giây nhanh nhất mỗi bí cảnh đã qua */
  secrets: Record<string, number>;
  /** điểm thuần thục từng vũ khí (T29) */
  mastery: Partial<Record<BoId, number>>;
  /** số lần dùng từng chiêu khi có quái gần (T29) */
  skillXp: Record<string, number>;
  arts: ArtsState;
  /** linh thạch, trang bị, nguyên liệu rèn, sách chiêu trái đạo đã học, bộ chiêu nối từng vũ khí (T31) */
  coin: number;
  gear: GearState;
  mat: ForgeMat;
  books: string[];
  sets: Partial<Record<BoId, string[]>>;
  /** tạp vật để bán, khóa 'nanh.0' là món và phẩm (T32) */
  junk: Record<string, number>;
  /** các khu có Truyền Tống Trận đã kích hoạt (T24) */
  tran: ZoneId[];
  /** đan dược trong túi, và số giây còn ngấm của viên đã uống (T34) */
  dan: Record<string, number>;
  danT: Record<string, number>;
  quay: Quay;
  /** nhiệm vụ đang làm, đã xong, đang theo dõi, điểm Hệ Thống (T08) */
  nv: QuestLog;
  /** đồ giám yêu thú (T25): có mã là đã gặp, số là đã hạ bao nhiêu con */
  quai: Record<string, number>;
  /** tông môn, gia tộc (T39) */
  mon: MonState;
  /** phúc lợi, sự kiện (T41) và ngoại trang (T42) */
  pl: PhucLoi;
  nt: TuNgoaiTrang;
  /** Vấn Tâm Tháp (T43) */
  thap: SoThap;
  /** Vòng quay cơ duyên (T57) */
  vq: SoVongQuay;
  /** Dị vật thiên địa (T58) */
  di: SoDiVat;
  /** Tọa kỵ và linh thú (T59) */
  thu: SoThu;
  /** Sổ công tích (T79) */
  ct: SoCongTich;
  /** Kinh mạch: thiên phú đã học, số lần xung hỏng đang dồn (T81) */
  km: SoKinhMach;
  /** Kho ngọc khảm (T83): khóa "loai.bac" -> số viên */
  ngoc: Record<string, number>;
  /** Treo máy ngồi thiền (T102) */
  treo: SoTreo;
  /** Ý cảnh vũ kỹ đã chọn (T105): mã chiêu -> mã ý cảnh */
  yc: SoYCanh;
  /** Giây hồi còn lại của Tiểu Nguyên Anh (T124) */
  naCd: number;
}

export const MAX_REALM = EXP_NEED.length;

export function defaultProgress(): Progress {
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
    arts: defaultArts(),
    coin: 0,
    gear: { bag: [], eq: {} },
    mat: { yeuCot: 0, tinhThach: {}, hoPhu: 0 },
    books: [],
    sets: {},
    junk: {},
    tran: [],
    dan: {},
    danT: {},
    quay: { left: 0, hang: [], lenh: 0 },
    nv: defaultQuestLog(),
    quai: {},
    mon: defaultMon(),
    pl: phucLoiMoi(),
    nt: tuMoi(),
    thap: thapMoi(),
    vq: vqMoi(),
    di: diMoi(),
    thu: thuMoi(),
    ct: ctMoi(),
    km: kmMoi(),
    ngoc: {},
    treo: treoMoi(),
    yc: ycMoi(),
    naCd: 0,
  };
}

export function cloneProgress(p: Progress): Progress {
  return {
    ...p,
    items: { yeuDan: p.items.yeuDan, tinhHuyet: p.items.tinhHuyet, yeuHon: { ...p.items.yeuHon } },
    mach: { ...p.mach },
    lenh: { ...p.lenh },
    secrets: { ...p.secrets },
    mastery: { ...(p.mastery ?? {}) },
    skillXp: { ...(p.skillXp ?? {}) },
    arts: cloneArts(p.arts ?? defaultArts()),
    coin: p.coin ?? 0,
    gear: cloneGear(p.gear ?? { bag: [], eq: {} }),
    mat: { yeuCot: p.mat?.yeuCot ?? 0, tinhThach: { ...(p.mat?.tinhThach ?? {}) }, hoPhu: p.mat?.hoPhu ?? 0 },
    books: [...(p.books ?? [])],
    sets: Object.fromEntries(Object.entries(p.sets ?? {}).map(([k, v]) => [k, [...v!]])),
    junk: { ...(p.junk ?? {}) },
    tran: [...(p.tran ?? [])],
    dan: { ...(p.dan ?? {}) },
    danT: { ...(p.danT ?? {}) },
    quay: { left: p.quay?.left ?? 0, hang: (p.quay?.hang ?? []).map(cloneGearItem), lenh: p.quay?.lenh ?? 0 },
    nv: cloneQuestLog(p.nv ?? defaultQuestLog()),
    quai: { ...(p.quai ?? {}) },
    mon: cloneMon(p.mon ?? defaultMon()),
    pl: chepPhucLoi(p.pl ?? phucLoiMoi()),
    nt: chepTu(p.nt ?? tuMoi()),
    thap: chepThap(p.thap ?? thapMoi()),
    vq: chepVq(p.vq ?? vqMoi()),
    di: chepDi(p.di ?? diMoi()),
    thu: chepThu(p.thu ?? thuMoi()),
    ct: chepCt(p.ct ?? ctMoi()),
    km: chepKm(p.km ?? kmMoi()),
    ngoc: { ...(p.ngoc ?? {}) },
    treo: chepTreo(p.treo ?? treoMoi()),
    yc: chepYc(p.yc ?? ycMoi()),
    naCd: p.naCd ?? 0,
  };
}

/** Tiến trình của nhân vật đang chơi */
export let prog: Progress = defaultProgress();

/** Trỏ sang tiến trình khác, trả lại cái cũ. Chỉ `trongVan` ở state.ts dùng (O07A). */
export function datProg(p: Progress): Progress {
  const cu = prog;
  prog = p;
  return cu;
}

export function setProgress(p: Progress) {
  Object.assign(prog, cloneProgress(p));
}

/** Kỳ đánh số liền: Luyện Khí Sơ kỳ là 0, Độ Kiếp Viên mãn là 31 */
export const kyIndex = (realm: number, stage: number) => (realm - 1) * 4 + (stage - 1);

/** Hệ số chỉ số của người và quái (T55, data/canh-gioi.ts) */
export const realmFactor = (realm: number, stage: number) => CANH.dai ** (realm - 1) * (1 + CANH.ky * (stage - 1));

/** Linh lực tối đa ở một cảnh giới */
export const linhLucMax = (realm: number, stage: number) => LINH_LUC.goc + LINH_LUC.dai * (realm - 1) + LINH_LUC.ky * (stage - 1);

/** Uy áp của một con quái với người đang chơi: [đòn mình lên nó, đòn nó lên mình] */
export function uyAp(e: { realm?: number; stage?: number }): [number, number] {
  const d = kyIndex(e.realm ?? prog.realm, e.stage ?? prog.stage) - kyIndex(prog.realm, prog.stage);
  return UY_AP[Math.max(-4, Math.min(4, d))];
}

export const expNeed = (realm = prog.realm, stage = prog.stage) => EXP_NEED[realm - 1][stage - 1];

/** Viên mãn đầy tu vi thì chờ đột phá (T03) */
export const waitingBreakthrough = () => prog.stage == 4 && prog.exp >= expNeed();

export const danDienCap = () => Math.round(expNeed() * DAN_DIEN_SHARE);

/** Dòng trong bảng chênh lệch, d ngoài khoảng thì lấy đầu mút */
export function diffRow(d: number) {
  const k = Math.max(-4, Math.min(4, Math.round(d)));
  return DIFF_TABLE.find((r) => r.d == k)!;
}

export type FoeClass = keyof typeof KILL_KIND;

export interface KillInfo {
  realm: number;
  stage: number;
  cls: FoeClass;
  /** sinh lực và công đã nhân theo bãi */
  scale?: number;
}

export interface Who {
  org: string;
  roots: number;
}

/** Chênh lệch kỳ giữa quái và người đang chơi */
export const kyDiff = (k: KillInfo) => kyIndex(k.realm, k.stage) - kyIndex(prog.realm, prog.stage);

/** Tu vi một con (chưa chia phần vào thẳng và linh khí) */
export function killExp(k: KillInfo, who: Who): number {
  const base = KILL_BASE[Math.min(k.realm, KILL_BASE.length) - 1] * (1 + KILL_STAGE_STEP * (k.stage - 1));
  const org = ORIGIN_RATE[who.org]?.kill ?? 1;
  return base * KILL_KIND[k.cls] * diffRow(kyDiff(k)).exp * ROOT_RATE[who.roots] * org * (k.scale ?? 1) * KILL_PACE;
}

/** Cộng tu vi; đủ thì lên kỳ, phần dư sang kỳ sau. Trả về số kỳ đã lên. */
export function gainExp(n: number): number {
  if (n <= 0) {
    return 0;
  }
  trainArts(n);
  prog.exp += n;
  let ups = 0;
  while (prog.exp >= expNeed()) {
    if (prog.stage == 4) {
      // Viên mãn: chờ đột phá, tu vi đứng yên
      prog.exp = expNeed();
      break;
    }
    prog.exp -= expNeed();
    prog.stage++;
    ups++;
  }
  if (ups) {
    prog.linhKhi = Math.min(prog.linhKhi, danDienCap());
    emit('levelup');
  }
  emit('progress');
  return ups;
}

/** Cho linh khí vào đan điền. Trả về phần bay mất vì đầy. */
export function addLinhKhi(n: number): number {
  const cap = danDienCap();
  const room = Math.max(0, cap - prog.linhKhi);
  const put = Math.min(room, n);
  prog.linhKhi += put;
  emit('progress');
  return n - put;
}

export const chosenPaths = (paths: PathId[]) => paths.filter((p) => p in MACH_ITEM);

/** Món rơi khi một con chết: kind theo mạch đã chọn, ngẫu nhiên đều */
export function rollDrops(k: KillInfo, paths: PathId[]): ItemKind[] {
  const mul = diffRow(kyDiff(k)).drop;
  if (mul <= 0 || !paths.length) {
    return [];
  }
  const pick = (): ItemKind => MACH_ITEM[paths[Math.floor(rand(paths.length))]];
  if (k.cls == 'trum') {
    prog.dropPity = 0;
    return Array.from({ length: DROP_BOSS }, pick);
  }
  const rate = (k.cls == 'tinhAnh' ? DROP_RATE.tinhAnh : DROP_RATE.thuong) * mul;
  if (prog.dropPity >= DROP_PITY || rand() < rate) {
    prog.dropPity = 0;
    return [pick()];
  }
  prog.dropPity++;
  return [];
}

export function addItem(kind: ItemKind, el?: ElementId | null) {
  if (kind == 'yeuHon') {
    const e = el ?? 'kim';
    prog.items.yeuHon[e] = (prog.items.yeuHon[e] ?? 0) + 1;
  } else {
    prog.items[kind]++;
  }
  emit('progress');
}

export const itemCount = (kind: ItemKind) =>
  kind == 'yeuHon' ? Object.values(prog.items.yeuHon).reduce((a, b) => a + (b ?? 0), 0) : prog.items[kind];

function takeItems(kind: ItemKind, n: number) {
  if (kind != 'yeuHon') {
    prog.items[kind] -= n;
    return;
  }
  // dùng Yêu hồn hệ nhiều nhất trước
  let left = n;
  const bag = prog.items.yeuHon;
  while (left > 0) {
    const el = (Object.keys(bag) as ElementId[]).sort((a, b) => (bag[b] ?? 0) - (bag[a] ?? 0))[0];
    bag[el]!--;
    if (!bag[el]) {
      delete bag[el];
    }
    left--;
  }
}

export const machTotal = () => prog.mach.linh + prog.mach.the + prog.mach.hon;

/** Tổng tầng tối đa của ba mạch ở kỳ hiện tại */
export const machCap = () => MACH_CAP_PER_KY * (kyIndex(prog.realm, prog.stage) + 1) + MACH_CAP_PER_REALM * (prog.realm - 1);

/** Mỗi tầng tốn số món bằng bậc cảnh giới */
export const refineCost = () => REFINE_ITEMS_PER_REALM * prog.realm;

export function canRefine(path: PathId, paths: PathId[]): boolean {
  return paths.includes(path) && machTotal() < machCap() && itemCount(MACH_ITEM[path]) >= refineCost();
}

/**
 * Luyện một tầng (không kiểm thiền; thien.ts kiểm). Huyệt nhỏ luôn thông; đại huyệt (tầng tròn chục) có thể hỏng (T81, docs/89):
 * hỏng thì mất nguyên liệu, lần sau dễ hơn. Trả về null khi chưa đủ điều kiện.
 */
export function luyenTang(path: PathId, paths: PathId[]): 'thong' | 'hong' | null {
  if (!canRefine(path, paths)) {
    return null;
  }
  takeItems(MACH_ITEM[path], refineCost());
  const n = prog.mach[path];
  if (n % HUYET_MOI_KINH == HUYET_MOI_KINH - 1) {
    const i = Math.min(Math.floor(n / HUYET_MOI_KINH), XUNG.tiLe.length - 1);
    if (rand() >= XUNG.tiLe[i] + XUNG.them * prog.km.xit[path]) {
      prog.km.xit[path]++;
      emit('mach');
      emit('progress');
      return 'hong';
    }
    prog.km.xit[path] = 0;
  }
  prog.mach[path]++;
  emit('mach');
  emit('progress');
  return 'thong';
}

export const refineOnce = (path: PathId, paths: PathId[]): boolean => luyenTang(path, paths) == 'thong';

/** Linh khí luyện hóa thành tu vi. Trả về phần đã dùng. */
export function absorbLinhKhi(n: number): number {
  if (waitingBreakthrough()) {
    return 0;
  }
  const used = Math.min(prog.linhKhi, n);
  if (used <= 0) {
    return 0;
  }
  prog.linhKhi -= used;
  gainExp(used);
  return used;
}

/** Chia tu vi của một con: phần vào thẳng và phần thành linh khí */
export function splitKill(exp: number) {
  return { direct: exp * DIRECT_SHARE, linhKhi: exp * (1 - DIRECT_SHARE) };
}

/** Bí cảnh lệnh (T28) */
export const lenhCount = (r: RegionId) => prog.lenh[r] ?? 0;

export function addLenh(r: RegionId, n = 1) {
  prog.lenh[r] = lenhCount(r) + n;
  emit('progress');
}

export const lenhName = (r: RegionId) => `Bí cảnh lệnh ${REGIONS[r].dl.replace(' Đại Lục', '')}`;
