// Tấm nền khu trong kho hình của Phaser (T01, T68): giữ tối đa hai nền, làm nét từng dải nhỏ qua nhiều khung để không khựng.
// Đang làm dở mà đã phải hiện thì vẽ tạm tấm gốc, xong thì thay; lúc màn còn che (qua cổng) thì làm nhanh hơn.
import { IMAGES, bitNen, evictZoneImage } from '../assets';
import { game } from '../core/state';
import { xongDai, veDai, dongTamDan, type TamDan } from './lam-net';
import { moNen, xongNen } from './tam-net';
import { dangNet, ground, scene } from './view';

const MAX_GROUND_TEXTURES = 2;
/** Card đồ họa được tốn mấy mili giây mỗi khung: lúc đang chơi, và lúc màn còn che */
const GIO_CHOI = 2.5;
const GIO_CHE = 15;
/** Nhiều nhất mấy dải đang nằm chờ trên card */
const GOI_DAU = 6;
/** Chờ nền nét tối đa chừng này rồi cứ mở màn (máy yếu), phần còn lại làm nốt lúc chơi */
export const CHO_NEN_TOI_DA = 1200;

/** Tấm nền khu to gấp mấy lần bản gốc (bản làm nét) */
const nenTo: Record<string, number> = {};
const loadedGroundKeys: string[] = [];
let activeGroundKey = '';

export const getLoadedGroundKeys = (): string[] => [...loadedGroundKeys];

export function setActiveGroundKey(key: string): void {
  activeGroundKey = key;
  ghiKhoa(key);
}

function ghiKhoa(key: string): void {
  const idx = loadedGroundKeys.indexOf(key);
  if (idx >= 0) {
    loadedGroundKeys.splice(idx, 1);
  }
  loadedGroundKeys.push(key);
}

function evictGroundUntil(maxCount: number, protectedKey: string): void {
  while (loadedGroundKeys.length > maxCount) {
    const idx = loadedGroundKeys.findIndex((k) => k !== protectedKey && k !== activeGroundKey);
    const dropIdx = idx >= 0 ? idx : loadedGroundKeys.findIndex((k) => k !== protectedKey);
    if (dropIdx < 0) {
      break;
    }
    const old = loadedGroundKeys.splice(dropIdx, 1)[0];
    if (scene?.textures.exists('g_' + old)) {
      scene.textures.remove('g_' + old);
    }
    evictZoneImage(old);
  }
}

/** Khu đã nạp ảnh gốc. Có khu làm nét dở thì bị bỏ (người đi hướng khác), ảnh của nó phải dọn riêng */
const daNap = new Set<string>();

/** Vừa sang khu mới: ảnh gốc của khu không còn giữ nền, không đang làm nét, không đang chờ thì bỏ */
function donAnh(): void {
  for (const k of daNap) {
    if (k !== activeGroundKey && k !== viec?.key && k !== sau?.key && !loadedGroundKeys.includes(k)) {
      evictZoneImage(k);
      daNap.delete(k);
    }
  }
}

interface Viec {
  key: string;
  img: HTMLImageElement;
  tam: TamDan | null;
  /** đang giải mã ảnh ngoài luồng chính */
  lay: boolean;
  /** đã giao tới hàng nào của tấm gốc */
  y: number;
  /** số hàng của dải tới */
  cho: number;
}
let viec: Viec | null = null;
/** khu kề bên chờ tới lượt */
let sau: { key: string; img: HTMLImageElement } | null = null;
let dangChay = false;

function boViec(): void {
  if (viec?.tam) {
    dongTamDan(viec.tam, false);
  }
  viec = null;
}

/** Dán tấm nền lên cảnh */
function gan(key: string): void {
  ground
    .setVisible(true)
    .setTexture('g_' + key)
    .setOrigin(0)
    .setScale(1 / (nenTo[key] ?? 1));
}

/** Khu đang đứng mà chưa có tấm nét (máy chậm, mất ngữ cảnh): hiện tạm tấm gốc */
export function hienTam(key: string): void {
  if (scene && activeGroundKey === key && !scene.textures.exists('g_' + key) && IMAGES[key]) {
    themGoc(key, IMAGES[key]);
    ghiKhoa(key);
    gan(key);
  }
}

function themGoc(key: string, img: HTMLImageElement): void {
  nenTo[key] = 1;
  scene.textures.addImage('g_' + key, img);
}

function xong(v: Viec): void {
  viec = null;
  const k = xongNen(scene.textures, 'g_' + v.key, v.tam!);
  if (!k) {
    hienTam(v.key);
    return;
  }
  nenTo[v.key] = k;
  if (!loadedGroundKeys.includes(v.key)) {
    evictGroundUntil(MAX_GROUND_TEXTURES - 1, activeGroundKey);
    loadedGroundKeys.push(v.key);
  }
  if (activeGroundKey === v.key && ground) {
    gan(v.key);
  }
}

