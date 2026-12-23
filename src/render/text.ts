// Chữ nổi, vẽ ở độ phân giải thật của màn hình để dễ đọc.
import { $ } from '../core/env';
import { clamp, dist } from '../core/math';
import { checkGateNeed } from '../core/packs';
import { game } from '../core/state';
import { getZone, world } from '../core/world';
import { NPCS } from '../data/the-gioi/nguoi';
import { getNpcLivePosition } from './dan-lang';
import { cam, dpr, toPxX, toPxY, zoom } from './view';

export const NPC_NAME_RANGE = 160;

// chữ nổi vẽ ở độ phân giải thật để dễ đọc
export let textCanvas: HTMLCanvasElement | null = null;

export let textCtx: CanvasRenderingContext2D | null = null;

export const initText = () => {
  textCanvas = $('#tx');
  textCtx = textCanvas.getContext('2d');
};

export function drawText() {
  textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
  textCtx.textAlign = 'center';
  textCtx.lineJoin = 'round';
  if (game.mode === 'world' && world.zone) {
    textCtx.font = `700 ${Math.round(14 * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
    textCtx.lineWidth = 4 * dpr;
    textCtx.strokeStyle = '#140f1e';
    for (const g of world.zone.gates) {
      if (dist(game.p, g) > 240) {
        continue;
      }
      const dest = getZone(g.to);
      if (!dest) {
        continue;
      }
      const x = (toPxX(g.x) - cam.sx) * zoom;
      const y = (toPxY(g.y - 26) - cam.sy) * zoom;
      const label = `→ ${dest.name}`;
      textCtx.globalAlpha = 0.92;
      textCtx.strokeText(label, x, y);
      textCtx.fillStyle = '#dff7ff';
      textCtx.fillText(label, x, y);
    }
    for (const pr of world.zone.props) {
      if (pr.f !== 'p/vsign' || dist(game.p, pr) > 120) {
        continue;
      }
      const x = (toPxX(pr.x) - cam.sx) * zoom;
      const y = (toPxY(pr.y - 26) - cam.sy) * zoom;
      textCtx.globalAlpha = 0.9;
      textCtx.strokeText('Biển chỉ đường', x, y);
      textCtx.fillStyle = '#f3ead8';
      textCtx.fillText('Biển chỉ đường', x, y);
    }
    // Tên màu vàng trên đầu nhân vật có tên khi người chơi đứng trong 160 đơn vị (docs/30)
    for (const npc of world.zone.npcs ?? []) {
      if (checkGateNeed(npc.need) !== null) {
        continue;
      }
      const pos = getNpcLivePosition(npc);
      if (dist(game.p, pos) > NPC_NAME_RANGE) {
        continue;
      }
      const name = npc.name ?? NPCS[npc.id]?.name ?? npc.id;
      const x = (toPxX(pos.x) - cam.sx) * zoom;
      const y = (toPxY(pos.y - 31) - cam.sy) * zoom;
      textCtx.globalAlpha = 0.96;
      textCtx.strokeText(name, x, y);
      textCtx.fillStyle = '#ffd84a';
      textCtx.fillText(name, x, y);
    }
    textCtx.globalAlpha = 1;
  }
  for (const t of game.texts) {
    const k = clamp(t.t / 0.8, 0, 1);
    const z = t.z * (t.t < 0.09 ? 1.35 : 1);
    const x = (toPxX(t.x) - cam.sx) * zoom;
    const y = (toPxY(t.y) - cam.sy - k * 22) * zoom;
    textCtx.font = `800 ${Math.round(16 * dpr * z)}px "Be Vietnam Pro",system-ui,sans-serif`;
    textCtx.globalAlpha = 1 - k ** 3;
    textCtx.lineWidth = 4.5 * dpr;
    textCtx.strokeStyle = '#140f1e';
    textCtx.strokeText(t.s, x, y);
    textCtx.fillStyle = t.c;
    textCtx.fillText(t.s, x, y);
  }
  textCtx.globalAlpha = 1;
}
