// Luật hồi sinh ba lựa chọn và Tiểu Nguyên Anh thoát thể (T124, docs/120). Chỉ luật, không vẽ.
import { burstFx, ringFx } from '../combat/fx';
import { LORDS } from '../data/chua-vung';
import { LORDS_DI } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { HOI_SINH, NGUYEN_ANH, type NguyenAnhBac } from '../data/hoi-sinh';
import type { Foe, Point } from '../types';
import { playSound } from './audio';
import { resetBachHoFight } from './bach-ho';
import { clearLordHoaThan } from './chua-vung-hoa-than';
import { gucXuong } from './cuu';
import { addDan, danCount } from './dan-duoc';
import { addSparks, floatText, shakeScreen } from './effects';
import { emit, on } from './events';
import { dist } from './math';
import { respawnAtVillage, startRetreat } from './packs';
import { prog } from './progress';
import { rootAt } from './rules';
import { game } from './state';
import { tinhThuc } from './thap';
import { stopThien } from './thien';
import { stopWalk } from './tu-di';
import { world } from './world';

export type NguyenAnhPhase = 'thoat' | 'tu';

export interface NguyenAnhState {
  phase: NguyenAnhPhase;
  /** Giây đã trôi trong pha hiện tại */
  t: number;
  /** Tổng giây của pha hiện tại */
  d: number;
  /** Chỗ thân xác vừa tan để vẽ bụi sáng */
  xacX: number;
  xacY: number;
  /** Hướng quay mặt lúc thân xác tan */
  xacFx: boolean;
  /** Thoát thể trong trận trùm */
  trongTrum: boolean;
}

export interface HoiSinhState {
  /** Thời điểm mở bảng */
  moAt: number;
  /** Đã dùng quyền đứng dậy một lần trong trận trùm này */
  khoaTrum: boolean;
  /** Bảng mở ngay sau khi Tiểu Nguyên Anh bị đánh tan */
  vuaTan: boolean;
}

/** Đã đạt Nguyên Anh Sơ kỳ trở lên (có Tiểu Nguyên Anh trong đan điền) */
export const coNguyenAnh = (): boolean => prog.realm >= NGUYEN_ANH.canhGioi;

/** Thông số hồi sinh và thời gian hồi của Tiểu Nguyên Anh theo cảnh giới */
export function cauHinhNguyenAnh(realm = prog.realm): NguyenAnhBac {
  const b = Math.min(8, Math.max(NGUYEN_ANH.canhGioi, realm));
  return NGUYEN_ANH.bac[b] ?? NGUYEN_ANH.bac[NGUYEN_ANH.canhGioi];
}

export const nguyenAnhState = (): NguyenAnhState | null => (game?.nguyenAnh as NguyenAnhState | null) ?? null;
export const hoiSinhState = (): HoiSinhState | null => (game?.hoiSinh as HoiSinhState | null) ?? null;

export const isNguyenAnh = (): boolean => !!game?.nguyenAnh;
export const isNguyenAnhThoat = (): boolean => game?.nguyenAnh?.phase === 'thoat';
export const isNguyenAnhTu = (): boolean => game?.nguyenAnh?.phase === 'tu';
export const isBangHoiSinh = (): boolean => !!game?.hoiSinh;

/** Đang ở trạng thái hồi sinh hoặc Tiểu Nguyên Anh: chặn đánh, chiêu, lướt, đổi vũ khí, uống thuốc, thiền, cưỡi thú */
export const isHoiSinhChan = (): boolean => !!game && (!!game.nguyenAnh || !!game.hoiSinh);

/** Giây hồi còn lại của Tiểu Nguyên Anh */
export const nguyenAnhCd = (): number => Math.max(0, prog.naCd ?? 0);

/** Tổng giây hồi của Tiểu Nguyên Anh ở cảnh giới hiện tại */
export const nguyenAnhCdMax = (): number => cauHinhNguyenAnh().hoi;

