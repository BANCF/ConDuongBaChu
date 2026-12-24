"""Vấn Tâm Tháp nhìn từ ngoài phố và bia tâm trong tháp (T43, docs/48). Tự vẽ bằng khung Ve của ve_vat.py.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vat-thap.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_vat import Ve

DA = ["#2b2a44", "#454468", "#666690", "#9290bc"]
TUONG = ["#3a2c56", "#57427e", "#7a60a8", "#a88cd0"]
NGOI = ["#141a38", "#22305c", "#38508a", "#6a8cc8"]
VANG = ["#6b3f1a", "#b0762c", "#e6b84e", "#fff0b0"]
SON = ["#4a1420", "#8a2832", "#c44c44", "#f08a6a"]
DEN = ["#6a3cb0", "#a070f0", "#dcb8ff", "#ffffff"]


def _mai(v, cx, y, w, h, vet):
    """Một tầng mái: võng giữa, đầu đao cong lên hai bên, ngói sọc dọc, viền vàng dưới."""
    u = np.abs(v.xx - cx) / w
    dinh = y - h + (h * 0.62) * np.clip(u, 0, 1) ** 0.8  # sống mái dốc xuống
    chan = y - 5.4 * np.clip(u - 0.62, 0, 1) ** 1.5 * 6  # đầu đao hất lên
    m = (u < 1) & (v.yy >= dinh) & (v.yy < chan)
    v.to(m, NGOI, 0.78 - (v.yy - dinh) / (h * 1.1) * 0.55 + (np.mod(v.xx - cx + 400, 5) < 1.5) * 0.26 - u * 0.12)
    g = (u < 1) & (v.yy >= chan - 2.2) & (v.yy < chan)
    v.to(g, VANG, 0.9 - u * 0.5)
    if vet:
        for s in (-1, 1):  # chuông gió dưới đầu đao
            x, b = cx + s * (w - 5), y - 5.4 * 0.24**1.5 * 6 - 1
            v.to((np.abs(v.xx - x) < 1.3) & (v.yy >= b - 1) & (v.yy < b + 5), VANG, np.full((v.h, v.w), 0.75))


def thap():
    """Tháp bảy tầng thu dần, cửa vòm sáng tím, bệ đá ba bậc, ngọc tâm trên đỉnh."""
    W, H = 104, 212
    v = Ve(W, H)
    cx = 52
    # bệ đá ba bậc
    for y0, y1, w in ((198, 208, 48), (191, 199, 42), (184, 192, 36)):
        m = (np.abs(v.xx - cx) < w) & (v.yy >= y0) & (v.yy < y1)
        v.to(m, DA, 0.86 - (v.yy - y0) / (y1 - y0) * 0.6 + (v.n - 0.5) * 0.3 - (np.mod(v.xx + y0, 17) < 1) * 0.25)
    y, cao, rong = 185, 27, 27.0
    for t in range(7):
        # thân tầng
        m = (np.abs(v.xx - cx) < rong) & (v.yy >= y - cao) & (v.yy < y)
        u = (v.xx - cx) / rong
        v.to(m, TUONG, 0.66 - u * 0.30 - (v.yy > y - 3) * 0.2 + (v.n - 0.5) * 0.24)
        for s in (-1, -0.42, 0.42, 1):  # cột son
            if t < 6 or abs(s) == 1:
                x = cx + s * (rong - 2)
                v.to((np.abs(v.xx - x) < 1.7) & (v.yy >= y - cao) & (v.yy < y), SON, 0.8 - (v.xx - x + 1.7) / 3.4 * 0.6)
        if t == 0:  # cửa vòm
            cua = (np.abs(v.xx - cx) < 8.4) & (v.yy >= y - 13) & (v.yy < y) | (np.hypot(v.xx - cx, v.yy - (y - 13)) < 8.4)
            v.to(cua, ["#1c1038", "#4a2a90", "#9a6cf0", "#e8d0ff"], 1.05 - np.hypot(v.xx - cx, (v.yy - (y - 6)) * 0.8) / 13)
            vien = (np.abs(v.xx - cx) < 10.6) & (v.yy >= y - 13) & (v.yy < y) | (np.hypot(v.xx - cx, v.yy - (y - 13)) < 10.6)
            v.to(vien & ~cua, VANG, 0.85 - (v.yy - y + 24) / 34)
        else:  # cửa sổ tròn sáng đèn
            r = 4.6 - t * 0.34
            o = np.hypot(v.xx - cx, v.yy - (y - cao * 0.5))
            v.to(o < r + 1.5, VANG, 0.7 - (v.yy - y + cao) / cao * 0.4)
            v.to(o < r, DEN, 1.0 - o / (r + 2))
            v.to((o < r) & (np.abs(v.xx - cx) < 0.6), SON, np.full((H, W), 0.2))
        # lan can và mái tầng
        yt = y - cao
        _mai(v, cx, yt + 4, rong + 12 - t * 0.6, 13 - t * 0.7, t < 5)
        y = yt - 6 + t * 0.35
        cao, rong = cao * 0.865, rong * 0.878
        if t < 6:
            m = (np.abs(v.xx - cx) < rong + 2.4) & (v.yy >= y - 2) & (v.yy < y + 3)
            v.to(m, VANG, 0.55 - (np.mod(v.xx - cx + 300, 4) < 1.5) * 0.5)
    # chóp: đế sen, cột vàng, ngọc tâm
    v.to((np.abs(v.xx - cx) < 5) & (v.yy >= y - 1) & (v.yy < y + 5), VANG, 0.9 - (v.yy - y) / 8)
    v.to((np.abs(v.xx - cx) < 1.5) & (v.yy >= y - 9) & (v.yy < y), VANG, np.full((H, W), 0.8))
    v.to(np.hypot(v.xx - cx, v.yy - (y - 12)) < 4.4, DEN, 1.1 - np.hypot(v.xx - cx + 1.4, v.yy - (y - 13.4)) / 7)
    v.vien()
    # bậc lên cửa
    for i in range(4):
        m = (np.abs(v.xx - cx) < 10 + i * 1.6) & (v.yy >= 185 + i * 5.6) & (v.yy < 190.6 + i * 5.6)
        v.to(m, DA, 0.98 - (v.yy - 185 - i * 5.6) / 5.6 * 0.6)
    return v.anh()


def bia():
    """Bia tâm: phiến đá đen khảm vàng, mặt trước có con mắt khép."""
    W, H = 34, 50
    v = Ve(W, H)
    cx = 17
    for y0, y1, w in ((42, 48, 14), (37, 43, 11.5)):
        v.to((np.abs(v.xx - cx) < w) & (v.yy >= y0) & (v.yy < y1), DA, 0.86 - (v.yy - y0) / (y1 - y0) * 0.55)
    than = (np.abs(v.xx - cx) < 9.4) & (v.yy >= 10) & (v.yy < 38) | (np.hypot(v.xx - cx, (v.yy - 11) * 1.15) < 9.4)
    v.to(than, ["#14142a", "#222444", "#343866", "#4e5590"], 0.7 - (v.xx - cx) / 24 - (v.yy - 4) / 90 + (v.n - 0.5) * 0.3)
    trong = (np.abs(v.xx - cx) < 7.2) & (v.yy >= 11) & (v.yy < 36) | (np.hypot(v.xx - cx, (v.yy - 12) * 1.15) < 7.2)
    v.to(than & ~trong, VANG, 0.72 - (v.yy - 4) / 60)
    # mắt khép: cung mi và ba tia
    m = (np.abs(np.hypot(v.xx - cx, (v.yy - 15) * 1.2) - 5.2) < 0.9) & (v.yy > 16)
    v.to(m, DEN, np.full((H, W), 0.72))
    for x, y in ((-3.6, 25), (0, 27), (3.6, 25)):
        v.to(v.net(cx + x * 0.8, 22 + (x == 0), cx + x, y, 0.7), DEN, np.full((H, W), 0.55))
    v.to(np.hypot(v.xx - cx, v.yy - 32) < 1.7, DEN, np.full((H, W), 0.9))
    return v.vien().anh()


def sprites():
    out = []
    for n, im, duoi in (("van_tam_thap", thap(), 8), ("bia_tam", bia(), 5)):
        b = im.getbbox()
        im = im.crop(b)
        out.append(("p/" + n, im, im.width / 2, im.height - duoi))
    return out


if __name__ == "__main__":
    G = os.path.dirname(os.path.abspath(__file__))
    ds = sprites()
    W = sum(i.width for _, i, _, _ in ds) + 40
    out = Image.new("RGBA", (W, 210), (92, 104, 120, 255))
    x = 10
    for n, i, ax, ay in ds:
        out.alpha_composite(i, (x, 200 - i.height))
        print(n, i.size, ax, ay)
        x += i.width + 20
    out.resize((W * 4, 840), 0).save(os.path.join(G, "ra", "vat-thap.png"))
