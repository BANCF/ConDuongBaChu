"""Vẽ tranh gần của Thượng Không Phù Châu cho thẻ Thế giới (T49, docs/54): năm đảo nổi trên biển mây, giấy cũ, đường mòn chấm đỏ.

  python cong-cu/hinh/ve_the_gioi_troi.py      # ghi public/assets/hinh/the-gioi-troi.webp

Vị trí đảo đọc từ src/data/the-gioi/ban-do.ts (WORLD_SPOTS, LAND_CORNER). Chòm mây nhỏ trên tranh lớn thì ve_the_gioi.py vẽ, dùng chung hàm ở đây.
"""
import math
import os
import re

import numpy as np
from PIL import Image

from luu_anh import luu_webp

HERE = os.path.dirname(os.path.abspath(__file__))
KHO = os.path.dirname(os.path.dirname(HERE))
hx = lambda s: np.array([int(s[i : i + 2], 16) for i in (1, 3, 5)], float)


def on(W, H, cell, seed):
    r = np.random.RandomState(seed)
    g = r.rand(int(H // cell) + 3, int(W // cell) + 3)
    yy, xx = np.mgrid[0:H, 0:W] / cell
    x0, y0 = xx.astype(int), yy.astype(int)
    fx, fy = xx - x0, yy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    return (g[y0, x0] * (1 - fx) + g[y0, x0 + 1] * fx) * (1 - fy) + (g[y0 + 1, x0] * (1 - fx) + g[y0 + 1, x0 + 1] * fx) * fy


def nhieu(W, H, seed, k=1.0):
    return on(W, H, 64 * k, seed) * 0.5 + on(W, H, 28 * k, seed + 1) * 0.28 + on(W, H, 12 * k, seed + 2) * 0.15 + on(W, H, 5 * k, seed + 3) * 0.07


def dao(a, x, y, rx, ry, cao, mau, seed, k=1.0):
    """Một đảo nổi: mặt đất bầu dục méo, đáy đá thon nhọn xuống dưới."""
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    n = nhieu(W, H, seed, 0.5 * k)
    v = np.hypot((xx - x) / rx, (yy - y) / ry) + (n - 0.5) * 0.5
    mat = v < 1
    d = np.clip((yy - y) / cao, 0, 1)
    day = (yy > y) & (np.abs(xx - x + (n - 0.5) * 16 * k) < rx * 0.94 * (1 - d) ** 0.75 * (0.78 + 0.5 * n)) & (d < 1) & ~mat
    da = [hx(c) for c in mau["da"]]
    q = np.clip(((1 - d) * 2.6 + (n - 0.5) * 3 + np.sin(xx * 0.5 / k + n * 8) * 0.5).astype(int), 0, 2)
    for i in range(3):
        a[day & (q == i)] = da[i]
    vien = mat & (v > 0.9)
    lv = np.clip(((1 - v) * 3 + (n - 0.5) * 2.6 + 0.6).astype(int), 0, 3)
    for i in range(4):
        a[mat & (lv == i)] = hx(mau["dat"][i])
    a[vien] = hx(mau["dat"][0]) * 0.72
    return mat


def may(a, m, mau, seed, k=1.0):
    """Biển mây trong vùng m: bốn nấc, lưng cụm mây sáng."""
    H, W = a.shape[:2]
    n = nhieu(W, H, seed, 1.0 * k)
    n = (n - n.min()) / (n.max() - n.min())
    q = np.clip(((n - 0.5) * 6 + 1.9).astype(int), 0, 3)
    for i in range(4):
        a[m & (q == i)] = hx(mau[i])
    lung = m & (n - np.roll(n, int(4 * k), 0) > 0.03)
    a[lung] = np.minimum(255, a[lung] * 1.05 + 5)


MAU = dict(
    pc_do=dict(dat=["#6f8a4e", "#8aa860", "#a9c070", "#c8d08a"], da=["#5a4c50", "#7c6a66", "#a08a7c"]),
    pc_ruong=dict(dat=["#4c8250", "#6aa45c", "#94c06c", "#d8d06c"], da=["#46505a", "#5e6e70", "#7e9084"]),
    pc_dien=dict(dat=["#8a9e8c", "#b2c2a8", "#dce0cc", "#ffffff"], da=["#6a7a90", "#8a9aac", "#aab8c4"]),
    pc_loi=dict(dat=["#33344a", "#4e4f6a", "#62637e", "#8c84d8"], da=["#16162a", "#26263e", "#3a3a56"]),
    pc_nhai=dict(dat=["#2c2c52", "#484880", "#6a6ab0", "#ffe27a"], da=["#14142c", "#222244", "#363662"]),
)
MAY = ("#6f9cc4", "#93bada", "#bcd8ea", "#e4f0f6")


def ve():
    W, H = 720, 440
    t = open(os.path.join(KHO, "src", "data", "the-gioi", "ban-do.ts"), encoding="utf-8").read()
    x0, y0 = map(int, re.search(r"troi: \[(\d+), (\d+)\]", t).groups())
    P = {k: ((int(x) - x0) * 2, (int(y) - y0) * 2) for k, x, y in re.findall(r"(pc_\w+): \[(\d+), (\d+)\]", t)}
    a = np.zeros((H, W, 3))
    may(a, np.ones((H, W), bool), MAY, 11)
    yy = np.mgrid[0:H, 0:W][0]
    # càng lên cao trời càng tối, đỉnh tranh là trời đêm có sao
    dem = np.clip(1 - yy / 150, 0, 1)[..., None] ** 1.3
    a = a * (1 - dem * 0.86) + hx("#1c1c48") * dem * 0.86
    rs = np.random.RandomState(7)
    for _ in range(150):
        x, y = rs.randint(8, W - 8), int(rs.rand() ** 1.8 * 130) + 6
        a[y, x] = hx("#fff0c0") if rs.rand() < 0.7 else hx("#b8d8ff")
        if rs.rand() < 0.14:
            a[y - 1 : y + 2, x], a[y, x - 1 : x + 2] = 250, 250
    S = dict(pc_do=(66, 32, 92), pc_ruong=(78, 36, 100), pc_dien=(76, 34, 96), pc_loi=(72, 34, 92), pc_nhai=(60, 27, 84))
    for i, (k, (x, y)) in enumerate(sorted(P.items(), key=lambda u: u[1][1])):
        rx, ry, cao = S[k]
        for j in range(3):  # đảo con quanh đảo lớn
            q = rs.uniform(0, 6.3)
            dao(a, x + math.cos(q) * rx * 1.45, y + math.sin(q) * ry * 1.8 + 8, 13 + rs.randint(8), 7 + rs.randint(4), 30, MAU[k], 60 + i * 7 + j)
        dao(a, x, y, rx, ry, cao, MAU[k], 31 + i * 5)
        if k == "pc_ruong":
            for dx in (-46, 18, 52):  # thác
                for yy_ in range(int(y + 16), int(y + 92)):
                    w = 2 + (yy_ - y) / 34
                    a[yy_, int(x + dx - w) : int(x + dx + w)] = a[yy_, int(x + dx - w) : int(x + dx + w)] * 0.35 + 236 * 0.65
        if k == "pc_loi":
            for dx, dy in ((-28, 40), (34, 34), (4, 62)):  # sét dưới đáy đảo
                X, Y = x + dx, y + dy
                for _ in range(46):
                    X += rs.randint(-2, 3)
                    a[int(Y), int(X) : int(X) + 2] = hx("#e4dcff")
                    Y += 1
        if k == "pc_dien":
            for dx in (-44, -30, -16, 0, 16, 30, 44):  # cột ngọc
                h = 16 - abs(dx) // 9
                a[int(y - h - 4) : int(y - 2), int(x + dx - 2) : int(x + dx + 2)] = 250
                a[int(y - h - 6) : int(y - h - 3), int(x + dx - 4) : int(x + dx + 4)] = hx("#e8c45c")
        if k == "pc_do":
            for dx, c in ((-34, "#d8584a"), (-8, "#e8b84a"), (28, "#5aa0d8")):  # diều kéo đảo
                for j in range(34):
                    a[int(y - 12 - j), int(x + dx + math.sin(j * 0.2) * 1.5)] = hx("#f4ecd8")
                for j in range(-7, 8):
                    w = 7 - abs(j)
                    a[int(y - 50 + j), int(x + dx - w) : int(x + dx + w + 1)] = hx(c) * (1 if j < 0 else 0.8)
        if k == "pc_nhai":
            for j in range(-100, 101):  # sợi chỉ khâu trời
                a[int(y - 40 + 9 * math.cos(j / 64)) , int(x + j)] = hx("#fff0b0")
            for j in range(-9, 10):
                a[int(y - 45 + 9 * math.cos(j * 11 / 64)) : int(y - 34 + 9 * math.cos(j * 11 / 64)), int(x + j * 11)] = hx("#ffd86a")
    D = ["pc_do", "pc_ruong", "pc_dien", "pc_loi", "pc_nhai"]
    for u, v in zip(D, D[1:]):
        (ax, ay), (bx, by) = P[u], P[v]
        L = math.hypot(bx - ax, by - ay)
        for i in range(int(L / 7)):
            q = i * 7 / L
            X, Y = ax + (bx - ax) * q, ay + (by - ay) * q - math.sin(q * math.pi) * 16
            a[int(Y) : int(Y) + 3, int(X) : int(X) + 3] = hx("#7a2f1c")
    # giấy cũ, như ve_the_gioi.py
    a = a * 0.86 + hx("#e2c48c") * 0.14
    a *= (0.93 + 0.14 * on(W, H, 6, 9))[..., None]
    v, u = np.mgrid[0:H, 0:W].astype(float)
    mep = np.minimum.reduce([u, W - 1 - u, v, H - 1 - v]) + (nhieu(W, H, 77) - 0.5) * 26
    k = np.clip(1 - mep / 30, 0, 1)[..., None]
    a = a * (1 - k * 0.75) + hx("#7a5230") * k * 0.75
    for x in (W // 3, W * 2 // 3):
        a[:, x] = np.minimum(255, a[:, x] * 1.12)
        a[:, x + 1] *= 0.86
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(144, dither=Image.Dither.NONE)
    out = os.path.join(KHO, "public", "assets", "hinh", "the-gioi-troi.webp")
    print("the-gioi-troi.webp", im.size, luu_webp(im, out))


if __name__ == "__main__":
    ve()