/** Hệ số tốc chạy khi điều khiển Tiểu Nguyên Anh (+40%) */
export const nguyenAnhTocDo = (): number => (isNguyenAnhThoat() ? NGUYEN_ANH.tocDo : 1);

/** Khu đặc biệt giữ luật gục riêng: Thiên Kiếp, Vấn Tâm Tháp, bí cảnh */
export function isSpecialDeathZone(): boolean {
  const z = world.zone;
  return !!(z?.kiep || z?.thap || z?.instance || game?.kiep);
}

/** Con quái này có phải trùm không (trùm thường, chúa vùng, linh thú, dị vật hóa hình) */
export function laTrum(e: Foe): boolean {
  return e.k === 'boss' || !!(e.loai && (e.loai in LORDS || e.loai in LORDS_DI));
}

/** Có đang trong một trận đánh trùm hay không */
export function dangTrongTranTrum(): boolean {
  if (!game || game.mode !== 'world') {
    return false;
  }
  const p = game.p;
  const ring = world.zone?.spots.find((s) => s.id === 'vong_tram');
  for (const e of game.foes) {
    if (e.dead || e.retreat || !laTrum(e)) {
      continue;
    }
    if (e.aggro || e.hp < e.max || (ring && dist(p, ring) <= ring.r)) {
      return true;
    }
  }
  return false;
}

/** Có đủ điều kiện để Tiểu Nguyên Anh tự kích hoạt khi thân xác gục không */
export function coTheThoatNguyenAnh(): boolean {
  if (!game || game.mode !== 'world' || isSpecialDeathZone() || isNguyenAnh() || isBangHoiSinh()) {
    return false;
  }
  if (!coNguyenAnh() || nguyenAnhCd() > 0) {
    return false;
  }
  if (dangTrongTranTrum() && game.bossHoiSinh) {
    return false;
  }
  return true;
}

/** Đưa nhân vật về trạng thái im lặng, bỏ hết chiêu/đánh/thiền/cưỡi */
function dungHanhDong(dead: number): void {
  const p = game.p;
  const thu = p.form > 0;
  stopThien();
  stopWalk();
  game.cuoi = false;
  Object.assign(p, {
    hp: 0,
    dead,
    form: 0,
    shieldHp: 0,
    shieldT: 0,
    vx: 0,
    vy: 0,
    buf: 0,
    castT: 0,
  });
  p.swing = null;
  p.dash = null;
  p.charging = null;
  if (thu) {
    emit('loadout');
  }
}

/** Mở bảng hồi sinh ba lựa chọn */
function moBangHoiSinh(vuaTan: boolean): void {
  dungHanhDong(1);
  const khoaTrum = !!(game.bossHoiSinh && dangTrongTranTrum());
  game.hoiSinh = { moAt: game.t, khoaTrum, vuaTan } as HoiSinhState;
  playSound('hit_heavy', 0.6, 0.55);
  emit('hoiSinhMo');
  emit('hoiSinh');
}

/** Bắt đầu 6 giây thoát thể của Tiểu Nguyên Anh */
function batDauNguyenAnh(): void {
  const p = game.p;
  const xacX = p.x;
  const xacY = p.y;
  const xacFx = Math.cos(p.aim) < 0;
  const trongTrum = dangTrongTranTrum();
  emit('hoiSinhMo');
  dungHanhDong(0);
  p.invulnT = NGUYEN_ANH.mienThoat;
  game.nguyenAnh = {
    phase: 'thoat',
    t: 0,
    d: NGUYEN_ANH.thoiGian,
    xacX,
    xacY,
    xacFx,
    trongTrum,
  } as NguyenAnhState;
  const c = ELEMENTS[rootAt(0)].c;
  ringFx(xacX, xacY, 44, '#ffe8a8', 0.65, 0);
  burstFx(xacX, xacY - 14, 28, rootAt(0));
  addSparks(xacX, xacY - 18, '#fff4cc', 24, 120, { up: 72 });
  addSparks(xacX, xacY - 12, c, 14, 95, { up: 50 });
  floatText(xacX, xacY - 52, 'Nguyên Anh xuất khiếu', '#ffeaa0', 1.25);
  playSound('magic_cast', 1.25, 0.5);
  emit('nguyenAnhThoat');
  emit('hoiSinh');
}

