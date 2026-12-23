// Cửa sổ window.T cho bài test hình ảnh và để thử nhanh trong Console khi chạy npm run dev.
import { IMAGES, WATER_MASK } from '../assets';
import { seedSeals } from '../combat/seals';
import { spawnFoe } from '../core/foes';
import { keys } from '../core/input';
import { enterZone } from '../core/packs';
import { skillSlots } from '../core/rules';
import { build, game, setRunning, startMode } from '../core/state';
import { stepGame } from '../core/step';
import { world } from '../core/world';
import { cam, dpr, getLoadedGroundKeys, hasWebGL, scene, toPxX, toPxY, zoom } from '../render/view';
import { castNow, castSlot } from '../skills';

export function expose() {
  (window as any).T = {
    get game() {
      return game;
    },
    get build() {
      return build;
    },
    get world() {
      return world;
    },
    setBuild: (b: any) => Object.assign(build, b),
    startMode,
    enterZone,
    setRunning,
    stepGame,
    castNow,
    castSlot,
    skillSlots,
    seedSeals,
    spawnFoe,
    keys,
    toScreen: (x: number, y: number) => ({
      x: ((toPxX(x) - (cam.sx ?? 0)) * zoom) / dpr,
      y: ((toPxY(y) - (cam.sy ?? 0)) * zoom) / dpr,
    }),
    info: () => ({
      webgl: hasWebGL,
      fps: scene?.game.loop.actualFps,
      groundKeys: getLoadedGroundKeys(),
      phaserGroundTextures: scene ? Object.keys(scene.textures.list).filter((k: string) => k.startsWith('g_')) : [],
      phaserTotalTextures: scene ? Object.keys(scene.textures.list).length : 0,
      zoneImages: Object.keys(IMAGES).filter((k) => k.startsWith('bt_')),
      zoneMasks: Object.keys(WATER_MASK).filter((k) => k.startsWith('bt_')),
    }),
  };
}
