// Vẽ ngoại trang trong game (T42, T63, docs/69): dùng chung dữ liệu lệnh từ lopNt và hình pixel art từ nt-hinh, kèm viền sáng áo quý, đèn động ban đêm và vết chân.
import { BODY_SHEET } from '../assets';
import { reducedMotion } from '../core/env';
import { TAU } from '../core/math';
import { shownNt } from '../core/ngoai-trang';
import { heldWeapon } from '../core/rules';
import { build, game } from '../core/state';
import { isMeditating } from '../core/thien';
import { NT_AO_FX, NT_SANG } from '../data/ngoai-trang';
import type { Hero } from '../types';
import { weaponAway } from './hero-pose';
import { CANH_NT, DANG_CU, NGUOI_CAO } from '../data/nguoi-net';
import { coCanh, nguoiNet } from './nguoi-net';
import { mixHex, ntBuildMs, ntSprite } from './nt-hinh';
import { BUOC_HINH, boActive, lopNt, type NtDang, type NtIds } from './nt-lop';
import './nt-ve-canh';
import './nt-ve-canh2';
import './nt-ve-hao';
import './nt-ve-phu';
import { DEPTH_TOP, UNIT, drawSprite, gfx, scene, toPxY } from './view';

/** Lấy vị trí đỉnh đầu và vai (pixel gốc tương đối so với chân) từ BODY_SHEET.dang[body].dau */
export function headShoulderOf(r: number, i: number): { dauX: number; dauZ: number; vaiX: number; vaiZ: number } {
  const body = build.look.body;
  const def = BODY_SHEET.dang?.[body];
  if (def) {
    const w = heldWeapon();
    const kind = w === 'kiem' && def.tay.kiem0 ? 'kiem0' : w;
    const row = (def.tay[kind] ?? def.tay.quyen)?.[r];
    const col = row?.[i]?.[0] ?? 0;
    const head = def.dau?.[r]?.[col] ?? def.dau?.[r]?.[0];
    if (head) {
      // Thân 64x64 đặt ở (20, 24) trong khung 104x108, chân ở (52, 84)
      const dauX = head[0] - 32;
      const dauZ = 60 - head[1];
      return { dauX, dauZ, vaiX: dauX, vaiZ: Math.max(14, dauZ - 12) };
    }
  }
  return { dauX: 0, dauZ: 36, vaiX: 0, vaiZ: 24 };
}

/** Ghi nhớ bộ đang mặc của nhân vật chính để lóe sáng một lần lúc vừa mặc đủ */
let lastBoId: string | null = null;
let boLoeStart = -99;

/** Bộ đếm số lệnh, thời gian vẽ khung gần nhất và thời gian dựng lần đầu từng hình */
export const ntStats = { cmds: 0, ms: 0, buildMs: ntBuildMs };

function wornNow(): NtIds {
  return {
    ao: shownNt('ao'),
    dau: shownNt('dau'),
    lung: shownNt('lung'),
    hao: shownNt('hao'),
    buoc: shownNt('buoc'),
    hieu: shownNt('hieu'),
  };
}

