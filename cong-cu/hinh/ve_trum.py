"""Hình tự vẽ cho sáu bí cảnh mới (T28): ba trùm Đằng Yêu, Hỏa Linh, Cốt Kình Hồn và vật cảnh riêng. Hình của dự án, không lấy từ đâu.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/trum.png.
Mỗi trùm bốn khung: 0 và 1 đứng thở, 2 lấy đà, 3 ra đòn. Mặt quay sang phải.
"""
import math

import numpy as np
from PIL import Image

from ve_vat import Ve

LUC = ["#16221a", "#22391f", "#35582a", "#517c36", "#7aa648", "#b2d071"]
GAI = ["#3a2a1c", "#7a5a34", "#c9a868", "#f2e2b0"]
CANH = ["#3c0f2c", "#6d1840", "#a92a54", "#da5474", "#f59aa4", "#ffd6cf"]
XUONG = ["#33424e", "#5c6f7a", "#8ea09f", "#c0cbbd", "#e6ead6", "#fbfbef"]
VANG = ["#4a2c14", "#7c4f1e", "#b27c2c", "#e0b04a", "#f8df8e"]


def cong(pts, n=26):
    """Các điểm trên đường cong Bezier."""
    out = []
    for i in range(n + 1):
        q, t = [np.array(p, float) for p in pts], i / n
        while len(q) > 1:
            q = [a + (b - a) * t for a, b in zip(q, q[1:])]
        out.append(q[0])
    return out


def ong(v, pts, w0, w1, mau, t0=0.62, vang=0.0, n=26):
    """Một ống cong thon dần, sáng ở mép trên, có thể thêm vằn xoắn. Trả về các điểm giữa ống."""
    P = cong(pts, n)
    for i in range(n):
        a, b = P[i], P[i + 1]
        w = w0 + (w1 - w0) * i / n
        m = v.net(a[0], a[1], b[0], b[1], w)
        d = b - a
        L = math.hypot(*d) + 1e-6
        ngang = ((v.xx - a[0]) * d[1] - (v.yy - a[1]) * d[0]) / L  # lệch khỏi trục
        huong = 1 if d[0] >= 0 else -1
        t = t0 + huong * ngang / (w + 0.5) * 0.36 + (v.n - 0.5) * 0.3
        if vang:
            t = t - vang * (np.sin(i * 1.15 + ngang * 0.8) > 0.55)
        v.to(m, mau, t)
    return P


def gai_nhon(v, P, w0, w1, moi, dai, mau=GAI, hai=True):
    """Gai nhọn mọc hai bên một ống."""
    n = len(P) - 1
    for k, i in enumerate(range(2, n - 1, moi)):
        a, b = P[i], P[i + 1]
        d = b - a
        d = d / (math.hypot(*d) + 1e-6)
        nx, ny = -d[1], d[0]
        w = w0 + (w1 - w0) * i / n
        for s in (1, -1) if hai else (1 if k % 2 else -1,):
            g = a + np.array([nx, ny]) * s * w
            h = g + np.array([nx, ny]) * s * dai + d * dai * 0.5
            v.to(v.da_giac([tuple(g - d * 2.1), tuple(h), tuple(g + d * 2.1)]), mau, 0.5 + (v.n - 0.5) * 0.4 + (dai - np.hypot(v.xx - h[0], v.yy - h[1])) / dai * 0.4)


def la(v, x, y, th, dai, rong, mau=LUC, sang=0.62):
    """Một chiếc lá nhọn hai đầu có gân."""
    c, s = math.cos(th), math.sin(th)
    u = (v.xx - x) * c + (v.yy - y) * s
    q = -(v.xx - x) * s + (v.yy - y) * c
    m = (u > 0) & (u < dai) & (np.abs(q) < rong * np.sin(np.clip(u / dai, 0, 1) * math.pi) ** 0.8)
    v.to(m, mau, sang - q / rong * 0.28 - (np.abs(q) < 0.7) * 0.25 + (v.n - 0.5) * 0.2)


