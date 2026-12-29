// Nối người chơi với những người khác trong khu (O07A, docs/55): mở kênh theo khu, gom mốc và động tác thành lô rồi gửi, nhận tin rồi đưa cho core/dong-dao.ts.
// Càng đông thì gửi càng thưa: mỗi tin đi tới mọi người trong khu nên tổng số tin tăng theo bình phương số người.
// Người cùng tổ nghe qua kênh riêng của tổ (noi-to.ts), nhịp nhanh hơn và kèm phần cùng săn, nên trong khu chỉ còn đồng đội thì kênh này gần như im.
import {
  CO,
  coDongDao,
  dongDao,
  dongDaoNoi,
  dongDaoRoi,
  gapDongDao,
  nhanLo,
  quenDongDao,
  stepDongDao,
  type GioiThieu,
  type Moc,
} from '../core/dong-dao';
import { batGhi, datGioGhi, layDong, type Dong } from '../core/ghi-dong';
import { shownNt } from '../core/ngoai-trang';
import { prog } from '../core/progress';
import { build, game, heroName } from '../core/state';
import { isMeditating } from '../core/thien';
import { opts } from '../core/tuy-chon';
import { world } from '../core/world';
import { LOI_NOI, NOI_NGHI } from '../data/loi-noi';
import { NT_SLOTS } from '../data/ngoai-trang';
import { cloneBuild } from '../save/schema';
import { nhipGui, type KenhKhu, type MoKenh } from './kenh-khu';
import { dungKenhTo, gomTo, ngheTo, nhanMoi, nhanTraLoi, quaTo, tickTo } from './noi-to';
import { docTin, goiGioiThieu, goiHoi, goiLo, goiNoi, goiRoi, maPhien } from './tin-khu';

let mo: MoKenh | null = null;
let kenh: KenhKhu | null = null;
let khu = '';
let toi = '';

/** Đồng hồ của lớp này, mili giây */
let gio = 0;
/** Giờ thật ở khung trước: nhảy một quãng dài là thẻ này vừa bị cho ngủ */
let thatLuc = 0;
let guiLuc = 0;
let mocLuc = 0;
let nhin = '';
let nhinLuc = 0;
let daChao = false;
let noiLuc = -1e9;
/** hẹn giới thiệu lại cho người mới vào */
let chaoLuc = Infinity;
let cho: Moc[] = [];
let choDong: Dong[] = [];
let cu: Moc | null = null;
/** người lạ đã hỏi tên lúc nào */
const hoi = new Map<string, number>();
/** mỗi người gửi mấy tin trong giây này: quá thì bỏ */
const dem = new Map<string, number>();
let demLuc = 0;

const MOC_MS = 100;
const IM_MS = 4000;
const TIN_GIAY = 14;
const TREO_MS = 1200;

export { nhipGui };

/** main.ts gọi khi đổi trạng thái đăng nhập: từ nay mở kênh bằng cách này */
export function dungKenh(m: MoKenh | null): void {
  dongKenh();
  dungKenhTo();
  mo = m;
}

function gioiThieu(): GioiThieu {
  const eq: GioiThieu['eq'] = {};
  for (const [s, i] of Object.entries(prog.gear.eq)) {
    if (i) {
      eq[s as keyof typeof eq] = i.b;
    }
  }
  const nt: GioiThieu['nt'] = {};
  for (const [o] of NT_SLOTS) {
    const id = shownNt(o);
    if (id) {
      nt[o] = id;
    }
  }
  const thu = { ky: prog.thu.ky, linh: prog.thu.linh };
  return { ten: heroName, build: cloneBuild(build), realm: prog.realm, stage: prog.stage, eq, nt, mon: prog.mon.id, thu };
}

function dongKenh(): void {
  if (kenh) {
    kenh.gui(goiRoi(toi));
    kenh.dong();
    kenh = null;
  }
  khu = '';
  batGhi(false);
  cho = [];
  choDong = [];
  cu = null;
  hoi.clear();
  dem.clear();
  quenDongDao();
}

function chao(hoiLai: boolean): void {
  nhin = JSON.stringify(gioiThieu());
  kenh?.gui(goiGioiThieu(toi, JSON.parse(nhin) as GioiThieu, hoiLai));
}

/** Chưa biết người này là ai thì hỏi, mỗi ba giây một lần */
function hoiTen(id: string): void {
  if (gio - (hoi.get(id) ?? -1e9) > 3000) {
    hoi.set(id, gio);
    kenh?.gui(goiHoi(toi, id));
  }
}

function nhan(raw: unknown): void {
  const tin = docTin(raw);
  if (!tin || tin.id === toi) {
    return;
  }
  const n = (dem.get(tin.id) ?? 0) + 1;
  dem.set(tin.id, n);
  if (n > TIN_GIAY) {
    return;
  }
  switch (tin.k) {
    case 'n':
      gapDongDao(tin.id, tin.gt, gio);
      if (tin.hoi) {
        // ai cũng trả lời cùng lúc thì nghẽn, nên mỗi người chờ một quãng khác nhau
        chaoLuc = Math.min(chaoLuc, gio + 60 + Math.random() * 540);
      }
      break;
    case 'd':
      if (!ngheTo(tin.id) && !nhanLo(tin.id, tin.lo, gio)) {
        hoiTen(tin.id);
      }
      break;
    case 'l':
      dongDaoNoi(tin.id, LOI_NOI[tin.cau]);
      break;
    case 'h':
      if (tin.ai === toi) {
        chaoLuc = Math.min(chaoLuc, gio + 40);
      }
      break;
    case 'm':
      if (tin.ai === toi) {
        nhanMoi(tin.id, tin.to);
      }
      break;
    case 'x':
      if (tin.ai === toi) {
        nhanTraLoi(tin.id, tin.to, tin.y);
      }
      break;
    case 'r':
      dongDaoRoi(tin.id);
      break;
  }
}

