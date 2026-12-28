// Dựng ảnh nền thật thu nhỏ của khu (dùng chung cho bản đồ nhỏ và bản đồ lớn) và vẽ chấm theo chuẩn docs/30.
import { ATLAS, IMAGES, MAP_BG } from '../assets';
import { diDots } from '../core/di-vat';
import { knDots } from '../core/ky-ngo';
import { gateDeny, npcHere } from '../core/packs';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { world } from '../core/world';
import { TO_MAU } from '../data/to-doi';
import { getFolkLivePositions, getNpcLivePosition } from '../render/dan-lang';
import { PAD_X, PAD_Y, UNIT } from '../render/view';
import type { MinimapMarker, Zone } from '../types';

export const MAP_SURFACE_SCALE = 0.8;
export const MIN_MAP_FONT_PX = 13;

export const MAP_COLORS = {
  player: '#ffffff',
  npc: '#ffd84a',
  folk: '#d9b23c',
  foe: '#ff5a4a',
  gate: '#78ecff',
  gateLocked: '#e2644e',
  tran: '#a8ecff',
  gio: '#ffffff',
  quest: '#7dff8a',
  other: '#6fb4ff',
  doi: TO_MAU,
  safe: '#7dff8a',
  ink: '#140f1e',
} as const;

export interface ZoneMapSurface {
  key: string;
  zoneId: string;
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  scale: number;
  buildMs: number;
  propCount: number;
}

export interface MapDotRecord {
  kind: 'player' | 'npc' | 'folk' | 'foe' | 'boss' | 'gate' | 'tran' | 'quest' | 'other' | 'doi';
  id?: string;
  x: number;
  y: number;
  mx: number;
  my: number;
  color: string;
  radius: number;
  inView: boolean;
  /** cổng: tên khu bên kia, và chỗ vẽ mũi tên ở mép vòng khi cổng nằm ngoài tầm nhìn */
  ten?: string;
  px?: number;
  py?: number;
}

export interface MapTransform {
  toX: (lx: number) => number;
  toY: (ly: number) => number;
  cw: number;
  ch: number;
}

export interface DrawDotsOptions {
  /** Hệ số phóng cỡ chấm (1 cho bản đồ nhỏ, ~1.25 cho bản đồ lớn) */
  dotScale?: number;
  /** Có vẽ mũi tên chỉ cổng ngoài tầm nhìn không (chỉ bản đồ nhỏ) */
  edgeGates?: boolean;
  /** Bản đồ hình tròn: mũi tên cổng nằm trên vòng, không kèm chữ (tên hiện khi rê chuột) */
  tron?: boolean;
  /** Hàm lấy tên khu đích để ghi cạnh mũi tên cổng ngoài tầm nhìn */
  getZoneName?: (zoneId: string) => string;
  extraMarkers?: MinimapMarker[];
  /** Ghi lại các cỡ chữ (px CSS) đã vẽ để kiểm chuẩn >= 13px */
  fontsOut?: number[];
}

let cachedSurface: ZoneMapSurface | null = null;
let cachedMiniBg: { key: string; canvas: HTMLCanvasElement; w: number; h: number; scale: number } | null = null;
let surfaceBuildCount = 0;
let lastBuildMs = 0;

/** Giải phóng canvas nền khu khi rời khu để bộ nhớ không tăng dần. */
export function releaseZoneMapSurface(): void {
  if (cachedSurface) {
    cachedSurface.canvas.width = 0;
    cachedSurface.canvas.height = 0;
    cachedSurface = null;
  }
  if (cachedMiniBg) {
    cachedMiniBg.canvas.width = 0;
    cachedMiniBg.canvas.height = 0;
    cachedMiniBg = null;
  }
}

export function getZoneMapStats() {
  return {
    cachedZoneId: cachedSurface?.zoneId ?? null,
    cachedKey: cachedSurface?.key ?? null,
    cachedSize: cachedSurface ? [cachedSurface.w, cachedSurface.h] : null,
    lastBuildMs,
    buildCount: surfaceBuildCount,
  };
}

