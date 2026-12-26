// Mặt nước, dung nham, biển mây sống (T73, docs/80): một tấm shader nằm ngay trên nền đất, dưới chân mọi vật,
// chỉ vẽ trong mặt nạ nen/nuoc/<khu>.webp. Thiếu mặt nạ, máy yếu hay không có WebGL thì vẫn là nền vẽ sẵn như cũ.
import { taiHinh } from '../assets';
import { fxLite } from '../combat/vfx';
import { MAT_NUOC } from '../data/nuoc';
import { FRAG_NUOC } from './shader-nuoc';
import { dangNet, scene } from './view';

const LOAI = { nuoc: 0, lua: 1, may: 2 };
/** Sâu hơn gLow (10) và bông súng (12), nông hơn nền (0) */
const DEPTH = 1;

let tam: any = null;
let khoa = '';
let dangTai = '';
let hong = false;
const s = { t: 0, mua: 0, dem: 0, loai: 0, mau: new Float32Array(12) };

const tenTam = (k: string) => 'mn_' + k;

function dungTam(): void {
  tam = scene.add
    .shader(
      {
        name: 'MatNuoc',
        fragmentSource: FRAG_NUOC,
        setupUniforms(dat: (ten: string, v: any) => void) {
          const cam = scene.cameras.main;
          dat('uMat', 0);
          dat('uCo', [tam.width, tam.height]);
          dat('uCam', [cam.worldView.x, cam.worldView.y]);
          dat('uT', s.t);
          dat('uMua', s.mua);
          dat('uDem', s.dem);
          dat('uLoai', s.loai);
          for (let i = 0; i < 4; i++) {
            dat('uM' + i, [s.mau[i * 3], s.mau[i * 3 + 1], s.mau[i * 3 + 2]]);
          }
          const a = scene.lights.ambientColor;
          dat('uAmb', [a.r, a.g, a.b]);
        },
      },
      0,
      0,
      16,
      16,
      ['__DEFAULT'],
    )
    .setOrigin(0)
    .setDepth(DEPTH)
    .setVisible(false);
}

function nap(k: string): void {
  if (dangTai === k) {
    return;
  }
  dangTai = k;
  taiHinh(`nen/nuoc/${k}.webp`)
    .then((img) => {
      if (scene && !scene.textures.exists(tenTam(k))) {
        scene.textures.addImage(tenTam(k), img).setFilter(0);
      }
    })
    .catch(() => undefined)
    .finally(() => {
      if (dangTai === k) {
        dangTai = '';
      }
    });
}

/** Sang khu thì nạp trước mặt nạ của khu */
export function napNuoc(bg: string): void {
  if (MAT_NUOC[bg] && dangNet() && !scene.textures.exists(tenTam(bg))) {
    nap(bg);
  }
}

/** Mặt nạ của khu đã sẵn, hoặc khu không có mặt nước */
export const nuocXong = (bg: string): boolean =>
  !MAT_NUOC[bg] || !dangNet() || hong || dangTai !== bg || scene.textures.exists(tenTam(bg));

/**
 * Gọi mỗi khung. bg: tấm nền đang dán, rộng và cao là cỡ bản đồ theo điểm nền.
 * Trả về true nếu mặt nước của khu đang do tấm này vẽ (lớp gợn cũ khỏi vẽ nữa).
 */
export function veNuoc(bg: string, rong: number, cao: number, t: number, mua: number, dem: number): boolean {
  const m = MAT_NUOC[bg];
  if (!m || hong || fxLite || !dangNet() || !scene.lights) {
    tam?.setVisible(false);
    return false;
  }
  if (!scene.textures.exists(tenTam(bg))) {
    nap(bg);
    tam?.setVisible(false);
    return false;
  }
  if (!tam) {
    try {
      dungTam();
    } catch (e) {
      console.warn(e);
      hong = true;
      return false;
    }
  }
  if (khoa !== bg) {
    if (khoa && scene.textures.exists(tenTam(khoa))) {
      scene.textures.remove(tenTam(khoa));
    }
    khoa = bg;
    tam.setTextures([tenTam(bg)]);
    s.loai = LOAI[m.loai];
    m.mau.forEach((c, i) => {
      s.mau[i * 3] = (c >> 16) / 255;
      s.mau[i * 3 + 1] = ((c >> 8) & 255) / 255;
      s.mau[i * 3 + 2] = (c & 255) / 255;
    });
  }
  tam.setSize(rong, cao);
  s.t = t % 3600;
  s.mua = mua;
  s.dem = dem;
  tam.setVisible(true);
  return true;
}
