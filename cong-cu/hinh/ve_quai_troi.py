"""Yêu thú của Thượng Không Phù Châu (T49, docs/54), dự án tự vẽ: linh dương sừng mây, diều thành yêu, sứa mây, chim sét, khôi lỗi ngọc, bướm sao và con man xà sét.

Mỗi loài sáu khung như quái cũ: đứng, nhún, lấy đà, ra đòn, trúng đòn, gục. Tọa độ tính theo ô 64x64; con chúa vùng vẽ lại ở cỡ lớn (z) chứ không phóng to ảnh nhỏ.
dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/quai-troi.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_vat import Ve

MUC = (20, 16, 30, 255)
MAY = ["#7c93bc", "#a9c0dc", "#d3e2f0", "#f4faff", "#ffffff"]
NGOC = ["#4c6c78", "#7ea6a8", "#b4d4cc", "#e2f2e8", "#ffffff"]
VANG = ["#6e3a12", "#b8741c", "#f0b63c", "#ffe690"]
TRE = ["#4a2e18", "#80552a", "#b98a4a", "#e6c280"]
GIAY = ["#a85a4c", "#dc9a78", "#f4d6ac", "#fff2d8"]
SON = ["#4c0f1e", "#8e1f2c", "#cf3a3a", "#f5785a"]
CHAM = ["#141a3c", "#26356c", "#3e5aa4", "#6c92d8"]
SET = ["#5a3cc8", "#8f7cff", "#d6ccff", "#ffffff"]
DEM = ["#120f2a", "#241d4c", "#3b3176", "#5f52a8", "#9184d8"]
SAO = ["#b87a24", "#ffd060", "#fff2b0", "#ffffff"]


class V(Ve):
    """Khung Ve đổi sang đơn vị ô 64: z là số điểm ảnh mỗi đơn vị."""

    def __init__(s, z=1.0, w=64, h=64):
        super().__init__(round(w * z), round(h * z))
        s.z = z
        s.xx, s.yy = (s.xx + 0.5) / z - 0.5, (s.yy + 0.5) / z - 0.5

    def net(s, x0, y0, x1, y1, w):
        return super().net(x0, y0, x1, y1, max(w, 0.62 / s.z))

    def bau(s, cx, cy, rx, ry, mau, sang=0.62, doc=0.34, ngang=0.16):
        """Khối tròn: sáng phía trên bên trái."""
        u, w = (s.xx - cx) / rx, (s.yy - cy) / ry
        m = u * u + w * w < 1
        s.to(m, mau, sang - u * ngang - w * doc + (s.n - 0.5) * 0.12)
        return m

    def ong(s, pts, w0, w1, mau, sang=0.62, n=22):
        """Ống uốn qua các điểm, thuôn từ w0 tới w1."""
        P = uon(pts, n)
        for i in range(len(P) - 1):
            t = i / (len(P) - 1)
            (x0, y0), (x1, y1) = P[i], P[i + 1]
            w = w0 + (w1 - w0) * t
            L = math.hypot(x1 - x0, y1 - y0) + 1e-6
            nx, ny = -(y1 - y0) / L, (x1 - x0) / L
            if nx + ny > 0:
                nx, ny = -nx, -ny
            m = s.net(x0, y0, x1, y1, w)
            s.to(m, mau, sang + ((s.xx - x0) * nx + (s.yy - y0) * ny) / (w * 2.6))
        return P

    def vet(s, pts, w0, w1, mau, n=22):
        """Nét mảnh một màu theo đường uốn."""
        P = uon(pts, n)
        c = tuple(bytes.fromhex(mau[1:])) + (255,)
        for i in range(len(P) - 1):
            t = i / (len(P) - 1)
            s.a[s.net(*P[i], *P[i + 1], w0 + (w1 - w0) * t)] = c

    def cham(s, x, y, r, mau):
        s.a[np.hypot(s.xx - x, s.yy - y) < max(r, 0.6 / s.z)] = tuple(bytes.fromhex(mau[1:])) + (255,)

    def vien(s, mau=MUC):
        return super().vien(mau)


def uon(pts, n=22):
    """Đường cong mượt qua các điểm (Catmull-Rom)."""
    if len(pts) < 3:
        return pts
    P = [pts[0], *pts, pts[-1]]
    out = []
    k = max(2, n // (len(pts) - 1))
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1 : i + 3]
        for j in range(k):
            t = j / k
            out.append(tuple(0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t**3) for q in (0, 1)))
    return [*out, pts[-1]]


def chong(*vs):
    im = vs[0].anh() if isinstance(vs[0], Ve) else vs[0].copy()
    for v in vs[1:]:
        im.alpha_composite(v.anh() if isinstance(v, Ve) else v)
    return im


def guc(im, goc, dy=0):
    """Khung gục: xoay thân rồi đặt sát đất."""
    q = im.rotate(goc, Image.NEAREST, expand=False)
    b = q.getbbox()
    o = Image.new("RGBA", im.size)
    o.paste(q, (0, im.height - 3 - b[3] + dy))
    return o


# ---------------------------------------------------------------- linh dương sừng mây
def duong(k, z=1.0):
    # k: 0 đứng, 1 nhún, 2 cúi đầu lấy đà, 3 húc, 4 trúng đòn
    b = {0: 0, 1: 1.2, 2: 2.2, 3: -3, 4: 1}[k]
    hx, hy = {0: (46, 25), 1: (46, 26.4), 2: (45, 37), 3: (52, 31), 4: (42, 22)}[k]
    chan = {0: ((19, 18), (25, 26), (37, 37), (43, 44)), 1: ((19, 17), (25, 26), (37, 38), (43, 43)), 2: ((18, 13), (24, 20), (37, 41), (43, 47)), 3: ((18, 7), (22, 12), (42, 53), (45, 58)), 4: ((19, 20), (25, 28), (37, 34), (43, 40))}[k]
    dat = 46 if k == 3 else 59
    sau, truoc = V(z), V(z)
    for i, (x0, x1) in enumerate(chan):  # chân: hai chiếc trong tối hơn
        v = sau if i in (0, 3) else truoc
        yd = dat + (4 if k == 3 and i > 1 else 0)
        gx, gy = (x0 + x1) / 2 + (1.5 if i < 2 else -0.8), (46 + b + yd) / 2 + 1
        v.ong([(x0, 43 + b), (gx, gy), (x1, yd - 2)], 2.7, 1.5, ["#4a5476", "#6f7ea4", "#9fb0cc", "#d0dcec"], 0.42 if i in (0, 3) else 0.62, 12)
        v.to(v.net(x1, yd - 1.6, x1 + 0.8, yd, 1.7), ["#2a3050", "#465078", "#6c7aa4"], 0.6)
    sau.vien()
    truoc.vien()
    than = V(z)
    # thân là một cụm mây: nhiều khối tròn chồng nhau, chóp sáng
    for x, y, r in ((17, 40, 7), (22, 45, 7.4), (31, 47, 7.4), (39, 44, 7), (15, 34, 6), (21, 32, 7.2), (29, 30.5, 7.6), (37, 32.5, 7.4), (42, 38, 6.4), (28, 39, 9.5)):
        than.bau(x, y + b, r, r * 0.86, MAY, 0.60 - (y - 38) * 0.012, 0.42)
    for x, y, r in ((20, 34, 4), (30, 33, 4.6), (37, 38, 4), (25, 42, 4.4)):  # xoáy lông
        P = [(x + math.cos(a) * r * (1 - a / 9), y + b + math.sin(a) * r * 0.8 * (1 - a / 9)) for a in np.linspace(3.4, 8.2, 12)]
        than.vet(P, 0.62, 0.5, "#92aad0", 14)
    than.ong([(12, 35 + b), (8, 31 + b), (7, 26 + b)], 3.4, 1.4, MAY, 0.7, 10)  # đuôi mây
    than.vien()
    dau = V(z)
    dau.ong([(39, 35 + b), ((39 + hx) / 2 + 0.5, (33 + b + hy) / 2 + 1), (hx - 1, hy + 2)], 5.2, 3.6, MAY, 0.66, 12)  # cổ
    ng = {0: 0.42, 1: 0.45, 2: 1.05, 3: 0.72, 4: -0.1}[k]
    mx, my = hx + math.cos(ng) * 9, hy + math.sin(ng) * 9
    MAT = ["#8c7a8c", "#c4b0b4", "#ecdcd8", "#fff6ee"]
    dau.ong([(hx, hy), ((hx + mx) / 2, (hy + my) / 2), (mx, my)], 4.4, 2.3, MAT, 0.66, 10)
    dau.ong([(hx - 2, hy + 1), (hx - 6, hy + 3), (hx - 8, hy + 6)], 1.9, 0.8, MAT, 0.5, 8)  # tai
    dau.ong([(mx - 2.4, my + 1.6), (mx - 4, my + 5), (mx - 6.4, my + 8)], 1.6, 0.5, MAY, 0.8, 8)  # râu
    dau.vien()
    dau.cham(mx + 0.4, my - 0.4, 0.8, "#5a3a48")
    ex, ey = hx + math.cos(ng) * 2.6 - math.sin(ng) * -1.6, hy + math.sin(ng) * 2.6 - math.cos(ng) * 1.6
    dau.cham(ex, ey, 1.25, "#1c1a34")
    dau.cham(ex + 0.3, ey - 0.3, 0.7, "#52e0ff" if k != 4 else "#ffffff")
    sung = V(z)  # sừng cuộn hình mây, có đốt
    for lech, sang in ((-2.6, 0.42), (0, 0.72)):
        P = []
        for a in np.linspace(-0.4, 5.0, 26):
            r = 9.2 * (1 - a / 6.6)
            P.append((hx - 4.2 + lech + math.cos(-1.9 - a + ng * 0.6) * r * 0.98, hy - 5.6 - lech * 0.3 + math.sin(-1.9 - a + ng * 0.6) * r * 0.86))
        P = [(hx + 0.6 + lech, hy - 3.4), *P]
        w = V(z)
        for i in range(len(P) - 1):
            t = i / (len(P) - 1)
            w.to(w.net(*P[i], *P[i + 1], 2.3 - 1.5 * t), ["#1c5a8c", "#3aa0cc", "#8fe0f0", "#f0ffff"], sang + (0.16 if i % 3 else -0.22) - t * 0.05)
        w.vien()
        sung = Image.alpha_composite(sung.anh() if isinstance(sung, Ve) else sung, w.anh())
    return chong(sau, than, truoc, dau, sung)


# ---------------------------------------------------------------- diều đứt dây thành yêu
def dieu(k, z=1.0, chua=False):
    """Diều hình én bằng giấy, khung tre, mặt vẽ, dây đứt thòng xuống. Chúa vùng thêm dải lụa, mào và hai cánh phụ."""
    ph = {0: 0.0, 1: 1.7, 2: 0.9, 3: 2.7, 4: 3.6}[k]
    cx, cy = 32, 22 if not chua else 24
    nang = {0: 0, 1: -2.6, 2: -9, 3: 5, 4: 6}[k]  # đầu cánh nhấc hay hạ
    bay = V(z)  # dải lụa mảnh thả từ mép dưới và đầu cánh
    neo = [(-26, -4, SON), (26, -4, SON), (-14, 5, CHAM), (14, 5, CHAM)] + ([(-20, 1, GIAY), (20, 1, GIAY), (-8, 8, SON), (8, 8, SON), (-3, 10, GIAY), (3, 10, GIAY)] if chua else [])
    for i, (x0, y0, mau) in enumerate(neo):
        dai = (24 if abs(x0) > 18 else 26) if not chua else 25 - (i % 3) * 3
        P = [(cx + x0 * (1 - j * 0.02) + math.sin(ph + j * 1.05 + i * 1.4) * (0.4 + j * 0.62), cy + y0 + nang * abs(x0) / 26 + j * dai / 6) for j in range(7)]
        P = [(min(62, max(2, x)), min(61, y)) for x, y in P]
        bay.ong(P, 1.15, 0.7, mau, 0.66, 24)
    P = [(cx + math.sin(ph + j * 0.8) * j * 0.7, cy + 8 + j * 4.6) for j in range(7)]  # dây diều đứt
    bay.vien()
    bay.vet(P, 0.5, 0.45, "#f4ecd0", 24)
    v = V(z)
    # đuôi én: hai mảnh giấy nhọn xòe chữ V
    for s in (-1, 1):
        D = [(cx + s * 0.4, cy + 4), (cx + s * 5.4, cy + 5), (cx + s * 11, cy + 22 - nang * 0.2), (cx + s * 8.6, cy + 25 - nang * 0.2), (cx + s * 1.4, cy + 12)]
        m = v.da_giac(D)
        v.to(m, CHAM, 0.62 - (v.yy - cy - 12) / 60)
        v.to(m & (np.abs((v.yy - cy) - 15.5) < 1.1), VANG, 0.7)
        v.to(m & (np.abs((v.yy - cy) - 19.2) < 0.9), SON, 0.72)
        v.to(v.net(cx + s * 1.4, cy + 6, cx + s * 9.8, cy + 23.4 - nang * 0.2, 0.6), TRE, 0.7)
    if chua:
        for s in (-1, 1):  # cánh phụ phía dưới
            m = v.da_giac([(cx + s * 3, cy), (cx + s * 16, cy + 6 + nang * 0.4), (cx + s * 21, cy + 14 + nang * 0.6), (cx + s * 13, cy + 13), (cx + s * 4, cy + 9)])
            v.to(m, SON, 0.76 - (v.yy - cy) / 40)
            v.to(m & (np.hypot(v.xx - cx - s * 14, v.yy - cy - 9.4 - nang * 0.4) < 1.8), VANG, 0.8)
            v.to(v.net(cx + s * 3, cy + 2, cx + s * 21, cy + 14 + nang * 0.6, 0.6) & m, TRE, 0.6)
    for s in (-1, 1):
        T = [(cx, cy - 9), (cx + s * 9, cy - 13 + nang * 0.3), (cx + s * 21, cy - 14 + nang), (cx + s * 30, cy - 9 + nang * 1.15), (cx + s * 27.4, cy - 4 + nang), (cx + s * 23, cy - 3.6 + nang * 0.8), (cx + s * 20, cy + 0.6 + nang * 0.7), (cx + s * 15.6, cy + 0.8 + nang * 0.5), (cx + s * 12.4, cy + 5 + nang * 0.3), (cx + s * 7.6, cy + 4.6), (cx, cy + 9)]
        m = v.da_giac(T)
        v.to(m, GIAY, 0.80 - np.abs(v.xx - cx) / 80 + (v.n - 0.5) * 0.24)
        gx, gy = cx + s * 9, cy - 5 + nang * 0.4
        d = np.hypot(v.xx - gx, (v.yy - gy) * 1.1)
        v.to(m & (d > 11.6) & (d < 13.4), CHAM, 0.66)
        v.to(m & (d > 14.6), SON, 0.76 - (d - 14) / 34)
        o = np.hypot(v.xx - cx - s * 13.6, v.yy - (cy - 6.4 + nang * 0.5))
        v.to(m & (o < 4.0), CHAM, 0.72)
        v.to(m & (o < 2.7), VANG, 0.82)
        v.to(m & (o < 1.3), SON, 0.4)
        for a, b in ((T[0], T[1]), (T[1], T[2]), (T[2], T[3])):  # nẹp tre
            v.to(v.net(*a, *b, 0.95), TRE, 0.8)
        v.to(v.net(cx, cy - 3, *T[3], 0.55) & m, TRE, 0.55)
        v.to(v.net(cx + s * 7, cy - 12, cx + s * 11, cy + 5 + nang * 0.3, 0.5) & m, TRE, 0.55)
        for x, y, r in ((22.6, -8.4, 2.3), (17.4, -2.2, 1.4)) if s > 0 else ((19.4, -5.4, 2.0), (25.4, -9.6, 1.3)):  # giấy rách
            q = m & (np.hypot(v.xx - cx - s * x, (v.yy - cy - y - nang * 0.8) * 1.3) < r + v.n)
            v.a[q] = 0
            v.to(q & v.net(cx, cy - 3, *T[3], 0.55), TRE, 0.5)
    m = v.da_giac([(cx - 4.4, cy - 4), (cx + 4.4, cy - 4), (cx + 4, cy + 5), (cx, cy + 10), (cx - 4, cy + 5)])
    v.to(m, CHAM, 0.7 - (v.xx - cx) / 22 - (v.yy - cy) / 60)
    for j in range(3):
        v.to(m & (np.abs(v.yy - cy - 0.6 - j * 3 + np.abs(v.xx - cx) * 0.5) < 0.6), VANG, 0.66)
    v.vien()
    dau = V(z)
    hy = cy - 9
    m = dau.da_giac([(cx - 5.6, hy - 6), (cx, hy - 8.4), (cx + 5.6, hy - 6), (cx + 7.4, hy), (cx + 4.6, hy + 5.4), (cx, hy + 7.6), (cx - 4.6, hy + 5.4), (cx - 7.4, hy)])
    dau.to(m, GIAY, 0.86 - (dau.xx - cx) / 40 - (dau.yy - hy) / 40)
    dau.to(m & (dau.yy < hy - 3.2 + np.abs(dau.xx - cx) * 0.3), SON, 0.7)
    for s in (-1, 1):
        dau.to(m & (np.hypot(dau.xx - cx - s * 5.6, dau.yy - hy - 3) < 1.9), SON, 0.8)
    dau.vien()
    for s in (-1, 1):  # mắt vẽ, lửa xanh
        x, y = cx + s * 3.1, hy + 0.2
        dau.to(np.hypot((dau.xx - x) * 0.85, dau.yy - y) < 2.5, ["#1a1030", "#2c1c48"], 0.4)
        dau.cham(x, y, 1.5, "#58f0e0" if k != 4 else "#ffffff")
        dau.cham(x - 0.4, y - 0.5, 0.7, "#f0ffff")
    if k in (2, 3):
        dau.to(dau.da_giac([(cx - 2.6, hy + 3.4), (cx + 2.6, hy + 3.4), (cx, hy + 6.8)]), ["#3a0a18", "#7c1a28"], 0.4)
    else:
        dau.to(dau.da_giac([(cx - 1.5, hy + 2.6), (cx + 1.5, hy + 2.6), (cx, hy + 6)]), VANG, 0.7)
    if chua:
        mu = V(z)
        for s in (-1, 1):
            mu.ong([(cx + s * 3.4, hy - 6), (cx + s * 7, hy - 9), (cx + s * 7.4, hy - 12.4)], 1.5, 0.6, VANG, 0.74, 10)
        mu.to(mu.da_giac([(cx - 3.4, hy - 6.4), (cx, hy - 12.6), (cx + 3.4, hy - 6.4)]), SON, 0.74)
        mu.bau(cx, hy - 7.6, 1.9, 1.9, ["#1c5a8c", "#3aa0cc", "#8fe0f0", "#f0ffff"], 0.7)
        mu.vien()
        im = chong(bay, v, dau, mu)
    else:
        im = chong(bay, v, dau)
    return im.rotate({3: -14, 4: 16}.get(k, 0), Image.NEAREST) if k in (3, 4) else im


# ---------------------------------------------------------------- sứa mây, bụng có đèn
def sua(k, z=1.0):
    cx, cy = 32, {0: 24, 1: 22.5, 2: 27, 3: 20, 4: 25}[k]
    rx, ry = {0: (15.5, 13), 1: (14.4, 14), 2: (18, 10.4), 3: (12.6, 16), 4: (16.4, 12)}[k]
    TIM = ["#5a4a9c", "#8a7ccc", "#c0b4f0", "#f0ecff"]
    XANH = ["#3a78a8", "#6cb4d4", "#b0e4f0", "#f0ffff"]
    tua = V(z)
    for i in range(8):  # xúc tu
        u = (i / 7 - 0.5) * 2
        dai = (27 if k != 2 else 18) - abs(u) * 6 + (4 if k == 3 else 0)
        xo = {2: 1.5, 3: 0.45, 4: 1.7}.get(k, 1.0)
        P = [(cx + u * (rx - 4) + math.sin(j * 1.0 + i * 1.7 + k * 1.4) * (0.4 + j * 0.42) + u * j * 0.8 * xo, cy + ry * 0.35 + j * dai / 6) for j in range(7)]
        tua.ong(P, 1.6 if i % 2 else 2.2, 0.62, TIM if i % 2 else XANH, 0.6, 24)
        if i % 2 == 0:
            tua.cham(*P[-1], 1.2, "#ffe690")
    tua.vien((52, 48, 104, 255))
    mu = V(z)
    u, w = (mu.xx - cx) / rx, (mu.yy - cy) / ry
    vay = 0.34 + 0.09 * np.sin(mu.xx * 1.15 + k)
    m = (u * u + w * w < 1) & (w < vay)
    mu.to(m, XANH, 0.72 - w * 0.36 - u * 0.2 + (mu.n - 0.5) * 0.1)
    # đèn trong bụng: đốm sáng tròn có nan như đèn lồng
    ly = cy - ry * 0.22
    d = np.hypot(mu.xx - cx, (mu.yy - ly) * 1.05)
    mu.to(m & (d < 8.4), ["#6cb4d4", "#b8e0cc", "#ffe690"], 1.05 - d / 9.4)
    mu.to(m & (d < 4.6), VANG, 1.12 - d / 9)
    mu.to(m & (d < 2.6), ["#fff6cc", "#ffffff"], 0.8)
    mu.to(m & (d < 4.9) & ((np.abs(np.abs(mu.xx - cx) - 2.5 * np.sqrt(np.clip(1 - ((mu.yy - ly) / 4.9) ** 2, 0, 1))) < 0.4) | (np.abs(d - 4.6) < 0.45)), ["#b8741c", "#b8741c"], 0.5)
    for s in (-1, 1):  # gân
        q = m & (np.abs(u - s * (0.74 - 0.35 * np.clip(-w, 0, 1))) < 0.045)
        mu.to(q, TIM, 0.6)
    mu.to(m & (w > vay - 0.17), TIM, 0.78 - u * 0.2)
    b = m & (np.hypot((u + 0.46) * 1.0, (w + 0.52) * 1.5) < 0.2)
    mu.to(b, ["#ffffff", "#ffffff"], 1)
    mu.vien((52, 48, 104, 255))
    if k in (2, 3):  # tia điện quanh vành
        for a in (0.3, 1.3, 2.2, 2.9):
            x, y = cx + math.cos(a) * (rx + 2), cy - math.sin(a) * (ry + 2)
            mu.vet([(x, y), (x + math.cos(a) * 3 + 1.4, y - 2), (x + math.cos(a) * 5, y - 4.4)], 0.7, 0.5, "#fff2b0", 6)
    a = mu.anh()
    q = np.array(a)
    q[..., 3] = np.where(q[..., 3] > 0, 236, 0)
    return chong(tua, Image.fromarray(q))


# ---------------------------------------------------------------- chim sét
def _long(v, x, y, a, dai, r, mau, sang):
    c, s = math.cos(a), math.sin(a)
    u = ((v.xx - x) * c + (v.yy - y) * s) / dai
    t = -(v.xx - x) * s + (v.yy - y) * c
    m = (u > 0) & (u < 1) & (np.abs(t) < r * np.sqrt(np.clip(1 - np.abs(u * 1.5 - 0.6) ** 2.4 * 0.9, 0.02, 1)))
    v.to(m, mau, sang - u * 0.3 - t / (r * 5))
    v.to(m & (u > 0.76), SET, 0.52 + (u - 0.76) * 1.6)
    p = np.pad(m, 1)
    v.a[m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = (24, 20, 58, 255)
    return m


def loi_dieu(k, z=1.0):
    cx, cy = 32, {0: 32, 1: 31, 2: 28, 3: 35, 4: 33}[k]
    g = {0: -0.34, 1: -0.10, 2: -0.98, 3: 0.42, 4: 0.2}[k]  # góc cánh: âm là giơ lên
    XAM = ["#1a1c44", "#2c3270", "#4a55a4", "#7f8cd4", "#c0c8f4"]
    v = V(z)
    for i in range(5):  # đuôi hình tia chớp
        u = (i - 2) / 2
        a = math.pi / 2 + u * 0.55
        _long(v, cx + u * 3, cy + 9, a, 19 - abs(u) * 4, 2.6, XAM, 0.7)
    for s in (-1, 1):
        ax, ay = cx + s * 6, cy - 3
        wx, wy = ax + s * math.cos(g) * 13, ay + math.sin(g) * 13
        for i in range(7):
            u = i / 6
            gx, gy = ax + (wx - ax) * (0.2 + 0.8 * u), ay + (wy - ay) * (0.2 + 0.8 * u)
            th = g + 1.42 - 1.34 * u
            _long(v, gx, gy, math.atan2(math.sin(th), s * math.cos(th)), 12.4 + 3.6 * u, 2.7, XAM, 0.62 + 0.1 * (i % 2))
        for i in range(5):
            u = i / 4
            gx, gy = ax + (wx - ax) * u, ay + (wy - ay) * u
            th = g + 1.3 - 1.05 * u
            _long(v, gx, gy, math.atan2(math.sin(th), s * math.cos(th)), 7.6 + 1.6 * u, 2.2, ["#2c3270", "#4a55a4", "#7f8cd4", "#c0c8f4"], 0.72)
        v.to(v.net(ax, ay, wx, wy, 1.8), ["#4a55a4", "#7f8cd4", "#dfe4ff"], 0.6)
    v.vien()
    t = V(z)
    for s in (-1, 1):  # chân
        x = cx + s * 3.4
        d = {2: -2, 3: 3}.get(k, 0)
        t.ong([(x, cy + 9), (x + s * 1.2, cy + 14 + d)], 1.2, 1.0, VANG, 0.6)
        for q in (-1.6, 0, 1.6):
            t.to(t.net(x + s * 1.2, cy + 14 + d, x + s * 1.2 + q, cy + 17 + d, 0.8), VANG, 0.5)
    t.bau(cx, cy + 2.5, 7.4, 10, XAM, 0.62)
    m = t.bau(cx, cy + 3, 4.6, 7.4, ["#4a55a4", "#7f8cd4", "#c0c8f4", "#f4f6ff"], 0.66)
    for j in range(4):
        t.to(m & (np.abs(t.yy - cy + 1.5 - j * 3 - np.abs(np.sin((t.xx - cx) * 1.4)) * 1.2) < 0.5), XAM, 0.42)
    hy = cy - 9.6
    for i, a in enumerate((-2.45, -2.0, -1.57, -1.14, -0.7)):  # mào dựng như tia chớp
        x, y = cx + math.cos(a) * 5, hy + math.sin(a) * 4.4
        n = 8.6 if i == 2 else 6.4
        t.to(t.da_giac([(x - 1.5, y + 0.8), (x + math.cos(a) * n * 0.5 + 0.9, y + math.sin(a) * n * 0.5), (x + math.cos(a) * n * 0.45 - 0.2, y + math.sin(a) * n * 0.42), (x + math.cos(a) * n, y + math.sin(a) * n), (x + 1.7, y + 0.6)]), ["#e08c1c", "#ffd050", "#fff2b0"], 0.7)
    t.bau(cx, hy, 6.2, 5.8, XAM, 0.7)
    for s in (-1, 1):
        t.to(np.hypot((t.xx - cx - s * 2.9) * 0.85, t.yy - hy + 0.3) < 2.1, ["#f4f6ff", "#ffffff"], 0.6)
    t.to(t.da_giac([(cx - 2.1, hy + 0.6), (cx + 2.1, hy + 0.6), (cx + 0.3, hy + 5.4), (cx - 0.3, hy + 5.4)]), VANG, 0.8 - (t.yy - hy) / 12)
    t.vien()
    for s in (-1, 1):
        t.cham(cx + s * 2.9, hy - 0.2, 1.1, "#ff5a3c" if k != 4 else "#ffffff")
        t.vet([(cx + s * 1.1, hy - 1.6), (cx + s * 4.8, hy - 3)], 0.7, 0.6, "#14122c")
    if k in (0, 1, 2, 3):  # tia sét nhỏ trên cánh
        for s in (-1, 1):
            x, y = cx + s * 17, cy - 3 + math.sin(g) * 14 + (k % 2) * 2
            t.vet([(x, y), (x + s * 2.4, y + 2.4), (x + s * 0.8, y + 3.4), (x + s * 3.6, y + 7)], 0.8, 0.5, "#fff6c0", 9)
    return chong(v, t)


# ---------------------------------------------------------------- khôi lỗi ngọc
def khoi_loi(k, z=1.0, chua=False):
    """Tượng ngọc canh điện: búi tóc cài trâm, giáp lá xếp, áo dài, dải lụa, cầm họa kích. Chúa vùng có vành ngọc bích sau lưng và mũ miện."""
    cx = {0: 30, 1: 30, 2: 28, 3: 34, 4: 28}[k]
    b = {0: 0, 1: 0.9, 2: 1.4, 3: 1.8, 4: 0.6}[k]
    if chua:
        b += 3
    XANH = ["#1c8ca8", "#4ce0e8", "#c8ffff"]
    LUA = ["#17485c", "#2a7c8c", "#5cc0bc", "#b8f0dc"]
    # họa kích: mũi nhọn, hai lưỡi trăng ngược nhau
    kich = V(z)
    (x0, y0), (x1, y1) = {0: ((48, 60), (48, 9)), 1: ((48, 60), (48, 10)), 2: ((18, 36), (55, 6)), 3: ((20, 24), (57, 52)), 4: ((49, 60), (54, 11))}[k]
    kich.to(kich.net(x0, y0, x1, y1, 1.05), ["#4a1c1c", "#84302c", "#c05a40"], 0.6)
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    px, py = -uy, ux
    D = lambda u, w: (x1 + ux * u + px * w, y1 + uy * u + py * w)
    LUOI = ["#3c7c8c", "#7cc4c4", "#d0f4ec", "#ffffff"]
    kich.to(kich.da_giac([D(-2, -1.5), D(1, -2.1), D(8.4, 0), D(1, 2.1), D(-2, 1.5)]), LUOI, 0.8)
    for s, r in ((1, 7.4), (-1, 5.8)):
        kich.to(kich.da_giac([D(2.6, s * (r - 1.6)), D(0.6, s * r), D(-3, s * (r + 0.4)), D(-6.8, s * r), D(-9, s * (r - 2)), D(-5.6, s * (r - 2.2)), D(-3, s * (r - 2.4)), D(-0.6, s * (r - 2.6))]), LUOI, 0.72)
        kich.to(kich.net(*D(-3, 0), *D(-3, s * (r - 2)), 0.7), VANG, 0.7)
    kich.to(kich.net(*D(-6, 0), *D(-1.4, 0), 1.6), VANG, 0.74)
    kich.ong([D(-6.4, 0), D(-9, -2.4), D(-13, -1.6)], 1.2, 0.5, SON, 0.66, 8)
    kich.vien()
    lua = V(z)  # dải lụa bay sau vai
    g = math.sin(k * 1.9) * 2
    for s in (-1, 1):
        lua.ong([(cx + s * 6, 22 + b), (cx + s * 15, 17 + b + g * s), (cx + s * 20, 26 + b - g), (cx + s * 24, 34 + b + g * s), (cx + s * 21, 44 + b)], 1.9, 0.8, LUA, 0.66, 26)
    lua.vien()
    v = V(z)
    # áo dài xòe tới đất, nếp dọc
    m = v.da_giac([(cx - 7, 36 + b), (cx + 7, 36 + b), (cx + 10.4, 50), (cx + 12.4, 60), (cx - 12.4, 60), (cx - 10.4, 50)])
    v.to(m, NGOC, 0.60 - (v.xx - cx) / 34 + np.sin((v.xx - cx) / (1 + (v.yy - 38) / 40) * 1.35) * 0.16 - (v.yy - 48) / 90)
    v.to(m & (v.yy > 57), LUA, 0.6 - (v.xx - cx) / 34)
    v.to(m & (np.abs(v.yy - 56.4) < 0.7), VANG, 0.72)
    # hai tà giáp trước và khố giữa
    for s in (-1, 1):
        q = v.da_giac([(cx + s * 2.6, 37 + b), (cx + s * 8.6, 37 + b), (cx + s * 10.4, 50 + b), (cx + s * 3.6, 52 + b)])
        v.to(q, NGOC, 0.78 - (v.yy - 44) / 50 - s * 0.08)
        v.to(q & ((np.floor((v.yy - b) / 2.6) % 2) == 0) & (np.abs((v.yy - b) % 2.6 - 1.3) < 0.62), NGOC, 0.28)
    q = v.da_giac([(cx - 2.6, 37 + b), (cx + 2.6, 37 + b), (cx + 2.2, 55), (cx, 57.4), (cx - 2.2, 55)])
    v.to(q, LUA, 0.72 - (v.yy - 44) / 50)
    v.to(q & (np.hypot(v.xx - cx, v.yy - 46 - b) < 1.7), VANG, 0.8)
    v.vien()
    t = V(z)
    m = t.da_giac([(cx - 6, 20 + b), (cx + 6, 20 + b), (cx + 10, 24 + b), (cx + 7.4, 37 + b), (cx - 7.4, 37 + b), (cx - 10, 24 + b)])
    t.to(m, NGOC, 0.76 - (t.xx - cx) / 30 - (t.yy - 28 - b) / 40)
    for y in range(5):  # giáp lá xếp
        w = m & (np.abs(t.yy - b - 25.4 - y * 2.7 - np.abs(np.sin((t.xx - cx) * 1.25)) * 0.9) < 0.42)
        t.to(w, NGOC, 0.22)
    t.to(m & (np.abs(t.xx - cx) < 1.1 + (24 - t.yy + b) * 0.35) & (t.yy < 27 + b), LUA, 0.6)  # cổ áo
    t.to(m & (np.abs(t.yy - 35.6 - b) < 1.5), VANG, 0.74 - (t.xx - cx) / 26)
    t.vien()
    for s in (-1, 1):  # kính hộ tâm hai bên
        t.to(np.hypot(t.xx - cx - s * 4.4, t.yy - 26.4 - b) < 2.5, VANG, 0.7)
        t.to(np.hypot(t.xx - cx - s * 4.4, t.yy - 26.4 - b) < 1.6, XANH, 0.8 - (t.yy - 26.4 - b) / 7)
    for P in ([(cx + 6.6, 22 + b), (cx + 5, 29.6 + b), (cx + 7.4, 31 + b), (cx + 4.4, 34.4 + b)], [(cx - 8.4, 25 + b), (cx - 6.6, 30 + b), (cx - 7.6, 32 + b), (cx - 5, 34 + b)]):  # vết nứt sáng
        t.vet(P, 0.6, 0.45, "#4ce0e8", 9)
    a = V(z)
    TAY = {0: ((12.6, 24.6, 16.4, 37), (46, 24.6, 47.6, 34)), 1: ((12.6, 25, 15.6, 38), (46, 25, 47.6, 35)), 2: ((12, 24, 25, 31), (42, 22, 44.6, 14.6)), 3: ((23, 25, 31, 32), (45, 26, 45, 42)), 4: ((10.6, 24, 7, 35), (42, 25, 51, 36))}[k]
    for i, (sx, sy, tx, ty) in enumerate(TAY):
        gx, gy = (sx + tx) / 2 + (-2.0 if i == 0 else 2.2), (sy + ty) / 2 + 1.4 + b * 0.6
        a.ong([(sx, sy + b), (gx, gy)], 2.9, 2.9, NGOC, 0.62, 8)
        # ống tay áo rộng
        a.ong([(gx, gy), ((gx + tx) / 2, (gy + ty) / 2 + 0.6), (tx, ty)], 2.6, 3.9, LUA, 0.62 - i * 0.05, 10)
        a.bau(tx, ty + 0.4, 2.5, 2.3, NGOC, 0.8)
        for j in range(3):  # giáp vai ba lớp
            a.to((np.hypot((a.xx - sx) / (5.6 - j * 0.9), (a.yy - sy - b + 1 + j * 1.5) / (4.2 - j * 0.7)) < 1), NGOC, 0.56 + j * 0.13 - (a.yy - sy - b) / 26)
            a.to(np.abs(np.hypot((a.xx - sx) / (5.6 - j * 0.9), (a.yy - sy - b + 1 + j * 1.5) / (4.2 - j * 0.7)) - 0.97) < 0.07, VANG if j == 0 else NGOC, 0.6 if j == 0 else 0.3)
    a.vien()
    h = V(z)
    hx, hy = cx + {3: 2, 4: -2}.get(k, 0), 14 + b + {3: 1.6, 2: 0.6}.get(k, 0)
    TOC = ["#2c5460", "#4c8490", "#84b8b8", "#c8e8e0"]
    h.bau(hx, hy - 0.6, 6.6, 6.8, TOC, 0.6)  # tóc chải ngược
    h.to(h.da_giac([(hx - 5, hy - 2), (hx + 5, hy - 2), (hx + 5.2, hy + 2.6), (hx + 2.6, hy + 6.4), (hx - 2.6, hy + 6.4), (hx - 5.2, hy + 2.6)]), NGOC, 0.84 - (h.xx - hx) / 26 - (h.yy - hy) / 34)
    h.to((np.abs(h.xx - hx) < 6.4) & (np.abs(h.yy - hy + 2.8) < 1.0), VANG, 0.74 - (h.xx - hx) / 24)
    h.cham(hx, hy - 2.8, 1.2, "#4ce0e8")
    if not chua:
        h.bau(hx, hy - 8.6, 3.0, 2.7, TOC, 0.7)  # búi tóc
        h.to(h.net(hx - 5.6, hy - 9.4, hx + 5.6, hy - 7.8, 0.7), VANG, 0.8)  # trâm
    else:  # mũ miện: tấm phẳng, rèm hạt
        h.to(h.da_giac([(hx - 4, hy - 4), (hx + 4, hy - 4), (hx + 4.6, hy - 10), (hx - 4.6, hy - 10)]), VANG, 0.72 - (h.xx - hx) / 20)
        h.to((np.abs(h.xx - hx) < 10) & (np.abs(h.yy - hy + 11) < 1.3), ["#17324c", "#2a5c7c", "#5ca0b4"], 0.6 - (h.xx - hx) / 40)
        h.to((np.abs(h.xx - hx) < 10) & (np.abs(h.yy - hy + 9.7) < 0.55), VANG, 0.8)
        for s in (-1, 1):
            for j in range(2):
                for q in range(4):
                    h.cham(hx + s * (9.2 - j * 2.2), hy - 8 + q * 1.8, 0.7, ["#c8ffff", "#ffd060"][q % 2])
    h.vien()
    for s in (-1, 1):  # mắt hẹp dài, sáng
        h.to((np.abs(h.xx - hx - s * 2.5) < 1.7) & (np.abs(h.yy - hy - 0.5) < 0.95), ["#123048", "#123048"], 0)
        h.cham(hx + s * 2.5, hy + 0.5, 0.95, "#6cf4ff" if k != 4 else "#ffffff")
        h.vet([(hx + s * 1.0, hy - 0.9), (hx + s * 4.4, hy - 1.6)], 0.5, 0.45, "#4c6c78")
    h.vet([(hx - 1.3, hy + 4.0), (hx + 1.3, hy + 4.0)], 0.5, 0.5, "#7ea6a8")
    h.vet([(hx + 3.6, hy - 2), (hx + 2.6, hy + 2.2), (hx + 3.6, hy + 4)], 0.45, 0.4, "#4ce0e8", 8)
    ra = [lua, v, t, h, kich, a] if k in (0, 1, 4) else [lua, v, t, h, a, kich] if k == 3 else [lua, kich, v, t, h, a]
    if chua:  # vành ngọc bích vỡ sau lưng
        f = V(z)
        vx, vy, R = cx, 24 + b, 20.5
        d = np.hypot(f.xx - vx, f.yy - vy)
        th = np.arctan2(f.yy - vy, f.xx - vx)
        m = (d < R) & (d > R - 5.4)
        for q in (-2.6, -1.35, -0.42, 0.6, 2.4):  # chỗ nứt
            m &= np.abs((th - q + math.pi) % (2 * math.pi) - math.pi) * d > 1.0 + 0.8 * f.n
        f.to(m, NGOC, 0.62 - (f.yy - vy) / 60 + np.sin(th * 14) * 0.12)
        f.to(m & (np.abs(d - R + 2.7) < 0.6), VANG, 0.7)
        f.vien()
        ra = [f, *ra]
    return chong(*ra)


# ---------------------------------------------------------------- bướm sao
def nga(k, z=1.0, chua=False):
    """Bướm đêm cánh có bụi sao. Chúa vùng: cánh sau dài, có đuôi, trán đội trăng non."""
    cx, cy = 32, {0: 32, 1: 31, 2: 30, 3: 33, 4: 33}[k] - (4 if chua else 0)
    kx = {0: 1.0, 1: 0.80, 2: 0.55, 3: 1.06, 4: 0.9}[k]  # cánh khép mở
    nhac = {0: 0, 1: -2, 2: -7, 3: 3, 4: 4}[k]
    v = V(z)
    rs = np.random.RandomState(7)
    for s in (-1, 1):
        X = lambda x, y: (cx + s * x * kx, cy + y + nhac * x / 26)
        sau = [X(3, 2), X(13, 3), X(21, 8), X(22, 15), X(17, 21), X(11, 20), X(6, 14)]
        if chua:
            sau = [X(3, 2), X(14, 3), X(23, 8), X(24, 14), X(20, 20), X(19, 28), X(15.5, 29), X(14, 21), X(10, 19), X(6, 14)]
        truoc = [X(3, -4), X(10, -13), X(20, -19), X(28, -19), X(29, -12), X(26, -3), X(20, 4), X(11, 6), X(3, 3)]
        for pts, nen, tam in ((sau, DEM, (13, 11)), (truoc, DEM, (18, -8))):
            m = v.da_giac(uon([*pts, pts[0]], 40))
            tx, ty = X(*tam)
            d = np.hypot((v.xx - tx) / max(kx, 0.6), v.yy - ty)
            goc = np.hypot((v.xx - cx) / kx, v.yy - cy)
            v.to(m, nen, 0.30 + goc / 62 + (v.n - 0.5) * 0.3)
            # mép cánh sáng, gân cánh
            p = m.copy()
            for _ in range(max(1, round(1.6 * v.z))):
                q = np.pad(p, 1)
                p = p & q[:-2, 1:-1] & q[2:, 1:-1] & q[1:-1, :-2] & q[1:-1, 2:]
            v.to(m & ~p, ["#5f52a8", "#9184d8", "#d0c8ff"], 0.66 - (v.yy - cy) / 60)
            for a in np.linspace(-1.1, 1.0, 7) if pts is truoc else np.linspace(0.1, 1.5, 6):
                x1, y1 = cx + s * math.cos(a) * 34 * kx, cy + math.sin(a) * 34
                v.to(p & v.net(cx + s * 3 * kx, cy, x1, y1, 0.5), DEM, 0.72)
            # mắt cánh
            v.to(p & (d < 5.2), ["#241d4c", "#5f52a8"], 0.3)
            v.to(p & (d < 4.2), SAO, 0.42 + (ty - v.yy) / 14)
            v.to(p & (d < 2.4), CHAM, 0.3)
            v.to(p & (np.hypot(v.xx - tx + 0.7, v.yy - ty + 0.7) < 0.9), ["#ffffff", "#ffffff"], 1)
            for _ in range(16 if chua else 9):  # bụi sao
                x, y = X(rs.uniform(5, 28), rs.uniform(-18, 20))
                if p[min(v.h - 1, max(0, int(y * v.z))), min(v.w - 1, max(0, int(x * v.z)))]:
                    v.cham(x, y, 0.62, ["#fff2b0", "#ffffff", "#ffd060"][rs.randint(3)])
    v.vien()
    t = V(z)
    LEN = ["#8c7ca8", "#c8b8dc", "#efe6f8", "#ffffff"]
    t.ong([(cx, cy + 2), (cx, cy + 9), (cx + math.sin(k * 2.0), cy + 17)], 4.0, 1.6, LEN, 0.62, 12)
    for j in range(4):
        t.to((np.abs(t.yy - cy - 6 - j * 2.9) < 0.6) & (np.abs(t.xx - cx) < 3.6 - j * 0.5), ["#6a5a90", "#8c7ca8"], 0.6)
    for s in (-1, 1):  # chân nhỏ
        for j in range(2):
            t.to(t.net(cx + s * 2.6, cy + 2 + j * 2.4, cx + s * (6.6 - j), cy + 7 + j * 2.6 - (3 if k == 2 else 0), 0.7), ["#4a3e6c", "#6a5a90"], 0.6)
    t.bau(cx, cy - 1, 5.8, 5.4, LEN, 0.76)  # cổ lông xù
    for a in np.linspace(0, 2 * math.pi, 15)[:-1]:
        t.to(t.net(cx + math.cos(a) * 4.4, cy - 1 + math.sin(a) * 4, cx + math.cos(a) * 6.8, cy - 1 + math.sin(a) * 6.2, 1.0), LEN, 0.62 - math.sin(a) * 0.3)
    hy = cy - 8.4
    t.bau(cx, hy, 4.6, 4.2, LEN, 0.74)
    for s in (-1, 1):  # râu lông chim
        P = uon([(cx + s * 1.6, hy - 3), (cx + s * 4.6, hy - 8.4), (cx + s * 9.4, hy - 11 + nhac * 0.2)], 14)
        for i in range(len(P) - 1):
            t.to(t.net(*P[i], *P[i + 1], 0.62), SAO, 0.5)
            if i > 2 and i % 2:
                n = 2.3 * math.sin(math.pi * i / len(P)) + 0.5
                t.to(t.net(*P[i], P[i][0] - s * 0.4, P[i][1] - n, 0.4) | t.net(*P[i], P[i][0] + s * 0.9, P[i][1] + n * 0.8, 0.4), SAO, 0.3)
    if chua:
        d1, d2 = np.hypot(t.xx - cx, t.yy - hy + 7), np.hypot(t.xx - cx, t.yy - hy + 9)
        t.to((d1 < 5) & (d2 > 4.6), SAO, 0.8)
    t.vien()
    for s in (-1, 1):
        t.to(np.hypot(t.xx - cx - s * 2.6, t.yy - hy - 0.2) < 1.95, ["#1a1438", "#3a2c70"], 0.4)
        t.cham(cx + s * 2.6 - 0.5, hy - 0.6, 0.75, "#ffd060" if k != 4 else "#ffffff")
    return chong(v, t)


# ---------------------------------------------------------------- cửu khúc lôi man (chúa vùng)
def loi_man(k, z=1.0):
    """Man xà sét chín khúc: thân to cuộn vòng dưới, ngóc đầu lên, vây lưng phát sáng."""
    LUNG = ["#141438", "#242c64", "#3c4c98", "#6478cc", "#a4b8f4"]
    BUNG = ["#5a5490", "#a49cd0", "#e2dcf8", "#ffffff"]
    dx, dy = {0: (0, 0), 1: (0.6, 1.2), 2: (-6, -1), 3: (9, 7), 4: (-4, 3)}[k]
    v = V(z)
    # ba vòng thân nằm dưới đất, từ sau ra trước
    for i, (rx, ry, y0, w) in enumerate(((21, 6.4, 44, 4.6), (24, 7.6, 49, 5.6), (19, 6, 54, 5.2))):
        lop = V(z)
        P = [(32 + math.cos(a) * rx + (i - 1) * 1.5, y0 + math.sin(a) * ry) for a in np.linspace(math.pi * 1.02, math.pi * 1.98, 12)]
        lop.ong(P, w * 0.8, w * 0.8, LUNG, 0.4, 30)
        P = [(32 + math.cos(a) * rx + (i - 1) * 1.5, y0 + math.sin(a) * ry) for a in np.linspace(math.pi * 1.0, 0, 16)]
        lop.ong(P, w, w, LUNG, 0.64, 40)
        for j, (x, y) in enumerate(uon(P, 40)):
            if j % 5 == 2:  # đốm điện dọc thân
                lop.cham(x, y + w * 0.1, 1.3, "#8f7cff")
                lop.cham(x, y + w * 0.1 - 0.3, 0.7, "#ffffff" if (j // 5 + k) % 2 else "#d6ccff")
        lop.vien()
        v = Image.alpha_composite(v.anh() if isinstance(v, Ve) else v, lop.anh())
    d = V(z)
    d.ong([(12, 52), (6, 50), (3, 44), (6, 39)], 3.6, 0.9, LUNG, 0.6, 16)  # chóp đuôi
    d.to(d.da_giac([(6, 41), (1, 35), (7, 33), (9, 39)]), SET, 0.6)
    d.vien()
    c = V(z)
    hx, hy = 37 + dx, 15 + dy
    N = [(24, 46), (18, 37), (21 + dx * 0.3, 27 + dy * 0.3), (29 + dx * 0.7, 19 + dy * 0.6), (hx, hy)]
    P = uon(N, 36)
    for i in range(3, len(P) - 3, 3):  # vây lưng
        (x0, y0), (x1, y1) = P[i], P[i + 2]
        L = math.hypot(x1 - x0, y1 - y0) + 1e-6
        nx, ny = (y1 - y0) / L, -(x1 - x0) / L
        c.to(c.da_giac([(x0, y0), (x0 + nx * 11 - (x1 - x0) * 0.8, y0 + ny * 11 - (y1 - y0) * 0.8), (x1, y1)]), SET, 0.5 + 0.2 * ((i + k) % 2))
    c.ong(N, 6.4, 5.4, LUNG, 0.62, 36)
    for i in range(2, len(P) - 2):  # bụng sáng có đốt
        (x0, y0), (x1, y1) = P[i], P[i + 1]
        L = math.hypot(x1 - x0, y1 - y0) + 1e-6
        nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        c.to(c.net(x0 + nx * 3.4, y0 + ny * 3.4, x1 + nx * 3.4, y1 + ny * 3.4, 2.1), BUNG, 0.72 if i % 3 else 0.36)
    c.vien()
    h = V(z)
    ng = {0: 0.12, 1: 0.16, 2: -0.25, 3: 0.5, 4: -0.3}[k]
    ha = {2: 5.5, 3: 7.5}.get(k, 1.2)
    R = lambda x, y: (hx + x * math.cos(ng) - y * math.sin(ng), hy + x * math.sin(ng) + y * math.cos(ng))
    for q, (a, n) in enumerate(((-2.5, 12), (-2.1, 13), (2.6, 10), (2.95, 11))):  # mang xòe
        x, y = R(-2, 0)
        h.to(h.da_giac([R(0, -4), (x + math.cos(a + ng) * n, y + math.sin(a + ng) * n), R(-3, 3)]), SET, 0.46 + 0.12 * (q % 2))
    h.to(h.da_giac([R(-1, 3), R(12, 2 + ha * 0.7), R(13, 4 + ha), R(3, 7 + ha * 0.6), R(-4, 5)]), LUNG, 0.5)
    h.to(h.da_giac([R(1, 3), R(11.4, 2.4), R(11, 2.4 + ha * 0.8), R(2, 5)]), ["#3a0c2c", "#8c2450", "#d45a7c"], 0.5)
    h.to(h.da_giac([R(-6, -5), R(2, -7.4), R(9, -4.6), R(15.4, -0.6), R(14.4, 2.8), R(2, 3.8), R(-5, 4)]), LUNG, 0.78 - (h.yy - hy) / 18)
    h.to(h.da_giac([R(1, 1.2), R(14.6, 1.2), R(14, 3), R(2, 4)]), BUNG, 0.7)
    for x in (4, 7.4, 10.8, 13):  # răng
        h.to(h.da_giac([R(x - 1, 3), R(x + 1, 3), R(x, 5.6)]), ["#ffffff", "#ffffff"], 1)
    if ha > 3:
        for x in (5, 9, 12):
            h.to(h.da_giac([R(x - 1, 3 + ha), R(x + 1, 3 + ha), R(x, 0.6 + ha)]), ["#ffffff", "#ffffff"], 1)
    h.vien()
    for x0, y0, x1, y1 in ((13, 2, 20, 6), (12, 3, 17, 10)):  # râu
        h.vet([R(x0, y0), R((x0 + x1) / 2 + 1, y0 + 0.6), R(x1, y1)], 0.8, 0.5, "#8f7cff", 8)
    x, y = R(4.4, -2.6)
    h.to(np.hypot((h.xx - x) * 0.8, h.yy - y) < 2.2, ["#1a0c24", "#1a0c24"], 0)
    h.cham(x, y, 1.5, "#ffe050" if k != 4 else "#ffffff")
    h.cham(x + 0.5, y, 0.6, "#5a1010")
    ra = [v, d, c, h]
    if k == 3:
        s = V(z)
        for q in (-1, 0, 1):
            a = R(14, 4 + q)
            s.vet([a, (a[0] + 4, a[1] + 2 + q * 3), (a[0] + 5, a[1] + 1 + q * 5), (a[0] + 10, a[1] + 5 + q * 8)], 1.1, 0.6, "#ffffff" if q == 0 else "#d6ccff", 9)
        ra.append(s)
    return chong(ra[0], *ra[1:])


BO = {
    "duong": (duong, {}, 1.0, -72),
    "dieu": (dieu, {}, 1.0, 40),
    "sua": (sua, {}, 1.0, 0),
    "loi_dieu": (loi_dieu, {}, 1.0, 66),
    "khoi_loi": (khoi_loi, {}, 1.0, 82),
    "nga": (nga, {}, 1.0, 58),
    "dien_vuong": (dieu, {"chua": True}, 1.75, 34),
    "ngoc_tuong": (khoi_loi, {"chua": True}, 1.75, 80),
    "loi_man": (loi_man, {}, 1.8, 0),
    "nga_mau": (nga, {"chua": True}, 1.9, 50),
}


def sprites():
    out = []
    for n, (fn, o, z, goc) in BO.items():
        for k in range(6):
            im = fn(min(k, 4), z, **o)
            if k == 5:
                if goc:
                    im = guc(im, goc)
                else:  # sứa xẹp, man xà nằm: ép thấp xuống
                    b = im.getbbox()
                    c = im.crop(b)
                    c = c.resize((round(c.width * 1.12), max(8, round(c.height * 0.5))), Image.NEAREST)
                    im = Image.new("RGBA", im.size)
                    im.paste(c, (max(0, (im.width - c.width) // 2), im.height - 3 - c.height))
            out.append((f"m/{n}/{k}", im, im.width / 2, 60 * z))
    return out


if __name__ == "__main__":
    ds = sprites()
    ten = list(BO)
    cao = [max(d[1].height for d in ds if d[0].split("/")[1] == n) for n in ten]
    rong = [max(d[1].width for d in ds if d[0].split("/")[1] == n) for n in ten]
    P = 2
    o = Image.new("RGB", (max(rong) * 6 * P, sum(cao) * P), (92, 122, 104))
    y = 0
    for i, n in enumerate(ten):
        for k in range(6):
            im = ds[i * 6 + k][1]
            im = im.resize((im.width * P, im.height * P), Image.NEAREST)
            o.paste(im, (k * rong[i] * P, y), im)
        y += cao[i] * P
    o.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra", "quai-troi.png"))
