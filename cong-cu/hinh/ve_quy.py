"""Quy nhân, yêu thân của Quy tộc (T48, docs/53): thân lấy dáng hổ nhân (nguon/than/yeu_ho) rồi đổi màu da,
đầu lão quy râu trắng, mai rùa vảy lục giác viền vàng do dự án tự vẽ. Ba hướng, mỗi hướng sáu khung: đứng, hai bước, lấy đà, ra đòn, trúng đòn.

Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/quy.png.
"""
import math
import os

import numpy as np
from PIL import Image

from chung import G
from ve_ung import _vien_la, vien
from ve_vat import Ve

W, H = 80, 72
OX, OY = 8, 8

DA = ["#1e3a34", "#3a6a50", "#649a68", "#98c884", "#d4ecac"]
MAI = ["#14242a", "#24423e", "#3e6650", "#6a8c5c", "#a8b870"]
RIA = ["#5a3a1a", "#a8742c", "#e2b04a", "#fff0a8"]
RAU = ["#7c8698", "#b8c2cc", "#e8eef0", "#ffffff"]
YEM = ["#8a7a44", "#c4b06a", "#ece09c", "#fffad0"]

DOI = {
    (197, 131, 69): (104, 158, 104), (148, 83, 50): (66, 114, 80), (97, 54, 41): (40, 74, 62), (255, 120, 62): (140, 190, 116),
    (243, 184, 84): (176, 214, 130), (255, 190, 145): (200, 228, 160), (242, 148, 116): (150, 192, 130), (255, 219, 131): (214, 236, 160),
    (224, 72, 49): (240, 190, 84), (170, 40, 49): (196, 132, 44), (119, 30, 50): (132, 80, 34), (70, 22, 49): (40, 34, 40),
    (164, 161, 172): (206, 190, 122), (210, 206, 208): (236, 224, 156), (255, 241, 215): (255, 250, 208), (119, 118, 138): (160, 140, 84),
}

# tâm đầu và khung xóa đầu cũ (trái, trên, phải, dưới) tính từ tâm
DAU_O = {
    (0, 0): (36, 23), (0, 1): (34.5, 23), (0, 2): (34, 23), (0, 3): (35, 29), (0, 4): (38.5, 24), (0, 5): (41.5, 23),
    (1, 0): (40.5, 22.5), (1, 1): (42, 22.5), (1, 2): (42.5, 22.5), (1, 3): (38.5, 29), (1, 4): (37.5, 25), (1, 5): (42.5, 23),
    (2, 0): (30, 20), (2, 1): (31, 20), (2, 2): (29.5, 20), (2, 3): (28.5, 27), (2, 4): (25.5, 21), (2, 5): (24.5, 21),
}
# mai: tâm, hai bán kính, góc nghiêng (độ)
MAI_O = {
    (0, 0): (35, 31, 19, 16, 0), (0, 1): (34, 31, 19, 16, 0), (0, 2): (34, 31, 19, 16, 0), (0, 3): (32, 36, 17, 15, -8), (0, 4): (27, 30, 17, 16, -14), (0, 5): (33, 31, 18, 16, 8),
    (1, 0): (25, 27, 17, 11, -50), (1, 1): (26, 27, 17, 11, -48), (1, 2): (27, 27, 17, 11, -48), (1, 3): (25, 32, 16, 11, -42), (1, 4): (21, 28, 17, 12, -46), (1, 5): (27, 27, 17, 11, -44),
    (2, 0): (30, 31, 14.5, 15, 0), (2, 1): (31, 31, 14.5, 15, 0), (2, 2): (30, 31, 14.5, 15, 0), (2, 3): (31, 36, 14, 14, 10), (2, 4): (27, 32, 14.5, 14.5, 4), (2, 5): (28.5, 32, 14.5, 14.5, 6),
}
YEM_O = {(0, 0): (36, 34), (0, 1): (35, 34), (0, 2): (34.5, 34), (0, 3): (33.5, 38), (0, 5): (37, 34)}