function nhip(): void {
  if (!viec && sau && scene && !scene.textures.exists('g_' + sau.key)) {
    giaoViec(sau.key, sau.img);
  }
  const v = viec;
  if (!v || !scene) {
    sau = null;
    dangChay = false;
    return;
  }
  requestAnimationFrame(nhip);
  if (!v.tam) {
    if (!v.lay) {
      v.lay = true;
      void bitNen(v.key).then((b) => {
        if (viec === v) {
          v.tam = moNen(v.key, b ?? v.img);
          if (!v.tam) {
            viec = null;
            hienTam(v.key);
          }
        }
        b?.close();
      });
    }
    return;
  }
  // Hỏi card phải vài khung mới có lời đáp, nên giao gối đầu mỗi khung một dải chứ không chờ dải trước (T77):
  // chờ từng dải thì card yếu mất gần một phút mới xong một khu dù chỉ thật sự làm hơn một giây.
  for (let d = xongDai(v.tam); d; d = xongDai(v.tam)) {
    if (d.ms > 0) {
      const gio = game?.travel?.loading ? GIO_CHE : GIO_CHOI;
      v.cho = Math.min(v.cho * 3, Math.max(8, (d.hang * gio) / d.ms));
    } else {
      v.cho = Math.min(256, v.cho * 1.2);
    }
  }
  const bay = v.tam.bay.length;
  if (v.y >= v.img.height) {
    if (!bay) {
      xong(v);
    }
    return;
  }
  if (bay >= GOI_DAU) {
    // card dồn việc: nghỉ khung này, dải tới nhỏ đi
    v.cho = Math.max(8, v.cho * 0.85);
    return;
  }
  const hang = Math.min(v.img.height - v.y, Math.round(v.cho));
  veDai(v.tam, v.y, v.y + hang);
  v.y += hang;
}

function giaoViec(key: string, img: HTMLImageElement): void {
  if (viec?.key === key) {
    return;
  }
  boViec();
  if (sau?.key === key) {
    sau = null;
  }
  viec = { key, img, tam: null, lay: false, y: 0, cho: 8 };
  if (!dangChay) {
    dangChay = true;
    requestAnimationFrame(nhip);
  }
}

/** Nền khu này đã ở mức nét cuối cùng chưa (máy vẽ kiểu cũ thì lúc nào cũng rồi) */
export const nenXong = (key: string): boolean => viec?.key !== key && (!dangNet() || !!scene?.textures.exists('g_' + key));

/** Bảo đảm texture nền 'g_<key>' có trong Phaser và giữ tối đa 2 nền khu trong bộ nhớ hình. */
export function ensureGroundTexture(key: string, img?: HTMLImageElement, makeCurrent = false): boolean {
  if (!scene) {
    return false;
  }
  const texKey = 'g_' + key;
  daNap.add(key);
  if (!scene.textures.exists(texKey)) {
    const src = img ?? IMAGES[key];
    if (!src) {
      return false;
    }
    // Gỡ bớt texture cũ (không đang gắn trên ground) trước khi thêm để không bao giờ vượt quá 2 nền
    evictGroundUntil(MAX_GROUND_TEXTURES - 1, activeGroundKey || key);
    if (dangNet()) {
      giaoViec(key, src);
      if (makeCurrent && ground && game?.travel?.loading) {
        // màn đang che: khỏi đưa tấm gốc lên card, chờ thẳng tấm nét
        ground.setVisible(false);
        activeGroundKey = key;
        donAnh();
        return true;
      }
    }
    themGoc(key, src);
  }
  ghiKhoa(key);
  if (makeCurrent && ground) {
    gan(key);
    activeGroundKey = key;
    evictGroundUntil(MAX_GROUND_TEXTURES, key);
    donAnh();
  }
  return true;
}

/** Sắp tới cổng: làm nét sẵn nền khu bên kia trong lúc đi, khỏi đưa tấm gốc lên card */
export function preloadGroundTexture(key: string, img: HTMLImageElement): void {
  if (!scene || scene.textures.exists('g_' + key)) {
    return;
  }
  daNap.add(key);
  if (dangNet()) {
    // nền đang đứng còn làm dở thì để nó xong đã
    if (viec?.key === activeGroundKey) {
      sau = { key, img };
    } else {
      giaoViec(key, img);
    }
    return;
  }
  ensureGroundTexture(key, img, false);
}

/** Đổi kiểu vẽ: bỏ hết nền đã nạp */
export function boNen(): void {
  boViec();
  sau = null;
  for (const k of loadedGroundKeys.splice(0)) {
    scene.textures.remove('g_' + k);
  }
  activeGroundKey = '';
}
