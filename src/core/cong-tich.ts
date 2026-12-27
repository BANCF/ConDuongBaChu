// Luật Sổ công tích (T79, docs/88): tính tiến độ, đồng bộ bậc đã đạt, nhận thưởng từng mốc hoặc nhận hết, đếm sự kiện mới.
// Tính tiến độ cả sổ dùng bộ nhớ đệm, chỉ tính lại khi có sự kiện tiến độ hoặc lúc mở trang. Không đọc đồng hồ máy hay ngẫu nhiên.
import { ARTS, SKILL_RANKS } from '../data/cong-phap';
import {
  CONG_TICH,
  CT_BAC,
  CT_NHOM_IDS,
  type CtBacDef,
  type CtChiSo,
  type CtDef,
  type CtDemKey,
  type CtMocDef,
  type CtNhomId,
} from '../data/cong-tich';
import { BOOK_STEPS, BOOK_STEPS_BOSS } from '../data/do-giam';
import { DUYEN_NGOC, NGOAI_TRANG, NT_BO } from '../data/ngoai-trang';
import { QUEST_LIST } from '../data/nhiem-vu';
import { SKILLS } from '../data/skills';
import { CONTINENTS, ZONES } from '../data/the-gioi/dai-luc';
import { THU_KY_IDS, THU_LINH_IDS } from '../data/thu-cuoi';
import type { Foe, WeaponId, ZoneId } from '../types';
import { playSound } from './audio';
import { artMaxTier } from './cong-phap';
import { beasts } from './do-giam';
import { emit, on } from './events';
import { chuLinhThach } from './gia';
import { ownNt } from './ngoai-trang';
import { phamOf } from './pham-cap';
import { kyIndex, prog } from './progress';
import { addCoin } from './roi';
import { build, game } from './state';
import { pushNews } from './tin';
import { monBac } from './tong-mon-bac';
import { bmLevel } from './trang-bi';
import { laTrum } from './uy-trum';
import { masteryTier, skillRank } from './vu-ky';
import { world } from './world';

const GOLD = '#ffd98a';
const BY_ID = new Map<string, CtDef>(CONG_TICH.map((d) => [d.id, d]));
/** Sáu nhiệm vụ chương đầu của mỗi đại lục, dựng sẵn một lần */
const CHUONG_DAU = CONTINENTS.map((c) =>
  QUEST_LIST.filter((q) => q.loai == 'chinh' && q.vung == c.region)
    .slice(0, 6)
    .map((q) => q.id),
);

export const ctDef = (id: string): CtDef | undefined => BY_ID.get(id);
export const ctCoin = (base: number, realm = prog.realm): number => base * 2 ** Math.max(0, realm - 1);

export interface CtTrang {
  def: CtDef;
  /** giá trị hiện tại theo thước đo */
  hien: number;
  /** bậc cao nhất đã đạt (0..moc.length), không bao giờ tụt */
  dat: number;
  /** bậc đã nhận thưởng (0..dat) */
  nhan: number;
  /** số bậc đang chờ nhận */
  cho: number;
  /** mốc đang hiển thị trên thẻ: mốc sắp nhận đầu tiên, hoặc mốc kế tiếp chưa đạt, hoặc mốc cuối nếu đã xong hết */
  mocIdx: number;
  moc: CtMocDef;
  /** tỉ lệ hoàn thành mốc kế tiếp chưa đạt (0..1); đã xong hết là 1 */
  tiLe: number;
  xongHet: boolean;
}

export interface CtNhomTong {
  id: CtNhomId;
  tongMoc: number;
  datMoc: number;
  nhanMoc: number;
  choNhan: number;
  diem: number;
  ds: CtTrang[];
}

export interface CtTongHop {
  diem: number;
  tongDiem: number;
  tongMoc: number;
  datMoc: number;
  nhanMoc: number;
  /** tổng lượt thưởng đang chờ nhận (cả công tích lẫn bậc công tích) */
  choNhan: number;
  /** bậc công tích cao nhất đủ điểm (0..6) */
  bacDat: number;
  /** bậc công tích đã nhận thưởng (0..6) */
  bacNhan: number;
  bacHien: CtBacDef | null;
  bacSau: CtBacDef | null;
  /** bậc kế tiếp đang chờ nhận thưởng (nếu có) */
  bacCho: CtBacDef | null;
  /** ba mốc chưa đạt gần hoàn thành nhất */
  sapDat: CtTrang[];
  nhom: Record<CtNhomId, CtNhomTong>;
  ds: CtTrang[];
}

