// Vấn Tâm Tháp (T43, docs/48): một lượt leo. Hạ hết bóng của tầng thì chọn một phúc rồi lên tầng kế; mỗi năm tầng một mốc được ghi lại tới hết tuần.
// Dựng tầng ở thap-tang.ts, phúc đang mang ở thap-phuc.ts, số đo ở data/van-tam-thap.ts, vẽ ở render/thap.ts, thẻ chọn ở ui/thap.ts.
import { TRUM } from '../data/canh-gioi';
import { ringFx } from '../combat/fx';
import { LORDS } from '../data/chua-vung';
import { FOES } from '../data/foes';
import { QUAI } from '../data/quai';
import { COOLDOWN_CAP } from '../data/tu-vi';
import {
  AI,
  GUONG,
  PHUC,
  PHUC_HIEM,
  THAP_DINH,
  THAP_HOI,
  THAP_LUC as L,
  THAP_NHIP,
  THAP_NHOANG as NH,
  THAP_NT,
  THAP_QUA,
  THAP_SAN as SAN,
  THAP_VK,
  TINH_THUC,
} from '../data/van-tam-thap';
import type { Foe, Point } from '../types';
import { playSound } from './audio';
import { addShield, healHero } from './damage';
import { addSparks, floatText, shakeScreen } from './effects';
import { emit, on } from './events';
import { spawnFoe } from './foes';
import { now, weekOf } from './gio';
import { TAU, clamp, dist, rand } from './math';
import { hasNt, ownNt } from './ngoai-trang';
import { noteDay } from './nhat-khoa';
import { potionCap } from './nhiem-vu';
import { giveQua } from './phuc-loi';
import { prog, realmFactor } from './progress';
import { heroStats, refreshHeroStats } from './rules';
import { build, game } from './state';
import { capBossRawAt } from './vung-do';
import { TAM_ANH, danhOf, laMoc, mauOf, tangOf, type Tang } from './thap-tang';
import { coPhuc, datPhuc, demPhuc, dungPhuc, phucDef, thapPhuc, themPhuc } from './thap-phuc';
import { pushNews } from './tin';
import { world } from './world';

/** Một bia tâm đang mời: chọn phúc, lên tầng tiếp từ mốc, hoặc đi lại từ đầu */
export interface BiaTam extends Point {
  id: string;
  n: string;
  d: string;
  c: string;
  ic: string;
}
export interface ThapRun {
  tuan: number;
  /** tầng đang đánh hoặc sắp lên */
  tang: number;
  phase: 'cua' | 'chon' | 'nghi' | 'danh';
  wait: number;
  dinh: Tang | null;
  dot: number;
  bia: BiaTam[];
  /** bia nào người đã đứng xa ra một lần, và đang đứng trên bia nào bấy lâu */
  roi: boolean[];
  dung: number;
  tren: number;
  /** sức người leo so với chuẩn cùng kỳ: công và thân */
  cong: number;
  than: number;
  /** còn bấy lâu mới tới lượt bóng khác nhoáng tới */
  nhoang: number;
}

let run: ThapRun | null = null;
export const thapRun = (): ThapRun | null => run;

const tuanNay = (): number => (now() ? weekOf() : 0);

/** Sang tuần mới thì mốc, phúc và quà tính lại từ đầu; tầng cao nhất giữ mãi */
export function syncThap(): void {
  const s = prog.thap;
  if (s.tuan != tuanNay()) {
    prog.thap = { tuan: tuanNay(), tang: 0, phuc: {}, ruong: 0, cao: s.cao, cho: false };
  }
}

/** Sức thật so với một người cùng kỳ chưa có đồ gì; không tính đan dược và phúc đang mang */
function doSuc(): { cong: number; than: number } {
  const s = heroStats(true);
  const rf = realmFactor(prog.realm, prog.stage);
  const cong = (s.atk / (20 * rf)) * (1 + 0.5 * s.crit) * s.rootBonus * ((s.skillMul + s.comboMul) / 2) * (1 + 0.25 * s.pen);
  const than = (s.max / (200 * rf)) ** 0.73 * (s.df / (10 * rf)) ** 0.27;
  const vk = (k: 'mau' | 'danh') => build.wp.reduce((n, w) => n + THAP_VK[w][k], 0) / Math.max(1, build.wp.length) || 1;
  return {
    cong: clamp((cong / 1.05) ** L.theo, 1, L.tran) * vk('mau'),
    than: clamp(than ** L.theo, 1, L.tran) * vk('danh'),
  };
}

