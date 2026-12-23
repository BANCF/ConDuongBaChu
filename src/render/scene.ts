// Tạo cảnh Phaser, atlas, đèn và hậu kỳ. Chỉ file này và main.ts được import phaser.
import * as Phaser from 'phaser';
import { ATLAS, IMAGES, VFX_FRAMES } from '../assets';
import { emit } from '../core/events';
import { build } from '../core/state';
import {
  DEPTH_TOP,
  ensureGroundTexture,
  ground,
  hasWebGL,
  lightPool,
  scene,
  setActiveGroundKey,
  setGLow,
  setGRays,
  setGTop,
  setGround,
  setHasWebGL,
  setScene,
} from './view';

export function createScene() {
  setScene(this);
  setHasWebGL(scene.renderer.type === 2);
  const addFrames = (key: string, img: HTMLImageElement, frames: typeof ATLAS) => {
    const T = scene.textures.addImage(key, img);
    for (const n in frames) {
      const [x, y, w, h, ax, ay] = frames[n];
      const f = T.add(n, 0, x, y, w, h);
      f.customPivot = true;
      f.pivotX = ax / w;
      f.pivotY = ay / h;
    }
  };
  addFrames('a', IMAGES.atlas, ATLAS);
  addFrames('v', IMAGES.vfx, VFX_FRAMES);
  const initBg = build.reg;
  ensureGroundTexture(initBg, IMAGES[initBg], false);
  setGround(
    scene.add
      .image(0, 0, 'g_' + initBg)
      .setOrigin(0)
      .setDepth(0),
  );
  setActiveGroundKey(initBg);
  setGLow(scene.add.graphics().setDepth(10));
  setGTop(scene.add.graphics().setDepth(DEPTH_TOP + 20));
  setGRays(
    scene.add
      .graphics()
      .setDepth(DEPTH_TOP + 290)
      .setBlendMode(1),
  );
  if (hasWebGL) {
    scene.lights.enable().setAmbientColor(0xffffff);
    ground.setLighting(true);
    for (let i = 0; i < 22; i++) {
      lightPool.push(scene.lights.addLight(0, 0, 10, 0xffffff, 0).setVisible(false));
    }
    try {
      const c = scene.cameras.main;
      Phaser.Actions.AddEffectBloom(c, {
        threshold: 0.84,
        blurRadius: 3,
        blendAmount: 0.5,
      });
      c.filters.external.addVignette(0.5, 0.5, 1, 0.2);
    } catch (e) {
      console.warn(e);
    }
  }
  emit('ready');
}
