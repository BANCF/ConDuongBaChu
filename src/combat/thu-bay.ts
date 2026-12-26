// Cảnh lên và xuống lưng tọa kỵ bay (T88, docs/96): ấn băng mở dưới chân, rèm cực quang buông xuống; lúc xuống thì con thú tan thành dải sáng bay lên.
import { addFx, addSparks } from '../core/effects';
import { reducedMotion } from '../core/env';
import { TAU } from '../core/math';
import { mauCucQuang } from '../render/thu-bay';
import { gfx, net } from '../render/view';
import { game } from '../core/state';
import { playSound } from '../core/audio';

export function hienBay(): void {
  const p = game.p;
  playSound('level_up', 1.5, 0.28);
  addSparks(p.x, p.y - 20, '#bff8ff', 22, 90, { up: 60 });
  addFx({
    l: reducedMotion ? 0.3 : 1.05,
    draw() {
      const u = this.t / this.l;
      const mo = u < 0.2 ? u / 0.2 : (1 - u) / 0.8;
      if (!net.bat()) {
        gfx.ring(0, '#7af4e6', p.x, p.y, 14 + 34 * u, (14 + 34 * u) * 0.5, 2, mo);
        return;
      }
      net.tran(p.x, p.y, 30 + 26 * Math.min(1, u * 2.4), 0.3 + u * 0.4, {
        el: '#5ff0e0',
        el2: '#8fa8ff',
        alpha: mo,
        det: 0.5,
      });
      net.song(p.x, p.y, 16 + 62 * u, Math.min(0.9, u), { el: '#8ff4ff', det: 0.5, alpha: mo * 0.8 });
      // rèm sáng từng cột, dựng quanh vành ấn rồi rút lên
      for (let i = 0; i < 12; i++) {
        const g = (i / 12) * TAU + 0.3;
        const v = Math.min(1, Math.max(0, u * 1.7 - (i % 4) * 0.12));
        if (v <= 0 || v >= 1) {
          continue;
        }
        const x = p.x + Math.cos(g) * 46;
        const y = p.y + Math.sin(g) * 21;
        const cao = 78 * Math.sin(v * Math.PI) ** 0.6 * (0.7 + 0.3 * Math.sin(i * 2.7));
        const day = 30 * v * v;
        net.doanTia(x, y - day, x, y - day - cao, 7, { el: mauCucQuang(i / 12), alpha: 0.5 * (1 - v), age: 0.28 });
        net.doanTia(x, y - day, x, y - day - cao * 0.8, 2.2, { el: '#dffff8', alpha: 0.7 * (1 - v), age: 0.28 });
      }
    },
  });
}

export function tanBay(): void {
  const { x, y } = game.p;
  addSparks(x, y - 24, '#9fe8ff', 18, 80, { up: 70 });
  if (reducedMotion) {
    return;
  }
  addFx({
    l: 0.8,
    draw() {
      if (!net.bat()) {
        return;
      }
      const u = this.t / this.l;
      for (let i = 0; i < 9; i++) {
        const v = Math.min(1, Math.max(0, u * 1.5 - i * 0.05));
        if (v <= 0 || v >= 1) {
          continue;
        }
        const px = x + (i - 4) * 15 + Math.sin(v * 5 + i) * 8;
        const py = y - 18 - 90 * v * v;
        net.doanTia(px, py, px + Math.sin(v * 5 + i + 0.7) * 9, py - 34 * (1 - v), 4.5, {
          el: mauCucQuang(i / 9),
          alpha: 0.7 * (1 - v),
          age: 0.28,
        });
      }
    },
  });
}
