// Ngọc liên hoàn dưới thanh máu: vẽ sẵn viên tắt và viên sáng thành hình.
// Trước đây dùng bóng đổ và chuyển màu CSS; trình duyệt phải dựng lối vẽ mới ngay lúc ra chiêu đầu nên khựng gần 0,3 giây (đo ở T75).

const CO = 72;
const nho = new Map<string, string>();

/** Hình một viên ngọc cắt cạnh, viền vàng; `mau` trống là viên chưa tích */
export function hinhNgoc(mau: string): string {
  const co = nho.get(mau);
  if (co !== undefined) {
    return co;
  }
  const c = document.createElement('canvas');
  c.width = c.height = CO;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const m = CO / 2;
  const thoi = (r: number) => {
    g.beginPath();
    g.moveTo(m, m - r);
    g.lineTo(m + r, m);
    g.lineTo(m, m + r);
    g.lineTo(m - r, m);
    g.closePath();
  };
  const loang = (r: number, moc: [number, string][]) => {
    const q = g.createRadialGradient(m, m, 0, m, m, r);
    moc.forEach(([k, s]) => q.addColorStop(k, s));
    g.fillStyle = q;
  };
  // quầng: viên sáng tỏa màu hệ, viên tắt chỉ có bóng tối cho nổi trên nền sáng
  loang(
    m,
    mau
      ? [
          [0.25, mau],
          [0.55, mau + '70'],
          [1, mau + '00'],
        ]
      : [
          [0.4, '#000000b0'],
          [0.8, '#00000000'],
        ],
  );
  g.fillRect(0, 0, CO, CO);
  thoi(25);
  g.fillStyle = mau ? '#5a3712' : '#1a1220';
  g.fill();
  thoi(23);
  g.fillStyle = mau ? '#ffe3a0' : '#a87b42';
  g.fill();
  thoi(18.5);
  g.fillStyle = mau || '#241d30';
  g.fill();
  // bốn mặt cắt: trái trên sáng nhất, phải dưới tối nhất
  const mat = (x: number, y: number, x2: number, y2: number, s: string) => {
    g.beginPath();
    g.moveTo(m, m);
    g.lineTo(m + x, m + y);
    g.lineTo(m + x2, m + y2);
    g.closePath();
    g.fillStyle = s;
    g.fill();
  };
  const r = 18.5;
  mat(-r, 0, 0, -r, mau ? '#ffffffa0' : '#ffffff26');
  mat(0, -r, r, 0, mau ? '#ffffff38' : '#ffffff0d');
  mat(-r, 0, 0, r, mau ? '#00000024' : '#00000040');
  mat(0, r, r, 0, mau ? '#0000006a' : '#00000080');
  thoi(8);
  g.fillStyle = mau ? '#ffffffb8' : '#ffffff14';
  g.fill();
  const url = c.toDataURL();
  nho.set(mau, url);
  return url;
}

/** Vòng sáng nở ra khi một ô chiêu hồi xong, trắng ngả vàng */
export function hinhVongO(): string {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.strokeStyle = '#fff6d0';
  g.shadowColor = '#ffd36a';
  for (const [day, mo, dam] of [
    [4, 22, 1],
    [4, 10, 1],
    [3, 0, 1],
  ]) {
    g.lineWidth = day;
    g.shadowBlur = mo;
    g.globalAlpha = dam;
    g.beginPath();
    g.roundRect(24, 24, 80, 80, 8);
    g.stroke();
  }
  return c.toDataURL();
}
