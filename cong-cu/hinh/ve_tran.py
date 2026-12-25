"""Hình cho vũ kỹ trấn phái (T47, docs/52): thiết kỵ ba khung phi nước đại, cánh hoa, răng nanh. Vẽ thang xám để lúc chạy nhuộm theo linh căn. Tự vẽ bằng mã.

Chạy thẳng file này thì ra ảnh kiểm.
"""

import numpy as np
from PIL import Image, ImageDraw

INK = (26, 24, 40, 255)
G = [(64, 62, 84, 255), (112, 110, 136, 255), (164, 163, 186, 255), (214, 214, 230, 255), (255, 255, 255, 255)]


def vien(im, c=INK):
    a = np.array(im)
    m = a[..., 3] > 0
    n = np.zeros_like(m)
    n[1:] |= m[:-1]
    n[:-1] |= m[1:]
    n[:, 1:] |= m[:, :-1]
    n[:, :-1] |= m[:, 1:]
    a[n & ~m] = c
    return Image.fromarray(a)


# chân ngựa ba khung: (gối, móng) của chân trước xa, trước gần, sau xa, sau gần
CHAN = [
    [((40, 27), (47, 25)), ((41, 29), (49, 30)), ((14, 28), (7, 31)), ((13, 27), (5, 27))],
    [((37, 29), (41, 35)), ((38, 30), (36, 36)), ((17, 29), (13, 35)), ((18, 30), (20, 36))],
    [((36, 30), (31, 33)), ((37, 30), (33, 35)), ((21, 30), (27, 34)), ((20, 30), (24, 36))],
]


