# Vẽ tọa kỵ Bắc Minh Băng Côn (T88, docs/96): cá côn băng vây lông vũ, tự vẽ bằng công thức ở cỡ gấp bốn rồi thu nhỏ.
# Chạy: python cong-cu/hinh/ve_con.py            ghi public/assets/hinh/ky/bang_con.webp
#       python cong-cu/hinh/ve_con.py xem <tệp>  chỉ xuất tờ xem thử trên nền tối và nền cỏ
import math
import os
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageFilter

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
K = 4  # vẽ gấp bốn cỡ tranh
W, H = 300, 224  # một ô, điểm của tranh (gấp đôi cỡ cảnh)
NHIP = 12  # mười hai ô 300 điểm vẫn lọt tấm 4096 của điện thoại
MUI, DAI = 268.0, 206.0  # mũi ở hoành độ nào, thân dài bao nhiêu
TIM = 108.0  # cao độ sống giữa thân
CHAN = (158, 206)  # điểm đặt chân: bóng dưới bụng
CHAN_DOC = CHAN

rng = np.random.default_rng(20261226)


def mau(h):
    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float) / 255


def thang(*ds):
    ds = [mau(d) for d in ds]

    def f(t):
        t = np.clip(t, 0, 1) * (len(ds) - 1)
        i = np.minimum(t.astype(int), len(ds) - 2)
        a = np.array(ds)
        return a[i] + (a[i + 1] - a[i]) * (t - i)[..., None]

    return f


LUNG = thang("#0d1a4a", "#17357f", "#2362b8", "#3aa0dc", "#7edcf2", "#d4fbff", "#ffffff")
BUNG = thang("#3f5fa6", "#6f9bd2", "#a5cdec", "#d6eefa", "#f6fdff", "#ffffff")
LONG = thang("#12246a", "#1f58b4", "#33a0dc", "#74e2ee", "#c9fff4", "#ffffff")
LONG_XA = thang("#0c1748", "#17367c", "#235f9e", "#3f8fb8", "#74bccb", "#a8dcdc")
LONG_TIM = thang("#251a66", "#4a3aa8", "#6f74dc", "#8cc4f4", "#d0f4ff", "#ffffff")
VIEN = mau("#0a1236")
VANG = thang("#6a3d12", "#b97a24", "#f0c45a", "#fff3b8")


def noi(xs, ys, x):
    """Nối trơn các mốc (Hermite, không vọt)"""
    xs, ys = np.array(xs, float), np.array(ys, float)
    d = np.diff(ys) / np.diff(xs)
    m = np.concatenate([[d[0]], np.where(d[:-1] * d[1:] > 0, 2 * d[:-1] * d[1:] / (d[:-1] + d[1:] + 1e-9), 0), [d[-1]]])
    i = np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2)
    h = xs[i + 1] - xs[i]
    t = np.clip((x - xs[i]) / h, 0, 1)
    return (
        (2 * t**3 - 3 * t**2 + 1) * ys[i]
        + (t**3 - 2 * t**2 + t) * h * m[i]
        + (-2 * t**3 + 3 * t**2) * ys[i + 1]
        + (t**3 - t**2) * h * m[i + 1]
    )


MOC = [0, 0.015, 0.05, 0.12, 0.22, 0.34, 0.47, 0.6, 0.73, 0.86, 1]
TREN = [0, 14, 23, 30.5, 34, 33, 28.5, 21, 13, 7.2, 4.6]
DUOI = [0, 13, 23, 33, 38.5, 37, 30, 20, 11, 6, 4]
ru = lambda s: noi(MOC, TREN, s)
rl = lambda s: noi(MOC, DUOI, s)


def song(s, ph):
    """Cao độ sống lưng: sóng bơi chạy dọc thân, càng về đuôi càng rộng"""
    a = 1.6 + 11 * np.clip(s, 0, 1.2) ** 2
    return TIM - 24 * np.clip(s, 0, 1.2) ** 3 - 6 * (1 - np.clip(s * 4, 0, 1)) ** 2 + a * np.sin(2 * np.pi * (ph - 0.5 * s))


def diem(s, v, ph):
    s = float(s)
    y = float(song(np.array(s), ph))
    r = float((ru if v < 0 else rl)(np.array(s)))
    return MUI - DAI * s, y + v * r


class Lop:
    def __init__(self):
        self.c = np.zeros((H * K, W * K, 3))
        self.a = np.zeros((H * K, W * K))
        yy, xx = np.mgrid[0 : H * K, 0 : W * K]
        self.x, self.y = (xx + 0.5) / K, (yy + 0.5) / K

    def hop(self, x0, y0, x1, y1):
        f = lambda v, m: int(min(max(v * K, 0), m))
        return slice(f(y0, H * K), f(y1, H * K)), slice(f(x0, W * K), f(x1, W * K))

    def phu(self, o, c, a):
        """Đè màu c, độ đặc a lên ô o"""
        a0 = self.a[o]
        ra = a + a0 * (1 - a)
        self.c[o] = np.where(ra[..., None] > 1e-6, (c * a[..., None] + self.c[o] * (a0 * (1 - a))[..., None]) / np.maximum(ra, 1e-6)[..., None], 0)
        self.a[o] = ra

    def sang(self, o, c, a):
        """Cộng sáng lên chỗ đã có hình"""
        self.c[o] = np.minimum(1, self.c[o] + c * a[..., None])


mem = lambda d, w=0.35: np.clip(0.5 + d / w / 2, 0, 1)  # mép mềm: d là khoảng cách vào trong


