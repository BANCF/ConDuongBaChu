// Cấu hình lớp không khí cảnh vật (T67): nước, dung nham, biển mây, sương, bóng mây, tia nắng, hạt trời GPU và đèn lửa.
import { WATER_MASK } from '../../assets';
import { opts } from '../../core/tuy-chon';
import { game } from '../../core/state';
import { currentRegion, world } from '../../core/world';
import { REGIONS } from '../../data/regions';
import { KIEP_DAI } from '../../data/thien-kiep';
import { secretRun } from '../../core/bi-canh-goi';
import { thapRun } from '../../core/thap';
import type { SkyView } from '../troi';
import { toPxX, toPxY, worldPxH, worldPxW } from '../view';
import { conGio } from './gio';
import { KieuDenLua, KieuHatTroi, net } from './index';

/** Các bụi cỏ/hoa trên đất rung mạnh hơn khi người chơi chạy lướt qua gần */
export const CO_HOA_SPRITES = new Set([
  'p/fern',
  'p/shoots',
  'p/iris',
  'p/tea',
  'p/orchid',
  'p/daisy',
  'p/berry',
  'p/thorn',
  'p/moss',
]);

/** Các khu có dung nham chảy thay cho nước (Hoàng Sa / bí cảnh khe lửa) */
const LAVA_ZONES = new Set(['hs_nguc', 'hs_coc', 'hs_dinh', 'hs_thap', 'bc_lua']);

/** Các khu có núi cao hoặc gần biển nên sương tầng đất rõ hơn */
const HIGH_MIST_ZONES = new Set(['bt_nhai', 'bt_dong', 'bt_ho', 'un_lam', 'un_ho', 'hc_bien', 'hc_vinh', 'hc_thon']);

