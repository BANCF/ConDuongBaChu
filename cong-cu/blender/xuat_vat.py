# Đi nét và thu nhỏ hình binh khí: xuat_vat.py <thư mục .npz> <ảnh bảng kiểm> [cỡ to] tên...; mỗi món ra <tên>.png 96 điểm.
import sys

import numpy as np
from PIL import Image, ImageFilter

from binh_khi import S
from mon import doc_he
from trang_tri import HE
from hau import NET, chenh, gay, kuwahara, loc, no, ra_srgb, thu


HO = {}


def mem(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(r))) / 255


def quang(im, khi, ten):
    """Dải khí sáng rực và quầng hào quang quanh món Thiên cấp, Linh cấp (im: màu và độ đục còn ở cỡ chụp)"""
    HO.update(HO or doc_he())
    dang, cap = ten.rsplit("_", 1)
    el = HE[HO[ten]]
    w = im.shape[0]
    c, a = im[..., :3], im[..., 3]
    sang, dam = S(el[4]) ** (1 / 2.2), S(el[2]) ** (1 / 2.2)
    if khi.any():
        to = no(khi, 3, 1.0)
        q = np.clip(mem(to, w * 0.012) * 1.3, 0, 0.85)
        loi = no(khi, 1, 1.2)
        a2 = np.maximum(a, q)
        c = (c * (a * (1 - q))[..., None] + dam * (q + (a2 - a) * 0)[..., None]) / np.maximum(a * (1 - q) + q, 1e-3)[..., None]
        c = c * (1 - to[..., None]) + sang * to[..., None]
        c = c * (1 - loi[..., None]) + (sang * 0.35 + 0.65) * loi[..., None]
        a = np.maximum(a2, to)
    suc = {"thien": 0.42, "linh": 0.75}.get(cap, 0)
    if suc:
        h = np.clip(mem(a, w * 0.035) * 1.1, 0, 1) * suc * (1 - a)
        t = a + h
        c = (c * a[..., None] + dam * h[..., None]) / np.maximum(t, 1e-3)[..., None]
        a = t
    return np.dstack([c, a])


def hoan_vat(tep, co, gom=3, ho=True):
    z = np.load(tep)
    m = z["mau"].astype(float)
    al = np.clip(m[..., 3], 0, 1)
    c = ra_srgb(m[..., :3] / np.maximum(al, 1e-3)[..., None])
    c = 0.5 * kuwahara(c, al, gom) + 0.5 * c
    # tương phản cong nhẹ cho kim loại ra khối
    c = np.clip(c + 0.10 * np.sin((c - 0.5) * np.pi * 2) * 0.5, 0, 1)
    trong = al > 0.5
    ph, s, ma = z["ph"].astype(float), z["vt"][..., 2], z["ma"][..., 0].astype(float)
    khi = trong & (np.abs(ma - 0.97) < 0.004)
    sau = (gay(np.where(trong, s, 0)) > 0.012) & (loc(trong * 1.0, 2) > 0.99)
    net = np.maximum(no((chenh(ma) > 0.004) & trong, 1, 0.8) * 0.45, no(sau * 0.75, 3, 0.8))
    net = net * (1 - no(khi * 1.0, 3, 0.8))
    mau_net = NET * 0.45 + c * 0.25
    c = c * (1 - net[..., None]) + mau_net * net[..., None]
    ngoai = no(al, 7, 1.2)
    vien = NET * 0.55 + 0.02
    c = c * al[..., None] + vien * (1 - al)[..., None]
    im = np.dstack([c, ngoai])
    if ho:
        ten = tep.replace("\\", "/").rsplit("/", 1)[1][:-6]
        d = int(im.shape[0] * (0.045 if ten.endswith(("thien", "linh")) else 0.0))
        im, khi = (np.pad(k, [(d, d), (d, d)] + [(0, 0)] * (k.ndim - 2)) for k in (im, khi * 1.0))
        im = quang(im, khi, ten)
    return thu(im, co, co)


if __name__ == "__main__":
    goc, bang, to = sys.argv[1], sys.argv[2], int(sys.argv[3])
    ds = sys.argv[4:]
    cot = 8
    hang = -(-len(ds) // cot)
    nen = Image.new("RGBA", (to * cot, (to + 110) * hang), (38, 32, 48, 255))
    for i, t in enumerate(ds):
        x, y = i % cot * to, i // cot * (to + 110)
        nen.alpha_composite(hoan_vat(f"{goc}/{t}_a.npz", to), (x, y))
        n = hoan_vat(f"{goc}/{t}_a.npz", 96)
        n.save(f"{goc}/{t}.png")
        nen.alpha_composite(n, (x + 20, y + to + 7))
        nen.alpha_composite(n.resize((48, 48), Image.LANCZOS), (x + 140, y + to + 30))
    nen.convert("RGB").save(bang)