/** Khu này có chơi chung không: bí cảnh, tháp, đài Thiên Kiếp là chỗ riêng của từng người */
const choChung = (): string =>
  mo && opts.nguoi != 'tat' && game?.mode === 'world' && world.zone && !world.zone.instance && !game.travel?.loading && heroName
    ? world.zone.id
    : '';

const moc = (): Moc => {
  const p = game.p;
  return {
    t: gio,
    x: p.x,
    y: p.y,
    a: p.moving ? p.ma : p.aim,
    co:
      (p.form > 0 ? CO.yeu : 0) |
      (isMeditating() ? CO.thien : 0) |
      (p.weaponIdx ? CO.phu : 0) |
      (game.cuoi ? CO.cuoi : 0) |
      (game.guc || game.hoiSinh ? CO.guc : 0),
  };
};

/** Mốc mới của khung này, không có gì đổi thì trống */
function ghiMoc(): Moc[] {
  const m = moc();
  const d = cu ? Math.hypot(m.x - cu.x, m.y - cu.y) : Infinity;
  const doi = !cu || m.co !== cu.co;
  if (!doi && (gio - mocLuc < MOC_MS || (d < 0.6 && Math.abs(m.a - cu!.a) < 0.2))) {
    return [];
  }
  // vừa bắt đầu đi sau lúc đứng yên: chốt lại chỗ đứng, kẻo người kia thấy mình trượt từ từ
  const ra = cu && d >= 0.6 && gio - cu.t > 260 ? [{ ...cu, t: gio - 30 }, m] : [m];
  cu = m;
  mocLuc = gio;
  return ra;
}

/** Mỗi khung hình. dt: giây thật, kể cả lúc game đang tạm dừng. that: giờ thật của máy, mili giây. */
export function tickKhu(dt: number, that = performance.now()): void {
  gio += dt * 1000;
  const treo = that - thatLuc > TREO_MS;
  thatLuc = that;
  const can = choChung();
  if (can !== khu) {
    dongKenh();
    if (can) {
      khu = can;
      toi = maPhien();
      daChao = false;
      chaoLuc = Infinity;
      guiLuc = gio;
      kenh = mo!(can, nhan);
      batGhi(true);
    }
  }
  if (kenh) {
    tickKenh(kenh);
  }
  tickTo({ mo: opts.nguoi == 'tat' ? null : mo, gio, khu, phien: kenh ? toi : '', treo, gui: (t) => kenh?.gui(t), hoi: hoiTen });
  if (kenh) {
    stepDongDao(gio, dt, opts.nguoi == 'du');
  }
}

function tickKenh(kenh: KenhKhu): void {
  datGioGhi(gio);
  if (gio - demLuc > 1000) {
    demLuc = gio;
    dem.clear();
  }
  if (kenh.thong()) {
    if (!daChao) {
      daChao = true;
      chao(true);
    }
    if (gio >= chaoLuc) {
      chaoLuc = Infinity;
      chao(false);
      // kèm luôn chỗ mình đứng: đang đứng yên mà chờ tới nhịp báo sau thì người mới vào bốn giây chưa thấy ai
      guiLuc = -Infinity;
    } else if (gio - nhinLuc > 1500) {
      // đổi đồ, lên cảnh giới thì báo lại
      nhinLuc = gio;
      if (JSON.stringify(gioiThieu()) !== nhin) {
        chao(false);
      }
    }
    const ra = ghiMoc();
    const lam = layDong();
    gomTo(ra, lam);
    cho.push(...ra);
    choDong.push(...lam);
    const l = dongDao();
    const la = l.some((o) => !quaTo(o.id));
    // không có ai ngoài đồng đội thì chỉ báo mình còn đây, khỏi gửi từng bước chân
    const nhip = la ? nhipGui(l.length + 1) : IM_MS;
    const co = cho.length > 0;
    if ((co && gio - guiLuc >= nhip) || gio - guiLuc >= IM_MS) {
      guiLuc = gio;
      kenh.gui(goiLo(toi, { t: gio, moc: co ? cho.slice(la ? -40 : -1) : [{ ...moc() }], dong: la ? choDong.slice(-40) : [] }));
      cho = [];
      choDong = [];
    }
  }
}

export const dangNoi = (): boolean => !!kenh?.thong();

/** Nói một câu có sẵn. Trả về câu vừa nói, hoặc null khi còn phải nghỉ. */
export function noiCau(cau: number): string | null {
  if (!kenh || !LOI_NOI[cau] || gio - noiLuc < NOI_NGHI * 1000) {
    return null;
  }
  noiLuc = gio;
  kenh.gui(goiNoi(toi, cau));
  return LOI_NOI[cau];
}

export { coDongDao };
