// Dựng mọi khung yêu hình và hư ảnh ra cong-cu/hinh/ra/yeu3d/ (ảnh phóng lớn, chưa phải hình game), rồi chạy dong_goi.py.
// node cong-cu/hinh/yeu3d/dung-het.mjs [tên...]   không ghi tên thì dựng hết; tên: ho_ly3 ho_ly6 ho_ly9 ho xa ung quy hu
// hu/mang: chỉ dựng lại những hư ảnh có tên bắt đầu bằng mang, giữ các khung đã dựng trước
// Cần Chrome (đặt CHROMIUM_PATH nếu không ở chỗ mặc định) và card hình; mỗi khung khoảng một giây trên Intel UHD 630.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moMay } from './may.mjs';
import { mayAnh } from './dung.mjs';
import { huAnh } from './hu_anh.mjs';
import { THAN } from './than.mjs';

const RA = join(dirname(fileURLToPath(import.meta.url)), '..', 'ra', 'yeu3d');
/** điểm ảnh của một điểm trong toạ độ thú */
function chieu(p, o) {
  const d = [0, 1, 2].map((i) => p[i] - o.C[i]), n = (j) => d[0] * o.M[j] + d[1] * o.M[j + 1] + d[2] * o.M[j + 2];
  return [+(o.w / 2 + n(0) / o.dv).toFixed(1), +(o.h / 2 - n(3) / o.dv).toFixed(1)];
}
const chon = process.argv.slice(2);
const can = (t) => !chon.length || chon.includes(t);
const viec = [];
for (const [ten, [dung, nhip, huong, w, h, C]] of Object.entries(THAN)) {
  if (!can(ten)) continue;
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 14; i++) {
      const [yaw, pitch, quay] = huong[r];
      const b = nhip(i);
      const o = { w, h, ss: 4, dv: 1, C, L: [-0.5, 0.85, 0.85], M: mayAnh(yaw, pitch) };
      viec.push({ bo: ten, ten: `${r}-${i}`, k: dung({ huong: r, b: { ...b, quay } }), o, neo: [0, 0, 0] });
    }
}
const le = chon.filter((t) => t.startsWith('hu/')).map((t) => t.slice(3));
if (can('hu') || le.length) for (const v of huAnh()) if (can('hu') || le.some((t) => v.ten.startsWith(t))) viec.push({ bo: 'hu', ...v, ten: v.ten.replace('/', '-') });

const may = await moMay();
const t0 = Date.now();
const so = {};
for (const v of viec) {
  mkdirSync(join(RA, v.bo), { recursive: true });
  const [mau, ma] = await may.ve(v.k, v.o);
  writeFileSync(join(RA, v.bo, v.ten + '.png'), mau);
  writeFileSync(join(RA, v.bo, v.ten + '.ma.png'), ma);
  (so[v.bo] ??= {})[v.ten] = { neo: chieu(v.neo, v.o), hu: v.o.hu ? 1 : 0, ...(v.kem?.chot ? { chot: v.kem.chot.map((p) => chieu(p, v.o)) } : {}) };
}
for (const [bo, s] of Object.entries(so)) {
  const f = join(RA, bo, 'so.json'), cu = bo == 'hu' && !can('hu') && existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  writeFileSync(f, JSON.stringify({ ...cu, ...s }));
}
console.log(viec.length, 'khung', Math.round((Date.now() - t0) / 1000), 'giây');
await may.dong();
