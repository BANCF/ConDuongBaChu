// Gia nhập tông môn, gia tộc (T39, docs/46): xét điều kiện, vào, rời, nhận và trả việc, góp công lên bậc, kho đổi đồ, phe phản diện.
import { boCua } from './bo-binh';
import { ART_GRADES, ART_STAT_NAME, ARTS, MASTERY_TIERS, type ArtStat } from '../data/cong-phap';
import { ORIGINS, PATHS } from '../data/builds';
import { SECRETS } from '../data/bi-canh';
import { DAN } from '../data/dan-duoc';
import { ELEMENTS } from '../data/elements';
import { BEASTS } from '../data/ngoai-hinh';
import { TAP_VAT } from '../data/tap-vat';
import { THE_LUC } from '../data/the-luc';
import { CONTINENTS } from '../data/the-gioi/dai-luc';
import { NPCS } from '../data/the-gioi/nguoi';
import {
  MON_BAC,
  MON_DOI_VIEC,
  MON_KHO,
  MON_LOAI,
  MON_NAM_VUNG,
  MON_PHAI,
  MON_RUA_TAY,
  MON_SO_VIEC,
  MON_VIEC,
  type DieuKien,
  type KhoId,
  type MonPhai,
  type ViecLoai,
} from '../data/tong-mon';
import { SKILLS } from '../data/skills';
import { GEAR, GEAR_BAG_CAP, TINH_THACH, YEU_COT } from '../data/trang-bi';
import { WEAPONS } from '../data/weapons';
import type { ElementId, Foe } from '../types';
import { artMaxTier, learnArt } from './cong-phap';
import { realmName } from './char-sheet';
import { addDan } from './dan-duoc';
import { beastId, beastOf, beasts, type Beast } from './do-giam';
import { emit, on } from './events';
import { chuLinhThach } from './gia';
import { gradeColor, gradeName } from './pham-cap';
import { kyNow } from './giang-ho';
import { rand } from './math';
import { isDone } from './nhiem-vu';
import { noteDay } from './nhat-khoa';
import { noteCt, noteCtMon } from './cong-tich';
import { addLenh, defaultMon, lenhName, prog, type MonViec } from './progress';
import { addTinhThach, addYeuCot } from './roi';
import { refreshHeroStats } from './rules';
import { build, game } from './state';
import { pushNews } from './tin';
import { addGear, dropPool, makeGear, pct1 } from './trang-bi';
import { bonusOf, curMon, monBac, monBacName } from './tong-mon-bac';
import { binhTran, vuTran } from './truyen-thua';
import { tangLoai } from './vu-ky';
import { currentRegion, getZone, landRegion, world } from './world';

export const MON_COLOR = '#ffd98a';
const TA_COLOR = '#ff8a7a';
const colorOf = (m: MonPhai) => (m.loai == 'ta' ? TA_COLOR : MON_COLOR);

const byRealm = (n: number) => n * 2 ** (prog.realm - 1);
const so = (n: number) => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const pickFrom = <T>(l: T[]): T => l[Math.floor(rand(l.length)) % l.length];
/** Người chơi xưng là bạn */
const goi = (s: string) => s.replaceAll('{goi}', 'bạn').replaceAll('{Goi}', 'Bạn');

export const monName = (m: MonPhai): string => THE_LUC.find((t) => t.id == m.id)!.n;

/** Tổng yêu thú đã hạ, số trùm khác nhau đã hạ */
export const totalKills = (): number => Object.values(prog.quai).reduce((a, n) => a + n, 0);
export const bossKinds = (): number => beasts().filter((b) => b.boss && (prog.quai[b.id] ?? 0) > 0).length;

// ===== Điều kiện =====

export interface Dieu {
  ok: boolean;
  chu: string;
}

const list = (l: string[]) => l.join(' hoặc ');

