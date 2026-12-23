// Bản đồ nhỏ góc phải trên: hiện cổng, vùng an toàn, người chơi và chừa chỗ cho mục tiêu nhiệm vụ.
import { WATER_MASK } from '../assets';
import { $ } from '../core/env';
import { checkGateNeed } from '../core/packs';
import { game } from '../core/state';
import { world } from '../core/world';
import { PAD_X, PAD_Y, UNIT, worldPxH, worldPxW } from '../render/view';
import type { MinimapMarker, Zone } from '../types';

const HOUSE_PREFIXES = new Set([
  'p/thall',
  'p/tsmith',
  'p/tteahouse',
  'p/tinn',
  'p/thut',
  'p/thome',
  'p/tbarn',
  'p/tstable',
  'p/ttavern',
]);

let wrapEl: HTMLElement | null = null;
let toggleBtn: HTMLButtonElement | null = null;
let boxEl: HTMLElement | null = null;
let canvasEl: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;

let extraMarkers: MinimapMarker[] = [];
let openOnPortrait = false;
let cacheKey = '';
let cacheCanvas: HTMLCanvasElement | null = null;
let lastLayoutKey = '';

export function setMinimapMarkers(markers: MinimapMarker[]): void {
  extraMarkers = markers;
}

function isPortraitPhone(): boolean {
  return window.innerWidth <= 600 && window.innerHeight > window.innerWidth;
}

function isCompactLandscape(): boolean {
  return window.innerHeight <= 560 && window.innerWidth > window.innerHeight;
}

function targetCanvasSize(): [number, number] {
  if (isCompactLandscape()) {
    return [96, 56];
  }
  if (isPortraitPhone()) {
    return [144, 108];
  }
  return [156, 114];
}

function syncToggleUi(): void {
  if (!wrapEl || !toggleBtn) {
    return;
  }
  const portrait = isPortraitPhone();
  toggleBtn.hidden = !portrait;
  const open = !portrait || openOnPortrait;
  wrapEl.classList.toggle('open', open);
  toggleBtn.setAttribute('aria-expanded', String(open));
  toggleBtn.textContent = open ? 'Ẩn bản đồ' : 'Bản đồ';
}

/** Đặt bản đồ nhỏ luôn ngay dưới thanh nút #top để không đè Tự ngắm, Âm, Tạm dừng. */
export function placeMinimap(): void {
  if (!wrapEl || !canvasEl) {
    return;
  }
  syncToggleUi();
  const [cw, ch] = targetCanvasSize();
  if (canvasEl.width !== cw || canvasEl.height !== ch) {
    canvasEl.width = cw;
    canvasEl.height = ch;
    cacheKey = '';
  }
  const topBar = $('#top') as HTMLElement | null;
  if (topBar) {
    const rect = topBar.getBoundingClientRect();
    if (rect.height > 0) {
      wrapEl.style.top = `${Math.ceil(rect.bottom + 6)}px`;
    }
  }
  lastLayoutKey = `${window.innerWidth}x${window.innerHeight}:${wrapEl.style.top}`;
}

function mapTransform(zone: Zone, cw: number, ch: number) {
  const pad = 6;
  const scale = Math.min((cw - pad * 2) / zone.w, (ch - pad * 2) / zone.h);
  const ox = (cw - zone.w * scale) / 2;
  const oy = (ch - zone.h * scale) / 2;
  return { scale, ox, oy };
}

function buildZoneCache(zone: Zone, cw: number, ch: number): HTMLCanvasElement {
  const bgKey = zone.bg ?? zone.id;
  const wb = WATER_MASK[bgKey];
  const key = `${zone.id}:${cw}x${ch}:${wb ? 1 : 0}`;
  if (cacheCanvas && cacheKey === key) {
    return cacheCanvas;
  }
  const off = document.createElement('canvas');
  off.width = cw;
  off.height = ch;
  const g = off.getContext('2d');
  if (!g) {
    return off;
  }
  const dark = zone.amb !== undefined;
  g.fillStyle = '#140f1e';
  g.fillRect(0, 0, cw, ch);

  const { scale, ox, oy } = mapTransform(zone, cw, ch);
  const mw = zone.w * scale;
  const mh = zone.h * scale;

  // nền khu
  g.fillStyle = dark ? '#1a2438' : '#35495e';
  g.fillRect(ox, oy, mw, mh);

  // mặt nạ nước (hồ băng, suối, cầu gỗ bắc qua)
  if (wb) {
    const pxW = worldPxW(zone.w);
    const pxH = worldPxH(zone.h);
    const cols = pxW >> 3;
    const step = 2;
    g.fillStyle = dark ? '#0f2c48' : '#20638c';
    for (let py = Math.floor(oy); py < Math.ceil(oy + mh); py += step) {
      const ly = (py - oy) / scale;
      const Y = Math.floor(PAD_Y + ly * UNIT);
      if (Y < 0 || Y >= pxH) {
        continue;
      }
      const row = (Y >> 3) * cols;
      for (let px = Math.floor(ox); px < Math.ceil(ox + mw); px += step) {
        const lx = (px - ox) / scale;
        const X = Math.floor(PAD_X + lx * UNIT);
        if (X < 0 || X >= pxW) {
          continue;
        }
        const idx = row + (X >> 3);
        if ((wb[idx >> 3] >> (7 - (idx & 7))) & 1) {
          g.fillRect(px, py, step, step);
        }
      }
    }
  }

  // nhà trong thôn
  g.fillStyle = '#8b745d';
  for (const pr of zone.props) {
    if (!HOUSE_PREFIXES.has(pr.f)) {
      continue;
    }
    const sx = ox + pr.x * scale;
    const sy = oy + pr.y * scale;
    g.fillRect(Math.round(sx - 2.5), Math.round(sy - 2), 5, 4);
  }

  // vùng an toàn
  if (zone.safe) {
    const sx = ox + zone.safe.x * scale;
    const sy = oy + zone.safe.y * scale;
    const sr = zone.safe.r * scale;
    g.beginPath();
    g.arc(sx, sy, sr, 0, Math.PI * 2);
    g.fillStyle = 'rgba(116, 212, 160, 0.22)';
    g.fill();
    g.lineWidth = 1.25;
    g.strokeStyle = '#74d4a0';
    g.stroke();
  }

  // viền khu
  g.strokeStyle = '#8a6236';
  g.lineWidth = 1;
  g.strokeRect(ox + 0.5, oy + 0.5, mw - 1, mh - 1);

  cacheCanvas = off;
  cacheKey = key;
  return off;
}

