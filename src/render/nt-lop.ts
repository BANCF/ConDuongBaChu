// Lớp vẽ ngoại trang thuần dữ liệu (T63, docs/69): dùng chung cho game (Phaser) và tủ ngoại trang (Canvas 2D). Không đụng DOM hay Phaser.
import { NT_AO_FX, NT_BO, type NtBoDef, type NtDomId, type NtSlot } from '../data/ngoai-trang';
import { addHao } from './nt-lop-hao';

export type NtIds = Partial<Record<NtSlot, string | null>>;

export interface NtLenh {
  /** mã hình trong nt-hinh */
  hinh: string;
  /** lệch ngang (pixel gốc từ chân nhân vật) */
  x: number;
  /** lệch trên mặt đất (pixel gốc từ chân; dương là trước chân, âm là sau chân) */
  y: number;
  /** độ cao phía trên chân (pixel gốc) */
  z: number;
  sx: number;
  sy: number;
  /** góc xoay radian */
  xoay: number;
  /** độ mờ 0..1 */
  mo: number;
  /** true: cộng màu (additive / lighter) */
  sang: boolean;
  /** màu nhuộm hex tùy chọn */
  mau?: string;
  /** true: sau nhân vật, false: trước nhân vật, 'dat': dưới bóng trên mặt đất */
  sau: boolean | 'dat';
  /** lật ngang */
  fx?: boolean;
}

export interface NtDang {
  /** hướng nhìn: 0 trước, 1 ngang, 2 sau */
  r: number;
  /** lật trái khi nhìn ngang */
  fx: boolean;
  /** động tác hiện tại */
  trang: 'dung' | 'chay' | 'danh' | 'luot' | 'thien';
  /** vị trí đỉnh đầu (pixel gốc tương đối so với chân, chưa lật fx) */
  dauX: number;
  dauZ: number;
  /** cỡ đồ đội đầu so với hình gốc: người vẽ tay đầu nhỏ hơn tấm ghép cũ */
  dauK?: number;
  /** vị trí vai (pixel gốc tương đối so với chân) */
  vaiX: number;
  vaiZ: number;
  /** giảm chuyển động: đứng yên, giữ hình và ánh sáng */
  tinh?: boolean;
  /** rút gọn cho người chơi khác: tối đa 24 lệnh, bỏ đốm */
  gon?: boolean;
  /** game tự vẽ vết chân bám đất riêng thì bật cờ này để không vẽ vết chân dán theo người */
  boBuoc?: boolean;
  /** thời gian (giây) từ lúc vừa mặc đủ bộ để lóe một lần */
  boLoe?: number;
}

/** Danh sách món cánh/choàng vẽ bằng lớp mới (gồm 9 món mới + 2 món cánh cũ vẽ lại) */
export const NT_LUNG_MOI = new Set([
  'lung_phuong_hoang',
  'lung_hac_long',
  'lung_loi_dinh',
  'lung_van_kiem',
  'lung_hao_quang',
  'lung_mong_diep',
  'lung_cuu_vi',
  'lung_bang_tinh',
  'lung_ma_liem',
  'lung_canh_hac',
  'lung_canh_diep',
]);

/** Năm món đội đầu mới vẽ theo vị trí đầu (không dán vào tấm n) */
export const NT_DAU_MOI = new Set(['dau_long_quan', 'dau_phuong_tram', 'dau_ho_nhi', 'dau_ma_giac', 'dau_bang_quan']);

/** Bộ đang mặc đủ không; đủ thì trả về định nghĩa bộ */
export function boActive(ids: NtIds): NtBoDef | null {
  const worn = new Set(Object.values(ids).filter((v): v is string => !!v));
  for (const bo of NT_BO) {
    if (bo.mon.every((m) => worn.has(m))) {
      return bo;
    }
  }
  return null;
}

const MAX_HERO = 60;
const MAX_OTHER = 24;