function check(d: DieuKien): Dieu {
  switch (d.k) {
    case 'ky':
      return { ok: kyNow() >= d.n, chu: `Từ ${realmName(build.path[0], Math.floor(d.n / 4) + 1, (d.n % 4) + 1)} trở lên` };
    case 'nu':
      return { ok: build.look.sex == 'nu', chu: 'Chỉ thu nữ đệ tử' };
    case 'org':
      return { ok: build.org == d.v, chu: `Là ${ORIGINS[d.v].n.toLowerCase()}` };
    case 'beast':
      return { ok: build.org == 'yeu' && build.beast == d.v, chu: `Bản thể là ${BEASTS[d.v].n}` };
    case 'root':
      return { ok: d.v.some((e) => build.root.includes(e)), chu: `Có linh căn ${list(d.v.map((e) => ELEMENTS[e].n))}` };
    case 'path':
      return { ok: build.path.includes(d.v), chu: `Đi con đường ${PATHS[d.v].n}` };
    case 'wp':
      return {
        ok: build.wp.includes(d.v) && tangLoai(d.v) >= d.t,
        chu: `Dùng ${WEAPONS[d.v].t.toLowerCase()}, thuần thục từ bậc ${MASTERY_TIERS[d.t - 1].n}`,
      };
    case 'ha':
      return { ok: totalKills() >= d.n, chu: `Hạ ${so(d.n)} yêu thú (${so(Math.min(d.n, totalKills()))}/${so(d.n)})` };
    case 'trum':
      return { ok: bossKinds() >= d.n, chu: `Hạ ${d.n} trùm khác nhau (${Math.min(d.n, bossKinds())}/${d.n})` };
    case 'bi': {
      const n = Object.keys(prog.secrets).length;
      return { ok: n >= d.n, chu: `Qua ${d.n} bí cảnh khác nhau (${Math.min(d.n, n)}/${d.n})` };
    }
    case 'coin':
      return { ok: prog.coin >= d.n, chu: `Lễ nhập môn: ${chuLinhThach(d.n)} linh thạch` };
    case 'chuong2':
      return { ok: isDone('*10'), chu: 'Phá xong trận máu ở đại lục quê nhà' };
    case 'hoac': {
      const l = d.v.map(check);
      return { ok: l.some((x) => x.ok), chu: list(l.map((x) => x.chu)) };
    }
  }
}

/** Người tiếp dẫn và thành lớn nơi họ đứng, cho một nơi thu người */
export function gateOf(m: MonPhai): { city: string; who: string } | null {
  if (m.noi == 'an') {
    return null;
  }
  const c = CONTINENTS.find((x) => x.region == (m.noi == 'moi' ? landRegion() : m.noi)) ?? CONTINENTS[0];
  const who = Object.values(NPCS).find((n) => n.viec == 'mon' && n.zone == c.city);
  return { city: getZone(c.city)!.name, who: who?.name ?? '' };
}

/** Hết điều kiện của một nơi, theo thứ tự hiện ra */
export function monChecks(m: MonPhai): Dieu[] {
  const out = m.can.map(check);
  if (m.loai != 'ta' && prog.mon.ta) {
    out.unshift({ ok: false, chu: 'Đang mang tiếng tà, phải rửa tay gác kiếm trước' });
  }
  const g = gateOf(m);
  if (g) {
    const here = world.zone;
    const at = CONTINENTS.some((c) => c.city == here?.id && (m.noi == 'moi' || c.region == m.noi));
    out.push({ ok: at, chu: m.noi == 'moi' ? 'Gặp người tiếp dẫn ở một thành lớn' : `Tới ${g.city} gặp ${g.who}` });
  }
  return out;
}

/** Theo truyện thì nơi ấy còn không */
export const monAlive = (m: MonPhai, ky = kyNow()): boolean => !m.het || ky < m.het[0];
export const monList = (): MonPhai[] => MON_PHAI.filter((m) => monAlive(m));
export const canJoin = (m: MonPhai): boolean => !prog.mon.id && monAlive(m) && monChecks(m).every((c) => c.ok);

// ===== Vào, rời, rửa tay =====

function changed() {
  refreshHeroStats();
  emit('mon');
  emit('progress');
}

export function joinMon(id: string): boolean {
  const m = MON_PHAI.find((x) => x.id == id);
  if (!m || !canJoin(m)) {
    return false;
  }
  for (const d of m.can) {
    if (d.k == 'coin') {
      prog.coin -= d.n;
    }
  }
  prog.mon = { ...defaultMon(), id, ta: prog.mon.ta || m.loai == 'ta' };
  fillJobs();
  if (game) {
    game.zoneBanner = { name: monName(m), sub: `Từ hôm nay là ${monBacName(m, 0)}`, t: 3.2 };
  }
  pushNews(`Vào ${monName(m)}: ${monBacName(m, 0)}`, colorOf(m), 'i/scroll');
  noteCtMon();
  changed();
  return true;
}

