// Ngồi thiền (phím V): hấp thu linh khí trong đan điền thành tu vi, luyện hóa món rơi vào ba mạch (docs/11).
import { HOI_LINH, HOI_MAU } from '../data/canh-gioi';
import { ELEMENTS } from '../data/elements';
import { REFINE_SEC, THIEN_FOE_R, THIEN_FULL_SEC, THIEN_HURT_SEC } from '../data/tu-vi';
import { ringFx } from '../combat/fx';
import { veThienKhi } from '../render/thien-khi';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { PathId } from '../types';
import { playSound } from './audio';
import { addFx, addSparks, floatText } from './effects';
import { emit, on } from './events';
import { isHoiSinhChan } from './hoi-sinh';
import { heldPads, joystick, keys, mouse, moveInput } from './input';
import { resetFullNotice } from './loot';
import { TAU, clamp, dist, rand } from './math';
import { secretBusy } from './bi-canh';
import { absorbLinhKhi, canRefine, danDienCap, luyenTang, prog, waitingBreakthrough } from './progress';
import { sapXung, tenDai, khieuTong } from './kinh-mach';
import { KINH_MACH, XUNG } from '../data/kinh-mach';
import { refreshHeroStats } from './rules';
import { build, game, napLinh } from './state';
import { kiepRunning } from './thien-kiep';
import { pushNews } from './tin';
import { atLinhTuyen, khiHoi } from './linh-khi';
import { world } from './world';
import { realmName } from './char-sheet';
import { dangXuat, hapThu, nhipNay, thienTroi, treoCon, xuatQuan } from './treo-may';
import { now } from './gio';
import { noteDay } from './nhat-khoa';
import { noteCt } from './cong-tich';

/** Đang luyện mạch nào và còn bao lâu */
interface Refining {
  path: PathId;
  t: number;
}

interface ThienState {
  t: number;
  refining: Refining | null;
  /** tu vi được từ lúc ngồi xuống */
  duoc: number;
  /** đã báo hết giờ đủ nhịp */
  no: boolean;
  /** tu vi mỗi giây đang được, luyện đan điền hay hấp thu đất trời */
  nhip: number;
}

let st: ThienState | null = null;
/** Vòng lặp đứng quá bấy nhiêu mili giây khi đang thiền thì coi là rời máy */
const VANG = 2000;
let lastHurtT = -99;
/** Lớp nét cao tắt: linh khí vẽ bằng hạt đơn giản */
let veGon = false;
/** Tự luyện hóa khi thiền (Cài đặt) */
export let autoRefine = true;

export function setAutoRefine(v: boolean) {
  autoRefine = v;
}

export const isMeditating = () => !!st && !!game;

on('hurt', () => {
  if (game) {
    lastHurtT = game.t;
  }
  stopThien('Bị đánh, đứt thiền');
});
on('mode', () => {
  st = null;
  lastHurtT = -99;
});
on('levelup', () => levelUpFx());
// học hay tẩy thiên phú: chỉ số đổi theo ngay
on('mach', () => refreshHeroStats());

/** Lý do không ngồi được; null là ngồi được */
export function whyCannotMeditate(): string | null {
  if (!game || game.mode != 'world' || game.over || game.guc || isHoiSinhChan()) {
    return 'Chỉ ngồi thiền được ngoài thế giới';
  }
  if (game.travel?.fade || game.travel?.loading) {
    return 'Đang đi qua cổng';
  }
  if (game.kiep) {
    return kiepRunning() ? 'Sét đang giáng, ngồi xuống là chết' : 'Thiên Kiếp vừa tan, xuống núi rồi hãy ngồi';
  }
  if (secretBusy()) {
    return 'Trong bí cảnh còn quái, chưa ngồi thiền được';
  }
  if (game.t - lastHurtT < THIEN_HURT_SEC) {
    return 'Vừa bị đánh, chưa tĩnh tâm được';
  }
  const p = game.p;
  if (game.foes.some((e) => !e.dead && e.aggro && !e.retreat && dist(e, p) < THIEN_FOE_R)) {
    return 'Có yêu thú đang nhìn mình';
  }
  return null;
}

export const canMeditate = () => whyCannotMeditate() == null;

export function startThien(): boolean {
  const why = whyCannotMeditate();
  if (why) {
    if (game) {
      floatText(game.p.x, game.p.y - 56, why, '#c3b6a4', 0.9);
    }
    return false;
  }
  if (prog.treo.moc && now()) {
    xuatQuan();
  }
  st = { t: 0, refining: null, duoc: 0, no: treoCon() <= 0, nhip: nhipNay() };
  prog.treo.moc = now();
  const p = game.p;
  p.vx = 0;
  p.vy = 0;
  ringFx(p.x, p.y, 34, '#8fd0ff', 0.6, 0);
  playSound('magic_cast', 0.7, 0.3);
  emit('thien');
  return true;
}

