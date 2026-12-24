"""Hình tự vẽ cho yêu thân của Yêu tu (T19): linh hồ ba đuôi và sáu đuôi, cửu vĩ hư ảnh, mãng xà linh khí. Hình của dự án, không lấy từ đâu.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/yeu.png.
Linh hồ: 3 hướng (0 trước mặt, 1 ngang quay phải, 2 sau lưng), mỗi hướng 8 khung:
0 đứng, 1 và 2 đi, 3 lấy đà, 4 vồ, 5 trúng đòn, 6 và 7 đứng đung đưa đuôi.
Cửu vĩ và mãng xà tô xám sáng để game nhuộm theo linh căn của chiêu.
"""
import math

import numpy as np
from PIL import Image

from ve_trum import cong
from ve_vat import Ve

LONG = ["#544a6e", "#8d84aa", "#c3bcd6", "#ebe7f3", "#ffffff"]
LONG_TOI = ["#3e3656", "#6a6088", "#9c93b6", "#c9c2da"]
LUA = ["#8a1c12", "#d2481a", "#ff8a2a", "#ffc65a", "#fff0b0"]
VANG = ["#6b3a1e", "#b0702a", "#e3b04c", "#ffe59a"]
# xám đậm vừa: tô kiểu overlay thì xám giữa ra đúng màu linh căn, sáng quá sẽ thành trắng
XAM = ["#26262e", "#44444e", "#64646e", "#82828e", "#a8a8b4", "#dcdce6"]
MUC = (30, 20, 40, 255)


def duoi(v, pts, w, mau, tip, sang=0.66, n=30, mep=None):
    """Một chiếc đuôi hồ: gốc nhỏ, phình ở giữa, chóp nhọn, đoạn chóp màu lửa."""
    P = cong(pts, n)
    for i in range(n):
        u = i / n
        a, b = P[i], P[i + 1]
        r = w * (0.34 + 0.66 * math.sin(min(1.0, u * 1.35) * math.pi / 2)) * (1 if u < 0.62 else max(0.0, 1 - ((u - 0.62) / 0.38) ** 1.7))
        r = max(r, 0.7)
        d = b - a
        L = math.hypot(*d) + 1e-6
        ng = ((v.xx - a[0]) * d[1] - (v.yy - a[1]) * d[0]) / L * (1 if d[0] >= 0 else -1)
        m = v.net(a[0], a[1], b[0], b[1], r)
        t = sang + ng / (r + 0.5) * 0.34 + (v.n - 0.5) * 0.16
        # ranh giới lông trắng và chóp lửa hình răng cưa
        k = u + np.sin(ng * 1.7) * 0.05
        v.to(m & (k < 0.6), mau, t)
        v.to(m & (k >= 0.6), tip, t * 0.72 + (u - 0.6) * 0.9)
    return P


def _bien(v, m, mau):
    """Viền mảnh quanh một khối để các đuôi chồng lên nhau vẫn tách bạch."""
    p = np.pad(m, 1)
    o = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    v.a[o] = mau


def nhieu_duoi(W, H, goc, n, a0, a1, dai, w, lac, mau=LONG, tip=LUA, vien=(116, 104, 146, 255), ve=0.16):
    """n đuôi xòe quạt từ gốc, góc a0 tới a1 (độ, 0 là bên phải, 90 là lên trên)."""
    ra = Image.new("RGBA", (W, H))
    thu = sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2))
    for i in thu:
        v = Ve(W, H)
        u = i / max(1, n - 1)
        a = math.radians(a0 + (a1 - a0) * u)
        s = math.sin(lac + i * 1.1) * ve
        L = dai * (0.86 + 0.14 * math.sin(u * math.pi))
        c1 = (goc[0] + math.cos(a - 0.5 * (1 - 2 * u) + s) * L * 0.42, goc[1] - math.sin(a - 0.5 * (1 - 2 * u) + s) * L * 0.42)
        c2 = (goc[0] + math.cos(a + s * 0.6) * L * 0.8, goc[1] - math.sin(a + s * 0.6) * L * 0.8)
        e = (goc[0] + math.cos(a + 0.34 * (1 - 2 * u) + s * 2) * L, goc[1] - math.sin(a + 0.34 * (1 - 2 * u) + s * 2) * L)
        duoi(v, [goc, c1, c2, e], w, mau, tip, 0.6 + 0.08 * (i % 2))
        _bien(v, v.a[..., 3] > 0, vien)
        ra.alpha_composite(v.anh())
    return ra