export const bongCon = (): Foe[] => game.foes.filter((e) => e.bong && !e.dead && e.hp > 0);

/** Chỗ bóng hiện: quanh sàn, cách người ít nhất chừng này */
function choHien(): Point {
  let at: Point = { x: SAN.x, y: SAN.y };
  for (let i = 0; i < 24; i++) {
    const a = rand(TAU);
    const r = SAN.r * rand(0.45, 0.86);
    at = { x: SAN.x + Math.cos(a) * r, y: SAN.y + Math.sin(a) * r * SAN.dep };
    if (dist(at, game.p) > 130) {
      break;
    }
  }
  return at;
}

function goiBong(loai: string, at: Point, mau: number, danh: number, tuVi: number, chua = false): Foe {
  const e = spawnFoe(QUAI[loai].base, at.x, at.y, loai, [prog.realm, prog.stage]);
  e.max = e.hp = Math.max(1, Math.round(mau));
  // từ đỉnh trở xuống, đòn của bóng thường cũng theo trần 35% sinh lực như đòn trùm (T45). Chúa vùng, Tâm Ảnh đã kẹp lúc ra đòn.
  e.at = Math.max(1, Math.floor(chua || run!.tang > THAP_DINH ? danh : capBossRawAt(danh, 1, TRUM.tranBong)));
  e.bong = true;
  e.aggro = true;
  e.born = e.bornDur = 0.8;
  e.scale = tuVi;
  // càng lên cao bóng càng nhanh chân, để lối vừa lùi vừa bắn không leo mãi được
  e.sp *= 1 + Math.min(L.nhanhMax, L.nhanh * (run!.tang - 1));
  ringFx(at.x, at.y, 30, '#a99ad8', 0.7, 0);
  return e;
}

function raDot(r: ThapRun, t: Tang): void {
  const rf = realmFactor(prog.realm, prog.stage);
  const mau = mauOf(t.so) * r.cong;
  const danh = danhOf(t.so) * r.than;
  const tuVi = L.tuVi + L.tuViTang * Math.min(t.so, THAP_DINH);
  const gocMau = FOES.da.hp * rf * mau;
  const gocDanh = FOES.da.at * rf * danh;
  if (t.chua) {
    const anh = t.chua == TAM_ANH;
    const e = goiBong(
      t.chua,
      { x: SAN.x, y: SAN.y - 90 },
      gocMau * (anh ? L.anhMau : L.chuaMau),
      gocDanh * (anh ? L.anhDanh : L.chuaDanh),
      tuVi * 4,
      true,
    );
    e.t = 1.4;
    playSound('boss_roar', 0.8, 0.5);
    shakeScreen(6);
    return;
  }
  const dong = AI[t.ai].bay == 'dong';
  for (const loai of t.dot[r.dot]) {
    const q = QUAI[loai];
    const at = choHien();
    if (q.elite) {
      goiBong(loai, at, gocMau * L.lonMau, gocDanh * L.lonDanh, tuVi * 1.5);
    } else {
      const goc = FOES[q.base];
      const nhe = dong ? 0.5 : 1;
      goiBong(loai, at, goc.hp * q.hpMul * rf * L.bong * mau * nhe, goc.at * q.atMul * rf * danh * (dong ? 0.7 : 1), tuVi * nhe);
    }
  }
  playSound('portal', 0.8, 0.35);
}

/** Chỗ trên sàn cách người đúng chừng này; ưu tiên phía sau lưng hướng bóng đang đứng */
function choGan(e: Foe): Point | null {
  const p = game.p;
  const a0 = Math.atan2(p.y - e.y, p.x - e.x) + rand(-0.9, 0.9);
  for (let i = 0; i < 10; i++) {
    const a = a0 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.62;
    const q = { x: p.x + Math.cos(a) * NH.gan, y: p.y + Math.sin(a) * NH.gan * SAN.dep };
    if (Math.hypot(q.x - SAN.x, (q.y - SAN.y) / SAN.dep) < SAN.r - e.r) {
      return q;
    }
  }
  return null;
}

