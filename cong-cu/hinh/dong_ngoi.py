# Ghép dáng ngồi thiền vào cột thứ sáu của tấm thân nhân vật (T101, docs/108): hàng đầu là ngồi, hai hàng dưới để trống.
# Tờ gốc một hàng ba người nền hồng, tô sẵn theo mã (tóc lục, áo lam, viền đỏ), thứ tự hiệp khách, tuyết nữ, võ tăng.
# Chạy lại được nhiều lần: python -X utf8 cong-cu/hinh/dong_ngoi.py <tờ gốc>
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from dong_nguoi import GOC, O_H, O_W, O_X, O_Y, anh  # noqa: E402
from tach_nen import cat_o, hop, khoa  # noqa: E402

# bề cao khi ngồi, theo điểm ảnh của tấm (đứng là 150)
CAO = {'hiep_khach': 122, 'tuyet_nu': 122, 'vo_tang': 116}


def main():
    o = cat_o(khoa(Image.open(sys.argv[1])), 3, 1)
    for i, (ten, cao) in enumerate(CAO.items()):
        q = o[i]
        x0, y0, x1, y1 = hop(q, 0.3)
        k = cao / (y1 - y0)
        q = q[y0:y1, x0:x1]
        tx = (q[..., 3].sum(0) * np.arange(q.shape[1])).sum() / q[..., 3].sum()
        im = anh(q, k)
        f = GOC / f'public/assets/hinh/nguoi/{ten}.webp'
        tam = Image.new('RGBA', (O_W * 6, O_H * 3))
        tam.paste(Image.open(f).convert('RGBA').crop((0, 0, O_W * 5, O_H * 3)))
        tam.paste(im, (round(5 * O_W + O_X - tx * k), O_Y - im.height), im)
        tam.save(f, 'WEBP', lossless=True, quality=100, method=6)
        print(ten, im.size, f.stat().st_size // 1024, 'KB')


main()
