// Bảng ba màu (lõi, sáng, đậm) theo tám linh căn và bộ ngẫu nhiên riêng cho lớp vẽ nét cao.
import type { ElementId } from '../../types';

export type Rgb3 = readonly [number, number, number];

export interface MauBaTang {
  /** màu lõi trắng hoặc sáng rực */
  loi: Rgb3;
  /** màu sáng chủ đạo */
  sang: Rgb3;
  /** màu đậm ở viền và tàn dư */
  dam: Rgb3;
}

function hexToRgb(hex: string): Rgb3 {
  const s = hex.startsWith('#') ? hex.slice(1) : hex;
  const n = parseInt(s.length === 3 ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2] : s.slice(0, 6), 16);
  if (Number.isNaN(n)) {
    return [1, 1, 1];
  }
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function mix3(a: Rgb3, b: Rgb3, t: number): Rgb3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Bảng ba màu cho đủ tám hệ trong src/data/elements.ts */
export const BANG_MAU_HE: Record<ElementId, MauBaTang> = {
  hoa: {
    loi: hexToRgb('#fff3c0'),
    sang: hexToRgb('#ff7a1e'),
    dam: hexToRgb('#b3140a'),
  },
  bang: {
    loi: hexToRgb('#ffffff'),
    sang: hexToRgb('#7fe6ff'),
    dam: hexToRgb('#2a6ad0'),
  },
  loi: {
    loi: hexToRgb('#ffffff'),
    sang: hexToRgb('#b58cff'),
    dam: hexToRgb('#4a1fd0'),
  },
  kim: {
    loi: hexToRgb('#fff6d0'),
    sang: hexToRgb('#ffc933'),
    dam: hexToRgb('#b35a00'),
  },
  moc: {
    loi: hexToRgb('#f0ffd0'),
    sang: hexToRgb('#6fe04a'),
    dam: hexToRgb('#0e6b2a'),
  },
  thuy: {
    loi: hexToRgb('#e6fbff'),
    sang: hexToRgb('#3aa0ff'),
    dam: hexToRgb('#0a2fae'),
  },
  tho: {
    loi: hexToRgb('#fff0d0'),
    sang: hexToRgb('#e0a050'),
    dam: hexToRgb('#6b3a14'),
  },
  phong: {
    loi: hexToRgb('#f4fff6'),
    sang: hexToRgb('#7fffc0'),
    dam: hexToRgb('#0f8f7a'),
  },
};

/** Các tông phụ ngoài tám linh căn */
export const BANG_MAU_PHU: Record<string, MauBaTang> = {
  trang: {
    loi: hexToRgb('#ffffff'),
    sang: hexToRgb('#dceaff'),
    dam: hexToRgb('#6d88c4'),
  },
  bui: {
    loi: hexToRgb('#d8c4a4'),
    sang: hexToRgb('#9c8464'),
    dam: hexToRgb('#423424'),
  },
  khoi: {
    loi: hexToRgb('#9ca4b4'),
    sang: hexToRgb('#545a68'),
    dam: hexToRgb('#181a24'),
  },
  huyet: {
    loi: hexToRgb('#ffe0e4'),
    sang: hexToRgb('#ff3858'),
    dam: hexToRgb('#7c0a1e'),
  },
  hong: {
    loi: hexToRgb('#fff4fa'),
    sang: hexToRgb('#ff9cc8'),
    dam: hexToRgb('#b82868'),
  },
  tim: {
    loi: hexToRgb('#f8e8ff'),
    sang: hexToRgb('#b870ff'),
    dam: hexToRgb('#481488'),
  },
};

const customCache = new Map<string, MauBaTang>();

/** Dựng bảng ba màu từ một mã hex tùy chỉnh (ví dụ màu riêng của chiêu tông môn) */
export function mauTuHex(hex: string): MauBaTang {
  const key = hex.toLowerCase();
  const cached = customCache.get(key);
  if (cached) {
    return cached;
  }
  const base = hexToRgb(key);
  const res: MauBaTang = {
    loi: mix3(base, [1, 0.99, 0.96], 0.72),
    sang: base,
    dam: [base[0] * 0.42, base[1] * 0.34, base[2] * 0.48],
  };
  if (customCache.size > 128) {
    customCache.clear();
  }
  customCache.set(key, res);
  return res;
}

/** Lấy bảng ba màu từ tên hệ, tông phụ hoặc mã hex */
export function layMau(id?: string): MauBaTang {
  if (!id) {
    return BANG_MAU_PHU.trang;
  }
  if (id in BANG_MAU_HE) {
    return BANG_MAU_HE[id as ElementId];
  }
  if (id in BANG_MAU_PHU) {
    return BANG_MAU_PHU[id];
  }
  if (id.startsWith('#')) {
    return mauTuHex(id);
  }
  return BANG_MAU_PHU.trang;
}

/** Pha hai bảng ba màu khi chiêu có song linh căn */
export function phaMau(a: MauBaTang, b: MauBaTang, t = 0.5): MauBaTang {
  return {
    loi: mix3(a.loi, b.loi, t),
    sang: mix3(a.sang, b.sang, t),
    dam: mix3(a.dam, b.dam, t),
  };
}

/** Bộ ngẫu nhiên riêng (xorshift32) chỉ dùng cho hình ảnh, không đụng vào rand() của luật chơi */
let rngState = 0x51a7c3d9;

export function datHatNgauNhien(seed: number): void {
  rngState = seed >>> 0 || 0x51a7c3d9;
}

export function netRand(): number {
  let x = rngState;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  rngState = x >>> 0;
  return rngState / 4294967296;
}

export function netRange(lo: number, hi: number): number {
  return lo + (hi - lo) * netRand();
}

/** Băm tất định theo hai số thực để tạo hạt giống ổn định theo vị trí */
export function hashPos(x: number, y: number): number {
  const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return h - Math.floor(h);
}
