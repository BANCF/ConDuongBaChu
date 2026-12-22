// Chữ nổi, vẽ ở độ phân giải thật của màn hình để dễ đọc.
import { $ } from '../core/env';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { cam, dpr, toPxX, toPxY, zoom } from './view';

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