export function stopThien(why?: string) {
  if (!st) {
    return;
  }
  st = null;
  prog.treo.moc = 0;
  if (why && game) {
    floatText(game.p.x, game.p.y - 56, why, '#c3b6a4', 0.9);
  }
  emit('thien');
}

export function toggleThien() {
  if (st) {
    stopThien();
  } else {
    startThien();
  }
}

/** Tốc độ luyện hóa linh khí mỗi giây */
export function absorbRate(): number {
  return (danDienCap() / THIEN_FULL_SEC) * thienTroi();
}

/** Lần ngồi này: bao lâu, được bao nhiêu tu vi, nhanh chừng nào, còn trong giờ đủ nhịp không */
export const thienSo = () => st && { t: st.t, duoc: st.duoc, no: st.no, nhip: st.nhip };

/** Bấm "+" trên bảng nhân vật: bắt đầu luyện một tầng mạch này */
export function requestRefine(path: PathId): boolean {
  if (!st || st.refining || !canRefine(path, build.path)) {
    return false;
  }
  st.refining = { path, t: REFINE_SEC };
  emit('thien');
  return true;
}

export const refiningPath = () => st?.refining?.path ?? null;

function wantsToAct() {
  const m = moveInput();
  if (Math.hypot(m.x, m.y) > 0.1 || joystick) {
    return 'move';
  }
  if (keys.KeyJ || keys.KeyK || keys.KeyQ || keys.KeyH || keys.Space || mouse.down || mouse.r) {
    return 'act';
  }
  if (Object.values(heldPads).some(Boolean)) {
    return 'act';
  }
  for (let i = 0; i < 6; i++) {
    if (keys['Digit' + (i + 1)] || keys['Numpad' + (i + 1)] || heldPads['s' + i]) {
      return 'act';
    }
  }
  return null;
}

/** Gọi mỗi khung trước khi nhân vật di chuyển */
export function stepThien(dt: number) {
  if (!game) {
    return;
  }
  if (!st) {
    // rời game lúc đang thiền: chờ dòng tên khu tan rồi mới báo xuất quan
    if (prog.treo.moc && now() && game.mode == 'world' && !game.over && !((game.zoneBanner?.t ?? 0) > 0)) {
      xuatQuan();
    }
    return;
  }
  if (game.mode != 'world' || game.over || game.guc || isHoiSinhChan() || game.travel?.fade) {
    stopThien();
    return;
  }
  if (wantsToAct()) {
    stopThien();
    return;
  }
  if (Math.floor(st.t + dt) > Math.floor(st.t)) {
    noteDay('thien');
    noteCt('thien');
  }
  st.t += dt;
  // tab ẩn, máy khóa, bảng tạm dừng: vòng lặp đứng yên, lúc chạy lại thì tính bù
  if (now() - prog.treo.moc > VANG) {
    st.t += (now() - prog.treo.moc) / 1000;
    st.duoc += xuatQuan();
  }
  prog.treo.moc = now();
  const p = game.p;
  p.hp = Math.min(p.max, p.hp + p.max * HOI_MAU.thien * dt);
  napLinh(p.mpMax * HOI_LINH.thien * khiHoi() * dt);
  if (!waitingBreakthrough()) {
    const before = prog.linhKhi;
    const lay = absorbLinhKhi(absorbRate() * dt);
    // đan điền cạn thì hấp thu thẳng linh khí đất trời (T102)
    st.nhip = lay ? absorbRate() : nhipNay();
    st.duoc += lay || hapThu(dt);
    if (!st.no && treoCon() <= 0) {
      st.no = true;
      pushNews('Kinh mạch đã no, hôm nay hấp thu chậm lại', '#8fd0ff', 'i/lotuslamp');
    }
    if (before >= danDienCap() && prog.linhKhi < danDienCap()) {
      resetFullNotice();
    }
  }
  stepRefine(dt);
  if (veGon && rand() < dt * 18) {
    swirlMote();
  }
}