/** Vẽ toàn bộ ngoại trang (trận pháp dưới bóng, viền sáng áo quý, cánh, hào quang, đồ đầu, đốm, đèn) của nhân vật p */
export function drawNt(p: Hero, z: number, h: { r: number; fx: boolean; i: number }, thien = false): void {
  if (p.dead || p.form > 0) {
    return;
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const isOther = !!game.khung;
  const net = nguoiNet();
  const ids = wornNow();
  if (net && ids.lung && CANH_NT[ids.lung] && coCanh()) {
    // cánh vẽ tay đã có render/ve-nguoi.ts lo
    ids.lung = null;
  }
  const T = reducedMotion ? 0 : game.t;
  let boLoe: number | undefined;
  if (!isOther) {
    const bo = boActive(ids);
    const bid = bo?.id ?? null;
    if (bid && bid !== lastBoId) {
      boLoeStart = game.t;
    }
    lastBoId = bid;
    if (bid && game.t - boLoeStart < 0.75) {
      boLoe = Math.max(0, game.t - boLoeStart);
    }
  }

  const pos = net ? { dauX: 0, dauZ: NGUOI_CAO - 5, vaiX: 0, vaiZ: 27 } : headShoulderOf(h.r, h.i);
  const med = thien || (!isOther && isMeditating());
  const trang: NtDang['trang'] = p.dash
    ? 'luot'
    : p.swing || p.castT > 0 || p.charging
      ? 'danh'
      : p.moving
        ? 'chay'
        : med
          ? 'thien'
          : 'dung';

  const dang: NtDang = {
    r: h.r,
    fx: h.fx,
    trang,
    dauX: pos.dauX,
    dauZ: pos.dauZ,
    dauK: net ? 0.74 : 1,
    vaiX: pos.vaiX,
    vaiZ: pos.vaiZ,
    tinh: reducedMotion,
    gon: isOther,
    boBuoc: true,
    boLoe,
  };

  // 1. Viền sáng quanh người của áo quý (từ bậc 2 trở lên): thở nhịp 1,6 giây, chuyển qua lại hai màu
  const aoFx = ids.ao ? NT_AO_FX[ids.ao] : undefined;
  const pyDepth = 100 + toPxY(p.y);
  if (aoFx) {
    const ten = 'n' + (game.khung ? game.khung.slice(1) : '');
    if (net || scene?.textures.exists('Yvg_' + ten)) {
      const u = 0.5 + 0.5 * Math.sin((T * TAU) / 1.6);
      const col = mixHex(aoFx.vien[0], aoFx.vien[1], u);
      const alpha = 0.52 + 0.24 * u;
      const hold = weaponAway() || heldWeapon() === 'tay' ? 0 : game.p.weaponIdx + 1;
      const rF = h.i === 12 || h.i === 13 ? 0 : h.r;
      drawSprite(net ? `${net}/${rF}/${DANG_CU[h.i] ?? 0}` : `Y/vg_${ten}/${hold}/${rF}/${h.i}`, p.x, p.y, {
        fx: h.fx,
        z: net ? z - 1 : z,
        s: net ? 1.05 : 1,
        t: col,
        fill: net ? col : undefined,
        a: net ? alpha * 0.8 : alpha,
        add: 1,
        d: pyDepth - 0.6,
      });
    }
  }

  // 2. Mọi lớp ngoại trang chung từ lopNt
  const cmds = lopNt(ids, T, dang);
  if (!isOther) {
    ntStats.cmds = cmds.length;
  }
  for (let i = 0; i < cmds.length; i++) {
    const c = cmds[i];
    // hỗ trợ hình thuộc atlas chung (ví dụ ro/kim/dau0 cho Song Long) lẫn hình dựng bằng mã nt-hinh
    const frame = c.hinh.includes('/') ? c.hinh : ntSprite(c.hinh)?.frame;
    if (!frame) {
      continue;
    }
    const baseDepth =
      c.sau === 'dat' ? (c.sang ? 8 : 7) : c.sau ? pyDepth - (c.sang ? 1.4 : 2.2) : pyDepth + (c.sang ? 2.4 : 1.6);
    const depth = baseDepth + i * 0.001;
    drawSprite(frame, p.x + c.x / UNIT, p.y + c.y / UNIT, {
      z: c.sau === 'dat' ? 0 : z + c.z,
      sx: c.sx,
      sy: c.sy,
      r: c.xoay,
      a: c.mo,
      add: c.sang ? 1 : 0,
      t: c.mau,
      fx: c.fx,
      d: depth,
    });
  }

  // 3. Ánh sáng soi ra nền đất ban đêm (gộp nguồn sáng mạnh nhất trong các món đang mặc để tiết kiệm 22 đèn động)
  let bestCol: string | null = null;
  let bestInt = 0;
  let bestRad = 54;
  for (const id of [ids.hao, ids.lung, ids.ao, ids.dau]) {
    const s = id ? NT_SANG[id] : undefined;
    if (s && s[1] > bestInt) {
      bestCol = s[0];
      bestInt = s[1];
      bestRad = s[2];
    }
  }
  if (bestCol) {
    gfx.light(p.x, p.y - 12, bestRad, bestCol, bestInt);
    gfx.glow(p.x, p.y - 4, bestRad * 0.42, bestCol, Math.min(0.28, bestInt * 0.28));
  }
  if (!isOther && t0) {
    ntStats.ms = performance.now() - t0;
  }
}

/** Giữ tên cũ cho chỗ nào còn gọi trực tiếp */
export function drawHalo(p: Hero, z: number): void {
  drawNt(p, z, { r: 0, fx: false, i: 0 });
}

// ===== Vết chân bám đất (kho cố định cấp sẵn, không tạo đối tượng mới mỗi khung) =====

interface Step {
  active: boolean;
  x: number;
  y: number;
  t: number;
  id: string;
  /** số riêng để mỗi vết xoay, trôi một kiểu */
  k: number;
}
const LIFE = 1.65;
const GAP = 22;
const MAX = 14;
const steps: Step[] = Array.from({ length: MAX }, () => ({ active: false, x: 0, y: 0, t: 0, id: '', k: 0 }));
let writeIdx = 0;
let lastX = 0;
let lastY = 0;
let lastStepId: string | null = null;
let side = 1;

const STEP_SPARK: Record<string, string> = {
  buoc_kim_lien: 'p_vay',
  buoc_loi_an: 'p_set',
  buoc_bang_hoa: 'p_tuyet',
  buoc_hoa_an: 'p_lua',
  buoc_tinh_tran: 'p_sao',
  buoc_dom_lua: 'p_lua',
};

function drawOneStep(s: Step, u: number): void {
  const baseH = BUOC_HINH[s.id];
  if (!baseH) {
    return;
  }
  const h = s.id === 'buoc_dom_lua' ? `b_dom_lua_${Math.floor(game.t * 10 + s.k * 7) % 4}` : baseH;
  const sp = ntSprite(h);
  const spG = ntSprite(h + '_g');
  const fly = s.id === 'buoc_canh_dao' || s.id === 'buoc_la_truc' || s.id === 'buoc_dom_lua';
  if (fly) {
    const count = 2;
    for (let i = 0; i < count; i++) {
      const w = s.k * 11 + i * 3;
      const sx = s.x + Math.sin(w + u * 5) * (5 + u * 7);
      const sy = s.y + i * 2.5;
      const z = s.id === 'buoc_dom_lua' ? u * (18 + i * 10) : Math.sin(Math.min(1, u * 1.25) * Math.PI) * (14 + i * 5);
      const rot = s.id === 'buoc_dom_lua' ? 0 : w + u * 4.5;
      const a = 1 - u ** 3;
      if (sp) {
        drawSprite(sp.frame, sx, sy, { z, r: rot, s: 1.05, a, d: s.id === 'buoc_dom_lua' ? DEPTH_TOP + 20 : undefined });
      }
      if (spG) {
        drawSprite(spG.frame, sx, sy, {
          z,
          r: rot,
          s: 1.1,
          a: a * 0.72,
          add: 1,
          d: s.id === 'buoc_dom_lua' ? DEPTH_TOP + 21 : undefined,
        });
      }
    }
    return;
  }
  // Vết ấn nằm dưới mặt đất: nở nhanh rồi tan dần + tỏa hạt sáng bay lên
  const bloom = Math.min(1, u * 5.5);
  const fade = 1 - u ** 3;
  const sc = (0.76 + bloom * 0.34) * (s.id === 'buoc_kim_lien' || s.id === 'buoc_vet_sen' ? 1 + 0.06 * Math.sin(u * 10) : 1);
  if (sp) {
    drawSprite(sp.frame, s.x, s.y, { s: sc, a: 0.82 * fade, fx: s.k > 0.5, d: 6 });
  }
  if (spG) {
    drawSprite(spG.frame, s.x, s.y, { s: sc * 1.03, a: 0.34 * fade, add: 1, fx: s.k > 0.5, d: 7 });
  }
  const sparkKey = STEP_SPARK[s.id];
  if (sparkKey && !reducedMotion) {
    const spark = ntSprite(sparkKey);
    if (spark) {
      for (let i = 0; i < 2; i++) {
        const w = s.k * 9 + i * 2.6;
        drawSprite(spark.frame, s.x + Math.sin(w + u * 4) * 7, s.y, {
          z: 3 + u * (16 + i * 8),
          s: 0.72 * (1 - u * 0.4),
          r: w + u * 3,
          a: Math.sin(u * Math.PI) * 0.85,
          add: 1,
          d: 100 + toPxY(s.y) + 3,
        });
      }
    }
  }
}

/** Gọi mỗi khung: thêm vết mới theo quãng đường đi, vẽ các vết còn lại */
export function drawSteps(p: Hero, dt: number): void {
  const id = shownNt('buoc');
  if (id !== lastStepId) {
    lastStepId = id;
    for (let i = 0; i < MAX; i++) {
      steps[i].active = false;
    }
    lastX = p.x;
    lastY = p.y;
  }
  const gone = Math.hypot(p.x - lastX, p.y - lastY);
  if (gone > 90) {
    lastX = p.x;
    lastY = p.y;
    for (let i = 0; i < MAX; i++) {
      steps[i].active = false;
    }
  } else if (id && gone > GAP && !p.dead && p.form <= 0) {
    const a = Math.atan2(p.y - lastY, p.x - lastX) + (side * Math.PI) / 2;
    const slot = steps[writeIdx];
    slot.active = true;
    slot.x = p.x + Math.cos(a) * 3.5;
    slot.y = p.y + Math.sin(a) * 2.5;
    slot.t = 0;
    slot.id = id;
    slot.k = (writeIdx * 0.37 + p.x * 0.013) % 1;
    writeIdx = (writeIdx + 1) % MAX;
    lastX = p.x;
    lastY = p.y;
    side = -side;
  }
  for (let i = 0; i < MAX; i++) {
    const s = steps[i];
    if (!s.active) {
      continue;
    }
    s.t += dt;
    if (s.t >= LIFE) {
      s.active = false;
    } else {
      drawOneStep(s, s.t / LIFE);
    }
  }
}

/** Bảng khung atlas cũ (giữ xuất để không vỡ mã khác nếu có tham chiếu) */
export const NT_ART: Record<string, string> = {
  hao_kiem_anh: 'nt/kiem',
  hao_dai_sen: 'nt/sen',
  hao_tuyet_vu: 'nt/tuyet',
  hao_lua_xanh: 'nt/lua/1',
  hao_vong_sao: 'nt/sao',
  hao_trang_long: 'nt/trang',
  buoc_canh_dao: 'nt/canh_dao/0',
  buoc_vet_tuyet: 'nt/vet_tuyet',
  buoc_muc_loang: 'nt/muc',
  buoc_la_truc: 'nt/la_truc/0',
  buoc_dom_lua: 'nt/dom_lua',
  buoc_vet_sen: 'nt/sen_nho',
};