def long_vu(L, x0, y0, goc, dai, rong, thang_mau, cong=0.0, toi=0.0, vien=1.0):
    """Một chiếc lông băng: hai mặt sáng tối, sống lông sáng, chót nhọn, cong theo `cong`"""
    R = dai + rong
    o = L.hop(x0 - R, y0 - R, x0 + R, y0 + R)
    X, Y = L.x[o] - x0, L.y[o] - y0
    u = (X * math.cos(goc) + Y * math.sin(goc)) / dai
    b = -X * math.sin(goc) + Y * math.cos(goc) - cong * dai * np.clip(u, 0, 1) ** 2
    uu = np.clip(u, 0, 1)
    be = rong * (0.34 + 0.66 * np.sin(np.pi * np.clip(uu * 0.86 + 0.08, 0, 1)) ** 0.8) * np.clip((1 - uu) / 0.2, 0, 1) ** 0.62
    d = np.minimum(be - np.abs(b), np.minimum(u * dai + rong * 0.3, (1 - u) * dai))
    a = mem(d)
    if not a.any():
        return
    q = b / np.maximum(be, 0.3)
    t = 0.2 + 0.52 * uu + np.where(q < 0, 0.17, -0.1) * (1 - 0.3 * uu) - toi
    # vân băng xiên theo tơ lông
    van = np.sin((u * dai * 0.8 + np.abs(b) * 1.5) * 1.35)
    t = t + 0.05 * np.sign(van) * np.clip(np.abs(van) - 0.55, 0, 1) * 2
    t = t + 0.34 * np.clip(1 - np.abs(b) / 0.55, 0, 1) * np.clip(1.2 - uu, 0, 1)  # sống lông
    c = thang_mau(t)
    mep = np.clip(1 - d / 0.95, 0, 1) * vien
    c = c * (1 - mep[..., None] * 0.85) + VIEN * mep[..., None] * 0.85
    # viền sáng bên trong mép trên
    tr = np.clip(1 - np.abs(d - 1.5) / 0.7, 0, 1) * (q < 0)
    c = np.minimum(1, c + (tr * 0.32)[..., None])
    L.phu(o, c, a)


def quat(L, x0, y0, tam, xoe, n, dai, rong, thang_mau, cong=0.0, toi=0.0, truoc=0.62):
    """Một cánh vây: n lông xòe quanh góc `tam`, lông đầu dài nhất, lông sau ngắn dần. Vẽ từ lông cuối ra lông đầu"""
    for i in reversed(range(n)):
        p = i / (n - 1)
        g = tam + (p - 0.42) * xoe
        d = dai * (1 - (1 - truoc) * p**1.25) * (0.94 if i == 0 else 1)
        long_vu(L, x0, y0, g, d, rong * (1 - 0.12 * p), thang_mau, cong * (0.6 + p * 0.6), toi + 0.05 * p)


def da_giac(L, ds, thang_mau, t, vien=0.9):
    """Đa giác lồi tô đều một sắc, có viền: dùng cho mặt tinh thể"""
    ds = np.array(ds, float)
    o = L.hop(ds[:, 0].min() - 2, ds[:, 1].min() - 2, ds[:, 0].max() + 2, ds[:, 1].max() + 2)
    X, Y = L.x[o], L.y[o]
    d = np.full(X.shape, 1e9)
    dt = sum(ds[i][0] * ds[(i + 1) % len(ds)][1] - ds[(i + 1) % len(ds)][0] * ds[i][1] for i in range(len(ds)))
    for i in range(len(ds)):
        (x1, y1), (x2, y2) = ds[i], ds[(i + 1) % len(ds)]
        l = math.hypot(x2 - x1, y2 - y1) + 1e-9
        d = np.minimum(d, ((x2 - x1) * (Y - y1) - (y2 - y1) * (X - x1)) / l * (1 if dt > 0 else -1))
    lo = (Y - ds[:, 1].min()) / max(1, np.ptp(ds[:, 1]))
    c = thang_mau(np.full(X.shape, t) + 0.2 * (0.5 - lo))
    m = np.clip(1 - d / vien, 0, 1)[..., None] * 0.8 if vien else 0
    L.phu(o, c * (1 - m) + VIEN * m, mem(d))


def tinh_the(L, x, y, goc, cao, rong, thang_mau=LUNG, sang=0.0):
    """Mảnh băng nhọn ba mặt mọc từ (x, y) theo hướng goc"""
    ux, uy = math.cos(goc), math.sin(goc)
    px, py = -uy, ux
    D = lambda a, b: (x + ux * a * cao + px * b * rong, y + uy * a * cao + py * b * rong)
    da_giac(L, [D(-0.12, -0.5), D(0.62, -0.42), D(1, 0.05), D(0.6, 0.5), D(-0.12, 0.5)], thang_mau, 0.3 + sang)
    da_giac(L, [D(-0.1, 0.02), D(0.66, 0.0), D(1, 0.05), D(0.6, 0.46), D(-0.1, 0.44)], thang_mau, 0.86 + sang, 0)
    da_giac(L, [D(-0.1, -0.18), D(0.68, -0.14), D(0.97, 0.04), D(0.66, 0.02), D(-0.1, 0.02)], thang_mau, 0.6 + sang, 0)


# ô tinh thể trên lưng: một lưới gieo lệch, cố định theo thân
O_LUOI = 11.5
GIEO = rng.random((40, 40, 2)) * 0.78 + 0.11
NGHIENG = rng.normal(0, 1, (40, 40, 2))