/** Dựng một lần ảnh khu thu nhỏ (ảnh nền + nhà, cây trong props); dùng chung cho bản đồ nhỏ và lớn. */
export function getZoneMapSurface(zone: Zone): ZoneMapSurface {
  const bgKey = zone.bg ?? zone.id;
  const bgImg = IMAGES[bgKey];
  const atlasImg = IMAGES.atlas;
  const props = world.zone?.id === zone.id && world.props.length > 0 ? world.props : zone.props;
  const key = `${zone.id}:${bgKey}:${bgImg ? 1 : 0}:${atlasImg ? 1 : 0}:${props.length}`;
  if (cachedSurface && cachedSurface.key === key) {
    return cachedSurface;
  }

  releaseZoneMapSurface();

  const t0 = performance.now();
  const scale = MAP_SURFACE_SCALE;
  const cw = Math.max(1, Math.round(zone.w * scale));
  const ch = Math.max(1, Math.round(zone.h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Thu nhỏ nền và props (tỉ lệ 0.5) phải bật làm mịn để tránh lấm tấm, vỡ vạch gạch
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = zone.amb !== undefined ? '#162033' : '#2d3f52';
    ctx.fillRect(0, 0, cw, ch);

    if (bgImg) {
      const small = MAP_BG[bgKey];
      const k = small ? small.width / bgImg.width : 1;
      ctx.drawImage(small ?? bgImg, PAD_X * k, PAD_Y * k, zone.w * UNIT * k, zone.h * UNIT * k, 0, 0, cw, ch);
    }

    if (atlasImg && props.length > 0) {
      // Nền đất dùng 'high' chống vỡ gạch; 300+ vật nhỏ trên bản đồ dùng 'low' (bilinear) vẫn mịn mà dựng nhanh gấp 5-8 lần
      ctx.imageSmoothingQuality = 'low';
      const sorted = [...props].sort((a, b) => a.y - b.y);
      const spriteScale = scale / UNIT;
      for (let i = 0; i < sorted.length; i++) {
        const pr = sorted[i];
        const frame = ATLAS[pr.f];
        if (!frame) {
          continue;
        }
        const [fx, fy, fw, fh, ax, ay] = frame;
        const dw = fw * spriteScale;
        const dh = fh * spriteScale;
        const px = pr.x * scale;
        const py = pr.y * scale;
        if (pr.fx) {
          ctx.setTransform(-1, 0, 0, 1, px, py);
          ctx.drawImage(atlasImg, fx, fy, fw, fh, -ax * spriteScale, -ay * spriteScale, dw, dh);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        } else {
          ctx.drawImage(atlasImg, fx, fy, fw, fh, px - ax * spriteScale, py - ay * spriteScale, dw, dh);
        }
      }
    }

    if (zone.amb !== undefined) {
      ctx.fillStyle = 'rgba(12, 22, 42, 0.24)';
      ctx.fillRect(0, 0, cw, ch);
    }
  }

  const buildMs = Math.round((performance.now() - t0) * 100) / 100;
  lastBuildMs = buildMs;
  surfaceBuildCount += 1;
  cachedSurface = {
    key,
    zoneId: zone.id,
    canvas,
    w: cw,
    h: ch,
    scale,
    buildMs,
    propCount: props.length,
  };
  return cachedSurface;
}

/** Dựng một lần bản nền đã thu nhỏ đúng tỷ lệ bản đồ nhỏ (chất lượng high) để mỗi khung hình chỉ blit 1:1 cực nhẹ. */
export function getMinimapBgSurface(zone: Zone, scalePxPerLogic: number) {
  const surf = getZoneMapSurface(zone);
  const w = Math.max(1, Math.round(zone.w * scalePxPerLogic));
  const h = Math.max(1, Math.round(zone.h * scalePxPerLogic));
  const key = `${surf.key}:${w}x${h}`;
  if (cachedMiniBg && cachedMiniBg.key === key) {
    return cachedMiniBg;
  }
  if (cachedMiniBg) {
    cachedMiniBg.canvas.width = 0;
    cachedMiniBg.canvas.height = 0;
    cachedMiniBg = null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const down = w < surf.w || h < surf.h;
    ctx.imageSmoothingEnabled = down;
    if (down) {
      ctx.imageSmoothingQuality = 'high';
    }
    ctx.drawImage(surf.canvas, 0, 0, surf.w, surf.h, 0, 0, w, h);
  }
  cachedMiniBg = { key, canvas, w, h, scale: w / zone.w };
  return cachedMiniBg;
}

function drawCircleDot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, strokeW = 1.2): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.lineWidth = strokeW;
  ctx.stroke();
}

function drawGateDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, half: number, fill: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = fill;
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-half, -half, half * 2, half * 2);
  ctx.strokeRect(-half, -half, half * 2, half * 2);
  ctx.restore();
}

function drawQuestBang(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, fonts?: number[], chu = '!'): void {
  const topY = y - 10 * scale;
  const fontSize = Math.max(MIN_MAP_FONT_PX, Math.round(13 * scale));
  fonts?.push(fontSize);
  ctx.save();
  ctx.font = `800 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.strokeText(chu, x, topY);
  ctx.fillStyle = MAP_COLORS.quest;
  ctx.fillText(chu, x, topY);
  ctx.restore();
}

function drawPlayerArrow(ctx: CanvasRenderingContext2D, x: number, y: number, aim: number, scale: number): void {
  // Mũi tên dài khoảng 14px CSS trên bản đồ nhỏ, viền tối 2 để nổi rõ trên nền gạch
  const len = Math.max(13, Math.round(14 * scale));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(aim);
  ctx.beginPath();
  ctx.moveTo(len * 0.58, 0);
  ctx.lineTo(-len * 0.42, len * 0.39);
  ctx.lineTo(-len * 0.18, 0);
  ctx.lineTo(-len * 0.42, -len * 0.39);
  ctx.closePath();
  ctx.fillStyle = MAP_COLORS.player;
  ctx.fill();
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function shortGateLabel(ctx: CanvasRenderingContext2D, fullName: string, maxWidth: number): string {
  if (ctx.measureText(fullName).width <= maxWidth) {
    return fullName;
  }
  const parts = fullName.trim().split(/\s+/);
  if (parts.length > 2) {
    return parts.slice(-2).join(' ');
  }
  return fullName;
}

/** Khung chữ đã đặt trên bản đồ nhỏ: tâm dọc y, từ x rộng w, cao h */
type LabelBox = { x: number; y: number; w: number; h: number };

function drawEdgeGatePointer(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  cw: number,
  ch: number,
  color: string,
  destName: string,
  taken: LabelBox[],
  fonts?: number[],
): void {
  const cx = cw / 2;
  const cy = ch / 2;
  const dx = gx - cx;
  const dy = gy - cy;
  if (Math.hypot(dx, dy) < 1) {
    return;
  }
  const margin = 8;
  const rx = cw / 2 - margin;
  const ry = ch / 2 - margin;
  const tx = dx !== 0 ? rx / Math.abs(dx) : Infinity;
  const ty = dy !== 0 ? ry / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty);
  const ex = cx + dx * t;
  const ey = cy + dy * t;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(5, 0);
  ctx.lineTo(-4, 4);
  ctx.lineTo(-4, -4);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // bản đồ gọn 120x80 của điện thoại ngang: ba bốn cái tên đã kín hình, chỉ giữ mũi tên (T52)
  if (!destName || cw <= 130) {
    return;
  }
  ctx.save();
  const fontSize = MIN_MAP_FONT_PX;
  fonts?.push(fontSize);
  ctx.font = `700 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;
  const pad = 4;
  const maxTextW = Math.max(24, cw - pad * 2 - 14);
  const label = shortGateLabel(ctx, destName, Math.min(maxTextW, cw * 0.58));
  const tw = Math.min(ctx.measureText(label).width, maxTextW);
  let lx = ex - Math.cos(angle) * 8 - tw / 2;
  let ly = ey - Math.sin(angle) * 8;
  if (Math.abs(dx) >= Math.abs(dy)) {
    lx = dx > 0 ? ex - 7 - tw : ex + 7;
    ly = ey;
  } else {
    lx = ex - tw / 2;
    ly = dy > 0 ? ey - 12 : ey + 12;
  }
  lx = Math.max(pad, Math.min(cw - pad - tw, lx));
  ly = Math.max(10, Math.min(ch - 10, ly));
  // hai cổng ngang hàng, hay tên dài chạm mũi tên người chơi: nhích chữ lên xuống tới chỗ trống
  const hit = (y: number) => taken.some((b) => lx < b.x + b.w && lx + tw > b.x && Math.abs(y - b.y) < (b.h + 14) / 2);
  const free = [0, -15, 15, -30, 30].map((o) => ly + o).find((y) => y >= 10 && y <= ch - 10 && !hit(y));
  ly = free ?? ly;
  taken.push({ x: lx - 2, y: ly, w: tw + 4, h: 14 });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.strokeText(label, lx, ly, maxTextW);
  ctx.fillStyle = color;
  ctx.fillText(label, lx, ly, maxTextW);
  ctx.restore();
}

