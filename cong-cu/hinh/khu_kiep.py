"""Vấn Kiếp Đài (T03, docs/12): đài đá tròn trên đỉnh núi, bốn bề là biển mây giông. Bốn đại lục dùng chung một nền.

  python cong-cu/hinh/khu_kiep.py          # ghi public/assets/nen/van_kiep.webp và .nuoc.bin
  python cong-cu/hinh/khu_kiep.py --xem    # chỉ ghi ảnh xem thử ở cong-cu/hinh/ra/khu-van_kiep.png

Từ T101 nền dùng tranh vẽ tay: chạy file này xong phải chạy lại nen_dai_thap.py.
Dữ liệu khu viết tay ở src/data/the-gioi/van-kiep.ts vì bốn khu chỉ khác đại lục và cổng ra.
"""

import math
import os
import sys

import numpy as np

G = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, G)
from khu_moi import UNIT, Khu, hx, tn  # noqa: E402

W, H = 900, 720
CX, CY, R = 450, 330, 215  # tâm đài và bán kính ngang; bán kính dọc nhân 0,75 như mọi vòng trên đất
MAU = dict(
    g=["#141a2e", "#1b2340", "#253052", "#313e66"], tuft="#141a2e", hi="#8aa0d8", d=["#4a4f66", "#5a6078", "#6e758e"],
    s=["#3c4258", "#4e556e", "#666e88", "#8790aa"], w=["#141a2e", "#1b2340", "#253052", "#7f93cc"], shore="#46506e",
    dot=["#8fa4d8", "#56649a"], moss="#4a5a78", vien="#080c18",
)


def dam_may(k, x, y, r, lo, hi, dam=0.9, chan=0.55):
    """Một đám mây: nhiều cục tròn chồng nhau, đỉnh tròn hứng sáng, chân bẹt mờ dần vào nền."""
    rs = k.rs
    n = rs.randint(6, 10)
    x0, x1, y0, y1 = int(max(0, x - r * 2.3)), int(min(k.W, x + r * 2.3)), int(max(0, y - r * 1.5)), int(min(k.H, y + r * 0.8))
    if x1 - x0 < 6 or y1 - y0 < 6:
        return
    xx, yy = k.xx[y0:y1, x0:x1], k.yy[y0:y1, x0:x1]
    z = np.zeros_like(xx)
    lum = np.zeros_like(xx)
    for i in range(n):
        u = (i / (n - 1) - 0.5) * 2
        q = r * (1 - 0.55 * abs(u) ** 1.4) * rs.uniform(0.62, 0.95)
        cx, cy = x + u * r * 1.45 + rs.uniform(-0.1, 0.1) * r, y - q * 0.42 - rs.uniform(0, 0.28) * r * (1 - abs(u))
        dx, dy = (xx - cx) / q, (yy - cy) / (q * 0.86)
        d2 = dx * dx + dy * dy + (k.n3[y0:y1, x0:x1] - 0.5) * 0.34
        h = np.sqrt(np.clip(1 - d2, 0, 1)) * q
        m = h > z
        z[m] = h[m]
        lum[m] = (-dy * 0.62 - dx * 0.26 + np.sqrt(np.clip(1 - d2, 0, 1)) * 0.28)[m]
    m = z > 0
    t = np.clip(lum * 0.72 + 0.36 + (k.bay4[y0:y1, x0:x1] - 0.5) * 0.2, 0, 0.999)
    t = np.floor(t * 6) / 5
    o = np.clip(z / (r * 0.16), 0, 1) * dam
    o *= np.clip((y + r * 0.12 - yy) / (r * chan) + 0.15, 0, 1)
    lo, hi = hx(lo), hx(hi)
    c = lo + (hi - lo) * t[..., None]
    v = k.a[y0:y1, x0:x1]
    v[m] = (v * (1 - o[..., None]) + c * o[..., None])[m]