/** Bóng áp sát bị bỏ xa lâu quá thì tan chỗ cũ, hiện dần sau lưng người; mỗi lần một bóng */
function nhoang(r: ThapRun, dt: number): void {
  r.nhoang = Math.max(0, r.nhoang - dt);
  if (r.tang < NH.tu) {
    return;
  }
  const cho = Math.max(NH.it, NH.cho - NH.ngan * (r.tang - NH.tu));
  for (const e of bongCon()) {
    if (e.k == 'den' || e.k == 'boss' || e.born > 0 || e.stun > 0 || e.frozen > 0 || e.pull) {
      continue;
    }
    e.xaT = dist(e, game.p) > NH.xa ? (e.xaT ?? 0) + dt : 0;
    const at = e.xaT > cho && !r.nhoang ? choGan(e) : null;
    if (!at) {
      continue;
    }
    addSparks(e.x, e.y - 10, '#cfc4ff', 10, 70, { up: 70 });
    ringFx(e.x, e.y, 22, '#a99ad8', 0.4, 0);
    Object.assign(e, at, { xaT: 0, vx: 0, vy: 0, st: 'go', t: 0.25 });
    e.born = e.bornDur = NH.hien;
    ringFx(at.x, at.y, 34, '#cfc4ff', NH.hien, 0);
    playSound('portal', 1.7, 0.22);
    r.nhoang = NH.cach;
  }
}

/** Bày ải: gió, lửa, độc trên sàn, sương, băng. Bày trước lúc bóng hiện để người chơi kịp nhìn. */
function bayAi(t: Tang): void {
  const d = AI[t.ai];
  game.suong = d.suong;
  game.truot = !!d.truot;
  if (!d.dat) {
    return;
  }
  const { k, so, r } = d.dat;
  const a0 = rand(TAU);
  for (let i = 0; i < so; i++) {
    let x = 0;
    let y = 0;
    for (let j = 0; j < 8; j++) {
      const a = a0 + ((i + j * 0.13) * TAU) / so + rand(-0.2, 0.2);
      const q = SAN.r * rand(0.34, 0.82);
      x = SAN.x + Math.cos(a) * q;
      y = SAN.y + Math.sin(a) * q * SAN.dep;
      if (Math.hypot(x - game.p.x, y - game.p.y) > r + 34) {
        break;
      }
    }
    (game.bayTam ??= []).push({ k, x, y, r, het: Infinity, ...(k == 'loc' ? { di: [104, 60] as [number, number] } : {}) });
  }
}
function donAi(): void {
  game.suong = undefined;
  game.truot = false;
  game.bayTam = [];
}

const CHO_BIA: [number, number][] = [
  [-104, -26],
  [0, -58],
  [104, -26],
];

function bayBia(r: ThapRun, phase: ThapRun['phase'], list: Omit<BiaTam, 'x' | 'y'>[]): void {
  const cho = list.length == 2 ? [CHO_BIA[0], CHO_BIA[2]] : CHO_BIA;
  r.phase = phase;
  r.bia = list.map((b, i) => ({ ...b, x: SAN.x + cho[i][0], y: SAN.y + cho[i][1] }));
  r.roi = list.map(() => false);
  r.dung = 0;
  r.tren = -1;
  for (const b of r.bia) {
    ringFx(b.x, b.y, 34, b.c, 0.7, 0);
    addSparks(b.x, b.y - 16, b.c, 10, 60, { up: 60 });
  }
  playSound('magic_cast', 1.1, 0.35);
  emit('thap');
}

/** Ba phúc khác nhau; ở mốc thì mời phúc hiếm, hết phúc hiếm thì bù phúc thường */
function moiPhuc(r: ThapRun, hiem: boolean): void {
  const mang = thapPhuc();
  const con = Object.keys(PHUC_HIEM).filter((k) => (mang[k] ?? 0) < (PHUC_HIEM[k].toi ?? 1));
  // hồi chiêu đã chạm trần thì đừng mời thêm
  const thuong = Object.keys(PHUC).filter((k) => k != 'niem_toc' || heroStats().cooldownCut < COOLDOWN_CAP - 0.001);
  const rut = (ds: string[], n: number) => {
    const ra: string[] = [];
    while (ra.length < n && ds.length) {
      ra.push(...ds.splice(Math.floor(rand(ds.length)) % ds.length, 1));
    }
    return ra;
  };
  const ds = hiem ? rut(con, 3) : [];
  ds.push(...rut(thuong, 3 - ds.length));
  bayBia(
    r,
    'chon',
    ds.map((id) => {
      const { n, d, c, ic } = phucDef(id)!;
      return { id, n, d, c, ic };
    }),
  );
}

function moCua(r: ThapRun): void {
  const s = prog.thap;
  bayBia(r, 'cua', [
    { id: '+', n: `Lên tầng ${s.tang + 1}`, d: `Giữ ${demPhuc(s.phuc)} phúc đã chọn`, c: '#cfd8ff', ic: 'i/pagoda' },
    { id: '-', n: 'Đi lại từ đầu', d: 'Chọn phúc khác, mốc cũ vẫn còn', c: '#a99ad8', ic: 'i/cat' },
  ]);
}

