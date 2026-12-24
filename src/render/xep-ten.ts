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
