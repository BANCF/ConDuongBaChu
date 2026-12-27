"""Gộp các màu gần nhau của nền khu về SO_MAU màu để nhẹ bớt (T97). Khác làm tròn từng kênh màu: gộp theo khoảng cách màu
và số điểm ảnh nên gạch xám không ngả hồng ngả xanh. Nền nào nhẹ thêm dưới 5% thì để nguyên.
Chạy: python cong-cu/hinh/gop_mau.py            (mọi nền trên 250 KB)
      python cong-cu/hinh/gop_mau.py un_hoa ...
"""
import glob
import io
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

SO_MAU = 64
NEN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets", "nen")
NANG = np.array([0.6, 1.1, 0.5])


def gop(a, so_mau=SO_MAU):
    """a: mảng cao x rộng x 3. Mỗi lượt nhập màu ít điểm ảnh vào màu gần nhất, tới khi còn so_mau màu."""
    f = a.reshape(-1, 3).astype(int)
    khoa, cho, dem = np.unique(f[:, 0] * 65536 + f[:, 1] * 256 + f[:, 2], return_inverse=True, return_counts=True)
    mau = np.stack([khoa >> 16, (khoa >> 8) & 255, khoa & 255], 1).astype(float)
    n = dem.astype(float)
    ve = np.arange(len(khoa))
    con = np.ones(len(khoa), bool)
    while con.sum() > so_mau:
        i = np.where(con)[0]
        d = ((mau[i][:, None] - mau[i][None]) ** 2 * NANG).sum(-1) * np.minimum(n[i][:, None], n[i][None])
        np.fill_diagonal(d, np.inf)
        x, y = np.unravel_index(d.argmin(), d.shape)
        x, y = i[x], i[y]
        if n[x] < n[y]:
            x, y = y, x
        n[x] += n[y]
        con[y] = False
        ve[ve == y] = x
    return mau[ve].astype("uint8")[cho].reshape(a.shape)


def nhe(ten):
    f = os.path.join(NEN, ten + ".webp")
    cu = os.path.getsize(f)
    with Image.open(f) as im:
        if im.convert("RGBA").getextrema()[3][0] < 255:
            return ten, cu, cu
        a = np.asarray(im.convert("RGB"))
    b = gop(a)
    o = io.BytesIO()
    Image.fromarray(b).save(o, "WEBP", lossless=True, quality=100, method=6)
    moi = o.getvalue()
    if len(moi) > cu * 0.95:
        return ten, cu, cu
    with Image.open(io.BytesIO(moi)) as lai:
        assert np.array_equal(np.asarray(lai.convert("RGB")), b), ten
    with open(f, "wb") as ra:
        ra.write(moi)
    return ten, cu, len(moi)


if __name__ == "__main__":
    ds = sys.argv[1:] or [
        os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(NEN, "*.webp"))) if os.path.getsize(f) > 250_000
    ]
    tong = 0
    with ProcessPoolExecutor(5) as p:
        for ten, cu, moi in p.map(nhe, ds):
            tong += cu - moi
            if moi < cu:
                print(ten, cu, "->", moi)
    print("nhẹ được", tong)
