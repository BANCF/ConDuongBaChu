// Bản đồ lớn cả khu: mở bằng M hoặc chạm bản đồ nhỏ, game vẫn chạy, bị đánh tự đóng.
import { $ } from '../core/env';
import { clamp } from '../core/math';
import { realmName } from '../core/char-sheet';
import { gateDeny, npcHere } from '../core/packs';
import { game, running } from '../core/state';
import { nguoiTo } from '../core/to-doi';
import { getZone, world } from '../core/world';
import { QUAI } from '../data/quai';
import { REGIONS } from '../data/regions';
import { NPCS } from '../data/the-gioi/nguoi';
import { getNpcLivePosition } from '../render/dan-lang';
import type { Pack, Zone } from '../types';
import { drawWalkPath, walkFromMap } from './tu-di-nut';
import { walkToNpc } from '../core/tu-di';
import { keyLabel } from '../core/tuy-chon';
import { initWorldMap, renderWorldMap, resetWorldPick } from './ban-do-the-gioi';
import { MAP_COLORS, MIN_MAP_FONT_PX, drawMapDots, getZoneMapSurface, type MapDotRecord } from './ban-do-nen';

export interface RawMapLabel {
  id: string;
  text: string;
  ax: number;
  ay: number;
  w: number;
  h: number;
  /** 1 = cổng, 2 = nhân vật có tên, 3 = nhà lớn, 4 = bãi quái, 5 = người chơi */
  priority: number;
  color: string;
  prefer?: 'above' | 'below' | 'auto';
  /** Khi màn nhỏ quá chật không tìm được chỗ trống, nhãn tùy chọn (nhà phụ) có thể ẩn thay vì đè chữ khác */
  optional?: boolean;
}

export interface PlacedMapLabel extends RawMapLabel {
  x: number;
  y: number;
}

export interface BigMapState {
  zoneId: string;
  cw: number;
  ch: number;
  ox: number;
  oy: number;
  mw: number;
  mh: number;
  scale: number;
  fontSize: number;
  fontSizes: number[];
  dots: MapDotRecord[];
  labels: PlacedMapLabel[];
}

let rootEl: HTMLElement | null = null;
let titleEl: HTMLElement | null = null;
let subEl: HTMLElement | null = null;
let closeBtn: HTMLButtonElement | null = null;
let stageEl: HTMLElement | null = null;
let canvasEl: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let npcListEl: HTMLElement | null = null;

let open = false;
/** thẻ đang xem: bản đồ khu này hay tranh thế giới (T24) */
let tab: 'khu' | 'gioi' = 'khu';
let lastNpcKey = '';
let lastBigMapState: BigMapState | null = null;

/** Cỡ chữ (px CSS) trên bản đồ lớn, luôn tuân chuẩn tối thiểu 13px ở docs/03. */
export function bigMapFontSize(cw: number): number {
  return Math.max(MIN_MAP_FONT_PX, cw < 720 ? 13 : 14);
}

/** Tạo nhãn bãi quái từ QUAI/REGIONS và Pack.realm, Pack.stage; short = true bỏ cảnh giới khi màn nhỏ. */
export function formatPackLabel(zone: Zone, pack: Pack, short = false): string {
  const reg = REGIONS[zone.region];
  const foeName =
    pack.loai && QUAI[pack.loai]
      ? QUAI[pack.loai].name
      : pack.k === 'boss'
        ? reg.boss[1]
        : pack.k === 'truc' || pack.k === 'den' || pack.k === 'da'
          ? reg.foe[pack.k][1]
          : pack.k;
  if (short) {
    return foeName;
  }
  return `${foeName}, ${realmName(undefined, pack.realm, pack.stage)}`;
}

