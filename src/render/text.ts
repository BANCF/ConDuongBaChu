// Chữ nổi, vẽ ở độ phân giải thật của màn hình để dễ đọc.
import { $ } from '../core/env';
import { foeClass, foeDisplayName, headHeight } from '../core/foes';
import { foeTag } from '../core/loot';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { GIO_CAO, gioCao } from '../core/cot-gio';
import { dongDao, hieuCua } from '../core/dong-dao';
import { heroTitle, shownNt, type HieuVe } from '../core/ngoai-trang';
import { npcHere } from '../core/packs';
import { MAX_SO, type SoNoi } from '../core/so-sat-thuong';
import { game, heroName, trongVan } from '../core/state';
import { getZone, world } from '../core/world';
import { BIEN_DI } from '../data/linh-trieu';
import { NGUOI_CAO } from '../data/nguoi-net';
import { NPCS } from '../data/the-gioi/nguoi';
import { TO_MAU } from '../data/to-doi';
import { getNpcLivePosition } from './dan-lang';
import { MAU_GUC, doiTheoPhien, drawMuiTen, thanhMau } from './dong-doi';
import { beastTall } from './hero-pose';
import { coSo, heTen, manNho } from './co-chu';
import { khoHieu, veHieu } from './khung-hieu';
import { cuoiCao } from './thu-cuoi';
import { drawFoeBarsAndMarks, drawQuestMarkerHiRes } from './quai-thanh';
import { biaNames } from './thap';
import { UNIT, cam, dpr, toPxX, toPxY, zoom } from './view';
import { placeFoeLabel, placeLabel, type LabelBox } from './xep-ten';
import type { Foe, Point } from '../types';

export const NPC_NAME_RANGE = 160;

// chữ nổi vẽ ở độ phân giải thật để dễ đọc
export let textCanvas: HTMLCanvasElement | null = null;

export let textCtx: CanvasRenderingContext2D | null = null;

export const initText = () => {
  textCanvas = $('#tx');
  textCtx = textCanvas.getContext('2d');
};

/** Chỗ đã có chữ trong khung hình này */
let taken: LabelBox[] = [];
const widths = new Map<string, number>();

/** Bề rộng chữ, nhớ lại vì mỗi khung hình đều hỏi; phông tải xong thì đo lại */
function widthOf(text: string, font: string): number {
  const key = `${document.fonts?.status ?? ''}${font}${text}`;
  let w = widths.get(key);
  if (w === undefined) {
    if (widths.size > 400) {
      widths.clear();
    }
    w = textCtx.measureText(text).width;
    widths.set(key, w);
  }
  return w;
}

interface NameStyle {
  color: string;
  size?: number;
  weight?: number;
  alpha?: number;
  /** được nhích lên mấy dòng khi vướng chữ khác */
  lift?: number;
}

/** Vẽ một dòng tên phía trên một chỗ trong khu. Vướng tên đã vẽ trước thì nhích lên hoặc thôi. */
function drawName(text: string, wx: number, wy: number, o: NameStyle) {
  const size = Math.round((o.size ?? 14) * dpr * heTen());
  textCtx.font = `${o.weight ?? 700} ${size}px "Be Vietnam Pro",system-ui,sans-serif`;
  const x = (toPxX(wx) - cam.sx) * zoom;
  const y = (toPxY(wy) - cam.sy) * zoom;
  const at = placeLabel(taken, { x, y, w: widthOf(text, textCtx.font), h: size }, o.lift);
  if (!at) {
    return;
  }
  textCtx.globalAlpha = o.alpha ?? 0.96;
  textCtx.strokeText(text, at.x, at.y);
  textCtx.fillStyle = o.color;
  textCtx.fillText(text, at.x, at.y);
}

