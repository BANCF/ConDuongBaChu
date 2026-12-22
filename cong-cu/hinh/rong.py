"""Vẽ hư ảnh rồng và khí tức quanh nhân vật, đủ 8 linh căn. Hình của dự án, không lấy từ đâu.

dong-goi-atlas.py gọi file này. Xem riêng: python3 cong-cu/hinh/rong.py
Mỗi hình vẽ to gấp 8 bằng 6 bậc sáng (0 tối nhất, 5 trắng), thu nhỏ, rồi tô theo màu linh căn.
Rồng quay sang phải, sống lưng ở trên. Neo của mọi phần là chỗ nối với thân phía sau.
"""

import math

import numpy as np
from PIL import Image, ImageDraw

K = 8
EMPTY = 255
hx = lambda h: np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)


class Board:
    """Bảng vẽ chỉ số bậc sáng"""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new("L", (w * K, h * K), EMPTY)
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, v):
        self.d.polygon([(x * K, y * K) for x, y in pts], fill=v)

    def dot(self, x, y, rx, ry, v):
        self.d.ellipse(((x - rx) * K, (y - ry) * K, (x + rx) * K, (y + ry) * K), fill=v)

    def curve(self, pts, w0, w1, v):
        """Nét cong Bezier bậc hai hoặc ba, bề rộng thon từ w0 tới w1"""
        n = 60
        for i in range(n + 1):
            q, t = [np.array(p, float) for p in pts], i / n
            while len(q) > 1:
                q = [a + (b - a) * t for a, b in zip(q, q[1:])]
            r = (w0 + (w1 - w0) * t) / 2
            self.dot(q[0][0], q[0][1], r, r, v)

    def small(self, outline=True):
        """Thu nhỏ: mỗi điểm lấy bậc chiếm nhiều nhất, rồi viền tối quanh hình"""
        a = np.array(self.im).reshape(self.h, K, self.w, K).transpose(0, 2, 1, 3).reshape(self.h, self.w, -1)
        out = np.full((self.h, self.w), EMPTY, "uint8")
        for y in range(self.h):
            for x in range(self.w):
                v, n = np.unique(a[y, x], return_counts=True)
                filled = v != EMPTY
                if n[filled].sum() >= K * K * 0.42:
                    out[y, x] = v[filled][n[filled].argmax()]
        if outline:
            solid = np.pad(out != EMPTY, 1)
            near = solid[:-2, 1:-1] | solid[2:, 1:-1] | solid[1:-1, :-2] | solid[1:-1, 2:]
            out[near & (out == EMPTY)] = 0
        return out


def paint(ix, c, d):
    """Tô bậc sáng theo màu sáng c và màu tối d của linh căn"""
    c, d = hx(c), hx(d)
    st = np.array([d * 0.42, d * 0.8, (c + d) / 2, c, c * 0.45 + 255 * 0.55, [255, 255, 250]])
    a = np.zeros((*ix.shape, 4), "uint8")
    m = ix != EMPTY
    a[m, :3] = st[ix[m]].astype("uint8")
    a[m, 3] = 255
    return Image.fromarray(a)


