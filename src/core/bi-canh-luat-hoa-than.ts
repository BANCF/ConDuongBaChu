// Luật riêng cho bốn bí cảnh Tinh Không Cổ Chiến Trường (T97, docs/104): nam_cham, nghieng_khoang, den_tuy, du_anh_loi.
// Chỉ mô phỏng và đăng ký vùng báo trước; phần vẽ nằm riêng ở src/render/bi-canh-hoa-than.ts. Không dùng Math.random hay Date.now.
import { boltFx, boomFx, burstFx, dustFx, ringFx } from '../combat/fx';
import type { SecretRuleHoaThan } from '../data/bi-canh-hoa-than';
import { playSound } from './audio';
import { secretFoes, type SecretRun } from './bi-canh-goi';
import { smiteHero } from './damage';
import { shakeScreen } from './effects';
import { on } from './events';
import { clamp, dist } from './math';
import { game } from './state';
import { isPointInDangerZone, registerDanger, removeDanger } from './vung-do';
import { settle, walkTo } from './world';

type RuleHt<K extends SecretRuleHoaThan['k']> = Extract<SecretRuleHoaThan, { k: K }>;

export interface NamChamState {
  k: 'nam_cham';
  /** 1 = Kim Cực kéo vào tâm, -1 = Hỏa Cực đẩy ra rìa */
  cuc: 1 | -1;
  t: number;
  bao: boolean;
  dzId: number | null;
  loTick: number;
}

export interface NghiengKhoangState {
  k: 'nghieng_khoang';
  pha: 'yen' | 'bao' | 'nghieng';
  t: number;
  /** 0 đông, 1 nam, 2 tây, 3 bắc */
  huong: 0 | 1 | 2 | 3;
  tick: number;
  dzId: number | null;
  bam: boolean;
}

export interface DenTuyState {
  k: 'den_tuy';
  dang: number;
  sap: number;
  t: number;
  lanh: number;
  lanhT: number;
  chamMoiTang: number;
}

export interface DuAnhDiem {
  x: number;
  y: number;
  at: number;
}

export interface DuAnhNo {
  x: number;
  y: number;
  r: number;
  t: number;
  bao: number;
  hit: boolean;
  dzId: number;
  duAnh: boolean;
}

export interface DuAnhTru {
  x: number;
  y: number;
  hoi: number;
}

export interface DuAnhLoiState {
  k: 'du_anh_loi';
  ghi: DuAnhDiem[];
  no: DuAnhNo[];
  tru: DuAnhTru[];
  nhoT: number;
}

export type HtRuleState = NamChamState | NghiengKhoangState | DenTuyState | DuAnhLoiState;

/** Bán kính vùng nổ đảo cực tại tâm lò */
export const NAM_CHAM_NO_R = 85;
/** Bán kính vòng sét của Đoạn Môn Kiếp Cảnh */
export const DU_ANH_R = 46;
/** Thời lượng sáng nổ sau khi hết giờ báo */
export const DU_ANH_CHAY = 0.35;

const HUONG_VEC: readonly [number, number][] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
const HUONG_ANG = [0, Math.PI / 2, Math.PI, -Math.PI / 2] as const;

let state: HtRuleState | null = null;

/** Trạng thái hiện tại cho lớp render và bài kiểm */
export const htRuleState = (): HtRuleState | null => state;

/** Hệ số làm chậm tốc chạy từ Lạnh Tủy ở Cự Tủy Hàn Cung; ngoài bí cảnh luôn là 1 */
export function secretSpeedMul(): number {
  if (state?.k !== 'den_tuy' || state.lanh <= 0) {
    return 1;
  }
  return Math.max(0.55, 1 - state.lanh * state.chamMoiTang);
}

/** Dọn sạch mọi vùng báo và trạng thái khi thắng, thua, chết hoặc rời khu */
export function calmRuleHoaThan(): void {
  if (!state) {
    return;
  }
  if ((state.k === 'nam_cham' || state.k === 'nghieng_khoang') && state.dzId !== null) {
    removeDanger(state.dzId);
  } else if (state.k === 'du_anh_loi') {
    for (const o of state.no) {
      removeDanger(o.dzId);
    }
    state.ghi.length = 0;
    state.no.length = 0;
  }
  state = null;
}

on('zone', calmRuleHoaThan);
on('mode', calmRuleHoaThan);
on('guc', calmRuleHoaThan);