/** Vẽ tên quái tránh tên khác và khung thân nhân vật; trả về vị trí thực vẽ hoặc null nếu ẩn (T122) */
function drawFoeLabel(
  text: string,
  wx: number,
  wy: number,
  footY: number,
  heroBox: LabelBox | null,
  o: NameStyle,
): LabelBox | null {
  const size = Math.round((o.size ?? 13) * dpr * heTen());
  textCtx.font = `${o.weight ?? 600} ${size}px "Be Vietnam Pro",system-ui,sans-serif`;
  const x = (toPxX(wx) - cam.sx) * zoom;
  const y = (toPxY(wy) - cam.sy) * zoom;
  const belowY = (toPxY(footY) - cam.sy) * zoom + size + 6 * dpr;
  const w = widthOf(text, textCtx.font);
  const at = placeFoeLabel(taken, heroBox, { x, y, w, h: size }, belowY, textCanvas.width, textCanvas.height, 4 * dpr);
  if (!at) {
    return null;
  }
  textCtx.globalAlpha = o.alpha ?? 0.9;
  textCtx.strokeText(text, at.x, at.y);
  textCtx.fillStyle = o.color;
  textCtx.fillText(text, at.x, at.y);
  return at;
}

/** Danh hiệu có khung (T108), vướng chữ khác thì nhích lên một dòng */
function drawHieu(h: HieuVe, wx: number, wy: number, alpha: number) {
  const size = Math.round(13 * dpr * heTen());
  textCtx.font = `700 ${size}px "Be Vietnam Pro",system-ui,sans-serif`;
  const chu = widthOf(h.n, textCtx.font);
  const kho = khoHieu(h, chu, size);
  const x = (toPxX(wx) - cam.sx) * zoom;
  const y = (toPxY(wy) - cam.sy) * zoom;
  // chân biển thấp hơn chân chữ một khoảng, chỗ giữ phải tính cả phần đó
  const duoi = kho ? kho.h - kho.tren - size * 0.35 : 0;
  const at = placeLabel(taken, { x, y, w: kho?.w ?? chu, h: kho ? kho.h * 0.86 : size }, 1);
  if (at) {
    textCtx.globalAlpha = alpha;
    veHieu(textCtx, h, at.x, at.y - duoi * 0.86, chu, size);
  }
}

/** Câu mình vừa nói, và lúc hết (O07A) */
let loiMinh: { chu: string; het: number } | null = null;
export function datLoiMinh(chu: string): void {
  loiMinh = { chu, het: game.t + 4.5 };
}

/** Lời nói trong khung bo tròn trên đầu, có đuôi nhỏ chỉ xuống người nói */
function drawLoi(chu: string, wx: number, wy: number, a: number) {
  const size = Math.round(14 * dpr * heTen());
  textCtx.font = `600 ${size}px "Be Vietnam Pro",system-ui,sans-serif`;
  const w = widthOf(chu, textCtx.font) + 18 * dpr;
  const h = size + 12 * dpr;
  const x = (toPxX(wx) - cam.sx) * zoom;
  const y = (toPxY(wy) - cam.sy) * zoom;
  // người nói ở ngoài màn thì thôi, không để lời dính ở mép
  if (x < 0 || x > textCanvas.width || y < 0 || y > textCanvas.height + 60 * dpr) {
    return;
  }
  const l = clamp(x - w / 2, 4 * dpr, textCanvas.width - w - 4 * dpr);
  textCtx.globalAlpha = a;
  textCtx.fillStyle = '#fff8e6';
  textCtx.beginPath();
  textCtx.roundRect(l, y - h, w, h, 7 * dpr);
  textCtx.moveTo(x - 6 * dpr, y - 1);
  textCtx.lineTo(x, y + 7 * dpr);
  textCtx.lineTo(x + 6 * dpr, y - 1);
  textCtx.fill();
  textCtx.fillStyle = '#2b1a10';
  textCtx.fillText(chu, l + w / 2, y - h + size + 3 * dpr);
  taken.push({ x: l + w / 2, y, w, h });
}

/** Tên nhấc thêm bao nhiêu so với lúc đứng thường: bay theo cột gió, yêu hình, hoặc đội đồ đầu / đeo hào quang trăng (T63) */
const nhac = () => {
  const hao = shownNt('hao');
  const nt = game.p.form > 0 ? 0 : hao === 'hao_trang_long' || hao === 'hao_huyet_nguyet' ? 12 : shownNt('dau') ? 9 : 0;
  return (gioCao() * GIO_CAO + cuoiCao()) / UNIT + beastTall() + nt;
};