function stepRefine(dt: number) {
  if (!st) {
    return;
  }
  if (!st.refining && autoRefine) {
    // ưu tiên mạch đang ít tầng nhất để người tu nhiều mạch lên đều; đại huyệt có thể hỏng nên để người chơi tự bấm
    const next = (build.path as PathId[])
      .filter((q) => canRefine(q, build.path) && !sapXung(q))
      .sort((a, b) => prog.mach[a] - prog.mach[b])[0];
    if (next) {
      st.refining = { path: next, t: REFINE_SEC };
    }
  }
  const r = st.refining;
  if (!r) {
    return;
  }
  r.t -= dt;
  if (r.t > 0) {
    return;
  }
  st.refining = null;
  const dai = sapXung(r.path);
  const kq = luyenTang(r.path, build.path);
  const p = game.p;
  const c = KINH_MACH[r.path].c;
  const name = r.path == 'linh' ? 'Linh' : r.path == 'the' ? 'Thể' : 'Hồn';
  if (kq == 'hong') {
    // khí huyết nghịch hành: mất nguyên liệu và một phần sinh lực, không gục
    p.hp = Math.max(1, p.hp - p.max * XUNG.mau);
    p.flash = 0.2;
    addSparks(p.x, p.y - 16, '#ff5a42', 26, 130, { b: 1 });
    ringFx(p.x, p.y, 46, '#ff5a42', 0.5);
    floatText(p.x, p.y - 62, 'Khí huyết nghịch hành', '#ff8b78', 1.4);
    pushNews(`Xung ${tenDai(r.path, khieuTong(r.path))} không thành, lần sau dễ hơn`, '#ff8b78', 'i/pearl');
    playSound('hit_heavy', 0.7, 0.5);
  } else if (kq == 'thong' && dai) {
    refreshHeroStats();
    ringFx(p.x, p.y, 90, c, 1, 0);
    ringFx(p.x, p.y, 54, '#ffffff', 0.7, 0);
    addSparks(p.x, p.y - 16, c, 60, 170, { up: 70 });
    floatText(p.x, p.y - 66, `Thông ${tenDai(r.path, khieuTong(r.path) - 1)}`, c, 1.6);
    pushNews(`Thông đại huyệt ${tenDai(r.path, khieuTong(r.path) - 1)}: được một khiếu để học thiên phú`, c, 'i/pearl');
    playSound('level_up', 1.1, 0.6);
  } else if (kq == 'thong') {
    refreshHeroStats();
    ringFx(p.x, p.y, 40, c, 0.7, 0);
    addSparks(p.x, p.y - 16, c, 24, 110, { up: 40 });
    floatText(p.x, p.y - 62, `Mạch ${name} tầng ${prog.mach[r.path]}`, c, 1.2);
    playSound('unlock', 1, 0.5);
  }
}

/** Một hạt linh khí bay xoáy vào người */
function swirlMote() {
  const p = game.p;
  const a0 = rand(TAU);
  const R = rand(40, 64);
  const c = rand() < 0.5 ? '#8fd0ff' : ELEMENTS[build.root[0]].c;
  addFx({
    l: 1.1,
    lay: 1,
    draw() {
      const k = this.t / this.l;
      const a = a0 + k * 4;
      const r = R * (1 - k);
      const x = p.x + Math.cos(a) * r;
      const y = p.y - 16 + Math.sin(a) * r * 0.5;
      drawSprite('glow', x, y, { s: 0.08, t: c, a: 0.9 * Math.sin(k * Math.PI), add: 1, d: DEPTH_TOP + 120 });
    },
  });
}

/** Vẽ linh khí quanh người khi đang thiền */
export function drawThien() {
  if (!st || !game) {
    return;
  }
  const p = game.p;
  const r = st.refining;
  const khi = { t: st.t, khi: khiHoi(), bac: prog.realm, el: build.root[0], el2: build.root[1] };
  if (veThienKhi(p.x, p.y, { ...khi, luyen: r && { c: KINH_MACH[r.path].c, u: clamp(1 - r.t / REFINE_SEC, 0, 1) } })) {
    veGon = false;
    return;
  }
  veGon = true;
  const k = 0.6 + 0.4 * Math.sin(st.t * 2.4);
  const c = atLinhTuyen() ? '#a8f0ff' : '#8fd0ff';
  gfx.ring(0, c, p.x, p.y + 2, 26, 11, 2, 0.55 * k);
  gfx.ring(0, '#ffffff', p.x, p.y + 2, 18, 7, 1, 0.35 * k);
  gfx.glow(p.x, p.y - 14, 34, c, 0.25 * k);
}

/** Lên kỳ: hồi đầy, vòng sáng màu linh căn thứ nhất, chữ cảnh giới mới */
export function levelUpFx() {
  if (!game) {
    return;
  }
  const p = game.p;
  const cu = { max: p.max, mpMax: p.mpMax, atk: p.atk, df: p.df };
  refreshHeroStats(true);
  const c = ELEMENTS[build.root[0]].c;
  ringFx(p.x, p.y, 70, c, 0.9, 0);
  ringFx(p.x, p.y, 46, '#ffffff', 0.6, 1);
  addSparks(p.x, p.y - 20, c, 40, 160, { up: 60 });
  const ten = realmName(build.path[0], prog.realm, prog.stage);
  if (!dangXuat) {
    floatText(p.x, p.y - 74, ten, '#f4d873', 1.6);
  }
  // qua Thiên Kiếp đã có bảng so trước và sau; lên kỳ thường thì nói ngay thân thể mạnh thêm chỗ nào (T55)
  if (game.mode == 'world' && !game.kiep) {
    const them = (k: keyof typeof cu) => Math.round(p[k] - cu[k]);
    const sub = `Sinh lực +${them('max')} · Linh lực +${them('mpMax')} · Công +${them('atk')} · Thủ +${them('df')}`;
    game.zoneBanner = { name: ten, sub, t: 3.4 };
    pushNews(`${ten}: ${sub.toLowerCase().replaceAll(' · ', ', ')}`, '#f4d873', 'i/pagoda');
  }
  playSound('level_up', 1, 0.7);
}