def mai(im, cx, cy, rx, ry, g):
    """Mai rùa: vòm tối dần ra rìa, vảy lục giác, viền vàng có khía"""
    v = Ve(W, H)
    cx, cy = cx + OX, cy + OY
    c, s = math.cos(math.radians(g)), math.sin(math.radians(g))
    a = ((v.xx - cx) * c + (v.yy - cy) * s) / rx
    b = (-(v.xx - cx) * s + (v.yy - cy) * c) / ry
    d = np.hypot(a, b)
    goc = np.arctan2(b, a)
    v.to(d < 1, RIA, 0.78 - (v.yy - cy) / (ry * 3) - (np.abs(np.sin(goc * 9)) < 0.22) * 0.35)
    # vảy: một giữa, sáu quanh, mười hai ngoài
    tam = [(0, 0)] + [(0.5 * math.cos(i * math.pi / 3), 0.5 * math.sin(i * math.pi / 3)) for i in range(6)]
    tam += [(0.92 * math.cos(i * math.pi / 6 + 0.26), 0.92 * math.sin(i * math.pi / 6 + 0.26)) for i in range(12)]
    kc = np.stack([np.hypot(a - x, b - y) for x, y in tam])
    xep = np.sort(kc, 0)
    trong = d < 0.84
    khe = (xep[1] - xep[0]) < 0.085
    v.to(trong, MAI, 0.82 - xep[0] * 0.75 - (v.yy - cy) / (ry * 3.4) - (v.xx - cx) / (rx * 8) + (v.n - 0.5) * 0.1)
    v.to(trong & khe, MAI, 0.1)
    _vien_la(v, d < 0.84, (58, 36, 22, 255))
    im.alpha_composite(v.anh())


def yem(v, x, y):
    x, y = x + OX, y + OY
    v.to(((v.xx - x) / 7) ** 2 + ((v.yy - y) / 5.6) ** 2 < 1, YEM, 0.85 - (v.yy - y) / 12)
    v.to((np.abs(v.xx - x) < 0.5) & (np.abs(v.yy - y) < 5) | (np.abs(v.yy - y + 0.4) < 0.5) & (np.abs(v.xx - x) < 6.4), YEM, 0.2)


def dau_truoc(v, x, y, sau=False, nham=False):
    x, y = x + OX, y + OY
    # cổ nhăn
    for i in range(3):
        v.to(((v.xx - x) / (5.4 - i * 0.3)) ** 2 + ((v.yy - y - 8 + i * 2) / 2.4) ** 2 < 1, DA, 0.42 + 0.12 * i)
    v.to(((v.xx - x) / 7.4) ** 2 + ((v.yy - y) / 6.8) ** 2 < 1, DA, 0.78 - (v.yy - y) / 15 - np.abs(v.xx - x + 2) / 26)
    # vảy trên trán
    for a, b in ((-3, -4), (0, -5), (3, -4), (-1.5, -2.6), (1.5, -2.6)):
        v.to(np.hypot(v.xx - x - a, v.yy - y - b) < 1.0, DA, 0.42)
    if sau:
        for a, b in ((-4, 0), (-1.4, 0.6), (1.4, 0.6), (4, 0), (-2.6, 3), (0, 3.4), (2.6, 3)):
            v.to(np.hypot(v.xx - x - a, v.yy - y - b) < 1.0, DA, 0.4)
        return
    # mõm sừng, râu ba chòm
    v.to(((v.xx - x) / 5.2) ** 2 + ((v.yy - y - 3) / 3.2) ** 2 < 1, DA, 0.92 - (v.yy - y - 1) / 8)
    v.to(v.net(x - 3.6, y + 3.6, x + 3.6, y + 3.6, 0.5), DA, 0.05)
    for a, dai in ((-3.6, 6), (0, 9.5), (3.6, 6)):
        v.to(v.da_giac([(x + a - 1.8, y + 4.6), (x + a + 1.8, y + 4.6), (x + a * 1.25, y + 5 + dai)]), RAU, 0.92 - (v.yy - y - 4) / 16 - np.abs(v.xx - x - a) / 9)
    for s in (-1, 1):
        if nham:
            v.to(v.net(x + s * 2, y, x + s * 5, y - 0.2, 0.6), [DA[0]] * 2, 0.5)
        else:
            v.to(np.hypot(v.xx - x - s * 3.4, v.yy - y) < 1.7, [DA[0]] * 2, 0.5)
            v.to((np.abs(v.xx - x - s * 3.4) < 1.1) & (np.abs(v.yy - y - 0.3) < 0.8), ["#ff9a1a", "#ffe45a"], 0.6 + s * (v.xx - x - s * 3.4) / 3)
        # mày trắng dài rủ xuống
        v.to(v.net(x + s * 1.4, y - 2, x + s * 5.8, y - 2.8, 1.0), RAU, 0.8)
        v.to(v.net(x + s * 5.8, y - 2.8, x + s * 8.2, y + 2.4, 0.9), RAU, 0.62)