/** Xử lý khi sinh lực chạm 0 ở chế độ thế giới. Trả về true nếu đã xử lý, false để chạy luật gục cũ (khu đặc biệt). */
export function xuLyGuc(): boolean {
  if (!game || game.mode !== 'world') {
    return false;
  }
  // Vấn Tâm Tháp: phúc tỉnh thức giữ nguyên
  if (tinhThuc()) {
    return true;
  }
  // Thiên Kiếp, Vấn Tâm Tháp, bí cảnh giữ nguyên luật gục riêng của chúng
  if (isSpecialDeathZone()) {
    return false;
  }
  // Nguyên Anh Sơ kỳ trở lên: Tiểu Nguyên Anh chạy trước cả tổ đội lẫn bảng ba lựa chọn
  if (coTheThoatNguyenAnh()) {
    batDauNguyenAnh();
    return true;
  }
  // Có đồng đội còn đứng trong khu: nằm chờ cứu như docs/58
  if (gucXuong()) {
    return true;
  }
  // Mặc định ngoài thế giới: hiện bảng ba lựa chọn
  moBangHoiSinh(false);
  return true;
}

/** Tiểu Nguyên Anh trúng một đòn trong lúc thoát: tan ngay, bắt đầu hồi, rồi xét tổ đội hoặc hiện bảng ba lựa chọn */
export function tanNguyenAnh(): void {
  if (!isNguyenAnhThoat()) {
    return;
  }
  const p = game.p;
  const cfg = cauHinhNguyenAnh();
  prog.naCd = cfg.hoi;
  game.nguyenAnh = null;
  ringFx(p.x, p.y, 48, '#ff9a80', 0.55, 0);
  addSparks(p.x, p.y - 14, '#ffe8a8', 28, 160, { up: 55 });
  addSparks(p.x, p.y - 14, '#ff8b78', 16, 130, { up: 30 });
  shakeScreen(7);
  floatText(p.x, p.y - 46, 'Nguyên Anh tan vỡ', '#ff9a7a', 1.25);
  playSound('break_pot', 0.85, 0.6);
  emit('progress');
  // Tổ đội còn người đứng trong khu: sau khi Nguyên Anh tan mới nằm chờ đồng đội cứu
  if (gucXuong()) {
    emit('hoiSinh');
    return;
  }
  moBangHoiSinh(true);
}

/** Trụ đủ 6 giây: bắt đầu ngưng tụ lại thân xác từ chân lên ngay chỗ đang đứng */
function batDauNgungTu(na: NguyenAnhState): void {
  const p = game.p;
  const cfg = cauHinhNguyenAnh();
  p.hp = Math.max(1, Math.round(p.max * cfg.mau));
  p.dead = 0;
  p.vx = 0;
  p.vy = 0;
  p.invulnT = NGUYEN_ANH.ngungTu + NGUYEN_ANH.mienNgungTu;
  prog.naCd = cfg.hoi;
  if (na.trongTrum || dangTrongTranTrum()) {
    game.bossHoiSinh = true;
  }
  na.phase = 'tu';
  na.t = 0;
  na.d = NGUYEN_ANH.ngungTu;
  ringFx(p.x, p.y, 56, '#ffeaa0', 0.8, 0);
  burstFx(p.x, p.y - 12, 34, rootAt(0));
  addSparks(p.x, p.y - 10, '#fff4cc', 30, 110, { up: 90 });
  playSound('level_up', 1.25, 0.55);
  emit('cuuDay');
  emit('progress');
  emit('hoiSinh');
}

/** Có thể chọn Hồi sinh tại chỗ trên bảng hiện tại không */
export function coTheHoiSinhTaiCho(): boolean {
  const hs = hoiSinhState();
  if (!hs) {
    return false;
  }
  if (hs.khoaTrum || (game.bossHoiSinh && dangTrongTranTrum())) {
    return false;
  }
  return danCount(HOI_SINH.dan) >= 1;
}

