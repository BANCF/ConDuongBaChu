// Bản đồ nhỏ góc phải trên: hình thật thu nhỏ quanh người chơi, chấm người/quái/cổng, bấm mở bản đồ lớn.
import { $ } from '../core/env';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { keyLabel } from '../core/tuy-chon';
import { inSafeZone } from '../core/packs';
import { getZone, world } from '../core/world';
import type { MinimapMarker, Zone } from '../types';
import { skyNow, skyText } from '../render/troi';
import { hinhNho } from './hinh-nho';
import { cutIcon } from './sach-ve';
import { drawWalkPath } from './tu-di-nut';
import { drawMapDots, getMinimapBgSurface, releaseZoneMapSurface, type MapDotRecord } from './ban-do-nen';

/** Bề ngang vùng nhìn logic quanh người chơi trên bản đồ nhỏ */
export const MINIMAP_VIEW_W = 790;

let wrapEl: HTMLElement | null = null;
let toggleBtn: HTMLButtonElement | null = null;
let boxEl: HTMLElement | null = null;
let nameEl: HTMLElement | null = null;
let coordEl: HTMLElement | null = null;
let hintEl: HTMLElement | null = null;
let skyEl: HTMLElement | null = null;
let canvasEl: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;

let extraMarkers: MinimapMarker[] = [];
let openOnPortrait = false;
let lastLayoutKey = '';
let onOpenBigMap: (() => void) | null = null;
let lastState: {
  zoneId: string;
  cw: number;
  ch: number;
  dpr: number;
  vx: number;
  vy: number;
  scale: number;
  dots: MapDotRecord[];
  fontSizes: number[];
} | null = null;

export function setMinimapMarkers(markers: MinimapMarker[]): void {
  extraMarkers = markers;
}

export function setMinimapOpenHandler(handler: () => void): void {
  onOpenBigMap = handler;
}

/** Bản đồ nhỏ đang hiện trên màn; điện thoại dọc có thể đang cất nó */
export const minimapOn = (): boolean => !!wrapEl && !wrapEl.hidden && wrapEl.classList.contains('open');

export function getMinimapState() {
  return lastState;
}

function isPortraitPhone(): boolean {
  return window.innerWidth <= 600 && window.innerHeight > window.innerWidth;
}

function isCompactLandscape(): boolean {
  return window.innerHeight <= 560 && window.innerWidth > window.innerHeight;
}

/** Cỡ phần hình bản đồ nhỏ theo docs/30: 236×190 (>=1600), 190×150 (<1600), 120×80 (điện thoại ngang). */
export function targetMinimapSize(innerW = window.innerWidth, innerH = window.innerHeight): [number, number] {
  if (innerH <= 560 && innerW > innerH) {
    return [120, 80];
  }
  if (innerW >= 1600) {
    return [236, 190];
  }
  return [190, 150];
}

/** Tính khung nhìn logic của bản đồ nhỏ quanh (px, py), dừng ở bìa khu để không lộ khoảng đen. */
export function computeMinimapWindow(zone: Zone, px: number, py: number, cw: number, ch: number) {
  const viewW0 = Math.min(MINIMAP_VIEW_W, zone.w);
  const scale = Math.max(cw / viewW0, cw / zone.w, ch / zone.h);
  const viewW = cw / scale;
  const viewH = ch / scale;
  const vx = clamp(px - viewW / 2, 0, Math.max(0, zone.w - viewW));
  const vy = clamp(py - viewH / 2, 0, Math.max(0, zone.h - viewH));
  return { vx, vy, viewW, viewH, scale };
}

function syncToggleUi(): void {
  if (!wrapEl || !toggleBtn) {
    return;
  }
  const portrait = isPortraitPhone();
  toggleBtn.hidden = !portrait;
  const open = !portrait || openOnPortrait;
  wrapEl.classList.toggle('open', open);
  wrapEl.classList.toggle('compact', isCompactLandscape());
  toggleBtn.setAttribute('aria-expanded', String(open));
}

/** Đặt bản đồ nhỏ luôn ngay dưới thanh nút #top để không đè Tự ngắm, Âm, Tạm dừng hay nút chiêu. */
export function placeMinimap(): void {
  if (!wrapEl || !canvasEl) {
    return;
  }
  syncToggleUi();
  const [cw, ch] = targetMinimapSize();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(cw * dpr);
  const bh = Math.round(ch * dpr);
  if (canvasEl.width !== bw || canvasEl.height !== bh) {
    canvasEl.width = bw;
    canvasEl.height = bh;
  }
  canvasEl.style.width = `${cw}px`;
  canvasEl.style.height = `${ch}px`;
  const topBar = $('#top') as HTMLElement | null;
  if (topBar) {
    const rect = topBar.getBoundingClientRect();
    if (rect.height > 0) {
      const gap = isCompactLandscape() ? 4 : 6;
      wrapEl.style.top = `${Math.ceil(rect.bottom + gap)}px`;
    }
  }
  lastLayoutKey = `${window.innerWidth}x${window.innerHeight}:${dpr}:${wrapEl.style.top}`;
}

export function initMinimap(): void {
  wrapEl = $('#minimap') as HTMLElement | null;
  toggleBtn = $('#bMap') as HTMLButtonElement | null;
  boxEl = $('#minimapBox') as HTMLElement | null;
  nameEl = $('#minimapName') as HTMLElement | null;
  coordEl = $('#minimapCoord') as HTMLElement | null;
  hintEl = $('#minimapHint') as HTMLElement | null;
  skyEl = $('#minimapTroi') as HTMLElement | null;
  canvasEl = $('#minimapCv') as HTMLCanvasElement | null;
  ctx = canvasEl ? canvasEl.getContext('2d') : null;

  if (toggleBtn) {
    toggleBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    toggleBtn.onclick = (e) => {
      openOnPortrait = !openOnPortrait;
      syncToggleUi();
      (e.currentTarget as HTMLButtonElement).blur();
    };
  }
  if (boxEl) {
    // Chặn pointerdown không cho rơi xuống #hit hay #stick, rồi mở bản đồ lớn
    boxEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      onOpenBigMap?.();
    });
    boxEl.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onOpenBigMap?.();
      }
    });
  }
  window.addEventListener('resize', placeMinimap);
  placeMinimap();
}

