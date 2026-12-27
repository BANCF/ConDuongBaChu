"""Vấn Tâm Tháp (T43, docs/48): lòng tháp tròn, sàn ngọc sẫm khảm hoa sen, tường cong phía bắc có cửa sổ hoa, ngoài là trời sao.

  python cong-cu/hinh/khu_thap.py          # ghi public/assets/nen/van_tam.webp và .nuoc.bin
  python cong-cu/hinh/khu_thap.py --xem    # chỉ ghi ảnh xem thử ở cong-cu/hinh/ra/khu-van_tam.png

Từ T101 nền dùng tranh vẽ tay: chạy file này xong phải chạy lại nen_dai_thap.py.
Bốn đại lục dùng chung một nền; dữ liệu khu viết tay ở src/data/the-gioi/van-tam.ts. Hình tháp ngoài phố vẽ ở ve_thap.py.
"""

import math
import os
import sys

import numpy as np

G = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, G)
from khu_moi import UNIT, Khu, hx, tn  # noqa: E402

W, H = 1000, 820
CX, CY, R = 500, 430, 330  # tâm sàn và bán kính ngang; bán kính dọc nhân 0,75 như mọi vòng trên đất
DEP = 0.75
CAO = 96  # tường cao bấy nhiêu đơn vị
MAU = dict(
    g=["#0c0a1c", "#120f28", "#1a1638", "#241d4a"], tuft="#0c0a1c", hi="#8f80d8", d=["#2a2644", "#37325a", "#474070"],
    s=["#2b2a44", "#3a3858", "#4b496e", "#605e88"], w=["#0c0a1c", "#120f28", "#1a1638", "#5a50a0"], shore="#3a3464",
    dot=["#8f80d8", "#4a4286"], moss="#3a4468", vien="#05040c",
)
VANG = [hx(c) for c in ("#4a3418", "#8a6430", "#cfa04c", "#ffe2a0")]


def troi_sao(k):
    """Khoảng không quanh tháp: mây sao tím lam và bụi sao."""
    rs = k.rs
    day = np.array([hx(c) for c in ("#070612", "#0c0a1e", "#14112e", "#1d1842")])
    v = np.clip((k.n1 * 0.62 + k.n2 * 0.38 - 0.5) * 1.8 + 0.5, 0, 0.999)
    k.a = day[np.clip((v * 3 + k.bay4 * 0.5 + 0.2).astype(int), 0, 3)].astype(float)
    for x, y, r, c in ((110, 170, 170, "#5a48c8"), (900, 230, 190, "#3a62c0"), (140, 690, 160, "#7a3cb0"), (880, 700, 170, "#4a50c8")):
        k.quang(x, y, r, c, 0.5)
    for _ in range(620):
        x, y = rs.randint(4, k.W - 6), rs.randint(4, k.H - 6)
        c = hx(("#6a60b0", "#9a90e0", "#e8e4ff")[rs.choice(3, p=(0.62, 0.28, 0.10))])
        n = 2 if rs.rand() < 0.16 else 1
        k.a[y : y + n, x : x + n] = c
    for _ in range(16):  # sao lớn có tia
        x, y = rs.randint(20, k.W - 20), rs.randint(20, k.H - 20)
        for d in range(-5, 6):
            k.a[y, x + d] = np.maximum(k.a[y, x + d], hx("#cfc8ff") * (1 - abs(d) / 6))
            k.a[y + d, x] = np.maximum(k.a[y + d, x], hx("#cfc8ff") * (1 - abs(d) / 6))