/** Tin công tích vừa đạt để hiện thẻ báo nhanh trên màn chơi */
export interface CtTinMoi {
  id: string;
  ten: string;
  ic: string;
  bac: number;
  tongBac: number;
  diem: number;
  ngoc: number;
  t: number;
}

let ban = true;
/** Có số mới cần tính và báo; dồn lại, nửa giây tính một lần (đánh đông mỗi giây có hàng chục phản ứng) */
let choBao = false;
let tinhLuc = 0;
let ver = 0;
let cache: CtTongHop | null = null;
let lastCt: unknown = null;
let duBuoc = 0;
let tinHang: CtTinMoi[] = [];
/** Trùm đã từng đánh trúng người chơi trong trận này thì không tính "không trúng đòn" */
const trumDaTrung = new WeakSet<Foe>();

export function ctVer(): number {
  if (lastCt !== prog.ct) {
    ban = true;
    ver++;
  }
  return ver;
}
export const ctTinMoi = (): CtTinMoi | null => tinHang[0] ?? null;
export function dongCtTin(): void {
  if (tinHang.length) {
    tinHang.shift();
  }
}

/** Gom toàn bộ 54 chỉ số trong một lượt quét duy nhất để tính cả sổ dưới 0,5 ms */
export function doChiSo(): Record<CtChiSo, number> {
  const dem = prog.ct.dem;
  const quai = prog.quai;
  let quaiTong = 0;
  for (const n of Object.values(quai)) {
    quaiTong += n;
  }
  let tinhAnh = 0;
  let trumTong = 0;
  let trumLoai = 0;
  let giamDong = 0;
  for (const b of beasts()) {
    const n = quai[b.id] ?? 0;
    if (n <= 0) {
      continue;
    }
    if (b.boss) {
      trumTong += n;
      trumLoai++;
    } else if (b.elite) {
      tinhAnh += n;
    }
    const steps = b.boss ? BOOK_STEPS_BOSS : BOOK_STEPS;
    for (let i = 0; i < steps.length; i++) {
      if (n >= steps[i]) {
        giamDong++;
      }
    }
  }

  let cpSo = 0;
  let cpMax = 0;
  let tranPhai = 0;
  for (const [id, k] of Object.entries(prog.arts.known)) {
    if (!ARTS[id]) {
      continue;
    }
    cpSo++;
    if (k.t >= artMaxTier(id)) {
      cpMax++;
    }
    if (ARTS[id].mon) {
      tranPhai++;
    }
  }
  for (const k of prog.books) {
    if (SKILLS[k]?.mon) {
      tranPhai++;
    }
  }

  let vkBac = build.wp.length ? 1 : 0;
  for (const w of Object.keys(prog.mastery) as WeaponId[]) {
    const t = masteryTier(w);
    if (t > vkBac) {
      vkBac = t;
    }
  }

  let chieuLan = 0;
  let chieuMax = 0;
  const maxRank = SKILL_RANKS.length - 1;
  for (const [k, n] of Object.entries(prog.skillXp)) {
    chieuLan += n;
    if (skillRank(k) >= maxRank) {
      chieuMax++;
    }
  }

  let eqSo = 0;
  let doHop = 0;
  let renMax = 0;
  let doCuc = 0;
  let bmTrong = 0;
  for (const i of Object.values(prog.gear.eq)) {
    if (!i) {
      continue;
    }
    eqSo++;
    if (i.el) {
      doHop++;
    }
    if (i.r > renMax) {
      renMax = i.r;
    }
    if (phamOf(i.g) >= 3) {
      doCuc++;
    }
    const lv = bmLevel(i);
    if (lv > bmTrong) {
      bmTrong = lv;
    }
  }
  for (const i of prog.gear.bag) {
    if (i.r > renMax) {
      renMax = i.r;
    }
    if (phamOf(i.g) >= 3) {
      doCuc++;
    }
    const lv = bmLevel(i);
    if (lv > bmTrong) {
      bmTrong = lv;
    }
  }

  const khuSet = new Set<ZoneId>();
  const home = CONTINENTS.find((c) => c.region === build.reg)?.home;
  if (home && Object.hasOwn(ZONES, home)) {
    khuSet.add(home);
  }
  for (const z of prog.tran) {
    if (Object.hasOwn(ZONES, z)) {
      khuSet.add(z);
    }
  }
  for (const z of dem.khu) {
    if (Object.hasOwn(ZONES, z)) {
      khuSet.add(z);
    }
  }
  if (world.zone && Object.hasOwn(ZONES, world.zone.id)) {
    khuSet.add(world.zone.id);
  }
  const vungSet = new Set<string>();
  for (const z of khuSet) {
    vungSet.add(ZONES[z].region);
  }

  const nvDone = new Set(prog.nv.done);
  let chuong1 = 0;
  for (const ids of CHUONG_DAU) {
    if (ids.length > 0 && ids.every((id) => nvDone.has(id))) {
      chuong1++;
    }
  }
  const chuongCao = (nvDone.has('tl6') ? 1 : 0) + (nvDone.has('tk6') ? 1 : 0);

  let diSo = 0;
  let diTang = 0;
  for (const t of Object.values(prog.di.tang)) {
    if ((t ?? 0) > 0) {
      diSo++;
      diTang += t!;
    }
  }

  let kySo = 0;
  for (const id of THU_KY_IDS) {
    if (prog.thu.co.includes(id)) {
      kySo++;
    }
  }
  let linhSo = 0;
  for (const id of THU_LINH_IDS) {
    if (prog.thu.co.includes(id)) {
      linhSo++;
    }
  }

  const ntSet = new Set(prog.nt.co);
  let boSo = 0;
  for (const bo of NT_BO) {
    if (bo.mon.every((m) => ntSet.has(m))) {
      boSo++;
    }
  }

  const monBacHien = prog.mon.id ? monBac() + 1 : 0;
  const biLoai = Object.keys(prog.secrets).length;

  return {
    ky: kyIndex(prog.realm, prog.stage) + 1,
    kiep: Math.max(dem.kiep, Math.max(0, prog.realm - 1)),
    machTong: prog.mach.linh + prog.mach.the + prog.mach.hon,
    thien: dem.thien,
    cpSo,
    cpMax,
    vkBac,
    chieuLan,
    bmTrong,
    quaiTong,
    tinhAnh,
    trumTong,
    trumLoai,
    khongTrung: dem.khongTrung,
    ne: dem.ne,
    phanUng: dem.phanUng,
    thapCao: prog.thap.cao,
    biTong: Math.max(dem.bi, biLoai),
    khuSo: khuSet.size,
    daiLuc: vungSet.size,
    tranSo: prog.tran.length,
    buoc: dem.buoc,
    loaiGap: Object.keys(quai).length,
    giamDong,
    biLoai,
    chuong1,
    chuongCao,
    knTong: prog.pl.knTong,
    vuong: prog.pl.vuong,
    diSo,
    diTang,
    kySo,
    linhSo,
    vqLan: Math.max(dem.vq, prog.vq.o.length),
    bayNgay: prog.pl.bay,
    nvDiem: prog.nv.diem,
    vaoMon: prog.mon.id || dem.monBac > 0 ? 1 : 0,
    monBac: Math.max(dem.monBac, monBacHien),
    monCong: Math.max(dem.monCong, prog.mon.tong),
    viecMon: dem.viecMon,
    nvXong: prog.nv.done.length,
    tranPhai,
    tungTa: prog.mon.ta || dem.ta > 0 ? 1 : 0,
    sachSo: prog.books.length,
    chieuMax,
    coin: prog.coin,
    eqSo,
    renMax,
    renLan: dem.ren,
    doCuc,
    doHop,
    ntSo: prog.nt.co.length,
    boSo,
    danLan: dem.dan,
  };
}