/** Rời đi: mất hết công và bậc, giữ công pháp đã học. Từng theo phe phản diện thì vẫn mang tiếng tà. */
export function leaveMon(): boolean {
  const m = curMon();
  if (!m) {
    return false;
  }
  prog.mon = { ...defaultMon(), ta: prog.mon.ta };
  pushNews(`Đã rời ${monName(m)}`, '#d8d0c0');
  changed();
  return true;
}

export const washPrice = (): number => byRealm(MON_RUA_TAY);
export const canWash = (): boolean => prog.mon.ta && !prog.mon.id && prog.coin >= washPrice();

export function washHands(): boolean {
  if (!canWash()) {
    return false;
  }
  prog.coin -= washPrice();
  prog.mon.ta = false;
  pushNews('Rửa tay gác kiếm: các nơi danh môn lại chịu tiếp bạn', '#9fe58a');
  changed();
  return true;
}

/** Tới kỳ mà nơi ấy không còn theo truyện: người nằm vùng được rút ra kèm quà, hết mang tiếng tà */
export function checkMonEnd(): boolean {
  const m = curMon();
  if (!m || monAlive(m)) {
    return false;
  }
  prog.coin += byRealm(MON_NAM_VUNG);
  prog.mon = defaultMon();
  pushNews(goi(m.het![1]), '#9fe58a');
  pushNews(`Công nằm vùng: ${chuLinhThach(byRealm(MON_NAM_VUNG))} linh thạch`, '#8fe6ff', 'i/linh_thach0');
  changed();
  return true;
}

// ===== Việc =====

/** Loài hợp sức trong đại lục đang đứng; không có con nào vừa thì lấy mấy loài gần cảnh giới nhất */
function prey(boss: boolean): Beast[] {
  const ky = kyNow();
  const all = beasts().filter((b) => b.region == currentRegion() && b.boss == boss);
  const gap = (b: Beast) => Math.max(0, b.band[0] - ky, ky - b.band[1]);
  const fit = all.filter((b) => b.band[0] <= ky + 1 && b.band[1] >= ky - 2);
  return fit.length ? fit : [...all].sort((a, b) => gap(a) - gap(b)).slice(0, 3);
}

const hasSecret = () => Object.values(SECRETS).some((d) => d.region == landRegion());

function rollJob(): MonViec | null {
  const kinds = (Object.keys(MON_VIEC) as ViecLoai[]).filter((k) =>
    k == 'bi' ? hasSecret() && kyNow() >= 1 : k != 'trum' || kyNow() >= 2,
  );
  let w = rand(kinds.reduce((a, k) => a + MON_VIEC[k].w, 0));
  const k = kinds.find((x) => (w -= MON_VIEC[x].w) < 0) ?? 'ha';
  const J = MON_VIEC[k];
  if (k == 'bi') {
    return { k, la: '', n: J.n, at: 0 };
  }
  const pool = prey(k == 'trum');
  if (!pool.length) {
    return null;
  }
  const b = pickFrom(pool);
  if (k == 'nop') {
    return b.drops.length ? { k, la: pickFrom([...b.drops]), n: J.n, at: 0 } : null;
  }
  return { k, la: b.id, n: k == 'ha' && b.elite ? J.tinhAnh! : J.n, at: 0 };
}

/** Treo đủ số việc, không trùng nhau */
export function fillJobs() {
  const v = prog.mon.viec;
  for (let i = 0; i < 40 && prog.mon.id && v.length < MON_SO_VIEC; i++) {
    const j = rollJob();
    if (j && !v.some((o) => o.k == j.k && o.la == j.la)) {
      v.push(j);
    }
  }
}

const junkHave = (la: string) => [0, 1, 2, 3].reduce((a, ph) => a + (prog.junk[`${la}.${ph}`] ?? 0), 0);

export const jobAt = (v: MonViec): number => Math.min(v.n, v.k == 'nop' ? junkHave(v.la) : v.at);
export const jobDone = (v: MonViec): boolean => jobAt(v) >= v.n;
export const jobPay = (v: MonViec) => ({ cong: MON_VIEC[v.k].cong, coin: byRealm(MON_VIEC[v.k].coin) });