/** Tên người chơi khác: xanh nhạt cho khác tên nhân vật phụ; đứng gần thì thêm danh hiệu. Đồng đội tên màu lục, có thanh sinh lực. */
function drawDongDaoTen() {
  const doi = doiTheoPhien();
  for (const o of dongDao()) {
    const g = o.van.game;
    const n = doi.get(o.id);
    if (!o.gan || o.hien <= 0 || (!n && dist(game.p, g.p) > 420)) {
      continue;
    }
    let y = g.p.y - 31 - trongVan(o.van, nhac);
    if (n) {
      thanhMau(textCtx, (toPxX(g.p.x) - cam.sx) * zoom, (toPxY(y) - cam.sy) * zoom, n.guc ? 0 : n.hp, 0.95 * o.hien);
      y -= 2.5;
    }
    const color = n ? (n.guc ? MAU_GUC : TO_MAU) : '#a8d4ff';
    drawName(o.gt.ten, g.p.x, y, { color, alpha: 0.95 * o.hien, lift: n ? 3 : 1 });
    const hieu = dist(game.p, g.p) < 130 ? hieuCua(o) : null;
    if (hieu) {
      drawHieu(hieu, g.p.x, y - 7, o.hien);
    }
    if (o.noi) {
      drawLoi(o.noi.chu, g.p.x, y - (hieu ? 19 : 12), Math.min(1, o.noi.t * 3) * o.hien);
    }
  }
  if (loiMinh && loiMinh.het > game.t && loiMinh.het - game.t < 5) {
    drawLoi(loiMinh.chu, game.p.x, game.p.y - 31 - nhac() - (heroTitle() ? 19 : 12), Math.min(1, (loiMinh.het - game.t) * 3));
  }
}

/** Tên khu hiện giữa màn vài giây lúc vừa vào: giữ chỗ cho nó, tên người bên dưới tạm ẩn */
function reserveBanner() {
  if (!((game.zoneBanner?.t ?? 0) > 0 || (game.zoneNotice?.t ?? 0) > 0)) {
    return;
  }
  const range = document.createRange();
  range.selectNodeContents($('#mid'));
  const r = range.getBoundingClientRect();
  if (r.width) {
    taken.push({ x: (r.left + r.width / 2) * dpr, y: r.bottom * dpr, w: r.width * dpr, h: r.height * dpr });
  }
}

