"""Vẽ tranh bản đồ thế giới (T24, T35, docs/40, docs/42): bốn đại lục trên biển, giấy cũ, đường mòn nối các khu. Toàn bộ vẽ bằng thuật toán.

  python cong-cu/hinh/ve_the_gioi.py            # ghi public/assets/hinh/the-gioi.webp và bốn tranh the-gioi-<đại lục>.webp

Tranh lớn vẽ một lượt ở cỡ 720 x 440. Bốn tranh đại lục cắt từ lượt vẽ cỡ gấp đôi (tham số K = 2), mỗi tranh một góc, nên nét hơn tranh lớn.
"""
import math
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image

from luu_anh import luu_webp

HERE = os.path.dirname(os.path.abspath(__file__))
KHO = os.path.dirname(os.path.dirname(HERE))
K = int(sys.argv[1]) if len(sys.argv) > 1 else 0  # 0: chạy cả hai cỡ
if not K:
    for k in ("1", "2"):
        subprocess.run([sys.executable, os.path.abspath(__file__), k], check=True)
    sys.exit()
W, H = 720 * K, 440 * K
B = 1 if K == 1 else 1.6  # núi, cây ở tranh gần vẽ to hơn
rs = np.random.RandomState(2417)
hx = lambda s: np.array([int(s[i : i + 2], 16) for i in (1, 3, 5)], float)


