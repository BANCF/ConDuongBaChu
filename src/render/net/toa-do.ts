// Đổi tọa độ thế giới sang điểm ảnh màn hình khớp với view.ts và tự điều chỉnh độ phân giải.

export const MAX_NET_W = 1920;
export const MAX_NET_H = 1080;

export interface KhungNhin {
  /** PAD_X của view.ts */
  padX: number;
  /** PAD_Y của view.ts */
  padY: number;
  /** UNIT của view.ts (1.6) */
  unit: number;
  /** cam.sx của view.ts */
  camX: number;
  /** cam.sy của view.ts */
  camY: number;
  /** zoom số nguyên của view.ts */
  zoom: number;
  /** dpr của view.ts (1 tới 3) */
  dpr: number;
  /** bề rộng màn hình tính bằng điểm ảnh thật (innerWidth * dpr) */
  screenW: number;
  /** chiều cao màn hình tính bằng điểm ảnh thật (innerHeight * dpr) */
  screenH: number;
}

export interface DiemManHinh {
  x: number;
  y: number;
}

/** Đổi tọa độ thế giới (wx, wy, z) sang điểm ảnh màn hình (khớp từng điểm ảnh với #cv và #tx) */
export function worldToScreenPx(wx: number, wy: number, z: number, vp: KhungNhin): DiemManHinh {
  const px = vp.padX + wx * vp.unit;
  const py = vp.padY + wy * vp.unit - z;
  return {
    x: (px - vp.camX) * vp.zoom,
    y: (py - vp.camY) * vp.zoom,
  };
}

/** Đổi bán kính logic sang điểm ảnh màn hình */
export function worldLenToPx(len: number, vp: KhungNhin): number {
  return len * vp.unit * vp.zoom;
}

/** Tính kích thước khung đệm lớp nét cao: đúng dpr thật, không quá 1920x1080, nhân qualityScale */
export function tinhCoDem(cssW: number, cssH: number, dpr: number, qualityScale = 1): { w: number; h: number } {
  const rawW = Math.max(1, Math.round(cssW * dpr));
  const rawH = Math.max(1, Math.round(cssH * dpr));
  const cap = Math.min(1, MAX_NET_W / rawW, MAX_NET_H / rawH);
  const s = cap * Math.max(0.5, Math.min(1, qualityScale));
  return {
    w: Math.max(1, Math.round(rawW * s)),
    h: Math.max(1, Math.round(rawH * s)),
  };
}

/**
 * Tự hạ độ phân giải 1 -> 0.75 -> 0.5 nếu khung hình chậm kéo dài, và nâng lại từng bậc khi đã mượt.
 * Nâng xong mà lại chậm thì lần sau chờ lâu gấp đôi, để không nhảy qua nhảy lại.
 */
export class BoDieuChinhChatLuong {
  scale = 1;
  private emaMs = 16;
  private slowCount = 0;
  private muotMs = 0;
  private choMs = 5000;

  datLai(): void {
    this.scale = 1;
    this.emaMs = 16;
    this.slowCount = 0;
    this.muotMs = 0;
    this.choMs = 5000;
  }

  /** Ghi nhận thời gian giữa hai khung (ms). Trả về true nếu vừa đổi bậc độ phân giải */
  ghiNhan(frameMs: number): boolean {
    if (frameMs <= 0 || frameMs > 250) {
      return false;
    }
    this.emaMs = this.emaMs * 0.92 + frameMs * 0.08;
    if (this.emaMs > 24) {
      this.muotMs = 0;
      this.slowCount++;
      if (this.slowCount >= 45) {
        this.slowCount = 0;
        this.choMs = Math.min(80000, this.choMs * 2);
        if (this.scale > 0.75) {
          this.scale = 0.75;
          this.emaMs = 17;
          return true;
        }
        if (this.scale > 0.5) {
          this.scale = 0.5;
          this.emaMs = 17;
          return true;
        }
      }
    } else if (this.slowCount > 0) {
      this.slowCount--;
    }
    // Máy 60 khung/giây chạy mượt thì trung bình khoảng 16,7ms
    if (this.scale < 1 && this.emaMs < 19) {
      this.muotMs += frameMs;
      if (this.muotMs >= this.choMs) {
        this.muotMs = 0;
        this.scale = this.scale < 0.75 ? 0.75 : 1;
        return true;
      }
    }
    return false;
  }
}
