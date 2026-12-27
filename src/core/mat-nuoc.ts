// Giải bản đồ nước của nền khu (T106, docs/112): tệp .nuoc là từng cặp [số lần, byte], cả chuỗi là mặt nạ 1 bit mỗi ô 8 điểm.
export function giaiNuoc(b: Uint8Array): Uint8Array {
  let dai = 0;
  for (let i = 0; i + 1 < b.length; i += 2) {
    dai += b[i];
  }
  const ra = new Uint8Array(dai);
  let cho = 0;
  for (let i = 0; i + 1 < b.length; i += 2) {
    if (b[i + 1]) {
      ra.fill(b[i + 1], cho, cho + b[i]);
    }
    cho += b[i];
  }
  return ra;
}
