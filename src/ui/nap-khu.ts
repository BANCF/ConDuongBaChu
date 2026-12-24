// Nạp nền khu khi qua cổng: tải ảnh, che màn trong lúc chờ, tải trước khu kế bên.
import { IMAGES, WATER_MASK, loadZoneAssets } from '../assets';
import { $ } from '../core/env';
import { GATE_FADE_T, refreshZoneMap } from '../core/packs';
import { game } from '../core/state';
import { currentRegion, getZone, world } from '../core/world';
import { REGIONS } from '../data/regions';
import { cam, preloadGroundTexture, resize, showRegion, toPxX, toPxY } from '../render/view';
import { invalidateMinimap } from './minimap';

function syncZoneVisuals() {
  if (!game || game.mode !== 'world' || !world.zone) {
    return;
  }
  const bossTitle = $('#boss b');
  if (bossTitle) {
    bossTitle.textContent = REGIONS[currentRegion()].boss[1];
  }
  showRegion();
  resize();
  invalidateMinimap();
  cam.x = toPxX(game.p.x);
  cam.y = toPxY(game.p.y);
}

/** Vừa sang khu: nền có sẵn thì hiện ngay, chưa có thì che màn trong lúc tải */
export function showZone() {
  if (!game || game.mode !== 'world' || !world.zone) {
    return;
  }
  invalidateMinimap();
  const z = world.zone;
  const bgKey = z.bg ?? z.id;
  if (IMAGES[bgKey] && WATER_MASK[bgKey]) {
    if (game.travel) {
      game.travel.loading = false;
    }
    syncZoneVisuals();
    return;
  }
  const tr = (game.travel ??= { gateId: null, standT: 0, lockGateId: null });
  tr.loading = true;
  if (!tr.fade) {
    tr.fade = { phase: 'in', t: 0, d: GATE_FADE_T, to: z.id, at: null };
  }
  void loadZoneAssets(bgKey)
    .then(() => {
      if (!game || game.mode !== 'world' || world.zone?.id !== z.id) {
        return;
      }
      refreshZoneMap(z);
      syncZoneVisuals();
      if (game.travel) {
        game.travel.loading = false;
      }
    })
    .catch((err) => {
      console.error(err);
      if (game && game.mode === 'world' && world.zone?.id === z.id) {
        if (game.travel) {
          game.travel.loading = false;
        }
        game.zoneNotice = { text: 'Không tải được nền khu. Kiểm tra mạng rồi thử lại.', t: 3 };
      }
    });
}

/** Sắp tới cổng: tải trước nền khu bên kia */
export function prefetchZone() {
  const id = game?.prefetchZone;
  if (!id) {
    return;
  }
  const z = getZone(id);
  if (!z) {
    return;
  }
  const bgKey = z.bg ?? z.id;
  void loadZoneAssets(bgKey)
    .then(() => {
      if (IMAGES[bgKey]) {
        preloadGroundTexture(bgKey, IMAGES[bgKey]);
      }
    })
    .catch(() => undefined);
}