def troi_may(k):
    """Biển mây giông: ba lớp mây chồng từ xa tới gần, sâu trong có ánh chớp tím."""
    rs = k.rs
    day = np.array([hx(c) for c in ("#0f1428", "#161d3a", "#1e284c", "#28345e")])
    v = np.clip((k.n1 * 0.6 + k.n2 * 0.4 - 0.5) * 1.6 + 0.5, 0, 0.999)
    k.a = day[np.clip((v * 3 + k.bay4 * 0.4 + 0.2).astype(int), 0, 3)].astype(float)
    for x, y, r, c in ((120, 180, 190, "#6a5ad0"), (790, 250, 170, "#5a78e0"), (240, 640, 160, "#4a66c8"), (720, 610, 200, "#7a5ac8")):
        k.quang(x, y, r, c, 0.6)
    cx, cy = k.px(CX, CY)
    for n, r0, r1, lo, hi, dam in ((70, 60, 120, "#1a2244", "#3d4b82", 0.8), (62, 46, 92, "#222c56", "#5e70ae", 0.85), (46, 34, 70, "#2c3868", "#8a9cd6", 0.9)):
        ds = []
        for _ in range(n):
            ds.append((rs.uniform(-20, k.H + 60), rs.uniform(-40, k.W + 40), rs.uniform(r0, r1)))
        for y, x, r in sorted(ds):
            if abs(x - cx) / 330 + abs(y - cy - 40) / 280 > 1:
                dam_may(k, x, y, r, lo, hi, dam)


