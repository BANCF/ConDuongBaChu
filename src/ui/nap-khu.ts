// Nạp nền khu khi qua cổng: tải ảnh, che màn trong lúc chờ, tải trước khu kế bên.
import { IMAGES, WATER_MASK, loadZoneAssets } from '../assets';
import { $ } from '../core/env';
import { foeSpriteInfo } from '../core/foes';
import { GATE_FADE_T, refreshZoneMap } from '../core/packs';
import { game } from '../core/state';
import { currentRegion, getZone, world } from '../core/world';
import { REGIONS } from '../data/regions';
import { napNuoc, nuocXong } from '../render/nuoc';
import { CHO_NEN_TOI_DA, hienTam, nenXong, preloadGroundTexture } from '../render/nen-khu';
import { napVe, veXong } from '../render/khung-ve';
import { cam, dangNet, resize, scene, showRegion, toPxX, toPxY } from '../render/view';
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

/** Nạp sẵn hình vẽ lại của mọi vật, người, quái có mặt trong khu (T72) */
function napVeKhu() {
  if (!dangNet()) {
    return;
  }
  const ds = new Set<string>();
  for (const l of [world.props, world.deco, world.water]) {
    for (const q of l) {
      ds.add(q.f);
    }
  }
  if (world.zone?.npcs?.length) {
    ds.add('n/0');
  }
  if (world.zone?.tran || world.zone?.gates.length) {
    ds.add('dai/cong_khu');
  }
  for (const e of game.foes) {
    const i = foeSpriteInfo(e);
    ds.add(`${i.prefix}${i.sprite}/0`);
  }
  napVe(scene.textures, ds);
}

/** Nền đã tải xong thì dán lên, rồi giữ màn che thêm một nhịp cho tấm nền nét hẳn (quá lâu thì thôi, làm nốt lúc chơi) */
function moMan(bgKey: string, id: string) {
  napNuoc(bgKey);
  napVeKhu();
  const xong = () => nenXong(bgKey) && nuocXong(bgKey) && veXong();
  if (!xong()) {
    cheMan(id);
  }
  syncZoneVisuals();
  const het = performance.now() + CHO_NEN_TOI_DA;
  const xem = () => {
    if (!game || game.mode !== 'world' || world.zone?.id !== id) {
      return;
    }
    if (!xong() && performance.now() < het) {
      requestAnimationFrame(xem);
      return;
    }
    hienTam(bgKey);
    if (game.travel) {
      game.travel.loading = false;
    }
  };
  xem();
}

function cheMan(id: string) {
  const tr = (game.travel ??= { gateId: null, standT: 0, lockGateId: null });
  tr.loading = true;
  if (!tr.fade) {
    tr.fade = { phase: 'in', t: 0, d: GATE_FADE_T, to: id, at: null };
  }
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
    moMan(bgKey, z.id);
    return;
  }
  cheMan(z.id);
  void loadZoneAssets(bgKey)
    .then(() => {
      if (!game || game.mode !== 'world' || world.zone?.id !== z.id) {
        return;
      }
      refreshZoneMap(z);
      moMan(bgKey, z.id);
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
