"""Hình hiệu ứng cho Ưng tộc và Quy tộc (T48, docs/53): đại bằng dang cánh, lông vũ, mai rùa nhìn từ trên, cự quy đội núi.
Hình của dự án, tô xám để game nhuộm theo linh căn của chiêu.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/dai-yeu.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_trum import cong
from ve_vat import Ve

XAM = ["#22222a", "#3c3c46", "#5c5c68", "#7e7e8c", "#a8a8b6", "#e0e0ea"]
NEN = (30, 30, 40, 255)


def _bien(v, m, mau=NEN):
    p = np.pad(m, 1)
    v.a[m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = mau


def long(v, x0, y0, a, dai, r, sang=0.7):
    """Một chiếc lông: gốc (x0, y0), hướng a, sống lông sáng, vài khía ở mép."""
    dx, dy = math.cos(a), math.sin(a)
    u = ((v.xx - x0) * dx + (v.yy - y0) * dy) / dai
    n = -(v.xx - x0) * dy + (v.yy - y0) * dx
    w = r * np.clip(np.sin(np.clip(u * 0.86 + 0.14, 0, 1) * math.pi) ** 0.55, 0, 1)
    khia = (np.sin(u * 31 + np.sign(n) * 1.2) > 0.86) & (np.abs(n) > w * 0.55) & (u > 0.35)
    m = (u > 0) & (u < 1) & (np.abs(n) < w) & ~khia
    v.to(m, XAM, sang - np.abs(n) / (r * 2.6) + u * 0.22 - (n > 0) * 0.12)
    v.to(m & (np.abs(n) < 0.6), XAM, sang + 0.3)
    _bien(v, m)


def dai_bang():
    """Đại bằng nhìn thẳng, hai cánh dang hết cỡ, đầu cúi, vuốt xòe."""
    W, H = 352, 176
    im = Image.new("RGBA", (W, H))
    cx = W / 2
    # đuôi xòe
    v = Ve(W, H)
    for i in sorted(range(7), key=lambda i: -abs(i - 3)):
        long(v, cx + (i - 3) * 2.4, 98, math.radians(90 - (i - 3) * 15), 58 - abs(i - 3) * 5, 7, 0.52)
    im.alpha_composite(v.anh())
    # một cánh vẽ bên phải rồi lật sang trái
    v = Ve(W, H)
    xg = cong([(cx + 10, 66), (cx + 40, 32), (cx + 74, 20), (cx + 108, 34)], 40)
    # lông sơ cấp ở đầu cánh rồi lông thứ cấp vào gần thân
    n = 17
    for i in range(n):
        t = 1 - i / (n - 1)
        g = xg[int(t * 39)]
        a = math.radians(96 - 92 * t**1.5)
        dai = 46 + 40 * math.sin(min(1, t * 1.05) * math.pi * 0.62)
        long(v, g[0], g[1], a, dai, 7.4, 0.5 + 0.1 * (i % 2))
    for hang, (k, d, r, s) in enumerate(((13, 34, 6, 0.66), (12, 21, 5.4, 0.8))):
        for i in range(k):
            t = 1 - i / (k - 1)
            g = xg[int(t * 37)]
            long(v, g[0], g[1] - 1, math.radians(98 - 84 * t**1.5), d + 6 * math.sin(t * math.pi), r, s)
    for i in range(39):
        a, b = xg[i], xg[i + 1]
        v.to(v.net(a[0], a[1], b[0], b[1], 6.4 - i * 0.09), XAM, 0.95 - (v.yy - a[1] + 5) / 16)
    canh = v.vien(NEN).anh()
    im.alpha_composite(canh)
    im.alpha_composite(canh.transpose(Image.FLIP_LEFT_RIGHT))
    # thân, ngực lông vảy
    v = Ve(W, H)
    than = ((v.xx - cx) / 21) ** 2 + ((v.yy - 82) / 32) ** 2 < 1
    van = np.sin(v.yy * 0.95 + np.abs(((v.xx - cx) % 9) - 4.5) * 0.9)
    v.to(than, XAM, 0.86 - (v.yy - 56) / 90 - np.abs(v.xx - cx) / 60 + van * 0.12)
    for s in (-1, 1):  # đùi và vuốt
        v.to(((v.xx - cx - s * 13) / 9) ** 2 + ((v.yy - 112) / 14) ** 2 < 1, XAM, 0.66 - (v.yy - 112) / 40)
        v.to(v.net(cx + s * 15, 122, cx + s * 17, 134, 3), XAM, 0.86)
        for a in (-0.7, 0, 0.7):
            x1, y1 = cx + s * 17 + math.sin(a) * 11, 134 + math.cos(a) * 10
            v.to(v.net(cx + s * 17, 134, x1, y1, 2.2), XAM, 0.8)
            v.to(v.da_giac([(x1 - 2.4, y1 - 1), (x1 + 2.4, y1 - 1), (x1 + s * -1.5, y1 + 9)]), XAM, 1)
    # đầu nhìn thẳng hơi cúi, mào lông
    y = 44
    for s in (-1, 1):
        # lông gáy xù hai bên cổ
        for a, d in ((1.9, 17), (2.3, 21), (2.7, 23)):
            v.to(v.da_giac([(cx + s * 6, y - 2), (cx + s * 13, y + 5), (cx + s * (5 + math.sin(a) * d), y - math.cos(a) * d)]), XAM, 0.62 + a * 0.1)
    for a, d in ((-0.62, 17), (0.62, 17), (-0.3, 24), (0.3, 24), (0, 29)):  # mào dựng giữa đỉnh đầu
        v.to(v.da_giac([(cx + a * 9 - 4, y - 7), (cx + a * 9 + 4, y - 7), (cx + math.sin(a) * d * 1.1, y - 4 - math.cos(a) * d)]), XAM, 0.7 + 0.2 * (a == 0))
        _bien(v, v.da_giac([(cx + a * 9 - 4, y - 7), (cx + a * 9 + 4, y - 7), (cx + math.sin(a) * d * 1.1, y - 4 - math.cos(a) * d)]))
    v.to(((v.xx - cx) / 14) ** 2 + ((v.yy - y) / 13) ** 2 < 1, XAM, 1 - (v.yy - y + 12) / 44 - np.abs(v.xx - cx) / 70)
    # mỏ khoằm to, viền tối cho tách khỏi ngực
    mo = v.da_giac([(cx - 7, y - 1), (cx + 7, y - 1), (cx + 6.4, y + 9), (cx + 2.6, y + 18), (cx, y + 27), (cx - 2.6, y + 18), (cx - 6.4, y + 9)])
    v.to(mo, XAM, 1.02 - np.abs(v.xx - cx + 1.6) / 9 - (v.yy > y + 13) * 0.16)
    _bien(v, mo)
    for s in (-1, 1):
        v.to(np.hypot(v.xx - cx - s * 2.6, v.yy - y - 4.4) < 0.9, XAM, 0)
    for s in (-1, 1):
        v.to(v.da_giac([(cx + s * 3.6, y + 1), (cx + s * 13.4, y - 4.4), (cx + s * 11.6, y + 2.6), (cx + s * 6, y + 4)]), ["#ffffff"] * 2, 1)
        v.to(np.hypot(v.xx - cx - s * 8, v.yy - y - 0.2) < 1.2, XAM, 0)
        v.to(v.net(cx + s * 2.6, y - 0.6, cx + s * 14.6, y - 6.6, 1.6), XAM, 0.08)
    im.alpha_composite(v.vien(NEN).anh())
    return im


def long_vu():
    v = Ve(52, 18)
    long(v, 5, 9, 0, 45, 6.6, 0.72)
    v.to(v.net(1, 9, 9, 9, 1), XAM, 0.9)
    return v.vien(NEN).anh()


def mai_tren():
    """Mai rùa nhìn từ trên: viền mười hai tấm, giữa bảy ô lục giác."""
    W, H = 72, 64
    v = Ve(W, H)
    x, y = W / 2, H / 2
    d = ((v.xx - x) / 33) ** 2 + ((v.yy - y) / 29) ** 2
    m = d < 1
    v.to(m, XAM, 0.5 - (v.yy - y) / 90)
    g = np.arctan2((v.yy - y) / 29, (v.xx - x) / 33)
    v.to(m & (d > 0.66), XAM, 0.62 - (v.yy - y) / 80 + 0.12 * np.cos(g * 12))
    v.to(m & (d > 0.66) & (np.abs(((g * 12 / math.tau) % 1) - 0.5) < 0.07), XAM, 0.04)
    v.to((d > 0.61) & (d < 0.69), XAM, 0.04)
    # ô lục giác: ô giữa và sáu ô quanh
    tam = [(x, y)] + [(x + math.cos(i * math.tau / 6) * 17.6, y + math.sin(i * math.tau / 6) * 15.4) for i in range(6)]
    D = np.stack([np.hypot((v.xx - a) / 1.08, (v.yy - b) / 0.95) for a, b in tam])
    gan = np.sort(D, 0)
    trong = d < 0.62
    v.to(trong, XAM, 0.98 - gan[0] / 15 - (v.yy - y) / 110)
    v.to(trong & (np.abs(gan[0] - 4.4) < 0.7), XAM, 0.44)
    v.to(trong & (gan[1] - gan[0] < 1.5), XAM, 0.02)
    return v.vien(NEN).anh()


def cu_quy():
    """Cự quy đội núi, nhìn ngang quay phải: mai vồng, ba ngọn núi trên lưng, râu dài."""
    W, H = 236, 184
    v = Ve(W, H)
    # đuôi
    v.to(v.da_giac([(34, 138), (4, 150), (0, 158), (14, 156), (40, 154)]), XAM, 0.6 - (v.yy - 146) / 40)
    # chân xa
    for a in (66, 150):
        v.to(v.da_giac([(a, 138), (a + 24, 138), (a + 27, 168), (a - 1, 168)]), XAM, 0.34 - (v.yy - 150) / 90)
    # cổ và đầu
    P = cong([(166, 134), (184, 132), (194, 118), (204, 108)], 14)
    for i in range(14):
        a, b = P[i], P[i + 1]
        v.to(v.net(a[0], a[1], b[0], b[1], 13 - i * 0.24), XAM, 0.72 - (v.yy - a[1]) / 34 - (0.2 if i % 3 == 0 else 0))
    v.to(((v.xx - 208) / 18) ** 2 + ((v.yy - 104) / 14) ** 2 < 1, XAM, 0.92 - (v.yy - 94) / 44)
    v.to(v.da_giac([(212, 92), (228, 97), (233, 105), (229, 111), (212, 115)]), XAM, 0.96 - (v.yy - 94) / 34)
    v.to(v.net(214, 109.6, 231, 107, 0.9), XAM, 0.02)
    for a, dai in ((-3, 26), (3, 34), (9, 24)):
        v.to(v.da_giac([(212 + a - 3.6, 113), (212 + a + 3.6, 113), (208 + a * 0.6, 114 + dai)]), XAM, 1 - (v.yy - 113) / 60 - np.abs(v.xx - 211 - a) / 14)
    v.to(v.da_giac([(208, 99), (219, 100), (216, 105), (209, 104)]), ["#ffffff"] * 2, 1)
    v.to(np.hypot(v.xx - 214, v.yy - 102.4) < 1.4, XAM, 0)
    v.to(v.net(203, 95, 221, 97.6, 2.2), XAM, 1)
    v.to(v.net(203, 95, 194, 106, 1.8), XAM, 0.9)
    # chân gần
    for a in (44, 134):
        v.to(v.da_giac([(a, 134), (a + 34, 134), (a + 38, 174), (a - 4, 174)]), XAM, 0.7 - (v.yy - 142) / 80 - np.abs(v.xx - a - 17) / 70)
        for i in range(4):
            v.to(v.da_giac([(a - 3 + i * 10.6, 167), (a + 6 + i * 10.6, 167), (a + 1 + i * 10.6, 177)]), XAM, 0.98)
    # núi trên lưng: vẽ trước mai để chân núi chìm sau mai
    for cx, dinh, r, s in ((66, 36, 40, 0.56), (142, 30, 38, 0.6), (104, 4, 48, 0.74)):
        h = 96 - dinh
        u = np.clip((v.yy - dinh) / h, 0, 1)
        gai = np.sin(v.yy * 0.62 + cx) * 2.4 + np.sin(v.yy * 0.23 + cx * 2) * 3
        m = (np.abs(v.xx - cx + gai * u) < r * u**0.9 + 0.8) & (v.yy > dinh) & (v.yy < 104 - np.abs(v.xx - 104) * 0.05) & (((v.xx - 104) / 74) ** 2 + ((v.yy - 140) / 150) ** 2 < 1)
        suon = (v.xx - cx + np.sin(v.yy * 0.3) * 4) / (r + 1)
        v.to(m, XAM, s - suon * 0.5 + (v.n - 0.5) * 0.44 - u * 0.12)
        v.to(m & (u < 0.24 + 0.07 * np.sin(v.xx * 0.9)), XAM, 1.0 - suon * 0.35)
        _bien(v, m)
    # mai vồng, vân lục giác
    mai = (((v.xx - 104) / 76) ** 2 + ((v.yy - 140) / 56) ** 2 < 1) & (v.yy < 142)
    v.to(mai, XAM, 0.8 - (v.yy - 86) / 96 - (v.xx - 104) / 300)
    tam = [(104 + (i - 2) * 33 + (j % 2) * 16.5, 98 + j * 21) for j in range(3) for i in range(-1, 6)]
    D = np.sort(np.stack([np.hypot(v.xx - a, (v.yy - b) * 1.12) for a, b in tam]), 0)
    v.to(mai, XAM, 0.94 - D[0] / 32 - (v.yy - 86) / 130)
    v.to(mai & (np.abs(D[0] - 8) < 0.9), XAM, 0.36)
    v.to(mai & (D[1] - D[0] < 2), XAM, 0.03)
    _bien(v, mai)
    vanh = (((v.xx - 104) / 82) ** 2 + ((v.yy - 140) / 11) ** 2 < 1) & (v.yy > 134)
    v.to(vanh, XAM, 0.86 - (v.yy - 134) / 26 - 0.2 * (np.sin(v.xx * 0.42) > 0.82))
    _bien(v, vanh)
    return v.vien(NEN).anh()


def sprites():
    yield "y/bang", dai_bang(), 176, 84
    yield "y/long_vu", long_vu(), 26, 9
    yield "y/mai", mai_tren(), 36, 32
    yield "y/cu_quy", cu_quy(), 108, 172


if __name__ == "__main__":
    os.makedirs("ra", exist_ok=True)
    tam = Image.new("RGBA", (1760, 780), (86, 104, 96, 255))
    x = 0
    y = 0
    for n, im, ax, ay in sprites():
        im = im.resize((im.width * 3, im.height * 3), 0)
        if n == "y/mai":
            x, y = 1010, 540
        tam.alpha_composite(im, (x if n != "y/cu_quy" else 1010, y if n != "y/cu_quy" else 0))
        y += im.height
    tam.save("ra/dai-yeu.png")
