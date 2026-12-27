"""Vẽ chân dung cho mọi nhân vật có tên (T50, docs/56): mỗi người một mặt riêng, 52 x 54 điểm, hiện trong khung thoại ở cỡ gấp đôi. Toàn bộ vẽ bằng thuật toán.

  python cong-cu/hinh/ve_chan_dung.py           # ghi public/assets/hinh/chan-dung.webp và src/data/chan-dung.ts
  python cong-cu/hinh/ve_chan_dung.py --xem     # chỉ ghi cong-cu/hinh/ra/chan-dung.png phóng to để xem

Mô tả từng người ở bảng NGUOI cuối file: tuổi, da, tóc, mắt, miệng, râu, đồ đội, áo. Sáng từ góc trên bên trái.
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
KHO = os.path.dirname(os.path.dirname(HERE))
W, H, CX = 52, 54, 26
yy, xx = np.mgrid[0:H, 0:W].astype(float)
hx = lambda s: np.array([int(s[i : i + 2], 16) for i in (1, 3, 5)], float)

DA = dict(
    sang=["#7c3f3a", "#b56a55", "#e09a7a", "#f6c3a0", "#ffe2c6"],
    hong=["#8a4a4a", "#c47a6c", "#eeab92", "#fcd0b8", "#fff0e0"],
    ngam=["#5e3024", "#925238", "#c47e52", "#e0a574", "#f4c99c"],
    nau=["#42221a", "#6c3c28", "#9a6040", "#bf8658", "#dcaa7a"],
    tai=["#6a5060", "#a08088", "#d2b2ac", "#ecd4ca", "#fff2ea"],
)
TOC = dict(
    den=["#12101c", "#201c30", "#332e4a", "#4e4a70"],
    nau=["#20120e", "#3a2018", "#5c3626", "#86543a"],
    hung=["#3a120e", "#6a2416", "#a04422", "#d47838"],
    xam=["#383a48", "#5c6070", "#888e9c", "#b8bec8"],
    bac=["#6c7284", "#9aa2b2", "#ccd2da", "#f8fafa"],
    xanh=["#0e1a30", "#1a3050", "#2c5078", "#5088ac"],
    vang=["#6a4418", "#a47028", "#d8a848", "#f8dc88"],
)
VAI = dict(
    xanh=["#16243c", "#243c60", "#3a5c88", "#6088b4"],
    luc=["#142c24", "#20483a", "#347058", "#5c9c7c"],
    do=["#3a0e14", "#6a1a20", "#a42c2c", "#d85444"],
    nau=["#2a1a14", "#48301f", "#6e4c30", "#9a7048"],
    xam=["#24283a", "#3c4256", "#5e667a", "#8c94a6"],
    trang=["#6a7088", "#9ea6b8", "#d4d8e0", "#fcfcf8"],
    tim=["#24143c", "#3e2464", "#643c94", "#9468c4"],
    vang=["#5a3410", "#93591a", "#cc8c2c", "#f4c860"],
    den=["#0e0e18", "#1c1c2c", "#2e3044", "#4a4e66"],
    cam=["#54200e", "#8c3c18", "#c86428", "#f09850"],
    hong=["#5a2440", "#94405e", "#cc6c84", "#f4a8b0"],
    lam=["#0e3444", "#1a566a", "#2c8494", "#60b8be"],
    cat=["#54402a", "#8a6c48", "#bc9c6c", "#e4cc9c"],
    reu=["#2a3018", "#465028", "#6c7a3c", "#9cac60"],
)
VANG = ["#5a3410", "#a46c1c", "#e4a838", "#fce890"]
MUC = np.array([26, 18, 30, 255], float)


class Ve:
    def __init__(s):
        s.a = np.zeros((H, W, 4))

    def to(s, m, mau, t):
        """Tô vùng m bằng dải màu, t là độ sáng 0 tới 1."""
        C = np.array([hx(c) for c in mau])
        i = np.clip((np.broadcast_to(np.asarray(t, float), (H, W)) * len(C)).astype(int), 0, len(C) - 1)
        s.a[m, :3] = C[i][m]
        s.a[m, 3] = 255

    def pha(s, m, mau, k):
        m = m & (s.a[..., 3] > 0)
        s.a[m, :3] = s.a[m, :3] * (1 - k) + hx(mau) * k

    def cham(s, x, y, mau):
        x, y = math.floor(x + 0.5), math.floor(y + 0.5)  # round() của Python làm tròn về số chẵn, mắt sẽ lệch cột
        if 0 <= x < W and 0 <= y < H:
            s.a[y, x, :3] = hx(mau) if isinstance(mau, str) else mau
            s.a[y, x, 3] = 255

    def net(s, pts, mau, r=0.5):
        """Nét mảnh qua các điểm."""
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
            for i in range(n + 1):
                x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
                if r <= 0.5:
                    s.cham(x, y, mau)
                else:
                    m = np.hypot(xx - x, yy - y) <= r
                    s.a[m, :3] = hx(mau) if isinstance(mau, str) else mau
                    s.a[m, 3] = 255

    def tem(s, x, y, hang, mau, lat=False):
        for j, h in enumerate(hang):
            for i, c in enumerate(h[::-1] if lat else h):
                if c in mau:
                    s.cham(x + i, y + j, mau[c])

    def vien(s, m0=None):
        """Viền tối quanh hình."""
        m = s.a[..., 3] > 0
        n = np.zeros_like(m)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n |= np.roll(np.roll(m, dx, 1), dy, 0)
        n &= ~m
        n[0, :] = n[:, 0] = n[:, -1] = False
        s.a[n] = MUC


def bau(x, y, rx, ry):
    return np.hypot((xx - x) / rx, (yy - y) / ry) < 1


def da_giac(pts):
    im = Image.new("L", (W * 4, H * 4))
    ImageDraw.Draw(im).polygon([(x * 4, y * 4) for x, y in pts], fill=255)
    return np.asarray(im.resize((W, H), Image.BOX)) > 127


def toi(mau, k):
    return hx(mau) * k


def sang_nghieng(x, y, rx, ry, nen=0.62):
    """Sáng của khối tròn: trên trái sáng, dưới phải tối."""
    return nen - (xx - x) / rx * 0.24 - (yy - y) / ry * 0.22


# ================================================================ mặt
def mat_mask(q):
    r, tren, duoi, ham = q["rong"], 11.5, q["cam"], q["ham"]
    y0 = 25
    v = np.where(yy < y0, (yy - y0) / tren, (yy - y0) / duoi)
    w = np.where(v < 0, np.sqrt(np.clip(1 - v**2, 0, 1)), np.clip(1 - np.clip(v, 0, 1) ** q.get("cong", 2.4) * (1 - ham), 0, 1) * np.sqrt(np.clip(1 - np.clip(v, 0, 1) ** 9, 0, 1)))
    return (np.abs(xx - CX + 0.5) < r * w) & (np.abs(v) <= 1)


MAT = dict(
    to=[".LLLL.", "LLHIIL", "LWIIIW", ".WIJJ.", "..SS.."],
    thuong=[".LLLL.", "LWHIWL", ".WIJW.", "..SS.."],
    hep=["LLLLL.", ".WIIWL", "..SSS."],
    cuoi=["..LL..", ".L..L.", "L....L"],
    nham=["......", "L...L.", ".LLL.."],
    gia=["......", "LLLLL.", ".WIIW.", "..SSS."],
    sac=["LL....", ".LLLL.", "..IIWL", "..SS.."],
    lim=["......", "LLLLLL", ".SIIS."],
)


def ve_mat(v, q):
    D = DA[q["da"]]
    m = mat_mask(q)
    # cổ
    co = (np.abs(xx - CX + 0.5) < (5.2 if q["nu"] or q["tre"] else 6.6)) & (yy > 30) & (yy < 47)
    v.to(co, D, 0.44 - (xx - CX) * 0.012 - np.clip((41 - yy) / 12, 0, 1) * 0.28)
    # tai
    for s in (-1, 1):
        t = bau(CX - 0.5 + s * (q["rong"] + 0.4), 28, 2.4, 3.8)
        v.to(t, D, 0.52 - s * 0.10)
        v.cham(CX - 0.5 + s * (q["rong"] + 0.6), 28, D[1])
    v.to(m, D, sang_nghieng(CX, 25, q["rong"], 13, 0.78))
    # má hồng, bóng dưới gò má phải, dưới môi
    for s in (-1, 1):
        v.pha(bau(CX - 0.5 + s * 6.2, 31.5, 3.2, 2.0) & m, "#e8685c", 0.22 if q["nu"] or q["tre"] else 0.12)
    v.pha(m & (xx > CX + q["rong"] * 0.62), D[1], 0.35)
    v.pha(m & (yy > 25 + q["cam"] - 2.2), D[1], 0.30)
    # mắt
    mau_mat = q["mat_mau"]
    B = dict(L="#1c1220", W="#fbf4ea", I=toi(mau_mat, 0.62), J=mau_mat, H="#ffffff", S=D[1])
    h = MAT[q["mat"]]
    y0 = 27 - (len(h) > 4) + (q["mat"] in ("cuoi", "nham", "lim")) * 0
    x = q.get("cach", 2)
    v.tem(CX - 1 - x - 5, y0, h, B)
    v.tem(CX + x, y0, h, B, True)
    # lông mày
    cm = TOC[q["toc"]][1] if q["toc"] != "bac" else TOC["bac"][1]
    y1 = y0 - (3 if q["mat"] in ("to", "sac") else 3)
    for s in (-1, 1):
        ngoai, trong = CX - 0.5 + s * (x + 5.5), CX - 0.5 + s * (x + 1.5)
        k = q["may"]
        if k == "thanh":
            v.net([(ngoai, y1 + 1), ((ngoai + trong) / 2, y1), (trong, y1 + 0.6)], cm)
        elif k == "dam":
            v.net([(ngoai, y1 + 1), ((ngoai + trong) / 2, y1), (trong, y1 + 1)], cm)
            v.net([(ngoai - s, y1), (trong, y1)], cm)
        elif k == "xech":
            v.net([(ngoai, y1 - 1), (trong, y1 + 1.4)], cm)
            v.net([(ngoai - s, y1), (trong, y1 + 2)], cm)
        elif k == "buon":
            v.net([(ngoai, y1 + 2), (trong, y1)], cm)
        elif k == "bac":
            v.net([(trong, y1), (ngoai, y1 + 1), (ngoai + s, y1 + 4)], "#ffffff")
            v.net([(trong, y1 + 1), (ngoai, y1 + 2)], TOC["bac"][1])
    # mũi
    ym = 32 + (q["cam"] > 14.5)
    r = 1.6 if q["nu"] or q["tre"] else 2.4 if q.get("mui") != "to" else 3.4
    if r > 2:
        v.net([(CX + 1, 28.5), (CX + 1, ym - 1)], D[2])
    v.net([(CX - 0.5 - r + 1, ym), (CX - 0.5 + r, ym)], D[1])
    v.cham(CX - 1, ym - 1, D[4])
    if r > 3:
        v.cham(CX - 0.5 - r, ym - 1, D[1]); v.cham(CX - 0.5 + r + 0.6, ym - 1, D[1])
    # miệng
    yb, k = ym + 3.4, q["mieng"]
    moi = "#c2453f" if q["nu"] else hx(D[0]) * 0.9 + 14
    if k == "cuoi":
        v.net([(CX - 3.5, yb - 1), (CX - 2, yb), (CX + 1, yb), (CX + 2.6, yb - 1)], moi)
        if q["nu"]:
            v.net([(CX - 1.6, yb + 1), (CX + 0.6, yb + 1)], "#e8786c")
    elif k == "ngang":
        v.net([(CX - 2.6, yb), (CX + 1.8, yb)], moi)
    elif k == "mim":
        v.net([(CX - 1.6, yb), (CX + 0.8, yb)], moi)
        if q["nu"]:
            v.cham(CX - 1, yb + 1, "#e8786c"); v.cham(CX, yb + 1, "#e8786c")
    elif k == "to":
        g = bau(CX - 0.5, yb + 0.4, 4.2, 2.6) & (yy >= yb - 1)
        v.to(g, ["#5a1018", "#7c1c22"], 0.6)
        v.net([(CX - 3, yb - 1), (CX + 2, yb - 1)], "#fff8ee")
        v.net([(CX - 1.6, yb + 2), (CX + 0.8, yb + 2)], "#d8605c")
    elif k == "meo":
        v.net([(CX - 2.6, yb), (CX + 1, yb), (CX + 2.6, yb - 1)], moi)
    elif k == "buon":
        v.net([(CX - 2.8, yb + 0.8), (CX - 1.4, yb), (CX + 0.8, yb), (CX + 2.2, yb + 0.8)], moi)
    v.pha(bau(CX - 0.5, yb + 2.4, 2.4, 0.9) & m, D[1], 0.35 if k != "to" else 0)
    # nếp nhăn
    if q["tuoi"] >= 2:
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 4.2, ym), (CX - 0.5 + s * 5.4, ym + 3)], D[1])
    if q["tuoi"] >= 3:
        v.net([(CX - 5, 18), (CX + 3, 18)], D[1])
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 9, 28), (CX - 0.5 + s * 10, 29)], D[1])
            v.net([(CX - 0.5 + s * 4, 31), (CX - 0.5 + s * 7, 31.4)], D[1])
    return m, yb


# ================================================================ tóc
def soi(k=0.55):
    """Vệt tóc: sáng tối theo sợi dọc."""
    return np.sin(xx * 1.25 + yy * 0.12) * 0.10 + np.sin(xx * 0.55 + 1) * 0.08


def toc_sau(v, q):
    T, k = TOC[q["toc"]], q["kieu"]
    t = 0.40 - (xx - CX) / 60 + soi()
    if k in ("xoa", "nua_xoa", "xoa_nu"):
        r = 14.5 if k != "xoa_nu" else 15.5
        m = bau(CX - 0.5, 21, r, 15) | ((np.abs(xx - CX + 0.5) < r - 0.5 + np.sin(yy * 0.3) * 0.8) & (yy > 21) & (yy < 50))
        v.to(m, T, t - 0.12)
    elif k == "duoi_ngua":
        m = da_giac([(33, 6), (43, 9), (47, 22), (45, 38), (41, 44), (40, 30), (37, 18)])
        v.to(m, T, t)
    elif k == "bim":
        for s in (-1, 1):
            for i in range(7):
                v.to(bau(CX - 0.5 + s * (12.5 + math.sin(i) * 0.6), 30 + i * 3.2, 2.7, 2.5), T, 0.62 - (i % 2) * 0.2 - s * 0.05)
            v.net([(CX - 0.5 + s * 11, 49), (CX - 0.5 + s * 14, 49)], q.get("day", "#d8483c"), 1)
    elif k in ("bui_thap",):
        v.to(bau(CX + 8, 35, 5.5, 5), T, t)


def toc_truoc(v, q, m):
    T, k = TOC[q["toc"]], q["kieu"]
    if k == "troc":
        v.pha(bau(CX - 5, 17, 4, 2.4), "#ffffff", 0.35)
        return
    t = 0.50 - (xx - CX) / 46 - (yy - 14) / 60 + soi()
    dau = bau(CX - 0.5, 22, q["rong"] + 2.2, 14.5)
    # chân tóc: hoi là hói trước, tre là mái che trán
    tran = q.get("tran", 19)
    if q.get("mai"):
        duong = tran + 3.2 + np.abs(np.sin((xx - CX) * 0.62)) * 2.0
    elif q.get("re"):
        duong = tran - 1 + np.abs(xx - CX + 0.5) * 0.42
    else:
        duong = tran - 2.2 + ((xx - CX + 0.5) / 9.0) ** 2 * 3.4
    mm = dau & (yy < duong)
    ben = dau & (np.abs(xx - CX + 0.5) > q["rong"] - 1.4) & (yy < q.get("mai_ben", 30))
    v.to(mm | ben, T, t)
    # bóng tóc đổ lên trán
    v.pha(m & (yy >= duong) & (yy < duong + 1.6) & ~ben, DA[q["da"]][1], 0.42)
    # vệt sáng trên tóc
    v.pha((mm) & bau(CX - 6, 13.5, 6, 2.0), T[3], 0.55)
    if q.get("re"):
        v.net([(CX - 0.5, 9), (CX - 0.5, tran - 1)], T[0])
    if k in ("bui", "nua_xoa"):
        v.to(bau(CX - 0.5, 5.4, 5.2, 4.6), T, 0.55 - (xx - CX) / 22 - (yy - 5) / 18)
        v.net([(CX - 4.5, 9.6), (CX + 3.5, 9.6)], q.get("day", "#a83228"), 0.9)
    elif k == "hai_bui":
        for s in (-1, 1):
            v.to(bau(CX - 0.5 + s * 11.5, 8.5, 5.4, 5.2), T, 0.56 - (xx - CX - s * 11.5) / 20 - (yy - 8) / 20)
            v.net([(CX - 0.5 + s * 7.4, 12), (CX - 0.5 + s * 11, 14.4)], q.get("day", "#d8483c"), 1)
    elif k in ("bui_cao", "xoa_nu"):
        v.to(bau(CX - 0.5, 6.2, 8.2, 5.6), T, 0.56 - (xx - CX) / 30 - (yy - 5) / 20 + soi())
        v.to(bau(CX - 5, 4.4, 4.4, 3.4) | bau(CX + 4.5, 4.4, 4.4, 3.4), T, 0.62 - (xx - CX) / 40 - (yy - 4) / 16)
        v.net([(CX - 7, 10.4), (CX + 6, 10.4)], T[0])
    elif k == "bui_thap":
        v.net([(CX + 9, 30), (CX + 15, 40)], VANG[2])
        v.cham(CX + 9, 29, q.get("day", "#e8505c")); v.cham(CX + 8, 29, q.get("day", "#e8505c"))
    elif k == "duoi_ngua":
        v.to(bau(CX + 7, 7.4, 4.6, 3.8), T, 0.6 - (yy - 6) / 14)
        v.net([(CX + 6, 9.6), (CX + 10, 7.4)], q.get("day", "#d8483c"), 1)
    elif k == "ngan":
        for i, (x, y) in enumerate(((-9, 9), (-4, 6), (1, 5), (6, 7), (10, 11))):
            v.to(da_giac([(CX + x - 3, y + 6), (CX + x + (1 if i > 2 else -1), y - 2), (CX + x + 3, y + 6)]), T, 0.6 - i * 0.06)
    elif k == "chom":
        v.to(bau(CX - 0.5, 7, 3.2, 4.4), T, 0.55)
        v.net([(CX - 2.6, 9.4), (CX + 1.4, 9.4)], q.get("day", "#d8483c"), 0.9)


def rau(v, q, yb):
    k = q.get("rau")
    if not k:
        return
    T = TOC[q["toc"]]
    t = 0.60 - (xx - CX) / 40 + np.sin(xx * 1.5) * 0.13
    if k in ("dai", "vua"):
        day = 52 if k == "dai" else 46
        m = (yy > yb - 0.6) & (yy < day) & (np.abs(xx - CX + 0.5) < 8.6 * np.clip(1 - np.clip((yy - yb) / (day - yb + 0.1), 0, 1) ** 1.8, 0, 1) ** 0.7 + 0.6)
        m &= ~(bau(CX - 0.5, yb + 0.2, 2.8, 1.1))
        v.to(m, T, t)
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 1.4, yb - 1.4), (CX - 0.5 + s * 4.4, yb - 0.6), (CX - 0.5 + s * 6.4, yb + 3)], T[3], 0.9)
            v.net([(CX - 0.5 + s * 9.2, 29), (CX - 0.5 + s * 8.4, yb + 1)], T[2], 0.9)
    elif k == "quai_non":
        m = mat_mask({**q, "rong": q["rong"] + 0.8, "cam": q["cam"] + 2.2}) & (yy > 30.5) & ((yy > yb - 1.6) | (np.abs(xx - CX + 0.5) > q["rong"] - 2.4 + (yb - yy) * 0.12))
        m &= ~bau(CX - 0.5, yb + 0.2, 3.0, 1.3)
        v.to(m, T, t - 0.05 + np.cos(yy * 1.7 + xx * 0.7) * 0.10)
    elif k == "de":
        v.to(da_giac([(CX - 3.4, yb + 2), (CX + 2.4, yb + 2), (CX + 1, yb + 9), (CX - 0.5, yb + 11), (CX - 2, yb + 9)]), T, t)
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 1.2, yb - 1.6), (CX - 0.5 + s * 4.4, yb - 0.4)], T[1])
    elif k == "ria":
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 0.6, yb - 1.6), (CX - 0.5 + s * 3.4, yb - 1.8), (CX - 0.5 + s * 5.4, yb - 2.8)], T[1], 0.9)
    elif k == "ria_dai":
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 0.8, yb - 1.6), (CX - 0.5 + s * 4, yb - 0.8), (CX - 0.5 + s * 5.4, yb + 5), (CX - 0.5 + s * 5, yb + 9)], T[2])
    elif k == "lun_phun":
        for i in range(26):
            x, y = CX - 7 + (i * 5) % 14, yb - 1 + (i * 7) % 6
            if (i + x) % 2 and mat_mask(q)[int(y), int(x)]:
                v.pha((np.abs(xx - int(x)) < 0.5) & (np.abs(yy - int(y)) < 0.5), T[1], 0.45)


# ================================================================ áo
def ao(v, q):
    A, N = VAI[q["ao"]], q.get("vien", "#e8dcc0")
    k = q.get("co_ao", "cheo")
    rong = 23.5 if not (q["tre"] or q["nu"]) else 20.5
    m = (yy > 41) & (np.abs(xx - CX + 0.5) < np.clip(6 + np.clip(yy - 41, 0, 99) ** 0.62 * (rong - 6) / 4.4, 0, rong + 1.2))
    t = 0.58 - (xx - CX) / 60 - (yy - 44) / 40 + np.sin(xx * 0.42 + yy * 0.22) * 0.09
    v.to(m, A, t)
    for s in (-1, 1):  # nếp vai
        v.net([(CX - 0.5 + s * 12, 48), (CX - 0.5 + s * 15, 53)], A[0])
    if k in ("cheo", "cheo_day"):
        trong = da_giac([(CX - 6.5, 40), (CX + 5.5, 40), (CX - 0.5, 53)])
        v.to(trong & m, ["#a8a090", "#f0e8d8"], 0.7 - (yy - 40) / 22)
        co = da_giac([(CX - 4.6, 38), (CX + 3.6, 38), (CX - 0.5, 47.5)])
        v.to(co, DA[q["da"]], 0.46 - (xx - CX) * 0.012)
        r = 1.5 if k == "cheo" else 2.3
        v.net([(CX + 6.5, 40), (CX + 1.5, 47), (CX - 5, 54)], N, r)
        v.net([(CX - 7.5, 40), (CX - 2.5, 47), (CX + 4, 54)], N, r)
        v.net([(CX - 7.5 + r + 0.9, 40.4), (CX - 2.5 + r + 0.7, 47), (CX + 4 + r, 53)], A[0])
    elif k == "tron":
        v.net([(CX - 6.5, 42), (CX - 4, 45), (CX + 3, 45), (CX + 5.5, 42)], N, 1.6)
        v.net([(CX - 0.5, 46), (CX - 0.5, 54)], A[0])
    elif k == "long":
        for i in range(15):
            a = math.pi * (0.02 + i / 14 * 0.96)
            x, y = CX - 0.5 - math.cos(a) * 14, 41.5 + math.sin(a) * 6
            v.to(bau(x, y, 4.0, 3.6), TOC[q.get("long", "bac")], 0.72 - (yy - y) / 9 - (xx - x) / 14)
    elif k == "giap":
        v.to(m & (np.abs(xx - CX + 0.5) < 10), ["#2c3448", "#4c5a74", "#7c8ca6", "#b4c0d0"], 0.6 - (xx - CX) / 40 - (yy - 44) / 30)
        for s in (-1, 1):
            b = bau(CX - 0.5 + s * 15.5, 49, 8.4, 6.2)
            v.to(b, ["#2c3448", "#4c5a74", "#7c8ca6", "#c4d0dc"], 0.62 - (xx - CX - s * 15) / 26 - (yy - 47) / 18)
            for j in (0, 3):
                v.net([(CX - 0.5 + s * 9, 49 + j), (CX - 0.5 + s * 22, 50 + j)], "#2c3448")
        v.net([(CX - 6.5, 42), (CX - 4, 45), (CX + 3, 45), (CX + 5.5, 42)], VANG[2], 1.2)
        v.to(bau(CX - 0.5, 50, 3, 3), VANG, 0.7 - (yy - 49) / 8)
    elif k == "tap_de":
        v.to(m & (np.abs(xx - CX + 0.5) < 9) & (yy > 46), ["#3a241a", "#5a3a26", "#7e5636"], 0.62 - (xx - CX) / 30)
        for s in (-1, 1):
            v.net([(CX - 0.5 + s * 8, 47), (CX - 0.5 + s * 6, 41)], "#5a3a26", 1)
        v.to(da_giac([(CX - 5.6, 40), (CX + 4.6, 40), (CX - 0.5, 46)]), DA[q["da"]], 0.42)
    elif k == "choang":
        v.to(m & (np.abs(xx - CX + 0.5) > 5 + (yy - 41) * 0.25), A, t - 0.12)
        v.net([(CX - 7, 43), (CX + 6, 43)], N, 1.4)
        v.to(bau(CX - 0.5, 43.4, 2.4, 2.4), VANG, 0.75 - (yy - 43) / 6)


# ================================================================ đồ đội, đồ cài
def doi(v, q):
    k = q.get("doi")
    if not k:
        return
    c = q.get("doi_mau")
    if k == "non":
        m = da_giac([(CX - 0.5, 0), (CX + 24, 18.5), (CX + 14, 20.4), (CX - 0.5, 21), (CX - 15, 20.4), (CX - 25, 18.5)])
        v.to(m, ["#5a3e1c", "#93692e", "#c89a4c", "#ecca7c"], 0.80 - (xx - CX + 12) / 58 - (np.sin((xx - CX) / np.maximum(yy + 3, 3) * 9) > 0.55) * 0.2)
        v.net([(CX - 24, 18.6), (CX - 14, 20.6), (CX + 13, 20.6), (CX + 23, 18.6)], "#4a3216")
        v.pha((yy > 20) & (yy < 24) & mat_mask(q), DA[q["da"]][0], 0.42)
    elif k == "khan":
        C = VAI[c or "do"]
        m = bau(CX - 0.5, 20, q["rong"] + 2.6, 14) & (yy < 19.5) & (yy > 11)
        v.to(m, C, 0.62 - (xx - CX) / 40 - (yy - 14) / 30)
        v.net([(CX - 12, 19), (CX + 11, 19)], C[0])
        v.to(da_giac([(CX + 10, 16), (CX + 19, 13), (CX + 17, 18), (CX + 20, 22), (CX + 11, 19)]), C, 0.4)
    elif k == "khan_xep":
        C = VAI[c or "trang"]
        m = bau(CX - 0.5, 12, 14.5, 9.2)
        v.to(m, C, 0.70 - (xx - CX) / 44 - (yy - 9) / 26 - (np.sin(yy * 1.1 + (xx - CX) * 0.42) > 0.55) * 0.22)
        v.net([(CX - 13, 17), (CX - 4, 20), (CX + 8, 18.5), (CX + 13, 15)], C[0])
        v.to(bau(CX - 0.5, 14.5, 2.4, 2.8), ["#7c1420", "#d83848", "#ffb0b0"], 0.7 - (yy - 14) / 6)
    elif k == "mu_quan":
        C = VAI[c or "den"]
        v.to((np.abs(xx - CX + 0.5) < 11.6) & (yy > 9) & (yy < 18.6), C, 0.52 - (xx - CX) / 50 - (yy - 12) / 40)
        v.to((np.abs(xx - CX + 0.5) < 8.6) & (yy > 0.5) & (yy < 10), C, 0.60 - (xx - CX) / 40 - (yy - 4) / 40)
        for s in (-1, 1):
            v.to(da_giac([(CX - 0.5 + s * 11, 13), (CX - 0.5 + s * 24, 10.4), (CX - 0.5 + s * 25, 14.6), (CX - 0.5 + s * 11, 16.4)]), C, 0.5)
        v.net([(CX - 11.5, 18), (CX + 10.5, 18)], VANG[2])
        v.to(bau(CX - 0.5, 12.6, 2.6, 2.6), VANG, 0.75 - (yy - 12) / 7)
    elif k == "trum":
        C = VAI[c or "tim"]
        m = bau(CX - 0.5, 24, 19, 24) & ~(bau(CX - 0.5, 27, q["rong"] + 1.2, 14.5) & (yy > 13)) & (yy < 50)
        v.to(m, C, 0.48 - (xx - CX) / 46 - (yy - 14) / 60 + np.sin(xx * 0.5) * 0.06)
        v.pha(mat_mask(q) & (yy < 25), "#1a1028", 0.42)
        v.net([(CX - 11, 15), (CX - 6, 12), (CX - 0.5, 11), (CX + 5, 12), (CX + 10, 15)], C[3])
    elif k == "khan_trum":
        C = VAI[c or "nau"]
        m = bau(CX - 0.5, 23, 15.4, 18) & ~(bau(CX - 0.5, 28, q["rong"] + 0.4, 14.5) & (yy > 16)) & (yy < 44)
        v.to(m, C, 0.62 - (xx - CX) / 40 - (yy - 14) / 50)
        v.net([(CX - 9, 18), (CX - 4, 15.4), (CX + 3, 15.4), (CX + 8, 18)], C[0])
    elif k == "mu_long":
        C = VAI[c or "nau"]
        v.to(bau(CX - 0.5, 9, 13, 9), C, 0.6 - (xx - CX) / 40 - (yy - 8) / 30)
        for i in range(11):
            x = CX - 14 + i * 2.75
            v.to(bau(x, 15.5 - abs(i - 5) * 0.12, 2.9, 3.6), TOC[q.get("long", "bac")], 0.74 - (yy - 15) / 8 - (xx - CX) / 80)
    elif k == "mu_linh":
        C = ["#2c3448", "#4c5a74", "#7c8ca6", "#c4d0dc"]
        v.to(bau(CX - 0.5, 15, 13.4, 13.5) & (yy < 18.6), C, 0.66 - (xx - CX) / 36 - (yy - 8) / 30)
        for s in (-1, 1):
            v.to(da_giac([(CX - 0.5 + s * 9.6, 17), (CX - 0.5 + s * 13.6, 16), (CX - 0.5 + s * 13.4, 32), (CX - 0.5 + s * 10, 33)]), C, 0.45 - s * 0.08)
        v.net([(CX - 13, 18), (CX + 12, 18)], VANG[2], 0.9)
        v.to(da_giac([(CX - 2.6, 3), (CX + 1.6, 3), (CX - 0.5, 14)]), VANG, 0.7)
        v.to(da_giac([(CX - 1.6, 3), (CX + 0.6, 3), (CX + 5, -4), (CX - 2, -4)]), VAI["do"], 0.7)
    elif k == "quan":
        v.to((np.abs(xx - CX + 0.5) < 4.6) & (yy > 5) & (yy < 11), VANG, 0.72 - (xx - CX) / 16 - (yy - 7) / 20)
        v.net([(CX - 9, 8), (CX + 8, 8)], VANG[2])
        v.cham(CX - 0.5, 8, "#48c0a8"); v.cham(CX - 1, 7, "#a0f0dc")
    elif k == "mien":
        for i in range(-3, 4):
            v.to(da_giac([(CX - 0.5 + i * 3 - 1.5, 11), (CX - 0.5 + i * 3, 3.6 + abs(i) * 1.3), (CX - 0.5 + i * 3 + 1.5, 11)]), VANG, 0.75 - i * 0.05)
        v.net([(CX - 11, 11.6), (CX + 10, 11.6)], VANG[1], 1)
        v.to(bau(CX - 0.5, 9.6, 1.8, 2), ["#7c1420", "#e84858"], 0.7)


def cai(v, q, yb):
    for k in q.get("them", ()):
        if k == "tram":
            v.net([(CX - 14, 12), (CX - 5, 7)], VANG[2]); v.cham(CX - 14, 13, "#e8505c"); v.cham(CX - 15, 14, VANG[3]); v.cham(CX - 15, 16, VANG[2])
        elif k == "hoa":
            for i in range(5):
                a = i * 1.257
                v.cham(CX - 10 + math.cos(a) * 1.8, 12 + math.sin(a) * 1.8, "#ff9ac0"); v.cham(CX - 10 + math.cos(a) * 1, 12 + math.sin(a) * 1, "#ffc8dc")
            v.cham(CX - 10, 12, "#ffe27a")
        elif k == "bong_tai":
            for s in (-1, 1):
                v.cham(CX - 0.5 + s * (q["rong"] + 1), 33, VANG[3]); v.cham(CX - 0.5 + s * (q["rong"] + 1), 34, q.get("ngoc", "#48c0a8")); v.cham(CX - 0.5 + s * (q["rong"] + 1), 35, q.get("ngoc", "#48c0a8"))
        elif k == "seo":
            v.net([(CX + 4, 23), (CX + 7, 32)], "#c4705c"); v.cham(CX + 7, 27, "#f0b8a0")
        elif k == "kinh":
            for s in (-1, 1):
                x = CX - 0.5 + s * 5.6
                for a in np.linspace(0, 6.28, 26):
                    v.cham(x + math.cos(a) * 4, 28.5 + math.sin(a) * 3.6, "#4a3a2c")
                v.cham(x - 2, 26.6, "#ffffff")
            v.net([(CX - 1.4, 28), (CX + 0.4, 28)], "#4a3a2c")
        elif k == "but":
            v.net([(CX + 8, 17), (CX + 19, 9)], "#8a5a30", 0.9); v.net([(CX + 6, 18.4), (CX + 8, 17)], "#1c1220", 1)
        elif k == "bit_mat":
            v.net([(CX - 13, 18), (CX + 12, 26)], "#1c1220"); v.to(bau(CX + 5, 28, 4.2, 3.6), ["#1c1220", "#3a2c40"], 0.6 - (yy - 27) / 9)
        elif k == "tan_nhang":
            for x, y in ((-7, 31), (-5, 32), (-8, 33), (4, 31), (6, 32), (3, 33)):
                v.pha((np.abs(xx - CX - x) < 0.5) & (np.abs(yy - y) < 0.5), "#a0583c", 0.7)
        elif k == "khan_co":
            C = VAI[q.get("khan_mau", "do")]
            v.to(bau(CX - 0.5, 43, 10.5, 4.6), C, 0.66 - (xx - CX) / 34 - (yy - 42) / 14)
            v.to(da_giac([(CX + 4, 45), (CX + 11, 45), (CX + 9, 54), (CX + 5, 54)]), C, 0.45)
        elif k == "bui_than":
            for x, y in ((-6, 33), (-5, 33), (5, 24), (6, 24), (6, 25)):
                v.pha((np.abs(xx - CX - x) < 0.5) & (np.abs(yy - y) < 0.5), "#2a2020", 0.5)
        elif k == "dan_tran":
            v.net([(CX - 0.5, 20), (CX - 0.5, 22.4)], q.get("ngoc", "#d8384c")); v.cham(CX - 0.5, 19, "#ffb0a0")
        elif k == "tau":
            v.net([(CX + 2, yb), (CX + 12, yb + 3)], "#6a4428", 0.9); v.to(bau(CX + 13, yb + 1.6, 2.2, 2.4), ["#4a2c1a", "#8a5a30"], 0.6)
            v.cham(CX + 13, yb - 3, "#d8d4cc"); v.cham(CX + 14, yb - 5, "#d8d4cc")
        elif k == "khan_dau_ho":
            v.net([(CX - 12, 17), (CX - 4, 14.4), (CX + 3, 14.4), (CX + 11, 17)], q.get("day", "#a83228"), 1)
        elif k == "mang":  # khăn che nửa mặt
            m = (bau(CX - 0.5, 35.5, q["rong"] + 1.2, 9.5) & (yy > 30)) | (da_giac([(CX - 9, 36), (CX + 8, 36), (CX - 0.5, 49)]))
            v.to(m, VAI["tim"], 0.62 - (xx - CX) / 34 - (yy - 36) / 40 + np.sin((xx - CX) * 0.5 + yy * 0.5) * 0.08)
            v.net([(CX - 10, 31), (CX - 4, 32.4), (CX + 3, 32.4), (CX + 9, 31)], VAI["tim"][3])
        elif k == "luoi":
            v.to(bau(CX + 1, yb + 1.4, 1.4, 1.4), ["#c84a50", "#f08088"], 0.6)
        elif k == "mo_hoi":
            v.cham(CX + 11, 21, "#a8dcf8"); v.cham(CX + 11, 22, "#e8f8ff")


GOC = dict(da="sang", toc="den", kieu="bui", mat="thuong", may="thanh", mieng="ngang", mat_mau="#6a4a34", ao="xanh", tuoi=1, nu=False, tre=False, rong=10.0, cam=14.0, ham=0.52)


def ve_nguoi(**o):
    q = {**GOC, **o}
    if q["tre"]:
        q = {**q, "rong": o.get("rong", 10.6), "cam": o.get("cam", 12.4), "ham": o.get("ham", 0.5), "mat": o.get("mat", "to")}
    elif q["nu"]:
        q = {**q, "rong": o.get("rong", 9.4), "cam": o.get("cam", 13.6), "ham": o.get("ham", 0.34), "cong": 2.0}
    v = Ve()
    toc_sau(v, q)
    ao(v, q)
    m, yb = ve_mat(v, q)
    toc_truoc(v, q, m)
    rau(v, q, yb)
    doi(v, q)
    cai(v, q, yb)
    v.vien()
    return Image.fromarray(np.clip(v.a, 0, 255).astype("uint8"), "RGBA")


# ================================================================ từng người: tính cách đọc được trên mặt, áo mũ theo đúng hình đứng ngoài bản đồ
O = dict
GIA = O(tuoi=3, toc="bac", may="bac", mat="gia")
REN = O(da="ngam", ao="nau", co_ao="tap_de", doi="khan", doi_mau="do", kieu="bui", may="dam", rong=11.0, ham=0.62, mui="to", tuoi=2)
CHU_QUAY = O(da="hong", ao="vang", vien="#fcf0c8", doi="mu_quan", kieu="ngan", rong=11.2, ham=0.66, mat="cuoi", mieng="cuoi", tuoi=2)
QUAN = O(ao="do", vien="#f4c860", doi="mu_quan", kieu="ngan", tuoi=2)
CO_NUONG = O(nu=True, da="hong", kieu="bui_cao", mat="to", mieng="mim")
NGUOI = {
    # ---- Băng Tuyết
    "hanbatung": O(**GIA, da="hong", kieu="bui", rau="dai", mieng="ngang", ao="nau", co_ao="long", long="xam", mat_mau="#5a6c84"),
    "thachdainguu": {**REN, "toc": "nau", "mieng": "to", "mat": "thuong", "rau": "ria", "rong": 11.6},
    "bachtocam": {**CO_NUONG, "da": "sang", "ao": "trang", "vien": "#5c9c7c", "may": "buon", "them": ("hoa",), "mat_mau": "#4a7c64"},
    "tieutuyet": O(tre=True, nu=True, da="hong", toc="nau", kieu="hai_bui", mai=True, mieng="cuoi", ao="cam", vien="#fcfcf8", co_ao="tron", mat_mau="#8a5230"),
    "tomacthu": O(da="sang", toc="xam", kieu="bui", tuoi=2, rau="ria", mat="hep", ao="xam", vien="#d4d8e0", them=("but",), mat_mau="#4c5870"),
    "thienvanbao": {**CHU_QUAY, "rau": "ria_dai", "toc": "den", "rong": 12.0, "ham": 0.74},
    "tieuve": O(da="sang", kieu="bui", mat="hep", may="xech", ao="xanh", co_ao="giap", doi="mu_linh", mat_mau="#4c6c94"),
    "hannguyet": O(nu=True, da="tai", toc="den", kieu="xoa_nu", mat="hep", may="thanh", mieng="ngang", ao="trang", co_ao="long", doi="mien", them=("bong_tai", "dan_tran"), ngoc="#68b8f0", mat_mau="#4c90c4"),
    "thietvosuong": {**REN, "da": "sang", "toc": "xam", "mat": "lim", "mieng": "ngang", "rau": "quai_non", "doi_mau": "xanh", "ao": "xanh"},
    "tongiaosinh": O(da="tai", toc="xam", kieu="bui", tuoi=2, mat="thuong", ao="xam", vien="#fcfcf8", co_ao="cheo_day", rau="de", them=("kinh",)),
    "kimtamthap": {**CHU_QUAY, "da": "sang", "rong": 9.8, "ham": 0.46, "mat": "hep", "mieng": "meo", "rau": "ria", "tuoi": 1},
    "lacbattuyet": O(da="hong", toc="nau", kieu="bui", tuoi=2, mat="to", may="dam", mieng="to", ao="xam", vien="#d4d8e0", rau="de", doi="mu_long", doi_mau="nau", long="nau"),
    "hanchieudung": {**CO_NUONG, "da": "tai", "ao": "lam", "vien": "#d4f0f4", "mat": "thuong", "mieng": "cuoi", "them": ("tram", "bong_tai"), "ngoc": "#8ad8f8", "mat_mau": "#3c7890"},
    # ---- U Nguyên
    "macba": O(**{**GIA, "mat": "nham"}, nu=True, da="hong", kieu="bui", mieng="cuoi", ao="nau", vien="#bc9c6c", rong=10.4, ham=0.5, doi="khan_trum", doi_mau="xam"),
    "lucthanh": O(tre=True, da="ngam", toc="den", kieu="bui", mai=True, mat="to", may="xech", mieng="cuoi", ao="luc", vien="#c89a4c", them=("khan_dau_ho",), rong=10.0, cam=13.4, day="#c84a30"),
    "chumocson": {**REN, "da": "nau", "toc": "den", "mat": "lim", "mieng": "ngang", "rau": "quai_non", "doi_mau": "reu"},
    "lieuthuhien": O(da="sang", toc="den", kieu="nua_xoa", re=True, mat="to", may="buon", mieng="mim", ao="luc", vien="#e4ecd0", them=("kinh", "mo_hoi"), mat_mau="#4a6c50"),
    "thientieubao": {**CHU_QUAY, "tuoi": 1, "tre": True, "mat": "to", "mieng": "to", "rong": 11.4, "ham": 0.64, "them": ("tan_nhang",)},
    "vanco": {**CO_NUONG, "da": "ngam", "ao": "luc", "vien": "#fcfcf8", "mat": "sac", "may": "dam", "mieng": "ngang", "kieu": "bui_thap", "them": ("hoa",), "mat_mau": "#6a4a2c"},
    "dautu": O(tre=True, da="ngam", toc="nau", kieu="ngan", mai=True, mieng="to", ao="cat", vien="#8a6c48", co_ao="tron", them=("bui_than", "tan_nhang"), may="xech"),
    "vantukinh": O(da="sang", toc="nau", kieu="bui", mat="to", may="dam", mieng="mim", ao="reu", vien="#e4cc9c", them=("kinh", "but"), rong=9.4, ham=0.42),
    "dalan": O(nu=True, da="sang", toc="den", kieu="xoa_nu", mat="sac", may="thanh", mieng="cuoi", ao="tim", vien="#f4c860", doi="mien", them=("dan_tran", "bong_tai"), ngoc="#c078f0", mat_mau="#8c4cc4"),
    "mocthiettam": {**REN, "da": "ngam", "toc": "xam", "mat": "cuoi", "mieng": "cuoi", "rau": "vua", "doi_mau": "luc", "ao": "reu"},
    "vohuthu": O(**GIA, da="tai", kieu="nua_xoa", rau="vua", mieng="mim", ao="tim", vien="#d4c0f0", mat_mau="#6c5890"),
    "thienkhaibinh": {**CHU_QUAY, "da": "tai", "rau": "de", "mat": "nham", "rong": 10.6},
    "dangda": O(da="ngam", toc="xam", kieu="ngan", tuoi=2, mat="hep", may="buon", mieng="mim", ao="tim", vien="#f4c860", doi="non", rau="lun_phun", mat_mau="#c8902c"),
    "mocdankhach": O(da="nau", toc="den", kieu="ngan", tuoi=1, mat="sac", may="thanh", mieng="meo", ao="luc", co_ao="long", long="nau", doi="non", mat_mau="#7ca030"),
    # ---- Hoang Sa
    "sathuaan": {**QUAN, "da": "hong", "toc": "den", "mat": "cuoi", "mieng": "cuoi", "rau": "ria_dai", "rong": 11.4, "ham": 0.66, "them": ("mo_hoi",)},
    "dolaocan": O(da="nau", toc="xam", kieu="ngan", tuoi=3, mat="cuoi", may="dam", mieng="cuoi", ao="cat", vien="#8a6c48", doi="non", rau="lun_phun"),
    "nguyetvan": O(nu=True, da="hong", toc="den", kieu="xoa_nu", mat="nham", may="buon", mieng="mim", ao="hong", vien="#fcfcf8", them=("tram", "bong_tai"), ngoc="#f4c860"),
    "matamlo": O(da="ngam", toc="nau", kieu="bui", tuoi=2, mat="to", may="dam", mieng="to", ao="cat", vien="#a42c2c", rau="ria_dai", doi="khan_xep", doi_mau="cam"),
    "thietsahung": {**REN, "da": "nau", "toc": "den", "mieng": "to", "mat": "to", "may": "xech", "rau": "quai_non", "rong": 12.0, "ham": 0.72},
    "ninhba": O(**{**GIA, "mat": "cuoi"}, nu=True, da="nau", kieu="bui", mieng="cuoi", ao="cam", vien="#f4c860", rong=10.2, ham=0.46, doi="khan_trum", doi_mau="cat"),
    "xichbachthien": {**QUAN, "da": "nau", "toc": "hung", "mat": "sac", "may": "xech", "mieng": "to", "rau": "quai_non", "doi": "mien", "kieu": "bui", "rong": 11.2, "ham": 0.64, "mat_mau": "#e09030"},
    "hoalo": {**REN, "tuoi": 3, "toc": "bac", "da": "nau", "may": "", "mieng": "to", "mat": "thuong", "rau": "vua", "them": ("bui_than",)},
    "cattuong": {**CO_NUONG, "da": "ngam", "toc": "nau", "ao": "cat", "vien": "#cc6c84", "mat": "to", "mieng": "cuoi", "kieu": "bim", "them": ("dan_tran",), "ngoc": "#2c8494", "day": "#2c8494", "mat_mau": "#7c5428"},
    "thienkimsa": O(nu=True, da="ngam", toc="hung", kieu="bui_cao", mat="sac", may="thanh", mieng="cuoi", ao="do", vien="#f4c860", them=("tram", "bong_tai"), ngoc="#f4c860", tuoi=1, mat_mau="#a45c20"),
    "dalac": O(da="nau", toc="den", kieu="ngan", tuoi=2, mat="hep", may="dam", mieng="cuoi", ao="xanh", vien="#e4cc9c", doi="non", rau="quai_non", them=("khan_co",), khan_mau="cat"),
    "satiepvan": {**QUAN, "da": "ngam", "toc": "den", "mat": "thuong", "mieng": "mim", "rau": "de", "rong": 9.8, "ham": 0.44, "tuoi": 1},
    # ---- Hải Châu
    "hailaotu": O(**{**GIA, "mat": "cuoi"}, da="nau", kieu="ngan", rau="vua", mieng="to", ao="xanh", vien="#bc9c6c", doi="non"),
    "trieutamnuong": O(nu=True, da="hong", toc="nau", kieu="bui_thap", mat="sac", may="thanh", mieng="cuoi", ao="do", vien="#fcfcf8", them=("bong_tai",), ngoc="#d8f0f0", tuoi=1, mat_mau="#7c4426"),
    "lotruongphuc": {**REN, "da": "ngam", "toc": "den", "mat": "hep", "mieng": "ngang", "rau": "lun_phun", "them": ("but",)},
    "tieungu": O(tre=True, da="ngam", toc="den", kieu="chom", mieng="buon", may="buon", ao="lam", vien="#e4cc9c", co_ao="tron", mat_mau="#2c6478"),
    "machaisinh": O(da="tai", toc="den", kieu="nua_xoa", re=True, mat="nham", may="buon", mieng="mim", ao="lam", vien="#fcfcf8", rong=9.2, ham=0.38),
    "thienkimnhi": {**CO_NUONG, "da": "sang", "ao": "vang", "vien": "#a42c2c", "mat": "thuong", "may": "dam", "mieng": "ngang", "them": ("tram", "kinh"), "kieu": "hai_bui", "day": "#f4c860"},
    "havancuu": O(**GIA, da="sang", kieu="bui", rau="dai", mieng="mim", ao="luc", vien="#e4ecd0", doi="quan"),
    "trieuthienlan": O(nu=True, da="ngam", toc="xanh", kieu="duoi_ngua", mat="sac", may="dam", mieng="cuoi", ao="xanh", co_ao="giap", them=("bong_tai",), ngoc="#60d8e0", day="#f4c860", re=True, mat_mau="#2c84a4"),
    "lohai": {**REN, "da": "nau", "toc": "den", "mat": "thuong", "mieng": "cuoi", "rau": "", "doi_mau": "lam", "ao": "xanh", "them": ("seo",)},
    "ngusinh": O(**{**GIA, "mat": "nham"}, da="tai", kieu="bui", rau="vua", mieng="cuoi", ao="lam", vien="#d4d8e0", them=("kinh",)),
    "thienhaibao": O(da="ngam", toc="den", kieu="bui", tuoi=2, mat="cuoi", may="thanh", mieng="cuoi", ao="lam", vien="#f4c860", rau="ria_dai", doi="khan_xep", doi_mau="lam", rong=11.0, ham=0.62),
    "thuyenlaodai": O(da="nau", toc="xam", kieu="ngan", tuoi=3, mat="hep", may="dam", mieng="ngang", ao="xanh", vien="#8c94a6", doi="non", rau="quai_non", them=("tau",)),
    "hainghenhphong": O(da="ngam", toc="den", kieu="bui", mat="to", may="dam", mieng="cuoi", ao="lam", co_ao="giap", them=("khan_dau_ho",), day="#2c8494"),
    # ---- Trạm Tứ Lộ
    "doanlaonhi": O(da="ngam", toc="nau", kieu="bui", tuoi=2, mat="thuong", may="buon", mieng="meo", ao="xam", vien="#c89a4c", rau="de", rong=10.4, ham=0.56),
    "lothietnuong": O(nu=True, da="ngam", toc="den", kieu="duoi_ngua", mat="sac", may="dam", mieng="cuoi", ao="nau", co_ao="tap_de", them=("khan_dau_ho", "bui_than"), day="#d8483c", rong=10.2, ham=0.46),
    "khongvotu": O(**{**GIA, "mat": "nham"}, da="sang", kieu="nua_xoa", rau="dai", mieng="mim", ao="trang", vien="#8c94a6"),
    "tietcuu": O(tre=True, da="sang", toc="nau", kieu="duoi_ngua", mai=True, mat="to", may="thanh", mieng="to", ao="xanh", vien="#f4c860", them=("khan_co",), khan_mau="do", rong=10.0, cam=13.0),
    "aotim": O(da="tai", toc="nau", kieu="xoa", re=True, mat="hep", may="thanh", mieng="mim", ao="tim", co_ao="choang", vien="#c89a4c", doi="trum", doi_mau="tim", them=("mang",), mat_mau="#b070ff"),
    "doanbuon": O(da="ngam", toc="den", kieu="ngan", tuoi=2, mat="thuong", may="dam", mieng="ngang", ao="cat", vien="#6e4c30", doi="non", rau="ria"),
    # ---- Phù Châu
    "vetruongkhong": O(da="ngam", toc="xam", kieu="bui", tuoi=2, mat="hep", may="dam", mieng="ngang", ao="xanh", vien="#d4d8e0", rau="de", them=("seo", "khan_co"), khan_mau="xam"),
    "telaocuu": O(da="hong", toc="bac", kieu="bui", tuoi=3, mat="hep", may="bac", mieng="meo", ao="cam", vien="#f4c860", rau="ria_dai", rong=9.8, ham=0.46),
    "onlaodau": {**REN, "tuoi": 3, "toc": "bac", "da": "hong", "may": "bac", "mat": "nham", "mieng": "mim", "rau": "vua", "doi_mau": "xam"},
    "tongtrivan": O(nu=True, da="hong", toc="den", kieu="bui_thap", mat="to", may="buon", mieng="mim", ao="trang", vien="#5c9c7c", them=("kinh", "hoa"), day="#60b8be", rong=9.6),
    "catbaba": O(**GIA, nu=True, da="hong", kieu="bui_cao", mieng="cuoi", ao="cam", vien="#e4cc9c", rong=10.0, ham=0.44, them=("tram", "bong_tai"), ngoc="#e8505c"),
    "hatieuvan": O(tre=True, nu=True, da="hong", toc="nau", kieu="hai_bui", mai=True, mat="cuoi", mieng="to", ao="cam", vien="#fcfcf8", co_ao="tron", them=("khan_co",), khan_mau="lam", day="#48c0d8"),
    "dothienly": O(da="ngam", toc="nau", kieu="ngan", mat="thuong", may="dam", mieng="to", ao="lam", vien="#fcfcf8", doi="non", rau="lun_phun", them=("khan_co",), khan_mau="cam"),
    "macquynhan": O(**GIA, da="tai", kieu="xoa", rau="dai", mieng="buon", ao="den", vien="#c89a4c", mat_mau="#7c8494"),
    # Tàn Tinh Trạm và bốn khu Tinh Không (T97)
    "cohoaichu": O(da="ngam", toc="xam", kieu="bui", tuoi=3, mat="hep", may="bac", mieng="ngang", ao="xanh", co_ao="giap", vien="#c89a4c", rau="vua", them=("seo",), rong=10.2, ham=0.52),
    "bangchuson": {**REN, "da": "nau", "toc": "hung", "tuoi": 2, "mat": "sac", "may": "dam", "mieng": "meo", "rau": "quai_non", "doi_mau": "do", "them": ("bui_than", "seo")},
    "thamdieu": O(nu=True, da="tai", toc="den", kieu="bui_cao", mat="hep", may="thanh", mieng="mim", ao="tim", vien="#d4d8e0", them=("kinh", "tram"), ngoc="#8ad8f8", mat_mau="#5c5488"),
    "tavanloi": {**CHU_QUAY, "da": "hong", "tuoi": 2, "mat": "cuoi", "mieng": "to", "rau": "ria", "ao": "lam", "vien": "#f4c860", "them": ("mo_hoi", "but")},
    "chutieu": O(tre=True, da="ngam", toc="hung", kieu="bui", mai=True, mat="to", may="xech", mieng="to", ao="vang", vien="#3a5c88", them=("khan_dau_ho", "tan_nhang"), day="#48c0d8", rong=10.2, cam=13.2),
    "khauthatkiem": O(da="tai", toc="xam", kieu="xoa", re=True, mat="nham", may="dam", mieng="cuoi", ao="xam", vien="#a42c2c", rau="lun_phun", them=("seo", "khan_co"), khan_mau="do", rong=9.4, ham=0.42),
    "nghiemtu": O(nu=True, da="tai", toc="xanh", kieu="duoi_ngua", mat="sac", may="thanh", mieng="ngang", ao="lam", co_ao="long", vien="#8ad8f8", them=("khan_co",), khan_mau="xanh", day="#d4d8e0", re=True, mat_mau="#4c90c4"),
    "phothanhcot": O(da="sang", toc="bac", kieu="nua_xoa", tuoi=2, mat="thuong", may="bac", mieng="mim", ao="trang", vien="#5c9c7c", rau="de", them=("kinh",), mat_mau="#4a7c64", rong=9.4, ham=0.4),
}
COT = 11


def bang():
    ten = list(NGUOI)
    hang = (len(ten) + COT - 1) // COT
    im = Image.new("RGBA", (COT * W, hang * H))
    for i, k in enumerate(ten):
        im.paste(ve_nguoi(**NGUOI[k]), (i % COT * W, i // COT * H))
    khac = {im.crop((i % COT * W, i // COT * H, i % COT * W + W, i // COT * H + H)).tobytes() for i in range(len(ten))}
    assert len(khac) == len(ten), "có hai người giống hệt mặt nhau"
    return ten, im


if __name__ == "__main__":
    ten, im = bang()
    ra = os.path.join(HERE, "ra")
    os.makedirs(ra, exist_ok=True)
    k = 3
    nen = Image.new("RGBA", im.size, "#57402f")
    nen.alpha_composite(im)
    nen.resize((im.width * k, im.height * k), Image.NEAREST).convert("RGB").save(os.path.join(ra, "chan-dung.png"))
    if "--xem" not in sys.argv:
        p = os.path.join(KHO, "public", "assets", "hinh", "chan-dung.webp")
        im.save(p, "WEBP", lossless=True, quality=100, method=6, exact=False)
        print(len(ten), "người", im.size, os.path.getsize(p), "byte")
        with open(os.path.join(KHO, "src", "data", "chan-dung.ts"), "w", encoding="utf-8", newline="\n") as f:
            f.write("// Chỗ của từng người trong tấm chân dung hinh/chan-dung.webp (T50, docs/56). Do cong-cu/hinh/ve_chan_dung.py viết ra, đừng sửa tay.\n\n")
            f.write(f"/** Số cột của tấm, bề rộng và bề cao một khung */\nexport const CHAN_DUNG_TAM = {{ cot: {COT}, w: {W}, h: {H} }};\n\n")
            f.write("/** Mã nhân vật (data/the-gioi/nguoi.ts, và SPEAKERS ở data/nhiem-vu.ts) với số thứ tự khung */\n")
            f.write("export const CHAN_DUNG: Record<string, number> = {\n" + "".join(f"  {k}: {i},\n" for i, k in enumerate(ten)) + "};\n")