/** Vòng định vị mảnh duy nhất dưới chân nhân vật trên lớp #tx: một nét sáng ấm có viền tối mỏng ôm sát cùng bán kính để nổi trên cả tuyết lẫn hang tối mà không thành hai vòng hay lòe loẹt (T122) */
function drawHeroLocator(ctx: CanvasRenderingContext2D, hx: number, hy: number): void {
  if (game.hideP || game.p.dead || game.mode === 'menu') {
    return;
  }
  const rx = 13 * UNIT * zoom;
  const ry = 7.2 * UNIT * zoom;
  const trongTran = game.fx.length > 0 || game.foes.some((e) => !e.dead && e.aggro);
  // Vẽ đúng một đường elip duy nhất: lớp viền tối bên dưới cho độ tương phản trên tuyết, nét vàng ngà mảnh đè khít lên trên
  ctx.beginPath();
  ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
  ctx.globalAlpha = trongTran ? 0.36 : 0.28;
  ctx.strokeStyle = '#140f1e';
  ctx.lineWidth = Math.max(2.1, 2.3 * dpr);
  ctx.stroke();

  ctx.globalAlpha = trongTran ? 0.72 : 0.54;
  ctx.strokeStyle = '#ffefc0';
  ctx.lineWidth = Math.max(1.0, 1.05 * dpr);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export interface OSoVe {
  s: string;
  x: number;
  y: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  w: number;
  h: number;
  cr: boolean;
  dmg: boolean;
  so: boolean;
}

export interface OTenQuaiVe {
  ten: string;
  x: number;
  y: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  w: number;
  h: number;
  tinhAnh: boolean;
  trum: boolean;
  nham: boolean;
}

/** Bộ đệm tĩnh lưu dữ liệu vẽ thật của khung gần nhất (không tạo rác mỗi khung), phục vụ bài kiểm hình (T122) */
const SO_VE_MAX = 16;
const soVePool: OSoVe[] = Array.from({ length: SO_VE_MAX }, () => ({
  s: '',
  x: 0,
  y: 0,
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  w: 0,
  h: 0,
  cr: false,
  dmg: false,
  so: false,
}));
let soVeDem = 0;

const soBoxes: { l: number; t: number; r: number; b: number }[] = Array.from({ length: SO_VE_MAX }, () => ({
  l: 0,
  t: 0,
  r: 0,
  b: 0,
}));
let soBoxDem = 0;

const tenQuaiPool: OTenQuaiVe[] = Array.from({ length: SO_VE_MAX }, () => ({
  ten: '',
  x: 0,
  y: 0,
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  w: 0,
  h: 0,
  tinhAnh: false,
  trum: false,
  nham: false,
}));
let tenQuaiDem = 0;
const heroFoeBox: LabelBox = { x: 0, y: 0, w: 0, h: 0 };

const thanVe = { left: 0, top: 0, right: 0, bottom: 0, w: 0, h: 0 };

/** Đọc lại hộp chữ và khung thân nhân vật vừa vẽ thật trong khung gần nhất (tính theo CSS px) */
export function duLieuVeText() {
  return {
    than: { ...thanVe },
    so: soVePool.slice(0, soVeDem).map((o) => ({ ...o })),
    tenQuai: tenQuaiPool.slice(0, tenQuaiDem).map((o) => ({ ...o })),
  };
}

export function drawText(dt = 1 / 60, rt = game.t) {
  textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
  textCtx.textAlign = 'center';
  textCtx.lineJoin = 'round';
  soVeDem = 0;
  soBoxDem = 0;
  tenQuaiDem = 0;

  const p = game.p;
  const camX = cam.sx ?? 0;
  const camY = cam.sy ?? 0;
  const hx = (toPxX(p.x) - camX) * zoom;
  const hy = (toPxY(p.y) - camY) * zoom;
  const castLift = p.castT > 0 && !p.dead && p.flash <= 0 && p.form <= 0 ? 2.5 + Math.sin(game.t * 6) * 0.8 : 0;
  const liftPx = (gioCao() * GIO_CAO + cuoiCao() + castLift) * zoom;
  const bodyH = (p.form > 0 ? NGUOI_CAO + beastTall() * UNIT : NGUOI_CAO) * zoom;
  const bodyW = (p.form > 0 ? 44 : 28) * zoom;
  const hLeft = hx - bodyW * 0.5;
  const hRight = hx + bodyW * 0.5;
  const hTop = hy - liftPx - bodyH;
  const hBottom = hy - liftPx;
  thanVe.left = hLeft / dpr;
  thanVe.top = hTop / dpr;
  thanVe.right = hRight / dpr;
  thanVe.bottom = hBottom / dpr;
  thanVe.w = bodyW / dpr;
  thanVe.h = bodyH / dpr;

  if (game.mode !== 'menu') {
    drawHeroLocator(textCtx, hx, hy);
    drawFoeBarsAndMarks(textCtx, textCanvas.width, textCanvas.height, dt, rt);
  }
  let heroLabelTop = hTop - 8 * dpr;
  if (game.mode === 'world' && world.zone) {
    taken = [];
    textCtx.lineWidth = 4 * dpr * heTen();
    textCtx.strokeStyle = '#140f1e';
    reserveBanner();
    // Tên màu vàng trên đầu nhân vật có tên khi người chơi đứng trong 160 đơn vị (docs/30), gần trước xa sau
    const near = (world.zone.npcs ?? [])
      .filter(npcHere)
      .map((npc) => ({ npc, pos: getNpcLivePosition(npc) }))
      .filter((n) => dist(game.p, n.pos) <= NPC_NAME_RANGE)
      .sort((a, b) => dist(game.p, a.pos) - dist(game.p, b.pos));
    for (const { npc, pos } of near) {
      drawName(npc.name ?? NPCS[npc.id]?.name ?? npc.id, pos.x, pos.y - 31, { color: '#ffd84a' });
    }
    for (const g of world.zone.gates) {
      // đứng ngay dưới cổng đá thì tên cổng đè tên người, bỏ đi
      if (dist(game.p, g) > 240 || (g.need?.kiep && dist(game.p, g) < 26)) {
        continue;
      }
      const dest = getZone(g.to);
      if (!dest) {
        continue;
      }
      // trong bí cảnh: cửa ra ghi rõ là bỏ cuộc, đặt dưới chân để không đè tên nhân vật (T28)
      const inSecret = !!world.zone.instance;
      const label = world.zone.kiep
        ? 'Xuống núi'
        : world.zone.thap
          ? 'Rời tháp'
          : inSecret
            ? 'Cửa ra (bỏ cuộc)'
            : `→ ${dest.name}`;
      drawName(label, g.x, g.y + (inSecret ? 22 : -26), { color: '#dff7ff', alpha: 0.92 });
    }
    for (const b of biaNames()) {
      drawName(b.n, b.x, b.y, { color: b.c });
    }
    for (const pr of world.zone.props) {
      if (pr.f === 'p/vsign' && dist(game.p, pr) <= 120) {
        drawName('Biển chỉ đường', pr.x, pr.y - 26, { color: '#f3ead8', alpha: 0.9 });
      }
    }
    // Dấu chấm than / chấm hỏi nét cao trên đầu người đang có việc cho mình (nảy nhẹ, quầng vàng)
    for (const m of game.markers ?? []) {
      if (m.kind !== 'quest') {
        continue;
      }
      drawQuestMarkerHiRes(textCtx, m.x, m.y, m.chu ?? '!', rt);
    }
    // Đạo hiệu của mình: đứng sát ai thì nhường chỗ cho tên người đó
    if (heroName && !game.over) {
      const truocHero = taken.length;
      const cao = nhac();
      drawName(heroName, game.p.x, game.p.y - 31 - cao, { color: '#ffffff', alpha: 0.92 });
      const title = heroTitle();
      if (title) {
        drawHieu(title, game.p.x, game.p.y - 38 - cao, 0.96);
      }
      for (let j = truocHero; j < taken.length; j++) {
        heroLabelTop = Math.min(heroLabelTop, taken[j].y - taken[j].h - 6 * dpr);
      }
    }
    drawDongDaoTen();
    const tranhHero = !game.hideP && !p.dead;
    if (tranhHero) {
      heroFoeBox.x = hx;
      heroFoeBox.y = hBottom + 3 * dpr;
      heroFoeBox.w = bodyW + 8 * dpr;
      heroFoeBox.h = bodyH + 8 * dpr;
    }
    drawFoeNames(tranhHero ? heroFoeBox : null);
    drawMuiTen(textCtx);
    textCtx.globalAlpha = 1;
  }

  const gon = manNho();
  const tranhThan = game.mode !== 'menu' && !game.hideP && !p.dead;
  const exLeft = hLeft - 6 * dpr;
  const exRight = hRight + 6 * dpr;
  const exTop = hTop - 8 * dpr;
  const exBottom = hBottom + 4 * dpr;
  const arcBaseY = Math.max(24 * dpr, heroLabelTop);
  let soDaVe = 0;

  for (let idx = 0; idx < game.texts.length; idx++) {
    const t = game.texts[idx] as SoNoi;
    const isNum = !!(t.so || t.dmg);
    if (isNum) {
      if (soDaVe >= MAX_SO) {
        continue;
      }
      soDaVe++;
    }
    const k = clamp(t.t / 0.8, 0, 1);
    const slot = (t.cho ??= choSo(t, idx));
    const [ax, ay] = CUNG_SO[slot % CUNG_SO.length];
    const bung = 1 - (1 - clamp(t.t / 0.24, 0, 1)) ** 3;
    const hop = t.cr ? Math.sin(clamp(t.t / 0.28, 0, 1) * Math.PI) * (gon ? 5 * dpr : 9 * zoom) : 0;
    const rise = k * (gon ? 16 * dpr : 20 * zoom);

    let co: number;
    let dam = 800;
    if (gon) {
      if (t.cr) {
        const pop = 1 + 0.12 * clamp(1 - t.t / 0.12, 0, 1);
        co = Math.min(13, coSo(t.z * 1.15) * 0.94 * pop) * dpr;
        dam = 900;
      } else if (isNum) {
        const pop = t.t < 0.08 ? 1.06 : 1;
        co = Math.max(7.2, coSo(t.z) * 0.92) * pop * dpr;
        dam = 700;
      } else {
        co = Math.min(10.5, coSo(t.z)) * dpr;
        dam = 700;
      }
    } else if (t.cr) {
      const pop = 1 + 0.42 * clamp(1 - t.t / 0.14, 0, 1);
      co = coSo(t.z * 1.12) * pop * dpr;
      dam = 900;
    } else if (t.dmg) {
      const pop = t.t < 0.09 ? 1.12 : 1;
      co = coSo(t.z * 0.78) * pop * dpr;
      dam = 700;
    } else {
      const pop = t.t < 0.09 ? 1.18 : 1;
      co = coSo(t.z) * pop * dpr;
      dam = 700;
    }

    const str = String(t.s);
    const lw = gon ? (t.cr ? 2.8 : 1.8) * dpr : (t.cr ? 5.2 : 3.2) * Math.min(1, coSo(1) / 16) * dpr;
    textCtx.font = `${dam} ${Math.round(co)}px "Be Vietnam Pro",system-ui,sans-serif`;
    const tw = widthOf(str, textCtx.font);
    const boxW = tw + lw;
    const boxH = co + lw;

    const rawX = (toPxX(t.x) - camX) * zoom;
    let rawY = (toPxY(t.y) - camY) * zoom;
    // Cụm đánh quanh nhân vật: kéo mốc cung lên trên đầu và đạo hiệu nhân vật để không che người lẫn chữ
    if (tranhThan && Math.abs(rawX - hx) < Math.max(88 * dpr, bodyW * 3.0) && rawY > arcBaseY) {
      rawY = arcBaseY;
    } else {
      rawY -= 8 * dpr;
    }
    const stepX = Math.max(boxW * 0.98, (gon ? 34 : 48) * dpr);
    const stepY = Math.max(boxH * 1.08, (gon ? 12 : 17) * dpr);
    let x = rawX + ax * stepX * bung;
    let y = rawY - ay * stepY * bung - rise - hop;

    // Tách các số nổi đang vẽ cùng khung hình để không đè lên nhau (đụng mép trên thì dạt sang ngang)
    const halfW = boxW * 0.5;
    const minY = boxH + 4 * dpr;
    for (let step = 0; step < 5; step++) {
      let cham = false;
      const bTop = y - boxH;
      const bBot = y + lw * 0.25;
      for (let j = 0; j < soBoxDem; j++) {
        const o = soBoxes[j];
        if (x + halfW > o.l && x - halfW < o.r && bBot > o.t && bTop < o.b) {
          cham = true;
          const upY = o.t - lw * 0.25 - 2 * dpr;
          if (upY >= minY) {
            y = upY;
          } else {
            const phai = o.r + halfW + 3 * dpr;
            const trai = o.l - halfW - 3 * dpr;
            x = phai + halfW <= textCanvas.width - 4 * dpr ? phai : Math.max(halfW + 4 * dpr, trai);
          }
          break;
        }
      }
      if (!cham) {
        break;
      }
    }

    // Bảo đảm số nổi không đè lên khung thân nhân vật
    if (tranhThan) {
      const bTop = y - boxH;
      const bBot = y + lw * 0.25;
      if (x + halfW > exLeft && x - halfW < exRight && bBot > exTop && bTop < exBottom) {
        if (exTop - lw * 0.25 >= boxH + 4 * dpr) {
          y = exTop - lw * 0.25;
        } else {
          const phai = exRight + halfW + 2 * dpr;
          const trai = exLeft - halfW - 2 * dpr;
          x = phai + halfW <= textCanvas.width - 4 * dpr ? phai : Math.max(halfW + 4 * dpr, trai);
        }
      }
    }

    x = clamp(x, halfW + 4 * dpr, Math.max(halfW + 4 * dpr, textCanvas.width - halfW - 4 * dpr));
    y = clamp(y, boxH + 4 * dpr, Math.max(boxH + 4 * dpr, textCanvas.height - 4 * dpr));

    if (soBoxDem < SO_VE_MAX) {
      const sb = soBoxes[soBoxDem++];
      sb.l = x - halfW;
      sb.t = y - boxH;
      sb.r = x + halfW;
      sb.b = y + lw * 0.25;
    }
    if (soVeDem < SO_VE_MAX) {
      const rec = soVePool[soVeDem++];
      rec.s = str;
      rec.x = x / dpr;
      rec.y = y / dpr;
      rec.left = (x - halfW) / dpr;
      rec.top = (y - boxH) / dpr;
      rec.right = (x + halfW) / dpr;
      rec.bottom = (y + lw * 0.25) / dpr;
      rec.w = boxW / dpr;
      rec.h = boxH / dpr;
      rec.cr = !!t.cr;
      rec.dmg = !!t.dmg;
      rec.so = isNum;
    }

    textCtx.globalAlpha = 1 - k ** 3;
    textCtx.lineWidth = lw;
    textCtx.strokeStyle = t.cr ? '#3a0d02' : '#140f1e';
    textCtx.strokeText(str, x, y);
    if (t.cr) {
      const l = textCtx.createLinearGradient(0, y - co * 0.94, 0, y);
      l.addColorStop(0.1, '#fffbe0');
      l.addColorStop(1, t.c);
      textCtx.fillStyle = l;
    } else {
      textCtx.fillStyle = t.c;
    }
    textCtx.fillText(str, x, y);
  }
  textCtx.globalAlpha = 1;
}

/** 6 ô xếp cung lên phía trên đầu trận đánh: [hệ số ngang, hệ số nhấc lên], không bao giờ tụt xuống thân người và quái */
const CUNG_SO: readonly [number, number][] = [
  [0, 0],
  [-1.02, 0.36],
  [1.02, 0.36],
  [0, 1.12],
  [-1.5, 1.18],
  [1.5, 1.18],
];

/** Chỗ trống đầu tiên trên cung 6 ô (dùng mặt nạ bit, không tạo Set mỗi khung hình) */
function choSo(t: SoNoi, idx: number): number {
  let ban = 0;
  for (let i = 0; i < game.texts.length; i++) {
    const o = game.texts[i] as SoNoi;
    if (o !== t && o.cho !== undefined && o.t < 0.5 && Math.abs(o.x - t.x) < 120 && Math.abs(o.y - t.y) < 90) {
      ban |= 1 << (o.cho % CUNG_SO.length);
    }
  }
  for (let i = 0; i < CUNG_SO.length; i++) {
    if (!(ban & (1 << i))) {
      return i;
    }
  }
  return idx % CUNG_SO.length;
}

/** Chọn một con quái thường mà nhân vật đang nhắm tới trên điện thoại (ưu tiên hướng ngắm và khoảng cách, có giữ trễ chống nhảy) */
export function chonQuaiDangNham(p: Point & { aim: number }, foes: readonly Foe[], cu: Foe | null, tam = 165): Foe | null {
  let chon: Foe | null = null;
  let diemTot = Infinity;
  for (let i = 0; i < foes.length; i++) {
    const e = foes[i];
    if (e.dead || e.k === 'coc' || e.k === 'boss' || e.born > 0 || foeClass(e) !== 'thuong') {
      continue;
    }
    if (!e.aggro && e.hp >= e.max) {
      continue;
    }
    const d = dist(p, e);
    if (d - e.r > tam) {
      continue;
    }
    const diem = d + angleDiff(p.aim, angleTo(p, e)) * 28 - (e === cu ? 22 : 0);
    if (diem < diemTot) {
      diemTot = diem;
      chon = e;
    }
  }
  return chon;
}

/** Những con quái mang tên ở khung trước (máy tính) và con đang nhắm (điện thoại) */
let daGhi = new Set<Foe>();
let quaiNhamCu: Foe | null = null;

/**
 * Tên và cảnh giới trên đầu quái:
 * - Máy tính: giữ nguyên như cũ (tinh anh luôn hiện, mỗi loại bầy thường ghi một con gần nhất).
 * - Điện thoại (T122): chỉ hiện con đang nhắm, tinh anh và trùm; bầy thường chỉ còn thanh máu mảnh.
 */
function drawFoeNames(heroBox: LabelBox | null) {
  const gon = manNho();
  const mucTieu = gon ? (quaiNhamCu = chonQuaiDangNham(game.p, game.foes, quaiNhamCu)) : null;
  const rank = (e: Foe) => (foeClass(e) === 'tinhAnh' ? 0 : e === mucTieu ? 1 : 2);
  // con đang mang tên được ưu tiên thêm một quãng, kẻo tên nhảy qua nhảy lại giữa hai con đứng ngang nhau
  const xa = (e: Foe) => dist(game.p, e) - (daGhi.has(e) ? 34 : 0);
  const foes = game.foes
    .filter((e) => !e.dead && e.k !== 'coc' && e.born <= 0)
    .sort((a, b) => rank(a) - rank(b) || xa(a) - xa(b));
  const named = new Set<string>();
  const ghi = new Set<Foe>();
  for (const e of foes) {
    const extraMarkH = (e.sk && e.sk.n > 0 ? 7 : 0) + (e.mark ? 10 : 0);
    if (e.loai === 'bach_ho' && (e.pillarStun ?? 0) > 0) {
      drawName('Choáng', e.x, e.y - headHeight(e) - 18 - extraMarkH, {
        color: '#ffe07a',
        size: 18,
        weight: 800,
        alpha: 0.98,
        lift: 1,
      });
      continue;
    }
    const isBoss = e.k === 'boss';
    const isElite = foeClass(e) === 'tinhAnh';
    if (isBoss) {
      // Trùm thế giới đã có biển tên #boss lớn trên đỉnh màn hình, chỉ giữ thanh máu mảnh phía trên đỉnh đầu để không che mặt trùm
      continue;
    }
    if (gon) {
      if (!isElite && e !== mucTieu) {
        continue;
      }
      if (isElite && dist(game.p, e) > 220) {
        continue;
      }
    } else {
      if ((!isElite && e.hp >= e.max && !e.aggro) || dist(game.p, e) > (isElite ? 220 : 140)) {
        continue;
      }
    }
    const name = foeDisplayName(e);
    if (!gon && !isElite && named.has(name)) {
      continue;
    }
    named.add(name);
    ghi.add(e);
    const tag = foeTag(e);
    const barGap = e.hp < e.max || isElite || gon ? 14 : 8;
    // Giữ cảnh giới cho cả con đang nhắm trên điện thoại để người chơi biết mạnh hay yếu hơn mình (T122, ten-noi.spec.ts)
    const hienTen = game.mode === 'world' && !e.bien ? `${name} · ${tag.realm}` : name;
    const wy = e.y - headHeight(e) - barGap - extraMarkH;
    const at = drawFoeLabel(hienTen, e.x, wy, e.y, heroBox, {
      color: e.bien ? BIEN_DI[e.bien.id].c : tag.color,
      size: isElite ? 14 : 13,
      weight: isElite ? 800 : 600,
      alpha: isElite ? 0.96 : 0.9,
    });
    if (at && tenQuaiDem < SO_VE_MAX) {
      const rec = tenQuaiPool[tenQuaiDem++];
      rec.ten = hienTen;
      rec.x = at.x / dpr;
      rec.y = at.y / dpr;
      rec.left = (at.x - at.w * 0.5) / dpr;
      rec.top = (at.y - at.h) / dpr;
      rec.right = (at.x + at.w * 0.5) / dpr;
      rec.bottom = at.y / dpr;
      rec.w = at.w / dpr;
      rec.h = at.h / dpr;
      rec.tinhAnh = isElite;
      rec.trum = false;
      rec.nham = e === mucTieu;
    }
  }
  daGhi = ghi;
}