def on(cell, seed):
    r = np.random.RandomState(seed)
    g = r.rand(H // cell + 3, W // cell + 3)
    yy, xx = np.mgrid[0:H, 0:W] / cell
    x0, y0 = xx.astype(int), yy.astype(int)
    fx, fy = xx - x0, yy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    return (g[y0, x0] * (1 - fx) + g[y0, x0 + 1] * fx) * (1 - fy) + (g[y0 + 1, x0] * (1 - fx) + g[y0 + 1, x0 + 1] * fx) * fy


def nhieu(seed):
    return on(64 * K, seed) * 0.5 + on(28 * K, seed + 1) * 0.28 + on(12 * K, seed + 2) * 0.15 + on(5 * K, seed + 3) * 0.07


yy, xx = np.mgrid[0:H, 0:W].astype(float)
N1, N2, N3 = nhieu(3), nhieu(40), nhieu(77)

DAT = dict(
    tuyet=[(120, 146, 92, 62), (206, 118, 96, 66), (282, 104, 62, 48), (168, 190, 60, 28), (134, 66, 72, 34), (214, 58, 52, 30), (304, 52, 48, 28)],
    truc=[(444, 122, 60, 48), (520, 130, 92, 60), (612, 138, 78, 52), (566, 70, 56, 34), (446, 176, 50, 30), (514, 194, 62, 24), (584, 184, 52, 28), (672, 182, 42, 28), (682, 120, 30, 32)],
    viem=[(104, 304, 72, 42), (190, 332, 104, 54), (290, 334, 62, 46), (150, 388, 62, 26), (66, 356, 44, 32), (110, 396, 56, 26), (212, 384, 50, 26), (240, 404, 60, 24), (308, 402, 46, 24)],
    dao=[(444, 302, 42, 27), (518, 344, 42, 24), (590, 298, 40, 25), (656, 346, 36, 24), (582, 390, 34, 18), (486, 276, 12, 8), (556, 322, 10, 7), (628, 384, 12, 7), (694, 306, 10, 7), (620, 268, 9, 6), (478, 372, 11, 7), (494, 250, 42, 21), (560, 256, 32, 16), (642, 252, 38, 19), (690, 288, 24, 14), (698, 392, 22, 14), (640, 300, 15, 9)],
)
MAU = dict(
    tuyet=["#9db7c8", "#bfd3de", "#dfeaf0", "#f6fafb"], truc=["#4c6b40", "#5f8249", "#7b9b56", "#9bb56a"],
    viem=["#a8703f", "#c48d51", "#d9ab6a", "#ecc98a"], dao=["#5e8a55", "#7ba463", "#a9bd77", "#e2d09a"],
)
a = np.zeros((H, W, 3))
# biển: ba nấc xanh lục cũ, vằn sóng ngang
bien = [hx(c) for c in ("#2c5562", "#356470", "#3f7480")]
q = np.clip((N1 * 3.4 - 0.4).astype(int), 0, 2)
for i in range(3):
    a[q == i] = bien[i]
f = {}
for r, ds in DAT.items():
    v = np.full((H, W), 9.0)
    for x, y, rx, ry in ds:
        v = np.minimum(v, np.hypot((xx - x * K) / (rx * K), (yy - y * K) / (ry * K)))
    f[r] = v + (N1 - 0.5) * (0.5 if r == "dao" else 0.95) + (N3 - 0.5) * 0.5
dat = np.minimum.reduce(list(f.values()))
# quầng nước nông quanh bờ, viền bọt
for lim, c, k in ((1.5, "#4a8790", 0.5), (1.28, "#62a0a2", 0.6), (1.13, "#8cc0b6", 0.7)):
    m = dat < lim
    a[m] = a[m] * (1 - k) + hx(c) * k
for r, v in f.items():
    m = v < 1
    lv = np.clip(((1 - v) * 3.2 + (N2 - 0.5) * 2.4 + 0.5).astype(int), 0, 3)
    for i in range(4):
        a[m & (lv == i)] = hx(MAU[r][i])
    vien = m & (v > 0.945)
    a[vien] = hx(MAU[r][0]) * 0.62
    # bóng bờ nam cho đảo nổi lên khỏi nước
    s = np.roll(m, 4 * K, 0) & ~m
    a[s] = a[s] * 0.62
dat_ = dat < 1


def cham(x, y, c, w=1, h=1):
    x, y = int(x), int(y)
    if 0 <= x < W - w and 0 <= y < H - h:
        a[y : y + h, x : x + w] = hx(c)


def nui(x, y, s, m1, m2, dinh):
    """Ngọn núi: tam giác hai sườn, đỉnh sáng."""
    for i in range(s):
        w = i * 0.72
        yy_ = y - s + i
        for dx in range(-int(w), int(w) + 1):
            c = m1 if dx < (i * 0.18 * math.sin(i)) else m2
            if i < s * 0.36:
                c = dinh if dx < 1 else m1
            cham(x + dx, yy_, c)
    for dx in range(-int(s * 0.72), int(s * 0.72) + 1):
        cham(x + dx, y, "#2b2430")


def cay(x, y, c1, c2, cao=5):
    for i in range(cao):
        w = 1 + i // 2
        for dx in range(-w, w + 1):
            cham(x + dx, y - cao + i, c1 if dx < 0 else c2)
    cham(x, y, "#3b2a1e")


def tron(x, y, c1, c2):
    for dy in range(-3, 1) if K == 1 else range(-5, 1):
        w = (2 if dy in (-2, -1) else 1) if K == 1 else (3 if dy in (-3, -2) else 2)
        for dx in range(-w, w + 1):
            cham(x + dx, y + dy, c1 if dx + dy < -1 else c2)
    cham(x, y + 1, "#3b2a1e")


def con_cat(x, y, s):
    for i in range(s * 2):
        h = math.sin(i / (s * 2) * math.pi) * s * 0.42
        cham(x - s + i, y - h, "#f6dca4")
        cham(x - s + i, y - h + 1, "#b57c44")


t = open(os.path.join(KHO, "src", "data", "the-gioi", "ban-do.ts"), encoding="utf-8").read()
P = {k: (int(x) * K, int(y) * K) for k, x, y in re.findall(r"(\w\w_\w+): \[(\d+), (\d+)\]", t)}
xa = lambda x, y, d=17: all(math.hypot(x - u, (y - v) * 1.2) > d for u, v in P.values())
trong = lambda r, x, y, v=0.86: 6 < x < W - 6 and 8 < y < H - 6 and f[r][int(y), int(x)] < v
NOI = [("bt_thon", "bt_nguyen", "bt_dong", "bt_nhai"), ("un_trai", "un_truc", "un_moc", "un_dam"), ("hs_tran", "hs_coc", "hs_thanh", "hs_dai"), ("hc_thon", "hc_van", "hc_loan", "hc_tieu"),
       ("bt_thon", "bt_thanh", "bt_linh", "bt_ho"), ("un_trai", "un_thanh", "un_co", "un_tu"), ("hs_tran", "hs_kim", "hs_cot", "hs_hiep"), ("hc_thon", "hc_thanh", "hc_san", "hc_loi"),
       ("bt_nguyen", "bt_lam"), ("un_moc", "un_chieu"), ("hs_coc", "hs_thach"), ("hc_loan", "hc_dao"),
       ("bt_ho", "bt_dinh", "bt_phe"), ("un_tu", "un_hoa", "un_do"), ("hs_hiep", "hs_lau", "hs_kinh"), ("hc_loi", "hc_long", "hc_mu"),
       ("bt_dinh", "bt_vuc"), ("un_hoa", "un_mo"), ("hs_lau", "hs_nguc"), ("hc_long", "hc_uyen")]
duong = []
for d in NOI:
    for u, v in zip(d, d[1:]):
        (x0, y0), (x1, y1) = P[u], P[v]
        L = math.hypot(x1 - x0, y1 - y0)
        for i in range(int(L / 2)):
            k = i * 2 / L
            uon = math.sin(k * math.pi) * 7 * K * (1 if len(duong) % 2 else -1)
            duong.append((x0 + (x1 - x0) * k - (y1 - y0) / L * uon, y0 + (y1 - y0) * k + (x1 - x0) / L * uon, i, d[0]))
xa_duong = lambda x, y: all(abs(x - p[0]) > 5 or abs(y - p[1]) > 5 for p in duong)
vat = []
for r, n in (("tuyet", int(170 * K * K / B**1.4)), ("truc", int(260 * K * K / B**1.4)), ("viem", int(120 * K * K / B**1.4)), ("dao", int(80 * K * K / B**1.4))):
    k = 0
    for _ in range(n * 30):
        x, y = rs.uniform(4, W - 4), rs.uniform(8, H - 4)
        if k >= n or not trong(r, x, y) or not xa(x, y) or not xa_duong(x, y) or any(math.hypot(x - u[0], (y - u[1]) * 1.4) < u[3] for u in vat):
            continue
        q = rs.rand()
        if r == "tuyet":
            u = (x, y, "nui", 13) if q < 0.26 else (x, y, "thong", 6.5)
        elif r == "truc":
            u = (x, y, "tron", 6) if q < 0.55 else (x, y, "truc", 5.5)
        elif r == "viem":
            u = (x, y, "nuido", 14) if q < 0.16 else (x, y, "cat", 11)
        else:
            u = (x, y, "tron", 6) if q < 0.7 else (x, y, "nuinho", 9)
        vat.append((*u[:3], u[3] * B))
        k += 1
for x, y, k, _ in sorted(vat, key=lambda u: u[1]):
    if k == "nui":
        nui(x, y, int(rs.randint(9, 15) * B), "#a9bccb", "#6f879d", "#ffffff")
    elif k == "nuido":
        nui(x, y, int(rs.randint(8, 14) * B), "#c9653c", "#8a3f2c", "#f0a05c")
    elif k == "nuinho":
        nui(x, y, int(rs.randint(5, 8) * B), "#8a9270", "#5f6a52", "#c9cf9c")
    elif k == "thong":
        cay(x, y, "#7ea2a8", "#4c6f7c", int(rs.randint(5, 8) * B))
    elif k == "truc":
        cay(x, y, "#5f9a4e", "#38683a", int(rs.randint(6, 9) * B))
    elif k == "tron":
        tron(x, y, "#a9c86a" if rs.rand() < 0.5 else "#8cb45a", "#476f3e")
    else:
        con_cat(x, y, int(rs.randint(5, 9) * B))
for x, y, i, d in duong:
    nuoc = not dat_[int(y), int(x)]
    if i % 4 < 2:
        cham(x, y, "#fff2c8" if nuoc else "#7a2f1c", 1 + K, 1 if nuoc else 1 + K)
# sóng, thuyền, hoa gió
for _ in range(330 * K * K):
    x, y = rs.randint(8, W - 14), rs.randint(6, H - 6)
    if dat[y - 2 : y + 3, x - 3 : x + 9].min() > 1.34:
        w = rs.randint(3, 7)
        cham(x, y, "#7fb3b4", w)
        cham(x + 1, y + 1, "#2a4f5c", w)
for x, y in ((366 * K, 214 * K), (392 * K, 330 * K), (358 * K, 96 * K), (704 * K, 226 * K)):
    for i in range(9):
        cham(x - 4 + i, y + (1 if 1 < i < 7 else 0), "#5a3524", 1, 2)
    for i in range(8):
        cham(x, y - 8 + i, "#f0e2c0", max(1, i // 2 + 1))
    cham(x - 7, y + 3, "#bfe0d8", 14)
cx, cy = 396 * K, 408 * K
for i in range(8):
    q, L = i * math.pi / 4, 20 if i % 2 == 0 else 11
    for j in range(L):
        w = (1 - j / L) * 2.4
        for s in np.arange(-w, w + 0.5, 0.5):
            cham(cx + math.cos(q) * j - math.sin(q) * s, cy + math.sin(q) * j + math.cos(q) * s, "#f2dfae" if s < 0 else "#8a5a34")


def giay(a, x0, y0, ten):
    """Phủ giấy cũ: ngả vàng, sờn mép, vết ố, nếp gấp; cắt một khung 720 x 440 từ (x0, y0) rồi ghi ra file."""
    c = lambda m: m[y0 : y0 + 440, x0 : x0 + 720]
    a = c(a) * 0.86 + hx("#e2c48c") * 0.14
    a *= (0.93 + 0.14 * c(on(3, 9)))[..., None]
    v, u = np.mgrid[0:440, 0:720].astype(float)
    mep = np.minimum.reduce([u, 719 - u, v, 439 - v]) + (c(N3) - 0.5) * 26
    k = np.clip(1 - mep / 30, 0, 1)[..., None]
    a = a * (1 - k * 0.75) + hx("#7a5230") * k * 0.75
    o = np.clip((c(nhieu(200)) - 0.62) * 6, 0, 1)[..., None]
    a = a * (1 - o * 0.16) + hx("#8a5c30") * o * 0.16
    for x in (240, 480):
        a[:, x] = np.minimum(255, a[:, x] * 1.12)
        a[:, x + 1] *= 0.86
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(144, dither=Image.Dither.NONE)
    out = os.path.join(KHO, "public", "assets", "hinh", ten)
    print(ten, im.size, luu_webp(im, out))


if K == 1:
    giay(a, 0, 0, "the-gioi.webp")
else:
    for r, x0, y0 in re.findall(r"(\w+): \[(\d+), (\d+)\], // góc", t):
        giay(a, int(x0) * K, int(y0) * K, f"the-gioi-{r}.webp")
