// Trạng thái phím, chuột, cần ảo.
import type { Point } from '../types';
import { game } from './state';

export const keys: Record<string, number> = {};

export let mouse: { x: number; y: number; on: boolean; down: boolean; r?: boolean } = {
  x: 0,
  y: 0,
  on: false,
  down: false,
};

export let joystick: Point | null = null;

export let heldPads: Record<string, number> = {};

export const moveInput = () => {
  if (game.mode == 'menu') {
    return {
      x: 0,
      y: 0,
    };
  }
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (joystick) {
    x = joystick.x;
    y = joystick.y;
  }
  const l = Math.hypot(x, y);
  return l > 1
    ? {
        x: x / l,
        y: y / l,
      }
    : {
        x,
        y,
      };
};

export function setHeldPads(value) {
  heldPads = value;
}

export function setMouse(value) {
  mouse = value;
}

export function setJoystick(value) {
  joystick = value;
}