/** Tính lại toàn bộ sổ công tích; bao=true thì báo bảng tin và thẻ nhanh nếu có mốc mới đạt */
export function ctTinhLai(bao = false): CtTongHop {
  const duocBao = bao && lastCt === prog.ct && game?.mode === 'world';
  const so = doChiSo();
  const ct = prog.ct;
  let diem = 0;
  let tongDiem = 0;
  let tongMoc = 0;
  let datMoc = 0;
  let nhanMoc = 0;
  let choNhan = 0;

  const nhom = Object.fromEntries(
    CT_NHOM_IDS.map((id) => [id, { id, tongMoc: 0, datMoc: 0, nhanMoc: 0, choNhan: 0, diem: 0, ds: [] as CtTrang[] }]),
  ) as Record<CtNhomId, CtNhomTong>;
  const ds: CtTrang[] = [];
  const sapUngVien: CtTrang[] = [];

  for (const def of CONG_TICH) {
    const hien = so[def.do];
    let tinhDat = 0;
    for (let i = 0; i < def.moc.length; i++) {
      tongDiem += def.moc[i].diem;
      if (hien >= def.moc[i].can) {
        tinhDat = i + 1;
      }
    }
    const cu = Math.min(def.moc.length, Math.max(ct.mo[def.id] ?? 0, ct.nhan[def.id] ?? 0));
    const dat = Math.max(cu, tinhDat);
    if (dat > (ct.mo[def.id] ?? 0)) {
      ct.mo[def.id] = dat;
      if (duocBao) {
        const m = def.moc[dat - 1];
        pushNews(`Công tích đạt: ${def.n} (bậc ${dat}/${def.moc.length})`, GOLD, def.ic);
        if (tinHang.length < 3) {
          tinHang.push({
            id: def.id,
            ten: def.n,
            ic: def.ic,
            bac: dat,
            tongBac: def.moc.length,
            diem: m.diem,
            ngoc: m.ngoc,
            t: game.t,
          });
        }
      }
    }
    const nhan = Math.min(dat, ct.nhan[def.id] ?? 0);
    const cho = dat - nhan;
    const xongHet = dat >= def.moc.length;
    const mocIdx = cho > 0 ? nhan : Math.min(dat, def.moc.length - 1);
    const moc = def.moc[mocIdx];
    const nextIdx = Math.min(dat, def.moc.length - 1);
    const tiLe = xongHet ? 1 : Math.min(0.9999, Math.max(0, hien / Math.max(1, def.moc[nextIdx].can)));

    let diemItem = 0;
    for (let i = 0; i < dat; i++) {
      diemItem += def.moc[i].diem;
    }

    const trang: CtTrang = { def, hien, dat, nhan, cho, mocIdx, moc, tiLe, xongHet };
    ds.push(trang);
    const g = nhom[def.nhom];
    g.ds.push(trang);
    g.tongMoc += def.moc.length;
    g.datMoc += dat;
    g.nhanMoc += nhan;
    g.choNhan += cho;
    g.diem += diemItem;

    tongMoc += def.moc.length;
    datMoc += dat;
    nhanMoc += nhan;
    choNhan += cho;
    diem += diemItem;

    if (!xongHet) {
      sapUngVien.push(trang);
    }
  }

  let bacDat = 0;
  for (const b of CT_BAC) {
    if (diem >= b.diem) {
      bacDat = b.so;
    }
  }
  const bacNhan = Math.min(bacDat, Math.max(0, ct.bac));
  const bacChoSo = bacDat - bacNhan;
  choNhan += bacChoSo;

  const sapDat = sapUngVien
    .sort((a, b) => b.tiLe - a.tiLe || a.def.moc[a.dat].can - a.hien - (b.def.moc[b.dat].can - b.hien))
    .slice(0, 3);

  cache = {
    diem,
    tongDiem,
    tongMoc,
    datMoc,
    nhanMoc,
    choNhan,
    bacDat,
    bacNhan,
    bacHien: bacDat > 0 ? CT_BAC[bacDat - 1] : null,
    bacSau: bacDat < CT_BAC.length ? CT_BAC[bacDat] : null,
    bacCho: bacNhan < bacDat ? CT_BAC[bacNhan] : null,
    sapDat,
    nhom,
    ds,
  };
  lastCt = prog.ct;
  ban = false;
  return cache;
}

