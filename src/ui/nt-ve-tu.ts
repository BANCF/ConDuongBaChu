// Vẽ sân khấu và thẻ xem trước trong tủ ngoại trang bằng Canvas 2D dùng chung lopNt và ntSprite với game (T63, docs/69).
import { ATLAS, IMAGES } from '../assets';
import { reducedMotion } from '../core/env';
import { TAU } from '../core/math';
import { heroOutfit, type NtWorn } from '../core/ngoai-hinh';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';
import { NGOAI_TRANG, NT_AO_FX, NT_BO, type NtSlot } from '../data/ngoai-trang';
import { headShoulderOf } from '../render/ngoai-trang';
import { FOOT_X, FOOT_Y } from '../render/ngoai-hinh';
import { mixHex, ntSprite } from '../render/nt-hinh';
import { lopNt, type NtDang, type NtIds, type NtLenh } from '../render/nt-lop';
import { heroFrameCanvas } from '../render/than-nhan-vat';

const STAGE_W = 196;
const STAGE_H = 164;
const CARD_W = 136;
const CARD_H = 104;
const BO_W = 160;
const BO_H = 128;

export interface StageSpec {
  ids: NtIds;
  dir: number;
  chay: boolean;
  boLoeAt: number;
}

/** Nền đêm trăng và núi vẽ một lần để ánh sáng cộng màu trong tủ nổi rõ */
let nightBg: HTMLCanvasElement | null = null;