def dang_yeu(k):
    """Đằng Yêu: bụi dây gai quấn thành thân, đầu là đóa hoa ăn thịt, hai tay dây roi."""
    W, H = 152, 132
    v = Ve(W, H)
    cx = 76
    th = [0.0, 1.0, -1.0, 2.4][k]  # nhịp đung đưa
    ha = [0.34, 0.42, 0.62, 1.0][k]  # miệng mở
    hx_, hy = cx + [0, 1, -5, 9][k], [46, 44, 42, 50][k]
    # rễ tỏa trên đất
    for x1, y1, w in ((14, 122, 6), (36, 127, 7), (58, 129, 6), (96, 129, 6), (118, 127, 7), (139, 121, 6), (4, 113, 4), (149, 112, 4)):
        ong(v, [(cx + (x1 - cx) * 0.18, 106), (cx + (x1 - cx) * 0.55, 108 + (y1 - 118) * 0.2), (x1, y1)], w, 1.4, LUC, 0.52, 0.2, 18)
    # tay dây phía sau
    P = ong(v, [(cx - 10, 92), (cx - 42 - th * 2, 92), (cx - 58, 52 + th * 3), (cx - 40 - th * 5, 26 - th * 4)], 6.4, 2.0, LUC, 0.5, 0.22)
    gai_nhon(v, P, 6.4, 2.0, 3, 5.4)
    # thân: ba dây to xoắn vào nhau
    for i, (a, b) in enumerate(((-15, 13), (15, -12), (0, 3))):
        ong(v, [(cx + a, 116), (cx + a * 1.5, 92), (cx + b * 1.4, 74), (hx_ + b * 0.4, hy + 12)], 12.5 - i, 8, LUC, 0.5 + i * 0.07, 0.24)
    for x, y, a in ((cx - 18, 98, 2.7), (cx + 19, 94, 0.5), (cx - 12, 78, -2.6), (cx + 15, 74, -0.6), (cx + 2, 108, 1.3)):
        la(v, x, y, a, 19, 6.2)
    # tay dây phía trước, khung ra đòn thì quất tới
    if k == 3:
        p2 = [(cx + 12, 90), (cx + 42, 96), (cx + 66, 84), (cx + 73, 60)]
    elif k == 2:
        p2 = [(cx + 12, 90), (cx + 50, 86), (cx + 62, 40), (cx + 34, 14)]
    else:
        p2 = [(cx + 12, 90), (cx + 46 + th * 2, 90), (cx + 62, 54 - th * 3), (cx + 42 + th * 5, 28 + th * 4)]
    P = ong(v, p2, 7.2, 2.2, LUC, 0.6, 0.22)
    gai_nhon(v, P, 7.2, 2.2, 3, 6)
    # cánh hoa sau đầu
    n = 9
    for i in range(n):
        a = -math.pi / 2 + (i - (n - 1) / 2) * 0.60 + th * 0.03
        L = (30 if i % 2 else 34) + ha * 4
        px, py = hx_ + math.cos(a) * L * 0.52, hy + math.sin(a) * L * 0.5
        c, s = math.cos(a), math.sin(a)
        u = (v.xx - px) * c + (v.yy - py) * s
        q = -(v.xx - px) * s + (v.yy - py) * c
        m = (u / (L * 0.56)) ** 2 + (q / 10.5) ** 2 < 1
        v.to(m, CANH, 0.42 + u / L * 0.5 - np.abs(q) / 10.5 * 0.16 - (np.abs(q) < 0.8) * 0.2 + (v.n - 0.5) * 0.3 - (0.12 if i % 2 else 0))
        v.to(m & ((u / (L * 0.56)) ** 2 + (q / 10.5) ** 2 > 0.82), CANH, 0.12 + u / L * 0.4)
    # đầu hoa: bầu tròn, miệng há đầy răng
    r = np.hypot((v.xx - hx_) / 20, (v.yy - hy) / 18)
    v.to(r < 1, CANH, 0.62 - (v.yy - hy) / 40 - (v.xx - hx_) / 70 + (v.n - 0.5) * 0.24)
    v.to((r < 1) & (r > 0.9), CANH, 0.24)
    mh = 4 + ha * 8.5
    mm = ((v.xx - hx_ - 2) / 15) ** 2 + ((v.yy - hy - 4) / mh) ** 2
    v.to(mm < 1, ["#12060e", "#260a18", "#47122a"], 0.2 + (v.yy - hy + 4) / 30)
    for i in range(7):  # răng trên dưới
        x = hx_ + 2 + (i - 3) * 4.2
        e = mh * math.sqrt(max(0, 1 - ((x - hx_ - 2) / 15) ** 2))
        d = 3.4 + ha * 2.6
        v.to(v.da_giac([(x - 2, hy + 4 - e), (x + 2, hy + 4 - e), (x, hy + 4 - e + d)]), GAI, 0.95)
        v.to(v.da_giac([(x - 2 + 2, hy + 4 + e), (x + 4, hy + 4 + e), (x + 2, hy + 4 + e - d * 0.85)]), GAI, 0.8)
    for x in (-9.5, 9.5):  # mắt vàng
        e = np.hypot((v.xx - hx_ - x) / 4.2, (v.yy - hy + 9 + abs(x) * 0.02 + (v.xx - hx_ - x) * (0.25 if x > 0 else -0.25) * -1) / 2.7)
        v.to(e < 1, ["#ff9a2a", "#ffd24a", "#fff6b8"], 1.1 - e * 0.8)
        v.to((np.abs(v.xx - hx_ - x - 0.6) < 0.9) & (e < 0.95), ["#1a0a10", "#1a0a10"], 0.5)
    return v.vien().anh()