def chan(v, x0, y0, x1, y1, w=2.1, mau=LONG, sang=0.7):
    """Một chân: đùi tới bàn chân, bàn chân đen như đi hài."""
    gx, gy = (x0 + x1) / 2 + (1.6 if x1 < x0 else -0.8), (y0 + y1) / 2
    for a, b, c, d, r in ((x0, y0, gx, gy, w + 0.7), (gx, gy, x1, y1 - 1, w)):
        v.to(v.net(a, b, c, d, r), mau, sang - (v.xx - c) / 12)
    v.to(v.net(x1 - 0.4, y1 - 0.7, x1 + 1.6, y1 - 0.4, 1.5) & (v.yy < y1 + 1), ["#3a1a20", "#7a2a26", "#c2502c"], 0.6 - (v.yy - y1) / 4)


def dau_ngang(v, x, y, ha=0.0, nghieng=0.0, nham=False):
    """Đầu hồ nhìn ngang quay phải: tai nhọn, mõm dài, má lông."""
    c, s = math.cos(nghieng), math.sin(nghieng)
    q = lambda a, b: (x + a * c - b * s, y + a * s + b * c)
    # tai sau, tai trước
    v.to(v.da_giac([q(-5, -4), q(-6.5, -13), q(0, -6)]), LONG_TOI, 0.55)
    # má lông xù về sau
    v.to(v.da_giac([q(-9, 1), q(-4, -5), q(3, -4), q(3, 5), q(-3, 7), q(-6.5, 5.5)]), LONG, 0.72 - (v.yy - y) / 22)
    v.to(((v.xx - x) / 7.2) ** 2 + ((v.yy - y) / 6.2) ** 2 < 1, LONG, 0.86 - (v.yy - y) / 18 + (v.xx - x) / 60)
    # mõm
    v.to(v.da_giac([q(2, -3.4), q(12.5, 1.2), q(12, 3.2), q(3, 4.6)]), LONG, 0.9 - (v.yy - y) / 14)
    if ha:
        v.to(v.da_giac([q(4, 3.2), q(11, 3.2), q(10, 4.4 + ha), q(4, 5.4)]), ["#4a1020", "#a8323a"], 0.6)
        v.to(v.da_giac([q(3, 4.4), q(10, 4.4 + ha), q(9, 6 + ha), q(3, 6.6)]), LONG, 0.5)
    v.to(np.hypot(v.xx - q(12, 1.5)[0], v.yy - q(12, 1.5)[1]) < 1.3, ["#1c1020", "#3a2030"], 0.4)
    # tai trước có lòng đỏ
    v.to(v.da_giac([q(-3.4, -4), q(-2.6, -14.5), q(4.2, -4.4)]), LONG, 0.8 - (v.xx - x) / 16)
    v.to(v.da_giac([q(-1.2, -5), q(-1.4, -11), q(2.4, -5)]), LUA, 0.3)
    # hoa lửa trên trán, vệt má
    v.to(v.net(*q(1.2, -4.4), *q(4.6, -2.8), 0.9), LUA, 0.45)
    v.to(v.net(*q(-1.6, 3.2), *q(2.4, 2.4), 0.7), LUA, 0.35)
    if nham:
        v.to(v.net(*q(2.6, -0.6), *q(5.6, -0.2), 0.7), ["#2a1428"] * 2, 0.5)
    else:
        v.to(v.da_giac([q(2.2, -1.2), q(6.4, -0.6), q(5.4, 1.2), q(3, 1)]), ["#c8260e", "#ffb02a", "#fff0a0"], 0.7 - (v.xx - x - 3) / 5)
        v.to(v.net(*q(1.8, -1.6), *q(6.6, -1.0), 0.5), ["#2a1428"] * 2, 0.5)