def head(mouth):
    b = Board(58, 44)
    g = mouth * 5  # hàm dưới há ra bao nhiêu
    # bờm: vài lọn dài uốn về sau, thấp hơn gạc
    for a, m, z, w in [
        ((24, 20), (14, 14), (3, 18), 6),
        ((23, 25), (13, 21), (1, 26), 7),
        ((24, 29), (14, 29), (4, 35), 7),
        ((27, 32), (19, 35), (12, 41), 5),
    ]:
        b.curve([a, m, z], w, 1.2, 4)
        b.curve([a, (m[0], m[1] + 0.6), (z[0] + 5, z[1] - 0.4)], w * 0.42, 1, 5)
    # hàm dưới
    b.poly(
        [(25, 28), (34, 28.5 + g * 0.45), (45, 28 + g), (46.5, 30 + g), (40, 33 + g), (28, 33.5), (22, 31)], 2
    )
    b.poly([(29, 31), (39, 31.5 + g), (45, 30.3 + g), (40, 33 + g), (30, 33.5)], 4)
    b.poly([(30, 27), (46, 26.5), (43.5, 28.5 + g * 0.85), (34, 28.5 + g * 0.45)], 0)
    if mouth:
        b.curve([(32, 29), (38, 30), (42, 29.5)], 2, 1.4, 3)  # lưỡi
        for x in (36, 41):
            b.poly([(x, 30.5 + g * 0.6), (x + 1.7, 26.8 + g * 0.6), (x + 3, 30.5 + g * 0.72)], 5)
    # sọ và má
    b.dot(27, 23, 8, 8, 2)
    b.poly(
        [
            (24, 16),
            (33, 16),
            (38, 19.5),
            (44, 18.5),
            (49, 20.5),
            (50, 24.5),
            (46, 27.5),
            (30, 28.5),
            (22, 29),
        ],
        2,
    )
    b.dot(26, 27, 4.2, 3.6, 1)
    b.dot(25.4, 26.2, 3, 2.4, 3)
    # sống mũi sáng, bướu mũi
    b.poly(
        [
            (25, 15.6),
            (33, 15.8),
            (38, 19.3),
            (44, 18.3),
            (48.6, 20.2),
            (45, 21),
            (38, 21.6),
            (32, 18.6),
            (24, 18),
        ],
        3,
    )
    b.dot(46.4, 20, 2.8, 2, 4)
    b.dot(47.6, 22, 1.2, 1, 0)
    b.poly([(31, 26), (49, 24.6), (46, 27.3), (31, 28)], 1)
    for x, l in ((34, 3), (38, 3), (45, 4.6)):  # răng trên, răng nanh ở đầu mõm
        b.poly([(x, 26.8), (x + 2.8, 26.8), (x + 1.2, 26.8 + l)], 5)
    # mắt sáng trong hốc tối, gờ mày
    b.poly([(28.5, 19), (38, 22.4), (36.6, 25), (29.5, 23.6)], 0)
    b.poly([(31, 21), (36.4, 22.8), (35, 24.2), (31.4, 23.4)], 5)
    b.curve([(26, 17), (31, 17), (38.5, 21.4)], 2.6, 1.3, 4)
    # tai
    b.poly([(24, 18), (15, 11.5), (21, 21)], 3)
    # gạc: thân chính dài vươn lên và ra sau, hai nhánh
    b.curve([(28, 16), (25, 7), (17, 7), (10, 1.5)], 3.6, 1.4, 4)
    b.curve([(24, 9), (25, 4), (22, 1)], 2.4, 1.2, 4)
    b.curve([(17.5, 6.6), (13, 7.5), (9.5, 7)], 2, 1.1, 4)
    b.curve([(33, 16.4), (33, 9), (27.5, 4.5)], 2.6, 1.2, 3)
    # râu mép dài, chòm cằm
    b.curve([(47.5, 24), (56, 23), (55, 13), (49, 11)], 1.8, 1.2, 5)
    b.curve([(31, 33), (32, 38), (27, 42)], 3.4, 1.2, 4)
    return b.small()


def body(h, top=False):
    """Một đốt dài 7 điểm ảnh, cao h. top: nhìn từ trên xuống khi rồng uốn dọc màn hình"""
    fin = max(2, round(h * 0.34))
    b = Board(11, h + fin * 2 + 2)
    m = fin + 1  # mép trên của thân
    if top:
        b.poly([(1.5, m), (9.5, m), (9.5, m + h), (1.5, m + h)], 2)
        b.poly([(1.5, m), (9.5, m), (9.5, m + h * 0.2), (1.5, m + h * 0.2)], 1)
        b.poly([(1.5, m + h * 0.8), (9.5, m + h * 0.8), (9.5, m + h), (1.5, m + h)], 1)
        b.poly([(1, m + h * 0.5), (9, m + h * 0.3), (6, m + h * 0.5), (9, m + h * 0.7)], 5)
    else:
        b.poly([(2, m + 1), (9, m + 1), (0.4, m - fin)], 4)  # vây lưng ngả về sau
        b.poly([(1.5, m), (9.5, m), (9.5, m + h), (1.5, m + h)], 2)
        b.poly([(1.5, m), (9.5, m), (9.5, m + h * 0.22), (1.5, m + h * 0.22)], 3)
        if h > 7:
            b.dot(4, m + h * 0.46, 1.6, 1.5, 1)
            b.dot(8, m + h * 0.46, 1.6, 1.5, 1)
            b.dot(4.6, m + h * 0.42, 1.1, 0.9, 3)
        b.poly([(1.5, m + h * 0.68), (9.5, m + h * 0.68), (9.5, m + h), (1.5, m + h)], 4)
        b.poly([(5.6, m + h * 0.68), (6.8, m + h * 0.68), (6.8, m + h), (5.6, m + h)], 2)
    ix = b.small(False)
    # viền chỉ ở mép trên và mép dưới để các đốt liền nhau
    for x in range(ix.shape[1]):
        ys = np.nonzero(ix[:, x] != EMPTY)[0]
        if len(ys):
            for y in (ys[0] - 1, ys[-1] + 1):
                if 0 <= y < ix.shape[0]:
                    ix[y, x] = 0
    return ix