LUA = ["#7a1408", "#c42a0c", "#ee5a14", "#ff9226", "#ffc94a", "#fff0a0", "#fffbe8"]


def ngon(v, x, y, r, cao, ph, lech=0.0):
    """Độ sâu của một ngọn lửa hình giọt: lớn hơn 0 là ở trong, tới 1 ở lõi."""
    t = np.clip((y - v.yy) / cao, -0.4, 1.0)
    tam = x + np.sin(t * 4.2 + ph) * r * 0.24 * np.clip(t, 0, 1) + lech * np.clip(t, 0, 1) ** 1.5
    rong = r * np.where(t < 0, np.sqrt(np.clip(1 - (t / 0.4) ** 2, 0, 1)), (1 - np.clip(t, 0, 1) ** 1.5) * (1 + 0.12 * np.sin(t * 9 + ph * 1.7)))
    return np.where((v.yy > y + 0.38 * cao) | (v.yy < y - cao), -9.0, 1 - np.abs(v.xx - tam) / np.maximum(rong, 0.5))


def hoa_linh(k):
    """Hỏa Linh: thân lửa hình giọt, hai tay lửa, sừng lửa, mặt nạ than đen có mắt trắng rực."""
    W, H = 124, 136
    v = Ve(W, H)
    cx = 62
    ph = [0.0, 1.7, 3.1, 4.6][k]
    f = np.full((H, W), -9.0)
    add = lambda *a: np.maximum(f, ngon(v, *a), out=f)
    add(cx, 104, 27, 92, ph)
    add(cx - 13, 98, 17, 74, ph + 1.1, -12)
    add(cx + 13, 98, 17, 78, ph + 2.3, 12)
    add(cx - 24, 108, 11, 44, ph + 3.0, -9)
    add(cx + 24, 108, 11, 42, ph + 0.6, 9)
    # sừng
    add(cx - 14, 56, 7, 40 + 4 * math.sin(ph), ph, -13)
    add(cx + 14, 56, 7, 40 - 4 * math.sin(ph), ph + 2, 13)
    # tay: đứng thì xòe, lấy đà thì giơ cao, ra đòn thì vươn tới trước
    tay = [((-44, 62), (45, 60)), ((-46, 66), (47, 63)), ((-38, 30), (40, 26)), ((-34, 74), (55, 74))][k]
    for x1, y1 in tay:
        P = cong([(cx + (10 if x1 > 0 else -10), 82), (cx + x1 * 0.75, 90), (cx + x1, y1)], 14)
        for i, p in enumerate(P):
            r = 9.5 - 3.2 * abs(i - 9) / 9 + (3.2 if i > 11 else 0)
            f = np.maximum(f, 1 - np.hypot(v.xx - p[0], v.yy - p[1]) / r)
        for d in (-6, 0, 6):  # ngón lửa
            f = np.maximum(f, ngon(v, cx + x1 + d, y1 + 2, 3.8, 17, ph + d, d * 0.8))
    f = f + (v.n - 0.5) * 0.34
    m = f > 0
    v.to(m, LUA, np.clip(f, 0, 1) ** 0.72 * 0.92 + 0.02)
    # mảnh than trôi quanh người
    rs = np.random.RandomState(40 + k)
    for i in range(15):
        a = i * 0.42 + ph * 0.4
        x, y = cx + math.cos(a) * rs.uniform(34, 52), 70 + math.sin(a) * rs.uniform(24, 46)
        q = rs.uniform(1.0, 2.5)
        v.to(np.hypot(v.xx - x, v.yy - y) < q, LUA, 0.72)
    # mặt nạ than
    hy = 60 + [0, 1, -2, 3][k]
    g = np.hypot((v.xx - cx) / 17.5, (v.yy - hy) / 15) + np.clip((v.yy - hy - 5) / 34, 0, 1) * np.abs(v.xx - cx) / 13
    THAN = ["#120a10", "#22131a", "#3a2024", "#5c3230"]
    v.to(g < 1, THAN, 0.62 - (v.yy - hy) / 34 + (v.n - 0.5) * 0.5)
    v.to((g < 1) & (g > 0.86), ["#8a2410", "#e0581c"], 0.7)
    for s in (-1, 1):
        e = v.da_giac([(cx + s * 3.4, hy - 0.4), (cx + s * 11.6, hy - 6.6), (cx + s * 10.6, hy + 1.8), (cx + s * 4.6, hy + 2.8)])
        v.to(e, ["#ffd24a", "#fff6b8", "#ffffff"], 1.0 - np.abs(v.yy - hy + 2) / 9)
    mo = [1.5, 1.8, 2.8, 4.8][k]  # miệng nứt
    q = np.abs(v.yy - hy - 8 - np.sin((v.xx - cx) * 0.9) * 1.1) < mo * np.clip(1 - np.abs(v.xx - cx) / 8.6, 0, 1)
    v.to(q, ["#ff9226", "#ffe07a"], 0.9 - np.abs(v.xx - cx) / 12)
    # viền đỏ sẫm chứ không viền mực, cho ra lửa
    return v.vien((92, 14, 10, 255)).anh()


