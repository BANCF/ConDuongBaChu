// Chữ nổi, vẽ ở độ phân giải thật của màn hình để dễ đọc.
import { $ } from '../core/env';
import { foeClass, foeDisplayName, headHeight } from '../core/foes';
import { foeTag } from '../core/loot';
import { clamp, dist } from '../core/math';
import { GIO_CAO, gioCao } from '../core/cot-gio';
import { dongDao, hieuCua } from '../core/dong-dao';
import { heroTitle, shownNt, type HieuVe } from '../core/ngoai-trang';
import { npcHere } from '../core/packs';
import { game, heroName, trongVan } from '../core/state';
import { getZone, world } from '../core/world';
import { BIEN_DI } from '../data/linh-trieu';
import { NPCS } from '../data/the-gioi/nguoi';
import { TO_MAU } from '../data/to-doi';
import { getNpcLivePosition } from './dan-lang';
import { MAU_GUC, doiTheoPhien, drawMuiTen, thanhMau } from './dong-doi';
import { beastTall } from './hero-pose';
import { coSo, heTen } from './co-chu';
import { khoHieu, veHieu } from './khung-hieu';
import { cuoiCao } from './thu-cuoi';
import { drawFoeBarsAndMarks, drawQuestMarkerHiRes } from './quai-thanh';
import { biaNames } from './thap';
import { UNIT, cam, dpr, toPxX, toPxY, zoom } from './view';
import { placeLabel, type LabelBox } from './xep-ten';
import type { Foe } from '../types';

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

export function drawText(dt = 1 / 60, rt = game.t) {
  textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
  textCtx.textAlign = 'center';
  textCtx.lineJoin = 'round';
  if (game.mode !== 'menu') {
    drawFoeBarsAndMarks(textCtx, textCanvas.width, textCanvas.height, dt, rt);
  }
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
      const cao = nhac();
      drawName(heroName, game.p.x, game.p.y - 31 - cao, { color: '#ffffff', alpha: 0.92 });
      const title = heroTitle();
      if (title) {
        drawHieu(title, game.p.x, game.p.y - 38 - cao, 0.96);
      }
    }
    drawDongDaoTen();
    drawFoeNames();
    drawMuiTen(textCtx);
    textCtx.globalAlpha = 1;
  }
  for (const t of game.texts) {
    const k = clamp(t.t / 0.8, 0, 1);
    const [lx, ly] = CHO_SO[(t.cho ??= choSo(t))];
    // bung ra nhanh rồi chậm dần
    const bung = 1 - (1 - clamp(t.t / 0.28, 0, 1)) ** 3;
    // bạo kích: phồng to lúc hiện rồi nảy lên một nhịp, viền dày màu nâu đỏ (T23)
    const pop = t.cr ? 1 + 0.7 * clamp(1 - t.t / 0.14, 0, 1) : t.t < 0.09 ? 1.35 : 1;
    const hop = t.cr ? Math.sin(clamp(t.t / 0.3, 0, 1) * Math.PI) * 9 : 0;
    const co = coSo(t.z * (t.cr ? 1.15 : 1)) * pop * dpr;
    const vien = Math.min(1, coSo(1) / 16) * dpr;
    const x = (toPxX(t.x) - cam.sx + lx * bung) * zoom;
    const y = (toPxY(t.y) - cam.sy - k * 22 - hop + ly * bung) * zoom;
    textCtx.font = `800 ${Math.round(co)}px "Be Vietnam Pro",system-ui,sans-serif`;
    textCtx.globalAlpha = 1 - k ** 3;
    textCtx.lineWidth = (t.cr ? 6.5 : 4.5) * vien;
    textCtx.strokeStyle = t.cr ? '#3a0d02' : '#140f1e';
    textCtx.strokeText(t.s, x, y);
    if (t.cr) {
      const l = textCtx.createLinearGradient(0, y - co * 0.94, 0, y);
      l.addColorStop(0.1, '#fffbe0');
      l.addColorStop(1, t.c);
      textCtx.fillStyle = l;
    } else {
      textCtx.fillStyle = t.c;
    }
    textCtx.fillText(t.s, x, y);
  }
  textCtx.globalAlpha = 1;
}

/** Số sát thương dồn một chỗ thì xòe ra như quạt, tính theo điểm ảnh của cảnh (T66) */
const CHO_SO = [
  [0, 0],
  [-19, 3],
  [19, 3],
  [-11, -13],
  [11, -13],
  [-32, 11],
  [32, 11],
  [0, 13],
  [-26, -9],
  [26, -9],
];

/** Chỗ trống đầu tiên quanh điểm nổi của chữ này, bỏ qua chỗ đang có chữ còn mới */
function choSo(t: { x: number; y: number }): number {
  const ban = new Set<number>();
  for (const o of game.texts) {
    if (o !== t && o.cho !== undefined && o.t < 0.5 && Math.abs(o.x - t.x) < 24 && Math.abs(o.y - t.y) < 16) {
      ban.add(o.cho);
    }
  }
  for (let i = 0; i < CHO_SO.length; i++) {
    if (!ban.has(i)) {
      return i;
    }
  }
  return game.texts.indexOf(t) % CHO_SO.length;
}

/** Những con quái mang tên ở khung trước */
let daGhi = new Set<Foe>();

/**
 * Tên và cảnh giới trên đầu quái: hiện khi quái để ý mình hoặc bị đánh trúng; tinh anh luôn hiện (docs/11).
 * Tinh anh trước, rồi con gần trước. Mỗi loại chỉ ghi tên một con dù cả bầy đang đánh (T52); hết chỗ thì thôi.
 */
function drawFoeNames() {
  const rank = (e: Foe) => (foeClass(e) === 'tinhAnh' ? 0 : 1);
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
    const isElite = rank(e) === 0;
    if (isBoss) {
      // Trùm thế giới đã có biển tên #boss lớn trên đỉnh màn hình, chỉ giữ thanh máu mảnh phía trên đỉnh đầu để không che mặt trùm
      continue;
    }
    if ((!isElite && e.hp >= e.max && !e.aggro) || dist(game.p, e) > (isElite ? 220 : 140)) {
      continue;
    }
    const name = foeDisplayName(e);
    if (!isElite && named.has(name)) {
      continue;
    }
    named.add(name);
    ghi.add(e);
    const tag = foeTag(e);
    const barGap = e.hp < e.max || isElite ? 14 : 8;
    drawName(game.mode === 'world' && !e.bien ? `${name} · ${tag.realm}` : name, e.x, e.y - headHeight(e) - barGap - extraMarkH, {
      color: e.bien ? BIEN_DI[e.bien.id].c : tag.color,
      size: isElite ? 14 : 13,
      weight: isElite ? 800 : 600,
      alpha: isElite ? 0.96 : 0.9,
      lift: 1,
    });
  }
  daGhi = ghi;
}