def leg():
    b = Board(20, 18)
    b.curve([(6, 2), (3, 8), (10, 10)], 5, 3, 2)
    b.curve([(7, 3), (5, 8), (10, 9)], 2, 1.4, 3)
    for x, y in ((18, 8), (18, 12.5), (13.5, 15.5)):
        b.curve([(10, 10), ((10 + x) / 2 + 1, (10 + y) / 2 - 1.5), (x, y)], 2.4, 1, 5)
    return b.small()


def tail():
    """Chùm lông đuôi: một bầu lông thon dài, bốn lọn mảnh tẽ ra ở cuối"""
    b = Board(34, 20)
    b.poly([(31, 7.6), (24, 4), (14, 4.4), (1, 9), (13, 14.5), (24, 15), (31, 12.4)], 4)
    for m, z in (((18, 3), (6, 1.5)), ((16, 6), (3, 6)), ((17, 14), (4, 13.5)), ((19, 17), (9, 18))):
        b.curve([(29, 10), m, z], 4.6, 1, 4)
    for m, z in (((18, 6), (9, 4.5)), ((16, 9.5), (4, 9)), ((18, 13), (10, 14))):
        b.curve([(27, 10), m, z], 1.9, 1, 5)
    b.curve([(31, 10), (24, 10), (18, 9.6)], 3.4, 1, 3)
    return b.small()


def flame(i, n=6):
    """Một lưỡi khí bốc lên, lặp kín sau n khung. Game đặt nhiều lưỡi quanh chân nhân vật"""
    w, h, k = 22, 46, i / n
    ix = np.full((h, w), EMPTY, "uint8")
    bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
    for y in range(h):
        up = (h - 1 - y) / (h - 1)  # 0 ở gốc, 1 ở ngọn
        mid = w / 2 + up * 4.6 * math.sin(up * 5.2 - math.tau * k)
        half = (
            7.6
            * min(1, (up / 0.14) ** 0.5)
            * (1 - up) ** 0.85
            * (1 + 0.22 * math.sin(up * 12 - math.tau * k))
        )
        for x in range(w):
            a = abs(x + 0.5 - mid)
            if a > half:
                continue
            lv = (1 - a / max(half, 0.6)) * 4.2 * min(1, up * 5) * (1.15 - up * 0.6) + bay[y % 4, x % 4] * 1.3
            if lv > 0.55 + 0.5 * (up < 0.12):
                ix[y, x] = min(5, max(1, int(lv + 0.6)))
    return ix


def sprites(elements):
    """Trả về (tên, ảnh, neo x, neo y)"""
    parts = [("ro/%s/dau0", head(0), 23, 25), ("ro/%s/dau1", head(1), 23, 25)]
    for i, h in enumerate((13, 11, 8, 5)):
        for n, t in (("than", False), ("lung", True)):
            ix = body(h, t)
            parts.append((f"ro/%s/{n}{i}", ix, 5.5, ix.shape[0] / 2))
    parts += [("ro/%s/chan", leg(), 6, 3), ("ro/%s/duoi", tail(), 30, 10)]
    parts += [(f"kh/%s/{i}", flame(i), 11, 45) for i in range(6)]
    return [(n % e, paint(ix, c, d), x, y) for e, (c, d) in elements.items() for n, ix, x, y in parts]


if __name__ == "__main__":
    import os

    EL = {"hoa": ("#ff8142", "#b53a1c"), "bang": ("#b2eef6", "#4d9db2"), "loi": ("#cfa8ff", "#6b48b4")}
    out = os.path.dirname(os.path.abspath(__file__)) + "/ra/"
    os.makedirs(out, exist_ok=True)
    sheet = Image.new("RGB", (1560, 1080), (66, 78, 72))
    for r, e in enumerate(EL):
        x = 8
        for n, im, _, _ in sprites({e: EL[e]}):
            if n.startswith("kh") and n[-1] not in "03":
                continue
            im = im.resize((im.width * 4, im.height * 4), 0)
            sheet.paste(im, (x, 8 + r * 355), im)
            x += im.width + 8
    sheet.save(out + "rong.png")