def cot_kinh(k):
    """Cốt Kình Hồn: hồn cá voi khổng lồ, da là màn sáng lam, xương hiện bên trong."""
    W, H = 246, 128
    v = Ve(W, H)
    uon = [0.0, 3.0, -3.0, 5.0][k]
    ha = [5, 7, 15, 11][k]  # hàm mở
    # trục thân: đuôi bên trái cong lên, đầu bên phải
    truc = cong([(18, 44 - uon * 2.4), (66, 66 + uon), (124, 54), (186, 58)], 40)
    # thân linh khí mờ: vẽ trước, nửa trong
    f = np.zeros((H, W))
    for i, p in enumerate(truc):
        u = i / 40
        r = 5 + 33 * math.sin(min(1, u * 1.18) * math.pi * 0.5) ** 1.5
        f = np.maximum(f, 1 - np.hypot(v.xx - p[0], (v.yy - p[1] - r * 0.24) / 1.0) / r)
    f = np.maximum(f, 1 - np.hypot((v.xx - 196) / 1.42, v.yy - 62) / 33)
    # vây đuôi và vây ngực
    for a, b, c in (((20, 44 - uon * 2.4), (2, 18 - uon * 3), (40, 26 - uon * 2)), ((20, 44 - uon * 2.4), (0, 66 - uon * 2), (36, 60 - uon))):
        f = np.maximum(f, v.da_giac([a, b, c]) * 0.42)
    f = np.maximum(f, v.da_giac([(140, 84), (120, 122 + uon), (164, 92)]) * 0.42)
    da = f > 0
    HON = ["#1b4a78", "#2a6f9e", "#48a0c4", "#86d2de", "#c8f4ee"]
    v.to(da, HON, 0.2 + (1 - np.clip(f * 1.9, 0, 1)) * 0.8 + (v.n - 0.5) * 0.35)
    al = np.where(da, 96 + (1 - np.clip(f * 2.2, 0, 1)) * 92, 0)
    v.a[..., 3] = al.astype(np.uint8)
    # vệt sáng dọc bụng
    for j in range(5):
        y0 = 78 + j * 5
        m = da & (np.abs(v.yy - y0 - np.sin(v.xx * 0.03 + j) * 2.5 + (v.xx - 150) ** 2 * 0.0011) < 0.8) & (v.xx > 118) & (v.xx < 226)
        v.a[m] = (150, 226, 232, 200)
    g = Ve(W, H)  # xương vẽ riêng một lớp cho có viền
    # sống lưng từng đốt
    for i in range(3, 39, 2):
        p, q = truc[i], truc[i + 1]
        w = 2.4 + 3.4 * math.sin(i / 40 * math.pi * 0.62)
        g.to(np.hypot((g.xx - p[0]) / 1.05, g.yy - p[1] + 5) < w, XUONG, 0.86 - (g.yy - p[1] + 5) / (w * 2.6))
        g.to(g.net(p[0], p[1] - 5 - w, p[0] - 3, p[1] - 9 - w * 1.6, 1.3), XUONG, 0.9)
        del q
    # sườn cong xuống
    for i in range(16, 37, 3):
        p = truc[i]
        L = 17 + 21 * math.sin((i - 13) / 26 * math.pi) ** 0.8
        ong(g, [(p[0], p[1] - 3), (p[0] + 9, p[1] + L * 0.35), (p[0] + 4, p[1] + L * 0.8), (p[0] - 7, p[1] + L + 3)], 2.6, 1.1, XUONG, 0.74, 0, 14)
    # xương vây ngực, vây đuôi
    for x1, y1 in ((122, 116 + uon), (130, 118 + uon), (140, 114 + uon)):
        g.to(g.net(147, 88, x1, y1, 1.7), XUONG, 0.8 - (g.yy - 88) / 80)
    for x1, y1 in ((5, 21 - uon * 3), (13, 22 - uon * 3), (3, 62 - uon * 2), (12, 62 - uon * 2)):
        g.to(g.net(21, 43 - uon * 2.4, x1, y1, 1.6), XUONG, 0.85)
    # hộp sọ: trán dài thuôn tới mõm, hốc mắt, hàm dưới
    so = g.da_giac([(180, 40), (194, 34), (210, 38), (230, 52), (243, 64), (238, 70), (214, 70), (196, 74), (182, 68), (176, 54)])
    g.to(so, XUONG, 0.82 - (g.yy - 40) / 62 + (g.n - 0.5) * 0.3)
    g.to(so & (np.abs(g.yy - 58 - (g.xx - 200) * 0.18) < 0.9) & (g.xx > 204), XUONG, 0.25)
    ham = g.da_giac([(184, 74 + ha * 0.2), (198, 80 + ha * 0.5), (222, 78 + ha * 0.9), (241, 70 + ha), (238, 77 + ha), (216, 87 + ha), (194, 88 + ha * 0.5), (180, 80)])
    g.to(ham, XUONG, 0.72 - (g.yy - 74) / 60 + (g.n - 0.5) * 0.3)
    for i in range(8):  # răng tấm
        x = 204 + i * 4.6
        g.to(g.net(x, 70, x - 0.6, 73.5 + ha * 0.3, 1.0), XUONG, 0.98)
    hm = np.hypot((g.xx - 194) / 8.4, (g.yy - 57) / 7.4)
    g.to(hm < 1, ["#0a1826", "#143048"], 0.5)
    g.to(np.hypot(g.xx - 195.5, g.yy - 57) < 4.4 - (0.8 if k == 1 else 0), ["#1fa8c8", "#6ff0f0", "#f0ffff"], 1.15 - np.hypot(g.xx - 195.5, g.yy - 57) / 5)
    g.vien((18, 40, 62, 255))
    im = v.anh()
    im.alpha_composite(g.anh())
    # viền sáng quanh da
    a = np.array(im)
    m = a[..., 3] > 0
    p = np.pad(m, 1)
    o = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m
    a[o] = (168, 240, 240, 190)
    return Image.fromarray(a)