/** Câu ghi việc, và chỗ làm việc đó */
export function jobText(v: MonViec): { ten: string; o: string } {
  if (v.k == 'bi') {
    return { ten: 'Qua một bí cảnh bất kỳ', o: 'Cửa bí cảnh có ở mỗi đại lục, cần Bí cảnh lệnh' };
  }
  if (v.k == 'nop') {
    const from = beasts().filter((b) => b.region == currentRegion() && b.drops.includes(v.la));
    const names = from.slice(0, 3).map((b) => b.name);
    return {
      ten: `Nộp ${v.n} ${TAP_VAT[v.la]?.n.toLowerCase() ?? v.la}`,
      o: names.length ? `Rơi từ ${names.join(', ')}` : 'Phẩm nào cũng nhận',
    };
  }
  const b = beastOf(v.la);
  return { ten: `Hạ ${v.k == 'trum' ? '' : `${v.n} `}${b?.name ?? v.la}`, o: b ? `Ở ${b.places.slice(0, 3).join(', ')}` : '' };
}

function bump(v: MonViec) {
  if (v.at >= v.n) {
    return;
  }
  v.at++;
  if (v.at >= v.n) {
    pushNews(`Xong việc: ${jobText(v).ten}. Mở Giang hồ (O) để nhận công`, MON_COLOR, 'i/scroll');
  }
  emit('progress');
}

/** Hạ một con: việc nào nhắc tới nó thì cộng một. Gọi từ loot.ts */
export function noteMonKill(e: Foe) {
  if (game?.mode != 'world' || e.k == 'coc') {
    return;
  }
  const id = beastId(e);
  prog.mon.viec.forEach((v) => (v.k == 'ha' || v.k == 'trum') && v.la == id && bump(v));
  knock();
}

/** Qua một bí cảnh. Gọi từ bi-canh.ts */
export const noteMonSecret = () => prog.mon.viec.forEach((v) => v.k == 'bi' && bump(v));

/** Cộng công; lên bậc thì báo */
export function addCong(n: number) {
  const m = curMon();
  if (!m) {
    return;
  }
  const was = monBac();
  prog.mon.cong += n;
  prog.mon.tong += n;
  cheerRank(m, was);
  noteCtMon();
}

function cheerRank(m: MonPhai, was: number) {
  const now = monBac();
  if (now > was) {
    pushNews(`${monName(m)}: lên ${monBacName(m, now)}`, colorOf(m), 'i/scroll');
    if (game) {
      game.zoneBanner = { name: monBacName(m, now), sub: monName(m), t: 3 };
    }
  }
}

export function turnInJob(i: number): boolean {
  const v = prog.mon.viec[i];
  if (!v || !jobDone(v)) {
    return false;
  }
  if (v.k == 'nop') {
    // món phẩm thấp nộp trước
    let left = v.n;
    for (let ph = 0; ph < 4 && left > 0; ph++) {
      const key = `${v.la}.${ph}`;
      const n = Math.min(left, prog.junk[key] ?? 0);
      if (n) {
        prog.junk[key] -= n;
        left -= n;
        if (!prog.junk[key]) {
          delete prog.junk[key];
        }
      }
    }
  }
  const pay = jobPay(v);
  prog.mon.viec.splice(i, 1);
  noteDay('mon');
  noteCt('viecMon');
  prog.coin += pay.coin;
  addCong(pay.cong);
  pushNews(`Trả việc: ${pay.cong} công, ${chuLinhThach(pay.coin)} linh thạch`, MON_COLOR);
  fillJobs();
  changed();
  return true;
}

/** Đổi một việc lấy việc khác: mất chút công, hết công thì đổi không */
export function swapJob(i: number): boolean {
  const old = prog.mon.viec[i];
  if (!old) {
    return false;
  }
  prog.mon.cong = Math.max(0, prog.mon.cong - MON_DOI_VIEC);
  prog.mon.viec.splice(i, 1);
  for (let k = 0; k < 40; k++) {
    const j = rollJob();
    if (j && ![old, ...prog.mon.viec].some((o) => o.k == j.k && o.la == j.la)) {
      prog.mon.viec.splice(i, 0, j);
      break;
    }
  }
  fillJobs();
  emit('progress');
  return true;
}