def ho_ngang(k, n):
    W, H = 96, 70
    B = 64  # mặt đất
    lac = [0.0, 0.9, 2.4, 1.4, 3.6, 2.8, 1.3, -1.2][k]
    nhun = [0, -1, 0, 3, -5, 1, 0, 1][k]
    hx, hy = 44 + [0, 0, 0, -2, 5, -3, 0, 0][k], 46 + nhun  # hông
    vx, vy = hx + [17, 17, 17, 16, 20, 15, 17, 17][k], hy - [1, 1, 0, -3, 3, 3, 1, 1][k]  # vai
    goc = {4: (150, 205), 3: (96, 176), 5: (120, 200)}.get(k, (100, 184))
    im = nhieu_duoi(W, H, (hx - 6, hy - 2), n, *goc, 30 if n < 5 else 33, 5.0 if n < 5 else 4.6, lac)
    v = Ve(W, H)
    # chân xa
    cx = {0: ((-3, 0), (2, 0)), 1: ((4, -1), (-4, 0)), 2: ((-5, 0), (5, -1)), 3: ((-1, 0), (3, 0)), 4: ((-11, -5), (13, -9)), 5: ((3, 0), (6, -3))}.get(k, ((-3, 0), (2, 0)))
    ch = {0: ((-1, 0), (0, 0)), 1: ((-6, 0), (5, -1)), 2: ((3, -1), (-5, 0)), 3: ((2, 0), (6, 0)), 4: ((-15, -3), (16, -6)), 5: ((5, 0), (2, 0))}.get(k, ((-1, 0), (0, 0)))
    chan(v, hx + 1, hy + 3, hx + 3 + cx[0][0], B - 1 + cx[0][1], 1.9, LONG_TOI, 0.6)
    chan(v, vx - 1, vy + 4, vx + 2 + cx[1][0], B - 1 + cx[1][1], 1.9, LONG_TOI, 0.6)
    # thân: hông tròn, eo thon, ngực nở
    for i in range(13):
        u = i / 12
        x, y = hx + (vx - hx) * u, hy + (vy - hy) * u + math.sin(u * math.pi) * -0.8
        r = 7.2 - 1.5 * math.sin(u * math.pi) + (0.6 if u > 0.8 else 0)
        v.to(np.hypot(v.xx - x, v.yy - y) < r, LONG, 0.78 - (v.yy - y) / 15 + (v.n - 0.5) * 0.12)
    # vằn lửa trên lưng
    for u in (0.28, 0.52, 0.76):
        x, y = hx + (vx - hx) * u, hy + (vy - hy) * u - 6.4
        v.to(v.da_giac([(x - 2.2, y - 1), (x + 1.8, y - 1), (x - 1, y + 4)]) & (v.a[..., 3] > 0), LUA, 0.4)
    chan(v, hx - 1, hy + 3, hx + ch[0][0], B + ch[0][1], 2.3)
    chan(v, vx + 1, vy + 4, vx + 1 + ch[1][0], B + ch[1][1], 2.2)
    # đùi sau
    v.to(((v.xx - hx) / 6) ** 2 + ((v.yy - hy - 2) / 7) ** 2 < 1, LONG, 0.76 - (v.yy - hy) / 18 - (v.xx - hx) / 40)
    # cổ, bờm ngực, vòng vàng ngọc lục
    nx, ny = vx + 5 + [0, 0, 0, 1, 4, -2, 0, 0][k], vy - 9 + [0, 0, 0, 4, 2, -2, 0, 0][k]
    for i in range(6):
        u = i / 5
        v.to(np.hypot(v.xx - vx - 1 - (nx - vx - 1) * u, v.yy - vy + 1 - (ny - vy + 1) * u) < 6.2 - u, LONG, 0.82 - (v.yy - vy + 5) / 26)
    v.to(v.da_giac([(vx + 2, vy - 3), (vx + 9, vy - 2), (vx + 6, vy + 6), (vx + 1, vy + 5)]), LONG, 0.96)
    v.to(v.net(vx - 3, vy - 5, vx + 7, vy - 1, 1.3), VANG, 0.7 - (v.xx - vx) / 30)
    v.to(np.hypot(v.xx - vx - 6.6, v.yy - vy - 1.4) < 1.7, ["#0f5a44", "#2fbf8a", "#c8ffe6"], 0.9 - (v.yy - vy) / 5)
    dau_ngang(v, nx + 2, ny - 1, 2.4 if k == 4 else 1.6 if k == 5 else 0, {3: 0.16, 4: -0.12, 5: -0.42}.get(k, 0), k == 5)
    v.vien(MUC)
    im.alpha_composite(v.anh())
    return vien_anh(im)