# ---- vật cảnh
def day_gai():
    """Bó dây gai chắn cửa."""
    W, H = 64, 62
    v = Ve(W, H)
    for i, (pts, w) in enumerate((([(6, 56), (4, 20), (34, 10), (54, 26)], 5), ([(58, 56), (62, 22), (30, 4), (10, 26)], 5), ([(20, 58), (22, 30), (46, 34), (44, 10)], 4.6), ([(44, 58), (40, 36), (16, 38), (18, 12)], 4.6), ([(4, 44), (24, 52), (42, 40), (60, 46)], 4.2))):
        P = ong(v, pts, w, w * 0.6, LUC, 0.46 + i * 0.05, 0.22)
        gai_nhon(v, P, w, w * 0.6, 4, 5)
    for x, y, a in ((12, 22, -2.2), (50, 20, -0.8), (32, 34, -1.6), (18, 48, 2.8), (48, 46, 0.4)):
        la(v, x, y, a, 13, 4.6)
    return v.vien().anh()


def linh_qua():
    """Linh quả: quả ngọc đỏ cam trên cuống có hai lá."""
    W, H = 34, 40
    v = Ve(W, H)
    ong(v, [(17, 16), (17, 9), (22, 5)], 1.8, 1.2, LUC, 0.6, 0, 8)
    la(v, 18, 10, -2.7, 13, 4.4)
    la(v, 19, 9, -0.35, 13, 4.4)
    r = np.hypot((v.xx - 17) / 11.5, (v.yy - 25) / 11)
    QUA = ["#7a1c18", "#c23a22", "#f0702c", "#ffab44", "#ffe28a", "#fffbe0"]
    v.to(r < 1, QUA, 0.72 - (v.xx - 17) / 40 - (v.yy - 25) / 28 - np.clip(r - 0.7, 0, 1) * 0.8)
    v.to(np.hypot((v.xx - 12.5) / 3.4, (v.yy - 20) / 2.6) < 1, QUA, 1.0)
    return v.vien().anh()


