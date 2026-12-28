// Xếp chỗ cho tên nổi trên đầu người và quái để chữ không đè lên nhau. Không vẽ gì, chỉ tính.
/** Chữ canh giữa theo x, y là chân chữ */
export interface LabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

const PAD = 2;

export const boxesTouch = (a: LabelBox, b: LabelBox) =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w + PAD * 2 && a.y - a.h < b.y + PAD && b.y - b.h < a.y + PAD;

/**
 * Tìm chỗ cho một dòng tên: chỗ gốc, vướng thì nhấc lên ngay trên chữ đang chắn, tối đa `lift` lần. Hết chỗ thì trả null, tức là không vẽ.
 * Chỗ tìm được ghi luôn vào `taken`, nên gọi theo thứ tự quan trọng trước.
 */
export function placeLabel(taken: LabelBox[], want: LabelBox, lift = 0): LabelBox | null {
  let at = want;
  for (let i = 0; ; i++) {
    const wall = taken.find((t) => boxesTouch(t, at));
    if (!wall) {
      taken.push(at);
      return at;
    }
    if (i >= lift) {
      return null;
    }
    at = { ...at, y: wall.y - wall.h - PAD };
  }
}

/**
 * Xếp tên quái sao cho không đè tên khác (`taken`) và tuyệt đối không đè khung thân nhân vật (`heroBox`, T122).
 * Khi vướng thân người: thử đặt dưới chân quái hoặc nhích sang trái/phải thân người; hết chỗ hợp lệ thì trả null để ẩn.
 */
export function placeFoeLabel(
  taken: LabelBox[],
  heroBox: LabelBox | null,
  want: LabelBox,
  belowY: number,
  maxW: number,
  maxH: number,
  margin = 4,
): LabelBox | null {
  const clampX = (x: number) => {
    const half = want.w * 0.5 + margin;
    return half * 2 >= maxW ? maxW * 0.5 : Math.max(half, Math.min(maxW - half, x));
  };
  const fits = (x: number, y: number): LabelBox | null => {
    const cx = clampX(x);
    if (y - want.h < margin || y > maxH - margin) {
      return null;
    }
    const at: LabelBox = { x: cx, y, w: want.w, h: want.h };
    if (heroBox && boxesTouch(heroBox, at)) {
      return null;
    }
    for (let i = 0; i < taken.length; i++) {
      if (boxesTouch(taken[i], at)) {
        return null;
      }
    }
    return at;
  };

  // 1. Vị trí mặc định trên đầu quái; nếu chỉ vướng chữ khác (không vướng thân người) thì nhấc lên 1 dòng
  const base = fits(want.x, want.y);
  if (base) {
    taken.push(base);
    return base;
  }
  const wantBox: LabelBox = { x: clampX(want.x), y: want.y, w: want.w, h: want.h };
  const hitHero = !!(heroBox && boxesTouch(heroBox, wantBox));
  if (!hitHero) {
    const wall = taken.find((t) => boxesTouch(t, wantBox));
    if (wall) {
      const lifted = fits(want.x, wall.y - wall.h - PAD);
      if (lifted) {
        taken.push(lifted);
        return lifted;
      }
    }
  }

  // 2. Vướng thân người hoặc không nhấc lên được: thử dưới chân quái và hai bên thân người
  const gap = PAD + 4;
  const sideRight = heroBox ? heroBox.x + heroBox.w * 0.5 + want.w * 0.5 + gap : want.x + want.w * 0.6;
  const sideLeft = heroBox ? heroBox.x - heroBox.w * 0.5 - want.w * 0.5 - gap : want.x - want.w * 0.6;
  const preferRight = !heroBox || want.x >= heroBox.x;
  const ben1 = preferRight ? sideRight : sideLeft;
  const ben2 = preferRight ? sideLeft : sideRight;
  const ngayDuoiNguoi = !!(heroBox && Math.abs(want.x - heroBox.x) < heroBox.w * 0.72);

  const candidates: [number, number][] = ngayDuoiNguoi
    ? [
        [want.x, belowY],
        [ben1, belowY],
        [ben2, belowY],
        [ben1, want.y],
        [ben2, want.y],
        [want.x, belowY + want.h + gap],
      ]
    : [
        [ben1, want.y],
        [want.x, belowY],
        [ben2, want.y],
        [ben1, belowY],
        [ben2, belowY],
        [want.x, belowY + want.h + gap],
      ];

  for (let i = 0; i < candidates.length; i++) {
    const ok = fits(candidates[i][0], candidates[i][1]);
    if (ok) {
      taken.push(ok);
      return ok;
    }
  }
  return null;
}
