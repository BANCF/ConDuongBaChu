"""Hình tám phúc trong Vấn Tâm Tháp (T43): tim, khiên, mắt, đồng hồ cát, giọt máu, gương, bông tuyết, mặt trời. Các phúc khác dùng hình sẵn có.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/phuc.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_thap import VANG, Ve

DO = ["#5e0f22", "#a31d34", "#db3b4a", "#ff7a78", "#ffd0c4"]
LAM = ["#173a63", "#2a6aa0", "#54a4d8", "#a2def8", "#f4feff"]
THEP = ["#2b3145", "#4d5a78", "#8393b4", "#c3d0e6", "#ffffff"]
GO = ["#3a2116", "#6b4024", "#a46a3a", "#d79c5c", "#f6d49a"]
NGA = ["#a58a72", "#d8c3a4", "#f3e6cc", "#fffaf0"]
W = H = 30
C = 15


def nghieng(v, k=1.0):
    """Sáng từ trên trái xuống dưới phải"""
    return 0.62 - ((v.xx - C) + (v.yy - C) * 1.3) / (34 / k)


def tim():
    v = Ve(W, H)
    x, y = (v.xx - C) / 11.0, (15.4 - v.yy) / 11.0
    m = (x * x + y * y - 0.62) ** 3 - x * x * y**3 * 1.5 < 0
    v.to(m, DO, nghieng(v, 1.3))
    v.to(np.hypot((v.xx - 10) * 1.1, (v.yy - 10.5) * 1.5) < 2.5, DO, np.full((H, W), 0.95))
    return v.vien().anh()


def khien():
    v = Ve(W, H)

    def hinh(k):
        # vai rộng, hông thu dần thành mũi nhọn, mép trên võng ở giữa
        x, y = np.abs(v.xx - C) / k, (v.yy - 14) / k
        rong = np.where(y < 0, 11, 11 * np.clip(1 - (np.maximum(y, 0) / 13.5) ** 1.7, 0, 1))
        return (x < rong) & (y > -10 - 1.8 * np.abs(x / 11 - 0.45))

    v.to(hinh(1), VANG, nghieng(v, 1.2))
    v.to(hinh(0.8), THEP, 0.58 - (v.yy - C) / 40 + np.where(v.xx < C, 0.22, -0.12))
    v.to(hinh(0.8) & (np.abs(v.xx - C) < 1), VANG, nghieng(v) + 0.25)
    v.to(np.hypot(v.xx - C, v.yy - 12.5) < 3.6, VANG, 0.8 - np.hypot(v.xx - C + 1, v.yy - 11.5) / 8)
    return v.vien().anh()


def mat():
    v = Ve(W, H)
    x, y = v.xx - C, v.yy - C
    m = np.abs(y) < 8.4 * (1 - (np.abs(x) / 13.5) ** 1.8)
    v.to(m, VANG, nghieng(v))
    trong = np.abs(y) < 6.2 * (1 - (np.abs(x) / 11.4) ** 1.8)
    v.to(trong, NGA, 0.9 - np.abs(x) / 22)
    d = np.hypot(x, y)
    v.to(trong & (d < 5.4), LAM, 0.75 - d / 14 + y / 26)
    v.to(d < 2.4, ["#0c1024"], np.zeros((H, W)))
    v.to(np.hypot(x + 2, y + 2.2) < 1.3, NGA, np.full((H, W), 1.0))
    return v.vien().anh()


def cat():
    v = Ve(W, H)
    x, y = np.abs(v.xx - C), v.yy - C
    kinh = (np.abs(y) < 9.6) & (x < 1.3 + 6.6 * np.sqrt(np.clip((np.abs(y) - 0.4) / 9, 0, 1)))
    v.to(kinh, LAM, 0.92 - (v.xx - 8) / 30)
    v.to(kinh & (x < 5.8) & (((y > 4.5) & (y > 9.5 - (6 - x) * 0.85)) | ((y < -2.5) & (y > -6.5))), VANG, nghieng(v) + 0.12)
    v.to((x < 0.8) & (y > -3) & (y < 7), VANG, np.full((H, W), 0.9))
    for y0 in (-12.6, 9.4):
        v.to((x < 9.6) & (y >= y0) & (y < y0 + 3.4), GO, 0.85 - (y - y0) / 5 - (v.xx - C) / 40)
    for s in (-1, 1):
        v.to((np.abs(v.xx - C - s * 8.4) < 0.9) & (np.abs(y) < 10), GO, np.full((H, W), 0.55 - s * 0.12))
    return v.vien().anh()


def mau():
    v = Ve(W, H)
    x, y = v.xx - C, v.yy - 18.5
    m = np.hypot(x, y) < 8.2
    m |= (y < 0) & (y > -15.5) & (np.abs(x) < 8.2 * np.clip(1 + y / 15.5, 0, 9) ** 1.15)
    v.to(m, DO, nghieng(v, 1.2) - 0.05)
    v.to(np.abs(np.hypot(x + 0.6, y) - 5.4) + np.clip(y - 1, 0, 9) + np.clip(x + 1.5, 0, 9) < 1.0, DO, np.full((H, W), 0.95))
    return v.vien().anh()


def guong():
    v = Ve(W, H)
    x, y = v.xx - C, v.yy - 12.4
    d = np.hypot(x, y)
    v.to((np.abs(x) < 1.8) & (y > 8) & (y < 16.4), GO, nghieng(v) + 0.1)
    v.to(d < 11, VANG, 0.7 - (x + y) / 26)
    v.to(d < 8.2, LAM, 0.62 - (x + y) / 20)
    # hai vệt sáng chéo trên mặt gương
    v.to((d < 7.6) & ((np.abs(x + y + 3.6) < 1.5) | (np.abs(x + y - 1.6) < 0.7)), LAM, np.full((H, W), 1.0))
    return v.vien().anh()


def tuyet():
    v = Ve(W, H)
    s = np.full((H, W), 0.82) - np.hypot(v.xx - C, v.yy - C) / 40
    for i in range(6):
        a = i * math.pi / 3 + math.pi / 2
        ux, uy = math.cos(a), math.sin(a)
        v.to(v.net(C, C, C + ux * 12, C + uy * 12, 1.05), LAM, s)
        for q, dai in ((6.4, 4.4), (9.6, 2.8)):
            for e in (-1, 1):
                b = a + e * 0.95
                px, py = C + ux * q, C + uy * q
                v.to(v.net(px, py, px + math.cos(b) * dai, py + math.sin(b) * dai, 0.8), LAM, s + 0.05)
    v.to(np.hypot(v.xx - C, v.yy - C) < 2.4, LAM, np.full((H, W), 1.0))
    return v.vien().anh()


def nang():
    v = Ve(W, H)
    x, y = v.xx - C, v.yy - C
    d = np.hypot(x, y)
    a = np.arctan2(y, x)
    tia = d < 8.4 + 5 * np.clip(np.cos(a * 8), 0, 1) ** 1.6
    v.to(tia, ["#a8480f", "#e07a1c", "#ffb63c", "#ffe08a"], 1.0 - d / 16)
    v.to(d < 7, ["#e08a1c", "#ffc24a", "#ffe89a", "#fffdf0"], 0.95 - d / 14 - (x + y) / 40)
    return v.vien().anh()


HINH = (("tim", tim), ("khien", khien), ("mat", mat), ("cat", cat), ("mau", mau), ("guong", guong), ("tuyet", tuyet), ("nang", nang))


def sprites():
    return [("i/" + n, im, im.width // 2, im.height // 2) for n, im in ((n, f()) for n, f in HINH)]


if __name__ == "__main__":
    G = os.path.dirname(os.path.abspath(__file__))
    ds = sprites()
    out = Image.new("RGBA", (len(ds) * 36, 36), (40, 36, 58, 255))
    for i, (n, im, _, _) in enumerate(ds):
        out.alpha_composite(im, (i * 36 + 3, 3))
    out.resize((out.width * 5, out.height * 5), 0).save(os.path.join(G, "ra", "phuc.png"))