/** Dựng danh sách lệnh vẽ ngoại trang từ các món đang mặc, thời gian t và dáng nhân vật */
export function lopNt(ids: NtIds, t: number, dang: NtDang): NtLenh[] {
  const T = dang.tinh ? 0 : Number.isFinite(t) ? t : 0;
  const max = dang.gon ? MAX_OTHER : MAX_HERO;
  const out: NtLenh[] = [];
  const push = (cmd: NtLenh) => {
    if (out.length < max) {
      if (cmd.sau === 'dat' && cmd.mo > 0.55) {
        cmd.mo = 0.55;
      }
      out.push(cmd);
    }
  };

  const flip = dang.r === 1 && dang.fx ? -1 : 1;
  const headX = dang.dauX * flip;
  const headZ = dang.dauZ;
  const shX = dang.vaiX * flip;
  const shZ = dang.vaiZ;
  const thienMul = dang.trang === 'thien' ? 1.15 : 1;

  // 1. Trọn bộ (cột sáng sau người + lóe một lần khi vừa mặc đủ)
  const bo = boActive(ids);
  if (bo) {
    const pulse = 0.24 + 0.08 * Math.sin(T * 2.2);
    push({
      hinh: 'p_cot',
      x: 0,
      y: -1,
      z: 0,
      sx: 1.05,
      sy: 1.05 + 0.06 * Math.sin(T * 1.8),
      xoay: 0,
      mo: pulse,
      sang: true,
      mau: bo.mau[0],
      sau: true,
    });
    push({
      hinh: 'p_cot',
      x: 0,
      y: -1,
      z: 4,
      sx: 0.72,
      sy: 0.92,
      xoay: 0,
      mo: pulse * 0.85,
      sang: true,
      mau: bo.mau[1],
      sau: true,
    });
    if (dang.boLoe !== undefined && dang.boLoe >= 0 && dang.boLoe < 0.75) {
      const u = dang.boLoe / 0.75;
      push({
        hinh: 'p_loe',
        x: 0,
        y: 0,
        z: shZ,
        sx: 0.8 + u * 1.4,
        sy: 0.8 + u * 1.4,
        xoay: u * 0.8,
        mo: (1 - u) * 0.85,
        sang: true,
        mau: bo.mau[1],
        sau: false,
      });
    }
  }

  // 2. Hào quang & trận pháp
  if (ids.hao) {
    addHao(push, ids.hao, T, shZ, thienMul, !!dang.gon);
  }
  // 3. Cánh & sau lưng
  if (ids.lung) {
    addLung(push, ids.lung, T, dang, shX, shZ, flip);
  }
  // 4. Trên đầu
  if (ids.dau) {
    const k = dang.dauK ?? 1;
    const nho = (c: NtLenh) =>
      push({ ...c, x: headX + (c.x - headX) * k, z: headZ + (c.z - headZ) * k, sx: c.sx * k, sy: c.sy * k });
    addDau(k === 1 ? push : nho, ids.dau, T, dang, headX, headZ, flip);
  }
  // 5. Vết chân mẫu trong tủ
  if (ids.buoc && !dang.boBuoc) {
    addBuocMau(push, ids.buoc, T, dang, flip);
  }
  // 6. Đốm bay của áo (người chơi khác bỏ đốm để gọn nhẹ)
  if (ids.ao && !dang.gon) {
    addAoDom(push, ids.ao, T, shZ);
  }

  return out;
}

// ===== CÁNH & SAU LƯNG =====

function wingMotion(T: number, trang: NtDang['trang']) {
  if (trang === 'chay') {
    return { flap: Math.sin(T * 10.5) * 0.18, tipLag: Math.sin(T * 10.5 - 0.55) * 0.22, spread: -0.14, sc: 0.96, tuck: 0.88 };
  }
  if (trang === 'danh' || trang === 'luot') {
    return {
      flap: Math.sin(T * 14) * 0.12 - 0.16,
      tipLag: Math.sin(T * 14 - 0.4) * 0.16 - 0.2,
      spread: 0.22,
      sc: 1.08,
      tuck: 1.06,
    };
  }
  return { flap: Math.sin(T * 2.8) * 0.08, tipLag: Math.sin(T * 2.8 - 0.45) * 0.11, spread: 0, sc: 1, tuck: 1 };
}