def tuong(k):
    """Tường cong nửa phía bắc: cột son, ô cửa hoa sáng đèn, hai gờ vàng trên dưới."""
    a = k.a
    cx, cy = k.px(CX, CY)
    rx, ry = (R + 10) * UNIT, (R + 10) * DEP * UNIT
    cao = CAO * UNIT
    u = np.clip((k.xx - cx) / rx, -1, 1)
    y0 = cy - ry * np.sqrt(1 - u * u)  # chân tường
    th = np.arcsin(u)  # 0 ở chính bắc, ±pi/2 ở hai đầu
    trong = (np.abs(k.xx - cx) < rx) & (k.yy < y0 + 2) & (k.yy > y0 - cao) & (k.yy < cy + 6)
    v = (y0 - k.yy) / cao  # 0 ở chân, 1 ở đỉnh
    T = np.array([hx(c) for c in ("#1b1734", "#262048", "#332b5e", "#433a78")])
    sang = 1 - np.abs(u) ** 2 * 0.55
    q = np.clip((sang * 2.6 + (k.n3 - 0.5) * 1.3 + k.bay4 * 0.5 - v * 0.5).astype(int), 0, 3)
    a[trong] = T[q][trong]
    # gạch: hàng ngang
    hang = np.mod((y0 - k.yy), 13) < 1.3
    a[trong & hang] *= 0.72
    # cột và cửa sổ chia theo góc
    n = 15
    o = (th / (math.pi / n)) + 0.5
    lech = np.abs(o - np.floor(o) - 0.5)  # 0 ở giữa ô, 0,5 ở cột
    be = np.cos(th) * math.pi / n * rx  # bề rộng một ô trên màn
    cua = trong & (lech * be < np.minimum(13, be * 0.30)) & (v > 0.30) & (v < 0.74 - (lech * be / 15) ** 2 * 0.08)
    khung = trong & ~cua & (lech * be < np.minimum(16, be * 0.36)) & (v > 0.27) & (v < 0.78)
    a[khung] = VANG[0] * 0.8 + np.array([10, 4, 8])
    den = np.array([hx(c) for c in ("#5a3c9c", "#8a62d8", "#c8a0ff", "#f4e2ff")])
    g = np.clip(((0.74 - v) * 3.6 + (1 - lech * be / 13) * 1.4 + k.bay4 * 0.6).astype(int), 0, 3)
    a[cua] = den[g][cua]
    # nan hoa cửa: ô trám
    dx = (o - np.floor(o) - 0.5) * be
    dy = y0 - k.yy
    nan = (np.mod(dx + dy, 9) < 1.4) | (np.mod(dx - dy, 9) < 1.4) | (np.abs(dx) < 0.8)
    a[cua & nan] = hx("#2a1c4a")
    cot = trong & ((0.5 - lech) * be < 6.0)
    c3 = np.array([hx(c) for c in ("#3c1430", "#6a2038", "#9c3440", "#c8584c")])
    t = np.clip((((0.5 - lech) * be / 6.0) * 2.0 + 0.8 + k.bay4 * 0.5).astype(int), 0, 3)
    a[cot] = c3[3 - t][cot]
    # gờ vàng đỉnh và chân tường
    for lo, hi in ((0.965, 1.0), (0.86, 0.885), (0.0, 0.05), (0.13, 0.15)):
        m = trong & (v >= lo) & (v < hi)
        a[m] = VANG[2]
        a[m & (v < lo + (hi - lo) * 0.4)] = VANG[1]
    m = trong & (v >= 0.885) & (v < 0.965)
    a[m] = hx("#1b1734")
    a[m & (np.mod(th * 60, 2) < 0.9)] = VANG[1]
    # mái chìm vào bóng tối phía trên
    m = (np.abs(k.xx - cx) < rx) & (k.yy <= y0 - cao) & (k.yy > y0 - cao - 26) & (k.yy < cy)
    f = np.clip((y0 - cao - k.yy) / 26, 0, 1)[..., None]
    a[m] = (hx("#0e0b20") * (1 - f) + a * f)[m]


