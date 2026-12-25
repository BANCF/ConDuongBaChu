// Dựng nhanh vài khung để chỉnh mô hình: node cong-cu/hinh/yeu3d/thu.mjs <con> <hướng-nhịp>...   rồi python cong-cu/hinh/yeu3d/thu.py [phóng] [cột]
// con: tên trong dung-het.mjs (ho_ly3, ho, ...) hoặc hu; với hu thì ghi tên khung (cuu_vi/0). Ra ở cong-cu/hinh/ra/yeu3d/thu/
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moMay } from './may.mjs';
import { mayAnh } from './dung.mjs';
import { huAnh } from './hu_anh.mjs';
import { THAN } from './than.mjs';

const RA = join(dirname(fileURLToPath(import.meta.url)), '..', 'ra', 'yeu3d', 'thu');
const [con, ...ds] = process.argv.slice(2);
rmSync(RA, { recursive: true, force: true });
mkdirSync(RA, { recursive: true });
const viec = [];
if (con === 'hu') viec.push(...huAnh().filter((v) => !ds.length || ds.some((d) => v.ten.startsWith(d))));
else
  for (const d of ds) {
    const [r, i] = d.split('-').map(Number), [dung, nhip, huong, w, h, C] = THAN[con], [yaw, pitch, quay] = huong[r];
    viec.push({ ten: d, k: dung({ huong: r, b: { ...nhip(i), quay } }), o: { w, h, ss: 4, dv: 1, C, L: [-0.5, 0.85, 0.85], M: mayAnh(yaw, pitch) } });
  }
const may = await moMay();
const t0 = Date.now();
for (const [i, v] of viec.entries()) {
  const [a, b] = await may.ve(v.k, v.o);
  const t = String(i).padStart(3, '0') + (v.o.hu ? '.hu' : '');
  writeFileSync(join(RA, t + '.png'), a);
  writeFileSync(join(RA, t + '.ma.png'), b);
}
console.log(viec.length, 'khung', Date.now() - t0, 'ms');
await may.dong();