def o_bang(U, V):
    """Với mỗi điểm trên da: ô gần nhất, khoảng cách tới ranh ô"""
    iu, iv = np.floor(U / O_LUOI).astype(int), np.floor(V / O_LUOI).astype(int)
    d1 = np.full(U.shape, 1e9)
    d2 = np.full(U.shape, 1e9)
    ku = np.zeros(U.shape, int)
    kv = np.zeros(U.shape, int)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            cu, cv = iu + a, iv + b
            g = GIEO[(cu + 8) % 40, (cv + 20) % 40]
            d = np.hypot((cu + g[..., 0]) * O_LUOI - U, (cv + g[..., 1]) * O_LUOI - V)
            gan = d < d1
            d2 = np.where(gan, d1, np.minimum(d2, d))
            ku, kv = np.where(gan, cu, ku), np.where(gan, cv, kv)
            d1 = np.minimum(d1, d)
    g = GIEO[(ku + 8) % 40, (kv + 20) % 40]
    return ku, kv, d2 - d1, (kv + g[..., 1]) * O_LUOI, (ku + g[..., 0]) * O_LUOI


def than(L, ph):
    o = L.hop(MUI - DAI - 2, TIM - 80, MUI + 2, TIM + 70)
    X, Y = L.x[o], L.y[o]
    s = (MUI - X) / DAI
    yc = song(s, ph)
    r = np.where(Y < yc, ru(np.clip(s, 0, 1)), rl(np.clip(s, 0, 1)))
    r = np.maximum(r, 0.4)
    v = (Y - yc) / r
    d = np.minimum((1 - np.abs(v)) * r * np.clip(0.35 + s * 5, 0, 1), np.minimum(s, 1 - s) * DAI + 0.2)
    trong = mem(d)
    vv = np.clip(v, -1, 1)
    th = np.arcsin(vv)
    nz = np.sqrt(1 - vv**2)
    nx = 0.9 * np.clip((0.2 - s) / 0.2, 0, 1) ** 1.4 - 0.25 * np.clip((s - 0.5) / 0.5, 0, 1)
    U, V = s * DAI, th * 30
    ku, kv, ranh, tv, tu = o_bang(U, V)
    ng = NGHIENG[(ku + 8) % 40, (kv + 20) % 40]
    # ranh giáp lưng và bụng đi theo mép ô nên răng cưa như băng vỡ
    moc_v = 6 - 15 * np.clip(1 - tu / DAI / 0.16, 0, 1) + 5 * np.clip((tu / DAI - 0.55) / 0.3, 0, 1) * 2
    giap = tv < moc_v
    # ánh sáng từ trên, hơi chếch phía trước
    lx, ly, lz = 0.34, -0.78, 0.52
    sang = nx * lx + vv * ly + nz * lz
    t = 0.34 + 0.4 * sang
    tg = t + giap * (0.105 * ng[..., 0] + 0.03 * ng[..., 1])
    tg = 0.35 * tg + 0.65 * (np.floor(tg * 8 + 0.5) / 8)
    cl = LUNG(tg - 0.1 - 0.1 * np.clip((s - 0.25) / 0.75, 0, 1) - 0.07 * np.clip(-vv, 0, 1))
    # ranh ô: một bên sáng như cạnh pha lê bắt nắng, bên kia tối
    m = np.clip(1 - ranh / 1.1, 0, 1)
    phia = np.clip((tv - V) / 6, -1, 1)
    cl = cl + (m * np.where(phia > 0, 0.5, -0.16) * np.clip(0.55 + sang, 0.15, 1.2))[..., None] * np.array([0.7, 0.95, 1])
    # bụng: trắng ngà băng, có nếp họng chạy dọc
    tb = 0.5 + 0.42 * (nx * 0.25 + nz * 0.75 - vv * 0.3)
    cb = BUNG(tb)
    nep = np.sin(th * 30 * 0.92 + 1.2 + s * 3)
    cn = np.clip((np.abs(nep) < 0.26) * 1.0, 0, 1) * np.clip((0.56 - s) / 0.12, 0, 1) * np.clip((s - 0.06) / 0.06, 0, 1) * (vv > 0.3)
    cb = cb * (1 - 0.3 * cn[..., None]) + mau("#4f7fd0") * 0.3 * cn[..., None]
    # bóng dưới gờ giáp
    bong = np.clip(1 - (V - moc_v) / 9, 0, 1) * ~giap
    cb = cb * (1 - 0.3 * bong[..., None]) + mau("#2c57b0") * 0.3 * bong[..., None]
    c = np.where(giap[..., None], cl, cb)
    # ánh cực quang hắt lên bụng dưới và lưng sau
    hat = np.clip((vv - 0.55) / 0.45, 0, 1) ** 1.5
    tim = np.clip(np.sin(s * 5 + 0.5), 0, 1)[..., None]
    mau_hat = mau("#39e6c4") * (1 - tim) + mau("#a07cff") * tim
    c = c * (1 - 0.55 * hat[..., None]) + mau_hat * 0.55 * hat[..., None]
    # sao li ti trong lớp giáp
    li = ((ku * 73 + kv * 151) % 11 == 0) & giap
    dd = np.hypot(U - tu, V - tv)
    c = c + (li * np.clip(1 - dd / 1.5, 0, 1) * 0.9)[..., None]
    # Bắc Đẩu bảy sao chạy dọc hông
    sao = [(0.27, 2), (0.335, -4), (0.39, 1.5), (0.45, -1), (0.475, 8), (0.555, 9), (0.565, 0.5)]
    noi_sao = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 3)]
    P = [(a * DAI, b + 1.5) for a, b in sao]
    vet = np.zeros(U.shape)
    for i, j in noi_sao:
        (ax, ay), (bx, by) = P[i], P[j]
        k = np.clip(((U - ax) * (bx - ax) + (V - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        vet = np.maximum(vet, 0.5 * np.clip(1 - np.hypot(U - ax - k * (bx - ax), V - ay - k * (by - ay)) / 0.8, 0, 1))
    for i, (ax, ay) in enumerate(P):
        rr = np.hypot(U - ax, V - ay)
        lap = 0.75 + 0.25 * math.sin(2 * math.pi * (ph * 2 + i * 0.29))
        vet = np.maximum(vet, np.clip(1.5 - rr / 1.5, 0, 1) * lap)
        vet = np.maximum(vet, 0.5 * lap * np.exp(-((rr / 4) ** 2)))
    c = c * (1 - vet[..., None] * 0.85) + mau("#eafff8") * vet[..., None] * 0.98
    # vệt nắng trên sống lưng
    c = c + (np.clip(1 - np.abs(vv + 0.7) / 0.1, 0, 1) * np.clip(np.sin(np.pi * np.clip(s * 1.25, 0, 1)), 0, 1) * 0.2)[..., None]
    # miệng cười
    my = 9.5 - 34 * (s - 0.02) + 160 * (s - 0.02) ** 2 - 260 * np.clip(s - 0.12, 0, 1) ** 2 * 3
    mg = np.clip(1.15 - np.abs((Y - yc) - (my + 2)) / 0.75, 0, 1) * (s > 0.008) * np.clip((0.165 - s) / 0.02, 0, 1)
    c = c * (1 - mg[..., None] * 0.8) + mau("#1c2f78") * mg[..., None] * 0.8
    # mắt
    ex, ey = 0.158 * DAI, 1.6
    du, dv = U - ex, (Y - yc) - ey
    ho = np.hypot(du / 6.8, (dv + 0.05 * du) / 4.9)
    c = c * (1 - np.clip(1.3 - ho, 0, 0.75)[..., None]) + mau("#0f1c55") * np.clip(1.3 - ho, 0, 0.75)[..., None]
    mt = np.hypot(du / 4.7, dv / 4.1)
    k = np.clip((1 - mt) * 5, 0, 1)[..., None]
    iris = thang("#081040", "#1257b8", "#22c8f0", "#b8fff4")(np.clip(0.15 + 0.85 * (dv + 4) / 8, 0, 1))
    c = c * (1 - k) + iris * k
    con = np.clip((1 - np.hypot(du / 1.9, dv / 2.9)) * 4, 0, 1)[..., None]
    c = c * (1 - con) + mau("#050a28") * con
    for hx, hy, hr in ((-1.5, -1.7, 1.45), (1.6, 1.6, 0.75)):
        h = np.clip((hr - np.hypot(du - hx, dv - hy)) * 2.5, 0, 1)[..., None]
        c = c * (1 - h) + h
    # mí trên dày
    mi = np.clip(1 - np.abs(np.hypot(du / 6.2, (dv - 0.6) / 5.2) - 1) / 0.17, 0, 1) * (dv < -1.2)
    c = c * (1 - mi[..., None]) + mau("#0b1548") * mi[..., None]
    # yên: tấm phủ gấm chàm viền vàng quanh chỗ ngồi
    ys = np.abs(s - 0.415)
    yv = 0.075 - 0.02 * np.clip((V + 47) / 40, 0, 1)
    trg = (ys < yv) & (V < -8 + 4 * np.cos(ys / 0.075 * np.pi))
    dm = np.minimum((yv - ys) * DAI, -8 + 4 * np.cos(ys / 0.075 * np.pi) - V)
    cy = thang("#1b1148", "#3a2486", "#6844c2", "#a48cf0")(0.25 + 0.55 * np.clip(sang, 0, 1) + 0.08 * np.sign(np.sin(U * 1.5) * np.sin(V * 1.5)))
    vg = (dm < 2.4)[..., None]
    cy = np.where(vg, VANG(0.35 + 0.6 * np.clip(sang + 0.25 * np.sin(U * 1.9), 0, 1)), cy)
    cy = np.where(((dm < 0.5) | (np.abs(dm - 2.6) < 0.35))[..., None], VIEN, cy)
    c = np.where(trg[..., None], cy, c)
    # đai ôm bụng
    dai = np.abs(s - 0.415 + 0.012 * vv) * DAI
    td = (dai < 1.9) & (V >= -5)
    cd = VANG(0.2 + 0.7 * np.clip(0.4 + 0.6 * nz - 0.4 * vv, 0, 1))
    c = np.where(td[..., None], np.where((dai > 1.35)[..., None], VIEN * 1.4, cd), c)
    # viền ngoài
    vi = np.clip(1 - d / 1.15, 0, 1)[..., None]
    c = c * (1 - 0.9 * vi) + VIEN * 0.9 * vi
    L.phu(o, np.clip(c, 0, 1), trong)
    return o, trong, v, s


def rau(L, x, y, ph, dai, lech):
    """Râu dài bay ngược về sau"""
    n = 90
    for i in range(n):
        u = i / (n - 1)
        px = x - dai * u
        py = y + lech * math.sin(math.pi * u * 0.9) + 5.5 * u * math.sin(2 * math.pi * (ph - u * 0.9))
        r = 1.75 * (1 - u) ** 0.7 + 0.35
        o = L.hop(px - 3, py - 3, px + 3, py + 3)
        d = r - np.hypot(L.x[o] - px, L.y[o] - py)
        c = thang("#2b6fd0", "#5fe0f0", "#ffffff")(np.clip(0.35 + 0.5 * u + 0.25 * (py - L.y[o]), 0, 1))
        L.phu(o, c, mem(d) * (1 - 0.25 * u))


def khung(ph):
    """Một nhịp bơi: trả ảnh cả con và ảnh phần nằm trước người cưỡi"""
    vay = math.sin(2 * math.pi * ph)
    tre = math.sin(2 * math.pi * (ph - 0.14))
    duoi = math.sin(2 * math.pi * (ph - 0.62))
    do = math.radians
    L = Lop()
    # vây xa, sau lưng
    fx, fy = diem(0.37, -0.5, ph)
    # vây xa quạt lên thì xòe trên lưng, quạt xuống thì thò dưới bụng; lúc nằm ngang nó chĩa ra xa nên ngắn lại và khuất sau thân
    if vay > -0.1:
        quat(L, fx + 6, fy, do(262 + 26 * vay), do(50 + 8 * tre), 8, 84 * (0.45 + 0.55 * max(0, vay)), 9.4, LONG_XA, 0.12 + 0.1 * tre, 0.02)
    else:
        quat(L, fx + 6, fy + 30, do(112 - 16 * vay), do(46), 7, 68 * (0.2 - 0.8 * vay), 8.6, LONG_XA, -0.1, 0.06)
    # vây bụng xa
    bx, by = diem(0.66, 0.6, ph)
    quat(L, bx + 4, by - 3, do(116 + 12 * tre), do(40), 4, 27, 6, LONG_XA, 0.1)
    # đuôi: hai quạt lông, bẻ theo nhịp quẫy
    tx, ty = diem(0.985, 0, ph)
    nghi = math.atan2(float(song(np.array(1.0), ph) - song(np.array(0.9), ph)), -0.1 * DAI)
    quat(L, tx, ty, nghi - do(-34 + 13 * duoi), do(-46), 6, 62, 8.4, LONG_TIM, 0.14 + 0.1 * duoi, 0.06, 0.5)
    quat(L, tx, ty, nghi - do(32 + 13 * duoi), do(46), 6, 58, 8.4, LONG, -0.14 + 0.1 * duoi, 0, 0.5)
    # gai băng dọc sống lưng, chừa chỗ ngồi
    for i, (s, cao) in enumerate([(0.93, 8), (0.86, 11), (0.785, 15), (0.71, 19), (0.635, 22), (0.56, 21), (0.27, 20), (0.205, 22), (0.145, 17), (0.095, 11)]):
        x, y = diem(s, -0.93, ph)
        tinh_the(L, x, y, do(-90 - 34 - 10 * (i % 2)), cao, 7.6 if cao > 14 else 5.6, LUNG, 0.05 * (i % 3))
    mx, my = diem(0.03, 0.3, ph)
    rau(L, mx - 2, my + 1, ph + 0.35, 74, 34)
    o, trong, v, s = than(L, ph)
    che = np.zeros((H * K, W * K))
    che[o] = trong * mem((v + 0.62) * 20, 2)
    # ngọc trán
    nx, ny = diem(0.075, -0.72, ph)
    for r, h in ((4.3, "#0a1236"), (3.4, "#f0c45a"), (2.4, "#22c8f0")):
        oo = L.hop(nx - 6, ny - 6, nx + 6, ny + 6)
        L.phu(oo, np.broadcast_to(mau(h), L.x[oo].shape + (3,)), mem(r - np.hypot(L.x[oo] - nx, L.y[oo] - ny)))
    oo = L.hop(nx - 6, ny - 6, nx + 6, ny + 6)
    L.phu(oo, np.ones(L.x[oo].shape + (3,)), mem(1.05 - np.hypot(L.x[oo] - nx - 0.6, L.y[oo] - ny + 0.8)))
    rau(L, mx, my + 2, ph, 92, 47)
    # vây bụng gần
    quat(L, bx, by, do(128 + 14 * tre), do(44), 5, 33, 6.6, LONG, 0.12)
    # vây lớn gần người xem: hai tầng lông, gốc phủ tinh thể
    gx, gy = diem(0.345, 0.4, ph)
    g = do(168 + 64 * vay)
    d = 100 * (0.8 + 0.2 * abs(vay))
    quat(L, gx, gy, g, do(66 + 10 * tre), 10, d, 11.6, LONG, 0.02 - 0.2 * tre, 0)
    quat(L, gx, gy, g - do(3), do(60 + 8 * tre), 7, d * 0.55, 9.4, LONG_TIM, 0.02 - 0.14 * tre, -0.04)
    quat(L, gx, gy, g - do(5), do(52), 5, d * 0.31, 8.2, LUNG, 0.05, -0.12)
    for i in range(4):
        gg = g + do(-20 + 17 * i)
        tinh_the(L, gx - 1.5 * math.cos(g), gy - 1.5 * math.sin(g), gg, 14 - i, 7, LUNG, 0.1)
    # phần trước người: thân dưới yên và cả vây gần
    vay_gan = np.zeros((H * K, W * K))
    T = Lop()
    quat(T, gx, gy, g, do(66 + 10 * tre), 10, d, 11.6, LONG, 0.02 - 0.2 * tre, 0)
    vay_gan = T.a
    truoc = np.maximum(che, vay_gan)
    return xong(L, truoc)


def xong(L, truoc):
    # viền ngoài cả hình rồi thu nhỏ
    a = Image.fromarray((np.clip(L.a, 0, 1) * 255).astype("uint8"))
    no = np.asarray(a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1))) / 255
    c = L.c * L.a[..., None] + VIEN * (1 - L.a)[..., None]
    al = np.maximum(L.a, no)
    anh = Image.fromarray((np.clip(np.dstack([c, al]), 0, 1) * 255 + 0.5).astype("uint8"), "RGBA")
    return thu(anh), Image.fromarray((np.clip(truoc, 0, 1) * 255).astype("uint8")).resize((W, H), Image.LANCZOS)


RONG = [0, 13, 22, 30, 34, 35, 31, 23, 14, 8, 5]
DAI_DOC = 150.0


def doc_y(s, ph, truoc):
    """Cao độ trên tranh của điểm s dọc thân khi nhìn chếch từ trên: truoc thì mũi ở dưới, không thì mũi ở trên"""
    u = np.clip(s, 0, 1.1)
    nhun = (1.5 + 7 * u**2) * np.sin(2 * np.pi * (ph - 0.5 * u))
    return (180 - DAI_DOC * u * (1 - 0.12 * u) + nhun) if truoc else (38 + DAI_DOC * u * (1 - 0.1 * u) + nhun)


def than_doc(L, ph, truoc):
    """Thân nhìn chếch từ trên, đối xứng hai bên sống lưng"""
    cx = CHAN_DOC[0]
    ss = np.linspace(0, 1, 400)
    yy = doc_y(ss, ph, truoc)
    y0, y1 = yy.min() - 20, yy.max() + 22
    o = L.hop(cx - 46, y0, cx + 46, y1)
    X, Y = L.x[o] - cx, L.y[o]
    i = np.argsort(yy)
    s = np.interp(Y, yy[i], ss[i])
    # mũi tròn: chìa ra ngoài sống một đoạn
    r = np.maximum(noi(MOC, RONG, s), 0.4)
    v = X / r
    ria = (yy[0] - Y) if truoc else (Y - yy[0])
    d = np.minimum((1 - np.abs(v)) * r * np.clip(0.4 + s * 5, 0, 1), np.minimum(ria, abs(yy[0] - yy[-1]) - ria) + 0.2)
    trong = mem(d)
    vv = np.clip(v, -1, 1)
    th = np.arcsin(vv)
    nz = np.sqrt(1 - vv**2)
    U, V = s * DAI * 0.93, th * 27
    ku, kv, ranh, tv, tu = o_bang(U, V + 13)
    tv = tv - 13
    ng = NGHIENG[(ku + 8) % 40, (kv + 20) % 40]
    # nhìn trước thấy cằm trắng ở mũi, hai bên hông lộ bụng
    mep = np.clip((tu / 192 - 0.1) / 0.1, 0, 1)
    giap = (tu / 192 > (0.12 if truoc else 0.02)) & (np.abs(tv) < 27 + 12 * mep)
    doc = (np.clip(s / 0.2, 0, 1) - 1) * (1 if truoc else -0.6)
    sang = nz * 0.62 + vv * -0.28 + 0.2 + doc * 0.42
    t = 0.3 + 0.42 * sang
    tg = t + giap * (0.105 * ng[..., 0] + 0.03 * ng[..., 1])
    tg = 0.35 * tg + 0.65 * (np.floor(tg * 8 + 0.5) / 8)
    cl = LUNG(tg - 0.06 - 0.1 * np.clip((s - 0.25) / 0.75, 0, 1))
    m = np.clip(1 - ranh / 1.1, 0, 1)
    phia = np.clip((tv - V) / 6, -1, 1)
    cl = cl + (m * np.where(phia > 0, 0.5, -0.16) * np.clip(0.55 + sang, 0.15, 1.2))[..., None] * np.array([0.7, 0.95, 1])
    cb = BUNG(0.42 + 0.5 * sang)
    nep = (np.abs(np.sin(V * 0.62 + 0.6)) < 0.27) * np.clip((0.2 - s) / 0.05, 0, 1)
    cb = cb * (1 - 0.32 * nep[..., None]) + mau("#4f7fd0") * 0.32 * nep[..., None]
    c = np.where(giap[..., None], cl, cb)
    hat = np.clip((np.abs(vv) - 0.7) / 0.3, 0, 1) ** 1.5
    tim = np.clip(np.sin(s * 5 + 0.5), 0, 1)[..., None]
    mh = mau("#39e6c4") * (1 - tim) + mau("#a07cff") * tim
    c = c * (1 - 0.5 * hat[..., None]) + mh * 0.5 * hat[..., None]
    li = ((ku * 73 + kv * 151) % 9 == 0) & giap
    c = c + (li * np.clip(1 - np.hypot(U - tu, V - tv) / 1.5, 0, 1) * 0.9)[..., None]
    # dải sáng dọc sống lưng
    c = c + (np.clip(1 - np.abs(V) / 1.3, 0, 1) * giap * np.clip(np.abs(s - 0.42) / 0.05 - 1.4, 0, 1) * 0.5)[..., None] * np.array([0.6, 1, 0.95])
    if truoc:
        # hai mắt ở hai bên đầu
        for ben in (-1, 1):
            du, dv = V - ben * 27, (U - 31) * -1
            ho = np.hypot(du / 5.4, dv / 6)
            k = np.clip(1.3 - ho, 0, 0.8)[..., None]
            c = c * (1 - k) + mau("#0f1c55") * k
            k = np.clip((1 - np.hypot(du / 3.8, dv / 4.4)) * 5, 0, 1)[..., None]
            c = c * (1 - k) + thang("#081040", "#1257b8", "#22c8f0", "#b8fff4")(np.clip(0.55 + dv / 8, 0, 1)) * k
            k = np.clip((1 - np.hypot(du / 1.5, dv / 2.6)) * 4, 0, 1)[..., None]
            c = c * (1 - k) + mau("#050a28") * k
            k = np.clip((1.3 - np.hypot(du + 1.1, dv + 1.6)) * 2.5, 0, 1)[..., None]
            c = c * (1 - k) + k
        mg = np.clip(1.1 - np.abs(U - 13 - 0.012 * V**2) / 0.8, 0, 1) * (np.abs(V) < 30)
        c = c * (1 - 0.75 * mg[..., None]) + mau("#1c2f78") * 0.75 * mg[..., None]
    # yên gấm và đai
    tr = np.abs(s - 0.42) * DAI * 0.93
    dm = np.minimum(14 - tr - 0.006 * V**2, 25 - np.abs(V))
    cy = thang("#1b1148", "#3a2486", "#6844c2", "#a48cf0")(0.3 + 0.5 * np.clip(sang, 0, 1) + 0.08 * np.sign(np.sin(U * 1.5) * np.sin(V * 1.5)))
    cy = np.where((dm < 2.4)[..., None], VANG(0.35 + 0.6 * np.clip(sang + 0.25 * np.sin((U + V) * 1.9), 0, 1)), cy)
    cy = np.where(((dm < 0.5) | (np.abs(dm - 2.6) < 0.35))[..., None], VIEN, cy)
    c = np.where((dm > 0)[..., None], cy, c)
    dai = np.abs(tr) < 2
    c = np.where((dai & (np.abs(V) > 25))[..., None], np.where((np.abs(tr) > 1.4)[..., None], VIEN * 1.4, VANG(np.clip(0.3 + 0.6 * sang, 0, 1))), c)
    vi = np.clip(1 - d / 1.15, 0, 1)[..., None]
    c = c * (1 - 0.9 * vi) + VIEN * 0.9 * vi
    L.phu(o, np.clip(c, 0, 1), trong)
    return o, trong, s


def khung_doc(ph, truoc):
    vay = math.sin(2 * math.pi * ph)
    tre = math.sin(2 * math.pi * (ph - 0.14))
    duoi = math.sin(2 * math.pi * (ph - 0.62))
    do = math.radians
    cx = CHAN_DOC[0]
    cao = lambda s: float(doc_y(np.array(float(s)), ph, truoc))
    L = Lop()
    xuoi = -90 if truoc else 90  # hướng đuôi trên tranh

    def hai_vay(L):
        gy = cao(0.36)
        for b in (1, -1):
            # quạt lên thì chót vây nhấc cao trên tranh, quạt xuống thì cụp về phía dưới
            nga = -26 * vay + (4 if truoc else 10)
            g = do(nga) if b > 0 else math.pi - do(nga)
            d = 84 * (0.86 + 0.14 * abs(vay))
            for so, dd, rr, mm, tt in ((9, d, 10.6, LONG, 0), (6, d * 0.56, 8.8, LONG_TIM, -0.04), (4, d * 0.32, 7.6, LUNG, -0.12)):
                quat(L, cx + b * 29, gy, g + b * do(xuoi / 90 * 14), b * do(xuoi / 90 * 56), so, dd, rr, mm, b * (0.06 + 0.12 * tre) * (xuoi / 90), tt)

    def duoi_quat(L):
        ty = cao(0.985)
        for b, mm in ((1, LONG_TIM), (-1, LONG_TIM)):
            g = do(xuoi) + b * do((48 + 7 * duoi) * (-1 if truoc else -1) * (1 if truoc else -1) * -1)
            quat(L, cx, ty, g, b * do(-40 if truoc else 40), 6, 47 * (0.85 + 0.15 * duoi), 8, mm, 0, 0.03, 0.5)

    if truoc:
        duoi_quat(L)
    for b in (1, -1):
        g = do(xuoi) - b * do(60 if truoc else -60)
        quat(L, cx + b * 15, cao(0.68), g, b * do(-34 if truoc else 34), 4, 26, 6, LONG_XA, 0)
    o, trong, s = than_doc(L, ph, truoc)
    if not truoc:
        duoi_quat(L)
    gai = [(0.9, 7), (0.82, 10), (0.74, 13), (0.655, 16), (0.57, 17), (0.285, 15), (0.22, 16), (0.165, 12)]
    for q, (ss, c) in enumerate(gai if truoc else gai[::-1]):
        tinh_the(L, cx, cao(ss) + 2, do(-90), c * (0.95 if truoc else 1.05), 7.4 if c > 11 else 5.4, LUNG, 0.05 * (q % 3))
    if truoc:
        ny = cao(0.135) + 1
        for r, h in ((4.4, "#0a1236"), (3.5, "#f0c45a"), (2.4, "#22c8f0")):
            oo = L.hop(cx - 6, ny - 6, cx + 6, ny + 6)
            L.phu(oo, np.broadcast_to(mau(h), L.x[oo].shape + (3,)), mem(r - np.hypot(L.x[oo] - cx, L.y[oo] - ny)))
        for b in (1, -1):
            for i in range(80):
                u = i / 79
                px = cx + b * (14 + 34 * u + 9 * math.sin(2.6 * u))
                py = cao(0.045) - 6 * math.sin(math.pi * u) + 14 * u + 4 * u * math.sin(2 * math.pi * (ph - u))
                r = 1.7 * (1 - u) ** 0.7 + 0.35
                oo = L.hop(px - 3, py - 3, px + 3, py + 3)
                L.phu(oo, thang("#2b6fd0", "#5fe0f0", "#ffffff")(np.clip(0.4 + 0.5 * u + 0.25 * (py - L.y[oo]), 0, 1)), mem(r - np.hypot(L.x[oo] - px, L.y[oo] - py)))
    hai_vay(L)
    # phần đè lên người ngồi: thân phía trước yên khi nhìn từ trước, sau yên khi nhìn từ sau
    che = np.zeros((H * K, W * K))
    che[o] = trong * mem(((0.385 - s) if truoc else (s - 0.455)) * 200, 2)
    return xong(L, che)


def thu(im):
    """Thu nhỏ đúng cách: nhân sẵn độ đặc, LANCZOS, rồi làm nét nhẹ"""
    a = np.asarray(im).astype(float) / 255
    p = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]])
    ds = [np.asarray(Image.fromarray(p[..., i].astype("float32"), "F").resize((W, H), Image.LANCZOS)) for i in range(4)]
    al = np.clip(ds[3], 0, 1)
    c = np.dstack(ds[:3]) / np.maximum(al, 1e-3)[..., None]
    m = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))) / 255
    c = np.clip(c + 0.35 * (c - m), 0, 1)
    al = np.where(al < 0.03, 0, al)
    return Image.fromarray((np.dstack([c, al]) * 255 + 0.5).astype("uint8"), "RGBA")