def dau_ngang(v, x, y, ha=0.0, nghieng=0.0, nham=False):
    x, y = x + OX, y + OY
    c, s = math.cos(nghieng), math.sin(nghieng)
    q = lambda a, b: (x + a * c - b * s, y + a * s + b * c)
    # cổ vươn ra từ mai
    v.to(v.net(x - 9, y + 7, x - 1, y + 2, 4.2), DA, 0.6 - (v.yy - y - 4) / 14)
    for i in range(3):
        v.to(v.net(x - 8.6 + i * 2.6, y + 2.6 - i * 1.2, x - 6.6 + i * 2.6, y + 9.4 - i * 1.4, 0.5), DA, 0.24)
    v.to(((v.xx - x) / 7.6) ** 2 + ((v.yy - y) / 6) ** 2 < 1, DA, 0.8 - (v.yy - y) / 14 + (v.xx - x) / 50)
    v.to(v.da_giac([q(3, -3.4), q(9.4, -1), q(10, 2.4), q(8.6, 3.4), q(3, 4)]), DA, 0.92 - (v.yy - y) / 9)
    if ha:
        v.to(v.da_giac([q(3, 3), q(9, 3), q(8, 3.6 + ha), q(3, 5 + ha * 0.4)]), ["#5a1c24", "#b8444a"], 0.5)
        v.to(v.da_giac([q(2, 4.6 + ha * 0.3), q(8, 3.8 + ha), q(7.4, 5.4 + ha), q(2, 6 + ha * 0.3)]), DA, 0.55)
    else:
        v.to(v.net(*q(4, 3), *q(9.4, 2.4), 0.5), DA, 0.05)
    for a, b in ((-4, -2.4), (-1.6, -4), (1.4, -4.4), (-5, 0.8), (-2.4, 0.2)):
        v.to(np.hypot(v.xx - q(a, b)[0], v.yy - q(a, b)[1]) < 1.0, DA, 0.42)
    for a, dai in ((0.6, 7), (3.4, 9.5), (6, 6.5)):
        v.to(v.da_giac([q(a - 1.8, 4.6 + ha * 0.6), q(a + 1.8, 4.4 + ha * 0.7), (q(a, 0)[0] - 1.6, y + 5 + dai)]), RAU, 0.92 - (v.yy - y - 4) / 16)
    ex, ey = q(3.4, -0.8)
    if nham:
        v.to(v.net(*q(2, -0.8), *q(5, -0.6), 0.6), [DA[0]] * 2, 0.5)
    else:
        v.to(np.hypot(v.xx - ex, v.yy - ey) < 1.9, [DA[0]] * 2, 0.5)
        v.to((np.abs(v.xx - ex) < 1.2) & (np.abs(v.yy - ey) < 0.9), ["#ff9a1a", "#ffe45a"], 0.6 + (v.xx - ex) / 3)
    v.to(v.net(*q(1, -3.4), *q(6, -3.2), 1.0), RAU, 0.85)
    v.to(v.net(*q(1, -3.4), *q(-2.2, 1.6), 0.9), RAU, 0.66)


def khung(r, k, ho):
    c = ho.crop((k * 64, r * 64, k * 64 + 64, r * 64 + 64))
    a = np.array(c)
    hx, hy = DAU_O[r, k]
    yy, xx = np.mgrid[0:64, 0:64]
    a[((xx - hx) / (8.6 if r else 8)) ** 2 + ((yy - hy + 0.5) / 8.2) ** 2 < 1] = 0
    a[(yy < hy - 3) & (np.abs(xx - hx) < 9)] = 0
    ra = a.copy()
    for cu, moi in DOI.items():
        ra[(a[..., :3] == cu).all(-1) & (a[..., 3] > 0), :3] = moi
    than = Image.new("RGBA", (W, H))
    than.paste(Image.fromarray(ra), (OX, OY))
    im = Image.new("RGBA", (W, H))
    if r != 2:
        mai(im, *MAI_O[r, k])
    im.alpha_composite(than)
    v = Ve(W, H)
    if (r, k) in YEM_O:
        yem(v, *YEM_O[r, k])
        im.alpha_composite(v.anh())
        v = Ve(W, H)
    if r == 2:
        mai(im, *MAI_O[r, k])
    if r == 1:
        dau_ngang(v, hx - 1, hy + 0.5, {4: 2.6, 5: 1.6}.get(k, 0), {3: 0.1, 5: -0.3}.get(k, 0), k == 5)
    else:
        dau_truoc(v, hx, hy, r == 2, k == 5)
    _vien_la(v, v.a[..., 3] > 0, (24, 34, 36, 255))
    im.alpha_composite(v.anh())
    return im


def sprites():
    ho = Image.open(G + "/nguon/than/yeu_ho/than.png").convert("RGBA")
    for r in range(3):
        for k in range(6):
            yield f"y/quy/{r}/{k}", vien(khung(r, k, ho)), OX + 32, OY + 60


if __name__ == "__main__":
    os.makedirs("ra", exist_ok=True)
    Z = 5
    tam = Image.new("RGBA", (W * 3 * Z, H * 6 * Z), (150, 130, 120, 255))
    for i, (n, im, ax, ay) in enumerate(sprites()):
        tam.alpha_composite(im.resize((W * Z, H * Z), 0), (i % 3 * W * Z, i // 3 * H * Z))
    tam.save("ra/quy.png")
