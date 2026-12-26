# Đi nét và thu nhỏ hình binh khí: xuat_vat.py <thư mục .npz> <ảnh bảng kiểm> [cỡ to] tên...; mỗi món ra <tên>.png 96 điểm.
import sys

import numpy as np
from PIL import Image, ImageFilter

from hau import NET, chenh, gay, kuwahara, loc, no, ra_srgb, thu


def hoan_vat(tep, co, gom=3):
    z = np.load(tep)
    m = z["mau"].astype(float)
    al = np.clip(m[..., 3], 0, 1)
    c = ra_srgb(m[..., :3] / np.maximum(al, 1e-3)[..., None])
    c = 0.5 * kuwahara(c, al, gom) + 0.5 * c
    # tương phản cong nhẹ cho kim loại ra khối
    c = np.clip(c + 0.10 * np.sin((c - 0.5) * np.pi * 2) * 0.5, 0, 1)
    trong = al > 0.5
    ph, s, ma = z["ph"].astype(float), z["vt"][..., 2], z["ma"][..., 0].astype(float)
    sau = (gay(np.where(trong, s, 0)) > 0.012) & (loc(trong * 1.0, 2) > 0.99)
    net = np.maximum(no((chenh(ma) > 0.004) & trong, 1, 0.8) * 0.45, no(sau * 0.75, 3, 0.8))
    mau_net = NET * 0.45 + c * 0.25
    c = c * (1 - net[..., None]) + mau_net * net[..., None]
    ngoai = no(al, 7, 1.2)
    vien = NET * 0.55 + 0.02
    c = c * al[..., None] + vien * (1 - al)[..., None]
    return thu(np.dstack([c, ngoai]), co, co)


if __name__ == "__main__":
    goc, bang, to = sys.argv[1], sys.argv[2], int(sys.argv[3])
    ds = sys.argv[4:]
    nen = Image.new("RGBA", (to * len(ds), to + 110), (38, 32, 48, 255))
    for i, t in enumerate(ds):
        nen.alpha_composite(hoan_vat(f"{goc}/{t}_a.npz", to), (i * to, 0))
        n = hoan_vat(f"{goc}/{t}_a.npz", 96)
        n.save(f"{goc}/{t}.png")
        nen.alpha_composite(n, (i * to + 20, to + 7))
        nen.alpha_composite(n.resize((48, 48), Image.LANCZOS), (i * to + 140, to + 30))
    nen.convert("RGB").save(bang)
