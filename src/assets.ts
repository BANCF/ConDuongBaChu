// Nạp hình, nền đất, vùng nước và âm thanh trước khi mở game.
// Bản một file (npm run build:mot-file) nhét sẵn dữ liệu vào window.__TAI_NGUYEN__ nên không cần tải.
import type { BodySheet } from './render/ngoai-hinh';
import { BODIES } from './data/ngoai-hinh';
import { giaiNuoc } from './core/mat-nuoc';
import { HIEU_KHUNG } from './data/danh-hieu';
import { SAN_DA } from './data/san-da';
import type { AtlasFrame, RegionId, VfxAnim } from './types';

export const ATLAS: Record<string, AtlasFrame> = {};
/** Khung hiệu ứng chiêu ở vfx.webp (tên bắt đầu bằng v/) và nhịp từng hiệu ứng */
export const VFX_FRAMES: Record<string, AtlasFrame> = {};
export const VFX_ANIM: Record<string, VfxAnim> = {};

/** Nạp vfx.json đã đọc thành chữ */
export function readVfx(text: string): void {
  const j = JSON.parse(text);
  Object.assign(VFX_FRAMES, j.f);
  Object.assign(VFX_ANIM, j.a);
}
/** Cách ghép thân nhân vật với màu, vũ khí và đồ mặc (T13), xem render/ngoai-hinh.ts */
export const BODY_SHEET = {} as BodySheet;
/** Bit 1 = ô nước 8x8 điểm ảnh, xem core/world.ts */
export const WATER_MASK: Record<string, Uint8Array> = {};
export const IMAGES: Record<string, HTMLImageElement> = {};
/** Nền khu thu còn một nửa cho hai bản đồ: giải mã ngoài luồng chính, nên lần đầu vào khu không khựng */
export const MAP_BG: Record<string, ImageBitmap> = {};
export const SOUNDS: Record<string, ArrayBuffer> = {};

export const REGION_IDS: RegionId[] = ['tuyet', 'truc', 'viem', 'dao'];
const REGION_SET = new Set<string>(REGION_IDS);
const zoneLoads = new Map<string, Promise<void>>();

/** Mặt nạ sân lát đá (T77): thiếu thì sân giữ gạch kẻ sẵn trong tấm nền */
const sanDa = async (bgKey: string): Promise<void> => {
  if (SAN_DA.includes(bgKey) && !IMAGES['da/' + bgKey]) {
    await taiHinh(`nen/da/${bgKey}.webp`)
      .then((i) => (IMAGES['da/' + bgKey] = i))
      .catch(() => undefined);
  }
};

/** Nạp theo yêu cầu ảnh nền và mặt nạ nước của một khu (gộp các lần gọi trùng nhau). */
export function loadZoneAssets(bgKey: string): Promise<void> {
  if (IMAGES[bgKey] && WATER_MASK[bgKey]) {
    return Promise.resolve();
  }
  const existing = zoneLoads.get(bgKey);
  if (existing) {
    return existing;
  }
  const jobs: Promise<unknown>[] = [];
  if (!IMAGES[bgKey]) {
    jobs.push(
      taiHinh(`nen/${bgKey}.webp`).then((i) => {
        IMAGES[bgKey] = i;
        return smallBg(bgKey, i.width);
      }),
    );
  }
  if (!WATER_MASK[bgKey]) {
    jobs.push(bytes(`nen/${bgKey}.nuoc`).then((b) => (WATER_MASK[bgKey] = giaiNuoc(new Uint8Array(b)))));
  }
  jobs.push(sanDa(bgKey));
  const p = Promise.all(jobs)
    .then(() => undefined)
    .finally(() => {
      zoneLoads.delete(bgKey);
    });
  zoneLoads.set(bgKey, p);
  return p;
}

/**
 * Đúng một nửa thì mức 'low' cho ra trung bình của bốn điểm gốc: mịn mà rẻ ('high' làm kẹt luồng chính 30 tới 60 ms).
 * Máy không có createImageBitmap, hoặc thu hỏng: bản đồ dựng thẳng từ tấm nền to như trước.
 */
async function smallBg(bgKey: string, width: number): Promise<void> {
  try {
    const blob = new Blob([await bytes(`nen/${bgKey}.webp`)]);
    MAP_BG[bgKey] = await createImageBitmap(blob, { resizeWidth: width >> 1, resizeQuality: 'low' });
  } catch {
    delete MAP_BG[bgKey];
  }
}

/** Tấm nền giải mã sẵn ngoài luồng chính để đưa lên card đồ họa cho nhanh; dùng xong phải close(). Máy không làm được thì trống */
export async function bitNen(bgKey: string): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(new Blob([await bytes(`nen/${bgKey}.webp`)]));
  } catch {
    return null;
  }
}

