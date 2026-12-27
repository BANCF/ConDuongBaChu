"""Năm khu Thượng Không Phù Châu (T49, docs/54) cho khu_moi.py: vùng Nguyên Anh, đảo trôi trên biển mây.

  python cong-cu/hinh/khu_moi.py pc --xem
"""
import math

import numpy as np

from khu_buoc_hai import do_dac, xa_bay
from khu_hoang_sa import CAT, quang_lua
from khu_moi import UNIT, Khu, hx, tn
from khu_u_nguyen import CHIEU, DEM, RUNG, den_duong, quang_den, tran, ve_tran

THU_MUC = "phu-chau"
HINH_QUAI = {"van_duong": "m/duong", "phong_dien": "m/dieu", "dien_lang": "m/mantis", "dien_vuong": "m/dien_vuong", "khoi_ngoc": "m/khoi_loi", "van_sua": "m/sua", "dien_kinh": "m/mirror", "ngoc_tuong": "m/ngoc_tuong",
             "loi_dieu": "m/loi_dieu", "loi_xa": "m/xa_yeu", "loi_nhan": "m/golem", "loi_man": "m/loi_man", "tinh_nga": "m/nga", "tinh_ve": "m/golem", "anh_khach": "m/anh_khach", "nga_mau": "m/nga_mau"}

BEN = dict(RUNG, g=["#6f8a4e", "#83a05a", "#9ab46a", "#b4c880"], tuft="#4e6a3c", hi="#e6d88a", d=["#8a735c", "#a08a70", "#b8a288"], s=["#626c7e", "#7e899a", "#9ea8b6", "#c4ccd4"], dot=["#f0d060", "#f4f0e4"], moss="#8ea46c", vien="#5a84b0", go=["#4c3220", "#6b4830", "#8a6040", "#ac7e52"])
RUONG = dict(RUNG, g=["#4c8250", "#5d9458", "#74a862", "#90bc70"], tuft="#356440", hi="#d8d86c", d=["#7c6a4c", "#93805e", "#aa9672"], s=["#5c6670", "#768088", "#949ea2", "#b8c0c0"], dot=["#f4e070", "#f8f4ec"], moss="#7aa060", vien="#5a90bc", go=["#4c3220", "#6b4830", "#8a6040", "#ac7e52"])
DIEN = dict(CAT, g=["#8a9e8c", "#9db09a", "#b2c2a8", "#c8d2ba"], tuft="#647e6c", hi="#e8e0a8", d=["#94928c", "#a9a69e", "#bebab0"], s=["#8c9cae", "#aab8c4", "#c6d0d6", "#e2e8e8"], dot=["#e8c45c", "#f4f4f4"], moss="#9db28e", vien="#4a78a8", go=["#5a6a7c", "#8494a4", "#aebac4", "#dce4e6"])
LOI = dict(DEM, g=["#33344a", "#3f4058", "#4e4f6a", "#62637e"], tuft="#23243a", hi="#8c84d8", d=["#2e2c40", "#3c3a50", "#4c4a62"], s=["#34364c", "#4a4c64", "#64667e", "#84869c"], w=["#3a2a8c", "#5a46c4", "#8c7cf0", "#e4dcff"], shore="#262440", dot=["#b4a4ff", "#ffe27a"], moss="#5a5684", vien="#0a0a1c", go=["#2a2438", "#443a54", "#5e5270", "#7e7290"])
NHAI = dict(CHIEU, g=["#2c2c52", "#38386a", "#484880", "#5e5e9a"], tuft="#1e1e40", hi="#a8a0f0", d=["#3a3658", "#4a466c", "#5c5882"], s=["#3e3e66", "#54547e", "#6e6e9a", "#9292bc"], dot=["#ffe27a", "#a8d8ff"], moss="#5c5c98", vien="#04040e", go=["#2a2438", "#443a54", "#5e5270", "#7e7290"])

NGAY = ("#5b93c6", "#7fb2dc", "#aed3ec", "#dcedf8", "#ffffff")
CHIEU_MAY = ("#6d8cc0", "#96aed4", "#c4cfe6", "#ece4ea", "#fff6ec")
GIONG = ("#0c0b1e", "#1a1734", "#2a254e", "#403870", "#6a5ea6")
SAO_DEM = ("#05050f", "#0a0a1e", "#121232", "#1e1e4c", "#34346e")


def loai_(k, kieu, loai, ma, *ds, nep=("dao", "ngu"), every=15):
    """Nhiều bãi Nguyên Anh cùng loài: (n, x, y, r, kỳ)."""
    for i, (n, x, y, r, st) in enumerate(ds):
        k.bai(f"{ma}_{i + 1}", kieu, loai, n, x, y, r, st, nep[i % len(nep)], every, realm=4)


def gio(k, *ds):
    """Cột gió: (x, y, tới x, tới y). Vòng gió vẽ sẵn trên đất ở chỗ đi, vòng mờ ở chỗ tới; chừa đất trống cả hai đầu."""
    k.gio = [dict(x=x, y=y, toi=[a, b]) for x, y, a, b in ds]
    for i, (x, y, a, b) in enumerate(ds):
        k.spots += [dict(id=f"gio_{i}", x=x, y=y, r=30, _tam=True), dict(id=f"gio_{i}t", x=a, y=b, r=30, _tam=True)]


def ve_gio(k, mau="#e8fbff"):
    for g in getattr(k, "gio", []):
        for x, y, manh in ((g["x"], g["y"], 0.62), (*g["toi"], 0.26)):
            cx, cy = k.px(x, y)
            d, th = np.hypot(k.xx - cx, (k.yy - cy) / 0.72), np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
            m = d < 46
            k.a[m] = (k.a * (1 - manh * 0.36) + hx(mau) * manh * 0.36)[m]
            xoay = m & (np.abs(((th * 3 / (2 * math.pi) + d / 27.0) % 1.0) - 0.5) < 0.11) & (d > 6)
            k.a[xoay | (np.abs(d - 45) < 1.4)] = (k.a * (1 - manh) + hx(mau) * manh)[xoay | (np.abs(d - 45) < 1.4)]
    k.spots = [q for q in k.spots if not q.pop("_tam", False)]