/** Kẹp số nội bộ để lớp render/net không import core/math */
function kep(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Pha hai màu 0xRRGGBB nội bộ */
function tronMau(a: number, b: number, k: number): number {
  const r = Math.round(((a >> 16) & 255) * (1 - k) + ((b >> 16) & 255) * k);
  const g = Math.round(((a >> 8) & 255) * (1 - k) + ((b >> 8) & 255) * k);
  const bl = Math.round((a & 255) * (1 - k) + (b & 255) * k);
  return (r << 16) | (g << 8) | bl;
}

/** Nạp màu số 0xRRGGBB vào 3 trường rời mà không tạo mảng mới mỗi khung */
function rOf(hex: number): number {
  return ((hex >> 16) & 255) / 255;
}
function gOf(hex: number): number {
  return ((hex >> 8) & 255) / 255;
}
function bOf(hex: number): number {
  return (hex & 255) / 255;
}

/** Tính sức gió nền của khung hiện tại (dùng chung cho hạt trời và cây cỏ) */
export function tinhGioCanh(sky: SkyView, darkZone: boolean, onCloud: boolean, rt: number): number {
  const reg = currentRegion();
  const zId = world.zone?.id ?? '';
  let base = 0.28;
  if (darkZone) {
    base = 0.1;
  } else if (zId === 'bt_nhai') {
    base = 0.92;
  } else if (onCloud) {
    base = 0.55;
  } else if (sky.sky && sky.sky.k > 0.05) {
    base = 0.35 + sky.sky.k * 0.65;
  } else if (reg === 'dao' || reg === 'troi') {
    base = 0.42;
  }
  return conGio(rt, base);
}

/** Cập nhật cấu hình lớp không khí GPU cho khung hiện tại (0 cấp phát object mới) */
export function capNhatKhongKhiCanh(
  sky: SkyView,
  nd: number,
  darkZone: boolean,
  onCloud: boolean,
  rt: number,
  still: boolean,
  wind: number,
  nuocMoi = false,
): void {
  const cfg = net.khongKhi();
  if (!cfg) {
    return;
  }
  const reg = currentRegion();
  const r = REGIONS[reg];
  const z = world.zone;
  const zId = z?.id ?? '';
  const bgKey = world.bg ?? reg;
  const troiTat = opts.troi === 'tat';

  cfg.active = true;
  cfg.wind = still ? 0.15 : wind;
  cfg.night = darkZone ? 0.85 : nd;

  // 1. Mặt nước / Dung nham / Biển mây Vấn Kiếp Đài
  if (game.mode === 'world' && z?.kiep) {
    cfg.waterMode = 3;
    cfg.kiepMidX = toPxX(KIEP_DAI.x);
    cfg.kiepMidY = toPxY(KIEP_DAI.y);
  } else if (!nuocMoi && !onCloud && bgKey && WATER_MASK[bgKey]) {
    net.napMatNaNuoc(bgKey, WATER_MASK[bgKey], worldPxW(world.w), worldPxH(world.h));
    const isLava = r.pk === 'ember' || LAVA_ZONES.has(zId);
    cfg.waterMode = isLava ? 2 : 1;
  } else {
    cfg.waterMode = 0;
  }

  // 2. Sương và mây trôi sát đất (cứng <= 0.22 để không che quái) + bóng mây ngoài trời ban ngày
  const hasWater = cfg.waterMode === 1 || nuocMoi;
  const isSnow = r.pk === 'snow' && !darkZone;
  let fogAmt = 0.055;
  let fogHex = 0xc8d8e8;
  if (darkZone) {
    fogAmt = 0.16;
    fogHex = reg === 'tuyet' ? 0x8fb8dc : reg === 'viem' ? 0xb4745c : 0x7698b2;
  } else if (z?.kiep) {
    fogAmt = 0.12;
    fogHex = 0x9cb2d8;
  } else if (r.pk === 'ember') {
    fogAmt = 0.08 + nd * 0.06;
    fogHex = nd > 0.5 ? 0x826888 : 0xd89c72;
  } else if (isSnow) {
    fogAmt = 0.07 + nd * 0.05 + (zId === 'bt_nhai' ? 0.05 : 0);
    fogHex = nd > 0.5 ? 0x7d98c4 : 0xd4e2f0;
  } else {
    fogAmt = 0.06 + (hasWater ? 0.04 : 0) + (HIGH_MIST_ZONES.has(zId) ? 0.04 : 0) + nd * 0.06;
    fogHex = reg === 'truc' ? (nd > 0.5 ? 0x6a90a8 : 0xb8dcc4) : nd > 0.5 ? 0x6e84aa : 0xcad8ea;
  }
  const s = sky.sky;
  if (!troiTat && s && s.k > 0.1) {
    fogAmt += s.k * 0.045;
    if (s.tiet.k === 'cat') {
      fogHex = tronMau(fogHex, 0xd8a868, 0.55);
    }
  }
  cfg.fogAmt = kep(fogAmt, 0, 0.22);
  cfg.fogR = rOf(fogHex);
  cfg.fogG = gOf(fogHex);
  cfg.fogB = bOf(fogHex);

  // Bóng mây trôi rất nhẹ trên đồng ngoài trời ban ngày (tắt khi trời tối, hang tối hoặc troi=tat)
  const dayClear = !darkZone && !onCloud && !troiTat ? (1 - nd) * (1 - (s?.k ?? 0) * 0.65) : 0;
  cfg.cloudAmt = dayClear > 0.15 && !isSnow ? kep(dayClear * 0.085, 0, 0.11) : 0;

  // 3. Tia nắng xuyên tán (God Rays): sáng vàng nhạt, chiều cam, đêm trăng xanh rất nhẹ
  cfg.rayAmt = 0;
  if (!darkZone && !onCloud && !troiTat && r.pk !== 'ember') {
    const kWeather = s?.k ?? 0;
    const h = s?.h ?? 11;
    if (nd < 0.72) {
      const sunVis = (1 - nd * 1.15) * (1 - kWeather * 0.88);
      if (sunVis > 0.05) {
        // Sáng (5..9h) vàng nhạt dịu, trưa (9..15h) kem ấm, chiều (15..19h) cam hoàng hôn
        let rayHex = 0xfff0c8;
        if (h < 9.5) {
          rayHex = r.pk === 'snow' ? 0xe8f2ff : 0xffe8a8;
        } else if (h >= 15.2) {
          rayHex = 0xffa65e;
        } else if (r.pk === 'leaf') {
          rayHex = 0xefffb8;
        } else if (r.pk === 'snow') {
          rayHex = 0xdcecff;
        }
        const snowCap = r.pk === 'snow' ? 0.52 : 1.0;
        cfg.rayAmt = kep(sunVis * 0.85 * snowCap, 0, 0.92);
        cfg.rayR = rOf(rayHex);
        cfg.rayG = gOf(rayHex);
        cfg.rayB = bOf(rayHex);
      }
    } else if (kWeather < 0.25) {
      // Đêm trăng xanh rất nhẹ (không làm sáng khung hình quá mức cho bài kiểm đêm tối)
      cfg.rayAmt = kep((nd - 0.65) * 0.26 * (1 - kWeather * 3), 0, 0.16);
      cfg.rayR = 0.62;
      cfg.rayG = 0.78;
      cfg.rayB = 1.0;
    }
  }

  // 4. Hạt trời GPU 3 tầng (tắt hẳn khi reducedMotion hoặc onCloud không mưa)
  if (still) {
    return;
  }

  // Bí cảnh / Vấn Tâm Tháp: bụi linh khí hoặc tàn lửa chuyên biệt
  const sec = game.mode === 'world' ? secretRun() : null;
  if (sec) {
    // Băng Tinh Quật không có luật riêng: bụi băng xanh nhạt
    const k = sec.def.luat?.k;
    if (k === 'lua') {
      net.themHatTroi(KieuHatTroi.TAN_LUA, 64, 0.7, 0.88, '#ffb85c', '#ff5a1c', true);
    } else if (k === 'cat') {
      net.themHatTroi(KieuHatTroi.GIO_CAT, 70, 0.55, 0.52, '#e8c98c', '#c89a58', false);
    } else if (k === 'trang') {
      net.themHatTroi(KieuHatTroi.LINH_KHI, 54, 0.6, 0.72, '#ff8a80', '#ff4840', true);
    } else if (k === 'trieu' || !k) {
      net.themHatTroi(KieuHatTroi.LINH_KHI, 56, 0.55, 0.68, '#c8f4ff', '#6cc8f0', true);
    } else {
      net.themHatTroi(KieuHatTroi.LINH_KHI, 52, 0.5, 0.74, '#b8f28c', '#5ce0b8', true);
    }
    return;
  }

  if (game.mode === 'world' && thapRun()) {
    net.themHatTroi(KieuHatTroi.LINH_KHI, 56, 0.55, 0.74, '#d2c4ff', '#ffe9b0', true);
    return;
  }

  // Hang tối / động băng / nơi linh khí dày
  if (darkZone) {
    const col1 = reg === 'tuyet' ? '#9be8ff' : reg === 'viem' ? '#ffb058' : '#7ef2c8';
    const col2 = reg === 'tuyet' ? '#c8a8ff' : reg === 'viem' ? '#ff6228' : '#4ec6ff';
    const mode = reg === 'viem' ? KieuHatTroi.TAN_LUA : KieuHatTroi.LINH_KHI;
    net.themHatTroi(mode, z?.vien ? 68 : 48, 0.55, 0.78, col1, col2, true);
    return;
  }

  // Vấn Kiếp Đài: mưa khi đang độ kiếp, lúc yên thì bụi linh khí nhẹ
  if (onCloud) {
    if (game.kiep && (game.kiep.phase === 'danh' || game.kiep.phase === 'mo')) {
      net.themHatTroi(KieuHatTroi.MUA, 140, 0.75, 0.62, '#c8dcff', '#8ea8e8', false);
    } else {
      net.themHatTroi(KieuHatTroi.LINH_KHI, 38, 0.45, 0.55, '#d4e8ff', '#ffe9b0', true);
    }
    return;
  }

  // Hạt đặc trưng theo vùng ngoài trời
  const nhaiStorm = game.mode === 'world' && zId === 'bt_nhai';
  if (r.pk === 'snow') {
    const blizzard = !troiTat && s && s.tiet.k === 'tuyet' && s.k > 0.46;
    const count = nhaiStorm ? 260 : blizzard ? Math.round(160 + 180 * s.k) : s && s.k < 0.1 ? 64 : 135;
    const str = nhaiStorm ? 0.94 : blizzard ? kep(s.k, 0.55, 1) : 0.34;
    net.themHatTroi(KieuHatTroi.TUYET, count, str, blizzard || nhaiStorm ? 0.9 : 0.78, '#ffffff', '#cde6f8', false);
  } else if (r.pk === 'ember') {
    net.themHatTroi(KieuHatTroi.TAN_LUA, 88, 0.68, 0.88, '#ffd47c', '#ff6420', true);
  } else if (r.pk === 'petal') {
    net.themHatTroi(KieuHatTroi.HOA_LA, 78, 0.48, 0.86, '#ffc0d4', '#ffe6ee', false);
  } else if (r.pk === 'leaf') {
    const isFlower = zId === 'un_hoa' || zId === 'un_vien';
    net.themHatTroi(
      KieuHatTroi.HOA_LA,
      isFlower ? 86 : 64,
      0.44,
      0.84,
      isFlower ? '#ff8aa8' : '#b8e06c',
      isFlower ? '#ffc4d4' : '#74b856',
      false,
    );
  }

  // Thời tiết phủ trên vùng (mưa, gió cát)
  if (!troiTat && s && s.k > 0.04) {
    if (s.tiet.k === 'mua') {
      const cnt = Math.round(130 + 210 * s.k);
      net.themHatTroi(KieuHatTroi.MUA, cnt, s.k, 0.62 + 0.3 * s.k, '#ddf2ff', '#9cc8e8', false);
    } else if (s.tiet.k === 'cat') {
      const cnt = Math.round(100 + 180 * s.k);
      net.themHatTroi(KieuHatTroi.GIO_CAT, cnt, s.k, 0.48 + 0.3 * s.k, '#ffe2ad', '#d69c54', false);
    }
  }

  // Lớp phụ theo giờ: đom đóm ban đêm (trời tạnh), bụi nắng lấp lánh ban ngày
  const rainOrStorm = !troiTat && s && s.k > 0.45;
  if (!rainOrStorm && !troiTat) {
    if (nd > 0.42 && r.pk !== 'ember') {
      const bugAlpha = kep((nd - 0.38) * 1.45, 0, 1) * (reg === 'truc' ? 0.96 : 0.56);
      const bugCount = reg === 'truc' ? 66 : 30;
      net.themHatTroi(KieuHatTroi.DOM_DOM, bugCount, 0.52, bugAlpha, '#eeff94', '#8ee868', true);
    } else if (nd < 0.35 && r.pk !== 'snow' && r.pk !== 'ember') {
      const dustA = kep((0.4 - nd) * 1.7, 0, 0.72);
      net.themHatTroi(KieuHatTroi.BUI_NANG, 52, 0.42, dustA, '#fff6d0', '#ffd88a', true);
    }
  }
}

/** Vẽ đèn đá, đèn lồng đung đưa, lửa trại có ngọn lửa shader + tàn lửa + khói mềm, tinh thạch và nấm sáng */
export function veDenVatNet(
  q: { f: string; x: number; y: number; fx?: boolean; l?: number; dyn?: boolean },
  lx: number,
  gh: number,
  gr: number,
  ga: number,
  lcol: number,
  nd: number,
  snowWorld: boolean,
  rt: number,
  wind: number,
  still: boolean,
): void {
  const phase = q.x * 0.07 + q.y * 0.05;
  const nightBoost = snowWorld ? 0.58 + 0.72 * nd : 0.72 + 0.92 * nd;

  if (q.f === 'p/vcamp') {
    // Lửa trại: quầng HDR ấm, ngọn lửa shader cao vừa phải, khói mềm và tàn lửa bay lên
    net.denLua(KieuDenLua.DEN, lx, q.y, gh, gr * 1.5, gr * 1.4, phase, 1.0 * nightBoost, 0.55, lcol, ga * 0.98);
    net.denLua(KieuDenLua.LUA_TRAI, lx, q.y, gh + 2, 12, 15, phase, 1.08 * nightBoost, still ? 0 : wind, 0xff9a38, 0.96);
    if (!still) {
      for (let s = 0; s < 2; s++) {
        const cyc = (rt * 0.34 + s * 0.5 + (phase % 1)) % 1;
        const drift = wind * cyc * 14 + Math.sin(rt * 1.6 + s * 2.5 + phase) * 2.8;
        net.denLua(
          KieuDenLua.KHOI_BEP,
          lx + drift * 0.6,
          q.y,
          gh + 14 + cyc * 24,
          7 + cyc * 9,
          6 + cyc * 8,
          phase + s * 2.1,
          0.7,
          cyc,
          0xd8e0e8,
          Math.sin(cyc * Math.PI) * 0.24,
        );
      }
      if (Math.floor(rt * 7 + phase) !== Math.floor((rt - 0.016) * 7 + phase)) {
        net.hat({
          x: lx + Math.sin(rt * 4 + phase) * 3,
          y: q.y,
          z: gh + 6,
          el: '#ffb850',
          soLuong: 1,
          tocDo: 22,
          co: 2.8,
          doi: 0.85,
          bayLen: 52,
          trongLuc: -18,
          alpha: 0.85,
        });
      }
    }
    return;
  }

  // Đèn lồng: đung đưa ánh theo gió; đèn đá/tinh thạch/nấm: quầng HDR nhiều tầng + tia 4 cánh rất mảnh
  const isLantern = q.f === 'p/vlantern';
  const swayX = isLantern && !still ? Math.sin(rt * 2.2 + phase) * (1.8 + wind * 2.2) : 0;
  const starRay = q.l === 2 ? 0.95 : q.l === 3 ? 0.42 : isLantern ? 0.85 : 0.75;
  const radScale = q.l === 2 ? 1.45 : q.l === 3 ? 1.28 : isLantern ? 1.55 : 1.48;
  net.denLua(
    KieuDenLua.DEN,
    lx + swayX,
    q.y,
    gh,
    gr * radScale,
    gr * radScale,
    phase,
    nightBoost * (q.l === 2 ? 1.05 : 0.92),
    starRay,
    lcol,
    kep(ga * 1.05, 0.14, 0.86),
  );
}

/** Khói bếp mềm từ ống khói nóc nhà (thay 3 ô vuông SMOKE_OPT) */
export function veKhoiBepNet(q: { x: number; y: number }, rt: number, wind: number): void {
  const basePh = (q.x * 0.017 + q.y * 0.011) % 1;
  for (let s = 0; s < 3; s++) {
    const cyc = (rt * 0.22 + s * 0.333 + basePh + 1) % 1;
    const rise = 66 + cyc * 38;
    const drift = Math.sin(rt * 1.2 + s * 2.1 + q.x) * 3.5 + cyc * (8 + wind * 14);
    net.denLua(
      KieuDenLua.KHOI_BEP,
      q.x + 12 + drift * 0.65,
      q.y,
      rise,
      9 + cyc * 12,
      8 + cyc * 11,
      s * 2.3 + q.x * 0.04,
      0.8,
      cyc,
      0xe6eff6,
      Math.sin(cyc * Math.PI) * 0.34,
    );
  }
}