/** Gom các bãi cùng loại quái & cảnh giới ở gần nhau thành một nhãn tại trung tâm cụm để bản đồ gọn, không lặp chữ. */
export function clusterPacksForLabels(
  zone: Zone,
  maxLinkDist = 450,
  short = false,
): { id: string; text: string; x: number; y: number; topY: number }[] {
  const packs = zone.packs;
  const visited = new Array(packs.length).fill(false);
  const out: { id: string; text: string; x: number; y: number; topY: number }[] = [];
  for (let i = 0; i < packs.length; i++) {
    if (visited[i]) {
      continue;
    }
    const label = formatPackLabel(zone, packs[i], short);
    const queue = [i];
    visited[i] = true;
    const members: Pack[] = [];
    while (queue.length > 0) {
      const idx = queue.shift()!;
      const cur = packs[idx];
      members.push(cur);
      for (let j = 0; j < packs.length; j++) {
        if (visited[j]) {
          continue;
        }
        if (formatPackLabel(zone, packs[j], short) !== label) {
          continue;
        }
        if (Math.hypot(packs[j].x - cur.x, packs[j].y - cur.y) <= maxLinkDist) {
          visited[j] = true;
          queue.push(j);
        }
      }
    }
    const x = members.reduce((s, p) => s + p.x, 0) / members.length;
    const y = members.reduce((s, p) => s + p.y, 0) / members.length;
    const topY = Math.min(...members.map((p) => p.y - p.r));
    out.push({ id: members[0].id, text: label, x, y, topY });
  }
  return out;
}

function boxesOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  gap: number,
): boolean {
  return ax < bx + bw + gap && ax + aw + gap > bx && ay < by + bh + gap && ay + ah + gap > by;
}

/** Sắp đặt nhãn trên bản đồ lớn theo ưu tiên (cổng -> người -> nhà -> bãi quái -> bạn), không đè nhau và không bị cắt mép. */
export function placeMapLabels(items: RawMapLabel[], cw: number, ch: number, pad = 6, gap = 3): PlacedMapLabel[] {
  const ordered = [...items].sort((a, b) => a.priority - b.priority);
  const placed: PlacedMapLabel[] = [];
  const maxW = Math.max(20, cw - pad * 2);

  for (const raw of ordered) {
    const w = Math.min(raw.w, maxW);
    const h = raw.h;
    const minX = pad;
    const maxX = Math.max(pad, cw - pad - w);
    const minY = pad;
    const maxY = Math.max(pad, ch - pad - h);

    const clampCand = (cx: number, cy: number): [number, number] => [clamp(cx, minX, maxX), clamp(cy, minY, maxY)];

    const freeAt = (x: number, y: number): boolean => placed.every((p) => !boxesOverlap(x, y, w, h, p.x, p.y, p.w, p.h, gap));

    const candidates: [number, number][] = [];
    const above = clampCand(raw.ax - w / 2, raw.ay - h - 8);
    const below = clampCand(raw.ax - w / 2, raw.ay + 9);
    const left = clampCand(raw.ax - w - 10, raw.ay - h / 2);
    const right = clampCand(raw.ax + 10, raw.ay - h / 2);

    if (raw.prefer === 'below') {
      candidates.push(below, above, right, left);
    } else {
      candidates.push(above, below, left, right);
    }

    const radii = [16, 26, 38, 52, 68, 86, 110, 140];
    for (const r of radii) {
      for (let k = 0; k < 12; k++) {
        const ang = (k * Math.PI) / 6;
        const cx = raw.ax + Math.cos(ang) * r - w / 2;
        const cy = raw.ay + Math.sin(ang) * r - h / 2;
        candidates.push(clampCand(cx, cy));
      }
    }

    let chosen: [number, number] | null = null;
    for (const [cx, cy] of candidates) {
      if (freeAt(cx, cy)) {
        chosen = [cx, cy];
        break;
      }
    }

    // Quét lưới toàn bản đồ nếu vùng quanh điểm neo đã quá chật
    if (!chosen) {
      let bestDist = Infinity;
      const stepX = Math.max(6, Math.floor(cw / 40));
      const stepY = Math.max(6, Math.floor(ch / 30));
      for (let gy = minY; gy <= maxY; gy += stepY) {
        for (let gx = minX; gx <= maxX; gx += stepX) {
          if (!freeAt(gx, gy)) {
            continue;
          }
          const d = Math.hypot(gx + w / 2 - raw.ax, gy + h / 2 - raw.ay);
          if (d < bestDist) {
            bestDist = d;
            chosen = [gx, gy];
          }
        }
      }
    }

    // Màn rất nhỏ quá chật: quét mịn hơn với gap = 0 (vẫn bảo đảm không đè nhau)
    if (!chosen) {
      let bestDist = Infinity;
      const freeTight = (x: number, y: number) => placed.every((p) => !boxesOverlap(x, y, w, h, p.x, p.y, p.w, p.h, 0));
      for (let gy = minY; gy <= maxY; gy += 2) {
        for (let gx = minX; gx <= maxX; gx += 4) {
          if (!freeTight(gx, gy)) {
            continue;
          }
          const d = Math.hypot(gx + w / 2 - raw.ax, gy + h / 2 - raw.ay);
          if (d < bestDist) {
            bestDist = d;
            chosen = [gx, gy];
          }
        }
      }
    }

    if (!chosen && raw.optional) {
      continue;
    }

    const [fx, fy] = chosen ?? above;
    placed.push({ ...raw, w, h, x: Math.round(fx), y: Math.round(fy) });
  }

  return placed;
}