// ===== Kho đổi đồ =====

export interface KhoMon {
  id: KhoId;
  n: string;
  sub: string;
  ic: string;
  tone?: string;
  c: string;
  cong: number;
  bac: number;
  /** trống là đổi được */
  why: string;
}

const stone = (): ElementId => build.root[0] ?? 'kim';
/** Món trong kho là trang bị: túi đầy thì chưa đổi được */
const laDo = (id: KhoId) => id == 'thuong' || id == 'cuc' || id == 'binh' || id == 'binh_cuc';
/** Phẩm của món trang bị trong kho */
const phamKho = (id: KhoId) => (id == 'cuc' || id == 'binh_cuc' ? 3 : 2);

function binhFace(mon: string, pham: number) {
  const d = GEAR[binhTran(mon)];
  return {
    n: d.n,
    sub: `${WEAPONS[d.w!].t} trấn phái, ${gradeName(d.cap * 4 + pham)}`,
    ic: d.ic,
    c: gradeColor(d.cap * 4 + pham),
  };
}

export function khoList(): KhoMon[] {
  const m = curMon();
  if (!m) {
    return [];
  }
  const A = ARTS[m.art];
  const known = prog.arts.known[m.art];
  const bac = monBac();
  const vu = SKILLS[vuTran(m.id)];
  const wpn = WEAPONS[boCua(vuTran(m.id))!];
  const face: Record<KhoId, Pick<KhoMon, 'n' | 'sub' | 'ic' | 'tone' | 'c'> | null> = {
    art: known ? null : { n: A.n, sub: 'Công pháp trấn phái', ic: `bk/${A.el ?? 'khong'}/${A.g}`, c: ART_GRADES[A.g].c },
    tam:
      known && known.t < artMaxTier(m.art)
        ? { n: `Tâm đắc ${A.n}`, sub: 'Nửa tu vi của tầng kế tiếp', ic: 'i/scroll', c: ART_GRADES[A.g].c }
        : null,
    vu: prog.books.includes(vuTran(m.id))
      ? null
      : {
          n: vu.n,
          sub: `Vũ kỹ trấn phái, dùng với ${wpn.t.toLowerCase()}`,
          ic: `tg/${vuTran(m.id).split('_')[0]}/${vu.g}`,
          c: gradeColor(vu.g!),
        },
    binh: binhFace(m.id, 2),
    binh_cuc: binhFace(m.id, 3),
    hoi_xuan: danFace('hoi_xuan'),
    bao_linh: danFace('bao_linh'),
    tu_linh: danFace('tu_linh'),
    yeu_cot: { n: YEU_COT.n, sub: 'Nguyên liệu rèn', ic: YEU_COT.ic, c: YEU_COT.c },
    tinh_thach: {
      n: `${TINH_THACH.n} ${ELEMENTS[stone()].n}`,
      sub: 'Nguyên liệu rèn',
      ic: TINH_THACH.ic,
      tone: ELEMENTS[stone()].c,
      c: ELEMENTS[stone()].c,
    },
    lenh: hasSecret() ? { n: lenhName(landRegion()), sub: 'Mở cửa bí cảnh ở đại lục này', ic: 'i/scroll', c: '#f4d873' } : null,
    thuong: { n: 'Trang bị Thượng phẩm', sub: 'Một món ngẫu nhiên hợp với bạn', ic: 'i/ao_giap', c: '#7fb8ff' },
    cuc: { n: 'Trang bị Cực phẩm', sub: 'Một món ngẫu nhiên hợp với bạn', ic: 'i/sword3', c: '#c79bff' },
  };
  return MON_KHO.filter((k) => face[k.id]).map((k) => {
    const f = face[k.id]!;
    const full = laDo(k.id) && prog.gear.bag.length >= GEAR_BAG_CAP;
    return {
      ...f,
      n: k.n && k.n > 1 ? `${f.n} ×${k.n}` : f.n,
      id: k.id,
      cong: k.cong,
      bac: k.bac,
      why: bac < k.bac ? `Cần ${monBacName(m, k.bac)}` : prog.mon.cong < k.cong ? 'Chưa đủ công' : full ? 'Túi trang bị đầy' : '',
    };
  });
}