/** Lý do nút Hồi sinh tại chỗ đang khóa, hoặc null nếu dùng được */
export function lyDoKhoaTaiCho(): string | null {
  const hs = hoiSinhState();
  if (!hs) {
    return null;
  }
  if (hs.khoaTrum || (game.bossHoiSinh && dangTrongTranTrum())) {
    return 'Mỗi trận trùm chỉ đứng dậy một lần';
  }
  if (danCount(HOI_SINH.dan) < 1) {
    return 'Chưa có Hồi Hồn Đan';
  }
  return null;
}

/** Cửa khu để đứng dậy: cổng vừa bước vào, không thì cổng đầu tiên, không thì điểm spawn */
function cuaKhu(): { x: number; y: number; gateId: string | null } {
  const z = world.zone;
  if (!z) {
    return { x: game.p.x, y: game.p.y, gateId: null };
  }
  const byId = game.lastGateId ? z.gates.find((g) => g.id === game.lastGateId) : undefined;
  const g = byId ?? z.gates[0];
  if (g) {
    return { x: g.x, y: g.y, gateId: g.id };
  }
  const s: Point = z.spawn;
  return { x: s.x, y: s.y, gateId: null };
}

/** Lựa chọn 1: Đứng dậy ở cửa khu (luôn có, đầy máu, trùm hồi đầy máu, không giữ đồ rơi dở) */
export function hoiSinhCuaKhu(): boolean {
  if (!isBangHoiSinh()) {
    return false;
  }
  const p = game.p;
  // Xóa đồ rơi dở nằm trên đất trong khu
  game.fx = game.fx.filter((o) => !o.roi);
  game.shots = game.shots.filter((s) => !s.foe);
  game.dangerZones = [];
  game.bayTam = [];
  // Hồi đầy máu và đặt lại mọi trùm trong khu
  if (world.zone?.spots.some((s) => s.id === 'vong_tram') || game.foes.some((e) => !e.dead && e.fightGen !== undefined)) {
    resetBachHoFight();
  }
  clearLordHoaThan();
  for (const e of game.foes) {
    if (e.dead) {
      continue;
    }
    if (laTrum(e)) {
      e.fightGen = (e.fightGen ?? 0) + 1;
      e.hp = e.max;
      e.rg = 0;
      if (e.phase !== undefined) {
        e.phase = 1;
      }
      e.invulnT = 0;
      e.aggro = false;
      e.waitChase = false;
      e.retreat = false;
      e.retreatT = 0;
      e.st = 'go';
      e.t = 1;
      e.vx = e.vy = e.burn = e.slow = e.stun = e.frozen = e.sunder = 0;
      e.doc = undefined;
      e.mark = null;
      e.sk = null;
      if (e.home) {
        e.x = e.home.x;
        e.y = e.home.y;
      }
    } else if (e.aggro && e.home) {
      startRetreat(e);
    }
  }
  // Chuyển người chơi về cửa khu và khóa cổng để không bị đẩy sang khu khác ngay
  const cua = cuaKhu();
  p.x = cua.x;
  p.y = cua.y;
  p.hp = p.max;
  p.mp = p.mpMax;
  p.dead = 0;
  p.form = 0;
  p.shieldHp = 0;
  p.shieldT = 0;
  p.vx = 0;
  p.vy = 0;
  p.swing = null;
  p.dash = null;
  p.charging = null;
  p.invulnT = HOI_SINH.mienCuaKhu;
  game.travel = {
    gateId: null,
    standT: 0,
    fade: undefined,
    lockGateId: cua.gateId,
    loading: false,
  };
  game.hoiSinh = null;
  game.bossHoiSinh = false;
  ringFx(p.x, p.y, 48, '#9fe58a', 0.65, 0);
  addSparks(p.x, p.y - 12, '#fff4cc', 18, 95, { up: 60 });
  playSound('level_up', 1.1, 0.4);
  emit('guc');
  emit('hoiSinh');
  return true;
}