export function invalidateMinimap(): void {
  releaseZoneMapSurface();
  placeMinimap();
}

/** Trời lúc này: hình ngày hoặc đêm, thêm hình thời tiết; câu chữ nằm trong nhãn rê chuột (T52) */
function drawSky(): void {
  if (!skyEl) {
    return;
  }
  // điện thoại ngang khung chữ hẹp: "Tuất, bão tuyết" là đủ
  const sky = isCompactLandscape() ? skyText().replace('Giờ ', '') : skyText();
  const s = skyNow();
  const gio = s && s.dem > 0.5 ? 'trang' : 'nang';
  const tiet = s && s.k > 0.12 && s.tiet.k != 'quang' ? s.tiet.k : null;
  const khoa = `${sky}|${gio}|${tiet}`;
  if (skyEl.dataset.s === khoa) {
    return;
  }
  Object.assign(skyEl.dataset, { s: khoa, nhan: sky });
  const [chu, a, b] = skyEl.children as unknown as [HTMLElement, HTMLImageElement, HTMLImageElement];
  chu.textContent = sky;
  skyEl.hidden = !sky;
  a.src = hinhNho(gio);
  b.hidden = !tiet;
  if (tiet) {
    b.src = hinhNho(tiet);
  }
}

export function drawMinimap(): void {
  if (!wrapEl || !canvasEl || !ctx || !boxEl) {
    return;
  }
  const active = !!game && game.mode === 'world' && !!world.zone;
  wrapEl.hidden = !active;
  if (!active || !world.zone) {
    lastState = null;
    return;
  }
  const topBar = $('#top') as HTMLElement | null;
  const gap = isCompactLandscape() ? 4 : 6;
  const expectedTop = topBar ? `${Math.ceil(topBar.getBoundingClientRect().bottom + gap)}px` : '';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const layoutKey = `${window.innerWidth}x${window.innerHeight}:${dpr}:${expectedTop}`;
  if (layoutKey !== lastLayoutKey) {
    placeMinimap();
  }
  if (isPortraitPhone() && !openOnPortrait) {
    return;
  }

  const zone = world.zone;
  if (nameEl && nameEl.textContent !== zone.name) {
    nameEl.textContent = zone.name;
  }
  const coordText = `${Math.round(game.p.x / 8)}, ${Math.round(game.p.y / 8)}`;
  if (coordEl && coordEl.textContent !== coordText) {
    coordEl.textContent = coordText;
  }
  drawSky();
  // khu không cho yêu thú vào: tên xanh, có hình khiên
  const yen = inSafeZone(game.p, zone);
  if (nameEl && nameEl.classList.contains('yen') !== yen) {
    nameEl.classList.toggle('yen', yen);
    nameEl.style.setProperty('--hinh', `url(${cutIcon('i/khien')})`);
    if (yen) {
      Object.assign(nameEl.dataset, { nhan: 'Vùng an toàn', phu: 'Yêu thú không vào được đây' });
    } else {
      delete nameEl.dataset.nhan;
      delete nameEl.dataset.phu;
    }
  }
  const touch = document.body.classList.contains('touch');
  const hintText = touch ? 'Chạm: bản đồ lớn' : `${keyLabel('KeyM')}: bản đồ lớn`;
  if (hintEl && hintEl.textContent !== hintText) {
    hintEl.textContent = hintText;
  }

  const [cw, ch] = targetMinimapSize();
  const bw = Math.round(cw * dpr);
  const bh = Math.round(ch * dpr);
  if (canvasEl.width !== bw || canvasEl.height !== bh) {
    canvasEl.width = bw;
    canvasEl.height = bh;
    canvasEl.style.width = `${cw}px`;
    canvasEl.style.height = `${ch}px`;
  }
  const { vx, vy, scale } = computeMinimapWindow(zone, game.p.x, game.p.y, cw, ch);
  const miniBg = getMinimapBgSurface(zone, scale * dpr);
  const sx = Math.max(0, Math.min(miniBg.w - bw, Math.round(vx * miniBg.scale)));
  const sy = Math.max(0, Math.min(miniBg.h - bh, Math.round(vy * miniBg.scale)));
  const fontSizes: number[] = [];

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, bw, bh);
  // Nền đã được thu nhỏ trước một lần bằng imageSmoothingQuality 'high', mỗi khung chỉ blit 1:1 để giữ 60 FPS
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(miniBg.canvas, sx, sy, bw, bh, 0, 0, bw, bh);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  drawWalkPath(ctx, { toX: (x) => (x - vx) * scale, toY: (y) => (y - vy) * scale, cw, ch });
  const dots = drawMapDots(
    ctx,
    zone,
    {
      toX: (lx) => (lx - vx) * scale,
      toY: (ly) => (ly - vy) * scale,
      cw,
      ch,
    },
    {
      dotScale: cw <= 130 ? 0.85 : 1,
      edgeGates: true,
      getZoneName: (id) => getZone(id)?.name ?? id,
      extraMarkers,
      fontsOut: fontSizes,
    },
  );
  ctx.restore();

  lastState = { zoneId: zone.id, cw, ch, dpr, vx, vy, scale, dots, fontSizes };
}
