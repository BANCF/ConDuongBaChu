"""Binh khí Huyền cấp (T46, docs/51): vẽ từng món trong ô 32x32 theo trục chéo, cùng cỡ và bảng màu với vũ khí Jade Pass. Tự vẽ bằng mã.

Chỗ tay nắm trùng GRIP ở xuat_than.py: kiếm (7, 25), đao (6, 26), thương (9, 23), cung (13, 16), trượng (11, 21).
Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/binh.png.
"""

import math

import numpy as np
from PIL import Image

hx = lambda h: (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
INK, INK2 = "100f20", "201d31"
THEP = ["505069", "77768a", "a4a1ac", "d2ced0", "fffff2"]
VANG = ["613629", "945332", "c58345", "f3b854", "ffdb83"]
DO = ["461631", "771e32", "aa2831", "e04831", "f29474"]
NGOC = ["213f50", "29586a", "367980", "58a394", "88d5b5"]
DEM = ["1b2150", "2c3f8c", "4a72c8", "8fc0f0", "e8f6ff"]
TIM = ["2c1650", "57309c", "8a5bd6", "c49bff", "f3e6ff"]
LUA = ["6b1a12", "b5381c", "ec6a2c", "ffb04a", "fff0b0"]
DA = ["3a3230", "5e524a", "8a7a68", "b8a78c", "e4d6b8"]
LUC = ["153a2a", "25633f", "3f9a5a", "7fd08a", "d4f7c8"]
BANG = ["24557a", "3f8fb4", "78c6de", "b8ecf4", "ffffff"]
HUYET = ["2c0818", "5e0f24", "a01d30", "d9414a", "ffb0a4"]
MUC = ["14121e", "2a2738", "474358", "6f6a84", "a8a2c0"]
SEN = ["6b2450", "ac3f78", "e277a8", "ffb8d4", "fff0f6"]


class Ve:
    """Khung 32x32. p(i, v): i đi dọc trục từ chuôi (góc trái dưới) lên mũi, v là lệch sang phải dưới."""

    def __init__(self, x0=2, y0=29):
        self.a = np.zeros((32, 32, 4), np.uint8)
        self.x0, self.y0 = x0, y0

    def xy(self, x, y, c):
        x, y = int(x), int(y)
        if c and 0 <= x < 32 and 0 <= y < 32:
            self.a[y, x] = (*hx(c), 255)

    def p(self, i, v, c):
        k = math.floor(v / 2)
        self.xy(self.x0 + i + (k + 1 if v % 2 else k), self.y0 - i + k, c)

    def than(self, i0, i1, cols, v0=None):
        """Đoạn thẳng dọc trục, cols là màu từ mép trái sang mép phải"""
        v0 = -(len(cols) // 2) if v0 is None else v0
        for i in range(i0, i1 + 1):
            for k, c in enumerate(cols):
                self.p(i, v0 + k, c)

    def luoi(self, i0, i1, trai, phai, pal, song=None):
        """Lưỡi: trai(t), phai(t) là bề rộng hai bên theo t 0..1; sáng bên trái, tối bên phải, song là màu sống lưỡi"""
        n = max(1, i1 - i0)
        for i in range(i0, i1 + 1):
            t = (i - i0) / n
            l, r = trai(t), phai(t)
            for v in range(-math.ceil(l), math.ceil(r) + 1):
                if v < -l or v > r:
                    continue
                if v <= -l + 1:
                    c = pal[4]
                elif v >= r - 0.99:
                    c = pal[1]
                elif song and v == 0:
                    c = song
                else:
                    c = pal[3] if v < 0 else pal[2]
                self.p(i, v, c)

    def stamp(self, x, y, rows, pal):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in pal:
                    self.xy(x + i, y + j, pal[ch])

    def vien(self, c=INK2):
        """Viền tối bên ngoài, chỉ bốn hướng"""
        m = self.a[..., 3] > 0
        n = np.zeros_like(m)
        n[1:] |= m[:-1]
        n[:-1] |= m[1:]
        n[:, 1:] |= m[:, :-1]
        n[:, :-1] |= m[:, 1:]
        self.a[n & ~m] = (*hx(c), 255)

    def tua(self, x, y, pal=DO, dai=6, hat=None):
        """Tua chỉ buông xuống từ (x, y)"""
        if hat:
            self.xy(x, y, hat[3])
            self.xy(x, y + 1, hat[2])
            y += 2
        for j in range(dai):
            self.xy(x, y + j, pal[3 if j < 2 else 2])
            if j > 1:
                self.xy(x + 1, y + j - 1, pal[1 if j % 2 else 2])
        self.xy(x - 1, y + dai - 1, pal[1])

    def chuoi(self, i0, i1, pal=DO, buoc=2):
        """Chuôi quấn dây"""
        for i in range(i0, i1 + 1):
            c = pal[1] if (i - i0) % buoc else pal[3]
            self.p(i, -1, c)
            self.p(i, 0, pal[2])
            self.p(i, 1, pal[0])

    def im(self):
        return Image.fromarray(self.a)


# ===== KIẾM =====
def tinh_ha():
    """Tinh Hà Kiếm: lưỡi xanh đêm lấm sao, chặn tay cánh vàng"""
    w = Ve(2, 29)
    w.chuoi(2, 6, DEM)
    w.p(0, 0, VANG[3]); w.p(1, 0, VANG[2]); w.p(1, -1, VANG[4]); w.p(1, 1, VANG[1])
    w.luoi(10, 27, lambda t: 2 if t < 0.8 else 2 - (t - 0.8) * 9, lambda t: 2 if t < 0.8 else 2 - (t - 0.8) * 9, DEM, "2c3f8c")
    for i, v in ((12, 0), (15, 1), (17, -1), (20, 0), (22, 1), (24, 0)):
        w.p(i, v, "ffffff" if i % 2 else "ffe9a0")
    # cánh chặn tay
    for k, c in ((-6, 3), (-5, 4), (-4, 3), (-3, 2), (-2, 3), (-1, 4), (0, 3), (1, 2), (2, 2), (3, 1), (4, 2), (5, 2), (6, 1)):
        w.p(8 + (1 if abs(k) > 3 else 0), k, VANG[c])
        w.p(9 + (1 if abs(k) > 3 else 0), k, VANG[max(0, c - 1)]) if abs(k) < 6 else None
    w.p(8, 0, DEM[4]); w.p(9, 0, DEM[3])
    w.tua(5, 26, DEM, 4)
    return w


def tu_dien():
    """Tử Điện Kiếm: lưỡi gãy khúc như tia chớp"""
    w = Ve(2, 29)
    w.chuoi(2, 6, TIM)
    w.p(0, 0, TIM[3]); w.p(1, 0, VANG[2]); w.p(1, -1, VANG[3]); w.p(1, 1, VANG[1])
    for i in range(10, 28):
        s = [0, 1, 2, 1, 0, -1, -2, -1][(i - 10) % 8] * (1 if i < 25 else 0)
        r = 2 if i < 24 else 1 if i < 27 else 0
        for v in range(-r, r + 1):
            w.p(i, v + s, TIM[4] if v == -r else TIM[1] if v == r and r else TIM[3] if v < 0 else TIM[2])
    for k in range(-4, 5):
        w.p(8, k, VANG[4 if k < -1 else 3 if k < 2 else 2])
        w.p(9, k, VANG[2 if k < 0 else 1]) if abs(k) < 3 else None
    w.p(10, -5, TIM[3]); w.p(9, -5, TIM[2]); w.p(10, 5, TIM[2]); w.p(9, 5, TIM[1])
    w.p(8, 0, TIM[4]); w.p(9, 0, TIM[2])
    return w


# ===== ĐAO =====
def xich_viem():
    """Xích Viêm Đao: sống đao bốc lửa"""
    w = Ve(1, 30)
    w.chuoi(2, 7, DO)
    w.p(0, 0, VANG[3]); w.p(1, 0, VANG[2]); w.p(1, -1, VANG[4])
    # lưỡi cong về bên phải dưới, sống bên trái trên
    w.luoi(11, 27, lambda t: 2 + 1.5 * math.sin(t * 3.1), lambda t: 2.5 + 3.4 * math.sin(min(1, t * 1.15) * 2.75), LUA, "ec6a2c")
    for i, h in ((13, 2), (14, 3), (15, 1), (17, 2), (18, 4), (19, 2), (21, 2), (22, 4), (23, 3), (25, 2), (26, 1)):
        for k in range(h):
            w.p(i + k // 2, -4 - k, LUA[3 if k < h - 1 else 4])
    for k in range(-4, 5):
        w.p(9, k, VANG[4 if k < -1 else 3 if k < 2 else 1])
        w.p(10, k, VANG[2 if k < 1 else 0]) if abs(k) < 4 else None
    w.p(9, 0, DO[3]); w.p(10, 0, DO[1])
    w.tua(4, 27, DO, 3)
    return w


def tran_nhac():
    """Trấn Nhạc Đao: bản đao to như phiến đá, chín vòng đồng trên sống"""
    w = Ve(1, 30)
    w.chuoi(2, 7, VANG)
    w.p(0, 0, DA[3]); w.p(1, 0, DA[2]); w.p(1, -1, DA[4]); w.p(1, 1, DA[1])
    for i in range(11, 27):
        l = 3 if i < 24 else 26 - i
        r = 4 if i < 25 else 3
        for v in range(-l, r + 1):
            c = DA[4] if v == r else DA[3] if v == r - 1 else DA[1] if v < -l + 1 else DA[2]
            if (i * 3 + v * 5) % 13 == 0 and -l < v < r - 1:
                c = DA[1]
            w.p(i, v, c)
    # vân núi khắc giữa bản
    for i, v in ((13, 0), (14, 1), (15, 0), (16, 1), (18, 0), (19, 1), (20, 0), (21, 1), (23, 0)):
        w.p(i, v, VANG[3])
    for i in (13, 17, 21):
        x, y = w.x0 + i - 2, w.y0 - i - 2
        for a, b, c in ((-1, -1, 3), (0, -2, 4), (-2, 0, 2), (-1, -2, 4), (-2, -1, 3)):
            w.xy(x + a, y + b, VANG[c])
    for k in range(-3, 5):
        w.p(9, k, VANG[4 if k < 0 else 2])
        w.p(10, k, VANG[1])
    return w


# ===== THƯƠNG =====
def ban_long():
    """Bàn Long Thương: rồng vàng quấn cán, ngậm mũi thương"""
    w = Ve(1, 30)
    w.than(0, 20, [DO[2], DO[1]], -1)
    for i in range(3, 20):
        s = [(-2, 4), (-1, 3), (0, 3), (1, 2), (2, 1), (1, 0)][i % 6]
        w.p(i, s[0], VANG[s[1]])
        if i % 6 in (0, 3):
            w.p(i, s[0] + (1 if s[0] < 0 else -1), VANG[2])
    # đầu rồng
    w.stamp(18, 8, ["..gg..", ".gGGg.", "gGrGGg", "gGGGgb", ".gGgb.", "..bb.."], {"g": VANG[2], "G": VANG[3], "r": DO[3], "b": VANG[1]})
    w.p(20, -3, VANG[4]); w.p(21, -4, VANG[3]); w.p(20, 3, VANG[2]); w.p(21, 4, VANG[1])
    w.luoi(22, 29, lambda t: 1 + 1.6 * math.sin(t * 2.9), lambda t: 1 + 1.6 * math.sin(t * 2.9), THEP, "a4a1ac")
    w.tua(17, 17, DO, 7)
    return w


def nguyet_nha():
    """Nguyệt Nha Kích: lưỡi trăng khuyết ôm mũi băng"""
    w = Ve(1, 30)
    w.than(0, 21, [DEM[2], DEM[0]], -1)
    for i in (2, 3, 10, 11, 18):
        w.p(i, -1, THEP[3]); w.p(i, 0, THEP[1])
    # trăng khuyết
    cx, cy = 23.2, 8.6
    for y in range(32):
        for x in range(32):
            d = math.hypot(x - cx, y - cy)
            e = math.hypot(x - cx - 2.6, y - cy + 2.6)
            if d < 7.2 and e > 6.4:
                w.xy(x, y, BANG[4 if d > 6.2 else 3 if d > 5.0 else 2 if x + y < 33 else 1])
    w.luoi(20, 29, lambda t: 1.4 - t, lambda t: 1.4 - t, BANG, None)
    w.p(19, 0, VANG[3]); w.p(19, -1, VANG[4]); w.p(19, 1, VANG[2]); w.p(18, 0, VANG[2])
    w.tua(18, 14, BANG, 6)
    return w


# ===== CUNG =====
def cung(canh, tay, day, hat, long=None):
    """Khung cung chung: cánh cong lồi về góc trái trên, chóp vểnh ngược ra ngoài, dây bên phải dưới, tay nắm ở (13, 16)"""
    w = Ve(0, 31)
    pts = []
    for k in range(161):
        t = k / 160 * 2 - 1
        # trục dây chạy từ (4, 28) tới (28, 4); thân lồi ra góc trái trên, hai chóp uốn ngược ra ngoài
        q = abs(t)
        b = (1 - (q / 0.86) ** 2) * 5.6 if q < 0.86 else (q - 0.86) * 17
        x = 16.5 + t * 12.4 - b * 0.72
        y = 15.5 - t * 12.4 - b * 0.72
        pts.append((x, y, t))
    for x, y, t in pts:
        q = abs(t)
        r = 1.65 if q < 0.45 else 1.35 if q < 0.72 else 0.9 if q < 0.9 else 0.4
        for j in range(-2, 3):
            for i in range(-2, 3):
                if math.hypot(i, j) <= r:
                    z = i + j
                    w.xy(round(x) + i, round(y) + j, canh[4 if z < -1 else 3 if z < 0 else 2 if z < 1 else 1])
    x0, y0, _ = min(pts, key=lambda p: abs(p[2] + 0.86))
    x1, y1, _ = min(pts, key=lambda p: abs(p[2] - 0.86))
    n = round(max(abs(x1 - x0), abs(y1 - y0)))
    for k in range(1, n):
        x, y = round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n)
        if not w.a[y, x, 3]:
            w.xy(x, y, day if k % 3 else canh[4])
    for x, y, t in pts:
        if abs(t) < 0.2:
            for i, j, c in ((0, 0, 2), (1, 0, 1), (0, 1, 1), (-1, 0, 3), (0, -1, 3)):
                w.xy(round(x) + i, round(y) + j, tay[c])
        elif 0.2 <= abs(t) < 0.24 or 0.7 < abs(t) < 0.735:
            for i, j in ((0, 0), (1, 1), (-1, -1), (1, 0), (0, 1)):
                w.xy(round(x) + i, round(y) + j, hat[3 if i + j < 1 else 1])
    if long:
        # lông cánh xòe ra phía lưng cung, dài nhất ở giữa mỗi cánh
        for s in (-1, 1):
            for m in range(5):
                t = s * (0.3 + m * 0.1)
                x, y, _ = min(pts, key=lambda p: abs(p[2] - t))
                for k in range(1, [4, 6, 6, 5, 3][m]):
                    dx, dy = (-k, -round(k * 0.45)) if s < 0 else (-round(k * 0.45), -k)
                    w.xy(round(x) - 1 + dx, round(y) - 1 + dy, long[min(4, 1 + k // 2 + m % 2)])
    w.xy(12, 13, hat[4]); w.xy(13, 13, hat[3]); w.xy(12, 14, hat[3]); w.xy(13, 14, hat[2])
    return w


def thanh_loan():
    return cung(NGOC, VANG, "d2ced0", LUC, ["29586a", "367980", "58a394", "88d5b5", "e6fff2"])


def xa_nhat():
    w = cung(VANG, DO, "ffdb83", LUA)
    # vầng dương nạm giữa lưng cung, tia nắng tỏa ra
    for a in range(0, 360, 30):
        for k in (4, 5) if a % 60 else (4, 5, 6):
            w.xy(round(11.5 + math.cos(math.radians(a)) * k), round(11.5 + math.sin(math.radians(a)) * k), LUA[3 if k < 5 else 2]) if 120 < a < 330 else None
    for y in range(32):
        for x in range(32):
            d = math.hypot(x - 11.5, y - 11.5)
            if d < 3.4:
                w.xy(x, y, LUA[4 if d < 1.5 else 3 if d < 2.4 else 2])
    return w


# ===== TRƯỢNG =====
def tu_tinh():
    """Tử Tinh Trượng: cụm thạch anh tím trên cán gỗ đen"""
    w = Ve(2, 29)
    w.than(0, 19, [MUC[3], MUC[1]], -1)
    for i in (1, 2, 9, 10, 16, 17):
        w.p(i, -1, VANG[4]); w.p(i, 0, VANG[2])
    for (i, v, h, r) in ((19, -3, 5, 1), (19, 3, 5, 1), (20, 0, 9, 2)):
        for k in range(h):
            q = r if k < h - 2 else max(0, r - (k - h + 3))
            for d in range(-q, q + 1):
                w.p(i + k, v + d, TIM[4 if d == -q else 1 if d == q and q else 3 if d < 0 else 2])
    w.p(19, 0, VANG[3]); w.p(18, 0, VANG[2]); w.p(18, -1, VANG[4]); w.p(18, 1, VANG[1]); w.p(19, -1, VANG[3]); w.p(19, 1, VANG[1])
    w.tua(20, 14, TIM, 6)
    return w


def bich_lien():
    """Bích Liên Trượng: đóa sen hé ở đầu trượng"""
    w = Ve(2, 29)
    w.than(0, 18, [LUC[3], LUC[1]], -1)
    for i in (4, 5, 12, 13):
        w.p(i, -1, LUC[4]); w.p(i, 1, LUC[2])
    # lá quấn
    w.p(8, -2, LUC[3]); w.p(9, -3, LUC[3]); w.p(9, -2, LUC[2]); w.p(14, 2, LUC[2]); w.p(15, 3, LUC[2]); w.p(15, 2, LUC[1])
    for (goc, dai, rong, s) in ((-70, 8, 2.6, 1), (70, 8, 2.6, 1), (-38, 9, 2.6, 2), (38, 9, 2.6, 2), (0, 10, 2.8, 3)):
        a = math.radians(-45 + goc)
        for k in range(dai * 3):
            t = k / (dai * 3 - 1)
            r = rong * math.sin(min(1, t * 1.05 + 0.12) * math.pi) ** 0.8
            x = 21 + math.cos(a) * t * dai
            y = 10.5 + math.sin(a) * t * dai
            for q in range(-6, 7):
                z = q / 2
                if abs(z) <= r:
                    w.xy(round(x - math.sin(a) * z), round(y + math.cos(a) * z), SEN[min(4, s + (1 if z < 0 else 0) + (1 if t > 0.75 else 0)) if abs(z) < r - 0.7 else max(0, s - 1)])
    w.xy(21, 10, VANG[4]); w.xy(22, 10, VANG[3]); w.xy(21, 11, VANG[3]); w.xy(20, 11, VANG[2]); w.xy(22, 9, VANG[4])
    w.tua(19, 14, LUC, 6)
    return w


# ===== BINH KHÍ TRẤN PHÁI (T47) =====
def lang_van():
    """Lăng Vân Kiếm (Thanh Vân Tông): lưỡi xanh da trời, chặn tay là cụm mây cuộn"""
    w = Ve(2, 29)
    P = ["2a5a7a", "4a92b0", "86c6d8", "c8ecf2", "ffffff"]
    w.chuoi(2, 6, NGOC)
    w.p(0, 0, VANG[3]); w.p(1, 0, VANG[2]); w.p(1, -1, VANG[4])
    w.luoi(10, 28, lambda t: 1.6 if t < 0.86 else 1.6 - (t - 0.86) * 12, lambda t: 1.6 if t < 0.86 else 1.6 - (t - 0.86) * 12, P, "4a92b0")
    # mây cuộn hai bên
    w.stamp(4, 14, ["..aaa...", ".abcba..", "aba.aba.", "ab..bcab", ".aa..aca"], {"a": "ffffff", "b": "c8ecf2", "c": "86c6d8"})
    w.stamp(11, 21, ["bca.....", "aacb..a.", "bca.a.ba", ".abca.ba", "..abbba.", "...aaa.."], {"a": "ffffff", "b": "c8ecf2", "c": "86c6d8"})
    w.p(8, 0, VANG[4]); w.p(9, 0, VANG[3]); w.p(9, -1, VANG[4]); w.p(9, 1, VANG[2])
    w.tua(4, 26, P, 4)
    return w


def han_loi():
    """Hàn Lôi Kiếm (Lạc gia): nửa lưỡi băng, nửa lưỡi lôi"""
    w = Ve(2, 29)
    w.chuoi(2, 6, DEM)
    w.p(0, 0, BANG[3]); w.p(1, 0, BANG[2]); w.p(1, -1, BANG[4]); w.p(1, 1, TIM[2])
    for i in range(10, 28):
        r = 3 if i < 14 else 2 if i < 25 else 27 - i
        g = 1 if i % 5 == 2 and i < 24 else 0
        for v in range(-r - g, r + g + 1):
            P = BANG if v < 0 else TIM
            k = abs(v)
            w.p(i, v, P[4] if k == r + g else "ffffff" if v == 0 and i % 4 < 2 else P[3 if k > 1 else 2])
    for k in range(-5, 6):
        P = BANG if k < 0 else TIM
        w.p(8 + (1 if abs(k) > 3 else 0), k, P[3 if abs(k) % 2 else 4])
        w.p(9 + (1 if abs(k) > 3 else 0), k, P[1]) if abs(k) < 5 else None
    w.p(8, 0, VANG[4]); w.p(9, 0, VANG[3])
    return w


def chinh_khi():
    """Chính Khí Kiếm (Huyền Hoàng Học Phủ): bản kiếm rộng thẳng, khắc chữ dọc lưỡi"""
    w = Ve(2, 29)
    P = ["8a6a2a", "c89a3e", "f2d27a", "fff0b8", "ffffff"]
    w.chuoi(2, 6, ["3a2a5a", "57489a", "8a7ad0", "c4b8f4", "ffffff"])
    w.p(0, 0, VANG[4]); w.p(1, 0, VANG[3]); w.p(1, -1, VANG[4]); w.p(1, 1, VANG[2])
    w.luoi(10, 28, lambda t: 3 if t < 0.82 else 3 - (t - 0.82) * 17, lambda t: 3 if t < 0.82 else 3 - (t - 0.82) * 17, P, "f2d27a")
    for i in range(12, 24, 3):
        w.p(i, -1, VANG[1]); w.p(i, 0, VANG[1]); w.p(i, 1, VANG[1]); w.p(i + 1, 0, VANG[2])
    for k in range(-6, 7):
        w.p(8, k, VANG[4 if k < -2 else 3 if k < 3 else 2])
        w.p(9, k, VANG[2 if k < 0 else 1]) if abs(k) < 6 else None
    w.p(8, 0, "ffffff"); w.p(9, 0, DO[3]); w.p(8, -1, DO[3]); w.p(8, 1, DO[2])
    w.tua(4, 26, ["3a2a5a", "57489a", "8a7ad0", "c4b8f4", "ffffff"], 4)
    return w


def da_anh():
    """Dạ Ảnh Chủy (Đảo Bóng Đêm): chủy thủ đen cong như trăng cuối tháng"""
    w = Ve(4, 27)
    P = ["0c0a18", "1e1a34", "3a3260", "6a5ca0", "c8b8ff"]
    w.chuoi(1, 6, MUC)
    w.p(0, 0, TIM[3]); w.p(-1, 0, TIM[2]); w.p(0, -1, TIM[4]); w.p(0, 1, TIM[1])
    for i in range(10, 25):
        t = (i - 10) / 14
        s = round(math.sin(t * 2.6) * 2.4)
        r = 2 if t < 0.55 else 1 if t < 0.9 else 0
        for v in range(-r - (1 if t < 0.4 else 0), r + 1):
            w.p(i, v - s, P[4] if v == r else P[1] if v == -r else P[3 if v > 0 else 2])
    for k in range(-4, 5):
        w.p(8, k, MUC[4 if k < 0 else 2]); w.p(9, k, MUC[1]) if abs(k) < 4 else None
    w.p(10, -5, MUC[3]); w.p(9, -5, MUC[2]); w.p(7, 5, MUC[2]); w.p(6, 5, MUC[1])
    w.p(8, 0, TIM[4]); w.p(9, 0, TIM[2])
    return w


def thu_nha():
    """Vạn Thú Nha Đao (Thiên Yêu Học Phủ): đao xương, lưỡi cắm răng thú"""
    w = Ve(1, 30)
    X = ["5a4632", "8f7450", "c9ab7a", "efdcb0", "fffbe8"]
    w.chuoi(2, 7, ["3a2216", "6a4227", "96633a", "c79a63", "ffffff"])
    w.p(0, 0, X[3]); w.p(1, 0, X[2]); w.p(1, -1, X[4]); w.p(1, 1, X[1])
    w.luoi(10, 27, lambda t: 2.4 - t * 0.6, lambda t: 2.4 + 0.8 * math.sin(t * 3) - t * t * 2.4, X, "c9ab7a")
    for i in (12, 15, 18, 21, 24):
        for k, (di, c) in enumerate(((0, 3), (0, 4), (1, 4), (1, 3))):
            w.p(i + di, 3 + k, X[c])
            if k < 2:
                w.p(i + di + 1, 3 + k, X[2])
    for i in (13, 17, 21):
        w.p(i, -1, DO[3]); w.p(i + 1, 0, DO[2])
    # túm lông ở chặn tay
    w.stamp(4, 18, ["..ab..", ".abbc.", "abbcc.", ".bbccd", "..bcd.", "...d.."], {"a": "fffbe8", "b": "c9ab7a", "c": "8f7450", "d": "5a4632"})
    w.p(8, 0, DO[3]); w.p(9, 0, DO[2]); w.p(8, 1, DO[2])
    return w


def ma_dao():
    """Thôn Linh Ma Đao (Hắc Ma Sơn): đao đen có con mắt đỏ và hàm răng"""
    w = Ve(1, 30)
    P = ["120a1c", "241532", "3e2656", "5c3a7e", "b07ae0"]
    w.chuoi(2, 7, HUYET)
    w.p(0, 0, P[4]); w.p(1, 0, P[3]); w.p(1, -1, P[4]); w.p(1, 1, P[1])
    w.luoi(10, 28, lambda t: 2.6 + 1.2 * math.sin(t * 6), lambda t: 3.4 * math.sin(min(1, 0.35 + t * 0.7) * 2.7) + 1, P, "3e2656")
    for i in range(12, 26, 2):
        w.p(i, 3, "f2e8ff"); w.p(i, 4, "c8b8dc") if i % 4 else None
    # con mắt
    for i, v, c in ((15, 0, "2c0818"), (16, 0, HUYET[3]), (17, 0, "ffe070"), (18, 0, HUYET[3]), (19, 0, "2c0818"), (16, -1, HUYET[2]), (17, -1, HUYET[3]), (18, -1, HUYET[2]), (16, 1, HUYET[2]), (17, 1, HUYET[3]), (18, 1, HUYET[2])):
        w.p(i, v, c)
    for i, h in ((12, 2), (15, 3), (19, 3), (22, 2), (25, 2)):
        for k in range(h):
            w.p(i + k, -4 - k, P[3 if k < h - 1 else 4])
    for k in range(-3, 4):
        w.p(8, k, HUYET[3 if k < 0 else 2]); w.p(9, k, HUYET[1])
    return w


def loan_dao():
    """Phá Lãng Loan Đao (Hải Hồng Phái): loan đao cong như con sóng đỏ"""
    w = Ve(2, 30)
    P = ["7a2430", "b8404a", "e87a72", "ffc4b0", "fff6ee"]
    w.chuoi(2, 6, ["12324a", "1f5a7c", "3a92b4", "8fd6e6", "ffffff"])
    w.p(0, 0, VANG[3]); w.p(1, 0, VANG[2]); w.p(1, -1, VANG[4])
    for i in range(9, 27):
        t = (i - 9) / 17
        s = round(3.2 * math.sin(t * 2.5) - t * t * 4.2)
        l, r = 1.4, 1.4 + 2.2 * math.sin(min(1, t * 1.05) * 2.9)
        for v in range(-2, 5):
            if -l <= v <= r:
                w.p(i, v + s, P[4] if v >= r - 0.99 else P[1] if v <= -l + 0.99 else P[3 if v > 0 else 2])
    # bọt sóng trên sống đao
    for i, v in ((13, 0), (17, 0), (21, -1)):
        w.p(i, v - 0, "ffffff")
    for k in range(-3, 4):
        w.p(8, k, VANG[4 if k < 0 else 3]); w.p(7, k, VANG[1]) if abs(k) < 3 else None
    w.tua(5, 25, DO, 5)
    return w


def viem_vu():
    """Viêm Vũ Thương (Diễm gia): mũi thương là ngọn lửa ba nhánh"""
    w = Ve(1, 30)
    w.than(0, 19, [DO[3], DO[1]], -1)
    for i in (3, 4, 11, 12):
        w.p(i, -1, VANG[4]); w.p(i, 0, VANG[2])
    for (v0, h, r, i0) in ((-4, 7, 1, 19), (4, 7, 1, 19), (0, 11, 2, 19)):
        for k in range(h):
            t = k / (h - 1)
            b = max(0, round(r * math.sin(min(1, 0.3 + t * 0.75) * math.pi) + (0.4 if t < 0.5 else 0)))
            s = v0 + (round(math.sin(t * 3) * (1 if v0 < 0 else -1)) if v0 else 0)
            for v in range(-b, b + 1):
                w.p(i0 + k, s + v, LUA[4 if t < 0.3 and abs(v) < b + (b == 0) else 3 if v < 0 or t < 0.45 else 2 if t < 0.85 else 1])
    for k in range(-3, 4):
        w.p(18, k, VANG[4 if k < 0 else 3 if k < 2 else 2]); w.p(17, k, VANG[1]) if abs(k) < 3 else None
    w.tua(16, 18, LUA, 7)
    return w


def huyet_anh():
    """Huyết Ảnh Thương (Huyết Linh Tông): cán xương, mũi thương nhỏ máu"""
    w = Ve(1, 30)
    w.than(0, 19, ["e4d6d0", "8a6a70"], -1)
    for i in (2, 6, 10, 14):
        w.p(i, -1, HUYET[2]); w.p(i, 0, HUYET[1]); w.p(i + 1, -1, "ffffff")
    w.luoi(20, 30, lambda t: 1 + 2.2 * math.sin(min(1, t * 1.1 + 0.1) * 2.9), lambda t: 1 + 2.2 * math.sin(min(1, t * 1.1 + 0.1) * 2.9), HUYET, "5e0f24")
    for i, v in ((22, 0), (24, 0), (26, 0)):
        w.p(i, v, "ffb0a4")
    # móc ngược hai bên
    for s in (-1, 1):
        for k, c in ((3, 3), (4, 3), (5, 2)):
            w.p(20 - (k - 3), s * k, HUYET[c])
    # giọt máu
    w.xy(25, 13, HUYET[3]); w.xy(25, 14, HUYET[3]); w.xy(24, 14, HUYET[2]); w.xy(26, 14, HUYET[2]); w.xy(25, 15, HUYET[2]); w.xy(21, 17, HUYET[3]); w.xy(21, 18, HUYET[2])
    w.p(19, 0, HUYET[4]); w.p(19, -1, HUYET[3]); w.p(19, 1, HUYET[1]); w.p(18, 1, HUYET[2])
    return w


def phi_hoa():
    """Phi Hoa Cung (Bách Hoa Tông): cánh cung là cành đào trổ hoa"""
    w = cung(["4a2a1c", "7a4a2e", "a87048", "d0a070", "f0d0a0"], SEN, "ffd0e0", SEN)
    for x, y in ((6, 17), (9, 11), (12, 8), (17, 5), (22, 4), (4, 22), (3, 26)):
        w.stamp(x - 1, y - 1, [".a.", "aba", ".a."], {"a": SEN[3], "b": VANG[4]})
    for x, y in ((8, 14), (15, 7), (5, 19), (20, 5)):
        w.xy(x, y, LUC[3]); w.xy(x - 1, y, LUC[2])
    return w


def tinh_quy():
    """Tinh Quỹ Cung (Thiên Cơ Điện): vòng quỹ đạo sao quanh cánh cung"""
    w = cung(DEM, VANG, "c8d8ff", VANG)
    for a in range(0, 360, 6):
        x = 12.5 + math.cos(math.radians(a)) * 8.4
        y = 12.5 + math.sin(math.radians(a)) * 8.4
        k = (round(x), round(y))
        if not w.a[k[1], k[0], 3] and 100 < a < 350:
            w.xy(*k, VANG[3 if a % 12 else 2])
    for x, y in ((4, 11), (11, 4), (6, 6), (4, 16), (17, 5)):
        w.stamp(x - 1, y - 1, [".a.", "aba", ".a."], {"a": "ffe9a0", "b": "ffffff"})
    return w


def minh_dang():
    """Minh Đăng Trượng (Hỏa Minh Giáo): lồng đèn lửa thánh treo ở đầu trượng"""
    w = Ve(2, 29)
    w.than(0, 20, [DO[3], DO[1]], -1)
    for i in (2, 3, 10, 11):
        w.p(i, -1, VANG[4]); w.p(i, 0, VANG[2])
    # móc cong
    for x, y, c in ((22, 7, 3), (23, 6, 4), (24, 6, 3), (25, 6, 3), (26, 7, 2), (26, 8, 2)):
        w.xy(x, y, VANG[c])
    w.stamp(22, 9, ["...gg...", "..gGGg..", ".rrrrrr.", "rRyYYyRr", "rRYWWYRr", "rRYWWYRr", "rRyYYyRr", ".rrrrrr.", "..gGGg..", "...rr...", "...r...."],
            {"g": VANG[2], "G": VANG[4], "r": LUA[1], "R": LUA[2], "y": LUA[3], "Y": LUA[4], "W": "ffffff"})
    w.p(20, 0, VANG[4]); w.p(20, -1, VANG[3]); w.p(21, 0, VANG[3])
    return w


def huyen_quy():
    """Huyền Quy Trượng (Quy Tộc): mai rùa xanh thẫm đội trên đầu trượng"""
    w = Ve(2, 29)
    w.than(0, 14, ["7a6a4a", "4a3c26"], -1)
    for i in (3, 8):
        w.p(i, -1, "a8966a"); w.p(i, 1, "4a3c26")
    # bốn chân, đầu, đuôi nằm dưới mai
    w.stamp(26, 0, ["..aab.", ".aaeab", ".aaaab", "aaab..", "aab..."], {"a": LUC[3], "b": LUC[1], "e": "14121e"})
    for x, y in ((14, 3), (13, 12), (27, 14), (19, 17)):
        w.stamp(x, y, [".aa", "aab", "ab."], {"a": LUC[2], "b": LUC[1]})
    cx, cy = 20.5, 9.5
    # vân mai: ô lục giác giữa, sáu ô quanh
    tam = [(0, 0)] + [(math.cos(math.radians(k * 60 + 30)) * 5, math.sin(math.radians(k * 60 + 30)) * 4.6) for k in range(6)]
    for y in range(32):
        for x in range(32):
            dx, dy = x - cx, y - cy
            d = math.hypot(dx, dy)
            if d >= 7:
                continue
            q = sorted((math.hypot(dx - u, dy - v), k) for k, (u, v) in enumerate(tam))
            if d > 6:
                c = LUC[3] if dx + dy < -2 else LUC[2] if dx + dy < 4 else LUC[1]
            elif q[1][0] - q[0][0] < 0.95:
                c = NGOC[0]
            else:
                u, v = tam[q[0][1]]
                k = (dx - u) + (dy - v)
                c = NGOC[4 if k < -1.5 else 3 if k < 0.6 else 2]
            w.xy(x, y, c)
    w.p(13, 0, VANG[3]); w.p(13, -1, VANG[4]); w.p(13, 1, VANG[2]); w.p(14, 0, VANG[2])
    return w


def duoc_linh():
    """Dược Linh Trượng (Đan Cốc): hồ lô ngọc xanh treo dây, lá thuốc quấn cán"""
    w = Ve(2, 29)
    w.than(0, 24, [DA[3], DA[1]], -1)
    for i, s in ((3, -2), (4, -3), (9, 2), (10, 3), (15, -2), (16, -3)):
        w.p(i, s, LUC[3]); w.p(i + 1, s, LUC[2])
    w.p(25, 0, DA[3]); w.p(25, -1, DA[4]); w.xy(27, 5, DA[2]); w.xy(28, 6, DA[2]); w.xy(28, 7, DO[3])
    P = ["1a4a34", "2f7a50", "54b07a", "9be0b0", "effff0"]
    for (cx, cy, r) in ((26.5, 10.5, 2.6), (25.5, 16, 4.2)):
        for y in range(32):
            for x in range(32):
                d = math.hypot(x - cx, y - cy)
                if d < r:
                    k = (x - cx + y - cy) / r
                    w.xy(x, y, P[4 if k < -0.9 else 3 if k < -0.2 else 2 if k < 0.6 else 1])
    for x in range(24, 30):
        w.xy(x, 12, DO[3 if x < 27 else 2])
    w.stamp(23, 14, [".ww", "w.."], {"w": P[4]})
    w.xy(25, 16, DO[3]); w.xy(26, 17, DO[2]); w.xy(25, 18, DO[2])
    return w


TRAN_PHAI = {
    "sword_van": lang_van,
    "sword_han": han_loi,
    "sword_chinh": chinh_khi,
    "sword_da": da_anh,
    "dao_thu": thu_nha,
    "dao_ma": ma_dao,
    "dao_lang": loan_dao,
    "spear_viem": viem_vu,
    "spear_huyet": huyet_anh,
    "bow_hoa": phi_hoa,
    "bow_quy": tinh_quy,
    "staff_dang": minh_dang,
    "staff_rua": huyen_quy,
    "staff_duoc": duoc_linh,
}

# mã hình: (hàm vẽ, có viền ngoài)
BINH = {
    "sword_ha": tinh_ha,
    "sword_dien": tu_dien,
    "dao_viem": xich_viem,
    "dao_nhac": tran_nhac,
    "spear_long": ban_long,
    "spear_nguyet": nguyet_nha,
    "bow_loan": thanh_loan,
    "bow_nhat": xa_nhat,
    "staff_tinh": tu_tinh,
    "staff_lien": bich_lien,
}


def hinh(n):
    w = {**BINH, **TRAN_PHAI}[n]()
    w.vien()
    return w.im()


if __name__ == "__main__":
    import sys

    ns = list(BINH) + list(TRAN_PHAI)
    K = 9
    o = Image.new("RGB", (5 * 32 * K + 40, (len(ns) + 4) // 5 * (32 * K + 40)), (86, 92, 104))
    for i, n in enumerate(ns):
        im = hinh(n)
        b = im.resize((32 * K, 32 * K), 0)
        x, y = i % 5 * (32 * K + 8), i // 5 * (32 * K + 40)
        o.paste(b, (x, y), b)
        o.paste(im, (x + 4, y + 32 * K + 4), im)
    o.save(sys.argv[1] if len(sys.argv) > 1 else "binh.png")
    print(o.size)