function addTwoSideWing(
  push: (c: NtLenh) => void,
  T: number,
  dang: NtDang,
  shX: number,
  shZ: number,
  flip: number,
  baseKey: string,
  outerKey: string | null,
  alphaGlow: number,
  alphaMain = 1,
): void {
  const m = wingMotion(T, dang.trang);
  const behind = dang.r !== 2;
  const side = dang.r === 1;
  const halves = side
    ? [
        { dir: -flip, ox: -flip * 5, oz: 2, sx: 0.78 * m.tuck, sy: 0.84, mo: 0.72, ang: m.flap - m.spread * 0.6 },
        { dir: -flip, ox: -flip * 2, oz: 0, sx: 0.96 * m.tuck, sy: 1, mo: 1, ang: m.flap + m.spread },
      ]
    : [
        { dir: -1, ox: -3, oz: 0, sx: 1 * m.tuck, sy: 1, mo: 1, ang: m.flap + m.spread },
        { dir: 1, ox: 3, oz: 0, sx: 1 * m.tuck, sy: 1, mo: 1, ang: m.flap + m.spread },
      ];

  for (const h of halves) {
    const fx = h.dir < 0;
    const rotA = h.ang * h.dir;
    const rotB = (m.tipLag + m.spread) * h.dir;
    const x = shX + h.ox;
    const z = shZ + h.oz;
    const sx = h.sx * m.sc;
    const sy = h.sy * m.sc;
    if (outerKey) {
      push({ hinh: outerKey, x, y: -1, z, sx, sy, xoay: rotB, mo: h.mo * alphaMain, sang: false, sau: behind, fx });
      if (!dang.gon) {
        push({ hinh: outerKey + '_g', x, y: -1, z, sx, sy, xoay: rotB, mo: h.mo * alphaGlow, sang: true, sau: behind, fx });
      }
    }
    push({ hinh: baseKey, x, y: -1, z, sx, sy, xoay: rotA, mo: h.mo * alphaMain, sang: false, sau: behind, fx });
    if (!dang.gon || !outerKey) {
      push({ hinh: baseKey + '_g', x, y: -1, z, sx, sy, xoay: rotA, mo: h.mo * alphaGlow * 0.85, sang: true, sau: behind, fx });
    }
  }
}

