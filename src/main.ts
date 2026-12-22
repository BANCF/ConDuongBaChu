// Điểm khởi động: nạp tài nguyên, nối sự kiện, chạy vòng lặp 60 bước/giây.
import * as Phaser from 'phaser';
import { loadAssets } from './assets';
import { $ } from './core/env';
import { on } from './core/events';
import { game, loadBuild, running } from './core/state';
import { stepGame } from './core/step';
import { drawFrame } from './render/frame';
import { createScene } from './render/scene';
import { initText } from './render/text';
import './styles/main.css';
import { buildPads, drawHud, initHud } from './ui/hud';
import { initInput } from './ui/input';
import { initMenu, openStage, renderMenu } from './ui/menu';
import { enterGame, showResult } from './ui/screens';

let accumulator = 0;

function onFrame(dt) {
  dt = Math.min(0.05, dt / 1000);
  if (!game) {
    return;
  }
  if (running) {
    if (game.stop > 0) {
      game.stop -= dt;
    } else {
      accumulator += dt;
      while (accumulator >= 1 / 60) {
        accumulator -= 1 / 60;
        stepGame(1 / 60);
      }
    }
  }
  drawFrame();
  drawHud();
}

function boot() {
  document.body.classList.add('ready');
  renderMenu();
  openStage();
}

on('ready', boot);
on('mode', enterGame);
on('loadout', buildPads);
on('over', showResult);

async function start() {
  try {
    await loadAssets();
  } catch (e) {
    $('#load').textContent = 'Không tải được tài nguyên. Kiểm tra mạng rồi tải lại trang.';
    console.error(e);
    return;
  }
  loadBuild();
  initText();
  initHud();
  initInput();
  initMenu();
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'cv',
    width: 320,
    height: 200,
    pixelArt: true,
    roundPixels: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE },
    render: { maxLights: 22, powerPreference: 'high-performance' },
    backgroundColor: '#0b1418',
    scene: {
      create: createScene,
      update(_t: number, dt: number) {
        onFrame(dt);
      },
    },
  } as any);
}

if ((import.meta as any).env?.DEV || location.search.includes('thu')) {
  // cửa sổ cho bài test hình ảnh, không có trong bản phát hành thường
  import('./dev/hook').then((m) => m.expose());
}

start();
