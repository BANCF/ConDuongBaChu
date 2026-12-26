// Dựng tọa kỵ và linh thú (T59, docs/87) ra cong-cu/hinh/ra/ky/, để mau_ky.py ghép tờ mẫu cho bộ vẽ tranh. node cong-cu/hinh/yeu3d/dung-ky.mjs [tên...]
// Mỗi khung kèm một file json: góc máy, chỗ người ngồi. Cần Chrome và card hình như dung-het.mjs, mỗi khung khoảng ba giây.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mayAnh } from './dung.mjs';
import { moMay } from './may.mjs';
import { LINH_THU, TOA_KY } from './toa-ky.mjs';

const RA = join(dirname(fileURLToPath(import.meta.url)), '..', 'ra', 'ky');
// một dáng đứng rồi bốn nhịp chạy cách đều (vòng chạy của mô hình là 4 tới 10)
const NHIP = [0, 4, 5.5, 7, 8.5];
const chon = process.argv.slice(2);
const may = await moMay();
const t0 = Date.now();
let so = 0;
for (const [ten, [dung, nhip, huong, w, h, C, dv]] of Object.entries({ ...TOA_KY, ...LINH_THU })) {
  if (chon.length && !chon.includes(ten)) continue;
  mkdirSync(join(RA, ten), { recursive: true });
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < NHIP.length; i++) {
      const [yaw, pitch, quay] = huong[r], M = mayAnh(yaw, pitch);
      const k = dung({ huong: r, b: { ...nhip(NHIP[i]), quay } });
      const [mau, ma] = await may.ve(k, { w, h, ss: 6, dv, C, L: [-0.5, 0.85, 0.85], M });
      const f = join(RA, ten, `${r}-${i}`);
      writeFileSync(f + '.png', mau);
      writeFileSync(f + '.ma.png', ma);
      writeFileSync(f + '.json', JSON.stringify({ w, h, dv, C, M, ghe: k.ghe ?? null }));
      so++;
    }
  console.log(ten, Math.round((Date.now() - t0) / 1000), 'giây');
}
console.log(so, 'khung');
await may.dong();
