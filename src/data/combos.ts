// Số liệu từng nhịp của chuỗi đòn thường.
import type { ComboStep, HeldId } from '../types';

export const COMBOS: Record<HeldId, ComboStep[]> = {
  // Tay không của nhân vật mới: ba cú đấm, không khí ấn, không chiêu
  tay: [
    {
      duration: 0.34,
      coef: 0.42,
      frames: [5, 7, 7, 7],
    },
    {
      duration: 0.34,
      coef: 0.42,
      frames: [8, 8, 7, 7],
    },
    {
      duration: 0.34,
      coef: 0.7,
      frames: [5, 5, 7, 7],
    },
  ],
  kiem: [
    {
      duration: 0.3,
      coef: 0.62,
      frames: [5, 6, 7, 8],
    },
    {
      duration: 0.3,
      coef: 0.62,
      frames: [8, 7, 6, 6],
    },
    {
      duration: 0.34,
      coef: 0.72,
      frames: [5, 7, 7, 7],
    },
    {
      duration: 0.52,
      coef: 0.95,
      spin: 1,
      frames: [7],
    },
  ],
  dao: [
    {
      duration: 0.5,
      coef: 0.92,
      frames: [5, 6, 7, 8],
    },
    {
      duration: 0.56,
      coef: 1,
      frames: [8, 7, 6, 5],
    },
    {
      duration: 0.82,
      coef: 1.8,
      jump: 1,
      frames: [5, 6, 6, 8],
    },
  ],
  thuong: [
    {
      duration: 0.34,
      coef: 0.76,
      frames: [5, 6, 7, 8],
    },
    {
      duration: 0.42,
      coef: 0.42,
      frames: [7, 5, 7, 7],
    },
    {
      duration: 0.44,
      coef: 0.92,
      frames: [14, 15, 16, 17],
    },
    {
      duration: 0.62,
      coef: 1.5,
      frames: [5, 5, 7, 7],
    },
  ],
  quyen: [
    {
      duration: 0.2,
      coef: 0.35,
      frames: [5, 7, 7, 7],
    },
    {
      duration: 0.2,
      coef: 0.35,
      frames: [8, 8, 7, 7],
    },
    {
      duration: 0.25,
      coef: 0.5,
      frames: [8, 14, 14, 14],
    },
    {
      duration: 0.32,
      coef: 0.68,
      jump: 0.5,
      frames: [2, 2, 3, 3],
    },
    {
      duration: 0.5,
      coef: 0.95,
      frames: [5, 5, 7, 7],
    },
  ],
  cung: [
    {
      duration: 0.32,
      coef: 0.52,
      frames: [5, 6, 7, 7],
    },
    {
      duration: 0.32,
      coef: 0.52,
      frames: [5, 6, 7, 7],
    },
    {
      duration: 0.58,
      coef: 0.36,
      frames: [5, 5, 6, 7],
    },
  ],
  truong: [
    {
      duration: 0.46,
      coef: 0.98,
      frames: [5, 6, 7, 8],
    },
    {
      duration: 0.5,
      coef: 0.62,
      frames: [5, 6, 7, 8],
    },
    {
      duration: 0.8,
      coef: 1.55,
      frames: [6, 6, 8, 8],
    },
  ],
};
