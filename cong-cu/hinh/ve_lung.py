"""Ngoại trang đeo sau lưng và đội đầu (T42, docs/47): kiếm hạp, bầu rượu, ô giấy, áo choàng, hai đôi cánh, cần lồng đèn, bốn món cài đầu.

Mỗi món ba hướng (0 trước, 1 ngang nhìn sang phải, 2 sau), hậu tố x là lúc chạy, t là phần nằm trước người.
Tâm ngang của ảnh trùng trục người, điểm vai cách mép trên NEO dòng. xuat_than.py gọi SPR; chạy thẳng file này thì ra ảnh kiểm ra/lung.png.
"""
import math

import numpy as np
from PIL import Image

from chung import rot
from ve_do import GOLD, INK, Cv, disc

W, H, CX, CY = 100, 84, 50, 42
SNOW = [(112, 132, 176), (168, 188, 220), (214, 228, 244), (246, 251, 255)]
NIGHT = [(26, 24, 44), (48, 46, 78), (78, 78, 118)]
WOOD = [(38, 22, 30), (66, 38, 40), (104, 62, 48), (150, 98, 66)]
RED = [(92, 14, 24), (150, 26, 34), (206, 52, 48), (240, 104, 82), (255, 176, 140)]
JADE = [(18, 74, 66), (40, 128, 104), (98, 196, 154), (198, 244, 220)]
BAMBOO = [(74, 58, 24), (128, 104, 40), (186, 164, 74), (232, 218, 136)]
BUTTER = [(30, 26, 84), (58, 74, 168), (74, 142, 220), (126, 206, 244), (206, 246, 255), (255, 255, 255)]


def cv():
    return Cv(W, H)


def feather(c, x, y, ang, ln, wd, pal, tip=None):
    """Một lông vũ: gốc ở (x, y), chỉ hướng ang (độ, 90 là xuống), dài ln, rộng wd. Mép dưới tối, sống lông sáng."""
    a = math.radians(ang)
    ux, uy = math.cos(a), math.sin(a)
    for j in range(int(min(y, y + uy * ln) - wd - 1), int(max(y, y + uy * ln) + wd + 2)):
        for i in range(int(min(x, x + ux * ln) - wd - 1), int(max(x, x + ux * ln) + wd + 2)):
            u = (i - x) * ux + (j - y) * uy
            v = -(i - x) * uy + (j - y) * ux
            if u < 0 or u > ln:
                continue
            t = u / ln
            r = wd / 2 * (1 if t < 0.7 else math.sqrt(max(0, 1 - ((t - 0.7) / 0.3) ** 2)))
            if abs(v) > r:
                continue
            k = 0 if v > r - 1 else 2 if v > -r * 0.2 else 3
            col = pal[k]
            if tip and t > 0.66:
                col = tip[0 if k == 0 else 1 if k == 2 else 2]
            c.p(i, j, col)


def wing(c, x, y, joint, end, fan, n, ln, wd, tip, sx=1):
    """Cánh chim: xương từ vai (x, y) tới khớp rồi tới đầu cánh, lông xếp từ trong ra ngoài, lông phủ trên cùng"""
    pts = [(x, y), (x + sx * joint[0], y + joint[1]), (x + sx * end[0], y + end[1])]

    def at(t):
        a, b, q = (pts[0], pts[1], t * 2) if t < 0.5 else (pts[1], pts[2], t * 2 - 1)
        return a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q

    flip = lambda d: d if sx > 0 else 180 - d
    for i in range(n):
        t = i / (n - 1)
        px, py = at(0.15 + 0.85 * t)
        ang = fan[0] + (fan[1] - fan[0]) * t**0.8
        feather(c, px, py, flip(ang), ln[0] + (ln[1] - ln[0]) * t, wd, SNOW, tip if t > 0.42 else None)
    # lông phủ: ngắn, sáng
    m = n + 1
    for i in range(m):
        t = i / (m - 1)
        px, py = at(0.05 + 0.92 * t)
        ang = fan[0] + (fan[1] - fan[0]) * t**0.8
        feather(c, px, py - 1, flip(ang), (ln[0] + (ln[1] - ln[0]) * t) * 0.42, wd - 0.5, [SNOW[1], SNOW[2], SNOW[3], SNOW[3]])
    for k in range(60):
        px, py = at(k / 59)
        c.p(round(px), round(py) - 1, SNOW[3])
        c.p(round(px), round(py), SNOW[2])