def bien_may(k, may=NGAY, da=("#4a4652", "#6a6068", "#8e7f7c", "#b4a294"), cao=88, sao=False, chop=None):
    """Khoảng không quanh đảo: biển mây nhiều lớp, đáy đảo là vách đá thon dần vào mây. Mặt cầu không có vách, chỉ có bóng đổ xuống mây.

    sao: trời đêm có sao và dải ngân hà. chop: màu tia chớp ẩn trong mây giông."""
    m = k.wm.copy()
    C, D = np.array([hx(c) for c in may]), np.array([hx(c) for c in da])
    cau = np.zeros_like(m)
    for x0, y0, x1, y1, hw, _ in k.cau_:
        X0, Y0 = k.px(min(x0, x1) - (hw if x0 == x1 else 0), min(y0, y1) - (hw if y0 == y1 else 0))
        X1, Y1 = k.px(max(x0, x1) + (hw if x0 == x1 else 0), max(y0, y1) + (hw if y0 == y1 else 0))
        cau[max(0, int(Y0) - 8) : int(Y1) + 9, max(0, int(X0) - 8) : int(X1) + 9] = True
    dat = ~m & ~cau
    # mây: ba lớp nhiễu lệch nhau, lưng cụm mây hứng sáng, bụng mây tối
    v = k.n1 * 0.46 + k.n2 * 0.36 + k.n3 * 0.18
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * (1.7 if sao else 2.1) + (0.42 if sao else 0.52), 0, 0.999) * (len(C) - 1) + k.bay4 * 0.06 + 0.2
    k.a[m] = C[np.clip(t.astype(int), 0, len(C) - 1)][m]
    lung = m & (v - np.roll(v, 5, 0) > 0.021)
    k.a[lung] = np.minimum(255, k.a[lung] * 1.07 + (3 if sao or chop else 7))
    bung = m & (v - np.roll(v, -6, 0) > 0.028)
    k.a[bung] = k.a[bung] * 0.95
    if chop:  # mây giông lóe sáng vài chỗ
        q = np.clip((k.n2 - 0.60) * 5, 0, 1) * np.clip((k.n1 - 0.42) * 4, 0, 1)
        k.a[m] = (k.a + q[..., None] * hx(chop) * 0.55)[m]
        for _ in range(9):
            x, y = k.rs.randint(40, k.W - 40), k.rs.randint(10, k.H - 120)
            for _ in range(14):
                x2, y2 = x + k.rs.randint(-9, 10), y + k.rs.randint(4, 10)
                if not (3 < x2 < k.W - 4 and y2 < k.H - 3) or not m[y2, x2] or not m[y, x]:
                    break
                for j in range(y2 - y):
                    X = int(x + (x2 - x) * j / (y2 - y))
                    k.a[y + j, X : X + 2] = hx(chop) * 0.55 + 110
                x, y = x2, y2
    if sao:
        dai = np.exp(-(((k.yy - k.H * 0.55 + (k.xx - k.W / 2) * 0.42 + (k.n1 - 0.5) * 190) / 120) ** 2))  # dải ngân hà vắt chéo
        k.a[m] = (k.a + (dai * (0.35 + k.n2 * 0.9))[..., None] * np.array([54, 48, 96]))[m]
        rs = k.rs
        for _ in range(int(k.W * k.H / 900)):
            x, y = rs.randint(2, k.W - 3), rs.randint(2, k.H - 3)
            if m[y, x] and (dai[y, x] > rs.rand() * 1.3 or rs.rand() < 0.22):
                c = np.array([[255, 246, 214], [198, 220, 255], [255, 220, 150]][rs.randint(3)]) * rs.uniform(0.45, 1)
                k.a[y, x] = c
                if rs.rand() < 0.07:
                    k.a[y - 1 : y + 2, x] = c
                    k.a[y, x - 1 : x + 2] = c
    # vách đá dưới đảo, thon dần: chỗ gần mép ngang của đảo thì ngắn, giữa đảo thì dài
    dd = np.zeros((k.H, k.W), np.int16)
    for i in range(1, cao + 1):
        q = np.zeros_like(m)
        q[i:] = dat[:-i]
        dd[q & m & (dd == 0)] = i
    rong = np.minimum(tn.edt(dat[::4, ::4], 40) * 4, 150)
    rong = np.kron(rong, np.ones((4, 4)))[: k.H, : k.W]
    if rong.shape != m.shape:
        rong = np.pad(rong, ((0, k.H - rong.shape[0]), (0, k.W - rong.shape[1])), mode="edge")
    sau = np.zeros((k.H, k.W), np.float32)
    for i in range(4, cao + 1, 4):  # độ rộng của đảo ngay phía trên
        s = np.zeros_like(rong)
        s[i + 26 :] = rong[: -(i + 26)]
        sau = np.maximum(sau, np.where((dd > 0) & (dd <= i), s, 0))
    day = cao * np.clip(0.22 + sau / 105, 0, 1) * (0.60 + 0.62 * k.n2) + (k.n3 - 0.5) * 22
    face = (dd > 0) & (dd < day)
    u = dd / np.maximum(day, 1)
    soc = np.sin(k.xx * 0.17 + k.n2 * 9) * 0.55 + np.sin(k.xx * 0.05 + k.n1 * 12) * 0.5 + (k.n3 - 0.5) * 1.7 + np.sin((dd + k.n2 * 30) * 0.36) * 0.3
    q = np.clip(len(D) - 0.7 - u * (len(D) - 0.6) + soc * 0.62 + k.bay4 * 0.5, 0, len(D) - 0.01).astype(int)
    k.a[face] = D[q][face]
    tan = face & (u > 0.72)  # chân vách nhạt vào mây
    e = ((u - 0.72) / 0.28)[..., None] * 0.55
    k.a[tan] = (k.a * (1 - e) + C[-2] * e)[tan]
    k.a[face & (dd <= 3)] = np.minimum(255, hx(k.mau["g"][3]) * 1.05)
    k.a[face & (dd > 3) & (dd <= 6)] = hx(k.mau["g"][0]) * 0.72
    # bóng cầu đổ xuống mây
    bong = np.zeros_like(m)
    bong[46:] = cau[:-46]
    k.a[bong & m & ~face] *= 0.86
    mep = ~m & tn.bin_dilate(m) & ~cau
    k.a[mep] = np.minimum(255, hx(k.mau["g"][3]) * 1.03)
    k.chan |= m
    k.troi = m
    k.wm[:] = False


def thac(k, pts, rong=20, roi=96, mau=("#7cc4e4", "#a8def0", "#dcf6ff", "#ffffff")):
    """Suối cạn chảy theo các điểm rồi đổ khỏi mép đảo, tan thành bụi nước. Lội qua được."""
    C = np.array([hx(c) for c in mau])
    d = np.full((k.H, k.W), 1e9, np.float32)
    for a, b in zip(pts, pts[1:]):
        d = np.minimum(d, tn.seg_dist(k.xx + (k.n2 - 0.5) * 34, k.yy + (k.n2 - 0.5) * 22, *k.px(*a), *k.px(*b)))
    hw = rong * UNIT / 2
    dat = ~k.troi
    m = (d < hw + (k.n3 - 0.5) * 9) & dat
    bo = (d < hw + 6 + (k.n3 - 0.5) * 9) & dat & ~m
    k.a[bo] = hx(k.mau["d"][0]) * 0.9
    t = np.clip(1.1 + (k.n3 - 0.5) * 3.2 + np.sin((k.yy * 0.9 + k.xx * 0.2 + k.n2 * 40) * 0.5) * 0.8 + k.bay4, 0, 3).astype(int)
    k.a[m] = C[t][m]
    x, y = (int(v) for v in k.px(*pts[-1]))
    x = int(np.clip(x, 4, k.W - 5))
    while y < k.H - 2 and not k.troi[y, x]:
        y += 1
    for i in range(int(roi * UNIT)):  # cột nước rơi
        Y = y + i
        if Y >= k.H:
            break
        p = i / (roi * UNIT)
        w = hw * (0.86 + p * 0.9)
        dx = np.abs(np.arange(k.W) - x - np.sin(i * 0.05) * 1.5)
        soc = np.sin(np.arange(k.W) * 1.3 + np.sin(i * 0.11 + np.arange(k.W) * 0.5) * 1.4) * 0.5 + 0.5
        al = np.clip(1.25 - p * 1.3, 0, 1) * (dx < w) * (0.55 + 0.45 * soc) * k.troi[Y]
        c = C[np.clip((1 + soc * 2.2).astype(int), 0, 3)]
        k.a[Y] = k.a[Y] * (1 - al[:, None]) + c * al[:, None]
    for _ in range(int(rong * 9)):  # bụi nước
        X, Y = int(x + k.rs.normal(0, hw * 1.7)), int(y + roi * UNIT * k.rs.uniform(0.45, 1.12))
        if 0 < X < k.W - 2 and 0 < Y < k.H - 2 and k.troi[Y, X]:
            k.a[Y : Y + 2, X : X + 2] = 246