/** Lựa chọn 2: Hồi sinh tại chỗ bằng 1 Hồi Hồn Đan (50% sinh lực, miễn đòn 2 giây, mỗi trận trùm 1 lần) */
export function hoiSinhTaiCho(): boolean {
  if (!coTheHoiSinhTaiCho()) {
    return false;
  }
  const p = game.p;
  addDan(HOI_SINH.dan, -1);
  if (dangTrongTranTrum()) {
    game.bossHoiSinh = true;
  }
  p.hp = Math.max(1, Math.round(p.max * HOI_SINH.mauTaiCho));
  p.dead = 0;
  p.form = 0;
  p.shieldHp = 0;
  p.shieldT = 0;
  p.vx = 0;
  p.vy = 0;
  p.swing = null;
  p.dash = null;
  p.charging = null;
  p.invulnT = HOI_SINH.mienTaiCho;
  game.hoiSinh = null;
  ringFx(p.x, p.y, 64, '#ffe498', 0.75, 0);
  burstFx(p.x, p.y - 12, 36, 'kim');
  addSparks(p.x, p.y - 14, '#ffe498', 28, 130, { up: 75 });
  floatText(p.x, p.y - 48, 'Hồi sinh tại chỗ', '#ffe498', 1.3);
  playSound('level_up', 1.35, 0.55);
  emit('cuuDay');
  emit('hoiSinh');
  return true;
}

/** Lựa chọn 3: Về thôn như cũ */
export function hoiSinhVeThon(): boolean {
  if (!isBangHoiSinh()) {
    return false;
  }
  game.hoiSinh = null;
  game.bossHoiSinh = false;
  emit('guc');
  emit('hoiSinh');
  respawnAtVillage();
  return true;
}

/** Bước mô phỏng mỗi khung cho Tiểu Nguyên Anh và hồi chiêu */
export function stepHoiSinh(dt: number): void {
  if (!game || game.mode !== 'world') {
    return;
  }
  const na = nguyenAnhState();
  if (na) {
    na.t += dt;
    if (na.phase === 'thoat') {
      if (na.t >= na.d) {
        batDauNgungTu(na);
      }
    } else if (na.phase === 'tu') {
      if (na.t >= na.d) {
        game.nguyenAnh = null;
        emit('hoiSinh');
      }
    }
    return;
  }
  // Hồi thời gian chờ Tiểu Nguyên Anh
  if ((prog.naCd ?? 0) > 0) {
    prog.naCd = Math.max(0, prog.naCd - dt);
    if (prog.naCd === 0) {
      emit('progress');
      emit('hoiSinh');
    }
  }
  // Trận trùm kết thúc (trùm chết hoặc về bãi hồi đầy) thì mở lại quyền đứng dậy cho trận trùm mới
  if (game.bossHoiSinh && !game.hoiSinh && !dangTrongTranTrum()) {
    game.bossHoiSinh = false;
  }
}

// Đổi khu giữa chừng lúc đang thoát thể hay mở bảng hồi sinh: dọn sạch gọn gàng, không kẹt trạng thái
on('zone', () => {
  if (!game) {
    return;
  }
  game.bossHoiSinh = false;
  const na = nguyenAnhState();
  if (na) {
    const cfg = cauHinhNguyenAnh();
    prog.naCd = Math.max(prog.naCd ?? 0, cfg.hoi);
    if (game.p.hp <= 0) {
      game.p.hp = Math.max(1, Math.round(game.p.max * cfg.mau));
    }
    game.p.dead = 0;
    game.nguyenAnh = null;
    emit('progress');
    emit('hoiSinh');
    return;
  }
  if (game.hoiSinh) {
    game.hoiSinh = null;
    game.p.dead = 0;
    if (game.p.hp <= 0) {
      game.p.hp = game.p.max;
    }
    emit('hoiSinh');
  }
});

on('mode', () => {
  if (!game) {
    return;
  }
  game.nguyenAnh = null;
  game.hoiSinh = null;
  game.bossHoiSinh = false;
});