def san(k):
    """Sàn ngọc sẫm: đá xếp vành, hoa sen tám cánh khảm vàng, mặt gương giữa sàn soi một vầng trăng."""
    a = k.a
    cx, cy = k.px(CX, CY)
    dx, dy = (k.xx - cx) / UNIT, (k.yy - cy) / UNIT / DEP
    r, th = np.hypot(dx, dy), np.arctan2(dy, dx)
    # gờ sàn dày ở mép nam
    trong = r < R + 10
    day = np.zeros_like(trong)
    for i in range(1, 27):
        m = np.zeros_like(trong)
        m[i:] = trong[:-i]
        day |= m & ~trong & ~day
    m = day & (k.yy > cy)
    sau = np.clip((r - R - 10) / 34, 0, 1)
    a[m] = (hx("#2a2350") * (1 - sau[..., None]) + hx("#0a0818") * sau[..., None])[m]
    S = np.array([hx(c) for c in ("#1d2038", "#272b4a", "#32375e", "#3f4674")])
    noi = k.n3 * 0.5 + k.n2 * 0.5
    mat = S[np.clip(((noi - 0.5) * 2.6 + 1.5 + k.bay4 * 0.5).astype(int), 0, 3)]
    a[trong] = mat[trong]
    vanh = ((112, 168, 20), (168, 226, 28), (252, 292, 40), (292, R - 4, 48))
    khe = np.zeros_like(trong)
    for i, (r0, r1, n) in enumerate(vanh):
        lech = (i % 2) * math.pi / n
        q = np.abs(((th + lech) * n / (2 * math.pi)) % 1.0 - 0.5) * 2 * math.pi / n * r
        khe |= (r > r0) & (r < r1) & (q > math.pi / n * r - 0.8)
        o = np.floor((th + lech) * n / (2 * math.pi) + 0.5).astype(int) % n
        sac = np.array([k.rs.uniform(0.86, 1.14) for _ in range(n)])
        mm = (r > r0) & (r < r1)
        a[mm] = (a * sac[o][..., None])[mm]
    a[khe & trong] = hx("#14162a")
    # vành khảm vàng và vành văn mây giữa hai vành đá
    for q, w in ((R + 7, 2.6), (252, 1.3), (226, 1.3), (112, 1.6), (62, 1.4)):
        a[(np.abs(r - q) < w) & trong] = VANG[2]
        a[(np.abs(r - q + w) < 0.7) & trong] = VANG[0]
    m = (r > 227.5) & (r < 250.5)
    a[m] = a[m] * 0.5 + hx("#1a1540") * 0.5
    n = 36
    t = (th * n / (2 * math.pi)) % 1.0 - 0.5
    may = m & (np.abs(np.hypot(t * 2 * math.pi / n * r * 1.0, (r - 239) * 1.0) - 7.2) < 1.3) & (r > 236)
    a[may] = VANG[1]
    # hoa sen tám cánh: cánh là giao của hai vòng tròn, viền vàng, lòng tím sáng dần ra đầu cánh
    canh, vien = np.zeros_like(trong), np.zeros_like(trong)
    for lop, (n, r0, r1, be) in enumerate(((8, 66, 218, 0.50), (8, 66, 176, 0.40))):
        for i in range(n):
            g = (i + (0.5 if lop == 0 else 0)) * 2 * math.pi / n
            x, y = dx * math.cos(g) + dy * math.sin(g), -dx * math.sin(g) + dy * math.cos(g)
            t = np.clip((x - r0) / (r1 - r0), 0, 1)
            rong = np.sin(np.clip(t, 0, 1) ** 0.72 * math.pi) * (r1 - r0) * be * 0.5
            c = (x > r0) & (x < r1) & (np.abs(y) < rong)
            e = c & (np.abs(y) > rong - 2.0)
            f = c & ~e
            mau = np.array([hx("#2c2562"), hx("#40348c"), hx("#5c4cba")] if lop == 0 else [hx("#3a2f7c"), hx("#5546ac"), hx("#7c6ade")])
            q = np.clip((t * 2.3 + (1 - np.abs(y) / (rong + 1e-3)) * 0.8 + k.bay4 * 0.5 - 0.3).astype(int), 0, 2)
            a[f] = mau[q][f]
            gan = f & (np.abs(y) < 0.9) & (t < 0.86)
            a[gan] = a[gan] * 0.6 + hx("#c0b0ff") * 0.4
            a[e] = VANG[2]
            canh |= c
            vien |= e
    # mặt gương giữa: nước đen soi trăng
    g = r < 60
    q = np.clip((60 - r) / 60, 0, 1)
    a[g] = (hx("#0e1230") * (1 - q[..., None]) + hx("#1c2660") * q[..., None])[g]
    tr = np.hypot(dx + 6, (dy + 4)) < 25
    a[tr] = hx("#cfd8ff")
    tr2 = np.hypot(dx - 6, (dy + 10)) < 22
    a[tr & tr2] = hx("#1a2358")
    a[g & (np.abs(np.mod(r + k.n3 * 10, 15) - 7) < 0.55) & (r > 28)] = hx("#4a5cb0")
    # ánh đèn tường hắt xuống sàn, tối dần về mép nam
    sang = np.clip(1.10 - (k.yy - cy) / (k.H * 0.62) * 0.42, 0.72, 1.24)
    a[trong] = (a * sang[..., None])[trong]
    # bóng chân tường
    sat = np.clip((R + 10 - r) / 26, 0, 1)
    m = trong & (k.yy < cy)
    a[m] = (a * (0.55 + 0.45 * sat[..., None]))[m]
    for i in range(-6, 7):  # vệt sáng dưới cửa sổ
        g = i * math.pi / 15
        x, y = CX + math.sin(g) * (R - 34), CY - math.cos(g) * (R - 34) * DEP
        k.quang(x, y, 26, "#8a6ce0", 0.30)
    k.quang(CX, CY, 120, "#7a86ff", 0.20)