export function initMinimap(): void {
  wrapEl = $('#minimap') as HTMLElement | null;
  toggleBtn = $('#bMap') as HTMLButtonElement | null;
  boxEl = $('#minimapBox') as HTMLElement | null;
  canvasEl = $('#minimapCv') as HTMLCanvasElement | null;
  ctx = canvasEl ? canvasEl.getContext('2d') : null;

  if (toggleBtn) {
    toggleBtn.onclick = (e) => {
      openOnPortrait = !openOnPortrait;
      syncToggleUi();
      (e.currentTarget as HTMLButtonElement).blur();
    };
  }
  window.addEventListener('resize', placeMinimap);
  placeMinimap();
}

export function invalidateMinimap(): void {
  cacheKey = '';
  placeMinimap();
}

export function drawMinimap(): void {
  if (!wrapEl || !canvasEl || !ctx || !boxEl) {
    return;
  }
  const active = !!game && game.mode === 'world' && !!world.zone;
  wrapEl.hidden = !active;
  if (!active || !world.zone) {
    return;
  }
  const topBar = $('#top') as HTMLElement | null;
  const expectedTop = topBar ? `${Math.ceil(topBar.getBoundingClientRect().bottom + 6)}px` : '';
  const layoutKey = `${window.innerWidth}x${window.innerHeight}:${expectedTop}`;
  if (layoutKey !== lastLayoutKey) {
    placeMinimap();
  }
  if (isPortraitPhone() && !openOnPortrait) {
    return;
  }

  const zone = world.zone;
  const cw = canvasEl.width;
  const ch = canvasEl.height;
  const bg = buildZoneCache(zone, cw, ch);
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(bg, 0, 0);

  const { scale, ox, oy } = mapTransform(zone, cw, ch);

  // cổng nối khu khác
  for (const gate of zone.gates) {
    const gx = ox + gate.x * scale;
    const gy = oy + gate.y * scale;
    const locked = checkGateNeed(gate.need) !== null;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = locked ? '#e2644e' : '#78ecff';
    ctx.strokeStyle = '#140f1e';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.strokeRect(-3.5, -3.5, 7, 7);
    ctx.restore();
  }

  // mục tiêu nhiệm vụ / nhân vật phụ (chừa sẵn cho T07, T08)
  const allMarkers = [...(game.markers ?? []), ...extraMarkers];
  for (const m of allMarkers) {
    const mx = ox + m.x * scale;
    const my = oy + m.y * scale;
    if (m.kind === 'quest') {
      const pulse = 3 + Math.sin((game.t || 0) * 5) * 0.8;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = m.color ?? '#ffd866';
      ctx.strokeStyle = '#140f1e';
      ctx.lineWidth = 1.25;
      ctx.fillRect(-pulse, -pulse, pulse * 2, pulse * 2);
      ctx.strokeRect(-pulse, -pulse, pulse * 2, pulse * 2);
      ctx.restore();
    } else if (m.kind === 'npc') {
      ctx.beginPath();
      ctx.arc(mx, my, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = m.color ?? '#72f2c8';
      ctx.fill();
      ctx.strokeStyle = '#140f1e';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.strokeStyle = m.color ?? '#e0b064';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // vị trí người chơi và hướng nhìn
  const px = ox + game.p.x * scale;
  const py = oy + game.p.y * scale;
  const aim = game.p.aim || 0;
  ctx.beginPath();
  ctx.moveTo(px + Math.cos(aim) * 6.5, py + Math.sin(aim) * 6.5);
  ctx.lineTo(px + Math.cos(aim + 2.3) * 3.5, py + Math.sin(aim + 2.3) * 3.5);
  ctx.lineTo(px + Math.cos(aim - 2.3) * 3.5, py + Math.sin(aim - 2.3) * 3.5);
  ctx.closePath();
  ctx.fillStyle = '#e0b064';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(px, py, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#140f1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
