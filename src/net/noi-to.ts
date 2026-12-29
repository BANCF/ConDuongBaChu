// Nối với đồng đội (O07B, docs/58): một kênh riêng theo mã tổ. Ở khu nào cũng báo tình hình vài giây một lần để thấy nhau trong khung tổ;
// đứng cùng khu thì gửi thêm lô đi lại và cùng săn, nhịp nhanh. Lời mời thì đi qua kênh của khu, vì lúc đó hai bên chưa có kênh chung nào khác.
import { canBao, dongSan, goiSan, moSan, nhanSan, tickSan } from '../core/cung-san';
import { nhanLo, timDongDao, type Moc } from '../core/dong-dao';
import { emit } from '../core/events';
import type { Dong } from '../core/ghi-dong';
import { prog } from '../core/progress';
import { build, game, heroName } from '../core/state';
import { pushNews } from '../core/tin';
import { datTo, gapNguoiTo, laDongDoi, maTo, nguoiTo, quenNguoiTo, timNguoiTo, type NguoiTo } from '../core/to-doi';
import { world } from '../core/world';
import { TO_DU, TO_MANG, TO_MAU, TO_MOI } from '../data/to-doi';
import { nhipGui, type KenhKhu, type MoKenh } from './kenh-khu';
import { goiMoi, goiTraLoi, maPhien } from './tin-khu';
import { docTinTo, goiRoiTo, goiSanChung, goiTinhHinh, type TinhHinh } from './tin-to';

/** Những gì noi-khu.ts đưa sang mỗi khung hình */
export interface CanhTo {
  /** cách mở kênh; null là đang tắt chơi chung */
  mo: MoKenh | null;
  /** đồng hồ của lớp mạng, mili giây */
  gio: number;
  /** khu đang nối và mã phiên của mình trong khu đó, '' là đang ở chỗ riêng */
  khu: string;
  phien: string;
  /** thẻ này vừa bị trình duyệt cho ngủ */
  treo: boolean;
  gui: (tin: unknown) => void;
  hoi: (phien: string) => void;
}
export interface LoiMoi {
  /** mã phiên của người mời */
  tu: string;
  ten: string;
  to: string;
  het: number;
}

let canh: CanhTo | null = null;
let kenh: KenhKhu | null = null;
/** Mã của mình trong tổ: giữ suốt lần mở game, khác mã phiên */
let toi = '';
let vaoLuc = 0;
let gio = 0;

/** Tình hình vừa báo, để chỉ báo lại khi có gì đổi */
let baoCu: TinhHinh | null = null;
let baoLuc = -1e9;
/** hẹn báo lại cho người mới vào */
let chaoLuc = Infinity;
let motMinhTu = 0;
/** Mã phiên đang mở cùng săn */
let san = '';
let loLuc = 0;
let mocCho: Moc[] = [];
let dongCho: Dong[] = [];
/** Nghe lô của ai trên kênh tổ lúc nào: còn nghe thì bỏ lô của họ ở kênh khu */
const ngheLo = new Map<string, number>();
const dem = new Map<string, number>();
let demLuc = 0;

let moi: LoiMoi | null = null;
/** Đang chờ ai trả lời */
const daMoi = new Map<string, { ten: string; het: number }>();
/** Ai vừa từ chối mình, hoặc mình vừa từ chối ai: hoãn tới lúc này. Khóa theo đạo hiệu vì mã phiên đổi mỗi lần sang khu. */
const hoan = new Map<string, number>();

/** Người nhận chỉ nghe chừng này tin mỗi giây của một người */
const TIN_GIAY = 24;
/** Không có gì để báo thì vẫn lên tiếng mỗi bấy lâu, kẻo bên kia tưởng mất mạng */
const NGHI_MS = 2000;

// ===== Nhớ tổ qua lần tải lại trang =====

const NHO = 'lkk_to';
let daThu = '';