def cua(k):
    """Bậc xuống cửa ra ở mép nam."""
    a = k.a
    x0, y0 = k.px(CX - 40, CY + (R + 6) * DEP - 8)
    x1, y1 = k.px(CX + 40, 716)
    x0, x1, y0, y1 = int(x0), int(x1), int(y0), int(y1)
    y = y0
    while y < y1:
        e = min(y1, y + 13)
        t = hx("#474e80") * k.rs.uniform(0.92, 1.06)
        a[y:e, x0:x1] = t
        a[y : y + 2, x0:x1] = VANG[2]
        a[e - 3 : e, x0:x1] = t * 0.5
        y = e
    for w in (x0 - 9, x1):
        a[y0 : y1 + 6, w : w + 9] = hx("#2c2654")
        a[y0 : y1 + 6, w : w + 2] = VANG[1]
        a[y1 + 6 : y1 + 16, w : w + 9] = hx("#100d24")
    a[y1 : y1 + 12, x0:x1] = hx("#161230")


def van_tam():
    k = Khu("van_tam", "Vấn Tâm Tháp", "tuyet", W, H, 4343, MAU)
    k.wm = np.zeros((k.H, k.W), bool)
    troi_sao(k)
    tuong(k)
    san(k)
    cua(k)
    cx, cy = k.px(CX, CY)
    di = np.hypot((k.xx - cx) / ((R - 6) * UNIT), (k.yy - cy) / ((R - 6) * DEP * UNIT)) < 1
    x0, y0 = k.px(CX - 38, CY + 150)
    x1, y1 = k.px(CX + 38, 712)
    di |= (k.xx > x0) & (k.xx < x1) & (k.yy > y0) & (k.yy < y1)
    k.chan = ~di
    k.vien_toi(0.6)
    return k


if __name__ == "__main__":
    k = van_tam()
    from PIL import Image

    os.makedirs(os.path.join(G, "ra"), exist_ok=True)
    Image.fromarray(np.clip(k.a, 0, 255).astype("uint8")).save(os.path.join(G, "ra", "khu-van_tam.png"))
    if "--xem" not in sys.argv:
        k.luu_nen()