def nui(k):
    """Đỉnh núi đá đội đài: mặt trên hẹp quanh đài, vách dốc thu nhỏ dần xuống dưới, chân chìm trong mây."""
    rs = k.rs
    cx, cy = k.px(CX, CY)
    rx, ry = (R + 34) * UNIT, (R * 0.75 + 30) * UNIT
    F = np.array([hx(c) for c in ("#0f1428", "#192038", "#262f4c", "#38425f", "#4c5776")])
    T = np.array([hx(c) for c in ("#3a4058", "#474e68", "#565e7a", "#68708c")])
    lech = (k.n2 - 0.5) * 0.18 + (k.n3 - 0.5) * 0.07
    cao = 250
    # chỉ tính trong khung quanh núi cho nhanh
    a0, a1, b0, b1 = int(cx - rx * 1.25), int(cx + rx * 1.25), int(cy - ry * 1.3), int(min(k.H, cy + ry * 1.3 + cao))
    o = np.s_[b0:b1, a0:a1]
    XX, YY, N3, B4, LE, A = k.xx[o], k.yy[o], k.n3[o], k.bay4[o], lech[o], k.a[o]
    # vách: xếp các lát ngang từ dưới lên, càng xuống càng thu vào
    for i in range(cao, 0, -2):
        q = 1 - 0.36 * (i / cao) ** 0.8
        g = np.arctan2(YY - cy - i, XX - cx)
        go = 0.045 * np.sin(g * 9 + 1.3) + 0.03 * np.sin(g * 17 + i * 0.02) + 0.02 * np.sin(g * 31)
        e = np.hypot((XX - cx) / (rx * q), (YY - cy - 6 - i) / (ry * q)) + go + LE * 0.6
        m = (e < 1) & (e > 0.9)
        soc = np.sin(g * 26 + np.sin(i * 0.05) * 1.4) * 0.8 + np.sin(g * 57) * 0.4
        tang = 0.7 if (i // 14) % 3 == 0 else 0.0
        t = np.clip(2.6 - i / cao * 2.2 + soc + tang + (N3 - 0.5) * 1.6 + B4 * 0.5 - np.cos(g) * 0.7, 0, 4.99).astype(int)
        A[m] = F[t][m]
    # lối bậc đá phía nam: một gờ núi hẹp
    x0, y0 = k.px(CX - 46, CY + 130)
    x1, y1 = k.px(CX + 46, 622)
    o = np.s_[int(y1 - 140) : k.H, int(x0 - 30) : int(x1 + 30)]
    XX, YY, N2, N3, B4, A = k.xx[o], k.yy[o], k.n2[o], k.n3[o], k.bay4[o], k.a[o]
    for i in range(190, 0, -2):
        q = 14 * (i / 190)
        m = (np.abs(XX - (x0 + x1) / 2) < (x1 - x0) / 2 - q + (N3 - 0.5) * 22) & (YY > y1 - 130 + i) & (YY < y1 + i + (N2 - 0.5) * 16)
        soc = np.sin(XX * 0.16 + np.sin(i * 0.05)) * 0.9
        t = np.clip(2.5 - i / 190 * 2.2 + soc + (N3 - 0.5) * 1.6 + B4 * 0.5, 0, 4.99).astype(int)
        A[m] = F[t][m]
    e = np.hypot((k.xx - cx) / rx, (k.yy - cy - 6) / ry) + lech
    M = e < 1
    M |= (k.xx > x0 + (k.n3 - 0.5) * 30) & (k.xx < x1 + (k.n3 - 0.5) * 30) & (k.yy > y0) & (k.yy < y1 + (k.n2 - 0.5) * 14)
    t = np.clip((k.n2 * 0.6 + k.n3 * 0.4 - 0.5) * 2.6 + 0.5, 0, 0.999) * 4 + k.bay4 * 0.5
    k.a[M] = T[np.clip(t.astype(int), 0, 3)][M]
    k.a[M & ~tn.bin_erode(M, 2)] = hx("#8a94b4")
    # mây bám quanh chân núi, càng thấp càng dày
    ds = []
    for _ in range(54):
        g = rs.uniform(-0.15, math.pi + 0.15)
        q = rs.uniform(0.86, 1.22)
        ds.append((cy + 190 + math.sin(g) * ry * q * rs.uniform(0.85, 1.1), cx + math.cos(g) * rx * q, rs.uniform(44, 92)))
    for y, x, r in sorted(ds):
        if y - r * 1.1 > cy + math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2)) * ry + 40 and not (abs(x - cx) < 100 + r and y - r * 1.1 < y1 + 40):
            dam_may(k, x, y, r, "#2a3666", "#8c9ed8", 0.92)
    for dx, dy, r in ((-70, 196, 74), (74, 204, 78), (0, 236, 92)):
        dam_may(k, (x0 + x1) / 2 + dx, y1 + dy, r, "#2a3666", "#8c9ed8", 0.96, 0.9)