function vaoTang(r: ThapRun): void {
  Object.assign(r, doSuc());
  const t = (r.dinh = tangOf(r.tuan, r.tang));
  r.dot = 0;
  r.bia = [];
  r.phase = 'nghi';
  r.wait = THAP_NHIP.nghi;
  bayAi(t);
  if (coPhuc('guong_tam')) {
    addShield(game.p.max * GUONG.khien, GUONG.giay);
  }
  game.zoneBanner = t.chua
    ? {
        name: `Tầng ${t.so}: ${QUAI[t.chua].name}`,
        sub: t.chua == TAM_ANH ? 'Kẻ biết mọi đường đi nước bước của mình' : 'Nỗi sợ cũ đứng dậy trong lòng',
        t: 2,
      }
    : { name: `Tầng ${t.so}: ${AI[t.ai].n}`, sub: AI[t.ai].chu, t: 1.8 };
  emit('thap');
}

/** Nhận bia thứ i: chạm thẻ trên màn hình hoặc đứng lên bia */
export function chonBia(i: number): boolean {
  const r = run;
  const b = r?.bia[i];
  if (!r || !b || (r.phase != 'cua' && r.phase != 'chon') || game.travel?.fade) {
    return false;
  }
  const p = game.p;
  ringFx(p.x, p.y, 46, b.c, 0.6, 0);
  addSparks(p.x, p.y - 14, b.c, 22, 120, { up: 80 });
  playSound('unlock', 1.1, 0.45);
  if (r.phase == 'cua') {
    const s = prog.thap;
    if (b.id == '+') {
      r.tang = s.tang + 1;
      datPhuc(s.phuc);
      refreshHeroStats(true);
      // lần trước qua mốc mà chưa kịp chọn phúc hiếm
      if (s.cho) {
        moiPhuc(r, true);
        return true;
      }
      vaoTang(r);
    } else {
      moiPhuc(r, false);
    }
    return true;
  }
  themPhuc(b.id);
  refreshHeroStats();
  if (b.id == 'the_phach') {
    healHero(p.max * 0.1);
  }
  floatText(p.x, p.y - 58, b.n, b.c, 1.25);
  if (laMoc(r.tang - 1) && prog.thap.tang == r.tang - 1) {
    prog.thap.phuc = { ...thapPhuc() };
    prog.thap.cho = false;
    emit('progress');
  }
  vaoTang(r);
  return true;
}

function stepBia(r: ThapRun, dt: number): void {
  let tren = -1;
  r.bia.forEach((b, i) => {
    const d = Math.hypot(game.p.x - b.x, (game.p.y - b.y) / SAN.dep);
    if (d > THAP_NHIP.xa) {
      r.roi[i] = true;
    } else if (r.roi[i]) {
      tren = i;
    }
  });
  if (tren != r.tren) {
    r.tren = tren;
    r.dung = 0;
    emit('thap');
  }
  if (tren >= 0 && (r.dung += dt) >= THAP_NHIP.dung) {
    chonBia(tren);
  }
}

/** Mốc: ghi chỗ đã tới, trao quà tuần và quà lần đầu trong đời */
function quaMoc(t: number): void {
  syncThap();
  const s = prog.thap;
  if (t >= s.tang) {
    s.tang = t;
    s.phuc = { ...thapPhuc() };
    s.cho = true;
  }
  const i = THAP_QUA.findIndex((q) => q.tang == t);
  if (i >= 0 && !(s.ruong & (1 << i))) {
    s.ruong |= 1 << i;
    giveQua(THAP_QUA[i].qua, `Tháp tầng ${t}`);
  }
  if (THAP_NT[t] && !hasNt(THAP_NT[t])) {
    ownNt(THAP_NT[t]);
  }
  noteDay('bi');
}

function xongTang(r: ThapRun): void {
  const t = r.tang;
  const p = game.p;
  const moc = laMoc(t);
  donAi();
  if (moc || coPhuc('nguon_trong')) {
    p.hp = p.max;
  } else {
    healHero(p.max * THAP_HOI);
  }
  if (moc) {
    p.potions = Math.max(p.potions, potionCap());
    quaMoc(t);
  }
  prog.thap.cao = Math.max(prog.thap.cao, t);
  // thẻ phúc hiện ngay sau đây nên không dùng biểu ngữ, dòng trạng thái đã nói qua tầng nào
  game.zoneBanner = null;
  if (moc) {
    pushNews(t == THAP_DINH ? 'Đã lên tới đỉnh tháp' : `Đã ghi mốc tầng ${t}, lần sau lên tiếp từ đây`, '#cfd8ff', 'i/pagoda');
  }
  ringFx(p.x, p.y, 90, '#cfd8ff', 0.8, 0);
  playSound('level_up', moc ? 0.8 : 1.2, moc ? 0.5 : 0.3);
  r.tang = t + 1;
  moiPhuc(r, moc);
  emit('progress');
}