function addLung(push: (c: NtLenh) => void, id: string, T: number, dang: NtDang, shX: number, shZ: number, flip: number): void {
  const WING_DEF: Record<string, [string, string | null, number, number, string, number, string]> = {
    lung_phuong_hoang: ['c_phuong_a', 'c_phuong_b', 0.44, 1, 'p_lua', 4, '#ff9838'],
    lung_hac_long: ['c_haclong', null, 0.48, 1, 'p_khoi', 3, '#ff3a48'],
    lung_van_kiem: ['c_kiem_a', 'c_kiem_b', 0.44, 1, 'p_sao', 3, '#98ecff'],
    lung_hao_quang: ['c_hao_a', 'c_hao_b', 0.42, 0.92, 'p_nang', 3, '#ffd868'],
    lung_mong_diep: ['c_mdiep', null, 0.48, 1, 'p_sao', 4, '#b8a4ff'],
    lung_bang_tinh: ['c_bang_a', 'c_bang_b', 0.42, 1, 'p_tuyet', 3, '#8ce8ff'],
    lung_canh_hac: ['c_hac_a', 'c_hac_b', 0.18, 1, 'p_long', 3, '#c8eeff'],
    lung_canh_diep: ['c_bdiep', null, 0.4, 0.94, 'p_tuyet', 3, '#7ce4ff'],
  };
  if (id === 'lung_loi_dinh') {
    const f = Math.floor(T * 11) % 3;
    addTwoSideWing(push, T, dang, shX, shZ, flip, `c_loi_${f}`, null, 0.56);
    if (!dang.gon) {
      addWingDrops(push, 'p_set', T, shZ, 4, '#c496ff');
    }
    return;
  }
  const wd = WING_DEF[id];
  if (wd) {
    addTwoSideWing(push, T, dang, shX, shZ, flip, wd[0], wd[1], wd[2], wd[3]);
    if (!dang.gon) {
      addWingDrops(push, wd[4], T, shZ, wd[5], wd[6]);
    }
    return;
  }
  if (id === 'lung_cuu_vi') {
    const behind = dang.r !== 2;
    const side = dang.r === 1;
    const isBackView = dang.r === 2;
    // Mọc từ phần thắt lưng / hông thấp để khi nhìn sau không che mất đầu và vai nhân vật
    const baseZ = isBackView ? 9 : Math.max(9, shZ - 14);
    const runTilt = dang.trang === 'chay' ? -0.22 * flip : 0;
    const spread = dang.trang === 'danh' || dang.trang === 'luot' ? 1.12 : 1;
    // Đuôi giữa (i = 4) ở sau cùng (vẽ đầu tiên), hai bên xòe ra như quạt cao hơn đầu, uốn lệch nhịp
    const order = [4, 3, 5, 2, 6, 1, 7, 0, 8];
    for (const i of order) {
      const rank = i - 4;
      const isBack = i === 4 || Math.abs(rank) === 2;
      const ang0 = (side ? -0.45 * flip + rank * 0.16 : rank * (isBackView ? 0.34 : 0.27) * spread) + runTilt;
      const sway = Math.sin(T * 2.4 + i * 0.76) * (dang.trang === 'chay' ? 0.16 : 0.09);
      const lenSc =
        (isBackView ? 0.88 - Math.abs(rank) * 0.02 : i === 4 ? 1.06 : 1.0 - Math.abs(rank) * 0.03) *
        (dang.trang === 'danh' ? 1.05 : 1);
      const hinh = isBack ? 'c_cuuvi_1' : 'c_cuuvi_0';
      const x = shX + (side ? -flip * 5 : rank * (isBackView ? 2.4 : 1.8));
      const z = baseZ + (4 - Math.abs(rank)) * 1.1;
      push({
        hinh,
        x,
        y: -2,
        z,
        sx: 0.9,
        sy: lenSc,
        xoay: ang0 + sway,
        mo: side && isBack ? 0.85 : 0.98,
        sang: false,
        sau: behind,
        fx: rank < 0,
      });
      if (!dang.gon && (i === 0 || i === 4 || i === 8)) {
        push({
          hinh: hinh + '_g',
          x,
          y: -2,
          z,
          sx: 0.92,
          sy: lenSc,
          xoay: ang0 + sway,
          mo: 0.1,
          sang: true,
          sau: behind,
          fx: rank < 0,
        });
      }
    }
    return;
  }
  if (id === 'lung_ma_liem') {
    const behind = dang.r !== 2;
    const running = dang.trang === 'chay' || dang.trang === 'luot';
    const f = Math.floor(T * (running ? 8 : 3)) % 2;
    const tilt = running ? -0.28 * flip + Math.sin(T * 9) * 0.08 : Math.sin(T * 2.2) * 0.05;
    const x = shX + (dang.r === 1 ? -flip * 4 : 0);
    const fx = dang.r === 1 && flip < 0;
    push({
      hinh: `c_maliem_${f}`,
      x,
      y: -1,
      z: shZ + 3,
      sx: dang.r === 1 ? 0.85 : 1.05,
      sy: 1.04,
      xoay: tilt,
      mo: 0.98,
      sang: false,
      sau: behind,
      fx,
    });
    push({
      hinh: `c_maliem_${f}_g`,
      x,
      y: -1,
      z: shZ + 3,
      sx: dang.r === 1 ? 0.86 : 1.06,
      sy: 1.05,
      xoay: tilt,
      mo: 0.6,
      sang: true,
      sau: behind,
      fx,
    });
    if (!dang.gon) {
      for (let i = 0; i < 3; i++) {
        const u = (T * 0.9 + i * 0.33) % 1;
        push({
          hinh: 'p_khoi',
          x: x + (i - 1) * 10 - (running ? flip * u * 16 : 0) + Math.sin(T * 3 + i) * 3,
          y: -1,
          z: Math.max(2, shZ - 34 + u * 12),
          sx: 0.6 + u * 0.5,
          sy: 0.6 + u * 0.5,
          xoay: T + i,
          mo: (1 - u) * 0.65,
          sang: true,
          mau: '#ff3448',
          sau: behind,
        });
      }
    }
    return;
  }

  // Năm món lưng cũ giữ hình gốc, thêm nét sống động nhẹ
  if (id === 'lung_kiem_hap') {
    const flash = 0.45 + 0.45 * Math.sin(T * 3.8);
    push({
      hinh: 'p_sao',
      x: shX - flip * 4,
      y: -1,
      z: shZ + 12,
      sx: 0.9 + flash * 0.3,
      sy: 0.9 + flash * 0.3,
      xoay: T * 1.4,
      mo: flash,
      sang: true,
      mau: '#9ceeff',
      sau: dang.r !== 2,
    });
    push({
      hinh: 'p_sao',
      x: shX + flip * 5,
      y: -1,
      z: shZ + 6,
      sx: 0.65,
      sy: 0.65,
      xoay: -T * 1.2,
      mo: 0.85 - flash * 0.4,
      sang: true,
      mau: '#ffe89a',
      sau: dang.r !== 2,
    });
  } else if (id === 'lung_den_long') {
    const sway = Math.sin(T * 2.6) * 3;
    push({
      hinh: 'p_nang',
      x: shX - flip * 14 + sway,
      y: -1,
      z: shZ + 12,
      sx: 1.7,
      sy: 1.7,
      xoay: 0,
      mo: 0.6 + 0.2 * Math.sin(T * 5.2),
      sang: true,
      mau: '#ffb85c',
      sau: false,
    });
    push({
      hinh: 'p_lua',
      x: shX - flip * 14 + sway,
      y: -1,
      z: shZ + 14 + ((T * 8) % 8),
      sx: 0.6,
      sy: 0.6,
      xoay: 0,
      mo: 0.55,
      sang: true,
      mau: '#ffe088',
      sau: false,
    });
  } else if (id === 'lung_ho_cuu') {
    for (let i = 0; i < (dang.gon ? 1 : 3); i++) {
      const u = (T * 0.55 + i * 0.33) % 1;
      push({
        hinh: 'p_tuyet',
        x: Math.sin(T * 1.8 + i * 2.3) * 18,
        y: 0,
        z: shZ + 10 - u * 26,
        sx: 0.72,
        sy: 0.72,
        xoay: T + i,
        mo: Math.sin(u * Math.PI) * 0.8,
        sang: true,
        sau: false,
      });
    }
  } else if (id === 'lung_o_giay') {
    for (let i = 0; i < (dang.gon ? 1 : 2); i++) {
      const u = (T * 0.5 + i * 0.5) % 1;
      push({
        hinh: 'p_hoa',
        x: shX - flip * 8 + Math.sin(T * 2 + i * 3) * 12,
        y: 0,
        z: shZ + 12 - u * 24,
        sx: 0.75,
        sy: 0.75,
        xoay: T * 2 + i,
        mo: Math.sin(u * Math.PI) * 0.85,
        sang: false,
        sau: false,
      });
    }
  } else if (id === 'lung_bau_ruou') {
    const u = (T * 0.65) % 1;
    push({
      hinh: 'p_nang',
      x: shX - flip * 8 + Math.sin(T * 2.4) * 5,
      y: -1,
      z: shZ + 6 + u * 16,
      sx: 0.65,
      sy: 0.65,
      xoay: 0,
      mo: Math.sin(u * Math.PI) * 0.65,
      sang: true,
      mau: '#ffe094',
      sau: false,
    });
  }
}