/** Khởi tạo trạng thái luật khi bước vào một trong bốn bí cảnh mới */
export function setupRuleHoaThan(r: SecretRun): void {
  calmRuleHoaThan();
  const l = r.def.luat;
  if (!l) {
    return;
  }
  if (l.k === 'nam_cham') {
    state = { k: 'nam_cham', cuc: 1, t: l.doi, bao: false, dzId: null, loTick: 0.4 };
  } else if (l.k === 'nghieng_khoang') {
    const yen = Math.max(1, l.moi - l.bao - l.keo);
    state = { k: 'nghieng_khoang', pha: 'yen', t: yen, huong: 0, tick: 0.5, dzId: null, bam: false };
  } else if (l.k === 'den_tuy') {
    state = {
      k: 'den_tuy',
      dang: 0,
      sap: l.den.length > 1 ? 1 : 0,
      t: l.giu,
      lanh: 0,
      lanhT: 1,
      chamMoiTang: l.chamMoiTang,
    };
  } else if (l.k === 'du_anh_loi') {
    state = {
      k: 'du_anh_loi',
      ghi: [],
      no: [],
      tru: l.tru.map(([x, y]) => ({ x, y, hoi: 0 })),
      nhoT: 2.2,
    };
  }
}

// ===== 1. Đoạn Kiếm Tàn Lô: nam_cham =====

function stepNamCham(st: NamChamState, l: RuleHt<'nam_cham'>, dt: number): void {
  const p = game.p;
  const [tx, ty] = l.tam;
  st.t -= dt;
  // vào pha báo trước 1,5 giây: đăng ký vùng đỏ tại tâm lò
  if (st.t <= l.bao && !st.bao) {
    st.bao = true;
    const z = registerDanger({
      kind: 'circle',
      x: tx,
      y: ty,
      r: NAM_CHAM_NO_R,
      createdAt: game.t,
      endAt: game.t + l.bao,
    });
    st.dzId = z.id;
    playSound('portal', 0.65, 0.35);
  }
  if (st.t <= 0) {
    const dz = st.dzId !== null ? game.dangerZones?.find((q) => q.id === st.dzId) : undefined;
    if (dz && isPointInDangerZone(p, dz)) {
      smiteHero(0.12);
    }
    if (st.dzId !== null) {
      removeDanger(st.dzId);
      st.dzId = null;
    }
    st.cuc = st.cuc === 1 ? -1 : 1;
    st.bao = false;
    st.t = l.doi;
    boomFx(tx, ty, NAM_CHAM_NO_R, st.cuc === 1 ? 'kim' : 'hoa');
    ringFx(tx, ty, NAM_CHAM_NO_R * 1.4, st.cuc === 1 ? '#e8d090' : '#ff8a4a', 0.45, 0);
    shakeScreen(7);
    playSound('explosion', 0.85, 0.45);
    return;
  }
  // kéo hoặc đẩy người chơi và quái khi không trong pha báo nổ
  const pull = (pt: { x: number; y: number }, r: number, mul: number) => {
    const dx = tx - pt.x;
    const dy = ty - pt.y;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      return;
    }
    const step = l.luc * mul * dt * st.cuc;
    walkTo(pt, pt.x + (dx / d) * step, pt.y + (dy / d) * step);
    settle(pt, r);
  };
  if (!st.bao && !p.dash) {
    pull(p, 10, 0.45);
  }
  for (const e of secretFoes()) {
    if (!st.bao) {
      pull(e, e.r, 0.5);
    }
    for (const [lx, ly, lr] of l.loNong) {
      if (Math.hypot(e.x - lx, e.y - ly) < lr + e.r) {
        if ((e.yeuT ?? 0) <= 0.2) {
          burstFx(e.x, e.y - 8, 22, 'hoa');
        }
        e.sunder = Math.max(e.sunder, 4);
        e.yeuT = Math.max(e.yeuT ?? 0, 4);
      }
    }
  }
  // người chơi giẫm vào mép lò nóng thì bỏng dần
  const inHot = !p.dash && l.loNong.some(([lx, ly, lr]) => Math.hypot(p.x - lx, p.y - ly) < lr);
  if (inHot) {
    st.loTick -= dt;
    if (st.loTick <= 0) {
      st.loTick = 0.5;
      smiteHero(0.04);
      burstFx(p.x, p.y - 8, 18, 'hoa');
    }
  } else {
    st.loTick = 0.35;
  }
}