/** Gọi mỗi bước trong chế độ thế giới, sau khi quái đã đi */
export function stepThap(dt: number): void {
  const r = run;
  if (!r || game.mode != 'world' || game.travel?.fade) {
    return;
  }
  if (r.phase == 'cua' || r.phase == 'chon') {
    stepBia(r, dt);
    return;
  }
  const t = r.dinh!;
  if (r.phase == 'nghi') {
    r.wait -= dt;
    if (r.wait <= 0) {
      r.phase = 'danh';
      raDot(r, t);
    }
    return;
  }
  if (bongCon().length) {
    nhoang(r, dt);
    return;
  }
  if (!t.chua && r.dot + 1 < t.dot.length) {
    r.dot++;
    r.phase = 'nghi';
    r.wait = THAP_NHIP.dot;
    return;
  }
  xongTang(r);
}

/** Gục mà còn Tỉnh Thức thì đứng dậy tại chỗ. Trả về có cứu được không. */
export function tinhThuc(): boolean {
  if (!run || !dungPhuc('tinh_thuc')) {
    return false;
  }
  const p = game.p;
  p.hp = p.max * TINH_THUC.mau;
  p.invulnT = TINH_THUC.giay;
  ringFx(p.x, p.y, 120, '#ffffff', 0.9, 0);
  addSparks(p.x, p.y - 14, '#ffffff', 40, 200, { up: 80 });
  floatText(p.x, p.y - 58, 'Tỉnh Thức', '#ffffff', 1.4);
  playSound('level_up', 1.4, 0.5);
  emit('thap');
  return true;
}

function onZone(): void {
  const cu = run;
  run = null;
  if (cu) {
    datPhuc({});
    refreshHeroStats();
    donAi();
    emit('thap');
  }
  if (!world.zone?.thap) {
    return;
  }
  syncThap();
  datPhuc({});
  // cổng ra ở tận bậc thềm: đưa người vào hẳn trong sân, thấy ngay ba bia
  Object.assign(game.p, { x: SAN.x, y: SAN.y + 50 });
  run = {
    tuan: prog.thap.tuan,
    tang: 1,
    phase: 'cua',
    wait: 0,
    dinh: null,
    dot: 0,
    bia: [],
    roi: [],
    dung: 0,
    tren: -1,
    cong: 1,
    than: 1,
    nhoang: 0,
  };
  if (prog.thap.tang > 0) {
    moCua(run);
  } else {
    moiPhuc(run, false);
  }
}
on('zone', onZone);
on('mode', () => {
  run = null;
  datPhuc({});
});

/** Dòng trạng thái trên màn */
export function thapStatus(): string | null {
  const r = run;
  if (!r) {
    return null;
  }
  if (r.phase == 'cua') {
    return 'Vấn Tâm Tháp';
  }
  if (r.phase == 'chon') {
    return r.tang == 1 ? 'Vấn Tâm Tháp · chọn phúc mở đầu' : `Đã qua tầng ${r.tang - 1} · chọn một phúc`;
  }
  const t = r.dinh!;
  const ten = `Tầng ${t.so}${t.so <= THAP_DINH ? ` / ${THAP_DINH}` : ''}: ${t.chua ? QUAI[t.chua].name : AI[t.ai].n}`;
  const con = bongCon().length;
  return t.chua || !con ? ten : `${ten} · còn ${con} bóng${r.dot + 1 < t.dot.length ? ' và một đợt' : ''}`;
}

/** Phần máu của kẻ giữ mốc, null khi không có */
export function thapBossHp(): number | null {
  const e = run?.phase == 'danh' && run.dinh?.chua ? bongCon().find((q) => q.loai && LORDS[q.loai]) : undefined;
  return e ? e.hp / e.max : null;
}

/** Câu nhắc ở dòng chỉ dẫn khi đang trong tháp */
export function thapGuide(): string | null {
  if (!run) {
    return null;
  }
  if (run.phase == 'cua') {
    return 'Chạm thẻ hoặc đứng lên bia để chọn đường';
  }
  return run.phase == 'chon' ? 'Chạm thẻ hoặc đứng lên bia để nhận phúc' : null;
}
