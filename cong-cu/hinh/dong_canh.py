# Đóng cánh nét cao: public/assets/hinh/canh.webp, mỗi ô một bên cánh phải, gốc cánh ở mép trái (T66, docs/72).
# Chạy: python -X utf8 cong-cu/hinh/dong_canh.py <thư mục tờ vẽ gốc>
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from tach_nen import hop, khoa  # noqa: E402

GOC = Path(__file__).resolve().parents[2]
O = 208  # cạnh ô, trùng src/data/nguoi-net.ts
# tên cánh: (tờ, ô trong lưới 3x3)
CANH = ['phuong', 'hac_long', 'hao_quang', 'bang', 'loi', 'van_kiem', 'mong_diep', 'co_quan', 'tinh_ha']


def main():
    nguon = Path(sys.argv[1])
    t = khoa(Image.open(nguon / 'canh-1.webp'))
    h, w = t.shape[:2]
    tam = Image.new('RGBA', (O * 3, O * 3))
    for i, ten in enumerate(CANH):
        r, c = divmod(i, 3)
        o = t[r * h // 3 : (r + 1) * h // 3, c * w // 3 : (c + 1) * w // 3]
        a, b, c1, d = hop(o, 0.15)
        giua = (a + c1) // 2
        q = o[max(0, b - 4) : d + 4, giua : min(o.shape[1], c1 + 4)]
        if ten == 'co_quan':
            q = o[max(0, b - 4) : d + 4, giua : min(o.shape[1], c1 + 4)]
        p = q.copy()
        p[..., :3] *= p[..., 3:4]
        k = min(1, O / max(q.shape[:2]))
        cw, ch = round(q.shape[1] * k), round(q.shape[0] * k)
        s = np.dstack([np.asarray(Image.fromarray(p[..., j], 'F').resize((cw, ch), Image.LANCZOS)) for j in range(4)])
        al = np.clip(s[..., 3], 0, 1)
        f = np.where(al[..., None] > 1e-3, s[..., :3] / np.maximum(al, 1e-3)[..., None], 0)
        im = Image.fromarray((np.clip(np.dstack([f, al]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
        tam.paste(im, (c * O, r * O + (O - ch) // 2))
        # gốc cánh: điểm sát mép trái, tính theo phần cao của ô
        m = np.asarray(im)[:, : max(3, cw // 14), 3] > 60
        ys = np.nonzero(m.any(1))[0]
        print(ten, (cw, ch), 'gốc y', round((O - ch) / 2 + (ys.mean() if len(ys) else ch / 2)))
    f = GOC / 'public/assets/hinh/canh.webp'
    tam.save(f, 'WEBP', quality=90, method=6, alpha_quality=95)
    print(f.name, tam.size, f.stat().st_size // 1024, 'KB')


main()