// ===== 2. Tinh Vụ Trầm Khoang: nghieng_khoang =====

function stepNghiengKhoang(st: NghiengKhoangState, l: RuleHt<'nghieng_khoang'>, dt: number): void {
  const p = game.p;
  st.t -= dt;
  st.bam = l.coc.some(([cx, cy]) => dist(p, { x: cx, y: cy }) <= l.bam);
  if (st.pha === 'yen') {
    if (st.t <= 0) {
      st.pha = 'bao';
      st.t = l.bao;
      const a = HUONG_ANG[st.huong];
      const [vx, vy] = HUONG_VEC[st.huong];
      const z = registerDanger({
        kind: 'line',
        x: 480 - vx * 260,
        y: 350 - vy * 200,
        r: 42,
        a,
        len: 520,
        halfW: 42,
        createdAt: game.t,
        endAt: game.t + l.bao,
      });
      st.dzId = z.id;
      playSound('portal', 0.55, 0.35);
    }
    return;
  }
  if (st.pha === 'bao') {
    if (st.t <= 0) {
      if (st.dzId !== null) {
        removeDanger(st.dzId);
        st.dzId = null;
      }
      st.pha = 'nghieng';
      st.t = l.keo;
      st.tick = 0.7;
      shakeScreen(6);
      playSound('swing', 0.55, 0.5);
    }
    return;
  }
  // pha 'nghieng': đẩy mạnh theo hướng nghiêng, ai bám cọc xích thì an toàn
  const [vx, vy] = HUONG_VEC[st.huong];
  if (!st.bam && !p.dash) {
    walkTo(p, p.x + vx * l.luc * dt, p.y + vy * l.luc * dt);
    settle(p, 10);
    st.tick -= dt;
    if (st.tick <= 0) {
      st.tick = 0.8;
      smiteHero(0.06);
      dustFx(p.x, p.y, 6);
    }
  } else {
    st.tick = 0.7;
  }
  for (const e of secretFoes()) {
    const anchored = l.coc.some(([cx, cy]) => dist(e, { x: cx, y: cy }) <= l.bam);
    if (!anchored) {
      walkTo(e, e.x + vx * l.luc * 0.75 * dt, e.y + vy * l.luc * 0.75 * dt);
      settle(e, e.r);
    }
  }
  if (st.t <= 0) {
    st.pha = 'yen';
    st.t = Math.max(1, l.moi - l.bao - l.keo);
    st.huong = ((st.huong + 1) % 4) as 0 | 1 | 2 | 3;
  }
}

// ===== 3. Cự Tủy Hàn Cung: den_tuy =====

function stepDenTuy(st: DenTuyState, l: RuleHt<'den_tuy'>, dt: number): void {
  const p = game.p;
  st.t -= dt;
  if (st.t <= 0) {
    st.dang = st.sap;
    st.sap = (st.dang + 1) % l.den.length;
    st.t = l.giu;
    const [nx, ny] = l.den[st.dang];
    ringFx(nx, ny, l.am, '#9af4c8', 0.5, 0);
    playSound('unlock', 1.15, 0.45);
  }
  const [dx, dy] = l.den[st.dang];
  const warm = dist(p, { x: dx, y: dy }) <= l.am;
  st.lanhT -= dt;
  if (warm) {
    if (st.lanh > 0 && st.lanhT <= 0) {
      st.lanh = Math.max(0, st.lanh - 1);
      st.lanhT = 0.6;
    }
    return;
  }
  // đứng ngoài vòng đèn: giảm hồi linh lực, tích tầng lạnh và rút máu từ tầng 3
  p.mp = Math.max(0, p.mp - p.mpMax * 0.04 * dt);
  if (st.lanhT <= 0) {
    st.lanh = clamp(st.lanh + 1, 0, 5);
    st.lanhT = 1.0;
    if (st.lanh >= 3) {
      smiteHero(0.04);
      burstFx(p.x, p.y - 8, 16, 'bang');
    }
  }
}

// ===== 4. Đoạn Môn Kiếp Cảnh: du_anh_loi =====