def suon(cao=1.0):
    """Một chiếc sườn cá voi dựng lên khỏi mặt đất, cong vào trong."""
    W, H = 70, 128
    v = Ve(W, H)
    P = ong(v, [(20, 122), (4, 84), (14, 34), (62, 8)], 9.5, 3.0, XUONG, 0.6, 0, 34)
    # vết nứt và rêu biển bám
    for i in (7, 15, 22):
        p = P[i]
        v.to(v.net(p[0] - 5, p[1] - 1, p[0] + 5, p[1] + 2, 0.8) & (v.a[..., 3] > 0), XUONG, 0.18)
    m = (v.a[..., 3] > 0) & (v.yy > 88) & (v.n > 0.52)
    v.to(m, ["#1f4a48", "#2f7a6a", "#66b48c"], v.n + 0.1)
    v.to(((v.xx - 21) / 17) ** 2 + ((v.yy - 120) / 6.4) ** 2 < 1, ["#2a3440", "#46545c", "#6c7a78"], 0.75 - (v.yy - 116) / 14)
    im = v.vien().anh()
    return im if cao == 1 else im.resize((round(W * cao), round(H * cao)), Image.NEAREST)


def dau_kinh():
    """Sọ cá voi khổng lồ nằm ở cuối hang, hốc mắt còn sáng."""
    W, H = 214, 132
    v = Ve(W, H)
    so = v.da_giac([(18, 66), (34, 34), (66, 16), (104, 14), (142, 30), (176, 60), (206, 92), (200, 104), (160, 100), (120, 104), (84, 112), (48, 110), (24, 94)])
    v.to(so, XUONG, 0.84 - (v.yy - 20) / 130 - (v.xx - 60) / 600 + (v.n - 0.5) * 0.34)
    for x0, y0, x1, y1 in ((96, 52, 196, 92), (90, 66, 180, 97), (70, 24, 110, 40), (40, 44, 60, 30)):
        v.to(v.net(x0, y0, x1, y1, 1.2) & so, XUONG, 0.22)
        v.to(v.net(x0, y0 + 2, x1, y1 + 2, 0.8) & so, XUONG, 0.95)
    v.to(((v.xx - 62) / 20) ** 2 + ((v.yy - 66) / 17) ** 2 < 1, XUONG, 0.3 + (v.yy - 52) / 50)
    v.to(((v.xx - 62) / 16.5) ** 2 + ((v.yy - 66) / 13.5) ** 2 < 1, ["#07121e", "#0e2436", "#18405a"], 0.3 + (v.yy - 60) / 40)
    v.to(np.hypot(v.xx - 63, v.yy - 67) < 5.5, ["#1f8aa8", "#66e4e8", "#eaffff"], 1.1 - np.hypot(v.xx - 63, v.yy - 67) / 6.4)
    ham = v.da_giac([(40, 112), (84, 116), (124, 109), (164, 106), (200, 108), (194, 118), (150, 121), (104, 128), (54, 126)])
    v.to(ham, XUONG, 0.66 - (v.yy - 108) / 40 + (v.n - 0.5) * 0.3)
    m = (v.a[..., 3] > 0) & (v.yy > 84) & (v.n > 0.6)
    v.to(m, ["#1f4a48", "#2f7a6a", "#66b48c"], v.n)
    return v.vien().anh()