function kho(): Storage | null {
  try {
    return typeof sessionStorage == 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}
function ghiNho(): void {
  try {
    kho()?.setItem(NHO, JSON.stringify({ to: maTo(), toi, ten: heroName, vaoLuc, luc: Date.now() }));
  } catch {
    // máy không cho ghi thì tải lại trang phải mời lại
  }
}
function xoaNho(): void {
  try {
    kho()?.removeItem(NHO);
  } catch {
    // như trên
  }
}
function vaoLai(): void {
  daThu = heroName;
  try {
    const q = JSON.parse(kho()?.getItem(NHO) ?? 'null');
    if (
      q &&
      q.ten === heroName &&
      Date.now() - q.luc < TO_MANG.nho * 1000 &&
      [q.to, q.toi].every((m) => /^[a-z0-9]{10,16}$/.test(m))
    ) {
      toi = q.toi;
      vaoLuc = +q.vaoLuc || Date.now();
      datTo(q.to);
      motMinhTu = gio;
    }
  } catch {
    // bản ghi hỏng thì coi như không có tổ
  }
}

// ===== Vào, rời =====

function vaoTo(ma: string): void {
  dongTo();
  toi = maPhien();
  vaoLuc = Date.now();
  motMinhTu = gio;
  datTo(ma);
  ghiNho();
}

function dongTo(): void {
  if (san) {
    san = '';
    dongSan();
  }
  if (kenh) {
    kenh.gui(goiRoiTo(toi));
    kenh.dong();
    kenh = null;
  }
  baoCu = null;
  chaoLuc = Infinity;
  mocCho = [];
  dongCho = [];
  ngheLo.clear();
  dem.clear();
  daMoi.clear();
}

/** Rời tổ. cau: báo thêm một dòng ở góc màn. */
export function roiTo(cau = 'Đã rời tổ'): void {
  if (!maTo()) {
    return;
  }
  const co = nguoiTo().length > 0;
  dongTo();
  datTo('');
  xoaNho();
  if (co && cau) {
    pushNews(cau, TO_MAU);
  }
}

/** Đổi cách nối mạng (đăng nhập, đăng xuất): tổ cũ ở kênh khác nên thôi */
export function dungKenhTo(): void {
  roiTo('');
  moi = null;
  daThu = '';
}

export const toThong = (): boolean => !!kenh?.thong();
/** Lâu rồi không nghe tin của người này: máy họ ngủ hoặc rớt mạng */
export const matTin = (n: NguoiTo): boolean => gio - n.nghe > TO_MANG.im * 1000;
/** Người này nghe mình qua kênh tổ, khỏi gửi lô cho họ ở kênh khu */
export const quaTo = (phien: string): boolean => toThong() && !!san && laDongDoi(phien);
/** Vừa nghe lô của người này trên kênh tổ */
export const ngheTo = (phien: string): boolean => gio - (ngheLo.get(phien) ?? -1e9) < 2000;

// ===== Lời mời =====

export const loiMoi = (): LoiMoi | null => moi;
/** Còn mấy giây để trả lời lời mời đang hiện */
export const loiMoiCon = (): number => (moi ? Math.max(0, (moi.het - gio) / 1000) : 0);

/** Vì sao chưa mời được người này; null là mời được */
export function denyMoi(phien: string): string | null {
  const o = timDongDao(phien);
  if (!o || !canh?.phien) {
    return 'Chưa nối được';
  }
  if (laDongDoi(phien)) {
    return 'Đang cùng tổ';
  }
  if (nguoiTo().length + 1 >= TO_DU) {
    return `Tổ đã đủ ${TO_DU} người`;
  }
  if (daMoi.has(phien)) {
    return 'Đang chờ trả lời';
  }
  const con = (hoan.get(o.gt.ten) ?? 0) - gio;
  return con > 0 ? `Mời lại sau ${Math.ceil(con / 1000)} giây` : null;
}

export function moiVaoTo(phien: string): boolean {
  if (denyMoi(phien)) {
    return false;
  }
  if (!maTo()) {
    vaoTo(maPhien());
  }
  const ten = timDongDao(phien)!.gt.ten;
  daMoi.set(phien, { ten, het: gio + TO_MOI.cho * 1000 });
  canh!.gui(goiMoi(canh!.phien, phien, maTo()));
  pushNews(`Đã mời ${ten} vào tổ`, TO_MAU);
  return true;
}

/** Có người mời mình */
export function nhanMoi(tu: string, to: string): void {
  const o = timDongDao(tu);
  if (!o || !canh || maTo() === to) {
    return;
  }
  const dap = (y: 0 | 2) => canh!.gui(goiTraLoi(canh!.phien, tu, to, y));
  if ((hoan.get(o.gt.ten) ?? 0) > gio) {
    dap(0);
  } else if (nguoiTo().length || (moi && moi.tu !== tu)) {
    dap(2);
  } else {
    moi = { tu, ten: o.gt.ten, to, het: gio + TO_MOI.cho * 1000 };
    emit('moiTo');
  }
}

/** Trả lời lời mời đang hiện */
export function traLoiMoi(vao: boolean): void {
  const m = moi;
  if (!m || !canh) {
    return;
  }
  moi = null;
  canh.gui(goiTraLoi(canh.phien, m.tu, m.to, vao ? 1 : 0));
  if (vao) {
    vaoTo(m.to);
    pushNews(`Đã vào tổ của ${m.ten}`, TO_MAU);
  } else {
    hoan.set(m.ten, gio + TO_MOI.chan * 1000);
  }
  emit('moiTo');
}

/** Người mình mời trả lời. Đồng ý thì họ tự hiện ra trên kênh tổ. */
export function nhanTraLoi(tu: string, to: string, y: 0 | 1 | 2): void {
  const m = daMoi.get(tu);
  if (!m || to !== maTo()) {
    return;
  }
  daMoi.delete(tu);
  if (y === 1) {
    return;
  }
  if (y === 0) {
    hoan.set(m.ten, gio + TO_MOI.chan * 1000);
  }
  pushNews(y === 2 ? `${m.ten} đang bận với tổ khác` : `${m.ten} chưa muốn vào tổ`, TO_MAU);
}

function hetHan(): void {
  if (moi && gio > moi.het) {
    moi = null;
    emit('moiTo');
  }
  for (const [id, m] of daMoi) {
    if (gio > m.het) {
      daMoi.delete(id);
      pushNews(`${m.ten} không trả lời`, TO_MAU);
    }
  }
}

// ===== Tin trên kênh tổ =====

function tinhHinh(c: CanhTo): TinhHinh {
  const p = game.p;
  return {
    ten: heroName,
    realm: prog.realm,
    stage: prog.stage,
    the: build.path[0] == 'the',
    khu: game.mode === 'world' && world.zone ? world.zone.id : '',
    phien: c.phien,
    x: p.x,
    y: p.y,
    hp: Math.min(1, Math.max(0, p.hp / p.max)),
    guc: !!(game.guc || game.hoiSinh),
    lau: vaoLuc,
  };
}

function bao(n: TinhHinh, hoi: boolean): void {
  baoCu = n;
  baoLuc = gio;
  kenh!.gui(goiTinhHinh(toi, n, hoi));
  ghiNho();
}

function nhan(raw: unknown): void {
  const tin = docTinTo(raw);
  if (!tin || !maTo()) {
    return;
  }
  if (tin.id === toi) {
    // thẻ này được nhân đôi từ thẻ kia nên mang cùng mã: lấy mã mới
    toi = maPhien();
    baoCu = null;
    return;
  }
  const d = (dem.get(tin.id) ?? 0) + 1;
  dem.set(tin.id, d);
  if (d > TIN_GIAY) {
    return;
  }
  const cu = timNguoiTo(tin.id);
  if (tin.k === 't') {
    gapNguoiTo({ ...tin.n, id: tin.id, nghe: gio });
    if (!cu && tin.n.lau > vaoLuc) {
      pushNews(`${tin.n.ten} vào tổ`, TO_MAU);
    }
    if (tin.hoi || !cu) {
      chaoLuc = Math.min(chaoLuc, gio + 40 + Math.random() * 200);
    }
  } else if (tin.k === 'r') {
    if (cu) {
      quenNguoiTo(tin.id);
      pushNews(`${cu.ten} rời tổ`, TO_MAU);
    }
  } else if (cu && san && cu.phien === tin.phien && cu.khu === canh?.khu) {
    cu.hp = tin.hp;
    cu.nghe = gio;
    if (!nhanLo(tin.phien, tin.lo, gio)) {
      canh.hoi(tin.phien);
      return;
    }
    ngheLo.set(tin.phien, gio);
    nhanSan(tin.phien, tin.lo.t, tin.san);
  }
}

/** Đi lại và động tác vừa ghi được trong khung này, để gửi kèm lô kế tiếp */
export function gomTo(moc: Moc[], dong: Dong[]): void {
  if (san) {
    mocCho.push(...moc);
    dongCho.push(...dong);
    mocCho.splice(0, Math.max(0, mocCho.length - 40));
    dongCho.splice(0, Math.max(0, dongCho.length - 40));
  }
}

function guiLo(c: CanhTo): void {
  const nguoi = nguoiTo().filter((n) => n.phien && n.khu === c.khu).length;
  if (!nguoi) {
    mocCho = [];
    dongCho = [];
    return;
  }
  const cach = gio - loLuc;
  if (cach >= NGHI_MS || (cach >= nhipGui(nguoi + 1) && (mocCho.length || dongCho.length || canBao()))) {
    loLuc = gio;
    const lo = { t: gio, moc: mocCho, dong: dongCho };
    mocCho = [];
    dongCho = [];
    kenh!.gui(goiSanChung(toi, c.phien, Math.max(0, game.p.hp / game.p.max), lo, goiSan()));
  }
}

/** Người vào sau tự rời khi tổ quá đông: hai người cùng nhận lời một lúc */
function quaDong(): boolean {
  const truoc = nguoiTo().filter((n) => n.lau < vaoLuc || (n.lau === vaoLuc && n.id < toi)).length;
  return truoc >= TO_DU;
}

/** Mỗi khung hình, kể cả khi game tạm dừng */
export function tickTo(c: CanhTo): void {
  canh = c;
  gio = c.gio;
  hetHan();
  if (!heroName) {
    // ra màn chọn nhân vật: đóng kênh nhưng còn nhớ tổ, vào lại đúng nhân vật thì nối tiếp
    daThu = '';
    moi = null;
    if (maTo()) {
      dongTo();
      datTo('');
    }
    return;
  }
  if (!c.mo) {
    roiTo();
    moi = null;
    return;
  }
  if (!maTo() && daThu !== heroName) {
    vaoLai();
  }
  if (!maTo()) {
    return;
  }
  kenh ??= c.mo(`to:${maTo()}`, nhan);
  const muon = kenh.thong() ? c.phien : '';
  if (muon !== san) {
    san = muon;
    if (muon) {
      moSan(muon);
      loLuc = gio;
    } else {
      dongSan();
    }
  }
  if (!kenh.thong()) {
    return;
  }
  if (gio - demLuc > 1000) {
    demLuc = gio;
    dem.clear();
  }
  const n = tinhHinh(c);
  const b = baoCu;
  if (!b) {
    bao(n, true);
  } else {
    const gap = n.khu !== b.khu || n.phien !== b.phien || n.guc !== b.guc;
    const doi = n.realm !== b.realm || n.stage !== b.stage || Math.abs(n.hp - b.hp) > 0.15;
    if (gap || gio >= chaoLuc || (doi && gio - baoLuc > 700) || gio - baoLuc > TO_MANG.bao * 1000) {
      chaoLuc = Infinity;
      bao(n, false);
    }
  }
  for (const q of nguoiTo()) {
    if (gio - q.nghe > TO_MANG.bo * 1000) {
      quenNguoiTo(q.id);
      pushNews(`${q.ten} mất liên lạc`, TO_MAU);
    }
  }
  if (quaDong()) {
    roiTo(`Tổ đã đủ ${TO_DU} người`);
    return;
  }
  if (nguoiTo().length || daMoi.size) {
    motMinhTu = gio;
  } else if (gio - motMinhTu > TO_MANG.tan * 1000) {
    roiTo('');
    return;
  }
  if (san) {
    tickSan(gio, c.treo);
    guiLo(c);
  }
}
