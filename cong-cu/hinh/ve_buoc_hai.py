"""Vật mốc của mười hai khu T35 bước 2 (docs/42): cổng trăng, bỉ ngạn, lưu ly, tượng vua chìm cát, cột rồng. Tự vẽ bằng khung Ve của ve_vat.py.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vat-buoc-hai.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_mo_rong import DA, VANG, thap_bang
from ve_vat import Ve

TUYET = ["#8fb4c8", "#c4dbe6", "#f4fafc"]
MAU_DO = ["#5a0d1c", "#94162a", "#cf2c3c", "#f0605a", "#ffc0a0"]
LA = ["#1c3a2c", "#2f5a3e", "#4c8054"]


def cong_trang():
    """Cổng trăng: vòng đá tròn đứng trên bệ, tuyết phủ vai, băng rủ mép trong."""
    W, H = 132, 128
    v = Ve(W, H)
    c, cy = W / 2, 58
    d, th = np.hypot(v.xx - c, v.yy - cy), np.arctan2(v.yy - cy, v.xx - c)
    vong = (d < 54) & (d > 38) & (v.yy < 112)
    khe = np.abs(((th / (2 * math.pi) * 16) % 1) - 0.5) > 0.46
    v.to(vong, DA, 0.82 - (v.xx - c) / 160 - (v.yy - 10) / 210 + (v.n - 0.5) * 0.3 - khe * 0.4)
    v.to(vong & (np.abs(d - 46) < 1.2), DA, np.full((H, W), 0.12))
    for i in range(8):  # tám pha trăng khắc quanh vòng
        a = -math.pi / 2 + i * math.pi / 4
        x, y = c + math.cos(a) * 46, cy + math.sin(a) * 46
        if y < 106:
            v.to(np.hypot(v.xx - x, v.yy - y) < 4.6, ["#6fb0d0", "#c8ecf8", "#ffffff"], 0.9 - np.clip((v.xx - x + (i - 4) * 1.6) / 9, 0, 1))
    for x0, x1, y0, y1 in ((c - 50, c + 50, 104, 114), (c - 60, c + 60, 113, 123)):
        v.to((v.xx > x0) & (v.xx < x1) & (v.yy >= y0) & (v.yy < y1), DA, 0.86 - (v.yy - y0) / 16 - (v.xx - c) / 260 - 0.2 * (((v.xx + y0 * 3) % 21) < 1.3))
    tuyet = vong & (v.yy < 40) & (d > 47 + 3 * np.sin(v.xx * 0.35))
    v.to(tuyet, TUYET, 0.95 - (d - 47) / 40)
    v.to((v.xx > c - 60) & (v.xx < c + 60) & (v.yy >= 111) & (v.yy < 114 + 2 * np.sin(v.xx * 0.4)) & (np.abs(v.xx - c) > 22), TUYET, 0.9 + 0 * v.xx)
    for i, x in enumerate(range(-24, 25, 8)):  # băng rủ
        y0 = cy - math.sqrt(max(0, 38**2 - x**2))
        dai = 9 + (i * 7) % 9
        v.to((np.abs(v.xx - c - x) < 2.4 * (1 - (v.yy - y0) / dai)) & (v.yy >= y0 - 1) & (v.yy < y0 + dai), ["#86c4dc", "#c2e6f0", "#ffffff"], 0.8 - (v.xx - c - x) / 6)
    return v.vien().anh()


def bi_ngan(so=1, hat=1):
    """Hoa bỉ ngạn: cọng trần không lá, cánh cong ngược, nhụy dài xòe ra."""
    W, H = (34, 40) if so == 1 else (68, 50)
    v = Ve(W, H)
    rs = np.random.RandomState(hat)
    cho = [(W / 2, 16)] if so == 1 else [(17, 22), (35, 14), (52, 24)][:so]
    for x, y in cho:
        chan = W / 2 + (x - W / 2) * 0.55
        for j in range(16):
            u = j / 15
            v.to(np.hypot(v.xx - (x + (chan - x) * u * u), v.yy - (y + (H - 5 - y) * u)) < 1.3, LA, np.full((H, W), 0.8 - u * 0.5))
    for x, y in cho:
        for k in range(9):  # nhụy
            a = -math.pi * (0.04 + 0.92 * k / 8) + rs.uniform(-0.05, 0.05)
            for j in range(12):
                u = j / 11
                v.to(np.hypot(v.xx - (x + math.cos(a) * 15 * u), v.yy - (y + math.sin(a) * 14 * u - 2)) < 0.8, ["#ff9a7a", "#ffe2b8"], np.full((H, W), u))
        for k in range(8):  # cánh cong
            a = -math.pi * (-0.06 + 1.12 * k / 7)
            for j in range(12):
                u = j / 11
                px, py = x + math.cos(a) * 11 * math.sin(u * 1.9), y + math.sin(a) * 10 * u + 7 * max(0, u - 0.6) ** 1.2
                v.to(np.hypot(v.xx - px, v.yy - py) < 2.5 * (1 - 0.55 * u), MAU_DO, np.full((H, W), 0.42 + 0.42 * u + 0.1 * (k % 2)))
        v.to(np.hypot(v.xx - x, v.yy - y) < 2.4, MAU_DO, np.full((H, W), 0.25))
    return v.vien((52, 8, 18, 255)).anh()


def tuong_vua():
    """Đầu tượng vua đội mão, chìm nửa cằm dưới cát, nứt một bên má."""
    W, H = 132, 138
    v = Ve(W, H)
    c = 64
    C = ["#5f4024", "#8f6638", "#bd9050", "#e2bd78", "#f8e2ac"]
    # mão năm cánh
    for i, x in enumerate((-34, -17, 0, 17, 34)):
        cao = (22, 30, 38, 30, 14)[i]
        v.to(v.da_giac([(c + x - 9, 46), (c + x + 9, 46), (c + x + 7, 46 - cao * 0.6), (c + x, 46 - cao), (c + x - 7, 46 - cao * 0.6)]), C, 0.86 - (v.xx - c) / 130 - (v.yy - 8) / 160)
    v.to((np.abs(v.xx - c) < 46) & (v.yy >= 42) & (v.yy < 54), VANG, 0.72 - (v.xx - c) / 120 - 0.25 * (((v.xx) % 11) < 1.4))
    v.to(np.hypot((v.xx - c) / 1.0, v.yy - 47) < 5.5, ["#7a1c1c", "#c8443a", "#ff9a7a"], 0.9 - (v.yy - 42) / 11)
    mat = (((v.xx - c) / 43) ** 2 + ((v.yy - 88) / 50) ** 2 < 1) & (v.yy >= 53)
    v.to(mat, C, 0.92 - (v.xx - c + 14) / 92 - (v.yy - 60) / 230 + (v.n - 0.5) * 0.3)
    for s in (-1, 1):  # tai, bông tai
        v.to(((v.xx - c - s * 45) / 8) ** 2 + ((v.yy - 84) / 17) ** 2 < 1, C, 0.62 - s * 0.16 + 0 * v.xx)
        # mày, mắt nhắm
        v.to(v.net(c + s * 8, 72, c + s * 30, 68, 2.4), C, np.full((H, W), 0.2))
        m = ((v.xx - c - s * 19) / 12) ** 2 + ((v.yy - 81) / 5.4) ** 2 < 1
        v.to(m, C, 0.82 - (v.yy - 76) / 14)
        v.to(m & (np.abs(v.yy - 83) < 1.2), C, np.full((H, W), 0.05))
    v.to(v.da_giac([(c - 2, 72), (c + 3, 72), (c + 9, 99), (c - 8, 99)]), C, np.where(v.xx < c + 1, 0.95, 0.42))
    v.to((np.abs(v.xx - c) < 15) & (np.abs(v.yy - 109 - np.abs(v.xx - c) * 0.10) < 3.2), C, 0.46 - (v.yy - 106) / 22)
    v.to((np.abs(v.xx - c) < 14) & (np.abs(v.yy - 109) < 0.9), C, np.full((H, W), 0.05))
    nut = [(c + 34, 58), (c + 24, 74), (c + 31, 88), (c + 20, 104), (c + 26, 120)]
    for a, b in zip(nut, nut[1:]):
        v.to(v.net(*a, *b, 1.3) & mat, ["#2a1a10", "#3c2616"], 0.4 + 0 * v.xx)
    v.vien()
    cat = (((v.xx - c) / 62) ** 2 + ((v.yy - 126) / 13) ** 2 < 1) | ((v.yy > 116 + 5 * np.sin(v.xx * 0.09)) & (np.abs(v.xx - c) < 52) & (v.yy < 134))
    v.to(cat, ["#a87c48", "#c49a62", "#dcb87e", "#ecd29c"], 0.95 - (v.yy - 114) / 24 + (v.n - 0.5) * 0.2)
    return v.anh()


def cot_rong(gay=False):
    """Cột long cung: thân san hô ngọc, rồng vàng quấn, đội viên châu. gay: cột gãy ngang."""
    W, H = 66, 156
    v = Ve(W, H)
    c = W / 2
    NG = ["#0e3a4a", "#1a6070", "#2f9298", "#74cfc0", "#d0f8e4"]
    dinh = 74 if gay else 30
    for y0, y1, w in ((140, 152, 26), (130, 141, 21)):
        v.to((np.abs(v.xx - c) < w) & (v.yy >= y0) & (v.yy < y1), DA, 0.86 - (v.xx - c) / w * 0.3 - (v.yy - y0) / 26)
    tren = dinh + (6 * np.abs(np.sin(v.xx * 0.55)) if gay else 0)
    than = (np.abs(v.xx - c) < 12) & (v.yy >= tren) & (v.yy < 131)
    v.to(than, NG, 0.78 - (v.xx - c) / 26 + (v.n - 0.5) * 0.24 - 0.2 * (((v.xx - c + 40) % 6) < 1))
    if not gay:
        v.to((np.abs(v.xx - c) < 18) & (v.yy >= 24) & (v.yy < 33), VANG, 0.85 - (v.yy - 24) / 14 - (v.xx - c) / 70)
        v.to(np.hypot(v.xx - c, v.yy - 13) < 11, ["#3a7aa0", "#7ac8e0", "#c8f4fa", "#ffffff"], 0.98 - np.hypot(v.xx - c + 4, v.yy - 9) / 17)
    # rồng quấn: ba vòng, chỉ vẽ nửa trước
    for y in np.arange(dinh + 10, 128, 0.7):
        a = (y - dinh) * 0.145
        if math.cos(a) > -0.25:
            x, r = c + math.sin(a) * 14, 4.6 - 1.8 * (y - dinh) / 100
            v.to(np.hypot(v.xx - x, (v.yy - y) * 1.2) < r, VANG, 0.72 - (v.yy - y) / 11 + 0.2 * (int(y) % 5 < 2) + 0 * v.xx)
    if not gay:
        v.to(v.da_giac([(c + 6, 40), (c + 22, 34), (c + 27, 41), (c + 20, 47), (c + 8, 48)]), VANG, 0.9 - (v.yy - 34) / 24)
        v.to(np.hypot(v.xx - c - 18, v.yy - 39) < 1.5, ["#7a1420", "#c83040"], 0.6 + 0 * v.xx)
        v.to(v.net(c + 9, 38, c + 2, 27, 1.5), VANG, 0.6 + 0 * v.xx)
    for x, y, q in ((-20, 128, 6), (19, 131, 5), (-15, 137, 4)):  # hà bám
        v.to(np.hypot(v.xx - c - x, v.yy - y) < q, ["#8a4a6a", "#d07a90", "#ffc0c0"], 0.9 - np.hypot(v.xx - c - x + 2, v.yy - y + 2) / q / 1.6)
    return v.vien().anh()


def den_troi():
    """Hoa đăng thả trôi: đài sen giấy, ngọn nến ở giữa."""
    W, H = 28, 24
    v = Ve(W, H)
    c = W / 2
    for x, y, a, b in ((c - 7, 15, 6, 4.4), (c + 7, 15, 6, 4.4), (c, 17, 8.5, 4.6), (c - 4, 13, 4.4, 4.6), (c + 4, 13, 4.4, 4.6)):
        m = ((v.xx - x) / a) ** 2 + ((v.yy - y) / b) ** 2 < 1
        v.to(m, ["#8a2a4a", "#c8506a", "#f08a90", "#ffd0c0"], 0.95 - (v.yy - y + b) / (2.4 * b))
    v.to(((v.xx - c) / 2.4) ** 2 + ((v.yy - 9) / 5) ** 2 < 1, ["#ff9a3c", "#ffd86a", "#fffbe0"], 1 - np.hypot(v.xx - c, v.yy - 10) / 7)
    return v.vien((40, 12, 34, 255)).anh()


def sprites():
    out = []

    def add(n, im, duoi=5):
        b = im.getbbox()
        out.append(("p/" + n, im, im.width / 2, b[3] - duoi + 1))

    add("cong_trang", cong_trang(), 9)
    add("bi_ngan", bi_ngan(), 4)
    add("bi_ngan_cum", bi_ngan(3, 4), 4)
    add("den_troi", den_troi(), 5)
    HONG = ("#7a3a5a", "#b8607a", "#f09a8e", "#ffd2a8", "#fffbe8")
    LAM = ("#1e5a6e", "#3a94a0", "#7cd4c8", "#c4f6e0", "#ffffff")
    CAT = ("#a87c48", "#d8b47c", "#f4dca8")
    add("luu_ly", thap_bang(1.0, 3, HONG, CAT), 7)
    add("luu_ly_lam", thap_bang(0.86, 8, LAM, CAT), 7)
    add("luu_ly_nho", thap_bang(0.6, 6, HONG, CAT), 6)
    add("tuong_vua", tuong_vua(), 12)
    add("cot_rong", cot_rong(), 9)
    add("cot_rong_gay", cot_rong(True), 9)
    return out


if __name__ == "__main__":
    ds = sprites()
    o = Image.new("RGB", (sum(d[1].width + 12 for d in ds) + 12, 180), (96, 112, 104))
    x = 12
    for _, im, _, _ in ds:
        o.paste(im, (x, 172 - im.height), im)
        x += im.width + 12
    o.resize((o.width * 2, o.height * 2), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra", "vat-buoc-hai.png"))