export function isBigMapOpen(): boolean {
  return open;
}

export function getBigMapState(): BigMapState | null {
  return lastBigMapState;
}

export function setMapTab(t: 'khu' | 'gioi'): void {
  tab = t;
  ($('#bigMapBody') as HTMLElement).hidden = t !== 'khu';
  ($('#worldMap') as HTMLElement).hidden = t !== 'gioi';
  $('#bMapHere').setAttribute('aria-selected', String(t === 'khu'));
  $('#bMapWorld').setAttribute('aria-selected', String(t === 'gioi'));
  resetWorldPick();
  if (open) {
    drawBigMap();
  }
}

export const mapTab = () => tab;

/** Mở thẳng thẻ Thế giới, dùng khi đứng trong Truyền Tống Trận */
export function openWorldMap(): boolean {
  if (!openBigMap()) {
    return false;
  }
  setMapTab('gioi');
  return true;
}

export function openBigMap(): boolean {
  if (!rootEl || !game || game.mode !== 'world' || !world.zone || !running) {
    return false;
  }
  open = true;
  rootEl.hidden = false;
  lastNpcKey = '';
  setMapTab('khu');
  drawBigMap();
  closeBtn?.focus();
  return true;
}

export function closeBigMap(): void {
  if (!open) {
    return;
  }
  open = false;
  if (rootEl) {
    rootEl.hidden = true;
  }
}

export function toggleBigMap(): boolean {
  if (open) {
    closeBigMap();
    return false;
  }
  return openBigMap();
}

export function initBigMap(): void {
  rootEl = $('#bigMap') as HTMLElement | null;
  titleEl = $('#bigMapTitle') as HTMLElement | null;
  subEl = $('#bigMapSub') as HTMLElement | null;
  closeBtn = $('#bBigMapClose') as HTMLButtonElement | null;
  stageEl = $('#bigMapStage') as HTMLElement | null;
  canvasEl = $('#bigMapCv') as HTMLCanvasElement | null;
  ctx = canvasEl ? canvasEl.getContext('2d') : null;
  npcListEl = $('#bigMapNpcs') as HTMLElement | null;

  if (closeBtn) {
    closeBtn.onclick = () => closeBigMap();
  }
  if (rootEl) {
    $('#bMapHere').onclick = () => setMapTab('khu');
    $('#bMapWorld').onclick = () => setMapTab('gioi');
    initWorldMap(closeBigMap);
  }
  // bấm bản đồ hay tên người là tự đi tới (T21)
  canvasEl?.addEventListener('click', (e) => {
    const s = lastBigMapState;
    if (s && open && s.zoneId === world.zone?.id) {
      const r = canvasEl!.getBoundingClientRect();
      walkFromMap({ x: (e.clientX - r.left) / s.scale, y: (e.clientY - r.top) / s.scale }, 16 / s.scale);
    }
  });
  npcListEl?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('[data-di]') as HTMLElement | null;
    if (b) {
      walkToNpc(b.dataset.di!);
    }
  });
  if (rootEl) {
    rootEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === rootEl) {
        closeBigMap();
      }
    });
  }
}