function addWingDrops(push: (c: NtLenh) => void, hinh: string, T: number, shZ: number, count: number, mau: string): void {
  for (let i = 0; i < count; i++) {
    const u = (T * 0.62 + i / count) % 1;
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (16 + ((i * 13) % 24)) + Math.sin(T * 2.8 + i * 2.1) * 5;
    const z = shZ + 14 - u * 34;
    push({
      hinh,
      x,
      y: -1,
      z: Math.max(2, z),
      sx: 0.72,
      sy: 0.72,
      xoay: T * 1.6 + i,
      mo: Math.sin(u * Math.PI) * 0.82,
      sang: true,
      mau,
      sau: true,
    });
  }
}

// ===== TRÊN ĐẦU =====

function addDau(
  push: (c: NtLenh) => void,
  id: string,
  T: number,
  dang: NtDang,
  headX: number,
  headZ: number,
  flip: number,
): void {
  const fx = dang.r === 1 && flip < 0;
  // Mục 9: headZ là đỉnh búi tóc; hạ xuống 8-9px để vành mão ôm tóc ngang trên trán, che bớt búi tóc
  const z = headZ - 9;
  const NEW_HEAD: Record<string, [string, number, number]> = {
    dau_long_quan: ['d_long_', -2, 0.28 + 0.1 * Math.sin(T * 3.2)],
    dau_ma_giac: ['d_ma_', 0, 0.36 + 0.14 * Math.sin(T * 3.6)],
    dau_bang_quan: ['d_bang_', 0, 0.36 + 0.12 * Math.sin(T * 3)],
  };
  const nh = NEW_HEAD[id];
  if (nh) {
    const k = `${nh[0]}${dang.r}`;
    push({ hinh: k, x: headX, y: 1, z: z + nh[1], sx: 1, sy: 1, xoay: 0, mo: 1, sang: false, sau: false, fx });
    push({ hinh: k + '_g', x: headX, y: 1, z: z + nh[1], sx: 1, sy: 1, xoay: 0, mo: nh[2], sang: true, sau: false, fx });
    return;
  }
  if (id === 'dau_phuong_tram') {
    const k = `d_phuong_${dang.r}`;
    const sway = Math.sin(T * 2.4) * 0.04;
    push({ hinh: k, x: headX, y: 1, z: headZ - 6, sx: 1, sy: 1, xoay: sway, mo: 1, sang: false, sau: false, fx });
    push({ hinh: k + '_g', x: headX, y: 1, z: headZ - 6, sx: 1, sy: 1, xoay: sway, mo: 0.42, sang: true, sau: false, fx });
    if (!dang.gon) {
      const u = (T * 0.9) % 1;
      push({
        hinh: 'p_lua',
        x: headX + (dang.r === 1 ? -flip * 10 : 12),
        y: 1,
        z: headZ - 10 + u * 16,
        sx: 0.62,
        sy: 0.62,
        xoay: 0,
        mo: Math.sin(u * Math.PI) * 0.78,
        sang: true,
        sau: false,
      });
    }
    return;
  }
  if (id === 'dau_ho_nhi') {
    const twitch = T % 3.2 > 2.9 && dang.r !== 2 ? 'w' : '';
    const k = `d_ho_${dang.r}${twitch}`;
    push({ hinh: k, x: headX, y: 1, z: headZ - 7, sx: 1, sy: 1, xoay: 0, mo: 1, sang: false, sau: false, fx });
    push({ hinh: k + '_g', x: headX, y: 1, z: headZ - 7, sx: 1, sy: 1, xoay: 0, mo: 0.25, sang: true, sau: false, fx });
    return;
  }
  // Bốn món đầu cũ: thêm ánh lấp lánh nhẹ
  const col =
    id === 'dau_tram_mai' ? '#ffe082' : id === 'dau_mu_long' ? '#d4f4ff' : id === 'dau_vong_hoa' ? '#ffb8d8' : '#ff8a82';
  for (let i = 0; i < (dang.gon ? 1 : 2); i++) {
    const a = T * 2.4 + i * Math.PI;
    push({
      hinh: 'p_sao',
      x: headX + Math.cos(a) * 10,
      y: 1,
      z: headZ + 3 + Math.sin(a) * 4,
      sx: 0.58,
      sy: 0.58,
      xoay: T + i,
      mo: 0.35 + 0.45 * Math.abs(Math.sin(T * 3.1 + i * 1.7)),
      sang: true,
      mau: col,
      sau: false,
    });
  }
}