/** Lấy tổng hợp công tích từ bộ nhớ đệm, chỉ tính lại khi bẩn hoặc bắt buộc */
export function ctTongHop(force = false): CtTongHop {
  if (force || ban || !cache || lastCt !== prog.ct) {
    const bao = choBao;
    choBao = false;
    return ctTinhLai(bao);
  }
  return cache;
}

/** Đánh dấu cần tính lại và tăng phiên bản cho giao diện */
export function ctLamMoi(bao = false): void {
  ban = true;
  ver++;
  choBao ||= bao;
}

/** Gọi mỗi nhịp trong thế giới: có số mới thì tính lại, thưa nhất nửa giây một lần */
export function stepCt(): void {
  if (choBao && (game.t - tinhLuc > 0.5 || game.t < tinhLuc)) {
    tinhLuc = game.t;
    choBao = false;
    ctTinhLai(true);
  }
}

/** Có thưởng công tích nào đang chờ nhận không (dùng cho chấm đỏ ở HUD và thẻ trang) */
export function ctAny(): boolean {
  if (game?.mode != 'world') {
    return false;
  }
  return ctTongHop().choNhan > 0;
}

function traoThuongMoc(ngoc: number, coinBase: number, hieu: string | undefined, ten: string): { ngoc: number; coin: number } {
  const coin = ctCoin(coinBase);
  if (ngoc > 0) {
    prog.pl.ngoc += ngoc;
  }
  if (coin > 0) {
    addCoin(coin);
  }
  if (hieu && NGOAI_TRANG[hieu]) {
    ownNt(hieu);
  }
  if (ten) {
    const phan: string[] = [];
    if (ngoc > 0) {
      phan.push(`${ngoc} ${DUYEN_NGOC.n.toLowerCase()}`);
    }
    if (coin > 0) {
      phan.push(chuLinhThach(coin));
    }
    if (hieu && NGOAI_TRANG[hieu]) {
      phan.push(`danh hiệu ${NGOAI_TRANG[hieu].n}`);
    }
    pushNews(`${ten}: ${phan.join(', ')}`, GOLD, 'i/seal');
  }
  return { ngoc, coin };
}