def canh_hac():
    """Hạc Vũ Dực: lông trắng, chót lông đen tím"""
    out = {}
    for k in ("0", "2"):
        c = cv()
        for s in (-1, 1):
            wing(c, CX + s * 3, CY, (11, -9), (17, -4), (98, 76), 6, (18, 27), 5, NIGHT, s)
        c.outline()
        out[k] = c.im()
        c = cv()
        for s in (-1, 1):
            wing(c, CX + s * 3, CY, (13, -13), (27, -17), (92, -22), 9, (15, 20), 5, NIGHT, s)
        c.outline()
        out[k + "x"] = c.im()
    c = cv()
    wing(c, CX - 4, CY - 1, (7, -7), (13, -3), (92, 62), 5, (17, 26), 5, NIGHT, -1)
    c.outline()
    out["1"] = c.im()
    c = cv()
    wing(c, CX - 4, CY - 1, (10, -12), (22, -17), (84, -14), 8, (14, 20), 5, NIGHT, -1)
    c.outline()
    out["1x"] = c.im()
    return out


def lobe(c, x, y, ang, ln, wd, sx, squash, spots):
    """Một thùy cánh bướm: hình giọt nước, viền chàm, gân sáng"""
    a = math.radians(ang)
    ux, uy = math.cos(a), math.sin(a)
    for j in range(H):
        for i in range(W):
            dx = (i - x) * sx / squash
            dy = j - y
            u = (dx * ux + dy * uy) / ln
            v = (-dx * uy + dy * ux) / wd
            if u < 0 or u > 1:
                continue
            r = math.sin(math.pi * u**0.62) ** 0.75
            q = abs(v) / max(r, 0.02)
            if q > 1:
                continue
            e = max(q, (u - 0.6) / 0.4)
            col = BUTTER[0] if e > 0.86 else BUTTER[1] if e > 0.72 else BUTTER[2] if e > 0.5 else BUTTER[3] if u > 0.32 else BUTTER[4]
            # gân cánh toả từ gốc
            g = (v / max(u, 0.05)) * 3.2
            if abs(g - round(g)) < 0.13 and 0.12 < u < 0.74 and e < 0.78:
                col = BUTTER[4]
            for su, sv in spots:
                if math.hypot((u - su) * ln, (v - sv) * wd) < 1.6:
                    col = BUTTER[5]
            c.p(i, j, col)


def canh_diep():
    """Băng Điệp Dực: cánh bướm băng, hai thùy mỗi bên"""
    out = {}
    up = [(0.84, 0.0), (0.76, 0.42), (0.78, -0.4)]
    lo = [(0.82, 0.0), (0.7, 0.4)]
    for k in ("0", "2"):
        for x, sq in (("", 0.62), ("x", 1.0)):
            c = cv()
            for s in (-1, 1):
                lobe(c, CX + s * 2, CY + 2, 52, 26, 8, s, sq, lo)
                lobe(c, CX + s * 2, CY + 1, -36, 36, 11.6, s, sq, up)
            c.outline()
            out[k + x] = c.im()
    for x, sq, da in (("", 0.55, -14), ("x", 0.9, 0)):
        c = cv()
        lobe(c, CX - 4, CY + 2, 52, 24, 7.4, -1, sq, lo)
        lobe(c, CX - 4, CY + 1, -36 + da, 33, 11, -1, sq, up)
        c.outline()
        out["1" + x] = c.im()
    return out


