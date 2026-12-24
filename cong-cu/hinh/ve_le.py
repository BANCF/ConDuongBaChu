"""Hình của phúc lợi, lễ và kỳ ngộ (T41): hộp quà, Duyên Ngọc, vật của năm lễ, áo ngoại trang, khối đá trời.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/le.png.
"""
import math

import numpy as np
from PIL import Image

from ve_do import Cv, GOLD, INK, disc

RED = [(92, 14, 24), (150, 26, 34), (206, 52, 48), (240, 104, 82), (255, 176, 140)]
PINK = [(122, 30, 82), (184, 58, 122), (232, 108, 164), (255, 166, 204), (255, 226, 240)]
ICE = [(44, 92, 142), (84, 148, 196), (138, 200, 232), (196, 234, 250), (250, 254, 255)]


def qua():
    """Hộp quà đỏ thắt nơ vàng"""
    cv = Cv(30, 30)
    cv.r(4, 13, 22, 14, RED[2])
    cv.r(4, 13, 4, 14, RED[3])
    cv.r(22, 13, 4, 14, RED[1])
    cv.r(4, 25, 22, 2, RED[0])
    cv.r(2, 9, 26, 5, RED[2])
    cv.r(2, 9, 26, 1, RED[4])
    cv.r(2, 13, 26, 1, RED[0])
    cv.r(13, 9, 4, 18, GOLD[3])
    cv.r(13, 9, 1, 18, GOLD[4])
    cv.r(16, 9, 1, 18, GOLD[1])
    for s in (-1, 1):
        for t in range(40):
            a = t / 40 * math.tau
            x, y = 15 + s * (5 + 4.6 * math.cos(a)), 6 + 3.2 * math.sin(a) - s * 0
            cv.r(round(x) - 1, round(y) - 1, 2, 2, GOLD[3] if math.sin(a) < 0.2 else GOLD[1])
    cv.r(13, 5, 4, 4, GOLD[4])
    cv.r(15, 7, 2, 2, GOLD[2])
    cv.outline()
    return cv.im()


def duyen_ngoc():
    """Duyên Ngọc: hai mảnh ngọc ôm nhau, một hồng một trắng, đội mũ vàng, buộc tua đỏ"""
    cv = Cv(28, 32)
    W = [(150, 128, 158), (206, 188, 212), (238, 228, 242), (255, 255, 255)]
    R, cx, cy = 10.2, 14, 15

    def f(x, y, d):
        # ranh giới hai mảnh uốn theo hình chữ S
        u, v = x - cx, y - cy
        hong = u < 0
        if math.hypot(u, v + R / 2) < R / 2:
            hong = True
        elif math.hypot(u, v - R / 2) < R / 2:
            hong = False
        k = (u * 0.5 + v * 0.87) / R
        i = 3 if k < -0.5 else 2 if k < 0.15 else 1 if k < 0.62 else 0
        if math.hypot(u, v + R / 2) < 1.7:
            return W[3]
        if math.hypot(u, v - R / 2) < 1.7:
            return PINK[1]
        return PINK[i + 1] if hong else W[i]

    disc(cv, cx, cy, R, f)
    cv.r(8, 9, 3, 2, (255, 255, 255))
    cv.r(10, 3, 8, 3, GOLD[3])
    cv.r(10, 5, 8, 1, GOLD[1])
    cv.r(13, 0, 2, 3, GOLD[2])
    cv.r(12, 25, 4, 2, GOLD[2])
    for i, x in enumerate((11, 13, 15)):
        cv.r(x, 27, 2, 3 + (i == 1), RED[3 if i % 2 else 2])
    cv.outline()
    return cv.im()


def bang_hoa():
    """Băng Hoa: hoa tuyết sáu cánh dày, giữa có lõi sáng"""
    cv = Cv(30, 30)
    c = 15
    for i in range(6):
        a = math.radians(i * 60 - 90)
        for t in range(0, 26):
            r = t / 2
            x, y = c + r * math.cos(a), c + r * math.sin(a)
            col = ICE[4 if r > 9 else 3 if r > 4 else 2]
            cv.r(round(x) - 1, round(y) - 1, 2, 2, col)
        for r0, l in ((6, 4), (9.5, 3)):
            for s in (-1, 1):
                b = a + s * math.radians(55)
                for t in range(l * 2):
                    x = c + r0 * math.cos(a) + t / 2 * math.cos(b)
                    y = c + r0 * math.sin(a) + t / 2 * math.sin(b)
                    cv.p(round(x), round(y), ICE[3 if s < 0 else 1])
    disc(cv, c, c, 3.2, lambda x, y, d: ICE[4] if d < 1.8 else ICE[2])
    cv.outline((30, 54, 92))
    return cv.im()


