"""Hàm xử lý hình dùng chung giữa dong-goi-atlas.py và than.py.

Chứa các hằng kích thước khung nhân vật (104x108, chân ở 52,84) và các hàm nạp ảnh,
cắt ô, xoay rotsprite, ghép lớp, cầm vũ khí, dựng khung chiến binh và đổi tông màu.
"""

import colorsys
import math
import os

import numpy as np
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
J = G + "/nguon/jade-pass/"
KIEM = G + "/ra/"

# Ô nhân vật: 104x108, chân ở (52, 84)
CW, CH, AX, AY = 104, 108, 52, 84
DX, DY = 20, 24


def L(p):
    return Image.open(J + p).convert("RGBA")


def hx(h):
    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)


def cells(im, w, h):
    return [[im.crop((x, y, x + w, y + h)) for x in range(0, im.width, w)] for y in range(0, im.height, h)]


def s2x(im):
    a = np.array(im)
    A = np.roll(a, 1, 0)
    D = np.roll(a, -1, 0)
    l = np.roll(a, 1, 1)
    r = np.roll(a, -1, 1)
    e = lambda p, q: (p == q).all(-1)[..., None]
    o = np.zeros((a.shape[0] * 2, a.shape[1] * 2, 4), a.dtype)
    o[0::2, 0::2] = np.where(e(l, A) & ~e(l, D) & ~e(A, r), A, a)
    o[0::2, 1::2] = np.where(e(A, r) & ~e(A, l) & ~e(r, D), r, a)
    o[1::2, 0::2] = np.where(e(D, l) & ~e(D, r) & ~e(l, A), l, a)
    o[1::2, 1::2] = np.where(e(r, D) & ~e(r, A) & ~e(D, l), r, a)
    return Image.fromarray(o)


def rot(im, deg, sc=1):  # xoay kiểu rotsprite, chiều kim đồng hồ dương (toạ độ màn hình)
    b = s2x(s2x(im))
    b = b.rotate(-deg, Image.NEAREST, expand=True)
    w, h = round(b.width * sc / 4), round(b.height * sc / 4)
    return b.resize((max(1, w), max(1, h)), Image.NEAREST)


def pad(im, W, H, px, py):
    o = Image.new("RGBA", (W, H))
    o.alpha_composite(im, (px, py)) if px >= 0 and py >= 0 else o.paste(im, (px, py))
    return o


def under(base, im, x, y):
    o = Image.new("RGBA", base.size)
    o.paste(im, (round(x), round(y)), im)
    o.alpha_composite(base)
    return o


def over(base, im, x, y):
    o = base.copy()
    t = Image.new("RGBA", base.size)
    t.paste(im, (round(x), round(y)), im)
    o.alpha_composite(t)
    return o


def cell64(im):
    return pad(im, CW, CH, DX, DY)


def cell48(im):
    return pad(im, CW, CH, DX + 8, AY - 44)


def held(icon, grip, ang, hx_, hy, sc=1):
    # icon chĩa lên phải 45 độ; grip = điểm cầm trong icon. trả ảnh + vị trí dán để grip rơi đúng tay
    d = ang + 45
    r = rot(icon, d, sc)
    c = icon.width / 2
    gx, gy = (grip[0] - c) * sc, (grip[1] - c) * sc
    t = math.radians(d)
    qx = gx * math.cos(t) - gy * math.sin(t)
    qy = gx * math.sin(t) + gy * math.cos(t)
    return r, DX + hx_ - (r.width / 2 + qx), DY + hy - (r.height / 2 + qy)


def fighter(n, sheet=None, cast_sheet=None, fall_sheet=None):
    """Dựng 3 hướng x 14 khung cho nhân vật dạng cast/ (64x64).

    Nếu sheet được truyền vào thì dùng ảnh đã gỡ đồ; nếu không thì nạp trực tiếp từ Jade Pass.
    Khi không có ảnh niệm chú (ví dụ hổ), ô niệm chú dùng khung đánh.
    """
    s = cells(L("cast/%s.png" % n) if sheet is None else sheet, 64, 64)
    if cast_sheet is None:
        cast_path = J + "magic/%s_cast.png" % n
        c = cells(Image.open(cast_path).convert("RGBA"), 64, 64)[0] if os.path.exists(cast_path) else None
    else:
        c = cells(cast_sheet, 64, 64)[0]
    if fall_sheet is None:
        fall_path = J + "magic/%s_fall.png" % n
        f = cells(Image.open(fall_path).convert("RGBA"), 64, 64)[0] if os.path.exists(fall_path) else None
    else:
        f = cells(fall_sheet, 64, 64)[0]
    o = []
    for r in range(3):
        q = s[r]
        c0, c1 = (c[r * 2], c[r * 2 + 1]) if c is not None else (q[3], q[4])
        f0, f1 = (f[0], f[1]) if f is not None else (q[5], q[5])
        o.append([q[0], q[0], q[1], q[0], q[2], q[3], q[3], q[4], q[4], q[5], c0, c1, f0, f1])
    return [[cell64(i) for i in r] for r in o]