const danFace = (id: string) => ({ n: DAN[id].n, sub: 'Đan dược', ic: DAN[id].ic, tone: DAN[id].c, c: DAN[id].c });

export function takeKho(id: KhoId): boolean {
  const m = curMon();
  const it = khoList().find((k) => k.id == id);
  if (!m || !it || it.why) {
    return false;
  }
  const n = MON_KHO.find((k) => k.id == id)!.n ?? 1;
  prog.mon.cong -= it.cong;
  if (id == 'art' || id == 'tam') {
    learnArt(m.art);
  } else if (id == 'vu') {
    prog.books.push(vuTran(m.id));
    pushNews(`Học được vũ kỹ trấn phái ${it.n}`, it.c, it.ic);
    emit('arts');
  } else if (id == 'hoi_xuan' || id == 'bao_linh' || id == 'tu_linh') {
    addDan(id, n);
  } else if (id == 'yeu_cot') {
    addYeuCot(n);
  } else if (id == 'tinh_thach') {
    addTinhThach(stone(), n);
  } else if (id == 'lenh') {
    addLenh(landRegion(), n);
  } else {
    const g = makeGear(id == 'binh' || id == 'binh_cuc' ? binhTran(m.id) : pickFrom(dropPool()), phamKho(id));
    addGear(g);
    pushNews(`Nhận ${GEAR[g.b].n}`, it.c, GEAR[g.b].ic);
  }
  if (id != 'art' && id != 'tam' && id != 'vu' && !laDo(id)) {
    pushNews(`Đổi ${it.n}, hết ${it.cong} công`, it.c, it.ic);
  }
  changed();
  return true;
}

// ===== Chữ hiện ra =====

/** Các dòng chỗ tốt của một nơi ở bậc nào đó, và các dòng cái giá */
export function monFxLines(m: MonPhai, bac: number): { tot: string[]; gia: string[] } {
  const line = (k: ArtStat, v: number) =>
    `${k == 'el' ? `Sát thương ${m.el ? ELEMENTS[m.el].n : ''}` : ART_STAT_NAME[k]} ${v > 0 ? '+' : '−'}${pct1(Math.abs(v))}`;
  const x = MON_BAC[bac].x;
  return {
    tot: (Object.entries(m.fx) as [ArtStat, number][]).map(([k, v]) => line(k, v * x)),
    gia: (Object.entries(m.gia ?? {}) as [ArtStat, number][]).map(([k, v]) => line(k, v)),
  };
}

export const monWelcome = (m: MonPhai): string => goi(m.vao);

/** Bậc kế tiếp còn thiếu gì, đã cao nhất thì null */
export function monNext(): { ten: string; cong: number; ky: string | null } | null {
  const m = curMon();
  const b = monBac() + 1;
  if (!m || b >= MON_BAC.length) {
    return null;
  }
  const B = MON_BAC[b];
  return {
    ten: monBacName(m, b),
    cong: B.cong,
    ky: kyNow() >= B.ky ? null : realmName(build.path[0], Math.floor(B.ky / 4) + 1, (B.ky % 4) + 1),
  };
}

/** "Thanh Vân Tông, Nội môn" cho trang nhân vật; chưa vào đâu thì null */
export function monLine(): string | null {
  const m = curMon();
  return m ? `${monName(m)}, ${monBacName(m)}` : prog.mon.ta ? 'Không, đang mang tiếng tà' : null;
}

export const monLoaiName = (m: MonPhai): string => MON_LOAI[m.loai].n;
export { bonusOf, curMon, monBac, monBacName };

// ===== Phe phản diện tự tìm tới =====

/** Nơi nào đã nhắn trong lần chơi này */
const called = new Set<string>();

function knock() {
  for (const m of MON_PHAI) {
    if (
      m.noi == 'an' &&
      prog.mon.id != m.id &&
      !called.has(m.id) &&
      monAlive(m) &&
      m.can.every((d) => d.k == 'coin' || check(d).ok)
    ) {
      called.add(m.id);
      pushNews(`Trong áo có mảnh giấy đen: ${monName(m)} muốn gặp bạn`, TA_COLOR, 'i/scroll');
    }
  }
}

on('levelup', () => {
  const m = curMon();
  if (m && !checkMonEnd()) {
    cheerRank(m, monBac(prog.mon.tong, kyNow() - 1));
  }
  knock();
});