def quan_tai(mo=False):
    """Quan tài đá dát vàng của Sa Táng Địa Cung, nằm chéo; mo thì nắp lệch, bên trong tối."""
    W, H = 92, 62
    v = Ve(W, H)
    DA = ["#3a2c24", "#5c4836", "#84694c", "#ac8c64", "#d2b486"]
    m = v.da_giac([(8, 30), (70, 18), (86, 28), (86, 42), (26, 56), (8, 44)])
    v.to(m, DA, 0.5 - (v.yy - 34) / 44 + (v.n - 0.5) * 0.3)
    nap = v.da_giac([(8, 29), (70, 17), (86, 28), (26, 43)])
    v.to(nap, DA, 0.86 + (v.n - 0.5) * 0.3)
    if mo:
        v.to(v.da_giac([(15, 30), (68, 20), (78, 27), (28, 39)]), ["#0c0809", "#1c1212", "#2e1e1a"], 0.3 + (v.yy - 24) / 30)
        n2 = v.da_giac([(4, 18), (58, 5), (72, 14), (20, 28)])
        v.to(n2, DA, 0.92 + (v.n - 0.5) * 0.3)
        v.to(v.da_giac([(20, 28), (72, 14), (72, 19), (20, 33)]), DA, 0.3)
        d = -11
    else:
        d = 0
    # băng vàng và mặt người khắc trên nắp
    for t in (0.2, 0.46, 0.76):
        x0, y0 = 8 + 62 * t + (0 if not mo else -4), 29 - 12 * t + d
        v.to(v.net(x0 + 1, y0 + 1, x0 + 17, y0 + 13, 1.6) & (v.a[..., 3] > 0), VANG, 0.85)
    x, y = 60 + (-6 if mo else 0), 26 + d
    v.to(((v.xx - x) / 8) ** 2 + ((v.yy - y) / 5) ** 2 < 1, VANG, 0.9 - (v.yy - y + 3) / 14)
    for e in (-3, 2):
        v.to(np.hypot(v.xx - x - e, v.yy - y) < 1.1, ["#1a100c", "#1a100c"], 0.5)
    for x0 in range(14, 82, 11):  # chữ khắc hông
        y0 = 47 - (x0 - 26) * 0.23 if x0 > 26 else 42 + (x0 - 10) * 0.4
        v.to(v.net(x0, y0, x0 + 4, y0 + 3, 0.9) & (v.a[..., 3] > 0), VANG, 0.7)
    return v.vien().anh()