function syncSidePanel(zone: Zone): void {
  if (titleEl && titleEl.textContent !== zone.name) {
    titleEl.textContent = zone.name;
  }
  const sub = `${REGIONS[zone.region].dl}${zone.safe ? ' · Vùng an toàn' : ''}`;
  if (subEl && subEl.textContent !== sub) {
    subEl.textContent = sub;
  }
  if (closeBtn) {
    const touch = document.body.classList.contains('touch') || window.innerWidth <= 760;
    const txt = touch ? 'Đóng' : `Đóng (${keyLabel('KeyM')} hoặc Esc)`;
    if (closeBtn.textContent !== txt) {
      closeBtn.textContent = txt;
    }
  }
  ($('#mapGio') as HTMLElement).hidden = !zone.gio;
  ($('#mapDoi') as HTMLElement).hidden = !nguoiTo().length;
  if (!npcListEl) {
    return;
  }
  const activeNpcs = (zone.npcs ?? []).filter(npcHere);
  const npcKey = `${zone.id}:${activeNpcs.map((n) => `${n.id}|${n.name ?? ''}|${n.role ?? ''}`).join(';')}`;
  if (npcKey === lastNpcKey) {
    return;
  }
  lastNpcKey = npcKey;
  npcListEl.innerHTML = '';
  if (activeNpcs.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'map-empty';
    empty.textContent = 'Chưa có nhân vật có tên trong khu này.';
    npcListEl.appendChild(empty);
    return;
  }
  const ul = document.createElement('ul');
  ul.className = 'map-npc-list';
  for (const npc of activeNpcs) {
    const profile = NPCS[npc.id];
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.di = npc.id;
    btn.title = 'Tự đi tới đây';
    li.appendChild(btn);
    const b = document.createElement('b');
    b.textContent = npc.name ?? profile?.name ?? npc.id;
    btn.appendChild(b);
    const role = npc.role ?? profile?.role;
    if (role) {
      const span = document.createElement('span');
      span.textContent = role;
      btn.appendChild(span);
    }
    ul.appendChild(li);
  }
  npcListEl.appendChild(ul);
}

