# Đóng trận truyền tống, cổng qua khu và Vấn Tâm Tháp vẽ tay (T101, docs/108): public/assets/hinh/ve/tran-thap.webp và src/data/khung-ve-them.ts
# python -X utf8 cong-cu/hinh/dong_tran_thap.py <thư mục tranh gốc>
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from dong_nguoi import anh  # noqa: E402
from nen_dai_thap import doc, khoa_luc  # noqa: E402
from tach_nen import hop, khoa  # noqa: E402

GOC = Path(__file__).resolve().parents[2]
TO = 2  # tờ vẽ to gấp đôi điểm ảnh của cảnh
# khung: (tranh, nền, bề ngang hay bề cao trong cảnh, điểm neo trong tranh gốc; None là giữa chân)
HINH = {
    'dai/tran_dich': ('tran_a', 'hong', ('ngang', 172), (576, 425)),
    'dai/cong_khu': ('tran_b', 'hong', ('ngang', 134), (576, 415)),
    'p/van_tam_thap': ('thap_a', 'luc', ('cao', 272), None),
}


def main():
    nguon = Path(sys.argv[1])
    ds, x, cao = [], 0, 0
    for f, (t, nen, (kieu, co), neo) in HINH.items():
        a = khoa(Image.open(nguon / f'{t}.jpg')) if nen == 'hong' else khoa_luc(doc(nguon / f'{t}.jpg'))
        a[..., 3] = np.where(a[..., 3] < 0.06, 0, a[..., 3])
        x0, y0, x1, y1 = hop(a, 0.3)
        k = co * TO / ((x1 - x0) if kieu == 'ngang' else (y1 - y0))
        im = anh(a[y0:y1, x0:x1], k)
        nx, ny = (0.5, 0.955) if neo is None else ((neo[0] - x0) / (x1 - x0), (neo[1] - y0) / (y1 - y0))
        ds.append((f, im, x, nx, ny))
        x += im.width + 2
        cao = max(cao, im.height)
    to = Image.new('RGBA', (x, cao))
    dong = []
    for f, im, x, nx, ny in ds:
        to.paste(im, (x, 0))
        dong.append(f"  '{f}': [0, {x}, 0, {im.width}, {im.height}, {nx:.3f}, {ny:.3f}, {TO}],\n")
    p = GOC / 'public/assets/hinh/ve/tran-thap.webp'
    to.save(p, 'WEBP', quality=86, alpha_quality=92, method=6)
    print(to.size, p.stat().st_size // 1024, 'KB')
    with open(GOC / 'src/data/khung-ve-them.ts', 'w', encoding='utf-8', newline='\n') as g:
        g.write('// Hình vẽ tay thêm ngoài bộ T72 (T101, docs/108): số tờ tính trong TO_THEM, còn lại như khung-ve.ts. Do cong-cu/hinh/dong_tran_thap.py ghi ra.\n')
        g.write("import type { KhungVe } from './khung-ve';\n\n")
        g.write("export const TO_THEM: readonly string[] = ['tran-thap'];\n\n")
        g.write('export const KHUNG_THEM: Readonly<Record<string, KhungVe>> = {\n' + ''.join(dong) + '};\n')


main()