/** Mũi tên cổng nằm trên vòng bản đồ tròn, chỉ ra ngoài */
function ringGatePointer(ctx: CanvasRenderingContext2D, gx: number, gy: number, d: number, color: string) {
  const a = Math.atan2(gy - d / 2, gx - d / 2);
  const r = d / 2 - 9;
  const [x, y] = [d / 2 + Math.cos(a) * r, d / 2 + Math.sin(a) * r];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.beginPath();
  ctx.moveTo(6.5, 0);
  ctx.lineTo(-4.5, 5.5);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-4.5, -5.5);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = MAP_COLORS.ink;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
  return { x, y };
}

/** Vẽ tất cả các chấm (dân làng, quái, người chơi khác, nhân vật có tên, nhiệm vụ, cổng, người chơi) theo đúng bảng docs/30. */
export function drawMapDots(
  ctx: CanvasRenderingContext2D,
  zone: Zone,
  tr: MapTransform,
  opts: DrawDotsOptions = {},
): MapDotRecord[] {
  const ds = opts.dotScale ?? 1;
  const records: MapDotRecord[] = [];
  const inRect = (mx: number, my: number, pad = 2) => mx >= -pad && mx <= tr.cw + pad && my >= -pad && my <= tr.ch + pad;

  const gateSpot = (gate: Zone['gates'][number]) => {
    const mx = tr.toX(gate.x);
    const my = tr.toY(gate.y);
    const inside = opts.tron
      ? Math.hypot(mx - tr.cw / 2, my - tr.ch / 2) <= tr.cw / 2 - 8
      : mx >= 6 && mx <= tr.cw - 6 && my >= 6 && my <= tr.ch - 6;
    return { mx, my, inside, col: gateDeny(gate) !== null ? MAP_COLORS.gateLocked : MAP_COLORS.gate };
  };
  const zoneName = (id: string) => opts.getZoneName?.(id) ?? id;
  const spots = new Map<string, { x: number; y: number }>();
  // Cổng ngoài tầm nhìn bản đồ nhỏ: mũi tên ở mép. Vẽ trước để không che chấm người.
  if (opts.edgeGates) {
    const taken: LabelBox[] = [{ x: tr.cw / 2 - 7, y: tr.ch / 2, w: 14, h: 12 }];
    for (const gate of zone.gates) {
      const { mx, my, col, inside } = gateSpot(gate);
      if (inside) {
        continue;
      }
      if (opts.tron) {
        spots.set(gate.id, ringGatePointer(ctx, mx, my, tr.cw, col));
      } else {
        drawEdgeGatePointer(ctx, mx, my, tr.cw, tr.ch, col, zoneName(gate.to), taken, opts.fontsOut);
      }
    }
  }

  // 1. Dân làng (vàng sẫm nhỏ): lấy vị trí đang đứng thật, fallback về path[0] khi chưa chạy render
  const liveFolk = getFolkLivePositions(zone.id);
  const folkList = zone.folk ?? [];
  for (let i = 0; i < folkList.length; i++) {
    const f = folkList[i];
    if (f.kind === 'thu') {
      continue;
    }
    const live = liveFolk && liveFolk[i] && liveFolk[i].index === i ? liveFolk[i] : null;
    const fx = live ? live.x : f.path[0]?.[0];
    const fy = live ? live.y : f.path[0]?.[1];
    if (fx === undefined || fy === undefined) {
      continue;
    }
    const mx = tr.toX(fx);
    const my = tr.toY(fy);
    const r = 2.2 * ds;
    const vis = inRect(mx, my, 4);
    if (vis) {
      drawCircleDot(ctx, mx, my, r, MAP_COLORS.folk, 1);
    }
    records.push({ kind: 'folk', id: `folk_${i}`, x: fx, y: fy, mx, my, color: MAP_COLORS.folk, radius: r, inView: vis });
  }

  // 2. Quái đang sống (đỏ; đầu đàn và trùm to gấp rưỡi)
  for (let i = 0; i < (game?.foes?.length ?? 0); i++) {
    const e = game.foes[i];
    if (e.dead || e.k === 'coc') {
      continue;
    }
    const big = e.k === 'boss' || e.loai === 'soi_dau_dan';
    const mx = tr.toX(e.x);
    const my = tr.toY(e.y);
    const r = (big ? 3.9 : 2.6) * ds;
    const vis = inRect(mx, my, 6);
    if (vis) {
      drawCircleDot(ctx, mx, my, r, MAP_COLORS.foe, big ? 1.5 : 1.1);
    }
    records.push({
      kind: big ? 'boss' : 'foe',
      id: e.packId ?? `foe_${i}`,
      x: e.x,
      y: e.y,
      mx,
      my,
      color: MAP_COLORS.foe,
      radius: r,
      inView: vis,
    });
  }

  // 3. Người chơi khác (xanh dương). Đồng đội là hình thoi lục, ra ngoài bản đồ nhỏ thì thành mũi tên ở mép (O07B)
  for (const o of game?.others ?? []) {
    const mx = tr.toX(o.x);
    const my = tr.toY(o.y);
    const r = (o.to ? 3.3 : 3.1) * ds;
    const vis = inRect(mx, my, o.to ? 0 : 6);
    const color = o.to ? MAP_COLORS.doi : MAP_COLORS.other;
    if (vis && o.to) {
      drawGateDiamond(ctx, mx, my, r, color);
    } else if (vis) {
      drawCircleDot(ctx, mx, my, r, color, 1.2);
    } else if (o.to && opts.edgeGates) {
      drawEdgeGatePointer(ctx, mx, my, tr.cw, tr.ch, color, '', []);
    }
    records.push({ kind: o.to ? 'doi' : 'other', id: o.id, x: o.x, y: o.y, mx, my, color, radius: r, inView: vis });
  }

  // 4. Nhân vật có tên (vàng to, vị trí đang đứng thật)
  for (const npc of zone.npcs ?? []) {
    if (!npcHere(npc)) {
      continue;
    }
    const pos = getNpcLivePosition(npc);
    const mx = tr.toX(pos.x);
    const my = tr.toY(pos.y);
    const r = 3.6 * ds;
    const vis = inRect(mx, my, 6);
    if (vis) {
      drawCircleDot(ctx, mx, my, r, MAP_COLORS.npc, 1.3);
    }
    records.push({ kind: 'npc', id: npc.id, x: pos.x, y: pos.y, mx, my, color: MAP_COLORS.npc, radius: r, inView: vis });
  }

  // 5. Cổng trong tầm nhìn (thoi xanh)
  for (const gate of zone.gates) {
    const { mx, my, col, inside } = gateSpot(gate);
    const half = 3.8 * ds;
    if (inside) {
      drawGateDiamond(ctx, mx, my, half, col);
    }
    const q = spots.get(gate.id);
    records.push({
      kind: 'gate',
      id: gate.id,
      x: gate.x,
      y: gate.y,
      mx,
      my,
      color: col,
      radius: half,
      inView: inside,
      ten: zoneName(gate.to),
      px: q?.x,
      py: q?.y,
    });
  }

  // Cột gió (T49): vòng trắng ở chỗ bước vào, nét đứt cong tới chỗ sẽ đáp
  for (const g of zone.gio ?? []) {
    const [x0, y0, x1, y1] = [tr.toX(g.x), tr.toY(g.y), tr.toX(g.toi[0]), tr.toY(g.toi[1])];
    if (!inRect(x0, y0, 6) && !inRect(x1, y1, 6)) {
      continue;
    }
    ctx.save();
    ctx.strokeStyle = MAP_COLORS.gio;
    ctx.lineWidth = 1.4 * ds;
    ctx.setLineDash([3 * ds, 3 * ds]);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - Math.hypot(x1 - x0, y1 - y0) * 0.22, x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x0, y0, 3.4 * ds, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Truyền Tống Trận (T24): vòng xanh nhạt, rỗng ruột khi chưa kích hoạt
  if (zone.tran) {
    const mx = tr.toX(zone.tran.x);
    const my = tr.toY(zone.tran.y);
    const vis = inRect(mx, my, 10);
    if (vis) {
      const on = prog.tran.includes(zone.id);
      ctx.beginPath();
      ctx.arc(mx, my, 4.6 * ds, 0, Math.PI * 2);
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = MAP_COLORS.ink;
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = MAP_COLORS.tran;
      ctx.stroke();
      if (on) {
        ctx.fillStyle = MAP_COLORS.tran;
        ctx.beginPath();
        ctx.arc(mx, my, 2 * ds, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    records.push({ kind: 'tran', x: zone.tran.x, y: zone.tran.y, mx, my, color: MAP_COLORS.tran, radius: 4.6 * ds, inView: vis });
  }

  // 6. Đánh dấu nhiệm vụ / mục tiêu (dấu ! xanh lá trên đầu chấm người)
  const live = game?.mode === 'world' && world.zone?.id === zone.id;
  const allMarkers = [...(game?.markers ?? []), ...(live ? [...knDots(), ...diDots()] : []), ...(opts.extraMarkers ?? [])];
  for (const m of allMarkers) {
    const mx = tr.toX(m.x);
    const my = tr.toY(m.y);
    const vis = inRect(mx, my, 12);
    if (vis) {
      if (m.kind === 'quest') {
        drawQuestBang(ctx, mx, my, ds, opts.fontsOut, m.chu);
      } else if (m.kind === 'npc') {
        drawCircleDot(ctx, mx, my, 3.6 * ds, m.color ?? MAP_COLORS.npc, 1.3);
      } else {
        ctx.beginPath();
        ctx.arc(mx, my, 3.4 * ds, 0, Math.PI * 2);
        ctx.strokeStyle = m.color ?? '#e0b064';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    records.push({
      kind: m.kind === 'npc' ? 'npc' : 'quest',
      id: m.label,
      x: m.x,
      y: m.y,
      mx,
      my,
      color: m.kind === 'quest' ? MAP_COLORS.quest : (m.color ?? MAP_COLORS.npc),
      radius: 3.6 * ds,
      inView: vis,
    });
  }

  // 7. Người chơi (mũi tên trắng xoay theo hướng nhìn)
  if (game?.p) {
    const mx = tr.toX(game.p.x);
    const my = tr.toY(game.p.y);
    const vis = inRect(mx, my, 10);
    if (vis) {
      drawPlayerArrow(ctx, mx, my, game.p.aim || 0, ds);
    }
    records.push({
      kind: 'player',
      id: 'hero',
      x: game.p.x,
      y: game.p.y,
      mx,
      my,
      color: MAP_COLORS.player,
      radius: Math.max(13, Math.round(14 * ds)) / 2,
      inView: vis,
    });
  }

  return records;
}
