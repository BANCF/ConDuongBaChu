"""Vẽ tranh bản đồ thế giới (T24, T35, docs/40, docs/42, docs/45): bốn đại lục quanh Hiểm Địa Tứ Lục, giấy cũ, đường mòn nối các khu. Toàn bộ vẽ bằng thuật toán.

  python cong-cu/hinh/ve_the_gioi.py            # ghi public/assets/hinh/the-gioi.webp và năm tranh the-gioi-<vùng>.webp

Tranh lớn vẽ một lượt ở cỡ 900 x 550. Tranh bốn đại lục và Hiểm Địa Tứ Lục cắt từ lượt vẽ cỡ gấp đôi (tham số K = 2), mỗi tranh một khung 720 x 440, nên nét hơn tranh lớn.
Hướng đúng theo truyện: bắc Băng Thiên, tây U Nguyên, đông Hoàng Sa, nam Hải Châu.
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
W, H = 900 * K, 550 * K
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
    tuyet=[(390, 146, 92, 62), (476, 118, 96, 66), (552, 104, 62, 48), (438, 190, 60, 28), (404, 66, 72, 34), (484, 58, 52, 30), (574, 52, 48, 28)],
    truc=[(84, 287, 60, 48), (160, 295, 92, 60), (252, 303, 78, 52), (206, 235, 56, 34), (86, 341, 50, 30), (154, 359, 62, 24), (224, 349, 52, 28), (312, 347, 42, 28), (322, 285, 30, 32)],
    viem=[(644, 249, 72, 42), (730, 277, 104, 54), (830, 279, 62, 46), (690, 333, 62, 26), (606, 301, 44, 32), (650, 341, 56, 26), (752, 329, 50, 26), (780, 349, 60, 24), (848, 347, 46, 24)],
    dao=[(354, 412, 42, 27), (428, 454, 42, 24), (500, 408, 40, 25), (566, 456, 36, 24), (492, 500, 34, 18), (396, 386, 12, 8), (466, 432, 10, 7), (538, 494, 12, 7), (604, 416, 10, 7), (530, 378, 9, 6), (388, 482, 11, 7), (404, 360, 42, 21), (470, 366, 32, 16), (552, 362, 38, 19), (600, 398, 24, 14), (608, 502, 22, 14), (550, 410, 15, 9)],
    hiem=[(456, 276, 74, 34), (408, 270, 40, 26), (506, 282, 40, 24), (450, 252, 52, 22), (470, 300, 54, 18)],
)
MAU = dict(
    tuyet=["#9db7c8", "#bfd3de", "#dfeaf0", "#f6fafb"], truc=["#4c6b40", "#5f8249", "#7b9b56", "#9bb56a"],
    viem=["#a8703f", "#c48d51", "#d9ab6a", "#ecc98a"], dao=["#5e8a55", "#7ba463", "#a9bd77", "#e2d09a"],
    hiem=["#3d3640", "#544850", "#6d5c5c", "#8a7568"],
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
    f[r] = v + (N1 - 0.5) * (0.5 if r in ("dao", "hiem") else 0.95) + (N3 - 0.5) * 0.5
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


def cay_kho(x, y, cao):
    """Cây chết ở Hiểm Địa: thân cong, hai cành trụi."""
    for i in range(cao):
        cham(x + math.sin(i * 0.5), y - i, "#2a2028")
    for i in range(cao // 2):
        cham(x + i, y - cao * 0.55 - i * 0.7, "#2a2028")
        cham(x - i, y - cao * 0.35 - i * 0.8, "#4a3a42")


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
       ("bt_dinh", "bt_vuc"), ("un_hoa", "un_mo"), ("hs_lau", "hs_nguc"), ("hc_long", "hc_uyen"),
       ("tl_tram", "tl_lam", "tl_cot", "tl_dam", "tl_dai")]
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
for r, n in (("tuyet", int(170 * K * K / B**1.4)), ("truc", int(260 * K * K / B**1.4)), ("viem", int(120 * K * K / B**1.4)), ("dao", int(80 * K * K / B**1.4)), ("hiem", int(70 * K * K / B**1.4))):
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
        elif r == "hiem":
            u = (x, y, "nuiden", 12) if q < 0.5 else (x, y, "kho", 7)
        else:
            u = (x, y, "tron", 6) if q < 0.7 else (x, y, "nuinho", 9)
        vat.append((*u[:3], u[3] * B))
        k += 1
for x, y, k, _ in sorted(vat, key=lambda u: u[1]):
    if k == "nui":
        nui(x, y, int(rs.randint(9, 15) * B), "#a9bccb", "#6f879d", "#ffffff")
    elif k == "nuido":
        nui(x, y, int(rs.randint(8, 14) * B), "#c9653c", "#8a3f2c", "#f0a05c")
    elif k == "nuiden":
        nui(x, y, int(rs.randint(10, 18) * B), "#6a5a64", "#3a3040", "#a5485a" if rs.rand() < 0.3 else "#9a8a8a")
    elif k == "kho":
        cay_kho(x, y, int(rs.randint(6, 10) * B))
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
for x, y in ((236 * K, 118 * K), (672 * K, 440 * K), (660 * K, 158 * K), (226 * K, 432 * K), (300 * K, 238 * K)):
    for i in range(9):
        cham(x - 4 + i, y + (1 if 1 < i < 7 else 0), "#5a3524", 1, 2)
    for i in range(8):
        cham(x, y - 8 + i, "#f0e2c0", max(1, i // 2 + 1))
    cham(x - 7, y + 3, "#bfe0d8", 14)
# Thượng Không Phù Châu (T49): chòm mây có ba đảo nhỏ, đổ bóng xuống biển
if K == 1:
    mx, my = 760, 112
    for lop, (dx, dy, mau) in enumerate(((6, 26, None), (0, 0, "#8fb4cc"), (0, -4, "#bcd8e6"), (0, -8, "#e8f3f8"))):
        v = np.full((H, W), 9.0)
        for ox, oy, rx, ry in ((0, 6, 62, 17), (-52, 12, 34, 11), (54, 10, 36, 12), (-22, -4, 32, 14), (24, -6, 36, 15), (-80, 18, 18, 6), (84, 17, 20, 6)):
            v = np.minimum(v, np.hypot((xx - mx - ox - dx) / rx, (yy - my - oy - dy) / ry))
        m = v + (N2 - 0.5) * 0.7 + (N3 - 0.5) * 0.5 < (1 if lop < 2 else 0.86 if lop == 2 else 0.66)
        a[m] = a[m] * 0.72 if mau is None else hx(mau)
    for ox, oy, rx, cao, dat_, da_ in ((-40, -14, 19, 20, "#7fae5c", "#6d5a54"), (4, -26, 23, 26, "#d9ddc6", "#8d9bab"), (46, -16, 18, 22, "#5a5a86", "#2c2c44")):
        for i in range(cao):
            w = rx * (1 - i / cao) ** 0.7 * (0.9 + 0.2 * rs.rand())
            for s in range(-int(w), int(w) + 1):
                cham(mx + ox + s, my + oy + i, da_ if s % 5 else "#1e1e2c")
        for s in range(-rx, rx + 1):
            h = int(5 * math.sqrt(max(0, 1 - (s / rx) ** 2)))
            for i in range(-h, h):
                cham(mx + ox + s, my + oy + i, dat_)
            cham(mx + ox + s, my + oy + h, "#2b2430")
cx, cy = 100 * K, 470 * K
for i in range(8):
    q, L = i * math.pi / 4, 20 if i % 2 == 0 else 11
    for j in range(L):
        w = (1 - j / L) * 2.4
        for s in np.arange(-w, w + 0.5, 0.5):
            cham(cx + math.cos(q) * j - math.sin(q) * s, cy + math.sin(q) * j + math.cos(q) * s, "#f2dfae" if s < 0 else "#8a5a34")


def giay(a, x0, y0, ten, w=720, h=440):
    """Phủ giấy cũ: ngả vàng, sờn mép, vết ố, nếp gấp; cắt một khung w x h từ (x0, y0) rồi ghi ra file."""
    c = lambda m: m[y0 : y0 + h, x0 : x0 + w]
    a = c(a) * 0.86 + hx("#e2c48c") * 0.14
    a *= (0.93 + 0.14 * c(on(3, 9)))[..., None]
    v, u = np.mgrid[0:h, 0:w].astype(float)
    mep = np.minimum.reduce([u, w - 1 - u, v, h - 1 - v]) + (c(N3) - 0.5) * 26
    k = np.clip(1 - mep / 30, 0, 1)[..., None]
    a = a * (1 - k * 0.75) + hx("#7a5230") * k * 0.75
    o = np.clip((c(nhieu(200)) - 0.62) * 6, 0, 1)[..., None]
    a = a * (1 - o * 0.16) + hx("#8a5c30") * o * 0.16
    for x in (w // 3, w * 2 // 3):
        a[:, x] = np.minimum(255, a[:, x] * 1.12)
        a[:, x + 1] *= 0.86
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(144, dither=Image.Dither.NONE)
    out = os.path.join(KHO, "public", "assets", "hinh", ten)
    print(ten, im.size, luu_webp(im, out))


if K == 1:
    giay(a, 0, 0, "the-gioi.webp", W, H)
else:
    for r, x0, y0 in re.findall(r"(\w+): \[(\d+), (\d+)\], // khung", t):
        giay(a, int(x0) * K, int(y0) * K, f"the-gioi-{r}.webp")