function getNightBg(): HTMLCanvasElement {
  if (nightBg) {
    return nightBg;
  }
  const c = document.createElement('canvas');
  c.width = STAGE_W;
  c.height = STAGE_H;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  // bầu trời đêm chuyển bậc màu rõ kiểu pixel art
  const bands = ['#0a0f1f', '#0e162c', '#131d38', '#192646', '#1e2c4e'];
  const bh = Math.ceil(STAGE_H / bands.length);
  bands.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(0, i * bh, STAGE_W, bh);
  });
  // sao nhỏ rải trên trời đêm
  let seed = 37;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) {
    const sx = Math.floor(rnd() * STAGE_W);
    const sy = Math.floor(rnd() * (STAGE_H * 0.52));
    g.fillStyle = i % 3 === 0 ? '#fff4cc' : '#b8d4ff';
    g.fillRect(sx, sy, 1, 1);
  }
  // vầng trăng dịu sau núi (đủ sáng để có không khí, không chói đè hiệu ứng)
  const mx = Math.floor(STAGE_W * 0.76);
  const my = Math.floor(STAGE_H * 0.24);
  for (let y = -16; y <= 16; y++) {
    for (let x = -16; x <= 16; x++) {
      const d = Math.hypot(x, y);
      if (d < 14) {
        g.fillStyle = d < 11.5 ? '#e8dfb8' : '#b8ad86';
        g.fillRect(mx + x, my + y, 1, 1);
      } else if (d < 16 && (x + y) % 2 === 0) {
        g.fillStyle = '#38466a';
        g.fillRect(mx + x, my + y, 1, 1);
      }
    }
  }
  // hai lớp núi sẫm
  const layer = (base: number, amp: number, c1: string, c2: string, k: number) => {
    for (let x = 0; x < STAGE_W; x++) {
      const top = base - amp * (Math.abs(Math.sin(x * 0.036 * k + k)) * 0.65 + Math.abs(Math.sin(x * 0.088 * k + 1.8)) * 0.35);
      const y0 = Math.floor(top);
      g.fillStyle = c2;
      g.fillRect(x, y0, 1, 2);
      g.fillStyle = c1;
      g.fillRect(x, y0 + 2, 1, STAGE_H - y0 - 2);
    }
  };
  layer(STAGE_H * 0.68, 28, '#161e34', '#273456', 1.0);
  layer(STAGE_H * 0.79, 22, '#0f1424', '#1d2742', 1.45);
  // bệ đá tròn dưới chân nhân vật
  const cx = Math.floor(STAGE_W / 2);
  const cy = STAGE_H - 22;
  for (let y = -11; y <= 11; y++) {
    for (let x = -54; x <= 54; x++) {
      const d = Math.hypot(x / 54, y / 11);
      if (d <= 1) {
        g.fillStyle = d > 0.92 ? '#0b0a14' : d > 0.82 ? '#6e573a' : (x + y) % 2 ? '#23283d' : '#2a3048';
        g.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
  nightBg = c;
  return c;
}

/** Đệm tạm dùng để nhuộm màu sprite khi lệnh vẽ có trường mau */
let tintCv: HTMLCanvasElement | null = null;
function tintedRect(src: HTMLCanvasElement, sx: number, sy: number, w: number, h: number, hex: string): HTMLCanvasElement {
  if (!tintCv) {
    tintCv = document.createElement('canvas');
  }
  if (tintCv.width < w || tintCv.height < h) {
    tintCv.width = Math.max(tintCv.width, w);
    tintCv.height = Math.max(tintCv.height, h);
  }
  const g = tintCv.getContext('2d')!;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  g.drawImage(src, sx, sy, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hex;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  return tintCv;
}

function drawCmd(g: CanvasRenderingContext2D, c: NtLenh, footX: number, footY: number): void {
  // Hỗ trợ hình thuộc atlas (ví dụ ro/kim/dau0 cho Song Long) giống cách giao diện cắt biểu tượng
  if (c.hinh.includes('/')) {
    const a = ATLAS[c.hinh];
    if (!a || !IMAGES.atlas) {
      return;
    }
    const [ax, ay, aw, ah, pivX, pivY] = a;
    g.save();
    g.globalAlpha = Math.max(0, Math.min(1, c.mo));
    g.globalCompositeOperation = c.sang ? 'lighter' : 'source-over';
    g.translate(Math.round(footX + c.x), Math.round(footY + c.y - c.z));
    if (c.xoay) {
      g.rotate(c.xoay);
    }
    g.scale((c.fx ? -1 : 1) * c.sx, c.sy);
    g.drawImage(IMAGES.atlas, ax, ay, aw, ah, -pivX, -pivY, aw, ah);
    g.restore();
    return;
  }
  const sp = ntSprite(c.hinh);
  if (!sp) {
    return;
  }
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, c.mo));
  g.globalCompositeOperation = c.sang ? 'lighter' : 'source-over';
  g.translate(Math.round(footX + c.x), Math.round(footY + c.y - c.z));
  if (c.xoay) {
    g.rotate(c.xoay);
  }
  g.scale((c.fx ? -1 : 1) * c.sx, c.sy);
  if (c.mau) {
    const t = tintedRect(sp.canvas, sp.sx, sp.sy, sp.w, sp.h, c.mau);
    g.drawImage(t, 0, 0, sp.w, sp.h, -sp.px, -sp.py, sp.w, sp.h);
  } else {
    g.drawImage(sp.canvas, sp.sx, sp.sy, sp.w, sp.h, -sp.px, -sp.py, sp.w, sp.h);
  }
  g.restore();
}

const DRESS: NtSlot[] = ['ao', 'dau', 'lung'];

function dressOf(ids: NtIds, bare = false): NtWorn {
  const out: NtWorn = bare ? { ao: null, dau: null, lung: null } : {};
  for (const s of DRESS) {
    if (ids[s]) {
      out[s] = ids[s];
    }
  }
  return out;
}

function paintScene(
  cv: HTMLCanvasElement,
  ids: NtIds,
  t: number,
  opts: {
    w: number;
    h: number;
    footY: number;
    dir: number;
    chay: boolean;
    bg: 'stage' | 'card';
    scale: number;
    bare?: boolean;
    boLoe?: number;
  },
): void {
  if (cv.width !== opts.w || cv.height !== opts.h) {
    cv.width = opts.w;
    cv.height = opts.h;
  }
  const g = cv.getContext('2d');
  if (!g) {
    return;
  }
  g.imageSmoothingEnabled = false;
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  if (opts.bg === 'stage') {
    g.drawImage(getNightBg(), 0, 0);
  } else {
    g.fillStyle = '#15192b';
    g.fillRect(0, 0, opts.w, opts.h);
    // ánh nền nhẹ phía dưới để hình nổi
    g.fillStyle = '#1e253e';
    g.fillRect(0, opts.h - 28, opts.w, 28);
  }

  const T = reducedMotion ? 0 : t;
  const r = opts.dir === 3 ? 1 : opts.dir;
  const fx = opts.dir === 3;
  const frameIdx = opts.chay && !reducedMotion ? 1 + (Math.floor(T * 10) % 4) : 0;
  const hold = opts.bg === 'stage' && heldWeapon() !== 'tay' ? game.p.weaponIdx + 1 : 0;
  const outfit = heroOutfit(dressOf(ids, opts.bare));
  const fr = heroFrameCanvas(outfit, hold, r, frameIdx);
  const pos = headShoulderOf(r, frameIdx);
  const dang: NtDang = {
    r,
    fx,
    trang: opts.chay ? 'chay' : 'dung',
    dauX: pos.dauX,
    dauZ: pos.dauZ,
    vaiX: pos.vaiX,
    vaiZ: pos.vaiZ,
    tinh: reducedMotion,
    boLoe: opts.boLoe,
  };
  const cmds = lopNt(ids, T, dang);

  g.save();
  const cx = opts.w / 2;
  g.translate(cx, opts.footY);
  if (opts.scale !== 1) {
    g.scale(opts.scale, opts.scale);
  }

  // 1. Lớp dưới đất (trận pháp, vết chân)
  for (const c of cmds) {
    if (c.sau === 'dat') {
      drawCmd(g, c, 0, 0);
    }
  }
  // 2. Bóng dưới chân
  g.fillStyle = 'rgba(6, 6, 14, 0.45)';
  g.beginPath();
  g.ellipse(0, 0, 14, 5, 0, 0, TAU);
  g.fill();
  // 3. Lớp sau người (cánh, hào quang sau, cột sáng bộ)
  for (const c of cmds) {
    if (c.sau === true) {
      drawCmd(g, c, 0, 0);
    }
  }
  // 4. Viền sáng áo quý (từ bậc 2 trở lên)
  const aoFx = ids.ao ? NT_AO_FX[ids.ao] : undefined;
  if (fr && aoFx) {
    const u = 0.5 + 0.5 * Math.sin((T * TAU) / 1.6);
    const col = mixHex(aoFx.vien[0], aoFx.vien[1], u);
    const rimT = tintedRect(fr.rim, 0, 0, fr.rim.width, fr.rim.height, col);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.58 + 0.24 * u;
    if (fx) {
      g.scale(-1, 1);
    }
    g.drawImage(rimT, 0, 0, fr.rim.width, fr.rim.height, -FOOT_X, -FOOT_Y, fr.rim.width, fr.rim.height);
    g.restore();
  }
  // 5. Nhân vật
  if (fr) {
    g.save();
    if (fx) {
      g.scale(-1, 1);
    }
    g.drawImage(fr.body, -FOOT_X, -FOOT_Y);
    g.restore();
  }
  // 6. Lớp trước người (cánh khi nhìn sau, đồ đầu, đốt rồng trước, đốm)
  for (const c of cmds) {
    if (c.sau === false) {
      drawCmd(g, c, 0, 0);
    }
  }
  g.restore();
}

// ===== Quản lý vòng lặp vẽ trực tiếp cho sân khấu và thẻ đang trỏ chuột =====

let stageSpec: StageSpec | null = null;
let rafId = 0;
let hoveredKey = '';
let listenersReady = false;

function paintCard(cv: HTMLCanvasElement, t: number): void {
  const id = cv.dataset.ntId;
  const boId = cv.dataset.ntBo;
  if (boId) {
    const bo = NT_BO.find((b) => b.id === boId);
    if (!bo) {
      return;
    }
    const ids: NtIds = {};
    for (const m of bo.mon) {
      ids[NGOAI_TRANG[m].o] = m;
    }
    paintScene(cv, ids, t, { w: BO_W, h: BO_H, footY: BO_H - 20, dir: 0, chay: false, bg: 'card', scale: 0.92, bare: true });
    return;
  }
  if (!id || !NGOAI_TRANG[id]) {
    return;
  }
  const d = NGOAI_TRANG[id];
  const ids: NtIds = { [d.o]: id };
  const dir = d.o === 'lung' ? 2 : 0;
  const scale = d.o === 'dau' ? 1.55 : d.o === 'ao' ? 1.32 : d.o === 'buoc' ? 1.08 : 0.86;
  const footY = d.o === 'dau' ? CARD_H + 14 : d.o === 'ao' ? CARD_H - 12 : d.o === 'buoc' ? CARD_H - 22 : CARD_H - 16;
  paintScene(cv, ids, t, {
    w: CARD_W,
    h: CARD_H,
    footY,
    dir,
    chay: d.o === 'buoc',
    bg: 'card',
    scale,
    bare: true,
  });
}

function attachHover(): void {
  if (listenersReady) {
    return;
  }
  const book = document.getElementById('book');
  if (!book) {
    return;
  }
  listenersReady = true;
  book.addEventListener('pointerover', (e) => {
    const el = (e.target as HTMLElement).closest?.('[data-nt-card]') as HTMLElement | null;
    hoveredKey = el?.dataset.ntCard ?? '';
  });
  book.addEventListener('pointerleave', () => {
    hoveredKey = '';
  });
}

function tick(): void {
  rafId = 0;
  const stageCv = document.querySelector<HTMLCanvasElement>('#book .nt-san canvas.nt-hinh');
  if (!stageCv || !stageSpec) {
    return;
  }
  const nowS = performance.now() / 1000;
  const boLoe = stageSpec.boLoeAt > 0 ? nowS - stageSpec.boLoeAt : undefined;
  paintScene(stageCv, stageSpec.ids, nowS, {
    w: STAGE_W,
    h: STAGE_H,
    footY: STAGE_H - 22,
    dir: stageSpec.dir,
    chay: stageSpec.chay,
    bg: 'stage',
    scale: 1,
    boLoe,
  });
  // chỉ vẽ động thẻ đang trỏ chuột để nhẹ máy
  if (hoveredKey && !reducedMotion) {
    const hCv = document.querySelector<HTMLCanvasElement>(`#book [data-nt-card="${CSS.escape(hoveredKey)}"] canvas.nt-o-cv`);
    if (hCv) {
      paintCard(hCv, nowS);
    }
  }
  if (!reducedMotion) {
    rafId = requestAnimationFrame(tick);
  }
}

/** Gọi sau mỗi lần tủ ngoại trang dựng HTML: vẽ tĩnh toàn bộ thẻ 1 lần và bật vòng lặp cho sân khấu */
export function syncWardrobeCanvas(spec: StageSpec): void {
  stageSpec = spec;
  attachHover();
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  requestAnimationFrame(() => {
    const cards = document.querySelectorAll<HTMLCanvasElement>('#book canvas.nt-o-cv');
    // khung tiêu biểu ở t = 0.6s để cánh hơi mở và đốm đẹp nhất
    for (const cv of cards) {
      paintCard(cv, 0.6);
    }
    tick();
  });
}
