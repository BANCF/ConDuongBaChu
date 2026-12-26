# Hậu kỳ hình dựng từ Blender (chạy bằng Python thường): đổi ra màu tranh, đi nét theo mảnh và nếp gấp, gom mảng như cọ, thu nhỏ làm nét.
import sys
import numpy as np
from PIL import Image, ImageFilter

NET = np.array([0x22, 0x2A, 0x3A]) / 255


def ra_srgb(c):
    c = np.clip(c, 0, None)
    # vai mềm để chỗ sáng không cháy
    c = np.where(c > 0.6, 0.6 + 0.4 * np.tanh((c - 0.6) / 0.5), c)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def loc(a, r):
    """Trung bình ô vuông cạnh 2r+1"""
    p = np.pad(a, [(r + 1, r), (r + 1, r)] + [(0, 0)] * (a.ndim - 2), mode="edge").cumsum(0).cumsum(1)
    k = 2 * r + 1
    return (p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k]) / k**2


def kuwahara(c, a, r):
    """Gom màu thành mảng cọ: mỗi điểm lấy ô lân cận đồng đều nhất"""
    h = r // 2
    s = c.mean(-1)
    w = loc(a, h) + 1e-4
    tb = loc(c * a[..., None], h) / w[..., None]
    ps = loc(s * s * a, h) / w - (loc(s * a, h) / w) ** 2 + (w < 0.5) * 9
    kq, it = tb.copy(), np.full(s.shape, 1e9)
    for dy, dx in ((-h, -h), (-h, h), (h, -h), (h, h), (0, -h), (0, h), (-h, 0), (h, 0)):
        q = np.roll(ps, (dy, dx), (0, 1))
        m = q < it
        it = np.where(m, q, it)
        kq = np.where(m[..., None], np.roll(tb, (dy, dx), (0, 1)), kq)
    return kq


def no(a, r, mem=0.6):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype("u1"))
    if r > 1:
        im = im.filter(ImageFilter.MaxFilter(r))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(mem))) / 255


def chenh(a):
    d = np.zeros(a.shape[:2])
    for tr in (0, 1):
        g = np.abs(np.roll(a, 1, tr) - np.roll(a, -1, tr))
        d = np.maximum(d, g if a.ndim == 2 else g.max(-1))
    return d


def gay(a):
    """Gãy bậc: sai phân bậc hai, mặt nghiêng đều không bị tính là nét"""
    return np.maximum(*[np.abs(np.roll(a, 1, tr) + np.roll(a, -1, tr) - 2 * a) for tr in (0, 1)])


def hoan(tep, w, h, co=4):
    z = np.load(tep)
    m = z["mau"].astype(float)
    al = np.clip(m[..., 3], 0, 1)
    c = ra_srgb(m[..., :3] / np.maximum(al, 1e-3)[..., None])
    c = kuwahara(c, al, co) * 0.6 + c * 0.4
    ma, ph = z["ma"][..., 0].astype(float), z["ph"].astype(float)
    s = (z["vt"] - z["tam"]) @ z["ra"]
    trong = al > 0.5
    # nét: đổi mảnh, gãy sâu, gãy pháp tuyến; nét trong mảnh hơn nét ngoài
    n_ma = (chenh(ma) > 0.004) & trong
    n_sau = (gay(np.where(trong, s, 0)) > 0.14) & (loc(trong * 1.0, 2) > 0.99)
    n_ph = np.clip((chenh(ph) - 0.16) * 3, 0, 1) * trong
    net = np.maximum(no(n_ma * 0.42, 1, 0.8), no(n_sau * 0.95, 3, 0.8))
    net = np.maximum(net, no(n_ph * 0.40, 1, 0.8))
    # nét ăn theo màu tại chỗ cho khỏi cứng
    mau_net = NET * 0.7 + c * 0.22
    c = c * (1 - net[..., None]) + mau_net * net[..., None]
    ngoai = no(al, 5, 1.0)
    c = c * al[..., None] + NET * (1 - al)[..., None]
    # phần nằm trước người cưỡi: vây bên gần, và nửa thân bên gần thấp hơn mặt yên
    vt = z["vt"]
    truoc = np.maximum((z["ma"][..., 1] > 0.5) * 1.0, ((vt[..., 1] < -0.30)) * 1.0) * al
    return thu(np.dstack([c, ngoai]), w, h), Image.fromarray((truoc * 255).astype("u1")).resize((w, h), Image.LANCZOS), z["ghe"], z["chot"]


def thu(a, w, h):
    p = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]])
    d = [np.asarray(Image.fromarray(p[..., i].astype("f4")).resize((w, h), Image.LANCZOS)) for i in range(4)]
    al = np.clip(d[3], 0, 1)
    c = np.dstack(d[:3]) / np.maximum(al, 1e-3)[..., None]
    mo = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(0.8))) / 255
    c = np.clip(c + 0.45 * (c - mo), 0, 1)
    al = np.where(al < 0.03, 0, al)
    return Image.fromarray((np.dstack([c, al]) * 255 + 0.5).astype("u1"), "RGBA")


if __name__ == "__main__":
    # hau.py xem <ảnh ra> <rộng> <cao> <tệp npz...>: xem thử trên nền cỏ và nền tối
    ra, w, h = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    ds = [hoan(f, w, h)[0] for f in sys.argv[5:]]
    to = Image.new("RGBA", (w * len(ds), h * 2), (86, 104, 84, 255))
    for i, im in enumerate(ds):
        to.alpha_composite(im, (i * w, 0))
    to.paste((30, 28, 40, 255), (0, h, w * len(ds), h * 2))
    for i, im in enumerate(ds):
        to.alpha_composite(im, (i * w, h))
    to.convert("RGB").save(ra)
