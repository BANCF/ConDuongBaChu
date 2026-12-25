// Cảnh đêm trăng vẽ bằng canvas (T65, docs/71): nền sau lưng nhân vật trong sách, và nền màn đăng nhập, chọn nhân vật.
/** Số giả ngẫu nhiên có hạt giống, để lần nào vẽ cũng ra đúng một cảnh */
const hat = (s: number) => () => {
  s = (s * 16807) % 2147483647;
  return s / 2147483647;
};

/** Đêm trăng, ba lớp núi trong sương. dai: vẽ đài đá có vòng linh văn cho nhân vật đứng, mép tan vào nền sơn mài */
export const canhDem = (w: number, h: number, dai: boolean) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const rnd = hat(11);
  const cx = w / 2;
  const to = (y0: number, y1: number, mau: [number, string][]) => {
    const l = g.createLinearGradient(0, y0, 0, y1);
    mau.forEach(([k, m]) => l.addColorStop(k, m));
    return l;
  };
  const tron = (x: number, y: number, r0: number, r: number, mau: [number, string][]) => {
    const l = g.createRadialGradient(x, y, r0, x, y, r);
    mau.forEach(([k, m]) => l.addColorStop(k, m));
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  };
  g.fillStyle = to(0, h, [
    [0, '#141a3a'],
    [0.45, '#34407a'],
    [0.75, '#7d6f9c'],
    [1, '#2a2440'],
  ]);
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(255,250,225,${0.2 + rnd() * 0.7})`;
    const r = rnd() < 0.12 ? 2 : 1;
    g.fillRect(rnd() * w, rnd() * h * 0.5, r, r);
  }
  // màn rộng: trăng lệch phải, nhường giữa cho bảng
  const mx = dai ? cx : w * 0.8;
  const my = h * (dai ? 0.38 : 0.26);
  const mr = h * (dai ? 0.27 : 0.17);
  tron(mx, my, mr * 0.8, mr * 2.4, [
    [0, 'rgba(255,236,190,.55)'],
    [0.35, 'rgba(255,214,160,.2)'],
    [1, 'rgba(255,200,150,0)'],
  ]);
  g.save();
  g.beginPath();
  g.arc(mx, my, mr, 0, 7);
  g.clip();
  tron(mx - mr * 0.3, my - mr * 0.35, 0, mr * 1.7, [
    [0, '#fffbe6'],
    [0.5, '#ffe9b6'],
    [1, '#e9b878'],
  ]);
  for (const [x, y, r] of [
    [-0.35, -0.2, 0.24],
    [0.28, 0.16, 0.3],
    [0.1, -0.45, 0.14],
    [-0.2, 0.42, 0.18],
  ]) {
    g.fillStyle = 'rgba(214,160,104,.16)';
    g.beginPath();
    g.arc(mx + x * mr, my + y * mr, r * mr, 0, 7);
    g.fill();
  }
  g.restore();
  const nui = (day: number, cao: number, k: number, mau: [number, string][], suong: string) => {
    g.fillStyle = to(day - cao, h, mau);
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 3) {
      const t = (x / w) * 9 * k + k * 4;
      // núi dồn về hai mép, để trống giữa cho nhân vật
      const mep = 0.35 + 0.65 * Math.min(1, Math.abs(x - cx) / (w * 0.36));
      // đỉnh nhọn, thung lũng tròn
      const nhon = (a: number) => (1 - Math.abs(Math.sin(a))) ** 1.25;
      const cong = nhon(t) * 0.58 + nhon(t * 2.3 + 1) * 0.28 + nhon(t * 5.7 + 2) * 0.1 + rnd() * 0.012;
      g.lineTo(x, day - cao * cong * mep);
    }
    g.lineTo(w, h);
    g.fill();
    g.fillStyle = to(day - cao * 0.25, day + cao * 0.5, [
      [0, suong + '00'],
      [0.6, suong + '66'],
      [1, suong + '00'],
    ]);
    g.fillRect(0, day - cao * 0.25, w, cao * 0.75);
  };
  nui(h * 0.72, h * 0.44, 0.8, [[0, '#6f79ad'], [0.6, '#5a5d92'], [1, '#3d3b69']], '#d9c9e6'); // prettier-ignore
  nui(h * 0.82, h * 0.36, 1.25, [[0, '#434a7e'], [0.6, '#33366a'], [1, '#221f45']], '#b9aede'); // prettier-ignore
  nui(h * 0.93, h * 0.26, 1.9, [[0, '#23264d'], [0.7, '#181936'], [1, '#110f26']], '#8f86c4'); // prettier-ignore
  if (!dai) {
    return c;
  }
  // đài đá tròn, vòng linh văn sáng
  const dy = h * 0.925;
  const dx = w * 0.27;
  const bd = (r: number, y: number, mau: string | CanvasGradient, net = 0) => {
    g.beginPath();
    g.ellipse(cx, y, dx * r, dx * r * 0.21, 0, 0, 7);
    if (net) {
      g.lineWidth = net;
      g.strokeStyle = mau;
      g.stroke();
    } else {
      g.fillStyle = mau;
      g.fill();
    }
  };
  tron(cx, dy, 0, dx * 1.5, [
    [0, 'rgba(255,200,110,.42)'],
    [1, 'rgba(255,180,90,0)'],
  ]);
  bd(1.06, dy + h * 0.022, '#0c0916');
  bd(1.03, dy + h * 0.014, '#4a3a3c');
  bd(1, dy, to(dy - dx * 0.2, dy + dx * 0.2, [[0, '#a08c8a'], [1, '#5b4a50']])); // prettier-ignore
  bd(0.98, dy, 'rgba(255,236,200,.5)', 1.5);
  g.shadowColor = '#ffb84a';
  g.shadowBlur = h * 0.02;
  bd(0.86, dy, '#ffdf8e', h * 0.0055);
  bd(0.62, dy, '#ffd070', h * 0.004);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.strokeStyle = '#ffe2a0';
    g.lineWidth = h * 0.004;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * dx * 0.67, dy + Math.sin(a) * dx * 0.67 * 0.21);
    g.lineTo(cx + Math.cos(a + (i % 2 ? 0.12 : -0.12)) * dx * 0.81, dy + Math.sin(a) * dx * 0.81 * 0.21);
    g.stroke();
  }
  g.shadowBlur = 0;
  // mép tan dần vào nền sơn mài
  g.globalCompositeOperation = 'destination-in';
  const m = g.createRadialGradient(0, 0, 0.62, 0, 0, 1);
  m.addColorStop(0, '#000');
  m.addColorStop(1, '#0000');
  g.setTransform(w * 0.56, 0, 0, h * 0.62, cx, h * 0.52);
  g.fillStyle = m;
  g.fillRect(-1, -1, 2, 2);
  return c;
};

/** Nền rộng cho các màn ngoài game, đặt vào biến CSS --canh */
export function datCanhDem(): void {
  const u = canhDem(1600, 900, false).toDataURL('image/webp', 0.9);
  document.documentElement.style.setProperty('--canh', `url(${u})`);
}