/** Giải phóng ảnh HTMLImageElement của khu không còn giữ trong bộ nhớ hình. */
export function evictZoneImage(bgKey: string): void {
  if (!REGION_SET.has(bgKey)) {
    delete IMAGES[bgKey];
    MAP_BG[bgKey]?.close();
    delete MAP_BG[bgKey];
  }
}
export const SOUND_IDS = [
  'arrow_hit',
  'arrow_shoot',
  'boss_roar',
  'break_pot',
  'chop',
  'crit',
  'explosion',
  'fireball',
  'freeze',
  'hit_heavy',
  'level_up',
  'magic_cast',
  'magic_hit',
  'parry',
  'portal',
  'punch',
  'slash',
  'swing',
  'unlock',
];

declare global {
  interface Window {
    __TAI_NGUYEN__?: Record<string, string>;
  }
}

const base = (import.meta as any).env?.BASE_URL ?? '/';

function fromBase64(text: string): ArrayBuffer {
  const raw = atob(text);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}

/** Địa chỉ một hình trong public/assets để đặt vào thẻ img */
export function assetUrl(file: string): string {
  const inline = window.__TAI_NGUYEN__?.[file];
  const type = file.endsWith('.webp') ? 'webp' : 'png';
  return inline ? `data:image/${type};base64,${inline}` : `${base}assets/${file}`;
}

/** Mạng điện thoại hay rớt giữa chừng: thử thêm hai lần, cách nhau một rồi ba giây */
async function retry<T>(f: () => Promise<T>): Promise<T> {
  for (const wait of [1000, 3000]) {
    try {
      return await f();
    } catch {
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  return f();
}

async function bytes(file: string): Promise<ArrayBuffer> {
  const inline = window.__TAI_NGUYEN__?.[file];
  if (inline) return fromBase64(inline);
  return retry(async () => {
    const res = await fetch(`${base}assets/${file}`);
    if (!res.ok) throw new Error(`Không tải được ${file} (${res.status})`);
    return res.arrayBuffer();
  });
}

/** Tải một hình trong public/assets, giải mã xong mới trả về */
export const taiHinh = (file: string): Promise<HTMLImageElement> =>
  retry(async () => {
    const img = new Image();
    img.src = assetUrl(file);
    await img.decode().catch(() => {
      throw new Error(`Không tải được ${file}`);
    });
    return img;
  });

/** Tranh khung danh hiệu theo độ quý */
export const hieuTep = (ph: number): string => `hinh/hieu/hieu_${ph}.webp`;

/** Nạp mọi thứ cần trước khi mở game. onPart nhận phần đã tải, từ 0 tới 1. */
export async function loadAssets(onPart: (part: number) => void = () => undefined): Promise<void> {
  const jobs: Promise<unknown>[] = [
    bytes('hinh/atlas.json').then((b) => Object.assign(ATLAS, JSON.parse(new TextDecoder().decode(b)))),
    taiHinh('hinh/atlas.webp').then((i) => (IMAGES.atlas = i)),
    bytes('hinh/vfx.json').then((b) => readVfx(new TextDecoder().decode(b))),
    taiHinh('hinh/vfx.webp').then((i) => (IMAGES.vfx = i)),
    bytes('hinh/than/than.json').then((b) => Object.assign(BODY_SHEET, JSON.parse(new TextDecoder().decode(b)))),
    ...['do', ...Object.keys(BODIES)].map((b) => taiHinh(`hinh/than/${b}.png`).then((i) => (IMAGES['than/' + b] = i))),
  ];
  // thiếu tấm chân dung thì khung thoại dùng hình đứng như cũ (T50)
  jobs.push(
    taiHinh('hinh/chan-dung.webp')
      .then((i) => (IMAGES.chanDung = i))
      .catch(() => undefined),
  );
  // khung danh hiệu (T108): thiếu thì chỉ còn dòng chữ như cũ
  for (const ph of HIEU_KHUNG.keys()) {
    jobs.push(
      taiHinh(hieuTep(ph))
        .then((i) => (IMAGES[`hieu${ph}`] = i))
        .catch(() => undefined),
    );
  }
  // vân mặt đất (T68): thiếu thì nền trơn như cũ
  jobs.push(
    taiHinh('hinh/chat-dat.webp')
      .then((i) => (IMAGES.chatDat = i))
      .catch(() => undefined),
  );
  for (const r of REGION_IDS) {
    jobs.push(sanDa(r));
    jobs.push(taiHinh(`nen/${r}.webp`).then((i) => (IMAGES[r] = i)));
    jobs.push(bytes(`nen/${r}.nuoc`).then((b) => (WATER_MASK[r] = giaiNuoc(new Uint8Array(b)))));
  }
  // thiếu một tiếng thì game vẫn chơi được
  for (const s of SOUND_IDS)
    jobs.push(
      bytes(`am-thanh/${s}.mp3`)
        .then((b) => (SOUNDS[s] = b))
        .catch(() => undefined),
    );
  // tấm atlas nặng bằng mọi thứ khác cộng lại nên tính nửa đường
  let done = 0;
  jobs.forEach((j, i) => {
    const weight = i === 1 ? 0.5 : 0.5 / (jobs.length - 1);
    void j.then(
      () => onPart(Math.min(1, (done += weight))),
      () => undefined,
    );
  });
  await Promise.all(jobs);
}
