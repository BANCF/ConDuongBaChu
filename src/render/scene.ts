// Tạo cảnh Phaser, atlas, đèn và hậu kỳ. Chỉ file này và main.ts được import phaser.
import * as Phaser from 'phaser';
import { ATLAS, IMAGES, VFX_FRAMES } from '../assets';
import { emit } from '../core/events';
import { build } from '../core/state';
import { lamNetDuoc, moLamNetSom } from './lam-net';
import { ensureGroundTexture, setActiveGroundKey } from './nen-khu';
import { chinhSac, dungBong, dungCham } from './sac-canh';
import {
  DEPTH_TOP,
  doiNet,
  ground,
  hasWebGL,
  lightPool,
  net,
  scene,
  setGLow,
  setFog,
  setGRays,
  setGTop,
  setGround,
  setHasWebGL,
  setScene,
} from './view';

/** Vừa mở trang: giao card đồ họa dịch sẵn mọi chương trình, song song với lúc tải hình (T68) */
export function moSom(): void {
  net.moSom();
  moLamNetSom();
}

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
  dungBong(scene.textures);
  dungCham(scene.textures);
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
  // vòng sương Hàn Vụ Lâm: giữa trong suốt, ra mép dày dần, góc phủ kín (màu xanh xám lạnh)
  // vẽ vào canvas trước rồi mới đưa vào Phaser, để GPU nhận đúng ảnh đã vẽ
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const gr = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(180,196,210,0)');
    gr.addColorStop(0.55, 'rgba(180,196,210,0)');
    gr.addColorStop(0.68, 'rgba(180,196,210,0.3)');
    gr.addColorStop(0.8, 'rgba(180,196,210,0.66)');
    gr.addColorStop(0.92, 'rgba(180,196,210,0.82)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 256);
  }
  scene.textures.addCanvas('suong', cv);
  setFog(
    scene.add.graphics().setDepth(DEPTH_TOP + 150),
    scene.add
      .image(0, 0, 'suong')
      .setDepth(DEPTH_TOP + 150)
      .setVisible(false),
  );
  document.body.classList.toggle('lam-net', lamNetDuoc());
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
      chinhSac(c);
      c.filters.external.addVignette(0.5, 0.5, 1, 0.12);
    } catch (e) {
      console.warn(e);
    }
    net.khoiTao();
    // tấm nét dựng bằng canvas dùng chung nên Phaser không tự nạp lại được
    scene.renderer.on('restorewebgl', doiNet);
  }
  emit('ready');
}