/** Nhận thưởng bậc kế tiếp của một công tích. Không nhận trùng hai lần. */
export function nhanCongTich(id: string): boolean {
  const tong = ctTongHop(true);
  const item = tong.ds.find((x) => x.def.id === id);
  if (!item || item.cho < 1) {
    return false;
  }
  const bacMoi = item.nhan + 1;
  const m = item.def.moc[bacMoi - 1];
  prog.ct.nhan[id] = bacMoi;
  traoThuongMoc(m.ngoc, m.coin, m.hieu, `Công tích ${item.def.n} bậc ${bacMoi}`);
  playSound('unlock', 1.25, 0.4);
  ctLamMoi();
  emit('progress');
  emit('phucLoi');
  return true;
}

/** Nhận thưởng bậc công tích kế tiếp (kèm danh hiệu của bậc) */
export function nhanBacCt(): boolean {
  const tong = ctTongHop(true);
  const b = tong.bacCho;
  if (!b) {
    return false;
  }
  prog.ct.bac = b.so;
  traoThuongMoc(b.ngoc, b.coin, b.hieu, `Công tích bậc ${b.so} (${b.n})`);
  playSound('level_up', 1.15, 0.45);
  ctLamMoi();
  emit('progress');
  emit('phucLoi');
  return true;
}

/** Nhận hết mọi bậc công tích và bậc xếp hạng đang chờ (kể cả mốc mới mở dây chuyền). Trả về số phần đã nhận. */
export function nhanHetCt(): number {
  let so = 0;
  let tongNgoc = 0;
  let tongCoin = 0;
  const hieuMoi: string[] = [];

  for (let vong = 0; vong < 6; vong++) {
    const tong = ctTongHop(true);
    let them = 0;
    for (const item of tong.ds) {
      while ((prog.ct.nhan[item.def.id] ?? 0) < item.dat) {
        const k = (prog.ct.nhan[item.def.id] ?? 0) + 1;
        const m = item.def.moc[k - 1];
        prog.ct.nhan[item.def.id] = k;
        const r = traoThuongMoc(m.ngoc, m.coin, m.hieu, '');
        tongNgoc += r.ngoc;
        tongCoin += r.coin;
        if (m.hieu && NGOAI_TRANG[m.hieu]) {
          hieuMoi.push(NGOAI_TRANG[m.hieu].n);
        }
        so++;
        them++;
      }
    }
    while (prog.ct.bac < tong.bacDat) {
      const b = CT_BAC[prog.ct.bac];
      prog.ct.bac = b.so;
      const r = traoThuongMoc(b.ngoc, b.coin, b.hieu, '');
      tongNgoc += r.ngoc;
      tongCoin += r.coin;
      if (NGOAI_TRANG[b.hieu]) {
        hieuMoi.push(NGOAI_TRANG[b.hieu].n);
      }
      so++;
      them++;
    }
    if (!them) {
      break;
    }
  }
  if (!so) {
    return 0;
  }
  const phan: string[] = [];
  if (tongNgoc > 0) {
    phan.push(`${tongNgoc} ${DUYEN_NGOC.n.toLowerCase()}`);
  }
  if (tongCoin > 0) {
    phan.push(chuLinhThach(tongCoin));
  }
  if (hieuMoi.length) {
    phan.push(`${hieuMoi.length} danh hiệu`);
  }
  pushNews(`Nhận ${so} phần công tích: ${phan.join(', ')}`, GOLD, 'i/seal');
  playSound('level_up', 1.15, 0.45);
  ctLamMoi();
  emit('progress');
  emit('phucLoi');
  return so;
}