H = {
    1: [(17, 31, -65, 12), (20, 22, -20, 19), (46, 38, 0, 17), (45, 49, 33, 16)],
    0: [(19, 27, -42, 14), (21, 23, -37, 15), (32, 43, 90, 16), (35, 48, 50, 13)],
    2: [(44, 26, -129, 14), (42, 21, -150, 16), (42, 29, -37, 15), (46, 45, 42, 15)],
}


def bare(im, r, k):  # gỡ lưỡi kiếm có sẵn trong khung để cầm món khác
    x, y, g, n = H[r][k]
    a = np.array(im).astype(int)
    t = math.radians(g)
    c, s_ = math.cos(t), math.sin(t)
    o = a.copy()
    op = lambda X, Y: 0 <= X < 64 and 0 <= Y < 64 and a[int(Y), int(X), 3] > 0
    for Y in range(64):
        for X in range(64):
            u = (X - x) * c + (Y - y) * s_
            v = -(X - x) * s_ + (Y - y) * c
            if 2.5 < u < n + 3 and abs(v) < 2.6 and a[Y, X, 3]:
                q = [
                    op(X - s_ * w, Y + c * w)
                    and op(X - s_ * (w + (1 if w > 0 else -1)), Y + c * (w + (1 if w > 0 else -1)))
                    for w in (-4 - v, 4 - v)
                ]
                if all(q):
                    o[Y, X] = (38, 36, 58, 255)
                else:
                    o[Y, X] = 0
    return Image.fromarray(o.astype("uint8"))


def hero(kind, icon, grip, sc=1.0, back=None):
    a = cells(L("actions.png"), 64, 64)
    sp = cells(L("sprint.png"), 64, 64)
    w = cells(L("hero.png"), 48, 48)
    c = cells(L("magic/hero_cast.png"), 64, 64)[0]
    o = []
    for r, (ar, sr, wr) in enumerate([(1, 1, 0), (0, 0, 1), (2, 2, 2)]):
        idle = cell48(w[wr][0])
        run = [cell64(x) for x in sp[sr]]
        cast = [cell64(c[r * 2]), cell64(c[r * 2 + 1])]
        by = [(32, 44), (27, 43), (32, 44)][r]
        ang = [-128, -122, -52][r]

        def bk(im, dy=0):
            if back is None:
                return im
            i, x, y = held(back, (16, 16), ang, by[0], by[1] + dy, 1)
            return over(im, i, x, y) if r == 2 else under(im, i, x, y)

        def pose(k, ang2=None, un=False, g=grip, dx=0, dy=0, keep=False):
            im = cell64(a[ar][k] if keep else bare(a[ar][k], r, k))
            if icon is None or keep:
                return im
            x, y, q, _ = H[r][k]
            i, px, py = held(icon, g, q if ang2 is None else ang2, x + dx, y + dy, sc)
            return under(im, i, px, py) if un else over(im, i, px, py)

        if kind == "kiem":
            at = [pose(k, keep=True) for k in range(4)]
        elif kind == "dao":
            at = [pose(k) for k in range(4)]
        elif kind == "thuong":
            f = [90, 0, -90][r]
            g2 = [90, 0, -62][r]
            d = [(0, 1), (1, 0), (0.5, -0.9)][r]
            at = [
                pose(0, f, True, (19, 13)),
                pose(2, g2, False, (9, 23)),
                pose(2, g2, False, (9, 23), d[0] * 3, d[1] * 3),
                pose(2, g2, False, (13, 19)),
            ]
        elif kind == "quyen":
            at = [bk(pose(0)), bk(pose(2)), bk(pose(2)), bk(pose(3))]
        elif kind == "cung":
            f = [90, 0, -37][r]
            at = [pose(2, f + 90), pose(2, f + 90, dx=-1), pose(2, f + 90), pose(2, f + 90)]
        else:
            at = [
                pose(1, [-60, -75, -110][r]),
                pose(1, [-40, -50, -130][r]),
                pose(2, [60, -28, -60][r]),
                pose(2, [60, -28, -60][r]),
            ]
        ex = []
        if kind == "thuong":
            ex = [pose(k, None, False, (13, 19)) for k in range(4)]
        if kind == "quyen":
            ex = [bk(pose(1))]
        if kind == "truong":
            ex = [pose(k, None, False, (13, 19)) for k in range(4)]
        o.append(
            [bk(idle)]
            + [bk(x, -1) for x in run]
            + at
            + [bk(cell64(a[3][1]))]
            + [bk(x) for x in cast]
            + [cell64(a[3][2]), cell64(a[3][3])]
            + ex
        )
    return o


def hue(im, rules):
    a = np.array(im).astype(float) / 255
    rgb = a[..., :3]
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    d = mx - mn + 1e-9
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, d / (mx + 1e-9), 0)
    h = np.where(d < 1e-6, 0, h)
    out = rgb.copy()
    for lo, hi, smin, vmin, nh, sm, vm in rules:
        M = ((h >= lo) & (h <= hi)) if lo < hi else ((h >= lo) | (h <= hi))
        M &= (s >= smin) & (mx >= vmin) & (a[..., 3] > 0)
        for y, x in zip(*np.nonzero(M)):
            out[y, x] = colorsys.hsv_to_rgb(nh / 360, min(1, s[y, x] * sm), min(1, mx[y, x] * vm))
    a[..., :3] = out
    return Image.fromarray((a * 255 + 0.5).astype("uint8"))