def ghe(ph, r):
    """Chỗ ngồi: lệch ngang và độ cao so với chân, điểm của cảnh"""
    x, y = diem(0.415, -0.94, ph) if r == 1 else (CHAN[0], float(doc_y(np.array(0.42), ph, r == 0)))
    return [round((x - CHAN[0]) / 2, 1), round((CHAN[1] - y) / 2, 1)]


def chot_duoi(ph, r):
    """Chót đuôi, nơi dải cực quang mọc ra"""
    if r == 1:
        x, y = diem(1, 0, ph)
        return [round((x - 22 - CHAN[0]) / 2, 1), round((CHAN[1] - y) / 2, 1)]
    return [0, round((CHAN[1] - float(doc_y(np.array(1.0), ph, r == 0)) + (14 if r == 0 else -14)) / 2, 1)]


def mot_nhip(a):
    ph, r = a
    return khung(ph) if r == 1 else khung_doc(ph, r == 0)


def main():
    n = NHIP
    if len(sys.argv) > 2 and sys.argv[1] == "xem":
        chon = [0, 3, 6, 9]
        to = Image.new("RGBA", (W * 2 * 2, H * 2 * 2), (20, 18, 28, 255))
        to.paste((86, 110, 78, 255), (0, H * 2, W * 4, H * 4))
        with Pool(4) as p:
            ds = p.starmap(khung_doc, [(0.25, True), (0.75, True), (0.25, False), (0.6, False)]) if len(sys.argv) > 3 else p.map(khung, [i / n for i in chon])
        for j, (im, _) in enumerate(ds):
            im = im.resize((W * 2, H * 2), Image.LANCZOS)
            to.alpha_composite(im, ((j % 2) * W * 2, j // 2 * H * 2))
        to.convert("RGB").save(sys.argv[2])
        return
    # ba hàng hướng (trước, ngang, sau), dưới là mặt nạ nửa cỡ của phần đè lên người cưỡi, như các tọa kỵ khác
    tam = Image.new("RGBA", (W * n, H * 3 + H * 3 // 2))
    with Pool(6) as p:
        ds = p.map(mot_nhip, [(i / n, r) for r in range(3) for i in range(n)])
    for j, (im, tr) in enumerate(ds):
        i, r = j % n, j // n
        tam.paste(im, (i * W, r * H))
        m = tr.resize((W // 2, H // 2), Image.LANCZOS)
        nho = Image.new("RGBA", m.size, (0, 0, 0, 255))
        nho.putalpha(m)
        tam.paste(nho, (i * W // 2, H * 3 + r * H // 2))
    ra = os.path.join(GOC, "public", "assets", "hinh", "ky", "bang_con.webp")
    tam.save(ra, quality=82, alpha_quality=80, method=6)
    dong = lambda f: "".join("    [\n" + "".join(f"      [{a:g}, {b:g}],\n" for a, b in (f(i / n, r) for i in range(n))) + "    ],\n" for r in range(3))
    with open(os.path.join(GOC, "src", "data", "thu-bay.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"""// Sinh ra bởi cong-cu/hinh/ve_con.py (T88), không sửa tay. Tọa kỵ bay: tấm có {n} cột nhịp nối vòng, đứng yên cũng vỗ vây.
import type {{ ThuId }} from './thu-cuoi';

/** Mấy cột nhịp */
export const BAY_NHIP: Partial<Record<ThuId, number>> = {{ bang_con: {n} }};
export const BAY_TAM = {{ bang_con: [{W}, {H}, {CHAN[0]}, {CHAN[1]}] as [number, number, number, number] }};
/** Chỗ ngồi theo hướng rồi theo nhịp (điểm của cảnh) */
export const BAY_GHE: Partial<Record<ThuId, [number, number][][]>> = {{
  bang_con: [
{dong(ghe)}  ],
}};
/** Chót đuôi theo hướng rồi theo nhịp: lệch ngang, cao hơn chân */
export const BAY_DUOI: Partial<Record<ThuId, [number, number][][]>> = {{
  bang_con: [
{dong(chot_duoi)}  ],
}};
""")
    print(os.path.getsize(ra) // 1024, "KB", tam.size)


if __name__ == "__main__":
    main()
