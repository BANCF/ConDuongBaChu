"""Vật cảnh của lần mở rộng T35: nấm khổng lồ, tháp băng, hải đăng, trụ Kim Ô. Tự vẽ bằng khung Ve của ve_vat.py.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vat-mo-rong.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_trum import suon
from ve_vat import Ve, nhuom

THAN = ["#3d3a48", "#6a6472", "#9a9093", "#c9bfb2", "#ece4d2"]
DA = ["#2f3443", "#4c5466", "#717b8c", "#9ba5b0", "#c8d0d4"]
DO = ["#5a1a1e", "#8a2a28", "#b8443a", "#dc6c52", "#f2a07a"]
VANG = ["#6b3f12", "#a3671c", "#d6992e", "#f3c956", "#fff0b0"]


def nam_to(mu, dom="#f4fff0", cao=1.0, hat=1):
    """Nấm khổng lồ: thân mập, mũ úp hai tầng, đốm sáng, phiến dưới mũ."""
    W, H = 96, int(108 * cao)
    v = Ve(W, H)
    c, rs = W / 2, np.random.RandomState(hat)
    ym = 46  # mép dưới mũ
    t = np.clip((v.yy - ym) / (H - ym - 6), 0, 1)
    f = 11 - 3.2 * np.sin(t * math.pi) + 5.5 * t**3
    m = (np.abs(v.xx - c) < f) & (v.yy >= ym - 6) & (v.yy < H - 4)
    v.to(m, THAN, 0.72 - (v.xx - c) / f * 0.34 - (1 - t) * 0.42 + (v.n - 0.5) * 0.22 + 0.06 * np.sin(v.xx * 1.3))
    # phiến dưới mũ
    e = ((v.xx - c) / 38) ** 2 + ((v.yy - ym + 1) / 9) ** 2 < 1
    v.to(e & (v.yy > ym - 6), [mu[0], mu[1], mu[2]], 0.35 + 0.3 * np.sin((v.xx - c) * 0.9))
    # mũ
    r = ((v.xx - c) / 43) ** 2 + ((v.yy - ym + 4) / 40) ** 2
    k = (r < 1) & (v.yy < ym + 1 + 4 * np.cos((v.xx - c) / 43 * 1.5))
    v.to(k, mu, 0.98 - r * 0.42 - (v.xx - c + 14) / 110 - np.clip((v.yy - 24) / 60, 0, 1) * 0.35 + (v.n - 0.5) * 0.2)
    d = [int(dom[i : i + 2], 16) for i in (1, 3, 5)]
    for x, y, q in ((-20, 26, 5), (4, 17, 6), (22, 28, 4.4), (-6, 34, 4), (31, 38, 3), (-33, 38, 3.2), (12, 38, 3)):
        x, y = c + x + rs.uniform(-2, 2), y + rs.uniform(-2, 2)
        z = ((v.xx - x) / q) ** 2 + ((v.yy - y) / (q * 0.72)) ** 2 < 1
        v.a[z & k] = (*d, 255)
        v.a[z & k & (v.yy > y + q * 0.25)] = (int(d[0] * 0.8), int(d[1] * 0.82), int(d[2] * 0.86), 255)
    # nấm con dưới gốc
    for x, y, q in ((c - 24, H - 14, 8), (c + 23, H - 11, 6)):
        v.to((np.abs(v.xx - x) < q * 0.28) & (v.yy > y) & (v.yy < H - 4), THAN, 0.7 - (v.xx - x) / 8)
        z = (((v.xx - x) / q) ** 2 + ((v.yy - y) / (q * 0.8)) ** 2 < 1) & (v.yy < y + 2)
        v.to(z, mu, 0.85 - (v.xx - x) / q * 0.25 - (v.yy - y + q) / q * 0.2)
    return v.vien().anh()


def thap_bang(cao=1.0, hat=1, B=("#2f6d94", "#4f97bd", "#86c4dc", "#c2e6f0", "#f6fdff"), dat=("#8fb4c8", "#c4dbe6", "#f4fafc")):
    """Cụm tháp băng: ba bốn lăng trụ nhọn, mặt sáng mặt tối."""
    W, H = 84, int(126 * cao)
    v = Ve(W, H)
    rs = np.random.RandomState(hat)
    for x, w, h, ng in ((22, 11, 0.52, -4), (62, 12, 0.60, 5), (42, 16, 1.0, 1), (32, 9, 0.36, -7), (54, 8, 0.32, 6)):
        dinh, day = H - 6 - (H - 10) * h, H - 6 + rs.uniform(-2, 2)
        vai = dinh + 20 * h + 8
        m = v.da_giac([(x + ng, dinh), (x + ng * 0.6 + w, vai), (x + w * 0.9, day), (x - w * 0.9, day), (x + ng * 0.6 - w, vai + 5)])
        g = x + ng * 0.6 + w * 0.12 - (v.yy - vai) / H * ng * 0.6
        t = np.where(v.xx < g, 0.86, 0.42) - (v.yy - dinh) / H * 0.24 + (v.n - 0.5) * 0.3
        v.to(m, B, t)
        v.to(m & (np.abs(v.xx - g) < 0.9), B, np.full((H, W), 1.0))
        v.to(m & (((v.yy + v.xx * 0.7) % 23) < 1.2), B, t + 0.2)
    q = ((v.xx - 42) / 36) ** 2 + ((v.yy - (H - 7)) / 6) ** 2 < 1
    v.to(q, dat, 0.9 - (v.yy - H + 12) / 12)
    return v.vien().anh()


def hai_dang():
    """Hải đăng đá trắng sọc đỏ, buồng đèn sáng, mái cong."""
    W, H = 92, 190
    v = Ve(W, H)
    c = W / 2
    T = ["#5d6470", "#8d939a", "#bfc2c0", "#e4e2d6", "#fbf8ea"]
    for y0, y1, w0, w1, mau in ((168, 186, 34, 38, DA), (154, 170, 28, 30, DA)):
        k = np.clip((v.yy - y0) / (y1 - y0), 0, 1)
        f = w0 + (w1 - w0) * k
        v.to((np.abs(v.xx - c) < f) & (v.yy >= y0) & (v.yy < y1), mau, 0.8 - (v.xx - c) / f * 0.3 - k * 0.3 + 0.12 * (((v.xx + (v.yy // 8) * 7) % 15) > 1.5))
    k = np.clip((v.yy - 62) / 94, 0, 1)
    f = 15.5 + 8.5 * k
    m = (np.abs(v.xx - c) < f) & (v.yy >= 62) & (v.yy < 156)
    sang = 0.86 - (v.xx - c) / f * 0.42 + (v.n - 0.5) * 0.12
    v.to(m, T, sang - 0.05 * ((v.yy % 9) < 1.2))
    soc = ((v.yy - 62) % 36) < 14
    v.to(m & soc, DO, sang)
    for y in (92, 128):  # cửa sổ
        v.to((np.abs(v.xx - c + 2) < 3.4) & (np.abs(v.yy - y) < 5), ["#20242e", "#f7cf6a"], 0.2 + (v.yy > y - 2) * 0.7)
    v.to((np.abs(v.xx - c) < 6.5) & (v.yy > 138) & (v.yy < 156), ["#2a1c16", "#5a3a26"], 0.7 - (v.xx - c) / 12)
    v.to((np.abs(v.xx - c) < 21) & (v.yy >= 56) & (v.yy < 63), DA, 0.95 - (v.yy - 56) / 8)
    v.to((np.abs(v.xx - c) < 13) & (v.yy >= 36) & (v.yy < 57), VANG, 1.0 - np.abs(v.xx - c) / 22)
    for x in (-12, -4, 4, 12):
        v.to((np.abs(v.xx - c - x) < 1.2) & (v.yy >= 36) & (v.yy < 57), ["#2c2630", "#4c4450"], 0.6)
    mai = v.da_giac([(c, 8), (c + 9, 24), (c + 23, 37), (c - 23, 37), (c - 9, 24)])
    v.to(mai, ["#173a52", "#235a74", "#3a8296", "#66b0b8", "#a6dcd8"], 0.85 - (v.xx - c) / 40 - (v.yy - 8) / 90 + 0.12 * np.sin((v.xx - c) * 0.8))
    v.to(((v.xx - c) / 3.4) ** 2 + ((v.yy - 7) / 4) ** 2 < 1, VANG, 0.9 - (v.yy - 4) / 9)
    return v.vien().anh()


def tru_kim_o():
    """Trụ Kim Ô: cột đá cát bốn mặt đội vầng dương vàng, chim ba chân khắc giữa."""
    W, H = 96, 176
    v = Ve(W, H)
    c = W / 2
    C = ["#5f4024", "#8f6638", "#bd9050", "#e2bd78", "#f8e2ac"]
    for y0, y1, w in ((158, 172, 34), (146, 160, 26)):
        v.to((np.abs(v.xx - c) < w) & (v.yy >= y0) & (v.yy < y1), C, 0.85 - (v.xx - c) / w * 0.3 - (v.yy - y0) / 40 - 0.1 * (((v.xx + y0) % 17) < 1.4))
    k = np.clip((v.yy - 74) / 74, 0, 1)
    f = 11 + 6 * k
    m = (np.abs(v.xx - c) < f) & (v.yy >= 74) & (v.yy < 148)
    v.to(m, C, np.where(v.xx < c + f * 0.2, 0.82, 0.42) + (v.n - 0.5) * 0.2 - 0.14 * ((v.yy % 15) < 1.4))
    v.to(m & (np.abs(v.xx - c + 3) < 3) & (((v.yy // 6) % 3) == 1), DO, np.full((H, W), 0.7))
    d, th = np.hypot(v.xx - c, v.yy - 42), np.arctan2(v.yy - 42, v.xx - c)
    tia = 33 + 6 * np.clip(np.cos(th * 12), 0, 1)
    v.to(d < tia, VANG, 0.55 + 0.25 * np.cos(th * 12) - (v.yy - 42) / 120)
    v.to(d < 27, VANG, 0.98 - d / 70 - (v.xx - c) / 130)
    v.to((d < 27) & (d > 24), VANG, np.full((H, W), 0.18))
    # chim ba chân
    N = ["#3a1420", "#6a2024"]
    v.to((((v.xx - c) / 7) ** 2 + ((v.yy - 42) / 10) ** 2 < 1), N, 0.3 + (v.yy < 38) * 0.4)
    v.to(((v.xx - c - 4) / 4) ** 2 + ((v.yy - 31) / 4) ** 2 < 1, N, 0.5 + 0 * v.xx)
    for s in (-1, 1):
        v.to(v.da_giac([(c + s * 5, 38), (c + s * 21, 27), (c + s * 17, 44), (c + s * 6, 48)]), N, 0.6 - (v.yy - 30) / 40)
    for x in (-4, 0, 4):
        v.to(v.net(c + x * 0.6, 50, c + x * 1.4, 60, 1.1), N, 0.5 + 0 * v.xx)
    return v.vien().anh()


def so_rong():
    """Sọ rồng nằm nghiêng, sừng hất về sau, hàm hé, hướng mặt sang phải."""
    W, H = 150, 104
    v = Ve(W, H)
    X = ["#4a4034", "#7d6f58", "#b5a583", "#ddd0ac", "#f7efd4"]
    # sừng và gai gáy
    for pts, w in (([(44, 36), (24, 22), (6, 18)], 6.5), ([(50, 30), (36, 12), (20, 3)], 5.2), ([(38, 48), (20, 44), (4, 46)], 4.4)):
        for i, (p, q) in enumerate(zip(pts, pts[1:])):
            for j in range(12):
                x, y = p[0] + (q[0] - p[0]) * j / 12, p[1] + (q[1] - p[1]) * j / 12
                r = w * (1 - (i * 12 + j) / 25)
                m = ((v.xx - x) / r) ** 2 + ((v.yy - y) / r) ** 2 < 1
                v.to(m, X, 0.75 - (v.yy - y) / r * 0.3 - 0.15 * (j % 4 == 0))
    # hàm dưới
    ham = v.da_giac([(46, 74), (74, 80), (112, 82), (138, 78), (140, 84), (112, 94), (72, 94), (44, 86)])
    v.to(ham, X, 0.62 - (v.yy - 78) / 40 + (v.n - 0.5) * 0.3)
    # hộp sọ và mõm
    so = v.da_giac([(36, 40), (52, 26), (76, 26), (92, 38), (120, 44), (142, 52), (146, 62), (136, 72), (104, 72), (78, 76), (50, 80), (36, 66)])
    v.to(so, X, 0.98 - (v.yy - 28) / 74 - (v.xx - 60) / 420 + (v.n - 0.5) * 0.34)
    go = v.da_giac([(60, 30), (84, 34), (94, 44), (78, 42), (60, 40)])
    v.to(go & so, X, np.full((H, W), 0.98))
    # hốc mắt, lỗ mũi, nứt
    den = ["#150f12", "#2c2220"]
    v.to(v.da_giac([(66, 46), (84, 46), (90, 54), (80, 62), (66, 60)]), den, 0.4 + 0 * v.xx)
    v.to(((v.xx - 130) / 6) ** 2 + ((v.yy - 56) / 3.2) ** 2 < 1, den, 0.4 + 0 * v.xx)
    v.to(((v.xx - 48) / 6) ** 2 + ((v.yy - 60) / 8) ** 2 < 1, X, 0.2 + 0 * v.xx)
    # răng
    for i, x in enumerate(range(84, 142, 8)):
        d = 10 if i % 2 else 7
        v.to(v.da_giac([(x, 70), (x + 5, 70), (x + 2, 70 + d)]), X, np.full((H, W), 0.96))
        if x < 134:
            v.to(v.da_giac([(x + 3, 84), (x + 8, 84), (x + 6, 84 - d * 0.7)]), X, np.full((H, W), 0.82))
    v.vien()
    cat = ((v.xx - 86) / 60) ** 2 + ((v.yy - 98) / 8) ** 2 < 1  # cát vùi chân
    v.to(cat, ["#a87c48", "#c49a62", "#dcb87e"], 0.9 - (v.yy - 90) / 14)
    return v.anh()


def sprites(L=None):
    out = []

    def add(n, im, duoi=5):
        b = im.getbbox()
        out.append(("p/" + n, im, im.width / 2, b[3] - duoi + 1))

    NGOC = ["#0f3b46", "#176a72", "#2ba394", "#66d8b4", "#c0fbdc"]
    TIM = ["#331a56", "#552c8c", "#8452c0", "#b68ae8", "#e8d0ff"]
    CAM = ["#5a2418", "#93441f", "#cf7a30", "#f0b257", "#ffe6a4"]
    for n, c, h in (("nam_to", NGOC, 1), ("nam_to_tim", TIM, 4), ("nam_to_cam", CAM, 7)):
        add(n, nam_to(c, hat=h), 6)
    add("nam_to_nho", nam_to(NGOC, cao=0.86, hat=3).resize((62, 60), Image.NEAREST), 5)
    add("thap_bang", thap_bang(), 7)
    add("thap_bang_nho", thap_bang(0.62, 5), 6)
    add("hai_dang", hai_dang(), 10)
    add("tru_kim_o", tru_kim_o(), 9)
    add("so_rong", so_rong(), 10)
    im = nhuom(suon(), "#d8c49a", 0.72, 1.02)
    out.append(("p/suon_cat", im, 21, im.getbbox()[3] - 4))
    if L:
        im = nhuom(L("village/wall.png"), "#c08a58", 0.6)
        out.append(("p/vwall_cat", im, im.width / 2, im.height - 4))
    return out


if __name__ == "__main__":
    ds = sprites()
    o = Image.new("RGB", (sum(d[1].width + 10 for d in ds) + 10, 210), (74, 100, 84))
    x = 10
    for _, im, _, _ in ds:
        o.paste(im, (x, 200 - im.height), im)
        x += im.width + 10
    o.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra", "vat-mo-rong.png"))