def ruong(k, x, y, rx, ry, bac=6, lua=("#7fb35a", "#9cc864", "#c8d86a", "#e8d468"), nuoc=("#7fb8d8", "#a4d4e8", "#d4effa")):
    """Ruộng bậc thang quanh một gò: bậc nào cũng có bờ đất, bậc ngập nước soi trời xen bậc lúa chín."""
    cx, cy = k.px(x, y)
    d = np.hypot((k.xx - cx) / (rx * UNIT), (k.yy - cy) / (ry * UNIT)) + (k.n1 - 0.5) * 0.62 + (k.n2 - 0.5) * 0.26
    m = (d < 1) & ~k.wm & ~k.chan & (k.f.get("dat", np.full(d.shape, 9.0)) > 1.25)
    b = d * bac
    i = np.floor(b).astype(int)
    f = b - i
    L, N = np.array([hx(c) for c in lua]), np.array([hx(c) for c in nuoc])
    ngap = (i % 3) == 1
    t = np.clip((k.n3 * 0.7 + k.n2 * 0.5 - 0.6) * 4 + 1.4 + k.bay4, 0, len(L) - 1).astype(int)
    k.a[m & ~ngap] = L[t][m & ~ngap]
    hang = m & ~ngap & (((k.yy + k.xx * 0.24).astype(int) % 7) < 2)  # luống
    k.a[hang] *= 0.86
    t = np.clip((k.n2 - 0.5) * 5 + 1 + k.bay4, 0, len(N) - 1).astype(int)
    k.a[m & ngap] = N[t][m & ngap]
    ma = m & ngap & (((k.xx.astype(int) % 11) < 2) & ((k.yy.astype(int) % 9) < 3))  # mạ non
    k.a[ma] = L[1] * 0.92
    k.a[m & (f > 0.86)] = hx(k.mau["d"][1])
    k.a[m & (f > 0.95)] = hx(k.mau["d"][0]) * 0.72
    k.a[m & (f > 0.82) & (f <= 0.86)] = hx(k.mau["g"][3])
    return m