def vien_anh(im, mau=MUC):
    a = np.array(im)
    m = a[..., 3] > 0
    p = np.pad(m, 1)
    a[(p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m] = mau
    return Image.fromarray(a)


def dau_truoc(v, x, y, ha=0.0, nham=False):
    """Đầu hồ nhìn thẳng."""
    for s in (-1, 1):
        v.to(v.da_giac([(x + s * 1.6, y - 4), (x + s * 7.4, y - 14), (x + s * 8, y - 1)]), LONG, 0.8 - s * 0.14)
        v.to(v.da_giac([(x + s * 3.6, y - 5), (x + s * 6.6, y - 11), (x + s * 6.6, y - 3)]), LUA, 0.3)
        v.to(v.da_giac([(x + s * 4, y - 3), (x + s * 11, y + 3), (x + s * 7, y + 4), (x + s * 7.4, y + 7), (x + s * 2, y + 6)]), LONG, 0.72)
    v.to(((v.xx - x) / 8.2) ** 2 + ((v.yy - y) / 6.6) ** 2 < 1, LONG, 0.92 - (v.yy - y) / 20 - (v.xx - x) / 50)
    v.to(v.da_giac([(x - 4, y + 2), (x + 4, y + 2), (x + 1.6, y + 8 + ha), (x - 1.6, y + 8 + ha)]), LONG, 0.96 - (v.yy - y - 4) / 16)
    if ha:
        v.to(v.da_giac([(x - 2.4, y + 6), (x + 2.4, y + 6), (x + 1, y + 7.4 + ha), (x - 1, y + 7.4 + ha)]), ["#4a1020", "#a8323a"], 0.6)
    v.to(np.hypot(v.xx - x, (v.yy - y - 5.2) * 1.2) < 1.5, ["#1c1020", "#3a2030"], 0.4)
    v.to(v.da_giac([(x - 1.6, y - 5.6), (x + 1.6, y - 5.6), (x, y - 1.4)]), LUA, 0.45)
    for s in (-1, 1):
        if nham:
            v.to(v.net(x + s * 2.6, y + 1, x + s * 5.8, y - 0.4, 0.7), ["#2a1428"] * 2, 0.5)
        else:
            v.to(v.da_giac([(x + s * 2, y + 1.6), (x + s * 6.4, y - 2), (x + s * 5.6, y + 1.6)]), ["#c8260e", "#ffb02a", "#fff0a0"], 0.72)
            v.to(v.net(x + s * 1.8, y + 0.6, x + s * 6.6, y - 2.4, 0.5), ["#2a1428"] * 2, 0.5)
        v.to(v.net(x + s * 5, y + 4, x + s * 8, y + 2.6, 0.7), LUA, 0.35)


def ho_doc(k, n, sau=False):
    """Linh hồ nhìn thẳng mặt hoặc nhìn từ sau lưng."""
    W, H = 84, 70
    B, x = 64, 42
    lac = [0.0, 0.9, 2.4, 1.4, 3.6, 2.8, 1.3, -1.2][k]
    nh = [0, -1, -1, 3, -4, 1, 0, 1][k]
    buoc = [(0, 0), (0, -3), (-3, 0), (0, 0), (-6, -5), (0, -1), (0, 0), (0, 0)][k]
    tails = nhieu_duoi(W, H, (x, 46 + nh), n, 26 if n > 4 else 40, 154 if n > 4 else 140, 33 if n > 4 else 31, 5.0, lac)
    v = Ve(W, H)
    if not sau:
        # hai chân sau ló hai bên, thân, ngực, hai chân trước
        for s in (-1, 1):
            v.to(((v.xx - x - s * 6) / 4.4) ** 2 + ((v.yy - 55 - nh * 0.4) / 6) ** 2 < 1, LONG_TOI, 0.6 - (v.yy - 55) / 20)
        v.to(((v.xx - x) / 8) ** 2 + ((v.yy - 49 - nh) / 9.5) ** 2 < 1, LONG, 0.7 - (v.yy - 49) / 30)
        for i, s in enumerate((-1, 1)):
            chan(v, x + s * 3.4, 52 + nh, x + s * 3.6 - 0.6, B + buoc[i], 2.4)
        v.to(v.da_giac([(x - 6, 42 + nh), (x + 6, 42 + nh), (x + 3.4, 50 + nh), (x, 55 + nh), (x - 3.4, 50 + nh)]), LONG, 1.0)
        v.to(v.net(x - 5.4, 43 + nh, x + 5.4, 43 + nh, 1.3), VANG, 0.65)
        v.to(np.hypot(v.xx - x, v.yy - 45.4 - nh) < 1.9, ["#0f5a44", "#2fbf8a", "#c8ffe6"], 0.9 - (v.yy - 45 - nh) / 5)
        dau_truoc(v, x + (2 if k == 5 else 0), 35 + nh * 1.3, 3 if k == 4 else 1.6 if k == 5 else 0, k == 5)
        im = tails
        im.alpha_composite(v.vien(MUC).anh())
        return vien_anh(im)
    # sau lưng: đầu và thân trước, đuôi xòe đè lên
    for s in (-1, 1):
        chan(v, x + s * 4, 52 + nh, x + s * 4 - 0.6, B - 1 + buoc[(s + 1) // 2], 2.2, LONG_TOI, 0.7)
    dy = 33 + nh * 1.3
    for s in (-1, 1):
        v.to(v.da_giac([(x + s * 1.6, dy - 4), (x + s * 7.4, dy - 14), (x + s * 8, dy - 1)]), LONG, 0.62 - s * 0.1)
        v.to(v.da_giac([(x + s * 4, dy - 3), (x + s * 11, dy + 3), (x + s * 6, dy + 6)]), LONG, 0.6)
    v.to(((v.xx - x) / 8.2) ** 2 + ((v.yy - dy) / 6.8) ** 2 < 1, LONG, 0.8 - (v.yy - dy) / 16)
    v.to(((v.xx - x) / 8.2) ** 2 + ((v.yy - 47 - nh) / 10) ** 2 < 1, LONG, 0.76 - (v.yy - 47) / 26)
    v.to(v.net(x - 6, 40 + nh, x + 6, 40 + nh, 1.2), VANG, 0.65)
    for i, yy in enumerate((44, 48.5)):
        v.to(v.da_giac([(x - 2.2, yy + nh), (x + 2.2, yy + nh), (x, yy + 4 + nh)]), LUA, 0.4)
    for s in (-1, 1):
        v.to(((v.xx - x - s * 5) / 5) ** 2 + ((v.yy - 54 - nh * 0.4) / 6.4) ** 2 < 1, LONG, 0.7 - (v.yy - 54) / 20)
    im = Image.new("RGBA", (W, H))
    im.alpha_composite(v.vien(MUC).anh())
    lo = nhieu_duoi(W, H, (x, 53 + nh), n, 14 if n > 4 else 30, 166 if n > 4 else 150, 32 if n > 4 else 30, 4.8, lac)
    # chừa đầu: hạ các đuôi giữa thấp xuống nên chỉ che lưng
    im.alpha_composite(lo)
    return vien_anh(im)


def cuu_vi():
    """Cửu vĩ hư ảnh: chín đuôi xòe như bánh xe sau lưng một linh hồ ngồi, màu xám để nhuộm."""
    W, H = 236, 190
    im = nhieu_duoi(W, H, (118, 158), 9, -8, 188, 112, 13, 0.6, XAM[1:], XAM[2:], (34, 34, 44, 255), 0.03)
    v = Ve(W, H)
    x = 118
    v.yy -= 22  # chừa chỗ trên đầu cho đuôi
    # thân ngồi
    for s in (-1, 1):
        v.to(((v.xx - x - s * 17) / 14) ** 2 + ((v.yy - 142) / 18) ** 2 < 1, XAM[1:], 0.62 - (v.yy - 142) / 50)
    v.to(((v.xx - x) / 21) ** 2 + ((v.yy - 126) / 34) ** 2 < 1, XAM[1:], 0.72 - (v.yy - 126) / 90 - np.abs(v.xx - x) / 80)
    for s in (-1, 1):
        v.to(v.net(x + s * 9, 126, x + s * 9, 156, 6.4), XAM[1:], 0.86 - np.abs(v.xx - x - s * 8) / 14)
        v.to(((v.xx - x - s * 9) / 8) ** 2 + ((v.yy - 158) / 5) ** 2 < 1, XAM[1:], 0.9)
    v.to(v.da_giac([(x - 18, 98), (x + 18, 98), (x + 11, 124), (x, 140), (x - 11, 124)]), XAM[2:], 1 - (v.yy - 98) / 90)
    # đầu lớn
    y = 82
    for s in (-1, 1):
        v.to(v.da_giac([(x + s * 4, y - 12), (x + s * 21, y - 42), (x + s * 24, y - 2)]), XAM[1:], 0.78)
        v.to(v.da_giac([(x + s * 10, y - 14), (x + s * 19, y - 33), (x + s * 20, y - 8)]), XAM, 0.24)
        v.to(v.da_giac([(x + s * 12, y - 8), (x + s * 33, y + 9), (x + s * 21, y + 12), (x + s * 23, y + 21), (x + s * 6, y + 18)]), XAM[1:], 0.7)
    v.to(((v.xx - x) / 24) ** 2 + ((v.yy - y) / 19) ** 2 < 1, XAM[2:], 0.86 - (v.yy - y) / 60 - np.abs(v.xx - x) / 90)
    v.to(v.da_giac([(x - 12, y + 5), (x + 12, y + 5), (x + 4.6, y + 25), (x - 4.6, y + 25)]), XAM[2:], 1 - (v.yy - y - 8) / 60)
    v.to(((v.xx - x) / 4.6) ** 2 + ((v.yy - y - 16) / 3) ** 2 < 1, XAM, 0.12)
    v.to(v.da_giac([(x - 4.6, y - 17), (x + 4.6, y - 17), (x, y - 3)]), XAM, 0.3)
    for s in (-1, 1):
        v.to(v.da_giac([(x + s * 6, y + 5), (x + s * 19, y - 6), (x + s * 16.6, y + 4.6)]), ["#ffffff"] * 2, 1)
        v.to(v.net(x + s * 5, y + 2.4, x + s * 20, y - 8, 1.3), XAM, 0.05)
    im.alpha_composite(v.vien((34, 34, 44, 255)).anh())
    return im


VAY = ["#1e1e28", "#3a3b46", "#5a5c68", "#7c7e8a", "#a2a4b0", "#e2e4ec"]


def dau_mang(ha):
    """Đầu mãng xà nhìn ngang quay phải, ha là độ há miệng, gốc nối thân ở bên trái."""
    W, H = 92, 78
    v = Ve(W, H)
    c = 34
    # cổ
    v.to(v.net(13, c + 5, 26, c + 4, 12.6), VAY, 0.7 - (v.yy - c - 4) / 30)
    # hàm dưới
    if ha:
        v.to(v.da_giac([(20, c + 6), (44, c + 9), (74, c + 14 + ha), (76, c + 19 + ha), (52, c + 21 + ha * 0.8), (24, c + 19)]), VAY, 0.6 - (v.yy - c - 14) / 40)
        v.to(v.da_giac([(28, c + 3), (74, c + 1), (72, c + 13 + ha * 0.9), (42, c + 11)]), ["#2a0c18", "#6a1c34", "#b0485a"], 0.3 + (v.xx - 28) / 90)
        for x in (60, 70):  # răng dưới
            v.to(v.da_giac([(x - 1.6, c + 14 + ha), (x + 1.8, c + 14 + ha), (x + 0.6, c + 7 + ha)]), VAY, 1)
    else:
        v.to(v.da_giac([(20, c + 6), (74, c + 7), (74, c + 12), (52, c + 17), (24, c + 18)]), VAY, 0.5 - (v.yy - c - 12) / 40)
    # hộp sọ dẹt, gờ mày
    nq = -ha * 0.42
    so = v.da_giac([(14, c - 12), (32, c - 19), (50, c - 15 + nq * 0.4), (72, c - 4 + nq), (80, c + 2 + nq), (77, c + 7 + nq * 0.8), (50, c + 9), (26, c + 9), (12, c + 5)])
    van = (np.sin(v.xx * 0.9 + (np.floor(v.yy / 4) % 2) * 1.6) * np.sin(v.yy * 0.8)) * 0.14
    v.to(so, VAY, 0.84 - (v.yy - c + 14) / 44 + van)
    v.to(so & (np.abs(v.yy - c - 5 - (v.xx - 50) * 0.02 - nq * np.clip((v.xx - 50) / 30, 0, 1)) < 1.0) & (v.xx > 34), VAY, 0.12)
    if ha:  # nanh
        for x, d in ((69, 13), (60, 8)):
            v.to(v.da_giac([(x - 2.4, c + 6 + nq * 0.7), (x + 2.4, c + 6 + nq * 0.8), (x + 0.4, c + 6 + nq * 0.7 + d)]), VAY, 1)
        L = [(72, c + 9 + ha * 0.4), (84, c + 8 + ha * 0.3)]
        v.to(v.net(50, c + 10 + ha * 0.6, *L[0], 1.3) | v.net(*L[0], *L[1], 1) | v.net(*L[0], 86, c + 13 + ha * 0.4, 1), ["#a02440", "#ff6a7a"], 0.8)
    v.to(np.hypot(v.xx - 76, v.yy - c - 1 - nq) < 1.3, VAY, 0.05)
    # mắt sáng và gờ
    v.to(v.da_giac([(44, c - 5), (57, c - 1 + nq * 0.4), (52, c + 2), (45, c + 0.6)]), ["#ffffff"] * 2, 1)
    v.to(v.net(49.6, c - 3.4, 50.4, c + 1, 0.9), VAY, 0)
    v.to(v.net(38, c - 9, 60, c - 3 + nq * 0.5, 1.8), VAY, 0.22)
    # hai sừng nhỏ và mào gai
    for x, y, d in ((27, c - 16, 15), (18, c - 12, 12), (36, c - 17, 10)):
        v.to(v.da_giac([(x - 4, y + 1), (x + 3.4, y - 1), (x - d * 0.9, y - d * 0.72)]), VAY, 0.92 - (x - v.xx) / 30)
    return v.vien((34, 34, 48, 255)).anh()


def than_mang():
    """Một đốt thân mãng xà: tròn, vảy chéo, bụng sáng. Vẽ chồng nhiều đốt thành thân."""
    W, H = 34, 34
    v = Ve(W, H)
    r = np.hypot(v.xx - 16.5, v.yy - 16.5)
    # không viền: nhiều đốt chồng khít nhau thành một ống liền, viền do lớp đốt tối nằm dưới lo
    # vảy: ô thoi lệch hàng, mép dưới mỗi vảy tối
    a, b = (v.xx + v.yy) / 5.2, (v.xx - v.yy) / 5.2
    van = np.minimum(a - np.floor(a), 1 - (b - np.floor(b)))
    v.to(r < 15, VAY, 0.8 - (v.yy - 3) / 36 + (van - 0.3) * 0.42)
    v.to((r < 15) & (v.yy < 8) & (v.yy > 4) & (np.abs(v.xx - 16.5) < 8), VAY, 0.92)
    return v.anh()


def vay_mang(k):
    """Rắn linh khí nhỏ uốn mình, ba nhịp, bay thẳng sang phải."""
    W, H = 56, 26
    v = Ve(W, H)
    n = 22
    P = [(4 + i * 1.86, 13 + math.sin(i * 0.52 + k * 2.09) * 4.6 * (1 - i / n * 0.55)) for i in range(n)]
    for i in range(n - 1):
        w = 1.2 + 3.0 * math.sin(min(1, i / 9) * math.pi / 2)
        v.to(v.net(*P[i], *P[i + 1], w), VAY, 0.74 - (v.yy - P[i][1]) / 12 - (0.22 if i % 3 == 0 else 0))
    x, y = P[-1]
    v.to(v.da_giac([(x - 3, y - 5), (x + 5, y - 3.4), (x + 11, y), (x + 5, y + 3.6), (x - 3, y + 5)]), VAY, 0.88 - (v.yy - y) / 16)
    v.to(np.hypot(v.xx - x - 3.4, v.yy - y + 1.4) < 1.2, ["#ffffff"] * 2, 1)
    v.vien((34, 34, 48, 255))
    return v.anh()


def vuot():
    """Vệt vuốt hổ khổng lồ: bốn đường cong thon hai đầu, xám trắng để nhuộm."""
    W, H = 120, 120
    v = Ve(W, H)
    for i, (d, L) in enumerate(((-33, 40), (-12, 52), (10, 52), (32, 42))):
        P = cong([(60 + d - L * 0.62, 60 + d * 0.45 - L * 0.9), (60 + d + 13, 60 + d * 0.45 - 4), (60 + d - L * 0.2, 60 + d * 0.45 + L * 0.95)], 34)
        for j in range(34):
            r = 5.4 * math.sin((j + 0.5) / 34 * math.pi) ** 0.8 + 0.3
            a, b = P[j], P[j + 1]
            m = v.net(a[0], a[1], b[0], b[1], r)
            v.to(m, XAM[1:], 0.52 + (v.xx - a[0]) / (r + 0.6) * 0.5)
    return v.anh()


def khoi():
    """Đám sương độc cuộn, có hai đốm mắt rắn: hình ô chiêu Linh Xà Độc Vụ."""
    W, H = 46, 40
    v = Ve(W, H)
    for x, y, r in ((12, 25, 9), (33, 26, 9), (22, 28, 11), (17, 15, 8.5), (29, 14, 8), (23, 20, 11)):
        d = np.hypot(v.xx - x, v.yy - y) / r
        v.to(d < 1, XAM[1:], 0.95 - d * 0.35 - (v.yy - y) / (r * 3.4) + (v.n - 0.5) * 0.3)
    v.vien((34, 34, 48, 255))
    for x in (17, 29):
        v.to(v.da_giac([(x - 3.4, 20), (x, 17.4), (x + 3.4, 20), (x, 23)]), ["#ffffff"] * 2, 1)
        v.to(v.net(x, 18.6, x, 22, 0.7), XAM, 0)
    return v.anh()


def sprites():
    for ten, n in (("ho_ly", 3), ("ho_ly6", 6)):
        for k in range(8):
            yield f"y/{ten}/0/{k}", ho_doc(k, n), 42, 65
            yield f"y/{ten}/1/{k}", ho_ngang(k, n), 52, 65
            yield f"y/{ten}/2/{k}", ho_doc(k, n, True), 42, 65
    yield "y/cuu_vi", cuu_vi(), 118, 184
    for i, ha in enumerate((0, 9, 17)):
        yield f"y/mang/{i}", dau_mang(ha), 14, 38
    yield "y/mang/than", than_mang(), 17, 17
    for k in range(3):
        yield f"y/ran/{k}", vay_mang(k), 28, 13
    yield "y/vuot", vuot(), 60, 60
    yield "y/khoi", khoi(), 23, 20


if __name__ == "__main__":
    import os

    os.makedirs("ra", exist_ok=True)
    Z = 3
    tam = Image.new("RGBA", (1600, 2700), (86, 104, 96, 255))
    x = y = h = 0
    for n, im, ax, ay in sprites():
        im = im.resize((im.width * Z, im.height * Z), Image.NEAREST) if im.width < 100 else im.resize((im.width * 2, im.height * 2), Image.NEAREST)
        if x + im.width > 1600:
            x, y, h = 0, y + h, 0
        tam.alpha_composite(im, (x, y)) if y + im.height < 2700 else print("tràn", n)
        x += im.width
        h = max(h, im.height)
    tam.save("ra/yeu.png")