def ho_cuu():
    """Tuyết Hồ Cừu: áo choàng trắng, cổ lông dày"""
    out = {}

    def cape(c, top, bot, y0, y1, dx=0, wave=0.0):
        for y in range(y0, y1 + 1):
            t = (y - y0) / (y1 - y0)
            hw = top + (bot - top) * t**0.8
            mid = CX + dx * t
            for x in range(round(mid - hw), round(mid + hw) + 1):
                u = (x - mid) / hw
                # nếp vải chạy dọc
                f = math.sin(u * 7.5 + 0.6 + t * wave)
                k = 3 if f > 0.45 else 2 if f > -0.35 else 1
                if abs(u) > 0.88:
                    k = 0 if u > 0 else 1
                c.p(x, y, SNOW[k])
            # gấu lông
        for x in range(round(CX + dx - bot), round(CX + dx + bot) + 1):
            hem = y1 + (1 if (x // 2) % 2 else 0)
            for y in range(hem - 3, hem + 1):
                c.p(x, y, SNOW[3] if y < hem - 1 else SNOW[1])

    def fur(c, x0, x1, y, h):
        for x in range(x0, x1 + 1):
            u = (x - x0) / (x1 - x0) * 2 - 1
            b = y + round(1.6 * abs(u)) + (1 if (x // 2) % 2 else 0)
            for j in range(b, b + h):
                c.p(x, j, SNOW[3] if j < b + h - 2 else SNOW[2] if j < b + h - 1 else SNOW[1])

    c = cv()
    cape(c, 9, 17, CY - 3, CY + 22)
    c.outline()
    out["0"] = c.im()
    c = cv()
    cape(c, 9, 20, CY - 3, CY + 19, 0, 2)
    c.outline()
    out["0x"] = c.im()
    # cổ lông vắt qua vai, nằm trước người
    c = cv()
    fur(c, CX - 10, CX - 4, CY - 4, 5)
    fur(c, CX + 4, CX + 10, CY - 4, 5)
    fur(c, CX - 5, CX + 5, CY - 1, 4)
    c.p(CX, CY + 1, GOLD[3])
    c.p(CX, CY + 2, GOLD[2])
    c.p(CX - 1, CY + 1, GOLD[2])
    c.outline()
    out["0t"] = c.im()
    c = cv()
    cape(c, 9, 14, CY - 3, CY + 22)
    fur(c, CX - 10, CX + 10, CY - 5, 6)
    c.outline()
    out["2"] = c.im()
    c = cv()
    cape(c, 9, 17, CY - 3, CY + 20, 0, 2)
    fur(c, CX - 10, CX + 10, CY - 5, 6)
    c.outline()
    out["2x"] = c.im()
    c = cv()
    cape(c, 5, 10, CY - 3, CY + 22, -8)
    c.outline()
    out["1"] = c.im()
    c = cv()
    cape(c, 5, 11, CY - 3, CY + 16, -20, 3)
    c.outline()
    out["1x"] = c.im()
    c = cv()
    fur(c, CX - 8, CX + 5, CY - 4, 5)
    c.outline()
    out["1t"] = c.im()
    return out


def upright(w, h, f):
    c = Cv(w, h)
    f(c)
    c.outline()
    return c.im()


def place(im, x, y):
    """Đặt tâm ảnh im vào (CX + x, CY + y)"""
    o = Image.new("RGBA", (W, H))
    o.paste(im, (round(CX + x - im.width / 2), round(CY + y - im.height / 2)))
    return o


def kiem_hap():
    """Kiếm Hạp: hộp gỗ mun bịt đồng, năm chuôi kiếm xoè trên miệng"""

    def box(w, chuoi):
        def f(c):
            m = c.w // 2
            x0 = m - w // 2
            for i in range(chuoi):
                u = i - (chuoi - 1) / 2
                bx = m + u * (w - 3) / max(1, chuoi - 1) if chuoi > 1 else m
                for t in range(9):
                    px = round(bx + u * 0.42 * (t / 3))
                    col = [JADE[2], RED[3], GOLD[4], JADE[2], RED[3]][i % 5]
                    c.r(px, 12 - t, 2, 1, NIGHT[2] if t < 6 else col)
                px = round(bx)
                c.r(px - 1, 12, 4, 1, GOLD[3])
            c.r(x0, 13, w, 27, WOOD[1])
            c.r(x0 + 1, 13, 2, 27, WOOD[3])
            c.r(x0 + 3, 13, 1, 27, WOOD[2])
            c.r(x0 + w - 2, 13, 2, 27, WOOD[0])
            for y in (13, 24, 38):
                c.r(x0, y, w, 2, GOLD[2])
                c.r(x0 + 1, y, 3, 1, GOLD[4])
                c.r(x0, y + 1, w, 1, GOLD[1])
            if w > 9:
                c.r(m - 2, 29, 4, 5, JADE[1])
                c.r(m - 1, 30, 2, 3, JADE[3])

        return upright(26, 44, f)

    big, thin = box(13, 5), box(8, 3)
    return {"0": place(rot(big, 26), 5, 1), "2": place(rot(big, -26), 0, 3), "1": place(rot(thin, -14), -11, 2)}


def bau_ruou():
    """Bầu Rượu Lớn: hồ lô cam đỏ, dây thừng đỏ thắt eo, nút gỗ"""
    G5 = [(96, 36, 20), (150, 66, 28), (202, 108, 40), (236, 156, 66), (255, 216, 140)]

    def f(c):
        m = 13
        sh = lambda x, y, r, cx, cy: G5[4 if (x - cx) * 0.7 + (y - cy) * 0.6 < -r * 0.62 else 3 if (x - cx) * 0.7 + (y - cy) * 0.6 < -r * 0.15 else 2 if (x - cx) * 0.7 + (y - cy) * 0.6 < r * 0.5 else 1]
        disc(c, m, 24, 10.4, lambda x, y, d: sh(x, y, 10.4, m, 24) if d < 9.6 else G5[1])
        disc(c, m, 10, 6.6, lambda x, y, d: sh(x, y, 6.6, m, 10) if d < 5.9 else G5[1])
        c.r(m - 5, 15, 11, 3, RED[2])
        c.r(m - 5, 15, 11, 1, RED[3])
        c.r(m - 5, 17, 11, 1, RED[0])
        c.r(m + 2, 18, 2, 7, RED[2])
        c.r(m + 5, 18, 2, 5, RED[1])
        c.r(m - 1, 1, 3, 4, WOOD[3])
        c.r(m + 1, 1, 1, 4, WOOD[2])
        # chữ dán: tờ giấy vuông xoay
        for j in range(-4, 5):
            for i in range(-4, 5):
                if abs(i) + abs(j) < 5:
                    c.p(m - 1 + i, 25 + j, (250, 236, 200))
        c.r(m - 2, 23, 3, 1, INK)
        c.r(m - 1, 23, 1, 5, INK)
        c.r(m - 3, 25, 5, 1, INK)

    im = upright(27, 37, f)
    return {"0": place(rot(im, 20), 11, 0), "2": place(rot(im, -12), 0, 4), "1": place(rot(im, -10), -13, 3)}


def o_giay():
    """Ô Giấy: gập lại, mặt giấy hồng vẽ cành đào, cán trúc"""
    P = [(122, 30, 82), (190, 66, 116), (238, 128, 160), (255, 196, 208), (255, 236, 240)]

    def f(c):
        m = 7
        c.r(m, 0, 2, 5, BAMBOO[2])
        c.r(m, 0, 1, 5, BAMBOO[3])
        for y in range(4, 34):
            t = (y - 4) / 29
            hw = 1.2 + 4.2 * math.sin(min(1, t * 1.15) * math.pi * 0.62)
            for x in range(round(m + 0.5 - hw), round(m + 0.5 + hw) + 1):
                u = (x - m - 0.5) / hw
                c.p(x, y, P[1 if u > 0.6 else 2 if u > 0.1 else 3 if u > -0.55 else 4])
            for q in (-0.3, 0.35):
                c.p(round(m + 0.5 + hw * q), y, P[1])
        for x, y in ((5, 15), (9, 20), (6, 26), (10, 28)):
            c.r(x - 1, y, 3, 1, RED[2])
            c.r(x, y - 1, 1, 3, RED[2])
            c.p(x, y, GOLD[4])
        c.r(m - 4, 33, 10, 2, GOLD[2])
        c.r(m - 4, 33, 10, 1, GOLD[4])
        c.r(m, 35, 2, 9, BAMBOO[1])
        c.r(m, 35, 1, 9, BAMBOO[3])
        c.r(m, 39, 2, 1, BAMBOO[0])
        c.r(m - 1, 43, 4, 2, RED[2])

    im = upright(16, 47, f)
    return {"0": place(rot(im, 42), 3, 2), "2": place(rot(im, -42), 0, 3), "1": place(rot(im, -22), -11, 2)}


def den_long():
    """Cần Trúc Lồng Đèn: cần cong vắt qua vai, đèn giấy cam sáng"""
    L5 = [(150, 40, 22), (214, 84, 32), (248, 142, 50), (255, 204, 96), (255, 244, 190)]

    def lamp(c, x, y):
        disc(c, x, y, 6.2, lambda i, j, d: L5[4] if d < 2.4 else L5[3] if d < 4.1 else L5[2] if d < 5.5 else L5[1])
        for q in (-3, 0, 3):
            for j in range(-5, 6):
                w = math.sqrt(max(0, 1 - (j / 6.4) ** 2))
                c.p(round(x + q * w), y + j, L5[2] if q == 0 else L5[1])
        c.r(x - 3, y - 7, 7, 2, RED[1])
        c.r(x - 3, y - 7, 7, 1, GOLD[3])
        c.r(x - 3, y + 6, 7, 2, RED[1])
        c.r(x - 3, y + 7, 7, 1, GOLD[2])
        for i, q in enumerate((-2, 0, 2)):
            c.r(x + q, y + 8, 1, 3 + (i == 1), RED[2])

    def pole(c, pts, w=2):
        for t in range(140):
            u = t / 139
            a, b, d = pts
            x = (1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * d[0]
            y = (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * d[1]
            c.r(round(x), round(y), w, 1, BAMBOO[2] if t % 34 > 3 else BAMBOO[0])
            c.p(round(x), round(y), BAMBOO[3] if t % 34 > 3 else BAMBOO[1])

    out = {}
    for k, s in (("0", 1), ("2", -1), ("1", -1)):
        c = cv()
        o = -4 if k == "1" else 0
        pole(c, ((CX - s * 9 + o, CY + 17), (CX + s * 6 + o, CY - 22), (CX + s * 20 + o, CY - 25)))
        x = CX + s * 20 + o
        c.r(x, CY - 24, 1, 6, RED[2])
        lamp(c, x, CY - 11)
        c.outline()
        out[k] = c.im()
    return out


PAL = {
    "o": INK,
    "a": (90, 52, 32),
    "b": (149, 90, 44),
    "g": (227, 176, 76),
    "h": (255, 229, 154),
    "y": (255, 214, 74),
    "Y": (255, 246, 190),
    "r": (150, 26, 34),
    "s": (206, 52, 48),
    "t": (255, 150, 110),
    "w": SNOW[3],
    "v": SNOW[2],
    "u": SNOW[1],
    "U": SNOW[0],
    "l": (76, 140, 62),
    "L": (150, 206, 96),
    "p": (244, 140, 176),
    "P": (255, 220, 232),
    "m": (142, 108, 234),
    "n": (96, 190, 236),
}

DAU = {
    # cành mai vàng cài chếch một bên, đuôi trâm vàng thò sang bên kia
    "tram_mai/0": """
..yy..............
..YY..............
yYorYy............
yYroYy.y..........
..YYb.YrY.........
..yy.b.y.......bh.
....b........gg...
.....b............
""",
    "tram_mai/1": """
..yy..........
..YY..........
yYorYy........
yYroYy.y......
..YYb.YrY.....
..yy.b.y......
....b.........
.....b........
""",
    "tram_mai/2": """
..............yy..
..............YY..
............yYroYy
..........y.yYorYy
.........YrY.bYY..
.hb.......y.b.yy..
...gg........b....
............b.....
""",
    # mũ lông trắng, hai mảnh che tai
    "mu_long/0": """
.....oooooo.....
...oovwwwwvoo...
..ovwwwwwwwwvo..
.ovwwwwwwwwwwuo.
.ovwwwwwwwwwvuo.
ouwwuwwwwuwwwuuo
owwwwwwwwwwwwwvo
owvwwvwwvwwvwwuo
ovuvuuvuuvuuvuUo
.ovuoooooooouvo.
.ovuo......ouvo.
..oo........oo..
""",
    "mu_long/1": """
....oooooo....
..oovwwwwvoo..
.ovwwwwwwwwvo.
.ovwwwwwwwwwuo
ovwwwwwwwwwvuo
ouwwuwwwwuwwuo
owwwwwwwwwwwwo
owvwwvwwvwwvuo
ovuvuuvuuvuuUo
.ooovvuooooo..
...ovuuo......
....ooo.......
""",
    "mu_long/2": """
.....oooooo.....
...oovwwwwvoo...
..ovwwwwwwwwvo..
.ovwwwwwwwwwwuo.
.ovwwwwwwwwwvuo.
ouwwuwwwwuwwwuuo
owwwwwwwwwwwwwvo
owvwwvwwvwwvwwuo
ovuvuuvuuvuuvuUo
.oovuvuuvuuvuoo.
..ouuUuuUuuUuo..
...oooooooooo...
""",
    # vòng hoa dại quấn quanh đầu
    "vong_hoa/0": """
...o..oo..o...
.oPpolLlonYno.
oPypPlnnLmymno
.opPlmymlLmlo.
..oolLmLllooo.
""",
    "vong_hoa/1": """
...o..oo..o.
.oPpolLlono.
oPypPlnnLyno
.opPlmymlno.
..oolLmLoo..
""",
    "vong_hoa/2": """
...o..oo..o...
.onYnlLlopPo..
onymmLnnlPpyPo
.olmLlmymlpPo.
.ooollLmLlooo.
""",
    # dải lụa ngang trán, nút buộc và đuôi lụa sau gáy
    "dai_lua/0": """
osstssssssso
orssgYgsssro
.oorrrrrroo.
""",
    "dai_lua/1": """
......ossssstso
.ooooosssssgYgo
osssssrrrrrroo.
ossrrroooooo...
.osro..........
..oo...........
""",
    "dai_lua/2": """
osssssssssso
orssstsssrro
.oorsssroo..
..osrorso...
.osro.osro..
.oro...oso..
..o.....o...
""",
}


def hinh(txt):
    rows = txt.strip("\n").split("\n")
    a = np.zeros((len(rows), max(map(len, rows)), 4), "uint8")
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in PAL:
                a[y, x] = (*PAL[ch], 255)
    return Image.fromarray(a)


def trim(im):
    """Cắt sát hình nhưng giữ trục người ở giữa ảnh. Trả về ảnh và số dòng từ mép trên tới vai."""
    x0, y0, x1, y1 = im.getbbox()
    r = max(CX - x0, x1 - CX)
    return im.crop((CX - r, y0, CX + r, y1)), CY - y0


SPR = {}
NEO = {}
for ten, f in (("kiem_hap", kiem_hap), ("bau_ruou", bau_ruou), ("o_giay", o_giay), ("ho_cuu", ho_cuu), ("canh_hac", canh_hac), ("canh_diep", canh_diep), ("den_long", den_long)):
    for k, im in f().items():
        SPR[f"{ten}/{k}"], NEO[f"{ten}/{k}"] = trim(im)
SPR.update({k: hinh(v) for k, v in DAU.items()})

if __name__ == "__main__":
    o = Image.new("RGBA", (104 * 8, 88 * 8), (86, 110, 84, 255))
    for i, (k, im) in enumerate(SPR.items()):
        o.alpha_composite(im, ((i % 8) * 104 + 52 - im.width // 2, (i // 8) * 88 + 44 - im.height // 2))
    o.resize((o.width * 2, o.height * 2), 0).save("cong-cu/hinh/ra/lung.png")
    print(len(SPR), sum(im.width for im in SPR.values()))
