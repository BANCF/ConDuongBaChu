// Cửa sổ window.T cho bài test hình ảnh và để thử nhanh trong Console khi chạy npm run dev.
import { seedSeals } from '../combat/seals';
import { spawnFoe } from '../core/foes';
import { keys } from '../core/input';
import { enterZone } from '../core/packs';
import { skillSlots } from '../core/rules';
import { build, game, setRunning, startMode } from '../core/state';
import { stepGame } from '../core/step';
import { world } from '../core/world';
import { getLoadedGroundKeys, hasWebGL, scene } from '../render/view';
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
    info: () => ({
      webgl: hasWebGL,
      fps: scene?.game.loop.actualFps,
      groundKeys: getLoadedGroundKeys(),
      phaserGroundTextures: scene ? Object.keys(scene.textures.list).filter((k: string) => k.startsWith('g_')) : [],
    }),
  };
}