function addStrike(st: DuAnhLoiState, l: RuleHt<'du_anh_loi'>, x: number, y: number, duAnh: boolean): void {
  if (st.no.length >= 6) {
    return;
  }
  const r = duAnh ? DU_ANH_R + 4 : DU_ANH_R;
  const z = registerDanger({
    kind: 'circle',
    x,
    y,
    r,
    createdAt: game.t,
    endAt: game.t + l.bao,
  });
  st.no.push({ x, y, r, t: 0, bao: l.bao, hit: false, dzId: z.id, duAnh });
  playSound('magic_cast', duAnh ? 1.35 : 1.05, 0.3);
}

/** Xóa sạch mọi dư ảnh và làm yếu quái/trùm khi phá Trụ Thu Lôi */
export function phaTruThuLoi(st: DuAnhLoiState, tru: DuAnhTru, hoiTru: number): void {
  tru.hoi = hoiTru;
  st.ghi.length = 0;
  for (const o of st.no) {
    removeDanger(o.dzId);
  }
  st.no.length = 0;
  for (const e of secretFoes()) {
    e.yeuT = Math.max(e.yeuT ?? 0, 6);
    e.sunder = Math.max(e.sunder, 6);
  }
  ringFx(tru.x, tru.y, 120, '#c8a8ff', 0.55, 0);
  burstFx(tru.x, tru.y - 12, 34, 'loi');
  shakeScreen(7);
  playSound('break_pot', 0.85, 0.55);
}

function stepDuAnhLoi(st: DuAnhLoiState, l: RuleHt<'du_anh_loi'>, dt: number): void {
  const p = game.p;
  // kiểm tra phá trụ thu lôi: chạm sát hoặc vung đòn gần trụ
  for (const tru of st.tru) {
    if (tru.hoi > 0) {
      tru.hoi = Math.max(0, tru.hoi - dt);
      continue;
    }
    const d = dist(p, tru);
    if (d < 34 || (p.swing && d < 68)) {
      phaTruThuLoi(st, tru, l.hoiTru);
      break;
    }
  }
  // định kỳ thả một tia sét mới và ghi lại để lặp sau `lap` giây
  st.nhoT -= dt;
  if (st.nhoT <= 0) {
    st.nhoT = 3.2;
    const x = p.x;
    const y = p.y;
    addStrike(st, l, x, y, false);
    if (st.ghi.length >= 8) {
      st.ghi.shift();
    }
    st.ghi.push({ x, y, at: game.t });
  }
  // phát lại dư ảnh của các cú sét cũ đúng sau `lap` giây
  for (let i = st.ghi.length - 1; i >= 0; i--) {
    if (game.t - st.ghi[i].at >= l.lap) {
      const g = st.ghi.splice(i, 1)[0];
      addStrike(st, l, g.x, g.y, true);
    }
  }
  // cập nhật các điểm sét đang báo và nổ
  for (let i = st.no.length - 1; i >= 0; i--) {
    const o = st.no[i];
    o.t += dt;
    if (o.t >= o.bao && !o.hit) {
      o.hit = true;
      const dz = game.dangerZones?.find((q) => q.id === o.dzId);
      if (dz && isPointInDangerZone(p, dz)) {
        smiteHero(l.dau);
      }
      removeDanger(o.dzId);
      boltFx({ x: o.x, y: o.y - 120 }, { x: o.x, y: o.y }, '#c8a8ff', 0);
      boomFx(o.x, o.y, o.r, 'loi');
      shakeScreen(5);
      playSound('magic_hit', o.duAnh ? 1.3 : 1.0, 0.4);
    }
    if (o.t >= o.bao + DU_ANH_CHAY) {
      st.no.splice(i, 1);
    }
  }
}

/** Chạy mỗi bước từ stepRule trong src/core/bi-canh-luat.ts */
export function stepRuleHoaThan(r: SecretRun, dt: number): void {
  const l = r.def.luat;
  if (!l || !state || state.k !== l.k) {
    return;
  }
  if (l.k === 'nam_cham' && state.k === 'nam_cham') stepNamCham(state, l, dt);
  else if (l.k === 'nghieng_khoang' && state.k === 'nghieng_khoang') stepNghiengKhoang(state, l, dt);
  else if (l.k === 'den_tuy' && state.k === 'den_tuy') stepDenTuy(state, l, dt);
  else if (l.k === 'du_anh_loi' && state.k === 'du_anh_loi') stepDuAnhLoi(state, l, dt);
}
