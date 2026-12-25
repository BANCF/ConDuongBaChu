"""Ưng nhân, yêu thân của Ưng tộc (T48, docs/53): thân lấy dáng từ jade-pass/cast/bat.png (MIT) rồi đổi màu lông,
đầu ưng, đôi cánh lông vũ, vuốt vàng do dự án tự vẽ. Ba hướng, mỗi hướng sáu khung như hổ nhân: đứng, hai bước, lấy đà, ra đòn, trúng đòn.

Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/ung.png.
"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw

from chung import J
from ve_vat import Ve

W, H = 96, 80
OX, OY = 16, 14  # ô 64x64 của dáng gốc đặt vào đây
MUC = (26, 18, 26, 255)

LONG = ["#3a2230", "#6a4038", "#9a6640", "#c8945a", "#ecc88a"]  # lông thân nâu đồng
CANH = ["#2a1a2c", "#4c2e34", "#74492f", "#a4703c", "#d8a658"]
MUT = ["#7c6a58", "#c8b48c", "#f4ecd0", "#ffffff"]  # đầu lông trắng
DAU = ["#6e6484", "#9f96b2", "#cdc6d8", "#ece8f0", "#ffffff"]
MO = ["#7a3c10", "#d8841c", "#ffc83c", "#fff2a0"]
LAM = ["#123a52", "#1f6c86", "#3fb0bc", "#a6f0e4"]  # khố, đai màu ngọc

# màu của dáng gốc đổi sang: xám thành nâu lông, tím thành bóng nâu, cam thành ngọc
DOI = {
    (16, 15, 32): (26, 18, 26), (32, 29, 49): (50, 30, 34), (51, 48, 73): (84, 50, 42), (80, 80, 105): (126, 80, 52),
    (119, 118, 138): (172, 118, 72), (164, 161, 172): (216, 168, 108), (210, 206, 208): (246, 220, 164), (73, 37, 103): (66, 38, 44),
    (41, 54, 89): (60, 36, 44), (24, 40, 55): (36, 24, 32), (97, 54, 41): (22, 70, 92), (148, 83, 50): (34, 116, 138),
    (197, 131, 69): (72, 178, 184), (70, 22, 49): (16, 48, 70), (119, 30, 50): (24, 84, 108), (242, 148, 116): (240, 200, 130),
    (255, 190, 145): (255, 226, 170), (68, 112, 64): (72, 178, 184), (129, 170, 69): (166, 240, 228), (34, 68, 53): (22, 70, 92),
}

guong = lambda p, m=32: [(2 * m - x, y) for x, y in p]
_T0 = [(8, 39), (9, 31), (15, 24), (22, 20), (24, 22), (22, 28), (27, 32), (27, 34), (24, 36), (22, 39), (18, 41), (16, 45), (13, 39)]
_S0 = [(8, 43), (10, 34), (16, 27), (23, 23), (24, 27), (23, 31), (28, 34), (28, 36), (25, 40), (21, 42), (18, 47), (16, 47), (14, 42)]
_len = lambda p, d: [(x, y + d) for x, y in p]
# phần cánh dơi phải xóa ở từng khung, đo bằng mắt trên lưới 64
XOA = {
    (0, 0): [_T0, guong(_T0)],
    (0, 1): [_T0, guong(_T0)],
    (0, 2): [_len(_T0, 0), guong(_T0)],
    (0, 3): [[(7, 34), (11, 25), (18, 22), (26, 22), (25, 30), (27, 33), (24, 34), (20, 33), (18, 36), (16, 39), (13, 43), (11, 36)],
             [(56, 41), (55, 33), (48, 26), (42, 23), (41, 27), (42, 31), (38, 36), (38, 39), (42, 41), (46, 46), (48, 42), (53, 39)]],
    (0, 4): [[(10, 37), (13, 30), (20, 26), (29, 24), (28, 28), (27, 31), (31, 34), (31, 36), (26, 37), (22, 38), (21, 42), (16, 47), (14, 38)],
             [(59, 37), (57, 30), (50, 26), (44, 24), (44, 28), (46, 31), (43, 35), (43, 39), (47, 41), (50, 38), (54, 37)]],
    (0, 5): [[(7, 39), (10, 31), (16, 26), (24, 24), (24, 29), (22, 32), (27, 35), (27, 37), (23, 38), (20, 40), (17, 46), (13, 46), (13, 39)],
             [(57, 39), (55, 31), (48, 26), (43, 22), (40, 22), (40, 28), (43, 32), (41, 35), (42, 37), (46, 38), (48, 42), (53, 38)]],
    (1, 0): [[(12, 41), (14, 35), (17, 28), (24, 19), (31, 14), (35, 14), (34, 21), (33, 26), (36, 29), (34, 31), (32, 38), (30, 41), (25, 38), (24, 46), (20, 46), (20, 38), (15, 41)]],
    (1, 1): [[(11, 40), (13, 34), (17, 27), (25, 18), (32, 14), (37, 14), (35, 22), (35, 27), (38, 29), (36, 31), (35, 36), (32, 39), (28, 36), (25, 43), (21, 43), (21, 37), (16, 38)]],
    (1, 2): [[(12, 41), (14, 34), (18, 27), (26, 18), (32, 14), (37, 14), (35, 22), (34, 27), (37, 29), (36, 32), (35, 36), (31, 39), (28, 36), (28, 42), (23, 42), (22, 37), (17, 38)]],
    (1, 3): [[(9, 30), (12, 23), (19, 18), (27, 14), (35, 14), (35, 18), (33, 22), (36, 27), (34, 30), (30, 31), (27, 28), (25, 31), (23, 36), (20, 40), (13, 39), (15, 31), (11, 31)]],
    (1, 4): [[(10, 41), (13, 34), (19, 29), (26, 25), (34, 24), (34, 29), (32, 33), (35, 36), (33, 39), (30, 42), (27, 41), (22, 44), (17, 45), (18, 39), (13, 41)]],
    (1, 5): [[(7, 44), (9, 35), (13, 28), (18, 23), (24, 21), (28, 16), (34, 16), (32, 28), (26, 30), (24, 32), (28, 34), (31, 36), (28, 39), (25, 38), (24, 43), (20, 44), (16, 39), (12, 44)]],
    (2, 0): [_S0, guong(_S0)],
    (2, 1): [_len(_S0, -1), guong(_len(_S0, -1))],
    (2, 2): [_len(_S0, 0), guong(_S0)],
    (2, 3): [[(7, 32), (12, 25), (18, 21), (27, 20), (25, 27), (27, 32), (23, 32), (19, 33), (17, 37), (11, 41), (11, 33)],
             [(57, 42), (55, 33), (48, 27), (42, 24), (41, 28), (43, 32), (39, 36), (40, 39), (43, 41), (46, 47), (49, 42), (54, 41)]],
    (2, 4): [[(10, 41), (13, 33), (20, 28), (28, 25), (31, 25), (30, 31), (33, 36), (32, 38), (29, 42), (24, 41), (21, 46), (19, 41), (14, 41)]],
    (2, 5): [[(7, 40), (10, 32), (17, 27), (25, 24), (25, 29), (23, 31), (29, 35), (28, 37), (24, 39), (20, 38), (17, 43), (14, 39)],
             [(57, 40), (55, 32), (48, 27), (43, 22), (40, 22), (40, 29), (44, 33), (41, 35), (41, 37), (44, 38), (47, 42), (50, 39)]],
}
# tâm đầu từng khung, và khung xóa đầu cũ (nửa rộng, trên, dưới)
DAU_O = {
    (0, 0): (32.5, 30), (0, 1): (32.5, 30), (0, 2): (32.5, 30.5), (0, 3): (33.5, 33.5), (0, 4): (37.5, 33.5), (0, 5): (32.5, 30.5),
    (1, 0): (43, 26), (1, 1): (44.5, 26), (1, 2): (44, 26), (1, 3): (45.5, 27), (1, 4): (44, 34), (1, 5): (39.5, 25),
    (2, 0): (32.5, 29.5), (2, 1): (32.5, 29.5), (2, 2): (32.5, 29.5), (2, 3): (34, 30), (2, 4): (38, 33.5), (2, 5): (32.5, 30.5),
}
# vai cắm cánh: [(x, y, bên, góc nâng, dài)], bên -1 là xòe về trái
VAI = {
    (0, 0): [(27, 36, -1, 38, 27), (38, 36, 1, 38, 27)],
    (0, 1): [(27, 36, -1, 32, 27), (38, 36, 1, 32, 27)],
    (0, 2): [(27, 36, -1, 44, 27), (38, 36, 1, 44, 27)],
    (0, 3): [(27, 37, -1, 58, 28), (39, 38, 1, 52, 28)],
    (0, 4): [(30, 39, -1, 24, 28), (43, 38, 1, 40, 26)],
    (0, 5): [(27, 37, -1, 20, 24), (40, 37, 1, 20, 24)],
    (1, 0): [(35, 33, -1, 50, 30)],
    (1, 1): [(36, 33, -1, 44, 30)],
    (1, 2): [(36, 33, -1, 56, 30)],
    (1, 3): [(34, 33, -1, 66, 31)],
    (1, 4): [(33, 38, -1, 30, 32)],
    (1, 5): [(32, 36, -1, 34, 26)],
    (2, 0): [(28, 35, -1, 38, 28), (37, 35, 1, 38, 28)],
    (2, 1): [(28, 35, -1, 32, 28), (37, 35, 1, 32, 28)],
    (2, 2): [(28, 35, -1, 44, 28), (37, 35, 1, 44, 28)],
    (2, 3): [(28, 36, -1, 56, 28), (39, 36, 1, 52, 28)],
    (2, 4): [(32, 38, -1, 26, 29), (42, 37, 1, 44, 26)],
    (2, 5): [(28, 37, -1, 20, 24), (40, 37, 1, 20, 24)],
}


def _vien_la(v, m, mau):
    p = np.pad(m, 1)
    o = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    v.a[o] = mau


def la(im, x, y, a, dai, r, mau, sang, mut=False):
    """Một chiếc lông vũ: gốc hẹp, giữa rộng, chóp tròn; a tính bằng độ, 0 là bên phải, dương là lên trên"""
    v = Ve(W, H)
    c, s = math.cos(math.radians(a)), -math.sin(math.radians(a))
    u = ((v.xx - x) * c + (v.yy - y) * s) / dai
    k = -(v.xx - x) * s + (v.yy - y) * c
    rong = r * np.where(u < 0.78, 0.62 + 0.5 * np.clip(u, 0, 1), 1.01 * np.sqrt(np.clip(1 - ((u - 0.78) / 0.24) ** 2, 0, 1)))
    m = (u > 0) & (u < 1.02) & (np.abs(k) < rong)
    v.to(m, mau, sang - u * 0.26 - k / (r * 5) + (np.abs(k) < 0.5) * 0.12)
    if mut:
        v.to(m & (u > 0.8), MUT, 0.62 - k / (r * 4))
    _vien_la(v, m, (*[int(q * 0.42) for q in bytes.fromhex(mau[0][1:])], 255))
    im.alpha_composite(v.anh())


def canh(im, x, y, ben, nang, dai):
    """Cánh xòe: xương cánh từ vai lên cổ tay, lông dài tỏa từ cổ tay, lông ngắn phủ dọc xương"""
    g = lambda d: d if ben > 0 else 180 - d
    x, y = x + OX, y + OY
    cx, cy = x + math.cos(math.radians(g(nang))) * dai * 0.5, y - math.sin(math.radians(nang)) * dai * 0.5
    n = 7
    for i in range(n):  # lông cánh ngoài, từ dưới lên
        u = i / (n - 1)
        gx, gy = x + (cx - x) * (0.25 + 0.75 * u), y + (cy - y) * (0.25 + 0.75 * u)
        la(im, gx, gy, g(nang - 104 + 84 * u), dai * (0.6 + 0.26 * u), 2.3, CANH, 0.62 + 0.1 * (i % 2), True)
    for i in range(6):  # lông phủ giữa
        u = i / 5
        gx, gy = x + (cx - x) * (0.08 + 0.92 * u), y + (cy - y) * (0.08 + 0.92 * u)
        la(im, gx, gy, g(nang - 96 + 70 * u), dai * (0.32 + 0.1 * u), 2.1, LONG, 0.72 + 0.08 * (i % 2))
    v = Ve(W, H)  # xương cánh
    v.to(v.net(x, y, cx, cy, 2.0), LONG, 0.86 - (v.yy - (y + cy) / 2) / 16)
    v.to(np.hypot(v.xx - cx, v.yy - cy) < 2.4, LONG, 0.95 - (v.yy - cy) / 7)
    _vien_la(v, v.a[..., 3] > 0, (70, 40, 38, 255))
    im.alpha_composite(v.anh())


def dau_truoc(v, x, y, sau=False, dau=False):
    # chùm lông gáy
    for i, d in enumerate((-5, -2, 2, 5)):
        v.to(v.da_giac([(x + d * 0.8 - 1.6, y - 4), (x + d * 1.5, y - 10 + abs(d) * 0.5), (x + d * 0.8 + 1.6, y - 4)]), DAU, 0.62 + 0.08 * (i % 2))
    v.to(((v.xx - x) / 6.6) ** 2 + ((v.yy - y) / 6.6) ** 2 < 1, DAU, 0.8 - (v.yy - y) / 13 - np.abs(v.xx - x + 1.5) / 24)
    # cổ lông tua xuống ngực
    for d in (-5, -2.5, 0, 2.5, 5):
        v.to(v.da_giac([(x + d - 1.8, y + 3), (x + d + 1.8, y + 3), (x + d * 1.15, y + 10 - abs(d) * 0.5)]), DAU, 0.66 - abs(d) / 14 + 0.1 * (d % 5 == 0))
    if sau:
        for d in (-3, 0, 3):
            v.to(v.net(x + d, y - 4, x + d * 1.15, y - 1, 0.5), DAU, 0.3)
            v.to(v.net(x + d + 1.5, y, x + d * 1.15 + 1.5, y + 3, 0.5), DAU, 0.35)
        return
    # mày nâu, mắt vàng, mỏ
    for s in (-1, 1):
        v.to(v.da_giac([(x + s * 0.8, y - 0.4), (x + s * 6.4, y - 3.8), (x + s * 6.4, y + 1.4), (x + s * 2.4, y + 2)]), LONG, 0.2)
        if dau:
            v.to(v.net(x + s * 2, y + 0.4, x + s * 4.4, y + 0.2, 0.6), [MUT[0]] * 2, 0.5)
        else:
            v.to((np.abs(v.xx - x - s * 3.8) < 1.2) & (np.abs(v.yy - y - 0.4) < 0.8), ["#ff9a1a", "#ffe45a"], 0.6 + s * (v.xx - x - s * 3.8) / 3)
    v.to(v.da_giac([(x - 2.4, y + 0.8), (x + 2.4, y + 0.8), (x + 1.4, y + 4), (x, y + 6.6), (x - 1.4, y + 4)]), MO, 0.82 - (v.yy - y - 2) / 9 - (v.xx - x) / 9)


def dau_ngang(v, x, y, ha=0.0, nghieng=0.0, dau=False):
    c, s = math.cos(nghieng), math.sin(nghieng)
    q = lambda a, b: (x + a * c - b * s, y + a * s + b * c)
    # lông gáy bay về sau
    for i, (a, b) in enumerate(((-11, -6), (-12, -2.4), (-11, 1.6), (-9, 5))):
        v.to(v.da_giac([q(-2, -5 + i * 2.2), q(a, b), q(-3, -1.6 + i * 2.2)]), DAU, 0.6 + 0.08 * (i % 2))
    v.to(((v.xx - x) / 6.8) ** 2 + ((v.yy - y) / 6.2) ** 2 < 1, DAU, 0.8 - (v.yy - y) / 12 + (v.xx - x) / 40)
    for d in (-4, -1.4, 1.2):
        v.to(v.da_giac([q(d - 2, 3), q(d + 2, 3), q(d - 0.6, 10)]), DAU, 0.58 + (0.14 if d < 0 else 0) - d / 40)
    # mỏ quặp
    v.to(v.da_giac([q(4, -3), q(9, -2.6), q(12, 0.4), q(11.6, 4.4), q(9.4, 1.8), q(4.6, 2.2)]), MO, 0.86 - (v.yy - y) / 11)
    if ha:
        v.to(v.da_giac([q(4.6, 2.4), q(9, 2.4 + ha * 0.4), q(8.4, 4 + ha), q(4, 4.4)]), MO, 0.35)
    v.to(v.da_giac([q(-1.4, -2.8), q(6, -3.6), q(5.4, 2), q(-0.4, 1.8)]), LONG, 0.2)
    if dau:
        v.to(v.net(*q(0.8, 0), *q(3.6, 0.2), 0.6), [MUT[0]] * 2, 0.5)
    else:
        ex, ey = q(2.4, -0.4)
        v.to((np.abs(v.xx - ex) < 1.5) & (np.abs(v.yy - ey) < 1), ["#ff9a1a", "#ffe45a"], 0.6 + (v.xx - ex) / 3)


def don_vun(a):
    """Bỏ mấy điểm vụn còn sót của cánh cũ: khối dính liền nào dưới 60 điểm thì xóa"""
    con = a[..., 3] > 0
    da = np.zeros_like(con)
    for y0, x0 in zip(*np.nonzero(con)):
        if da[y0, x0]:
            continue
        khoi, xep = [], [(y0, x0)]
        da[y0, x0] = True
        while xep:
            y, x = xep.pop()
            khoi.append((y, x))
            for i in range(max(0, y - 1), min(64, y + 2)):
                for j in range(max(0, x - 1), min(64, x + 2)):
                    if con[i, j] and not da[i, j]:
                        da[i, j] = True
                        xep.append((i, j))
        if len(khoi) < 60:
            for y, x in khoi:
                a[y, x] = 0


def than(r, k, bat):
    c = bat.crop((k * 64, r * 64, k * 64 + 64, r * 64 + 64))
    a = np.array(c)
    xoa = Image.new("L", (64, 64), 0)
    d = ImageDraw.Draw(xoa)
    for p in XOA[r, k]:
        d.polygon(p, fill=255)
    hx, hy = DAU_O[r, k]
    # đầu cũ và cặp sừng: từ đỉnh ô tới cằm
    nua = 8 if r != 1 else 9
    d.rectangle((hx - nua, 0, hx + nua, hy + (4 if r != 1 else 5)), fill=255)
    a[np.array(xoa) > 0] = 0
    don_vun(a)
    ra = a.copy()
    for cu, moi in DOI.items():
        ra[(a[..., :3] == cu).all(-1) & (a[..., 3] > 0), :3] = moi
    # bàn chân và bàn tay thành vuốt vàng: chỗ da sáng gần mặt đất
    m = (a[..., 3] > 0) & (np.arange(64)[:, None] >= 56)
    for cu, moi in (((80, 80, 105), (216, 132, 28)), ((119, 118, 138), (255, 200, 60)), ((164, 161, 172), (255, 242, 160)), ((51, 48, 73), (150, 82, 20))):
        ra[m & (a[..., :3] == cu).all(-1), :3] = moi
    o = Image.new("RGBA", (W, H))
    o.paste(Image.fromarray(ra), (OX, OY))
    return o


def khung(r, k, bat):
    im = Image.new("RGBA", (W, H))
    if r != 2:
        for c in VAI[r, k]:
            canh(im, *c)
    im.alpha_composite(than(r, k, bat))
    if r == 2:  # nhìn từ sau lưng: cánh che lưng
        for c in VAI[r, k]:
            canh(im, *c)
    hx, hy = DAU_O[r, k]
    v = Ve(W, H)
    if r == 1:
        dau_ngang(v, hx + OX - 1, hy + OY, {4: 2.4, 5: 1.6}.get(k, 0), {3: 0.12, 4: -0.06, 5: -0.45}.get(k, 0), k == 5)
    else:
        dau_truoc(v, hx + OX, hy + OY, r == 2, k == 5)
    im.alpha_composite(v.anh())
    return im


def vien(im):
    a = np.array(im)
    m = a[..., 3] > 0
    p = np.pad(m, 1)
    q = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m
    a[q] = MUC
    a[m, 3] = 255
    return Image.fromarray(a)


def sprites():
    bat = Image.open(J + "cast/bat.png").convert("RGBA")
    for r in range(3):
        for k in range(6):
            yield f"y/ung/{r}/{k}", vien(khung(r, k, bat)), OX + 32, OY + 60


if __name__ == "__main__":
    os.makedirs("ra", exist_ok=True)
    Z = 5
    tam = Image.new("RGBA", (W * 3 * Z, H * 6 * Z), (120, 144, 128, 255))
    for i, (n, im, ax, ay) in enumerate(sprites()):
        tam.alpha_composite(im.resize((W * Z, H * Z), 0), (i % 3 * W * Z, i // 3 * H * Z))
    tam.save("ra/ung.png")