def dai(k):
    """Đài đá tròn: vành ngoài, tám ô quẻ, vành sấm văn, mặt giữa rạn vết sét."""
    a = k.a
    cx, cy = k.px(CX, CY)
    dx, dy = (k.xx - cx) / UNIT, (k.yy - cy) / UNIT / 0.75
    r = np.hypot(dx, dy)
    th = np.arctan2(dy, dx)
    S = np.array([hx(c) for c in ("#434a63", "#555d79", "#6b7490", "#828ca8")])
    noi = k.n3 * 0.55 + k.n2 * 0.45
    mat = S[np.clip(((noi - 0.5) * 3.0 + 1.6 + k.bay4 * 0.5).astype(int), 0, 3)]
    trong = r < R
    # gờ đài nổi: mép nam dày 9 điểm ảnh
    day = np.zeros_like(trong)
    for i in range(1, 11):
        m = np.zeros_like(trong)
        m[i:] = trong[:-i]
        day |= m
    day &= ~trong
    a[day] = hx("#262c42")
    a[trong] = mat[trong]
    vong = lambda q, w: np.abs(r - q) < w
    # các tấm đá xếp theo vành: khe ngang theo vòng, khe dọc theo góc, so le từng vành
    khe = np.zeros_like(trong)
    for i, (r0, r1, n) in enumerate(((58, 92, 12), (92, 128, 16), (166, 196, 32), (196, R - 6, 40))):
        lech = (i % 2) * math.pi / n
        q = np.abs(((th + lech) * n / (2 * math.pi)) % 1.0 - 0.5) * 2 * math.pi / n * r
        khe |= (r > r0) & (r < r1) & (q > math.pi / n * r - 0.9)
        khe |= vong(r0, 0.8)
    a[khe & trong] = hx("#2f354c")
    # tấm đá sáng tối khác nhau
    for i, (r0, r1, n) in enumerate(((58, 92, 12), (92, 128, 16), (166, 196, 32), (196, R - 6, 40))):
        lech = (i % 2) * math.pi / n
        o = np.floor((th + lech) * n / (2 * math.pi) + 0.5).astype(int) % n
        sac = np.array([k.rs.uniform(0.9, 1.1) for _ in range(n)])
        m = (r > r0) & (r < r1) & ~khe
        a[m] = (a * sac[o][..., None])[m]
    # vành quẻ 128..166: nền sẫm, tám quẻ khắc phát sáng xanh
    m = (r > 128) & (r < 166)
    a[m] = a[m] * 0.62 + hx("#1e2540") * 0.38
    vien = hx("#8a94b4")
    for q in (58, 128, 166, R - 5):
        a[vong(q, 1.5)] = vien
        a[vong(q - 2.2, 0.7)] = hx("#2a3048")
    que = ("111", "110", "101", "100", "011", "010", "001", "000")
    sang = np.zeros_like(trong)
    for i, vach in enumerate(que):
        g = -math.pi / 2 + i * math.pi / 4
        # tọa độ trong ô: u dọc theo vòng, v hướng ra ngoài
        u = -dx * math.sin(g) + dy * math.cos(g)
        v = dx * math.cos(g) + dy * math.sin(g)
        for j, c in enumerate(vach):
            q = (np.abs(v - (137 + j * 10)) < 2.6) & (np.abs(u) < 19)
            if c == "0":
                q &= np.abs(u) > 3.6
            sang |= q
        # vạch ngăn giữa hai quẻ
        g2 = g + math.pi / 8
        u2 = -dx * math.sin(g2) + dy * math.cos(g2)
        v2 = dx * math.cos(g2) + dy * math.sin(g2)
        sang |= (np.abs(u2) < 1.2) & (v2 > 134) & (v2 < 160)
    # mặt giữa: vòng sấm văn vuông góc và vết sét rạn
    n = 16
    t = (th * n / (2 * math.pi)) % 1.0
    sam = (r > 40) & (r < 54)
    sang |= sam & ((np.abs(r - 41.5) < 1.2) & (t < 0.8) | (np.abs(r - 52.5) < 1.2) & (t > 0.2) | (np.abs(t - 0.2) < 0.035) & (r > 46) | (np.abs(t - 0.8) < 0.035) & (r < 48))
    a[sang & trong] = hx("#9fd0ff")
    vien_s = tn.bin_dilate(sang & trong, 2) & ~sang & trong
    a[vien_s] = a[vien_s] * 0.55 + hx("#2c4a86") * 0.45
    # vết sét cháy nứt từ tâm ra
    for i in range(7):
        g = i * 2 * math.pi / 7 + k.rs.uniform(-0.3, 0.3)
        x, y = 0.0, 0.0
        dai_ = k.rs.uniform(60, 185)
        while math.hypot(x, y) < dai_:
            g2 = g + k.rs.uniform(-0.9, 0.9)
            nx, ny = x + math.cos(g2) * 9, y + math.sin(g2) * 9
            for f in np.linspace(0, 1, 16):
                X, Y = int(cx + (x + (nx - x) * f) * UNIT), int(cy + (y + (ny - y) * f) * UNIT * 0.75)
                a[Y : Y + 2, X : X + 2] = hx("#232840")
                a[Y + 2, X : X + 2] = np.minimum(255, a[Y + 2, X : X + 2] * 1.16)
            x, y = nx, ny
    # vết cháy đen của những người từng độ kiếp
    for _ in range(9):
        g, q = k.rs.uniform(0, 6.28), k.rs.uniform(20, 185)
        X, Y, s = cx + math.cos(g) * q * UNIT, cy + math.sin(g) * q * UNIT * 0.75, k.rs.uniform(9, 20)
        e = np.hypot((k.xx - X) / (s * 1.5), (k.yy - Y) / s) + (k.n3 - 0.5) * 0.9
        o = np.clip(1 - e, 0, 1) * 0.6
        a *= 1 - o[..., None] * trong[..., None]
    # sáng mép tây bắc, tối mép đông nam cho đài có khối
    bong = np.clip((-dx - dy) / (R * 1.5), -1, 1) * 0.12
    a[trong] = (a * (1 + bong[..., None]))[trong]