def dao_phu():
    """Đào Phù: thẻ gỗ đào treo dây đỏ, vẽ cành hoa"""
    cv = Cv(26, 32)
    W = [(96, 52, 30), (146, 86, 48), (196, 130, 78), (232, 178, 118)]
    cv.poly([(6, 8), (20, 8), (22, 11), (22, 28), (4, 28), (4, 11)], W[2])
    cv.r(4, 11, 2, 17, W[3])
    cv.r(20, 11, 2, 17, W[1])
    cv.r(4, 26, 18, 2, W[0])
    cv.r(6, 13, 14, 12, RED[2])
    cv.r(6, 13, 14, 1, RED[3])
    for x, y in ((9, 22), (10, 21), (11, 20), (12, 19), (13, 18), (14, 17), (15, 16)):
        cv.p(x, y, (74, 34, 26))
    for x, y in ((10, 17), (15, 20), (16, 15)):
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            cv.p(x + dx, y + dy, PINK[4])
        cv.p(x, y, GOLD[3])
    for t in range(30):
        a = math.pi + t / 30 * math.pi
        cv.p(round(13 + 5 * math.cos(a)), round(7 + 5 * math.sin(a)), RED[3])
    cv.r(12, 6, 2, 3, RED[3])
    cv.outline()
    return cv.im()


def ngu_sac():
    """Ngũ Sắc Tuyến: vòng dây năm màu bện, thắt nút có tua"""
    cv = Cv(30, 30)
    C = [(226, 66, 58), (246, 196, 72), (92, 188, 92), (74, 142, 226), (248, 248, 250)]
    n = 90
    for t in range(n):
        a = t / n * math.tau
        for k in range(4):
            r = 9 + k * 0.95
            x, y = 14.5 + r * math.cos(a), 12.5 + r * math.sin(a) * 0.95
            c = C[int((t + k * 4) / 6) % 5]
            f = 0.62 if k == 0 else 0.86 if k == 3 else 1
            cv.p(round(x), round(y), tuple(int(v * f) for v in c))
    for i, c in enumerate(C):
        x = 10 + i * 2
        cv.r(x, 24, 1, 5 - abs(i - 2), c)
        cv.r(x + 1, 24, 1, 4 - abs(i - 2), tuple(int(v * 0.7) for v in c))
    cv.r(11, 21, 7, 4, C[0])
    cv.r(12, 21, 5, 1, RED[4])
    cv.outline()
    return cv.im()


def long_thuoc():
    """Lông Thước: lông chim đen ánh lam, cuống trắng"""
    cv = Cv(28, 32)
    B = [(18, 20, 40), (34, 42, 84), (56, 84, 150), (108, 160, 220)]
    n = 60
    for t in range(n + 1):
        k = t / n
        x, y = 22 - 15 * k, 2 + 23 * k + 2 * math.sin(k * 3)
        w = 5.4 * math.sin(min(1, k * 1.25 + 0.12) * math.pi) ** 0.7 if k < 0.86 else 0
        for j in range(-int(w * 2), int(w * 2) + 1):
            u = j / 2
            c = B[3 if u < -w * 0.55 else 2 if u < -w * 0.1 else 1 if u < w * 0.6 else 0]
            if (t + abs(j)) % 13 == 0 and abs(u) > w * 0.5:
                continue
            cv.p(round(x + u * 0.84), round(y + u * 0.55), c)
    for t in range(n + 14):
        k = t / n
        x, y = 22 - 15 * k, 2 + 23 * k + 2 * math.sin(min(k, 1) * 3)
        cv.p(round(x), round(y), (236, 238, 246) if k > 0.55 else (176, 196, 226))
    cv.outline()
    return cv.im()


def nguyet_dang():
    """Nguyệt Đăng: lồng đèn giấy tròn có hình trăng"""
    cv = Cv(28, 32)
    P = [(168, 92, 32), (222, 144, 54), (250, 196, 96), (255, 232, 158), (255, 250, 220)]

    def f(x, y, d):
        k = ((x - 14) * 0.5 + (y - 15) * 0.6) / 9
        return P[4 if d < 4.5 and k < 0.2 else 3 if k < 0 else 2 if k < 0.45 else 1]

    disc(cv, 14, 15, 9.6, f)
    for dx in (-6, -3, 3, 6):
        for y in range(7, 24):
            w = 1 - ((y - 15) / 9.6) ** 2
            if w > 0:
                cv.p(round(14 + dx * math.sqrt(w)), y, P[1])
    disc(cv, 14, 14, 3.4, lambda x, y, d: None if (x - 15.6) ** 2 + (y - 13) ** 2 < 7 else (226, 96, 60))
    cv.r(10, 4, 8, 2, RED[2])
    cv.r(10, 24, 8, 2, RED[2])
    cv.r(13, 1, 2, 3, GOLD[2])
    for i, x in enumerate((11, 13, 15)):
        cv.r(x, 26, 1, 4 + (i == 1), RED[3])
    cv.outline()
    return cv.im()