def cot_ngoc(gay=False):
    """Cột cung điện dưới nước: đá xanh ngọc, san hô bám chân; gay thì gãy nửa trên."""
    W, H = 44, 100
    v = Ve(W, H)
    NG = ["#12343e", "#1f5a62", "#348a86", "#62b8a4", "#a8e4c8", "#e6fbe8"]
    y0 = 46 if gay else 14
    dinh = y0 + (np.sin(v.xx * 0.8) * 3 + (v.n - 0.5) * 9 if gay else 0)
    m = (np.abs(v.xx - 22) < 9.5) & (v.yy > dinh) & (v.yy < 88)
    v.to(m, NG, 0.58 - (v.xx - 22) / 9.5 * 0.3 + np.sin(v.xx * 1.5) * 0.12 + (v.n - 0.5) * 0.24)
    # rồng nổi quấn quanh thân
    for i in range(60):
        t = i / 60
        y = 84 - t * (84 - y0 - 6)
        q = math.sin(t * 13)
        if math.cos(t * 13) > -0.25:
            v.to(np.hypot(v.xx - 22 - q * 9, v.yy - y) < 2.3, NG, 0.95 - abs(q) * 0.12)
    for a, b, w in ((86, 95, 14), (80, 87, 12)) + (() if gay else ((8, 15, 13), (14, 20, 11))):
        v.to((np.abs(v.xx - 22) < w) & (v.yy >= a) & (v.yy < b), NG, 0.8 - (v.yy - a) / (b - a) * 0.5 - (v.xx - 22) / w * 0.14)
    for x, h, c in ((9, 14, "#d8586e"), (35, 11, "#e89a5a"), (31, 17, "#d8586e")):
        for d in (-3, 0, 3):
            v.to(v.net(x, 95, x + d, 95 - h + abs(d), 1.7), ["#7a2440", c, "#ffd0b8"], 0.5 + (95 - v.yy) / 30)
    return v.vien().anh()


def trai_ngoc():
    """Trai khổng lồ hé miệng, ngọc sáng bên trong."""
    W, H = 62, 48
    v = Ve(W, H)
    VO = ["#2a2a4a", "#4a4a78", "#7a78a8", "#aeaad0", "#e0dcf0"]
    r = np.hypot((v.xx - 31) / 28, (v.yy - 22) / 19)
    th = np.arctan2(v.yy - 38, v.xx - 31)
    tren = (r < 1 + 0.05 * np.sin(th * 14)) & (v.yy < 26)
    v.to(tren, VO, 0.72 - (v.yy - 6) / 46 + np.sin(th * 14) * 0.2)
    v.to(((v.xx - 31) / 23) ** 2 + ((v.yy - 27) / 9) ** 2 < 1, ["#5a2a4a", "#a04a6e", "#e08a9c"], 0.3 + (v.yy - 22) / 20)
    v.to(np.hypot(v.xx - 31, v.yy - 25) < 6, ["#a8c8e8", "#e0f0ff", "#ffffff"], 1.1 - np.hypot(v.xx - 29.5, v.yy - 23.5) / 8)
    d = ((v.xx - 31) / 28) ** 2 + ((v.yy - 33) / 11) ** 2 < 1
    v.to(d & (v.yy > 31 + np.sin(v.xx * 0.7) * 1.6), VO, 0.7 - (v.yy - 32) / 18 + np.sin(v.xx * 0.7) * 0.18)
    return v.vien().anh()


def sprites():
    out = []
    for n, f, ay in (("dang_yeu", dang_yeu, 124), ("hoa_linh", hoa_linh, 126), ("cot_kinh", cot_kinh, 116)):
        for k in range(4):
            im = f(k)
            out.append((f"bc/{n}/{k}", im, im.width / 2, ay))
    for n, im in (("day_gai", day_gai()), ("suon", suon()), ("dau_kinh", dau_kinh()), ("quan_tai", quan_tai()), ("quan_tai_mo", quan_tai(True)),
                  ("cot_ngoc", cot_ngoc()), ("cot_ngoc_gay", cot_ngoc(True)), ("trai_ngoc", trai_ngoc())):
        ax = {"suon": 21}.get(n, im.width / 2)
        out.append(("p/" + n, im, ax, im.height - 5))
    q = linh_qua()
    out.append(("bc/qua", q, 17, 25))
    return out


if __name__ == "__main__":
    ds = sprites()
    im = Image.new("RGB", (1500, 1240), (74, 84, 78))
    x = y = h = 0
    for n, s, _, _ in ds:
        s = s.resize((s.width * 2, s.height * 2), Image.NEAREST)
        if x + s.width > im.width:
            x, y, h = 0, y + h + 8, 0
        im.paste(s, (x, y), s)
        x += s.width + 8
        h = max(h, s.height)
    im.save("ra/trum.png")
