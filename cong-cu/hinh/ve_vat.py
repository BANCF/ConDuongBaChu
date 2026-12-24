"""Vật cảnh của ba đại lục mới (T24): cổ thụ, cột đá gió mài, thuyền, xác thuyền, san hô, dừa, xương rồng và bản đổi màu nhà, đá.

dong-goi-atlas.py gọi sprites(L, hue_region, scale_pixel). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vat.png.
"""
import math

import numpy as np
from PIL import Image

MUC = (24, 18, 26, 255)


class Ve:
    """Khung vẽ điểm ảnh: tô khối theo hàm sáng tối rồi viền mực."""

    def __init__(s, w, h):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)
        s.yy, s.xx = np.mgrid[0:h, 0:w].astype(float)
        rs = np.random.RandomState(w * 31 + h)
        n = Image.fromarray((rs.rand(h // 5 + 3, w // 5 + 3) * 255).astype("uint8")).resize((w, h), Image.BICUBIC)
        s.n = np.array(n) / 255.0
        s.b = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47, (h // 4 + 1, w // 4 + 1))[:h, :w]

    def to(s, m, mau, t):
        """Tô mặt nạ m bằng dải màu, t từ 0 (tối) tới 1 (sáng)."""
        c = np.array([[int(x[i : i + 2], 16) for i in (1, 3, 5)] for x in mau])
        k = np.clip((np.clip(t, 0, 1) * (len(mau) - 1) + 0.5 + s.b * 0.7).astype(int), 0, len(mau) - 1)
        s.a[m] = np.concatenate([c[k], np.full((s.h, s.w, 1), 255)], -1)[m]

    def da_giac(s, pts):
        m = np.zeros((s.h, s.w), bool)
        n = len(pts)
        for i in range(n):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
            if y0 == y1:
                continue
            c = ((s.yy >= min(y0, y1)) & (s.yy < max(y0, y1))) & (s.xx < (x1 - x0) * (s.yy - y0) / (y1 - y0) + x0)
            m ^= c
        return m

    def net(s, x0, y0, x1, y1, w):
        dx, dy = x1 - x0, y1 - y0
        t = np.clip(((s.xx - x0) * dx + (s.yy - y0) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        return np.hypot(s.xx - x0 - t * dx, s.yy - y0 - t * dy) < w

    def vien(s, mau=MUC):
        m = s.a[..., 3] > 0
        p = np.pad(m, 1)
        o = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m
        s.a[o] = mau
        return s

    def anh(s):
        return Image.fromarray(s.a)


def nhuom(im, mau, k=0.5, sang=1.0):
    """Nhuộm về một màu mà giữ sáng tối (đá xám thành đá cát, đá đen)."""
    a = np.array(im).astype(float)
    c = np.array([int(mau[i : i + 2], 16) for i in (1, 3, 5)], float)
    l = a[..., :3].mean(-1, keepdims=True) / 128.0
    a[..., :3] = np.clip((a[..., :3] * (1 - k) + c * l * k) * sang, 0, 255)
    return Image.fromarray(a.astype("uint8"))


def co_thu(L, dem=False):
    """Cổ thụ khổng lồ: thân xoắn nhiều rễ, năm vòm tán ghép từ cây đa."""
    W, H = 236, 232
    v = Ve(W, H)
    cx = W / 2
    go = ["#241812", "#3a2719", "#553a25", "#735135", "#94704a"]
    # rễ xòe
    for x1, y1, w in [(28, 224, 7), (62, 229, 9), (96, 230, 8), (142, 230, 8), (178, 229, 9), (210, 223, 7), (12, 216, 4), (226, 215, 4)]:
        x0 = cx + (x1 - cx) * 0.22
        n = 16
        for i in range(n):
            t = i / n
            a = x0 + (x1 - x0) * t
            b = 186 + (y1 - 186) * (t**0.65)
            m = v.net(a, b, x0 + (x1 - x0) * (t + 1 / n), 186 + (y1 - 186) * ((t + 1 / n) ** 0.65), w * (1.25 - t))
            v.to(m, go, 0.72 - (v.yy - b) / 16 + (v.n - 0.5) * 0.5)
    # thân
    f = lambda y: 26 + 13 * np.exp(-((y - 100) / 34) ** 2) + 26 * np.clip((y - 168) / 46, 0, 1) ** 2
    tam = cx + np.sin(v.yy / 27) * 5
    m = (np.abs(v.xx - tam) < f(v.yy)) & (v.yy > 86) & (v.yy < 216)
    u = (v.xx - tam) / f(v.yy)
    van = np.sin(v.xx * 0.62 + np.sin(v.yy * 0.07) * 5 + v.n * 5)
    v.to(m, go, 0.60 - u * 0.42 + van * 0.20 + (v.n - 0.5) * 0.3)
    # hốc cây
    h = ((v.xx - cx - 5) / 10) ** 2 + ((v.yy - 168) / 17) ** 2 < 1
    v.to(h, ["#0e0a0c", "#1a1214", "#2a1c18"], (v.yy - 152) / 50)
    e = (((v.xx - cx - 5) / 13) ** 2 + ((v.yy - 168) / 20) ** 2 < 1) & ~h
    v.to(e, go, 0.85 - (v.yy - 150) / 44)
    # cành lớn
    for x1, y1, w in [(48, 92, 10), (188, 88, 10), (84, 58, 9), (150, 52, 9)]:
        m = v.net(cx + (x1 - cx) * 0.2, 118, x1, y1, w)
        v.to(m, go, 0.62 + (v.n - 0.5) * 0.7)
    v.vien()
    im = v.anh()
    # tán: lấy phần lá của cây đa, xếp sau trước cho dày
    da = np.array(L("flora/banyan.png"))
    r, g, b = (da[..., i].astype(int) for i in range(3))
    la = (da[..., 3] > 0) & ((g > r + 2) | ((g < 70) & (b > r)))
    la[74:] = False
    tan = da.copy()
    tan[~la] = 0
    tan = Image.fromarray(tan)
    tan = tan.crop(tan.getbbox())
    toi = Image.fromarray((np.array(tan) * np.array([0.62, 0.68, 0.74, 1])).astype("uint8"))
    lat = tan.transpose(Image.FLIP_LEFT_RIGHT)
    out = Image.new("RGBA", (W, H))
    for q, x, y in [(toi, 6, 36), (toi, 126, 34), (toi, 66, 6)]:
        out.alpha_composite(q, (x, y))
    out.alpha_composite(im)
    for q, x, y in [(tan, -2, 52), (lat, 132, 50), (lat, 20, 14), (tan, 106, 12), (tan, 64, -4), (lat, 66, 40)]:
        c = q.crop((max(0, -x), max(0, -y), q.width, q.height))
        out.alpha_composite(c, (max(0, x), max(0, y)))
    a = np.array(out)
    if dem:  # bản đêm: lá ngả lam, nấm sáng bám thân
        l = (a[..., 1] > a[..., 0]) & (a[..., 3] > 0)
        a[l, :3] = (a[l, :3] * np.array([0.72, 0.92, 1.18])).clip(0, 255).astype("uint8")
        rs = np.random.RandomState(5)
        for _ in range(26):
            x, y = int(cx + rs.randint(-34, 35)), rs.randint(120, 212)
            if a[y, x, 3] and a[y, x, 0] > a[y, x, 1]:
                a[y, x - 2 : x + 3, :3] = (60, 190, 180)
                a[y - 1, x - 1 : x + 2, :3] = (150, 246, 226)
    # dây leo rủ
    rs = np.random.RandomState(9)
    for _ in range(26):
        x = rs.randint(14, W - 14)
        ys = np.nonzero(a[:, x, 3])[0]
        ys = ys[ys < 130]
        if not len(ys):
            continue
        y0 = ys.max()
        for k in range(rs.randint(8, 30)):
            y = y0 + k
            if y < H and not a[y, x, 3]:
                a[y, x] = (58, 96, 58, 255) if k % 4 else (104, 142, 76, 255)
    return Image.fromarray(a)


def cot_da(cao=1.0, mau=("#5a2f28", "#7c4433", "#9d5c3f", "#bd7a4e", "#dca068"), hat=3):
    """Cột đá gió mài: nhiều tầng thắt phình, vân ngang."""
    W, H = 74, int(118 * cao)
    v = Ve(W, H)
    y = v.yy / H
    f = 17 + 3.4 * np.sin(y * 13 + hat) + 2.2 * np.sin(y * 27 + hat * 2) + 11 * np.clip((y - 0.72) / 0.26, 0, 1) ** 1.6 + 5 * np.exp(-(((y - 0.17) / 0.11) ** 2))
    f *= np.clip(y / 0.06, 0, 1) ** 0.5
    c = W / 2 + np.sin(y * 5 + hat) * 3
    m = (np.abs(v.xx - c) < f) & (v.yy < H - 3)
    u = (v.xx - c) / np.maximum(f, 1)
    van = np.sin((v.yy + v.n * 9 + v.xx * 0.12) * 0.62) * 0.24 + np.sin(v.yy * 0.19 + v.n * 3) * 0.16
    v.to(m, list(mau), 0.62 - u * 0.44 + van + (v.n - 0.5) * 0.4)
    for x, r in ((12, 7), (62, 8), (50, 5)):  # đá vụn dưới chân
        q = ((v.xx - x) / r) ** 2 + ((v.yy - (H - 6)) / (r * 0.7)) ** 2 < 1
        v.to(q & (v.yy < H - 2), list(mau), 0.75 - (v.yy - H + 12) / 14)
    return v.vien().anh()


def xuong_rong(hoa=False):
    W, H = 46, 60
    v = Ve(W, H)
    g = ["#17382c", "#235239", "#357046", "#549253", "#86b966"]
    for x0, y0, x1, y1, w in [(23, 14, 23, 56, 7), (9, 26, 9, 36, 4.4), (9, 37, 18, 40, 4.2), (37, 18, 37, 32, 4.4), (37, 33, 28, 36, 4.2)]:
        m = v.net(x0, y0, x1, y1, w)
        u = (v.xx - (x0 + x1) / 2) / w
        v.to(m, g, 0.62 - u * 0.36 + 0.2 * np.sin(v.xx * 1.7))
    v.vien()
    a = v.a
    for x, y in [(20, 18), (26, 24), (20, 31), (26, 38), (20, 45), (26, 51), (8, 30), (37, 25)]:
        a[y, x] = (232, 232, 190, 255)
    if hoa:
        for x, y in [(23, 6), (9, 20), (37, 12)]:
            a[y - 2 : y + 2, x - 2 : x + 3] = (224, 82, 110, 255)
            a[y - 1, x] = (255, 220, 120, 255)
    return v.anh()


def dua(nghieng=1):
    """Dừa: thân cong có đốt, tàu lá rủ, chùm quả."""
    W, H = 104, 116
    v = Ve(W, H)
    than = ["#3c2a1f", "#5d4430", "#80613f", "#a58455"]
    x0, y0, x1, y1 = 46, H - 4, 60, 34
    n = 26
    for i in range(n):
        t = i / (n - 1)
        x = x0 + (x1 - x0) * t + math.sin(t * math.pi) * -7
        y = y0 + (y1 - y0) * t
        m = ((v.xx - x) / (5.6 - 2.2 * t)) ** 2 + ((v.yy - y) / 2.6) ** 2 < 1
        v.to(m, than, 0.66 - (v.xx - x) / 10 - (i % 2) * 0.30)
    la = ["#14382f", "#1f5540", "#33774a", "#5a9d55", "#96c869"]
    tam = (60, 32)
    for th, dai in [(-2.95, 40), (-0.2, 38), (-2.45, 38), (-0.72, 38), (-1.95, 32), (-1.2, 32), (2.75, 34), (0.38, 34)]:
        ex, ey = tam[0] + math.cos(th) * dai, tam[1] + math.sin(th) * dai * 0.62
        for i in range(24):
            t = i / 23
            x = tam[0] + (ex - tam[0]) * t
            y = tam[1] + (ey - tam[1]) * t + t * t * 20 - math.sin(t * math.pi) * 6
            r = 5.4 * math.sin(min(1, t * 1.25 + 0.14) * math.pi * 0.92) + 1
            m = (np.abs(v.xx - x) < 1.8) & (v.yy > y - 1.5) & (v.yy < y + r)
            v.to(m, la, 0.86 - (v.yy - y) / 11 - 0.25 * ((v.xx + v.yy) % 3 == 0) + (0.1 if th < -1.5 else -0.05))
    for x, y in [(56, 38), (63, 39), (59, 42)]:
        m = ((v.xx - x) / 4) ** 2 + ((v.yy - y) / 4.2) ** 2 < 1
        v.to(m, ["#3a2415", "#6a4426", "#9a6a3a"], 0.8 - (v.yy - y + v.xx - x) / 9)
    im = v.vien().anh()
    return im if nghieng > 0 else im.transpose(Image.FLIP_LEFT_RIGHT)


def thuyen(kieu="ca"):
    """Thuyền gỗ nhìn chéo từ trên: ca (thuyền câu), mui (thuyền mui tre), buom (thuyền buồm)."""
    W, H = (118, 60) if kieu != "buom" else (134, 122)
    v = Ve(W, H)
    g = ["#2e1d15", "#4b3021", "#6d4730", "#8f6241", "#b48658"]
    by = H - 26
    L_ = W - 8
    # mạn thuyền
    tren = by - 5 + 13 * ((v.xx - W / 2) / (L_ / 2)) ** 4 * -1
    duoi = by + 19 - 22 * np.abs((v.xx - W / 2) / (L_ / 2)) ** 3.2
    m = (v.yy > tren) & (v.yy < duoi) & (np.abs(v.xx - W / 2) < L_ / 2)
    v.to(m, g, 0.74 - (v.yy - tren) / 34 - 0.28 * ((v.yy - tren).astype(int) % 6 == 0) + (v.n - 0.5) * 0.3)
    # lòng thuyền
    q = ((v.xx - W / 2) / (L_ / 2 - 9)) ** 2 + ((v.yy - by + 1) / 8.5) ** 2 < 1
    v.to(q, ["#1c120e", "#2f1f17", "#4a3122", "#654530"], 0.35 + (v.yy - by + 8) / 22 + 0.25 * (v.xx.astype(int) % 15 < 3))
    if kieu == "mui":
        t = np.abs(v.xx - W / 2) < 25
        y0 = by - 26 + ((v.xx - W / 2) / 25) ** 2 * 3
        c = t & (v.yy > y0) & (v.yy < by + 5)
        v.to(c, ["#5c4526", "#82663a", "#a98a50", "#cdb274", "#e6d29a"], 0.80 - (v.yy - y0) / 40 - 0.22 * ((v.xx + v.yy).astype(int) % 4 == 0) - 0.18 * (v.xx.astype(int) % 12 == 0))
        d = (((v.xx - W / 2 - 25) / 4) ** 2 + ((v.yy - by + 9) / 13) ** 2 < 1) & (v.xx > W / 2 + 22)
        v.to(d, ["#17100d", "#2a1c16"], 0.5)
    if kieu == "ca":
        for x in (34, 58, 82):  # thanh ngang, giỏ, lưới
            v.to(v.net(x, by - 6, x + 2, by + 7, 1.8), g, 0.85)
        v.to(((v.xx - 46) / 7) ** 2 + ((v.yy - by - 1) / 5) ** 2 < 1, ["#5c4526", "#a98a50", "#e6d29a"], 0.7 - (v.yy - by) / 12)
        v.to(((v.xx - 72) / 8) ** 2 + ((v.yy - by) / 5) ** 2 < 1, ["#2f4a5c", "#50748a", "#8fb2c0"], 0.5 + 0.4 * ((v.xx + v.yy).astype(int) % 3 == 0))
    if kieu == "buom":
        v.to(v.net(66, 8, 66, by + 2, 2.2), g, 0.8 - (v.xx - 64) / 6)
        s = v.da_giac([(70, 12), (112, 30), (106, 78), (70, 84)])
        v.to(s, ["#8c5a3a", "#b98556", "#dcb37c", "#f0d6a4", "#f8e9c6"], 0.62 + (v.xx - 90) / 90 + (v.n - 0.5) * 0.4)
        for k in (28, 44, 60, 74):  # nẹp tre
            v.to(s & (np.abs(v.yy - k - (v.xx - 70) * 0.12) < 1), g, 0.5)
        s2 = v.da_giac([(62, 20), (62, 80), (28, 76)])
        v.to(s2, ["#7c3428", "#a84a34", "#cf6e48", "#e8996a"], 0.6 + (62 - v.xx) / 80 + (v.n - 0.5) * 0.4)
    return v.vien().anh()


def xac_thuyen(kieu=0):
    """Xác thuyền gãy: mạn thủng lòi sườn, cột buồm nghiêng, buồm rách."""
    W, H = 176, 132
    v = Ve(W, H)
    g = ["#1f1a1c", "#352b2a", "#51433b", "#70604f", "#94846a"]
    by = H - 34
    ng = 0.10
    y_ = v.yy - (v.xx - W / 2) * ng
    L_ = 156
    tren = by - 26 - 16 * np.abs((v.xx - W / 2) / (L_ / 2)) ** 3
    duoi = by + 24 - 34 * np.abs((v.xx - W / 2) / (L_ / 2)) ** 3
    m = (y_ > tren) & (y_ < duoi) & (np.abs(v.xx - W / 2) < L_ / 2)
    lo = (((v.xx - 104) / 25) ** 2 + ((y_ - by - 1) / 17) ** 2 < 1 + (v.n - 0.5) * 1.0) | (((v.xx - 44) / 12) ** 2 + ((y_ - by + 10) / 10) ** 2 < 1 + (v.n - 0.5))
    van = 0.72 - (y_ - tren) / 74 - 0.30 * ((y_ - tren).astype(int) % 8 == 0) + (v.n - 0.5) * 0.45
    v.to(m & ~lo, g, van)
    v.to(m & lo, ["#0c0a0d", "#17131a", "#251f26"], 0.6 - (y_ - tren) / 80)
    for x in (86, 98, 110, 122):  # sườn thuyền lòi ra
        v.to(v.net(x, by - 18 + x * ng - 8, x + 5, by + 16 + x * ng - 8, 2.4) & m, g, 0.9 - (v.yy - by + 20) / 60)
    v.to(m & (np.abs(y_ - tren) < 3.5), g, 0.95)
    # cột buồm gãy
    v.to(v.net(66, by - 24, 92 if kieu == 0 else 48, 12, 3.4), g, 0.82 - (v.xx - 70) / 60)
    v.to(v.net(58, 48, 112, 36, 2) if kieu == 0 else v.net(30, 42, 84, 50, 2), g, 0.7)
    b = v.da_giac([(64, 48), (110, 38), (106, 66), (92, 60), (84, 78), (72, 62)] if kieu == 0 else [(34, 44), (80, 51), (74, 78), (62, 66), (50, 84), (40, 66)])
    v.to(b, ["#4e4a50", "#77706e", "#a09788", "#c4b99e"], 0.55 + (v.n - 0.5) * 1.1 - 0.2 * (v.xx.astype(int) % 11 == 0))
    # rêu, hà bám
    r = m & ~lo & (y_ > by + 6) & (v.n > 0.55)
    v.to(r, ["#23443c", "#3c6a52", "#6c9464"], v.n)
    return v.vien().anh()


def san_ho(mau=("#5a1d3c", "#93304f", "#cf5468", "#f28e88", "#ffd0b8"), hat=1):
    W, H = 52, 50
    v = Ve(W, H)
    rs = np.random.RandomState(hat)

    def canh(x, y, th, dai, w, d):
        x1, y1 = x + math.cos(th) * dai, y + math.sin(th) * dai
        v.to(v.net(x, y, x1, y1, w), list(mau), 0.45 + (H - v.yy) / H * 0.45 - (v.xx - x) / 26)
        v.to(((v.xx - x1) / (w + 1)) ** 2 + ((v.yy - y1) / (w + 1)) ** 2 < 1, list(mau), 0.95)
        if d:
            for k in (-0.55, 0.5):
                canh(x1, y1, th + k + rs.uniform(-0.2, 0.2), dai * rs.uniform(0.62, 0.8), max(1.4, w * 0.74), d - 1)

    for x, th in ((26, -1.57), (22, -2.2), (31, -0.95)):
        canh(x, H - 7, th, 13, 3.4, 2)
    q = ((v.xx - 26) / 15) ** 2 + ((v.yy - (H - 6)) / 5) ** 2 < 1
    v.to(q, ["#3b3a48", "#5b5a68", "#85828c"], 0.8 - (v.yy - H + 11) / 12)
    return v.vien().anh()


def luoi():
    """Giàn phơi lưới cá."""
    W, H = 78, 58
    v = Ve(W, H)
    g = ["#3a2719", "#5f4229", "#8a653f", "#b58d5c"]
    m = (v.xx > 10) & (v.xx < 68) & (v.yy > 14 + 5 * np.sin((v.xx - 10) / 58 * math.pi)) & (v.yy < 44 - 6 * np.sin((v.xx - 10) / 58 * 3 * math.pi))
    o = ((v.xx + v.yy).astype(int) % 6 == 0) | ((v.xx - v.yy).astype(int) % 6 == 0)
    v.to(m & o, ["#6f8a8c", "#a3b8b0", "#d2dccb"], 0.5 + (v.n - 0.5))
    for x in (10, 68):
        v.to(v.net(x, 6, x, 54, 2.6), g, 0.75 - (v.xx - x) / 6)
    v.to(v.net(6, 13, 72, 13, 2), g, 0.85)
    for x, c in ((24, "#d8683a"), (40, "#e8c25a"), (55, "#d8683a")):
        v.to(((v.xx - x) / 3) ** 2 + ((v.yy - 44) / 3) ** 2 < 1, [c, c], 0.5)
    return v.vien().anh()


DA_LAM = ["#20253a", "#343b56", "#4d5674", "#6b7594", "#929cba", "#bcc6de"]
SET_TIM = ["#4a2fa0", "#7a5ae0", "#a893ff", "#e2dcff"]


def cong_kiep():
    """Bài phường đá lên Vấn Kiếp Đài: hai trụ vươn quá xà, khắc sấm văn, đĩa ngọc hình tia sét treo giữa."""
    W, H = 92, 112
    v = Ve(W, H)
    # hai xà thẳng gác giữa hai trụ, xà trên có mái ngói nhỏ
    for y0, y1, w in ((30, 37, 39), (44, 49, 30)):
        m = (np.abs(v.xx - 46) < w) & (v.yy >= y0) & (v.yy < y1)
        v.to(m, DA_LAM, 0.86 - (v.yy - y0) / (y1 - y0) * 0.55 + (v.n - 0.5) * 0.24)
    k = np.abs(v.xx - 46) / 30
    yy = v.yy - (22 + 7 * k**2 - 5 * np.clip(k - 0.8, 0, 1) * 5 * (k < 1.05))
    m = (yy >= 0) & (v.yy < 30) & (k < 1)
    v.to(m, ["#1d2a4a", "#2c4270", "#41609a", "#6186c0"], 0.8 - (np.mod(v.xx, 5) < 1.4) * 0.5 - yy / 14)
    v.to((np.abs(v.xx - 46) < 3.4) & (v.yy >= 15) & (v.yy < 24), SET_TIM, 1.0 - (v.yy - 15) / 14)
    # các thanh đứng giữa hai xà
    for x in (28, 37, 55, 64):
        v.to((np.abs(v.xx - x) < 1.6) & (v.yy >= 37) & (v.yy < 44), DA_LAM, np.full((H, W), 0.5))
    for x0 in (15, 77):
        g = 1 if x0 < 46 else -1
        # bệ ba tầng
        for y0, y1, w in ((102, 110, 13), (96, 103, 11.4), (90, 97, 9.8)):
            m = (np.abs(v.xx - x0) < w) & (v.yy >= y0) & (v.yy < y1)
            v.to(m, DA_LAM, 0.72 - (v.yy - y0) / (y1 - y0) * 0.42 - (v.xx - x0) / w * 0.16 + (v.n - 0.5) * 0.3)
        # thân trụ, có đai đá
        m = (np.abs(v.xx - x0) < 7.4) & (v.yy >= 14) & (v.yy < 91)
        u = (v.xx - x0) / 7.4
        v.to(m, DA_LAM, 0.62 - u * 0.36 + (v.n - 0.5) * 0.36 - (np.abs(np.mod(v.yy, 15) - 7.5) > 6.9) * 0.3)
        # đầu trụ: mũ mây và một búp đá
        for y0, y1, w in ((10, 15, 9.6), (6, 11, 6.2)):
            m = (np.abs(v.xx - x0) < w) & (v.yy >= y0) & (v.yy < y1)
            v.to(m, DA_LAM, 0.95 - (v.yy - y0) / (y1 - y0) * 0.5)
        v.to(np.hypot((v.xx - x0) / 3.6, (v.yy - 4) / 4) < 1, DA_LAM, 0.98 - v.yy / 12)
        # sấm văn sáng tím chạy dọc trụ
        for y in range(50, 88, 12):
            for a, b, c, d in ((-3, 0, 2, 3), (2, 3, -2, 6), (-2, 6, 3, 9)):
                v.to(v.net(x0 + a * g, y + b, x0 + c * g, y + d, 0.8), SET_TIM, np.full((H, W), 0.8))
    # đĩa ngọc treo dưới xà
    v.to(v.net(46, 49, 46, 54, 0.9), DA_LAM, np.full((H, W), 0.8))
    r = np.hypot(v.xx - 46, v.yy - 64)
    v.to(r < 11, ["#1d1c44", "#2f2a6e", "#46409a"], 0.8 - (v.yy - 56) / 22)
    v.to((r < 11.4) & (r > 9.2), DA_LAM, 0.85 - (v.yy - 54) / 26)
    v.to(v.da_giac([(48, 55), (41, 65), (45.4, 65), (43, 73.5), (51, 62.6), (46.6, 62.6)]), SET_TIM, 1.05 - (v.yy - 55) / 40)
    return v.vien().anh()


def tru_loi():
    """Trụ dẫn lôi quanh mặt đài: cột đá thấp đội một viên lôi thạch."""
    W, H = 30, 62
    v = Ve(W, H)
    for y0, y1, w in ((54, 61, 11), (48, 55, 9)):
        m = (np.abs(v.xx - 15) < w) & (v.yy >= y0) & (v.yy < y1)
        v.to(m, DA_LAM, 0.74 - (v.yy - y0) / (y1 - y0) * 0.45 - (v.xx - 15) / w * 0.16)
    m = (np.abs(v.xx - 15) < 5.6) & (v.yy >= 26) & (v.yy < 49)
    v.to(m, DA_LAM, 0.64 - (v.xx - 15) / 5.6 * 0.34 + (v.n - 0.5) * 0.3)
    m = (np.abs(v.xx - 15) < 8.4) & (v.yy >= 21) & (v.yy < 27)
    v.to(m, DA_LAM, 0.92 - (v.yy - 21) / 7)
    m = v.da_giac([(15, 2), (20.5, 11), (18.6, 21), (11.4, 21), (9.5, 11)])
    v.to(m, SET_TIM, 0.95 - (v.xx - 11) / 12 - (v.yy - 8) / 40)
    v.to(m & (np.abs(v.xx - 14 + (v.yy - 12) * 0.12) < 0.9), SET_TIM, np.full((H, W), 1.0))
    return v.vien().anh()


def sprites(L, hue_region, scale_pixel):
    out = []

    def add(n, im, duoi=4):
        b = im.getbbox()
        out.append(("p/" + n, im, im.width / 2, b[3] - duoi + 1))

    # U Nguyên
    add("co_thu", co_thu(L), 14)
    add("co_thu_dem", co_thu(L, True), 14)
    lam = [(155, 230, 0.18, 0.14, 128, 0.62, 0.92)]
    for n in ("home", "inn", "smith", "library", "tavern", "stable"):
        out.append((f"p/t{n}_reu", hue_region(L(f"town/{n}.png"), lam, y_max=96), 64, 124))
    out.append(("p/thut_reu", hue_region(L("town/hut.png"), [(16, 62, 0.20, 0.20, 96, 0.72, 0.72)], y_max=84), 64, 124))
    add("bamboo_nho", scale_pixel(L("flora/bamboo.png"), 0.74))
    add("banyan_nho", scale_pixel(L("flora/banyan.png"), 0.74))
    add("boulder_reu", nhuom(L("mountain/boulder.png"), "#5f7f5c", 0.55))
    add("ruins_reu", nhuom(L("mountain/ruins.png"), "#64806a", 0.42))
    add("column_reu", nhuom(L("mountain/column.png"), "#64806a", 0.42))
    add("snag_dam", nhuom(L("flora/snag.png"), "#55476a", 0.55, 0.9))
    # Hoàng Sa
    cat = [(155, 230, 0.18, 0.14, 26, 0.95, 1.12)]
    dat = [(155, 230, 0.18, 0.14, 12, 1.05, 0.98)]
    for n in ("home", "inn", "smith", "library", "tavern", "hall", "tower", "pavilion", "temple", "teahouse"):
        src = L("tower.png") if n == "tower" else L(f"town/{n}.png")
        out.append((f"p/t{n}_cat", hue_region(src, cat if n != "home" else dat, y_max=100), 64, 124))
    out.append(("p/thome_dat", hue_region(L("town/home.png"), [(155, 230, 0.18, 0.14, 38, 0.78, 1.22)], y_max=96), 64, 124))
    add("cot_da", cot_da())
    add("cot_da_nho", cot_da(0.66, hat=5))
    add("cot_da_to", scale_pixel(cot_da(1.12, hat=1.4), 1.5), 6)
    add("xuong_rong", xuong_rong())
    add("xuong_rong_hoa", xuong_rong(True))
    add("dua", dua())
    for n in ("boulder", "ruins", "column", "cairn", "spike", "scholar"):
        add(n + "_cat", nhuom(L(f"mountain/{n}.png"), "#b06a44", 0.62))
    add("twall_cat", nhuom(L("town/wall.png"), "#c08a58", 0.55))
    add("statue_cat", nhuom(L("mountain/statue.png"), "#b98a5c", 0.6))
    # Hải Châu
    add("thuyen", thuyen("ca"), 10)
    add("thuyen_mui", thuyen("mui"), 10)
    add("thuyen_buom", thuyen("buom"), 10)
    add("xac_thuyen", xac_thuyen(0), 14)
    add("xac_thuyen_hai", xac_thuyen(1), 14)
    add("san_ho", san_ho())
    add("san_ho_tim", san_ho(("#2c1f52", "#4b3488", "#7a58bc", "#ae8ee0", "#e0ccfa"), 4))
    add("san_ho_vang", san_ho(("#5a3a12", "#94651e", "#cf9a34", "#f0c860", "#ffefb0"), 7))
    add("luoi", luoi())
    add("boulder_den", nhuom(L("mountain/boulder.png"), "#3c3640", 0.8, 0.8))
    add("spike_den", nhuom(L("mountain/spike.png"), "#443a44", 0.8, 0.8))
    add("scholar_bien", nhuom(L("mountain/scholar.png"), "#6f94a4", 0.4))
    # Vấn Kiếp Đài (T03)
    add("cong_kiep", cong_kiep(), 6)
    add("tru_loi", tru_loi(), 5)
    return out


if __name__ == "__main__":
    import os
    import sys

    G = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, G)
    J = os.path.join(G, "nguon", "jade-pass")
    L_ = lambda p: Image.open(os.path.join(J, p)).convert("RGBA")
    ds = sprites(L_, lambda im, rules, y_max=None: im, lambda im, k, q=None: im.resize((round(im.width * k), round(im.height * (q or k))), 0))
    W = 1500
    o = Image.new("RGB", (W, 1400), (74, 100, 84))
    x = y = hh = 6
    for n, im, ax, ay in ds:
        if n.startswith("p/t") and not n.startswith("p/thuyen"):
            continue
        if x + im.width > W:
            x, y, hh = 6, y + hh + 8, 0
        o.paste(im, (x, y), im)
        x += im.width + 8
        hh = max(hh, im.height)
    o.crop((0, 0, W, y + hh + 10)).save(os.path.join(G, "ra", "vat.png"))