def ky_binh(k):
    im = Image.new("RGBA", (74, 52), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    nhun = [0, 1, 0][k]
    T = 14
    y = lambda v: v + nhun + T
    t, tg, s, sg = CHAN[k]
    # hai chân xa
    for (x0, y0), ((gx, gy), (mx, my)) in (((36, 24), t), ((18, 24), s)):
        d.line([(x0, y(y0)), (gx, gy + T), (mx, my + T)], fill=G[0], width=3)
    # đuôi
    d.polygon([(13, y(18)), (6, y(17 + k)), (1, y(22 + k)), (5, y(23)), (2, y(27)), (9, y(24)), (14, y(22))], fill=G[1])
    # thân, ức, mông
    d.ellipse([11, y(16), 26, y(28)], fill=G[2])
    d.ellipse([26, y(15), 41, y(28)], fill=G[2])
    d.rectangle([17, y(17), 34, y(27)], fill=G[2])
    # cổ, bờm, đầu
    d.polygon([(33, y(18)), (40, y(7)), (46, y(9)), (42, y(24))], fill=G[2])
    d.polygon([(40, y(5)), (45, y(5)), (54, y(12)), (53, y(15)), (49, y(15)), (43, y(12))], fill=G[3])
    d.polygon([(41, y(5)), (42, y(1)), (44, y(5))], fill=G[3])
    for i in range(6):
        d.line([(39 - i, y(6 + 2 * i)), (35 - i, y(6 + 2 * i))], fill=G[1], width=2)
    # giáp ngựa: vảy hàng ngang, viền sáng
    for r in range(3):
        for c in range(9):
            x = 14 + c * 3 + r % 2
            d.rectangle([x, y(18 + r * 3), x + 2, y(20 + r * 3)], fill=G[3 if (c + r) % 2 else 1])
    d.line([(13, y(27)), (39, y(27))], fill=G[4])
    d.line([(44, y(8)), (51, y(12))], fill=G[4])
    d.point((47, y(9)), fill=INK)
    # hai chân gần
    for (x0, y0), ((gx, gy), (mx, my)) in (((37, 25), tg), ((17, 25), sg)):
        d.line([(x0, y(y0)), (gx, gy + T)], fill=G[3], width=4)
        d.line([(gx, gy + T), (mx, my + T)], fill=G[2], width=3)
        d.rectangle([mx - 1, my - 1 + T, mx + 1, my + 1 + T], fill=G[4])
    # áo choàng bay
    d.polygon([(21, y(0)), (12, y(1 + k)), (5, y(8 - k)), (9, y(11)), (15, y(9)), (22, y(14))], fill=G[0])
    d.line([(20, y(2)), (10, y(6))], fill=G[1])
    # người: chân, thân giáp, vai
    d.line([(24, y(15)), (30, y(22)), (33, y(24))], fill=G[1], width=4)
    d.polygon([(20, y(16)), (19, y(1)), (29, y(0)), (30, y(16))], fill=G[2])
    d.polygon([(26, y(1)), (29, y(0)), (30, y(16)), (27, y(16))], fill=G[1])
    for r in (4, 8, 12):
        d.line([(20, y(r)), (29, y(r))], fill=G[4 if r == 8 else 3])
    d.rectangle([17, y(-1), 22, y(4)], fill=G[3])
    d.line([(17, y(-1)), (22, y(-1))], fill=G[4])
    d.rectangle([28, y(-1), 32, y(3)], fill=G[3])
    d.line([(28, y(-1)), (32, y(-1))], fill=G[4])
    # mũ trụ, khe mắt, chùm lông
    d.ellipse([21, y(-10), 30, y(-1)], fill=G[3])
    d.arc([21, y(-10), 30, y(-1)], 180, 300, fill=G[4])
    d.line([(26, y(-5)), (30, y(-5))], fill=INK)
    d.polygon([(25, y(-10)), (18, y(-12 + k % 2)), (10, y(-6)), (16, y(-7)), (22, y(-7))], fill=G[1])
    # tay và thương dài quá đầu ngựa
    d.line([(29, y(3)), (36, y(8))], fill=G[3], width=3)
    d.line([(8, y(12)), (64, y(5))], fill=G[3], width=2)
    d.polygon([(62, y(2)), (72, y(4)), (63, y(8))], fill=G[4])
    d.line([(61, y(4)), (61, y(8))], fill=G[1], width=2)
    return vien(im)


def canh_hoa(k):
    """Cánh hoa đào cỡ lớn, hai góc nhìn"""
    im = Image.new("RGBA", (11, 9), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if k == 0:
        d.ellipse([1, 1, 8, 7], fill=(255, 176, 208, 255))
        d.ellipse([3, 2, 7, 5], fill=(255, 226, 238, 255))
        d.polygon([(8, 3), (10, 4), (8, 5)], fill=(226, 104, 150, 255))
        d.point((1, 4), fill=(0, 0, 0, 0))
        d.line([(2, 7), (6, 7)], fill=(226, 104, 150, 255))
    else:
        d.polygon([(0, 5), (4, 2), (9, 3), (10, 5), (5, 6)], fill=(255, 176, 208, 255))
        d.line([(1, 5), (5, 3), (8, 4)], fill=(255, 240, 246, 255))
        d.line([(3, 6), (8, 5)], fill=(226, 104, 150, 255))
    return im


def nanh():
    """Một chiếc nanh cong chĩa lên, gốc ở mép dưới"""
    im = Image.new("RGBA", (16, 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for y in range(1, 33):
        t = y / 32
        r = 0.4 + 5.6 * t**0.8
        cx = 11 - 4 * t - 2.4 * np.sin(t * np.pi) * 0.4
        x0, x1 = round(cx - r), round(cx + r)
        d.line([(x0, y), (x1, y)], fill=G[3])
        d.line([(x0, y), (x0 + max(1, round(r * 0.7)), y)], fill=G[4])
        if r > 1.5:
            d.line([(x1 - round(r * 0.5), y), (x1, y)], fill=G[2])
        if y % 7 == 0 and r > 3:
            d.line([(cx, y), (x1, y)], fill=G[1])
    return vien(im)


SPR = {
    "nt/ky_binh/0": (ky_binh(0), 32, 50),
    "nt/ky_binh/1": (ky_binh(1), 32, 50),
    "nt/ky_binh/2": (ky_binh(2), 32, 50),
    "nt/canh_dao_to/0": (canh_hoa(0), 5, 4),
    "nt/canh_dao_to/1": (canh_hoa(1), 5, 4),
    "nt/nanh": (nanh(), 8, 33),
}

if __name__ == "__main__":
    import sys

    K = 6
    o = Image.new("RGB", (3 * 74 * K + 20, 96 * K), (86, 92, 104))
    x = y = 0
    for i, (n, (im, _, _)) in enumerate(SPR.items()):
        b = im.resize((im.width * K, im.height * K), 0)
        if i == 3:
            x, y = 0, 54 * K
        o.paste(b, (x, y), b)
        x += b.width + 8
    o.save(sys.argv[1])