def ngoai_trang():
    """Móc áo: áo dài tay rộng màu hồng tím, viền vàng"""
    cv = Cv(34, 32)
    A = [(74, 36, 110), (112, 62, 160), (160, 100, 208), (206, 158, 240)]
    cv.poly([(12, 5), (22, 5), (31, 13), (28, 20), (23, 17), (24, 29), (10, 29), (11, 17), (6, 20), (3, 13)], A[2])
    cv.poly([(12, 5), (15, 5), (12, 29), (10, 29), (11, 17), (6, 20), (3, 13)], A[3])
    cv.poly([(20, 14), (23, 14), (24, 29), (20, 29)], A[1])
    cv.poly([(14, 5), (20, 5), (17, 13)], PINK[4])
    for t in range(9):
        cv.p(13 + t // 2, 5 + t, GOLD[3])
        cv.p(20 - t // 2, 5 + t, GOLD[2])
    cv.r(11, 17, 13, 3, GOLD[2])
    cv.r(11, 17, 13, 1, GOLD[4])
    cv.r(10, 28, 14, 1, GOLD[2])
    for x, y in ((5, 14), (6, 17), (28, 14), (27, 17)):
        cv.p(x, y, GOLD[3])
    cv.p(16, 2, (200, 200, 214))
    cv.p(17, 2, (200, 200, 214))
    cv.p(18, 3, (200, 200, 214))
    cv.p(17, 4, (200, 200, 214))
    cv.outline()
    return cv.im()


def da_sao():
    """Khối đá trời: đá đen nứt, trong kẽ còn lửa vàng"""
    cv = Cv(50, 42)
    K = [(24, 20, 32), (44, 38, 54), (72, 64, 84), (112, 102, 124), (168, 158, 178)]
    cv.poly([(8, 26), (12, 12), (22, 4), (34, 6), (43, 16), (45, 29), (38, 38), (14, 39), (6, 34)], K[2])
    cv.poly([(12, 12), (22, 4), (34, 6), (28, 14), (17, 18)], K[4])
    cv.poly([(12, 12), (17, 18), (15, 30), (6, 34), (8, 26)], K[3])
    cv.poly([(34, 6), (43, 16), (45, 29), (35, 25), (28, 14)], K[2])
    cv.poly([(15, 30), (35, 25), (45, 29), (38, 38), (14, 39), (6, 34)], K[1])
    cv.poly([(14, 37), (38, 36), (38, 39), (14, 40)], K[0])
    F = [(170, 60, 20), (240, 130, 40), (255, 206, 96), (255, 246, 200)]
    crack = [(17, 18), (20, 22), (19, 26), (24, 29), (27, 25), (31, 27), (34, 33)]
    for (x0, y0), (x1, y1) in zip(crack, crack[1:]):
        for t in range(16):
            x, y = x0 + (x1 - x0) * t / 16, y0 + (y1 - y0) * t / 16
            for dx, dy, c in ((0, 1, F[0]), (1, 1, F[0]), (1, 0, F[1]), (0, 0, F[2])):
                cv.p(round(x) + dx, round(y) + dy, c)
    for x, y in ((24, 29), (27, 25), (19, 25), (28, 14), (36, 20)):
        cv.p(x, y, F[3])
    for x, y in ((25, 9), (15, 23), (39, 24), (12, 33)):
        cv.r(x, y, 3, 2, K[1])
        cv.p(x, y + 2, K[4])
    cv.outline(INK)
    return cv.im()


def sprites():
    """Danh sách (mã khung, hình, neo x, neo y)"""
    out = []
    for n, f in (
        ("qua", qua),
        ("duyen_ngoc", duyen_ngoc),
        ("bang_hoa", bang_hoa),
        ("dao_phu", dao_phu),
        ("ngu_sac", ngu_sac),
        ("long_thuoc", long_thuoc),
        ("nguyet_dang", nguyet_dang),
        ("ngoai_trang", ngoai_trang),
    ):
        im = f()
        out.append(("i/" + n, im, im.width // 2, im.height // 2))
    im = da_sao()
    out.append(("p/da_sao", im, im.width / 2, im.height - 3))
    return out


if __name__ == "__main__":
    import os

    R = os.path.dirname(os.path.abspath(__file__))
    S = sprites()
    K, CW = 5, 270
    o = Image.new("RGBA", (CW * 5, 240 * ((len(S) + 4) // 5)), (208, 184, 140, 255))
    for i, (n, q, _, _) in enumerate(S):
        b = q.resize((q.width * K, q.height * K), 0)
        o.alpha_composite(b, (i % 5 * CW + 10, i // 5 * 240 + 8))
    os.makedirs(os.path.join(R, "ra"), exist_ok=True)
    o.save(os.path.join(R, "ra", "le.png"))
    print(len(S), o.size)