// ===== ĐỐM BAY CỦA Y PHỤC =====

const DOM_HINH: Record<NtDomId, string> = {
  lua: 'p_lua',
  vay: 'p_vay',
  tuyet: 'p_tuyet',
  set: 'p_set',
  khoi: 'p_khoi',
  sao: 'p_sao',
  nang: 'p_nang',
  hoa: 'p_hoa',
  long: 'p_long',
  lan: 'p_lan',
};

function addAoDom(push: (c: NtLenh) => void, id: string, T: number, shZ: number): void {
  const fx = NT_AO_FX[id];
  const dom: NtDomId =
    fx?.dom ??
    (id === 'ao_mac_van' || id === 'ao_hong_nhan'
      ? 'vay'
      : id === 'ao_tan_duong'
        ? 'lua'
        : id === 'ao_truc_anh' || id === 'ao_tung_lam'
          ? 'lan'
          : id === 'ao_dao_yeu'
            ? 'hoa'
            : 'sao');
  const hinh = DOM_HINH[dom];
  const falling = dom === 'vay' || dom === 'tuyet' || dom === 'hoa' || dom === 'long';
  const count = fx?.dom ? 5 : 2;
  for (let i = 0; i < count; i++) {
    const u = (T * (dom === 'set' ? 1.5 : 0.55) + i / count) % 1;
    const sway = Math.sin(T * 2.4 + i * 2.1) * (dom === 'set' ? 4 : 8);
    const x = Math.cos(i * 2.4 + T * 0.4) * (14 + (i % 2) * 8) + sway * 0.45;
    const z = falling ? shZ + 18 - u * 36 : 4 + u * (shZ + 16);
    push({
      hinh,
      x,
      y: i % 2 === 0 ? -1 : 1,
      z: Math.max(2, z),
      sx: dom === 'khoi' ? 0.7 + u * 0.45 : 0.78,
      sy: dom === 'khoi' ? 0.7 + u * 0.45 : 0.78,
      xoay: dom === 'set' ? i * 1.4 : T * 1.4 + i,
      mo: Math.sin(u * Math.PI) * (fx?.dom ? 0.85 : 0.45),
      sang: dom !== 'hoa',
      sau: i % 2 === 0,
    });
  }
  if (fx?.vaiSao) {
    for (let i = 0; i < 4; i++) {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(T * 4.2 + i * 1.6));
      push({
        hinh: 'p_sao',
        x: (i - 1.5) * 4.2,
        y: 1,
        z: 10 + ((i * 7) % 16),
        sx: 0.42 * tw + 0.18,
        sy: 0.42 * tw + 0.18,
        xoay: 0,
        mo: tw * 0.9,
        sang: true,
        mau: i % 2 ? '#e6d4ff' : '#a8d4ff',
        sau: false,
      });
    }
  }
}