def gach_ngoc(k, mask=None, co=40):
    """Sàn điện lát gạch ngọc: ô vuông, chỉ vàng ở ô lớn, vài viên sứt lộ cỏ."""
    f = k.f.get("da", np.full((k.H, k.W), 9.0)) + (k.n3 - 0.5) * 0.22
    m = (f < 0.96) & ~k.wm & ~k.chan
    if mask is not None:
        m &= mask
    S = np.array([hx(c) for c in k.mau["s"]])
    gx, gy = (k.xx // co).astype(int), (k.yy // (co * 0.72)).astype(int)
    h = np.sin(gx * 127.1 + gy * 311.7) * 43758.5453
    h = h - np.floor(h)
    t = np.clip(1.3 + (h - 0.5) * 1.6 + (k.n2 - 0.5) * 2.4 + k.bay4 * 0.8, 0, 3).astype(int)
    sut = m & ((h < 0.07) | (f > 0.84 + h * 0.10))
    g = m & ~sut
    k.a[g] = S[t][g]
    px, py = k.xx % co, k.yy % (co * 0.72)
    k.a[g & ((px < 1.5) | (py < 1.5))] = S[0] * 0.86
    k.a[g & ((np.abs(px - 2.5) < 1) | (np.abs(py - 2.5) < 1))] = np.minimum(255, S[3] * 1.04)
    vang = g & (((gx % 4 == 0) & (px < 2.4)) | ((gy % 4 == 0) & (py < 2.4)))
    k.a[vang] = k.a[vang] * 0.35 + hx("#d8a83c") * 0.65
    nut = g & (np.abs(k.n3 - 0.5) < 0.007)
    k.a[nut] = S[0] * 0.66


def do_gio(k, x, y, R=92):
    """Đồ gió khắc trên sàn điện: vành, tám nan, bốn luồng xoáy."""
    cx, cy = k.px(x, y)
    d, th = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / UNIT, np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
    m = d < R
    k.a[m] = k.a[m] * 0.72 + hx("#2c5a78") * 0.28
    nan = np.abs(((th * 4 / math.pi) + 0.5) % 1 - 0.5) < 0.9 / np.maximum(d, 6)
    ln = m & ((np.abs(d - R + 1.5) < 1.3) | (np.abs(d - R * 0.78) < 0.8) | (np.abs(d - R * 0.3) < 0.9) | (nan & (d > R * 0.3) & (d < R * 0.78)))
    ln |= m & (d > R * 0.78) & (np.abs(((th * 16 / math.pi) % 2) - 1) < 0.12)
    k.a[ln] = k.a[ln] * 0.3 + hx("#e8c45c") * 0.7
    xoay = m & (d < R * 0.76) & (d > 7) & (np.abs(((th * 4 / (2 * math.pi) + d / (R * 0.62)) % 1) - 0.5) < 0.05)
    k.a[xoay] = k.a[xoay] * 0.25 + hx("#8ff0ff") * 0.75


def bui_sao(k, n, mau=("#ffe27a", "#fff6c8", "#a8d8ff")):
    for _ in range(n):
        x, y = k.rs.randint(4, k.W - 5), k.rs.randint(4, k.H - 5)
        if not k.troi[y, x]:
            c = hx(mau[k.rs.randint(len(mau))])
            k.a[y, x] = c
            if k.rs.rand() < 0.2:
                k.a[y - 1 : y + 2, x], k.a[y, x - 1 : x + 2] = c, c


def troi_noi(k, n_dao=6, n_may=9, nhat=True):
    """Đảo con và mây lửng lơ trong khoảng không, xa mép đảo. nhat=False: trời tối, dùng đảo đá đen, không có mây trắng."""
    k.rai_noi(["dao_nho", "dao_nho_hai", "dao_nho_hai"] if nhat else ["dao_den", "dao_den_hai", "dao_den_hai"], n_dao, 150, 46)
    if nhat:
        k.rai_noi(["may_troi", "may_troi_hai"], n_may, 90, 34)


# ================================================================ Vân Hải Độ
def pc_do():
    k = Khu("pc_do", "Vân Hải Độ", "troi", 1200, 960, 9101, BEN, "Thượng Không Phù Châu: Vân Hải Độ, bến mây của người kéo đảo, diều buộc khắp phố.",
            vien=["ginkgo", "boulder", "pine_nho", "maple"], deco=["daisy", "gravel", "fern", "iris"])
    k.safe, k.spawn = (600, 480, 470), (190, 520)
    k.cong("tay", 85, 520, "tl_tram", "may"); k.cong("bac", 620, 108, "bt_dinh", "troi"); k.cong("dong", 1115, 430, "pc_ruong", "tay", need=dict(realm=[4, 1]))
    k.nuoc(("tru", ("e", 620, 480, 276, 218), ("e", 130, 520, 150, 116), ("e", 620, 124, 200, 84), ("e", 1080, 430, 136, 140), ("e", 600, 868, 236, 88)), lac=30)
    k.cau(240, 520, 372, 520, 52); k.cau(866, 440, 972, 440, 52); k.cau(620, 186, 620, 288, 50); k.cau(600, 672, 600, 806, 50)
    k.duong([(0, 520), (130, 520), (250, 520), (372, 520), (620, 494)], 54); k.duong([(620, 494), (760, 462), (872, 440), (980, 440), (1200, 430)], 54); k.duong([(620, 124), (620, 290), (620, 494)], 48); k.duong([(620, 494), (600, 680), (600, 850)], 48)
    k.duong([(430, 520), (440, 400), (620, 330), (790, 390), (790, 460)], 38); k.duong([(450, 520), (480, 620), (600, 640), (760, 600), (800, 470)], 38)
    k.san(620, 494, 116, 80); k.san(620, 124, 96, 46); k.san(130, 520, 84, 56, "dat"); tran(k, 716, 598)
    k.spots.append(dict(id="linh_tuyen", x=620, y=446, r=56))
    do_dac(k, [("shrine", 620, 412), ("tsmith", 480, 344), ("tlibrary", 742, 344), ("tdabao", 836, 526), ("tinn", 426, 604), ("tteahouse", 512, 656), ("thut", 560, 300 - 4), ("thut_nau", 412, 452), ("thut", 850, 388), ("thut_nau", 688, 676),
               ("thuyen_may", 176, 430, 30), ("coi_gio", 520, 878, 30), ("coi_gio", 706, 890, 30), ("cot_dieu", 440, 868, 9), ("cot_dieu", 780, 850, 9), ("cot_dieu", 540, 420, 9), ("cot_dieu", 700, 420, 9), ("cot_dieu", 1060, 330, 9), ("cot_dieu", 1010, 520, 9), ("cot_dieu", 60, 600, 9), ("cot_dieu", 490, 130, 9), ("cot_dieu", 750, 126, 9),
               ("ttower", 560, 86), ("tlookout", 690, 90), ("den_gio", 1150, 340, 10), ("den_gio", 1140, 520, 10),
               ("vsign", 130, 470), ("vsign", 1066, 384), ("vsign", 668, 92), ("vboard", 712, 430), ("vwell", 520, 560), ("vcart", 250 - 20, 470), ("vbarrel", 96, 456), ("vbarrel", 110, 462), ("vbasket", 124, 452), ("vchest", 60, 470), ("vbarrel", 870, 566), ("vbasket", 790, 540), ("vrack", 440, 372), ("vtable", 560, 640 + 40), ("vbench", 640, 640), ("vhay", 470, 460), ("vtable", 396, 566), ("vwine", 452, 642), ("vbanner", 560, 440), ("vbanner", 690, 540),
               ("lamp", 210, 480), ("lamp", 210, 564), ("lamp", 574, 210 - 30), ("lamp", 666, 182), ("lamp", 1050, 480), ("lamp", 556, 814), ("lamp", 646, 814),
               ("ginkgo", 400, 380), ("ginkgo", 660, 300), ("maple", 822, 604), ("ginkgo", 1160, 440 + 40), ("maple", 1000, 380 - 20), ("ginkgo", 420, 820), ("maple", 640, 904), ("pine_nho", 480, 84), ("ginkgo", 770, 96), ("pine_nho", 60, 440), ("pine_nho", 230, 590)])
    den_duong(k, [(400, 524), (560, 504)], 96, 38, 2, "lamp"); den_duong(k, [(680, 480), (840, 448)], 96, 38, 2, "lamp")
    for x, y in ((536, 474), (704, 520), (560, 560), (640, 580)):
        k.dat("vlantern", x, y, light=True)
    k.nguoi("vetruongkhong", "Vệ Trường Không", "Trưởng bến kéo đảo", 660, 456); k.nguoi("telaocuu", "Tề Lão Cửu", "Chưởng quầy Đa Bảo Các", 836, 570); k.nguoi("onlaodau", "Ôn Lão Đầu", "Thợ rèn", 480, 388); k.nguoi("tongtrivan", "Tống Tri Vân", "Giữ Tàng Kinh Các", 742, 388)
    k.nguoi("catbaba", "Cát Bà Bà", "Bện dây diều", 548, 520); k.nguoi("hatieuvan", "Hà Tiểu Vân", "Thả diều", 600, 760 + 74); k.nguoi("dothienly", "Đỗ Thiên Lý", "Lái thuyền mây", 176, 486); k.nguoi("macquynhan", "Mạc Quy Nhân", "Từng thắp đèn gió", 1106, 356)
    D = k.dan
    D("n/13", (1060, 410), (1060, 470)); D("n/13", (590, 150), (660, 150)); D("n/7", (160, 550), (220, 540), (150, 566)); D("n/10", (440, 560), (520, 540), (460, 600)); D("n/2", (700, 440), (800, 440), (740, 470)); D("n/8", (560, 600), (640, 610), (600, 560), cho=(0.3, 0.8), kind="tre"); D("n/9", (640, 850), (560, 840), (620, 890), cho=(0.3, 0.8), kind="tre"); D("n/3", (460, 420), (440, 480)); D("n/15", (790, 490), (760, 540)); D("n/12", (612, 330), (612, 400)); D("n/5", (470, 900), (450, 880), cho=(5, 9)); D("n/11", (90, 500), (60, 540))
    k.thu("s/18", (500, 900), (470, 830), shy=None); k.thu("s/18", (760, 880), (740, 840), shy=None); k.thu("s/3", (580, 440)); k.thu("s/1", (1030, 340), shy=110); k.thu("s/1", (540, 150), shy=110); k.thu("s/17", (420, 660), (450, 650)); k.thu("s/7", (850, 480))
    for q in [("quan_tro", "Quán trọ Gác Mây", "tro", 426, 604), ("lo_ren", "Lò rèn", "ren", 480, 344), ("da_bao", "Đa Bảo Các", "bao", 836, 526), ("tang_kinh", "Tàng Kinh Các", "sach", 742, 344), ("mieu", "Miếu Gió", "chua", 620, 412), ("ben", "Bến thuyền mây", "ben", 176, 430), ("coi", "Cối gió", "coi", 600, 880)]:
        k.noi_chon(*q)
    k.tinh_nuoc(); k.tinh_duong(0.7)
    troi_noi(k, 5, 8)
    k.rai([("ginkgo", 2), ("maple", 1.6), ("pine_nho", 2.4), ("boulder", 1.6), ("berry", 2), ("vbasket", 0.8), ("cairn", 1), ("stump", 0.8)], 54, 46, 10, nuoc=18)
    k.lop_nen(1.4, 0.10); k.manh(["#a8b06a", "#c4c27c"], 0.60, "n2", dam=0.5); k.ve_duong(); ve_tran(k); k.co(2600, 1900); k.bong_cay(["#e0a838", "#d8683c", "#f0c860"], 0.26); k.ve_cau(); bien_may(k, CHIEU_MAY, ("#5a4c50", "#7c6a66", "#a08a7c", "#c4ae98"), 92); quang_den(k, 0.12); k.vien_toi(0.05)
    return k


# ================================================================ Phi Bộc Phù Điền
def pc_ruong():
    k = Khu("pc_ruong", "Phi Bộc Phù Điền", "troi", 1360, 1060, 9202, RUONG, "Thượng Không Phù Châu, Nguyên Anh Sơ kỳ: Phi Bộc Phù Điền, ruộng bậc thang trên năm hòn đảo, thác đổ khỏi mép đảo thành mây.",
            far=True, vien=["bamboo", "boulder_reu", "pine_nho", "willow"], deco=["daisy", "fern", "iris", "gravel"])
    k.spawn = (170, 560)
    k.cong("tay", 85, 560, "pc_do", "dong"); k.cong("dong", 1275, 800, "pc_dien", "tay")
    k.nuoc(("tru", ("e", 160, 560, 210, 180), ("e", 560, 250, 262, 178), ("e", 600, 770, 280, 200), ("e", 1070, 280, 236, 180), ("e", 1130, 790, 216, 176)), lac=44)
    k.kho(("hcn", 0, 520, 180, 600), ("e", 1270, 800, 86, 62))
    k.cau(790, 270, 900, 270, 52); k.cau(850, 790, 950, 790, 52); k.cau(1100, 440, 1100, 640, 50); k.cau(590, 408, 590, 596, 50); k.cau(316, 640, 412, 640, 52)
    k.duong([(0, 560), (180, 560), (300, 630), (372, 640), (480, 700), (590, 760), (720, 790), (860, 790), (960, 790), (1130, 800), (1300, 800)], 50); k.duong([(590, 760), (590, 590), (590, 400), (590, 280), (700, 270), (800, 270), (910, 270), (1070, 300), (1100, 440), (1100, 640), (1130, 800)], 46); k.duong([(590, 280), (440, 240), (360, 290)], 38); k.duong([(480, 700), (420, 840), (560, 920), (740, 890), (720, 790)], 38)
    k.san(1080, 300, 116, 82)
    k.bai("vuong", "den", "dien_vuong", 1, 1080, 300, 32, 1, "canh", 90, realm=4)
    loai_(k, "da", "van_duong", "duong", (6, 440, 180, 46, 1), (6, 700, 160, 42, 1), (6, 420, 760, 44, 1), (6, 1050, 900, 44, 1)); loai_(k, "den", "phong_dien", "dien", (5, 670, 350, 42, 1), (5, 790, 880, 42, 1), (5, 1140, 655, 36, 1), (5, 960, 180, 40, 1)); loai_(k, "truc", "dien_lang", "lang", (4, 520, 330, 40, 1), (4, 600, 890, 42, 1), (4, 1220, 380, 40, 1), (4, 720, 700, 40, 1), nep=("canh", "dao"), every=18)
    gio(k, (230, 470, 400, 250), (960, 880, 740, 800), (1210, 260, 1290, 690))
    do_dac(k, [("thut", 200, 640), ("thut_nau", 120, 660), ("vwheel", 480, 300, 12), ("bu_nhin", 500, 210, 5), ("bu_nhin", 640, 200, 5), ("bu_nhin", 520, 820, 5), ("bu_nhin", 690, 840, 5), ("bu_nhin", 1160, 880, 5), ("cot_dieu", 1010, 220, 9), ("cot_dieu", 1160, 230, 9), ("cot_dieu", 1010, 380, 9), ("cot_dieu", 1170, 390, 9), ("den_gio", 1080, 200, 10), ("tpavilion", 620, 170 - 40), ("tbarn", 380, 880 - 40), ("vcart", 290, 690), ("vhay", 170, 650), ("vhay", 440, 870), ("vhay", 470, 880), ("vhay", 760, 200), ("vbasket", 240, 640), ("vbasket", 660, 210),
               ("vsign", 180, 510), ("vsign", 1200, 750), ("lamp", 132, 510), ("lamp", 132, 612), ("lamp", 1226, 750), ("lamp", 1226, 852), ("vboard", 230, 520), ("willow", 660, 130), ("willow", 830, 720), ("willow", 1010, 710), ("banyan", 780, 330 - 20), ("vfence", 350, 200), ("vfence", 380, 200)])
    k.thu("s/18", (150, 480), (110, 500), shy=None); k.thu("s/1", (600, 210), shy=110); k.thu("s/1", (860, 850), shy=110); k.thu("s/4", (60, 640)); k.dan("n/7", (170, 610), (240, 620)); k.dan("n/13", (180, 530), (180, 590)); k.dan("n/2", (120, 610), (150, 620), cho=(5, 9))
    k.tinh_nuoc(); k.tinh_duong(0.9)
    troi_noi(k, 7, 9)
    k.rai([("bamboo", 3), ("bamboo_nho", 3), ("pine_nho", 2), ("boulder_reu", 2), ("willow", 1), ("berry", 1.4), ("tea", 2.4), ("cairn", 1), ("vhay", 0.8), ("peach", 1)], 96, 44, 9, nuoc=18)
    k.rai([("lua", 1), ("lua_hai", 1)], 150, 22, 8, nuoc=20, bai=0.3)
    k.lop_nen(1.4, 0.11); k.manh(["#86a85a", "#a4bc68"], 0.60, "n2", dam=0.5); k.ve_duong()
    for q in ((480, 230, 190, 140), (700, 190, 120, 90), (520, 840, 200, 120), (740, 740, 130, 100), (1130, 740, 150, 100), (1080, 860, 130, 70), (930, 210, 70, 60), (110, 470, 90, 60)):
        ruong(k, *q)
    k.co(2200, 1500, k.f["dat"] > 1.4); k.bong_cay(["#7aa850", "#c8c060"], 0.24); k.ve_cau(); bien_may(k, NGAY, ("#46505a", "#5e6e70", "#7e9084", "#a2b498"), 100)
    for pts, w in (([(420, 150), (380, 260), (350, 380)], 20), ([(740, 170), (770, 300), (740, 390)], 16), ([(500, 860), (470, 930), (470, 960)], 24), ([(760, 850), (790, 900), (800, 930)], 16), ([(1220, 330), (1200, 400), (1210, 420)], 18), ([(1050, 850), (1010, 910), (1010, 940)], 18), ([(80, 620), (70, 680), (80, 720)], 14)):
        thac(k, pts, w)
    ve_gio(k); quang_den(k, 0.08); k.vien_toi(0.05)
    return k


# ================================================================ Trụy Tinh Cổ Điện
def pc_dien():
    k = Khu("pc_dien", "Trụy Tinh Cổ Điện", "troi", 1360, 1060, 9303, DIEN, "Thượng Không Phù Châu, Nguyên Anh Trung kỳ: Trụy Tinh Cổ Điện, cung điện ngọc trắng vỡ làm nhiều mảnh, mảnh nào cũng tự trôi.",
            far=True, vien=["cot_trang_gay", "boulder", "pine_nho", "cot_trang"], deco=["gravel", "daisy", "gravel", "fern"])
    k.spawn = (170, 300)
    k.cong("tay", 85, 300, "pc_ruong", "dong"); k.cong("nam", 1090, 985, "pc_loi", "bac")
    k.nuoc(("tru", ("hcn", -80, 170, 320, 430), ("hcn", 420, 90, 760, 330), ("hcn", 470, 420, 910, 720), ("hcn", 880, 110, 1270, 340), ("hcn", 1010, 440, 1300, 680), ("hcn", 110, 540, 370, 860), ("hcn", 470, 820, 830, 1010), ("hcn", 930, 780, 1250, 1100)), lac=34)
    k.cau(300, 300, 440, 300, 52); k.cau(740, 220, 900, 220, 52); k.cau(600, 310, 600, 440, 54); k.cau(890, 570, 1030, 570, 54); k.cau(1140, 320, 1140, 460, 52); k.cau(1100, 660, 1100, 800, 52); k.cau(350, 640, 490, 640, 52); k.cau(240, 410, 240, 560, 50); k.cau(650, 700, 650, 840, 52); k.cau(810, 920, 950, 920, 50)
    k.duong([(0, 300), (300, 300), (440, 300), (600, 300), (600, 440), (690, 570), (890, 570), (1030, 570), (1100, 600), (1100, 800), (1090, 985), (1090, 1060)], 60, "da"); k.duong([(600, 300), (600, 220), (740, 220), (900, 220), (1140, 220), (1140, 460), (1100, 600)], 56, "da"); k.duong([(240, 300), (240, 560), (240, 700)], 52, "da"); k.duong([(240, 640), (350, 640), (490, 640), (690, 570)], 52, "da"); k.duong([(650, 640), (650, 920), (810, 920), (950, 920), (1090, 920)], 52, "da")
    k.san(690, 570, 190, 120); k.san(240, 700, 110, 110); k.san(1090, 220, 150, 88); k.san(600, 200, 130, 84); k.san(650, 915, 150, 74); k.san(1150, 565, 118, 92); k.san(1090, 940, 128, 100); k.san(200, 300, 100, 92)
    k.bai("vuong", "truc", "ngoc_tuong", 1, 690, 560, 32, 2, "canh", 90, realm=4)
    loai_(k, "truc", "khoi_ngoc", "ve", (4, 560, 170, 42, 2), (4, 1190, 180, 42, 2), (4, 240, 800, 40, 2), (4, 1200, 620, 42, 2), (4, 980, 825, 36, 2), nep=("canh",), every=20); loai_(k, "den", "van_sua", "sua", (5, 690, 250, 42, 2), (5, 960, 180, 42, 2), (5, 170, 600, 42, 2), (5, 540, 890, 42, 2)); loai_(k, "den", "dien_kinh", "kinh", (4, 1230, 480 + 20, 40, 2), (4, 760, 960, 40, 2), (4, 540, 480, 38, 2), (4, 310, 740, 38, 2), nep=("canh", "dao"), every=18)
    gio(k, (134, 212, 500, 256), (320, 810, 560, 960), (1230, 300, 1084, 520), (830, 512, 966, 318))
    do_dac(k, [("cong_ngoc", 690, 470, 0), ("cong_ngoc", 300, 210, 0), ("cong_ngoc", 1090, 146, 0), ("den_gio", 1090, 176, 10), ("cot_trang", 520, 470, 9), ("cot_trang", 520, 540, 9), ("cot_trang_gay", 520, 610, 9), ("cot_trang", 860, 470, 9), ("cot_trang_gay", 860, 640 + 10, 9), ("cot_trang", 520, 680, 9), ("cot_trang", 760, 690, 9), ("cot_trang_gay", 600, 690, 9),
               ("manh_ngoc", 572, 490, 9), ("manh_ngoc", 790, 480, 9), ("manh_ngoc", 580, 610 + 20, 9), ("manh_ngoc", 470, 230, 9), ("manh_ngoc", 730, 130, 9), ("manh_ngoc", 1030, 300, 9), ("manh_ngoc", 1240, 230, 9), ("manh_ngoc", 160, 740, 9), ("manh_ngoc", 330, 580 + 10, 9), ("manh_ngoc", 780, 860, 9), ("manh_ngoc", 1190, 880, 9), ("manh_ngoc", 1060, 480, 9), ("manh_ngoc_nho", 640, 640, 5), ("manh_ngoc_nho", 740, 630, 5), ("manh_ngoc_nho", 1160, 300, 5), ("manh_ngoc_nho", 180, 390, 5), ("manh_ngoc_nho", 520, 140, 5), ("manh_ngoc_nho", 590, 960, 5), ("manh_ngoc_nho", 980, 990, 5),
               ("cot_trang", 460, 120, 9), ("cot_trang", 730, 290, 9), ("cot_trang_gay", 460, 200, 9), ("cot_trang", 930, 130, 9), ("cot_trang", 1240, 130, 9), ("cot_trang_gay", 930, 300, 9), ("cot_trang", 140, 570, 9), ("cot_trang", 140, 840, 9), ("cot_trang_gay", 340, 840, 9), ("cot_trang", 1280 - 10, 460 + 6, 9), ("cot_trang", 1040, 660, 9), ("cot_trang_gay", 1270, 660, 9), ("cot_trang", 500, 840, 9), ("cot_trang", 500, 990, 9), ("cot_trang", 800, 840 + 20, 9), ("cot_trang_gay", 700, 1000, 9), ("cot_trang", 950, 830, 9), ("cot_trang", 1220, 810, 9), ("cot_trang_gay", 1220, 960, 9),
               ("statue", 610, 520), ("statue", 770, 520), ("stele", 170, 660), ("stele", 310, 660), ("tripod", 706, 872), ("tripod", 600, 140), ("altar", 190, 610), ("vchest", 1190, 520), ("vchest", 730, 180), ("column", 1000, 1010), ("vsign", 170, 250), ("vsign", 1140, 940), ("lamp", 132, 246), ("lamp", 132, 358), ("lamp", 1036, 1000), ("lamp", 1146, 1000), ("ruins", 280, 390), ("ruins", 1210, 1010), ("skull", 640, 600), ("bones", 1160, 640), ("pear", 200, 210 - 10), ("pear", 1250, 910), ("pear", 700, 110), ("pear", 150, 800)])
    k.thu("s/19", (220, 260), (180, 340), shy=110); k.thu("s/6", (640, 180), (680, 200)); k.thu("s/6", (1120, 540), (1160, 570)); k.thu("s/19", (620, 960), (680, 940), shy=110); k.dan("n/13", (180, 280), (180, 330)); k.dan("n/4", (240, 360), (210, 330), cho=(6, 9))
    k.tinh_nuoc(); k.tinh_duong(0.16)
    troi_noi(k, 6, 8)
    k.rai([("cot_trang_gay", 3), ("manh_ngoc_nho", 2.4), ("boulder", 1.6), ("pine_nho", 1.6), ("pear", 1), ("cairn", 1), ("berry", 1.2), ("ruins", 0.4)], 64, 42, 9, nuoc=16)
    k.lop_nen(1.4, 0.10); k.manh(["#b8c4a0", "#ccd2b0"], 0.60, "n2", dam=0.5); k.f_da = k.f["da"]; k.dirt = k.f["da"] < 0.96; gach_ngoc(k); do_gio(k, 240, 715); k.co(1500, 1300); k.bong_cay(["#fff4ec", "#f0dce0"], 0.22); k.ve_cau(); bien_may(k, NGAY, ("#6a7a90", "#8a9cb0", "#b0c0cc", "#d4dee2"), 84); ve_gio(k); quang_den(k, 0.08)
    k.quang(690, 545, 130, "#fff2c0", 0.12); k.vien_toi(0.06)
    return k


# ================================================================ Lôi Trì Vân Uyên
def pc_loi():
    k = Khu("pc_loi", "Lôi Trì Vân Uyên", "troi", 1360, 1060, 9404, LOI, "Thượng Không Phù Châu, Nguyên Anh Hậu kỳ: Lôi Trì Vân Uyên, đảo đá đen giữa mây giông, hồ đọng đầy sét.",
            far=True, amb=0xB8B4DC, vien=["spike_den", "boulder_den", "snag_dam", "spike_den"], deco=["gravel", "bones", "gravel", "moss"])
    k.spawn = (960, 170)
    k.cong("bac", 960, 110, "pc_dien", "nam"); k.cong("tay", 85, 700, "pc_nhai", "ra", need=dict(realm=[4, 3]))
    k.nuoc(("tru", ("e", 960, 180, 260, 170), ("e", 1110, 520, 220, 190), ("e", 940, 850, 280, 170), ("e", 640, 520, 260, 200), ("e", 430, 210, 270, 160), ("e", 480, 860, 230, 150), ("e", 160, 600, 200, 200)), lac=54)
    k.kho(("hcn", 0, 650, 170, 750), ("hcn", 900, 60, 1020, 200), ("e", 1050, 340, 70, 70), ("e", 1080, 690, 76, 70), ("e", 710, 860, 80, 56), ("e", 350, 560, 90, 60), ("e", 300, 780, 70, 60))
    k.cau(676, 190, 740, 190, 50); k.cau(860, 500, 920, 500, 50); k.cau(520, 330, 520, 390, 50)
    k.duong([(960, 0), (960, 190), (1040, 340), (1110, 480), (1090, 680), (960, 850), (710, 860), (480, 860), (300, 780), (190, 700), (0, 700)], 50); k.duong([(960, 190), (740, 190), (676, 190), (430, 200), (520, 330), (520, 390), (620, 500), (860, 500), (920, 500), (1110, 480)], 46); k.duong([(620, 500), (350, 560), (190, 700)], 44)
    k.san(640, 520, 122, 86)
    k.bai("vuong", "den", "loi_man", 1, 640, 520, 32, 3, "canh", 90, realm=4)
    loai_(k, "den", "loi_dieu", "dieu", (5, 340, 170, 44, 3), (5, 1180, 420, 42, 3), (5, 820, 930, 44, 3), (5, 180, 480, 42, 3)); loai_(k, "den", "loi_xa", "xa", (5, 540, 160, 42, 3), (5, 1090, 830, 42, 3), (5, 480, 950, 42, 3), (5, 790, 620, 40, 3), nep=("ngu", "dao")); loai_(k, "truc", "loi_nhan", "nhan", (3, 1200, 600, 42, 3), (3, 860, 780, 40, 3), (3, 390, 830, 40, 3), (3, 480, 480, 40, 3), nep=("canh",), every=20)
    gio(k, (330, 270, 256, 470), (1180, 330 + 20, 1176, 196), (560, 780, 610, 640))
    do_dac(k, [("tru_loi", 540, 440), ("tru_loi", 740, 440), ("tru_loi", 540, 600), ("tru_loi", 740, 600), ("den_gio", 640, 420, 10), ("tru_loi", 890, 130), ("tru_loi", 1030, 130), ("tru_loi", 1010, 420), ("tru_loi", 1010, 560), ("tru_loi", 860, 900), ("tru_loi", 1060, 940), ("tru_loi", 560, 920), ("tru_loi", 280, 220), ("tru_loi", 140, 560),
               ("spike_den", 640, 140), ("spike_den", 480, 280), ("spike_den", 1220, 500), ("spike_den", 1040, 620), ("spike_den", 780, 420), ("spike_den", 260, 520), ("spike_den", 100, 500), ("spike_den", 980, 960), ("spike_den", 420, 950), ("da_sao", 1150, 160), ("da_sao", 560, 560), ("da_sao", 744, 918), ("quartz", 400, 120), ("quartz", 1240, 580), ("quartz", 860, 1000 - 30), ("quartz", 250, 660), ("quartz", 760, 540), ("quartz", 560, 380 + 20),
               ("skull", 600, 560), ("bones", 700, 480), ("vchest", 1230, 440), ("vchest", 340, 110), ("vsign", 1010, 180), ("vsign", 180, 650), ("lamp", 906, 96), ("lamp", 1014, 96), ("lamp", 132, 648), ("lamp", 132, 754), ("ruins", 200, 800 - 10), ("ruins", 1160, 230), ("stele", 640, 610), ("vtent", 1060, 180), ("vcamp", 1050, 214)])
    k.thu("s/6", (460, 230)); k.thu("s/15", (250, 740)); k.thu("s/15", (1000, 260)); k.dan("n/13", (920, 150), (1000, 150)); k.dan("n/7", (1062, 196), (1070, 180), cho=(5, 9))
    k.tinh_nuoc(); troi = k.wm.copy()
    k.nuoc_ = []
    k.nuoc(("e", 1080, 250 - 10, 46, 30), ("e", 430, 300, 60, 26), ("e", 760, 340, 0.1, 0.1), ("e", 700, 660, 74, 30), ("e", 1190, 700, 60, 34), ("e", 990, 780, 44, 26), ("e", 560, 1000 - 20, 50, 20), ("e", 90, 620, 40, 26), ("e", 520, 60 + 40, 60, 24), lac=30)
    k.tinh_nuoc(); ho = k.wm & ~tn.bin_dilate(troi, 14)
    k.wm = troi.copy(); k.tinh_duong(1.0)
    ho &= (k.f["dat"] > 1.35)
    troi_noi(k, 5, 0, False)
    k.wm = troi | ho
    k.rai([("spike_den", 4), ("boulder_den", 4), ("snag_dam", 3), ("quartz", 1.6), ("cairn", 1.2), ("bones", 1.2), ("skull", 0.8), ("tru_loi", 0.6), ("da_sao", 0.6), ("thorn", 1)], 118, 40, 9, nuoc=14)
    k.lop_nen(1.6, 0.14); k.manh(["#2a2a40", "#36364e"], 0.60, "n2", dam=0.6); k.manh(["#5e5a80", "#6e6a92"], 0.66, "n3", dam=0.4); k.ve_duong()
    k.wm = ho.copy(); k.ve_nuoc(7)
    d = tn.edt(~ho, 34)
    q = np.where(ho | troi, 0, np.exp(-d / 12.0)) * (d < 34)
    k.a += q[..., None] * hx("#8c7cff") * 0.5
    s = ho & (np.abs(k.n3 - 0.5) < 0.012)  # tia điện chạy trên mặt hồ
    k.a[s] = 246
    k.nut("#8c7cff", 0.0045, "n2", ~troi & ~ho); k.wm = troi | ho; k.co(1500, 1100); k.bong_cay(None, 0.28)
    k.wm = troi.copy(); k.ve_cau(); bien_may(k, GIONG, ("#16162a", "#26263e", "#3a3a56", "#565674"), 92, chop="#8c7cff"); k.chan |= ho; ve_gio(k, "#d8d0ff")
    for p in k.props:
        if p["f"] in ("quartz", "tru_loi"):
            k.quang(p["x"], p["y"], 44, "#9a86ff", 0.3)
    quang_den(k, 0.24); quang_lua(k, 0.24); k.quang(640, 520, 130, "#b8a8ff", 0.2); k.vien_toi(0.4)
    return k


# ================================================================ Đoạn Tinh Nhai
def pc_nhai():
    k = Khu("pc_nhai", "Đoạn Tinh Nhai", "troi", 1200, 960, 9505, NHAI, "Khu hiểm Thượng Không Phù Châu, Nguyên Anh Viên mãn: Đoạn Tinh Nhai, rìa đảo cao nhất, bụi sao trôi ngang chân, sợi chỉ khâu trời mắc ở cuối nhai.",
            hiem=True, amb=0xB0B0E4, vien=["sao_roi_nho", "boulder_den", "spike_den", "boulder_den"], deco=["gravel", "bones", "gravel"])
    k.spawn = (1050, 800)
    k.cong("ra", 1110, 800, "pc_loi", "tay")
    k.cong("sao", 448, 236, "ct_tram", "ra", need=dict(realm=[5, 1]))
    di = [(1200, 800), (1000, 800), (800, 840), (600, 800), (400, 830), (220, 720), (200, 500), (300, 340), (460, 260), (620, 250)]
    k.nuoc(("tru", ("l", di, 70), ("e", 640, 270, 236, 150), ("e", 600, 800, 160, 104), ("e", 220, 540, 130, 150), ("e", 970, 480, 180, 136), ("l", [(800, 840), (930, 660), (970, 480), (860, 340), (720, 270)], 60)), lac=46)
    k.kho(("hcn", 1060, 750, 1200, 850))
    k.duong(di, 44); k.duong([(800, 840), (930, 660), (970, 480), (860, 340), (720, 270)], 42); k.san(640, 286, 160, 96, "dat")
    k.bai("vuong", "den", "nga_mau", 1, 640, 310, 28, 4, "canh", 120, realm=4)
    loai_(k, "den", "tinh_nga", "nga", (5, 560, 830, 42, 4), (5, 250, 420, 42, 4), (5, 990, 420, 42, 4), nep=("dao",), every=18); loai_(k, "truc", "tinh_ve", "ve", (3, 930, 560, 42, 4), (3, 200, 640, 42, 4), (3, 680, 790, 40, 4), nep=("canh",), every=24); loai_(k, "da", "anh_khach", "anh", (4, 380, 820, 42, 4), (4, 860, 760 + 20, 40, 4), (4, 840, 350, 36, 4), nep=("dao", "ngu"), every=18)
    gio(k, (1060, 540, 780, 330), (290, 620, 500, 760))
    do_dac(k, [("to_nga", 640, 190, 0), ("den_gio", 500, 350, 10), ("sao_roi", 1060, 420, 16), ("sao_roi", 150, 540, 16), ("sao_roi", 480, 210, 16), ("sao_roi", 820, 210 + 20, 16), ("sao_roi", 640, 880 - 8, 16), ("sao_roi", 880, 440 - 30, 16), ("sao_roi_nho", 560, 380, 8), ("sao_roi_nho", 740, 370, 8), ("sao_roi_nho", 930, 730, 8), ("sao_roi_nho", 310, 760, 8), ("sao_roi_nho", 130, 440, 8), ("sao_roi_nho", 1100, 520, 8), ("sao_roi_nho", 450, 780, 8), ("sao_roi_nho", 734, 776, 8),
               ("da_sao", 880, 520), ("da_sao", 270, 560), ("lamp", 1064, 752), ("lamp", 1064, 850), ("vsign", 1016, 752), ("vchest", 440, 300), ("vchest", 830, 290), ("skull", 600, 350), ("bones", 700, 340), ("skull", 260, 700), ("bones", 900, 600), ("stele", 560, 220), ("stele", 730, 214)])
    k.thu("s/6", (960, 780), (1000, 820)); k.thu("s/6", (580, 760)); k.thu("s/6", (420, 300))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    troi_noi(k, 3, 0, False)
    k.rai([("sao_roi_nho", 2.4), ("boulder_den", 3), ("spike_den", 2.4), ("cairn", 1.4), ("bones", 1), ("skull", 0.8), ("snag_dam", 1)], 50, 42, 9, nuoc=16)
    k.lop_nen(1.5, 0.13); k.manh(["#5656a0", "#6868b0"], 0.62, "n2", dam=0.45); k.ve_duong(); k.nut("#a8a0f0", 0.0045, "n2", ~k.wm); k.co(900, 1200); k.bong_cay(None, 0.2); bien_may(k, SAO_DEM, ("#14142c", "#222244", "#363662", "#525288"), 84, sao=True); bui_sao(k, 900); ve_gio(k, "#d8e4ff")
    for p in k.props:
        if p["f"].startswith("sao_roi"):
            k.quang(p["x"], p["y"], 62 if p["f"] == "sao_roi" else 36, "#7ab8ff", 0.36)
    k.quang(640, 230, 170, "#ffe6a0", 0.26); quang_den(k, 0.24); k.vien_toi(0.45)
    return k


KHU = dict(pc_do=pc_do, pc_ruong=pc_ruong, pc_dien=pc_dien, pc_loi=pc_loi, pc_nhai=pc_nhai)