export function drawBigMap(): void {
  if (!open || !rootEl || !stageEl || !canvasEl || !ctx) {
    return;
  }
  if (!game || game.mode !== 'world' || !world.zone) {
    closeBigMap();
    return;
  }

  const zone = world.zone;
  syncSidePanel(zone);
  if (tab === 'gioi') {
    renderWorldMap();
    return;
  }

  const rect = stageEl.getBoundingClientRect();
  const availW = Math.max(200, Math.floor(rect.width));
  const availH = Math.max(140, Math.floor(rect.height));
  const scale = Math.min(availW / zone.w, availH / zone.h);
  const cw = Math.max(1, Math.round(zone.w * scale));
  const ch = Math.max(1, Math.round(zone.h * scale));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(cw * dpr);
  const bh = Math.round(ch * dpr);

  if (canvasEl.width !== bw || canvasEl.height !== bh) {
    canvasEl.width = bw;
    canvasEl.height = bh;
  }
  canvasEl.style.width = `${cw}px`;
  canvasEl.style.height = `${ch}px`;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cw, ch);

  const surf = getZoneMapSurface(zone);
  const downscale = bw < surf.w || bh < surf.h;
  ctx.imageSmoothingEnabled = downscale;
  if (downscale) {
    ctx.imageSmoothingQuality = 'high';
  }
  ctx.drawImage(surf.canvas, 0, 0, surf.w, surf.h, 0, 0, cw, ch);

  // Vòng vùng an toàn trên bản đồ lớn
  if (zone.safe) {
    const sx = zone.safe.x * scale;
    const sy = zone.safe.y * scale;
    const sr = zone.safe.r * scale;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125, 255, 138, 0.52)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const fontSizes: number[] = [];
  const dotScale = cw < 420 ? 0.95 : 1.25;
  const dots = drawMapDots(
    ctx,
    zone,
    {
      toX: (lx) => lx * scale,
      toY: (ly) => ly * scale,
      cw,
      ch,
    },
    { dotScale, edgeGates: false, fontsOut: fontSizes },
  );
  drawWalkPath(ctx, { toX: (x) => x * scale, toY: (y) => y * scale, cw, ch });

  // Dựng danh sách nhãn: cổng (1) -> người (2) -> nhà lớn (3) -> bãi quái (4) -> bạn (5)
  const fontSize = bigMapFontSize(cw);
  const compact = cw < 560 || ch < 360;
  const labelH = fontSize + 3;
  fontSizes.push(fontSize);
  ctx.font = `700 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;

  const rawLabels: RawMapLabel[] = [];
  const pushLabel = (
    id: string,
    text: string,
    ax: number,
    ay: number,
    priority: number,
    color: string,
    prefer: 'above' | 'below' | 'auto' = 'above',
    optional = false,
  ) => {
    const w = Math.ceil(ctx!.measureText(text).width) + 8;
    rawLabels.push({ id, text, ax, ay, w, h: labelH, priority, color, prefer, optional });
  };

  for (const gate of zone.gates) {
    const dest = getZone(gate.to);
    const locked = gateDeny(gate) !== null;
    const destName = dest ? dest.name : gate.to;
    // Bí Cảnh Môn (T28): ghi "Bí cảnh ...", xếp sau cùng; bản đồ nhỏ quá thì nhường chỗ. Cổng sang khu phụ (T24) cũng nhường ở bản đồ nhỏ
    const secret = !!dest?.instance;
    const yields = (secret || !!dest?.side) && compact;
    pushLabel(
      `gate:${gate.id}`,
      secret ? (dest!.kiep || dest!.thap ? destName : `Bí cảnh ${destName}`) : compact ? destName : `Tới ${destName}`,
      gate.x * scale,
      gate.y * scale,
      secret || yields ? 6 : 1,
      locked ? '#ffb098' : MAP_COLORS.gate,
      secret ? 'above' : 'below',
      yields,
    );
  }

  if (zone.tran) {
    pushLabel('tran', 'Truyền Tống Trận', zone.tran.x * scale, zone.tran.y * scale, 3, '#a8ecff', 'below', compact);
  }

  for (const npc of zone.npcs ?? []) {
    if (!npcHere(npc)) {
      continue;
    }
    const pos = getNpcLivePosition(npc);
    const labelName = npc.name ?? NPCS[npc.id]?.name ?? npc.id;
    pushLabel(`npc:${npc.id}`, labelName, pos.x * scale, pos.y * scale, 2, '#fff0b3', 'below');
  }

  for (let i = 0; i < (zone.places?.length ?? 0); i++) {
    const pl = zone.places[i];
    // Đẩy neo chữ lên gần nóc nhà (tọa độ prop là chân nhà) để không che thân nhà; màn nhỏ thì ẩn bớt nếu hết chỗ
    pushLabel(`place:${i}`, pl.name, pl.x * scale, (pl.y - 28) * scale, 3, '#f3ead8', 'above', compact);
  }

  for (const cl of clusterPacksForLabels(zone, 450, compact)) {
    // Neo phía trên đỉnh vòng bán kính bãi để chữ không che chấm đỏ của quái
    pushLabel(`pack:${cl.id}`, cl.text, cl.x * scale, cl.topY * scale, 4, '#ff9d90', 'above');
  }

  pushLabel('hero', 'Bạn', game.p.x * scale, game.p.y * scale, 5, '#ffffff', 'below');

  const placed = placeMapLabels(rawLabels, cw, ch, 6, compact ? 2 : 3);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5;

  for (const lb of placed) {
    const tx = lb.x + 4;
    const ty = lb.y + lb.h / 2;
    ctx.strokeStyle = MAP_COLORS.ink;
    ctx.strokeText(lb.text, tx, ty, lb.w - 6);
    ctx.fillStyle = lb.color;
    ctx.fillText(lb.text, tx, ty, lb.w - 6);
  }

  ctx.restore();

  lastBigMapState = {
    zoneId: zone.id,
    cw,
    ch,
    ox: 0,
    oy: 0,
    mw: cw,
    mh: ch,
    scale,
    fontSize,
    fontSizes,
    dots,
    labels: placed,
  };
}
