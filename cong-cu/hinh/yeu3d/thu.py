"""Ghép ảnh xem cho thu.mjs: python cong-cu/hinh/yeu3d/thu.py [phóng] [cột] [màu nhuộm hư ảnh]. Ra ở cong-cu/hinh/ra/yeu-thu.png"""
import glob
import os
import sys

import numpy as np
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, G)
from diem import bang, gop, hu, rut  # noqa: E402


def nhuom(im, mau, nen=(74, 84, 104)):
    """chồng hai lớp như trong game: lớp một nhuộm kiểu overlay, lớp hai cộng sáng"""
    a = np.asarray(im).astype(float) / 255
    c = np.array([int(mau[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    x, al = a[..., :3], a[..., 3:]
    v = np.where(x < 0.5, 2 * x * c, 1 - 2 * (1 - x) * (1 - c))
    n = np.array(nen) / 255
    r = np.clip(n * (1 - al * 0.82) + v * al * 0.82 + x * c * al * 0.5, 0, 1)
    return Image.fromarray(np.dstack([np.round(r * 255), np.full(al.shape, 255)]).astype(np.uint8))


phong = int(sys.argv[1]) if len(sys.argv) > 1 else 3
cot = int(sys.argv[2]) if len(sys.argv) > 2 else 4
mau = sys.argv[3] if len(sys.argv) > 3 else "#ff6a2a"
D = os.path.join(G, "..", "ra", "yeu3d", "thu")
fs = sorted(f for f in glob.glob(D + "/*.png") if not f.endswith(".ma.png"))
ims = []
than = [f for f in fs if ".hu." not in f]
if than:
    ds = [gop(Image.open(f), Image.open(f[:-4] + ".ma.png")) for f in than]
    M = bang(ds, 32)
    ims += [rut(r, d, M) for r, d in ds]
ims += [nhuom(hu(Image.open(f)), mau) for f in fs if ".hu." in f]
w, h = max(i.width for i in ims), max(i.height for i in ims)
t = Image.new("RGBA", (cot * w * phong, (len(ims) + cot - 1) // cot * h * phong), (74, 84, 104, 255))
for i, im in enumerate(ims):
    t.alpha_composite(im.resize((im.width * phong, im.height * phong), Image.NEAREST), (i % cot * w * phong, i // cot * h * phong))
t.convert("RGB").save(os.path.join(G, "..", "ra", "yeu-thu.png"))
print(t.size, len(ims))