// ===== Ghi nhận sự kiện mới từ lõi =====

/** Cộng số đếm mới (chỉ tính trong thế giới) */
export function noteCt(k: CtDemKey, n = 1): void {
  if (!game || game.mode !== 'world' || n <= 0) {
    return;
  }
  prog.ct.dem[k] += n;
  ctLamMoi(true);
}

/** Ghi nhớ một khu vừa đặt chân tới */
export function noteCtKhu(zoneId: ZoneId): void {
  if (!Object.hasOwn(ZONES, zoneId)) {
    return;
  }
  if (!prog.ct.dem.khu.includes(zoneId)) {
    prog.ct.dem.khu.push(zoneId);
    ctLamMoi(true);
  }
}

/** Cộng quãng đường di chuyển (đơn vị logic); cứ 10 đơn vị tính 1 bước */
export function noteCtBuoc(donVi: number): void {
  if (!game || game.mode !== 'world' || donVi <= 0 || donVi > 120) {
    return;
  }
  duBuoc += donVi;
  if (duBuoc < 10) {
    return;
  }
  const them = Math.floor(duBuoc / 10);
  duBuoc -= them * 10;
  prog.ct.dem.buoc += them;
  // chỉ đánh dấu bẩn theo nhịp 10 bước để không tính lại mỗi khung hình
  if (prog.ct.dem.buoc % 10 === 0) {
    ctLamMoi(true);
  }
}

/** Người chơi vừa trúng đòn: đánh dấu mọi trùm đang giao đấu */
export function noteCtBiDanh(): void {
  if (!game || game.mode !== 'world') {
    return;
  }
  for (const e of game.foes) {
    if (!e.dead && laTrum(e) && (e.aggro || e.hp < e.max)) {
      trumDaTrung.add(e);
    }
  }
}

/** Hạ một con trùm: chưa trúng đòn nào từ lúc đánh thì cộng 1 lần hạ trùm không trúng đòn */
export function noteCtHa(e: Foe): void {
  if (!game || game.mode !== 'world' || !laTrum(e)) {
    return;
  }
  if (!trumDaTrung.has(e)) {
    prog.ct.dem.khongTrung++;
    ctLamMoi(true);
  }
}

/** Lưu đỉnh tông môn để khi rời tông môn không mất công tích */
export function noteCtMon(): void {
  const dem = prog.ct.dem;
  if (prog.mon.tong > dem.monCong) {
    dem.monCong = prog.mon.tong;
  }
  if (prog.mon.id) {
    const b = monBac() + 1;
    if (b > dem.monBac) {
      dem.monBac = b;
    }
  }
  if (prog.mon.ta) {
    dem.ta = 1;
  }
  ctLamMoi(true);
}

// Đồng bộ bộ nhớ đệm khi có sự kiện thay đổi tiến độ
for (const ev of ['progress', 'levelup', 'arts', 'gear', 'mon', 'phucLoi', 'ngoaiTrang', 'quest', 'questLog', 'tran']) {
  on(ev, () => {
    ctLamMoi(game?.mode === 'world');
  });
}
on('zone', () => {
  ban = true;
  ver++;
  if (world.zone && Object.hasOwn(ZONES, world.zone.id)) {
    noteCtKhu(world.zone.id);
  }
});
on('mode', () => {
  ban = true;
  ver++;
  duBuoc = 0;
  choBao = false;
  tinHang = [];
  // đồng bộ thầm khi mới vào nhân vật, không dội bảng tin cho mốc cũ
  ctTinhLai(false);
});