def bac(k):
    """Lối bậc đá từ đài xuống cổng phía nam."""
    a = k.a
    x0, y0 = k.px(CX - 34, CY + R * 0.75 - 4)
    x1, y1 = k.px(CX + 34, 612)
    x0, x1, y0, y1 = int(x0), int(x1), int(y0), int(y1)
    y = y0
    while y < y1:
        e = min(y1, y + 13)
        t = hx("#6b7490") * k.rs.uniform(0.92, 1.06)
        a[y:e, x0:x1] = t
        a[y : y + 2, x0:x1] = np.minimum(255, t * 1.22)
        a[e - 3 : e, x0:x1] = t * 0.52
        for _ in range(3):
            q = k.rs.randint(x0 + 6, x1 - 12)
            a[y + 4 : e - 3, q : q + 1] = t * 0.72
        y = e
    for w in (x0 - 8, x1):
        a[y0 + 4 : y1, w : w + 8] = hx("#4a5270")
        a[y0 + 4 : y1, w : w + 2] = hx("#8a94b4")
        a[y1 : y1 + 8, w : w + 8] = hx("#262c42")
    # sân nhỏ trước cổng
    cx, cy = k.px(CX, 612)
    e = np.hypot((k.xx - cx) / (56 * UNIT), (k.yy - cy) / (30 * UNIT))
    m = e < 1
    a[m] = (np.array([hx(c) for c in ("#4e556e", "#5d6580", "#717a96")])[np.clip(((k.n3 - 0.5) * 3 + 1.2 + k.bay4 * 0.4).astype(int), 0, 2)])[m]
    a[(e >= 0.93) & m] = hx("#8a94b4")


def van_kiep():
    k = Khu("van_kiep", "Vấn Kiếp Đài", "tuyet", W, H, 911, MAU)
    k.wm = np.zeros((k.H, k.W), bool)
    troi_may(k)
    nui(k)
    dai(k)
    bac(k)
    # chỉ đứng được trên mặt đài, bậc đá và sân cổng
    cx, cy = k.px(CX, CY)
    di = np.hypot((k.xx - cx) / ((R - 3) * UNIT), (k.yy - cy) / ((R - 3) * 0.75 * UNIT)) < 1
    x0, y0 = k.px(CX - 32, CY + 100)
    x1, y1 = k.px(CX + 32, 620)
    di |= (k.xx > x0) & (k.xx < x1) & (k.yy > y0) & (k.yy < y1)
    sx, sy = k.px(CX, 612)
    di |= np.hypot((k.xx - sx) / (54 * UNIT), (k.yy - sy) / (28 * UNIT)) < 1
    k.chan = ~di
    k.vien_toi(0.55)
    return k


if __name__ == "__main__":
    k = van_kiep()
    k.spawn = (CX, 560)
    from PIL import Image

    Image.fromarray(np.clip(k.a, 0, 255).astype("uint8")).save(os.path.join(G, "ra", "khu-van_kiep.png"))
    if "--xem" not in sys.argv:
        k.luu_nen()
