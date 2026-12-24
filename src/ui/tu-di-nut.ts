// Phần nhìn của tự đi (T21): nút "Đang tới ..." trên màn hình, nét đường đi trên hai bản đồ, tới nơi thì mở lời.
import { $ } from '../core/env';
import { on } from '../core/events';
import { dist } from '../core/math';
import { checkGateNeed, npcHere } from '../core/packs';
import { game, running } from '../core/state';
import { firstLine, stopWalk, takeArrived, walkToNpc, walkToPoint, walkToQuest, walkToZone, walking } from '../core/tu-di';
import { keyLabel } from '../core/tuy-chon';
import { getZone, world } from '../core/world';
import type { Point } from '../types';
import { closeBigMap } from './ban-do';
import type { MapTransform } from './ban-do-nen';
import { setText } from './hud';
import { talkAction } from './tho-ren';

const INK = '#140f1e';
const LINE = '#8dffb0';

/** Nét đứt từ người chơi tới nơi đến, và vòng đánh dấu chỗ đó */
export function drawWalkPath(ctx: CanvasRenderingContext2D, tr: MapTransform): void {
  const w = walking();
  if (!w || !game || w.at !== world.zone?.id) {
    return;
  }
  const pts: Point[] = [game.p, ...w.path];
  const end = w.gate ?? w.to;
  if (!end) {
    return;
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((q, i) => (i ? ctx.lineTo(tr.toX(q.x), tr.toY(q.y)) : ctx.moveTo(tr.toX(q.x), tr.toY(q.y))));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
  const x = tr.toX(end.x);
  const y = tr.toY(end.y);
  for (const [c, l] of [
    [INK, 5],
    [LINE, 2.4],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.strokeStyle = c;
    ctx.lineWidth = l;
    ctx.stroke();
  }
  ctx.restore();
}

/** Bấm vào một chỗ trên bản đồ lớn (đơn vị của khu); `near` là tầm bắt dính quanh chấm */
export function walkFromMap(at: Point, near: number): boolean {
  const z = world.zone;
  if (!z) {
    return false;
  }
  let best: { d: number; go: () => boolean } | null = null;
  const offer = (p: Point, go: () => boolean) => {
    const d = dist(p, at);
    if (d <= near && (!best || d < best.d)) {
      best = { d, go };
    }
  };
  for (const n of z.npcs) {
    if (npcHere(n)) {
      offer(n, () => walkToNpc(n.id));
    }
  }
  for (const g of z.gates) {
    const dest = getZone(g.to);
    // bí cảnh và cổng còn khóa thì chỉ đưa tới trước cổng, bước vào hay không là việc của người chơi
    const open = !dest?.instance && !g.need?.lenh && !checkGateNeed(g.need);
    offer(g, () => (open ? walkToZone(g.to) : walkToPoint(g, dest?.name ?? 'cổng', 52)));
  }
  if (z.tran) {
    const t = z.tran;
    offer(t, () => walkToPoint(t, 'Truyền Tống Trận'));
  }
  const hit = best as { go: () => boolean } | null;
  return hit ? hit.go() : walkToPoint(at);
}

/** Phím G: đi tới việc đang theo dõi; đang đi thì dừng */
export function toggleWalk(): void {
  if (walking()) {
    stopWalk();
    return;
  }
  const l = firstLine();
  if (l) {
    walkToQuest(l.id);
  } else if (game) {
    game.zoneNotice = { ten: 'Tự đi', text: 'Chưa có việc nào biết phải tới đâu', t: 2.2 };
  }
}

/** Bấm một dòng nhiệm vụ trên màn hình: đi tới, bấm lần nữa thì dừng */
export function tapTrack(id: string): void {
  if (walking() && walking()!.viec === id) {
    stopWalk();
  } else {
    walkToQuest(id);
  }
}

/** Gọi mỗi khung */
export function drawWalkButton(): void {
  const btn = $('#bDi') as HTMLElement;
  const w = game && game.mode === 'world' ? walking() : null;
  btn.hidden = !w;
  if (w) {
    setText(
      btn,
      `Đang tới ${w.ten} · ${document.body.classList.contains('touch') ? 'chạm để dừng' : `${keyLabel('KeyG')} để dừng`}`,
    );
  }
  if (game && running && !game.travel?.fade) {
    const who = takeArrived();
    if (who) {
      closeBigMap();
      talkAction();
    }
  }
}

export function initWalkButton(): void {
  const btn = $('#bDi') as HTMLElement;
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.onclick = () => {
    stopWalk();
    btn.blur();
  };
  on('talk', () => stopWalk());
}