// ===== VẾT CHÂN MẪU =====

export const BUOC_HINH: Record<string, string> = {
  buoc_kim_lien: 'b_kim_lien',
  buoc_loi_an: 'b_loi_an',
  buoc_bang_hoa: 'b_bang_hoa',
  buoc_hoa_an: 'b_hoa_an',
  buoc_tinh_tran: 'b_tinh_tran',
  buoc_canh_dao: 'b_canh_dao',
  buoc_vet_tuyet: 'b_vet_tuyet',
  buoc_muc_loang: 'b_muc_loang',
  buoc_la_truc: 'b_la_truc',
  buoc_dom_lua: 'b_dom_lua_0',
  buoc_vet_sen: 'b_vet_sen',
};

function addBuocMau(push: (c: NtLenh) => void, id: string, T: number, dang: NtDang, flip: number): void {
  const baseH = BUOC_HINH[id];
  if (!baseH) {
    return;
  }
  const n = dang.gon ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const h = id === 'buoc_dom_lua' ? `b_dom_lua_${Math.floor(T * 10 + i) % 4}` : baseH;
    const u = dang.trang === 'chay' ? (T * 1.15 + i / n) % 1 : i / n;
    const dist = 10 + u * 36;
    const dx = dang.r === 1 ? -flip * dist : (i - 1) * 16;
    const dy = dang.r === 1 ? (i % 2 ? 3 : -3) : dang.r === 2 ? dist * 0.4 : -dist * 0.35;
    const mo = Math.max(0.18, (1 - u * 0.78) * 0.54);
    const sc = 0.85 + Math.min(1, u * 3) * 0.2;
    push({ hinh: h, x: dx, y: dy, z: 0, sx: sc, sy: sc, xoay: 0, mo, sang: false, sau: 'dat' });
    push({ hinh: h + '_g', x: dx, y: dy, z: 0, sx: sc, sy: sc, xoay: 0, mo: mo * 0.8, sang: true, sau: 'dat' });
  }
}
