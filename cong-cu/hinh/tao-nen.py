"""Sinh nền đất các vùng và các khu thế giới kèm mặt nạ nước vào public/assets/nen/.

Chạy:
  python3 cong-cu/hinh/tao-nen.py        # sinh tất cả (4 sân cũ + các khu thế giới)
  python3 cong-cu/hinh/tao-nen.py khu    # chỉ sinh các khu thế giới (giữ nguyên 4 sân cũ)
  python3 cong-cu/hinh/tao-nen.py bt_thon bt_nguyen bt_dong
Cần: pip install pillow numpy (không bắt buộc scipy).
"""

import math
import os
import sys
import numpy as np
from PIL import Image

try:
    from scipy import ndimage as _nd
except ImportError:
    _nd = None

G = os.path.dirname(os.path.abspath(__file__))
O = G + "/../../public/assets/nen/"
KIEM = G + "/ra/"
os.makedirs(KIEM, exist_ok=True)

UNIT = 1.6
OX, OY = 192, 176
PW, PH = 1152, 896
W, H = PW + 2 * OX, PH + 2 * OY
CX, CY = W / 2, H / 2
hx = lambda h: np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47


# ---- hình thái học & biến đổi khoảng cách (dùng scipy nếu có, không thì numpy thuần)
def _dilate1(m):
    p = np.pad(m, 1, mode="edge")
    return p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]


def _erode1(m):
    p = np.pad(m, 1, mode="edge")
    return p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]


def bin_dilate(m, iterations=1):
    if _nd is not None:
        return _nd.binary_dilation(m, iterations=iterations)
    out = m.astype(bool)
    for _ in range(iterations):
        out = _dilate1(out)
    return out


def bin_erode(m, iterations=1):
    if _nd is not None:
        return _nd.binary_erosion(m, iterations=iterations)
    out = m.astype(bool)
    for _ in range(iterations):
        out = _erode1(out)
    return out


def bin_open(m, iterations=1):
    if _nd is not None:
        return _nd.binary_opening(m, iterations=iterations)
    return bin_dilate(bin_erode(m, iterations), iterations)


def bin_close(m, iterations=1):
    if _nd is not None:
        return _nd.binary_closing(m, iterations=iterations)
    return bin_erode(bin_dilate(m, iterations), iterations)


def edt(m, max_d=40):
    if _nd is not None:
        return _nd.distance_transform_edt(m)
    # Chamfer 8 hướng giới hạn max_d (đủ cho độ sâu bờ nước trong game, rất nhanh bằng numpy thuần)
    d = np.where(m, float(max_d), 0.0).astype(np.float32)
    s2 = np.float32(1.4142135)
    for _ in range(max_d):
        p = np.pad(d, 1, mode="edge")
        cand = np.minimum(
            np.minimum(p[:-2, 1:-1], p[2:, 1:-1]),
            np.minimum(p[1:-1, :-2], p[1:-1, 2:]),
        ) + np.float32(1.0)
        diag = np.minimum(
            np.minimum(p[:-2, :-2], p[:-2, 2:]),
            np.minimum(p[2:, :-2], p[2:, 2:]),
        ) + s2
        nd_ = np.minimum(d, np.minimum(cand, diag))
        if np.array_equal(nd_, d):
            break
        d = nd_
    return d


R = {
    "tuyet": dict(
        g=["#7f9db4", "#9db8c9", "#bcd1dc", "#d9e6ea"],
        tuft="#6f8ea6",
        hi="#f2f8f8",
        d=["#5f7389", "#71879b", "#8399ab"],
        s=["#4d5a70", "#66758b", "#8090a4", "#a4b3c1"],
        w=["#4a86a8", "#6aa6c0", "#8fc4d4", "#d4eef2"],
        shore="#e9f4f5",
        dot=["#eef6f6", "#8aa6bb"],
        moss="#d5e3e8",
    ),
    "truc": dict(
        g=["#1d4437", "#275241", "#32644a", "#437a51"],
        tuft="#17382f",
        hi="#6da35c",
        d=["#5a4a35", "#6b583c", "#7d6846"],
        s=["#3f4550", "#585c63", "#73757a", "#94938f"],
        w=["#1c4f66", "#23627a", "#348096", "#8fc9bd"],
        shore="#8a7a52",
        dot=["#8dbb5e", "#c9b55a"],
        moss="#4b7a45",
    ),
    "viem": dict(
        g=["#5c2e2c", "#7a3d30", "#985236", "#b56a40"],
        tuft="#3b1d22",
        hi="#c98245",
        d=["#452a2e", "#573334", "#6a4038"],
        s=["#42303a", "#634649", "#845c56", "#a87a68"],
        w=["#a02b1c", "#d8501f", "#f58a2c", "#ffd76a"],
        shore="#2c181d",
        dot=["#c96f3a", "#31191f"],
        moss="#6e3a2c",
    ),
    "dao": dict(
        g=["#28574f", "#336a58", "#437f61", "#5b986a"],
        tuft="#1f463f",
        hi="#8cc07c",
        d=["#8a7355", "#a08762", "#b89d74"],
        s=["#514f66", "#6e6a80", "#8e889b", "#b4adb8"],
        w=["#1f5479", "#286b91", "#3c8dab", "#a5dcd6"],
        shore="#d9c08c",
        dot=["#f2a7b8", "#ffd9df"],
        moss="#5b8a63",
    ),
}


def noise(rs, s, oct=4, w=W, h=H):
    o = np.zeros((h, w))
    a = 1
    t = 0
    for _ in range(oct):
        g = rs.rand(int(h / s) + 4, int(w / s) + 4).astype("float32")
        o += (
            a
            * np.array(Image.fromarray(g).resize((int(g.shape[1] * s), int(g.shape[0] * s)), Image.BICUBIC))[
                :h, :w
            ]
        )
        t += a
        a *= 0.5
        s = max(2, s / 2)
    o /= t
    return (o - o.min()) / (o.max() - o.min())


def make(k, seed):
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    bay = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W]
    r = R[k]
    rs = np.random.RandomState(seed)
    n1, n2, n3 = noise(rs, 170), noise(rs, 60), noise(rs, 26, 3)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.5 + 0.5, 0, 0.999) * 3 + bay * 0.34 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    def tuft(x, y, c1, c2, n):
        for i in range(n):
            q = x + i * 2 - n + rs.randint(-1, 2)
            h = rs.randint(3, 7)
            for j in range(h):
                X = int(q + (j * 0.4 if i > n / 2 else -j * 0.4) * (i != n // 2))
                Y = int(y - j)
                if 0 <= X < W and 0 <= Y < H:
                    a[Y, X] = hx(c2 if j >= h - 1 - (h > 3) else c1)

    for _ in range(5200):
        x, y = rs.randint(4, W - 4), rs.randint(6, H - 4)
        if n2[y, x] > 0.46 or rs.rand() < 0.15:
            tuft(x, y, r["tuft"], r["g"][3] if rs.rand() < 0.7 else r["hi"], rs.randint(2, 5))
    for _ in range(1500):
        x, y = rs.randint(4, W - 4), rs.randint(4, H - 4)
        if n3[y, x] > 0.55:
            c = hx(r["dot"][rs.randint(2)])
            a[y, x] = c
            if rs.rand() < 0.5:
                a[y, x + 1] = c
            if rs.rand() < 0.3:
                a[y + 1, x] = c * 0.8
    px, py = np.abs(xx - CX + (n1 - 0.5) * 60), np.abs(yy - CY + (n1 - 0.5) * 40)
    road = np.minimum(px / 74, py / 58)
    el = np.hypot((xx - CX) / 350, (yy - CY) / 252)
    f = np.minimum(road, el) + (n3 - 0.5) * 0.42 + (n2 - 0.5) * 0.2
    dirt = f < 1.16
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 2 + 0.5, 0, 0.999) * 2 + bay * 0.5 + 0.3
    a[dirt] = D[np.clip(td.astype(int), 0, 2)][dirt]
    rim = dirt & ~bin_erode(dirt, iterations=2)
    a[rim] = D[0] * 0.8
    up = dirt & ~np.roll(dirt, 2, 0)
    a[up] = D[0] * 0.62
    out = bin_dilate(dirt) & ~dirt
    a[out] = hx(r["g"][3])
    for _ in range(900):
        x, y = rs.randint(4, W - 6), rs.randint(4, H - 6)
        if dirt[y, x] and dirt[y + 2, x + 3]:
            w = rs.randint(1, 4)
            a[y : y + 1, x : x + w] = D[2] * 1.12
            a[y + 1, x : x + w] = D[0] * 0.8
    S = np.array([hx(c) for c in r["s"]])
    sw_, sh_ = 30, 15
    for j in range(-1, H // sh_ + 1):
        x = -(j % 2) * 15 - rs.randint(0, 3)
        while x < W:
            w = sw_ + rs.randint(-6, 9)
            y = j * sh_
            cxx, cyy = int(np.clip(x + w / 2, 0, W - 1)), int(np.clip(y + 8, 0, H - 1))
            q = f[cyy, cxx]
            if q < 0.93 and rs.rand() > max(0, (q - 0.62) * 1.5):
                x0, x1, y0, y1 = max(0, x + 1), min(W, x + w), max(0, y + 1), min(H, y + sh_)
                if x1 - x0 > 4 and y1 - y0 > 4:
                    m = 1.55 + rs.rand() * 0.75
                    tt = np.clip(
                        (m + (n3[y0:y1, x0:x1] - 0.5) * 1.1 + bay[y0:y1, x0:x1] * 0.35), 0, 3
                    ).astype(int)
                    b = S[tt] * (0.95 + rs.rand() * 0.09)
                    b[0, :] = S[3] * (0.98)
                    b[:, 0] = S[2] * 1.05
                    b[-1, :] = S[0] * 1.05
                    b[-2, 1:] = b[-2, 1:] * 0.86
                    b[:, -1] = S[0] * 1.12
                    if rs.rand() < 0.4:
                        b[0, 0] = b[0, -1] = b[-1, 0] = b[-1, -1] = S[0] * 0.75
                    if rs.rand() < 0.32 and b.shape[1] > 8:
                        X = rs.randint(3, b.shape[1] - 3)
                        for Y in range(1, rs.randint(5, b.shape[0])):
                            X = int(np.clip(X + rs.randint(-1, 2), 1, b.shape[1] - 2))
                            b[Y, X] = S[0] * 0.8
                            b[Y, X + 1] = np.minimum(255, S[3] * 0.95)
                    for _ in range(rs.randint(0, 5)):
                        b[rs.randint(2, b.shape[0] - 2), rs.randint(2, b.shape[1] - 2)] = S[0] * 1.1
                    a[y0:y1, x0:x1] = b
                    a[y1 : min(H, y1 + 1), x0:x1] = S[0] * 0.62
                    a[y0:y1, min(W - 1, x1) : min(W, x1 + 1)] = S[0] * 0.62
                    if rs.rand() < 0.26:
                        for _ in range(rs.randint(8, 34)):
                            X = int(np.clip(x + rs.randint(0, w), 0, W - 1))
                            Y = int(
                                np.clip(
                                    y + (rs.randint(0, 4) if rs.rand() < 0.6 else sh_ - rs.randint(0, 4)),
                                    0,
                                    H - 1,
                                )
                            )
                            a[Y, X] = hx(r["moss"]) * (0.85 + 0.3 * rs.rand())
            x += w
    Z = 0.74
    u, vv = xx - CX, (yy - CY) / Z
    d = np.hypot(u, vv)
    th = np.arctan2(vv, u)
    disc = d < 122
    tt = np.clip(
        2.0
        + (n3 - 0.5) * 1.3
        + bay * 0.4
        + (((th * 8 / math.pi + 16) % 2).astype(int) - 0.5) * 0.35 * (d > 58),
        0,
        3,
    ).astype(int)
    a[disc] = (S[tt] * 1.0)[disc]
    ln = np.zeros((H, W), bool)
    for rr, w in ((122, 2.2), (114, 1), (66, 1), (58, 1.8)):
        ln |= np.abs(d - rr) < w
    for i in range(8):
        aa = i * math.pi / 4 + math.pi / 8
        ln |= (
            (np.abs(-u * math.sin(aa) + vv * math.cos(aa)) < 1)
            & (u * math.cos(aa) + vv * math.sin(aa) > 66)
            & (d < 114)
        )
        aa = i * math.pi / 4
        p = u * math.cos(aa) + vv * math.sin(aa)
        q = -u * math.sin(aa) + vv * math.cos(aa)
        for j in range(3):
            ln |= (
                (np.abs(p - (79 + j * 11)) < 2.6)
                & (np.abs(q) < 19)
                & ((np.abs(q) > 3.5) | bool([7, 3, 5, 1, 0, 4, 2, 6][i] >> j & 1))
            )
    ln &= d < 125
    yin = d < 50
    wh = ((u > 0) | (np.hypot(u, vv + 25) < 25)) & ~(np.hypot(u, vv - 25) < 25)
    wh |= np.hypot(u, vv - 25) < 7
    wh &= ~(np.hypot(u, vv + 25) < 7)
    a[yin & wh] = S[3] * 0.94
    a[yin & ~wh] = S[0] * 0.82
    ln |= np.abs(d - 50) < 1.2
    gold = {"tuyet": "#6fd0e0", "truc": "#7fc98a", "viem": "#ff8a3a", "dao": "#f0a7c4"}[k]
    glow = ln & (d > 54) & (d < 118)
    a[ln] = S[0] * 0.55
    a[glow] = hx(gold) * 0.55 + S[0] * 0.35
    e = np.roll(ln, 1, 0) & ~ln & disc
    a[e] = np.minimum(255, S[3] * 1.02)
    cr = (n2 > 0.47) & (n2 < 0.476) & disc
    a[cr] = S[0] * 0.6
    ed = np.maximum(np.abs(xx - CX) - PW / 2, np.abs(yy - CY) - PH / 2)
    base = {
        "dao": ed + (n1 - 0.5) * 150 + (n2 - 0.5) * 50 - 46,
        "tuyet": (n1 - 0.60) * 420 + np.minimum(ed, 0) * 0.9 + 40,
        "truc": 42
        - np.hypot((xx - CX - PW * 0.36 + (n1 - 0.5) * 120) / 1.0, (yy - CY - PH * 0.40) / 0.8) * 0.42,
        "viem": (n1 - 0.52) * 420 + np.minimum(ed, 0) * 2.6 + 20,
    }[k]
    if k in ("tuyet", "viem"):
        base = np.where(f < 1.5, -9, base)
    wm = base > 0
    wm = bin_open(bin_close(wm, iterations=3), iterations=3)
    dist = edt(wm)
    di = edt(~wm)
    sb = {"dao": 20, "tuyet": 5, "truc": 7, "viem": 9}[k]
    b = (di > 0) & (di < sb + (n3 - 0.5) * sb * 1.3)
    sc = hx(r["shore"])
    a[b] = sc * (0.9 + 0.14 * (n3[b][:, None] > 0.5))
    bo = b & ~bin_erode(b | wm, iterations=1)
    a[bo] = sc * 0.68
    Wc = np.array([hx(c) for c in r["w"]])
    dep = np.clip(1.95 - dist / 26 + (n3 - 0.5) * 1.1 + bay * 0.5, 0, 2).astype(int)
    a[wm] = Wc[dep][wm]
    a[wm & (dist < 3)] = Wc[3]
    a[wm & (np.abs(dist - 7 - (n3 - 0.5) * 5) < 0.8)] = Wc[3] * 0.55 + Wc[2] * 0.45
    if k != "viem":
        for _ in range(2600):
            x, y = rs.randint(2, W - 14), rs.randint(2, H - 2)
            w = rs.randint(3, 9)
            if wm[y, x] and wm[y, x + w] and dist[y, x] > 5:
                a[y, x : x + w] = Wc[2 if rs.rand() < 0.75 else 3] * 0.95
    if k == "tuyet":
        c = (np.abs(n3 - 0.5) < 0.012) & wm
        a[c] = Wc[3]
    if k == "viem":
        c = wm & (n3 < 0.40) & (dist > 5)
        a[c] = hx("#3a1a1c")
        a[c & ~bin_erode(c)] = hx("#7a2418")
    dk = np.clip((ed + 20) / 190, 0, 1)[..., None] * 0.3
    a = (
        a * (1 - dk)
        + hx({"tuyet": "#35506e", "truc": "#0c2028", "viem": "#1f0d14", "dao": "#173350"}[k]) * dk
    )
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(
        200, method=Image.MEDIANCUT, kmeans=1, dither=Image.NONE
    )
    im.save(O + f"{k}.png", optimize=True)
    np.packbits(wm[::8, ::8]).tofile(O + f"{k}.nuoc.bin")
    return im


# ---- tiện ích dựng nền cho các khu thế giới (từ T06)
def px_xy(lx, ly):
    return OX + lx * UNIT, OY + ly * UNIT


def seg_dist(xx, yy, x0, y0, x1, y1):
    """Khoảng cách từ từng điểm ảnh tới đoạn thẳng (x0,y0)-(x1,y1) theo đơn vị pixel."""
    dx, dy = x1 - x0, y1 - y0
    l2 = dx * dx + dy * dy + 1e-9
    t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / l2, 0.0, 1.0)
    return np.hypot(xx - (x0 + t * dx), yy - (y0 + t * dy))


def paint_tufts(a, rs, n2, n3, r, count, dot_count, mask=None):
    h, w = a.shape[:2]
    c_tuft = hx(r["tuft"])
    c_g3 = hx(r["g"][3])
    c_hi = hx(r["hi"])
    dots = [hx(c) for c in r["dot"]]
    for _ in range(count):
        x, y = rs.randint(4, w - 4), rs.randint(6, h - 4)
        if mask is not None and not mask[y, x]:
            continue
        if n2[y, x] > 0.46 or rs.rand() < 0.14:
            c2 = c_g3 if rs.rand() < 0.7 else c_hi
            n = rs.randint(2, 5)
            for i in range(n):
                q = x + i * 2 - n + rs.randint(-1, 2)
                th = rs.randint(3, 6)
                for j in range(th):
                    X = int(q + (j * 0.35 if i > n / 2 else -j * 0.35) * (i != n // 2))
                    Y = int(y - j)
                    if 0 <= X < w and 0 <= Y < h:
                        a[Y, X] = c2 if j >= th - 1 - (th > 3) else c_tuft
    for _ in range(dot_count):
        x, y = rs.randint(4, w - 4), rs.randint(4, h - 4)
        if mask is not None and not mask[y, x]:
            continue
        if n3[y, x] > 0.56:
            c = dots[rs.randint(len(dots))]
            a[y, x] = c
            if rs.rand() < 0.5:
                a[y, x + 1] = c


def paint_cobbles(a, rs, f, n3, bay, S, moss_c, limit=0.92, step_w=32, step_h=16):
    h, w = a.shape[:2]
    moss = hx(moss_c)
    for j in range(-1, h // step_h + 1):
        x = -(j % 2) * (step_w // 2) - rs.randint(0, 3)
        while x < w:
            bw = step_w + rs.randint(-6, 9)
            y = j * step_h
            cxx = int(np.clip(x + bw / 2, 0, w - 1))
            cyy = int(np.clip(y + step_h // 2, 0, h - 1))
            q = f[cyy, cxx]
            if q < limit and rs.rand() > max(0.0, (q - (limit - 0.3)) * 1.6):
                x0, x1 = max(0, x + 1), min(w, x + bw)
                y0, y1 = max(0, y + 1), min(h, y + step_h)
                if x1 - x0 > 5 and y1 - y0 > 5:
                    m = 1.55 + rs.rand() * 0.72
                    tt = np.clip(
                        m + (n3[y0:y1, x0:x1] - 0.5) * 1.05 + bay[y0:y1, x0:x1] * 0.32, 0, 3
                    ).astype(int)
                    b = S[tt] * (0.95 + rs.rand() * 0.08)
                    b[0, :] = S[3] * 0.98
                    b[:, 0] = S[2] * 1.04
                    b[-1, :] = S[0] * 1.05
                    b[-2, 1:] *= 0.87
                    b[:, -1] = S[0] * 1.1
                    if rs.rand() < 0.35:
                        b[0, 0] = b[0, -1] = b[-1, 0] = b[-1, -1] = S[0] * 0.75
                    a[y0:y1, x0:x1] = b
                    a[y1 : min(h, y1 + 1), x0:x1] = S[0] * 0.62
                    a[y0:y1, min(w - 1, x1) : min(w, x1 + 1)] = S[0] * 0.62
                    if rs.rand() < 0.24:
                        for _ in range(rs.randint(6, 22)):
                            X = int(np.clip(x + rs.randint(0, bw), 0, w - 1))
                            Y = int(
                                np.clip(
                                    y + (rs.randint(0, 4) if rs.rand() < 0.6 else step_h - rs.randint(0, 4)),
                                    0,
                                    h - 1,
                                )
                            )
                            a[Y, X] = moss * (0.88 + 0.22 * rs.rand())
            x += bw


def paint_water(a, wm, n3, bay, r, rs, shore_w=6, ice_cracks=True):
    h, w = a.shape[:2]
    dist = edt(wm)
    di = edt(~wm)
    b = (di > 0) & (di < shore_w + (n3 - 0.5) * shore_w * 1.2)
    sc = hx(r["shore"])
    a[b] = sc * (0.9 + 0.12 * (n3[b][:, None] > 0.5))
    bo = b & ~bin_erode(b | wm, iterations=1)
    a[bo] = sc * 0.68
    Wc = np.array([hx(c) for c in r["w"]])
    dep = np.clip(1.95 - dist / 26 + (n3 - 0.5) * 1.05 + bay * 0.45, 0, 2).astype(int)
    a[wm] = Wc[dep][wm]
    a[wm & (dist < 3)] = Wc[3]
    a[wm & (np.abs(dist - 7 - (n3 - 0.5) * 5) < 0.8)] = Wc[3] * 0.55 + Wc[2] * 0.45
    for _ in range(int(w * h / 750)):
        x, y = rs.randint(2, w - 14), rs.randint(2, h - 2)
        sw = rs.randint(3, 10)
        if wm[y, x] and wm[y, x + sw] and dist[y, x] > 5:
            a[y, x : x + sw] = Wc[2 if rs.rand() < 0.75 else 3] * 0.96
    if ice_cracks:
        c = (np.abs(n3 - 0.5) < 0.011) & wm & (dist > 4)
        a[c] = Wc[3]


def paint_bridge(a, wm, lx0, lx1, ly, half_h, rs):
    """Vẽ cầu gỗ nằm ngang từ lx0 tới lx1 ở tung độ ly (đơn vị logic) và khoét sạch nước."""
    x0, y_mid = px_xy(lx0, ly)
    x1, _ = px_xy(lx1, ly)
    x0, x1 = int(round(x0)), int(round(x1))
    y0 = int(round(y_mid - half_h * UNIT))
    y1 = int(round(y_mid + half_h * UNIT))
    # Khoét mặt nạ nước rộng hơn mép cầu 1 ô (8px) để chắc chắn không kẹt
    wm[max(0, y0 - 8) : min(wm.shape[0], y1 + 8), max(0, x0 - 10) : min(wm.shape[1], x1 + 10)] = False
    wood = np.array([hx("#593a24"), hx("#764e31"), hx("#91633f"), hx("#b07f54")])
    rail = hx("#432919")
    snow = hx("#dceaf0")
    # bóng cầu nhẹ dưới mép nam
    sh0, sh1 = y1, min(a.shape[0], y1 + 8)
    a[sh0:sh1, x0:x1] *= 0.65
    # ván cầu dọc
    plank_w = 10
    for x in range(x0, x1, plank_w):
        xe = min(x1, x + plank_w)
        tone = wood[1 if ((x - x0) // plank_w) % 2 == 0 else 2] * (0.94 + rs.rand() * 0.12)
        a[y0:y1, x:xe] = tone
        a[y0:y1, x : x + 1] = wood[0] * 0.85
        # thớ gỗ nhẹ
        for yy in range(y0 + 5, y1 - 5, 9):
            if rs.rand() < 0.55:
                a[yy, x + 2 : max(x + 2, xe - 1)] = wood[3] * 0.9
    # lan can gỗ trên & dưới + tuyết đọng mép
    a[y0 : y0 + 5, x0:x1] = rail
    a[y0 + 1 : y0 + 3, x0:x1] = wood[2]
    a[y1 - 5 : y1, x0:x1] = rail
    a[y1 - 4 : y1 - 2, x0:x1] = wood[2]
    # trụ lan can cách đều
    for px in range(x0 + 8, x1 - 4, 42):
        a[y0 - 2 : y0 + 7, px : px + 7] = rail
        a[y0 - 1 : y0 + 4, px + 1 : px + 6] = snow
        a[y1 - 6 : y1 + 3, px : px + 7] = rail
        a[y1 - 5 : y1, px + 1 : px + 6] = snow


def paint_snow_fields(a, wm, lx0, ly0, lx1, ly1, n2, n3, rs):
    """Vẽ ruộng phủ tuyết cạnh kho lúa: mép lượn hữu cơ, luống cong nhẹ, gốc rạ lộ qua tuyết."""
    x0, y0 = map(int, map(round, px_xy(lx0, ly0)))
    x1, y1 = map(int, map(round, px_xy(lx1, ly1)))
    h, w = a.shape[:2]
    x0, x1 = max(2, x0), min(w - 2, x1)
    y0, y1 = max(2, y0), min(h - 2, y1)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(float)
    dry = ~wm[y0:y1, x0:x1]
    sub_n2 = n2[y0:y1, x0:x1]
    sub_n3 = n3[y0:y1, x0:x1]
    # Mép ruộng uốn lượn tự nhiên dạng hình bầu dục mềm thay vì khung chữ nhật cứng
    cx = (x0 + x1) * 0.5
    cy = (y0 + y1) * 0.5
    rx = max(12.0, (x1 - x0) * 0.48)
    ry = max(12.0, (y1 - y0) * 0.48)
    nx = (xx - cx) / rx
    ny = (yy - cy) / ry
    # Bo tròn góc bằng siêu elip bậc 3.2 cộng nhiễu hữu cơ
    rad = (np.abs(nx) ** 3.2 + np.abs(ny) ** 3.2) ** (1.0 / 3.2)
    edge = 1.0 - rad + (sub_n2 - 0.5) * 0.24 + (sub_n3 - 0.5) * 0.10
    plot = dry & (edge > 0.05)
    rim = dry & (edge >= -0.02) & (edge <= 0.05)

    # Luống cày cong nhẹ theo địa hình, khoảng cách mềm mại không giống tấm tôn
    curve = np.sin((xx - x0) * 0.032 + 0.5) * 7.5 + (sub_n2 - 0.5) * 10.0
    phase = (yy - y0 + curve) % 16.0
    trough = plot & (phase < 4.2)
    ridge = plot & (phase >= 6.0) & (phase < 11.8)
    mid = plot & ~trough & ~ridge

    sub = a[y0:y1, x0:x1]
    # Bờ ruộng đất nâu sẫm phủ sương nhẹ
    sub[rim] = hx("#635954") * 0.72 + hx("#8a9eae") * 0.28
    # Rãnh luống đất ẩm lộ qua tuyết tan
    soil_blend = np.clip((sub_n3 - 0.35) * 1.4, 0.0, 1.0)[..., None]
    soil_col = hx("#5c5249") * (1.0 - soil_blend * 0.35) + hx("#7c8ea0") * (soil_blend * 0.35)
    sub[trough] = soil_col[trough]
    sub[mid] = (hx("#94aab9") * 0.75 + hx("#6f655c") * 0.25)
    # Đỉnh luống phủ tuyết không đều (chỗ dày chỗ mỏng)
    snow_cov = (0.55 + 0.45 * sub_n2)[..., None]
    crest_col = hx("#c4d6df") * snow_cov + hx("#8e9aa3") * (1.0 - snow_cov)
    sub[ridge] = crest_col[ridge]

    # Gốc rạ vàng sẫm mọc cụm nhỏ dọc theo các đỉnh luống lộ qua tuyết
    straw1 = hx("#8f7750")
    straw2 = hx("#aa9165")
    straw_sh = hx("#4e4234")
    hh, ww = sub.shape[:2]
    for _ in range(190):
        rx_i = rs.randint(4, max(5, ww - 4))
        ry_i = rs.randint(4, max(5, hh - 4))
        if not plot[ry_i, rx_i] or trough[ry_i, rx_i]:
            continue
        if sub_n3[ry_i, rx_i] < 0.36:
            continue
        for k in range(rs.randint(2, 5)):
            sx = rx_i + rs.randint(-3, 4)
            sy = ry_i + rs.randint(-2, 3)
            if 2 <= sx < ww - 2 and 2 <= sy < hh - 2 and plot[sy, sx]:
                sub[sy, sx] = straw_sh
                sub[sy - 1, sx] = straw1
                if rs.rand() < 0.65:
                    sub[sy - 2, sx + (1 if rs.rand() < 0.5 else 0)] = straw2


def paint_snow_drifts(a, wm, dirt, n2, n3):
    """Vẽ gờ tuyết gió thổi mềm trên mặt tuyết trống (giữ độ sáng dịu để không cháy trắng)."""
    mask = (~wm) & (~dirt)
    ridge = mask & (np.abs(n2 - 0.68) < 0.032) & (n3 > 0.38)
    shade = mask & np.roll(ridge, 3, 0) & ~ridge
    a[ridge] = np.minimum(222, a[ridge] * 0.52 + hx("#d5e5ec") * 0.48)
    a[shade] = a[shade] * 0.87 + hx("#68859e") * 0.13


def paint_frozen_stream(a, wm, pts, half_w_px, n2, n3):
    """Vẽ dòng suối đóng băng nhỏ có thể đi bộ qua (không đổi mặt nạ nước wm)."""
    h, w = a.shape[:2]
    xs = [px_xy(x, y)[0] for x, y in pts]
    ys = [px_xy(x, y)[1] for x, y in pts]
    x0 = max(2, int(min(xs) - half_w_px - 36))
    x1 = min(w - 2, int(max(xs) + half_w_px + 36))
    y0 = max(2, int(min(ys) - half_w_px - 36))
    y1 = min(h - 2, int(max(ys) + half_w_px + 36))
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(float)
    sub_n2 = n2[y0:y1, x0:x1]
    sub_n3 = n3[y0:y1, x0:x1]
    ux = xx + (sub_n2 - 0.5) * 26.0
    uy = yy + (sub_n2 - 0.5) * 20.0
    d = np.full((y1 - y0, x1 - x0), 1e9, float)
    for i in range(len(pts) - 1):
        d = np.minimum(d, seg_dist(ux, uy, xs[i], ys[i], xs[i + 1], ys[i + 1]))
    dry = ~wm[y0:y1, x0:x1]
    w_var = half_w_px * (0.78 + 0.42 * sub_n3)
    ice = dry & (d < w_var)
    bank = dry & (~ice) & (d < w_var + 6.5)
    core = dry & (d < w_var * 0.48)
    crack = ice & (np.abs(sub_n3 - 0.52) < 0.016)
    sub = a[y0:y1, x0:x1]
    sub[bank] = sub[bank] * 0.55 + hx("#68869e") * 0.45
    sub[ice] = hx("#7faac2") * 0.72 + hx("#a2c6d8") * 0.28
    sub[core] = hx("#9ec4d8") * 0.78 + hx("#bddae6") * 0.22
    sub[crack] = hx("#d0e6f0")


def paint_cart_tracks(a, wm, pts, col_hex="#55667a", half_gauge=7.0, width=2.2):
    """Vẽ đôi vết bánh xe song song nối theo dãy điểm tọa độ logic."""
    h, w = a.shape[:2]
    col = hx(col_hex)
    hi = np.minimum(255, col * 1.32 + 24)
    for idx in range(len(pts) - 1):
        x0, y0 = px_xy(*pts[idx])
        x1, y1 = px_xy(*pts[idx + 1])
        dist_px = max(1.0, math.hypot(x1 - x0, y1 - y0))
        nx, ny = -(y1 - y0) / dist_px, (x1 - x0) / dist_px
        steps = int(dist_px / 2)
        for s in range(steps + 1):
            t = s / max(1, steps)
            # hơi lắc nhẹ theo mặt đất
            sway = math.sin(t * dist_px * 0.035 + idx * 1.7) * 2.4
            cx = x0 + (x1 - x0) * t + nx * sway
            cy = y0 + (y1 - y0) * t + ny * sway
            for side in (-1.0, 1.0):
                px = int(round(cx + nx * half_gauge * side))
                py = int(round(cy + ny * half_gauge * side))
                if 2 <= px < w - 2 and 2 <= py < h - 2 and not wm[py, px]:
                    rad = int(width)
                    a[py : py + rad, px : px + rad] = a[py : py + rad, px : px + rad] * 0.48 + col * 0.52
                    if not wm[py - 1, px]:
                        a[py - 1, px : px + rad] = a[py - 1, px : px + rad] * 0.72 + hi * 0.28


def paint_footprints(a, wm, paths, col_hex="#5d7288"):
    """Vẽ dãy dấu chân nhỏ in trên tuyết dọc các lối mòn."""
    h, w = a.shape[:2]
    col = hx(col_hex)
    for pidx, pts in enumerate(paths):
        step_i = 0
        for idx in range(len(pts) - 1):
            x0, y0 = px_xy(*pts[idx])
            x1, y1 = px_xy(*pts[idx + 1])
            dist_px = max(1.0, math.hypot(x1 - x0, y1 - y0))
            nx, ny = -(y1 - y0) / dist_px, (x1 - x0) / dist_px
            n_steps = int(dist_px / 13)
            for s in range(1, n_steps):
                t = s / max(1, n_steps)
                side = -1.0 if (step_i + pidx) % 2 == 0 else 1.0
                px = int(round(x0 + (x1 - x0) * t + nx * 3.5 * side))
                py = int(round(y0 + (y1 - y0) * t + ny * 3.5 * side))
                step_i += 1
                if 2 <= px < w - 3 and 2 <= py < h - 3 and not wm[py, px]:
                    a[py : py + 2, px : px + 3] = a[py : py + 2, px : px + 3] * 0.5 + col * 0.5


def paint_cavern_pad(a, wm, lx, ly, rad_px, ring_hex="#68c6e8"):
    """Vẽ nền đá cổ khắc vòng băng mờ dưới bệ đá trong Băng Phách Động."""
    cx, cy = px_xy(lx, ly)
    h, w = a.shape[:2]
    x0, x1 = max(0, int(cx - rad_px - 4)), min(w, int(cx + rad_px + 4))
    y0, y1 = max(0, int(cy - rad_px * 0.78 - 4)), min(h, int(cy + rad_px * 0.78 + 4))
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(float)
    d = np.hypot(xx - cx, (yy - cy) / 0.76)
    dry = ~wm[y0:y1, x0:x1]
    sub = a[y0:y1, x0:x1]
    disc = dry & (d < rad_px)
    sub[disc] = sub[disc] * 0.65 + hx("#2b4260") * 0.35
    ring = dry & ((np.abs(d - rad_px + 3) < 2.2) | (np.abs(d - rad_px * 0.56) < 1.6))
    sub[ring] = sub[ring] * 0.45 + hx(ring_hex) * 0.55


def save_zone(name, a, wm, colors=160):
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(
        colors, method=Image.MEDIANCUT, kmeans=1, dither=Image.NONE
    )
    out_png = O + f"{name}.png"
    im.save(out_png, optimize=True)
    # nếu vượt 1,15 MB thì giảm nhẹ số màu để bảo đảm dưới trần 1,2 MB
    if os.path.getsize(out_png) > 1_150_000:
        im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(
            112, method=Image.MEDIANCUT, kmeans=1, dither=Image.NONE
        )
        im.save(out_png, optimize=True)
    np.packbits(wm[::8, ::8]).tofile(O + f"{name}.nuoc.bin")
    sz = os.path.getsize(out_png)
    print(f"{name}: {im.size}, {sz:,} B ({sz / 1e6:.2f} MB), nuoc={os.path.getsize(O + name + '.nuoc.bin')} B")
    # ảnh xem nhanh cỡ vừa
    im.convert("RGB").resize((im.width // 2, im.height // 2), Image.NEAREST).save(KIEM + f"nen-{name}.png")
    return im


def make_bt_thon(seed=101):
    lw, lh = 1360, 1060
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    # Bảng màu tuyết giữ trần ~220 để đèn, lửa không cháy trắng quá 235
    r = dict(
        g=["#7a98b0", "#95b0c3", "#b1c7d4", "#c9dae2"],
        tuft="#6b89a0",
        hi="#d5e4eb",
        d=["#647384", "#768798", "#889aa9"],
        s=["#536176", "#6c7c91", "#8596a8", "#a5b5c3"],
        w=["#4782a4", "#65a0ba", "#89bece", "#c6e2e8"],
        shore="#d2e2e8",
        dot=["#d4e4eb", "#849fb4"],
        moss="#c2d4dc",
    )
    n1, n2, n3 = noise(rs, 220, 4, w, h), noise(rs, 76, 4, w, h), noise(rs, 30, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.58 + n2 * 0.42
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.45 + 0.5, 0, 0.999) * 3 + bay * 0.30 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    # tọa độ uốn lượn nhẹ để đường mòn hữu cơ, không thẳng tắp nhân tạo
    ux = xx + (n1 - 0.5) * 90 + (n2 - 0.5) * 26
    uy = yy + (n1 - 0.5) * 70 + (n2 - 0.5) * 22

    # đường làng và quảng trường tại (640, 530) logic
    qx, qy = px_xy(640, 530)
    plaza = np.hypot((xx - qx + (n2 - 0.5) * 32) / 315, (yy - qy + (n2 - 0.5) * 24) / 250)
    # đường chính đông-tây ra cổng đông (1275, 530)
    r_east = seg_dist(ux, uy, *px_xy(420, 530), *px_xy(1360, 530)) / 74
    # đường bắc-nam từ nhà trưởng thôn tới bến băng (520, 845)
    r_north = seg_dist(ux, uy, *px_xy(640, 290), *px_xy(640, 745)) / 66
    r_dock = seg_dist(ux, uy, *px_xy(640, 620), *px_xy(520, 845)) / 60
    # đường mòn đông bắc ra bãi sói (1110, 300)
    r_wolf = seg_dist(ux, uy, *px_xy(980, 530), *px_xy(1110, 300)) / 52
    # đường bắc từ bãi sói lên Hàn Nguyệt Thành (T35)
    r_wolf = np.minimum(r_wolf, seg_dist(ux, uy, *px_xy(1110, 300), *px_xy(1130, -20)) / 50)
    # nền sân và ngõ ăn vào 3 xóm (xóm bắc, xóm tây, xóm đông nam), chợ và cụm công trình
    r_homes = np.minimum.reduce(
        [
            seg_dist(ux, uy, *px_xy(395, 310), *px_xy(830, 390)) / 78,
            seg_dist(ux, uy, *px_xy(420, 665), *px_xy(840, 665)) / 74,
            seg_dist(ux, uy, *px_xy(720, 470), *px_xy(950, 470)) / 60,
            seg_dist(ux, uy, *px_xy(730, 602), *px_xy(950, 602)) / 58,
            seg_dist(ux, uy, *px_xy(815, 388), *px_xy(925, 345)) / 52,
            seg_dist(ux, uy, *px_xy(465, 388), *px_xy(392, 525)) / 54,
            seg_dist(ux, uy, *px_xy(560, 640), *px_xy(560, 775)) / 62,
            seg_dist(ux, uy, *px_xy(515, 250), *px_xy(640, 318)) / 52,
            # Ngõ xóm Bắc sau Từ đường
            seg_dist(ux, uy, *px_xy(640, 310), *px_xy(555, 215)) / 48,
            seg_dist(ux, uy, *px_xy(555, 215), *px_xy(395, 210)) / 48,
            seg_dist(ux, uy, *px_xy(555, 215), *px_xy(740, 195)) / 48,
            seg_dist(ux, uy, *px_xy(740, 195), *px_xy(895, 225)) / 48,
            seg_dist(ux, uy, *px_xy(895, 225), *px_xy(860, 360)) / 46,
            # Ngõ xóm Tây cạnh Nhà trọ & Quán trà
            seg_dist(ux, uy, *px_xy(445, 395), *px_xy(318, 392)) / 48,
            seg_dist(ux, uy, *px_xy(318, 392), *px_xy(302, 525)) / 48,
            seg_dist(ux, uy, *px_xy(302, 525), *px_xy(328, 608)) / 46,
            seg_dist(ux, uy, *px_xy(302, 525), *px_xy(430, 530)) / 48,
            # Ngõ xóm Đông Nam sau Tửu lầu & nam chợ
            seg_dist(ux, uy, *px_xy(725, 650), *px_xy(835, 700)) / 48,
            seg_dist(ux, uy, *px_xy(835, 700), *px_xy(935, 760)) / 48,
            seg_dist(ux, uy, *px_xy(935, 760), *px_xy(845, 848)) / 48,
            seg_dist(ux, uy, *px_xy(845, 848), *px_xy(725, 842)) / 48,
            seg_dist(ux, uy, *px_xy(725, 842), *px_xy(660, 745)) / 46,
        ]
    )
    f = np.minimum.reduce([plaza, r_east, r_north, r_dock, r_wolf, r_homes])
    f = f + (n3 - 0.5) * 0.36 + (n2 - 0.5) * 0.18
    dirt = f < 1.14
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 1.9 + 0.5, 0, 0.999) * 2 + bay * 0.42 + 0.3
    a[dirt] = D[np.clip(td.astype(int), 0, 2)][dirt]
    a[dirt & ~bin_erode(dirt, 2)] = D[0] * 0.82
    a[dirt & ~np.roll(dirt, 2, 0)] = D[0] * 0.66
    a[bin_dilate(dirt) & ~dirt] = hx(r["g"][3])

    # lát đá quảng trường và trục chính trong thôn (ra khỏi cổng làng x > 980 chuyển sang đường đất mòn)
    S = np.array([hx(c) for c in r["s"]])
    gate_x, _ = px_xy(995, 530)
    east_in_town = r_east * 1.05 + np.clip((xx - gate_x) / 140, 0.0, 2.0)
    cobble_f = np.minimum(plaza, east_in_town) + (n3 - 0.5) * 0.28
    paint_cobbles(a, rs, cobble_f, n3, bay, S, r["moss"], limit=0.92, step_w=34, step_h=17)

    # vòng đá trang trí quanh giếng giữa quảng trường (640, 482)
    wx, wy = px_xy(640, 482)
    wd = np.hypot(xx - wx, (yy - wy) / 0.78)
    ring = (wd > 42) & (wd < 86)
    a[ring] = S[2] * 0.96
    a[np.abs(wd - 44) < 2.2] = S[0] * 0.65
    a[np.abs(wd - 85) < 2.4] = S[0] * 0.65
    a[np.abs(wd - 64) < 1.5] = S[3] * 1.02

    # suối Tuyết Khê rìa tây + ao băng phía nam sát bến băng (520, 848) — GIỮ NGUYÊN MẶT NẠ NƯỚC wm
    sx0, sy0 = px_xy(130, -80)
    sx1, sy1 = px_xy(150, 740)
    sx2, sy2 = px_xy(265, 925)
    creek = np.minimum(
        seg_dist(xx, yy, sx0, sy0, sx1, sy1) - 115,
        seg_dist(xx, yy, sx1, sy1, sx2, sy2) - 110,
    )
    px_pond, py_pond = px_xy(470, 965)
    pond = np.hypot((xx - px_pond) / 295, (yy - py_pond) / 145) * 140 - 140
    w_field = np.minimum(creek, pond) + (n1 - 0.5) * 80 + (n2 - 0.5) * 28
    wm = w_field < 0
    # đảm bảo đường vào bến băng (520, 848) và toàn bộ phần nhà phía bắc y <= 846 luôn khô
    _, dry_cut_y = px_xy(0, 856)
    dry_west_x, _ = px_xy(245, 0)
    wm &= (yy > dry_cut_y) | (xx < dry_west_x)
    # chừa lối khô cho 2 hàng biên đông và bãi sói
    wm = bin_open(bin_close(wm, 3), 3)
    paint_water(a, wm, n3, bay, r, rs, shore_w=6, ice_cracks=True)

    # cỏ tuyết và sỏi trên phần đất không phải đường/nước
    paint_tufts(a, rs, n2, n3, r, count=5400, dot_count=1800, mask=~dirt & ~wm)
    # ruộng phủ tuyết vẽ lại mềm mại (mép lượn, luống cong, gốc rạ), gờ tuyết, vết xe, dấu chân (không đụng wm)
    paint_snow_fields(a, wm, 256, 650, 342, 746, n2, n3, rs)
    paint_snow_drifts(a, wm, dirt, n2, n3)
    paint_cart_tracks(a, wm, [(730, 534), (960, 534), (1120, 532), (1260, 530)], "#54657a", half_gauge=7.0)
    paint_cart_tracks(a, wm, [(570, 595), (512, 642), (486, 668)], "#54657a", half_gauge=6.0)
    paint_footprints(
        a,
        wm,
        [
            [(585, 365), (555, 220), (415, 210)],
            [(565, 215), (745, 198), (885, 230)],
            [(445, 395), (318, 400), (305, 530)],
            [(730, 655), (840, 705), (925, 765), (835, 845)],
            [(835, 398), (898, 355)],
            [(560, 660), (528, 825)],
            [(1005, 515), (1075, 415)],
        ],
    )

    # viền tối nhẹ ngoài vùng đi lại
    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 20) / 190, 0, 1)[..., None] * 0.28
    a = a * (1 - dk) + hx("#35506e") * dk
    return save_zone("bt_thon", a, wm, colors=160)


def make_bt_nguyen(seed=202):
    lw, lh = 1360, 1060
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    # Bảng màu tuyết dịu hơn một nấc để đèn/lửa trại không cháy trắng quá 235
    r = dict(
        g=["#7694ac", "#92adc0", "#aec4d2", "#c6d7e0"],
        tuft="#67869d",
        hi="#d4e3ea",
        d=["#5c7086", "#6e8498", "#8096a8"],
        s=["#4b586e", "#637288", "#7d8da1", "#9eadbc"],
        w=["#4782a4", "#65a0ba", "#89bece", "#c6e2e8"],
        shore="#d0e0e7",
        dot=["#d4e4eb", "#849fb4"],
        moss="#c0d2da",
    )
    n1, n2, n3 = noise(rs, 220, 4, w, h), noise(rs, 76, 4, w, h), noise(rs, 30, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.5 + 0.5, 0, 0.999) * 3 + bay * 0.30 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    # tọa độ uốn lượn tự nhiên cho đường mòn tuyết nguyên
    ux = xx + (n1 - 0.5) * 115 + (n2 - 0.5) * 32
    uy = yy + (n1 - 0.5) * 95 + (n2 - 0.5) * 28

    # đường đất mòn từ cổng tây -> cầu chính -> cổng đông, kèm lối xuyên qua 3 cánh rừng thông
    r_main = seg_dist(ux, uy, *px_xy(0, 530), *px_xy(1360, 530)) / 66
    r_south = np.minimum.reduce(
        [
            seg_dist(ux, uy, *px_xy(265, 530), *px_xy(465, 805)) / 50,
            seg_dist(ux, uy, *px_xy(465, 805), *px_xy(985, 805)) / 54,
            seg_dist(ux, uy, *px_xy(985, 805), *px_xy(1125, 530)) / 50,
        ]
    )
    r_north = np.minimum.reduce(
        [
            seg_dist(ux, uy, *px_xy(315, 235), *px_xy(455, 505)) / 46,
            seg_dist(ux, uy, *px_xy(960, 255), *px_xy(935, 530)) / 46,
            # nhánh nối trại lữ khách, phế tích, khu mộ, miếu bên đường và tháp canh cũ
            seg_dist(ux, uy, *px_xy(248, 520), *px_xy(248, 370)) / 54,
            seg_dist(ux, uy, *px_xy(455, 340), *px_xy(510, 255)) / 44,
            seg_dist(ux, uy, *px_xy(495, 805), *px_xy(515, 925)) / 46,
            seg_dist(ux, uy, *px_xy(815, 555), *px_xy(858, 632)) / 44,
            seg_dist(ux, uy, *px_xy(842, 185), *px_xy(935, 265)) / 44,
            seg_dist(ux, uy, *px_xy(1080, 320), *px_xy(1150, 510)) / 42,
            # Lối mòn xuyên qua 3 cánh rừng thông (Tây Bắc, Tây Nam, Đông)
            seg_dist(ux, uy, *px_xy(225, 355), *px_xy(180, 200)) / 38,
            seg_dist(ux, uy, *px_xy(180, 200), *px_xy(365, 130)) / 38,
            seg_dist(ux, uy, *px_xy(245, 545), *px_xy(195, 725)) / 38,
            seg_dist(ux, uy, *px_xy(195, 725), *px_xy(255, 910)) / 38,
            seg_dist(ux, uy, *px_xy(255, 910), *px_xy(450, 915)) / 38,
            seg_dist(ux, uy, *px_xy(1130, 530), *px_xy(1170, 720)) / 38,
            seg_dist(ux, uy, *px_xy(1170, 720), *px_xy(1060, 905)) / 38,
            seg_dist(ux, uy, *px_xy(1140, 340), *px_xy(1130, 175)) / 38,
            # lối từ phế tích lên cổng bắc sang Hàn Vụ Lâm (T24)
            seg_dist(ux, uy, *px_xy(510, 255), *px_xy(560, 165)) / 40,
            seg_dist(ux, uy, *px_xy(560, 165), *px_xy(594, 30)) / 40,
        ]
    )
    f = np.minimum.reduce([r_main, r_south, r_north]) + (n3 - 0.5) * 0.44 + (n2 - 0.5) * 0.22
    dirt = f < 1.10
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 2 + 0.5, 0, 0.999) * 2 + bay * 0.45 + 0.3
    a[dirt] = D[np.clip(td.astype(int), 0, 2)][dirt]
    a[dirt & ~bin_erode(dirt, 2)] = D[0] * 0.8
    a[dirt & ~np.roll(dirt, 2, 0)] = D[0] * 0.64
    a[bin_dilate(dirt) & ~dirt] = hx(r["g"][3])

    # đồng tuyết hoang chỉ rải đá thưa ở hai đầu cầu chính
    S = np.array([hx(c) for c in r["s"]])
    b_west_x, b_west_y = px_xy(585, 530)
    b_east_x, b_east_y = px_xy(775, 530)
    bridge_ends = np.minimum(
        np.hypot((xx - b_west_x) / 90, (yy - b_west_y) / 72),
        np.hypot((xx - b_east_x) / 90, (yy - b_east_y) / 72),
    )
    paint_cobbles(a, rs, bridge_ends + (n3 - 0.5) * 0.35, n3, bay, S, r["moss"], limit=0.86, step_w=34, step_h=17)

    # hồ băng lớn chắn ngang từ bắc xuống nam ở giữa khu — GIỮ NGUYÊN MẶT NẠ NƯỚC wm
    mid_x = OX + (680 + np.sin((yy - OY) / 280) * 34 + np.cos((yy - OY) / 510) * 18) * UNIT
    _, by1 = px_xy(0, 530)
    _, by2 = px_xy(0, 805)
    pinch = 1.0 - 0.36 * np.exp(-((yy - by1) / 145) ** 2) - 0.36 * np.exp(-((yy - by2) / 135) ** 2)
    bulge = 1.0 + 0.25 * np.exp(-((yy - OY - 240 * UNIT) / 220) ** 2)
    half_w = (158 * pinch * bulge) + (n1 - 0.5) * 80 + (n2 - 0.5) * 28
    wm = np.abs(xx - mid_x) < half_w
    # bảo đảm bờ khô nối liền hai đầu cầu (không hở khe nước ở đầu cầu)
    bx_l, _ = px_xy(614, 0)
    bx_r, _ = px_xy(748, 0)
    wm &= ~((np.abs(yy - by1) < 44 * UNIT) & ((xx < bx_l) | (xx > bx_r)))
    wm &= ~((np.abs(yy - by2) < 40 * UNIT) & ((xx < bx_l) | (xx > bx_r)))
    wm = bin_open(bin_close(wm, 3), 3)
    paint_water(a, wm, n3, bay, r, rs, shore_w=7, ice_cracks=True)

    # hai cây cầu gỗ bắc qua hồ băng (khoét sạch nước trên cầu)
    paint_bridge(a, wm, 606, 756, 530, 32, rs)
    paint_bridge(a, wm, 606, 756, 805, 28, rs)

    # Hai dòng suối đóng băng nhỏ chảy từ cánh rừng vào hồ băng (đi bộ qua được, không đụng wm)
    paint_frozen_stream(a, wm, [(125, 110), (220, 240), (355, 325), (495, 365), (585, 380)], 15.0, n2, n3)
    paint_frozen_stream(a, wm, [(1230, 685), (1090, 650), (945, 685), (815, 710), (745, 725)], 14.0, n2, n3)

    paint_tufts(a, rs, n2, n3, r, count=6200, dot_count=2000, mask=~dirt & ~wm)
    # gờ tuyết gió thổi, vết xe qua đồng tuyết, dấu chân dẫn tới trại, miếu và khu mộ (không đụng wm)
    paint_snow_drifts(a, wm, dirt, n2, n3)
    paint_cart_tracks(a, wm, [(95, 532), (245, 532), (430, 530), (590, 530)], "#516479", half_gauge=7.0)
    paint_cart_tracks(a, wm, [(770, 530), (1020, 532), (1260, 530)], "#516479", half_gauge=7.0)
    paint_cart_tracks(a, wm, [(245, 510), (242, 410), (195, 396)], "#516479", half_gauge=6.0)
    paint_footprints(
        a,
        wm,
        [
            [(480, 810), (512, 910)],
            [(805, 560), (855, 622)],
            [(850, 210), (925, 275)],
            [(430, 370), (500, 270)],
            [(225, 345), (185, 210)],
            [(210, 675), (245, 880)],
        ],
    )

    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 20) / 190, 0, 1)[..., None] * 0.30
    a = a * (1 - dk) + hx("#35506e") * dk
    return save_zone("bt_nguyen", a, wm, colors=160)


def _load_bt_dong_glow_props():
    """Đọc tọa độ tinh thạch, cột băng, nấm, linh chi, rêu từ bt-dong.ts để vẽ quầng sáng nền khớp 100%."""
    import re

    src_path = os.path.join(G, "..", "..", "src", "data", "the-gioi", "bang-thien", "bt-dong.ts")
    with open(src_path, "r", encoding="utf-8") as fh:
        txt = fh.read()
    pat = re.compile(r"f:\s*'p/(quartz|cot_bang|mushroom|lingzhi|moss)'\s*,\s*x:\s*(\d+)\s*,\s*y:\s*(\d+)")
    out = []
    for kind, xs, ys in pat.findall(txt):
        out.append((kind, int(xs), int(ys)))
    return out


def make_bt_dong(seed=303):
    lw, lh = 1360, 820
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    # Bảng màu hang băng nâng độ sáng nền vừa đủ nhìn rõ lối đi, đá, quái mà vẫn giữ không khí hang sâu
    r = dict(
        g=["#1e2c44", "#273a58", "#32496d", "#3e5a82"],
        tuft="#182438",
        hi="#5c8ab0",
        d=["#2a3c59", "#354c6f", "#425e86"],
        s=["#263652", "#344a6e", "#46638c", "#6286b2"],
        w=["#143658", "#20527c", "#347ba8", "#8ee0f6"],
        shore="#4b7094",
        dot=["#7ed6f2", "#4c7298"],
        moss="#38647d",
    )
    n1, n2, n3 = noise(rs, 200, 4, w, h), noise(rs, 68, 4, w, h), noise(rs, 28, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.45 + 0.5, 0, 0.999) * 3 + bay * 0.30 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    # lối đi hang động hữu cơ nối cửa tây -> 5 khoang động (hốc) -> cửa đông
    ux = xx + (n1 - 0.5) * 140 + (n2 - 0.5) * 40
    uy = yy + (n1 - 0.5) * 110 + (n2 - 0.5) * 34
    hubs = [(85, 410), (340, 245), (420, 585), (680, 410), (955, 245), (965, 585), (1275, 410)]
    edges = [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4), (3, 5), (4, 6), (5, 6), (0, 3), (3, 6)]
    dists = [seg_dist(ux, uy, *px_xy(*hubs[i]), *px_xy(*hubs[j])) / 92 for i, j in edges]
    for hx_, hy_ in hubs[1:-1]:
        cx_, cy_ = px_xy(hx_, hy_)
        dists.append(np.hypot((ux - cx_) / 190, (uy - cy_) / 160))
    f = np.minimum.reduce(dists) + (n3 - 0.5) * 0.44 + (n2 - 0.5) * 0.22
    floor = f < 1.12
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 1.8 + 0.5, 0, 0.999) * 2 + bay * 0.38 + 0.3
    a[floor] = D[np.clip(td.astype(int), 0, 2)][floor]
    a[floor & ~bin_erode(floor, 3)] = D[0] * 0.78
    # mạch băng mảnh và vân đá nứt tự nhiên trên sàn hang động
    ice_vein = floor & (np.abs(n2 - 0.5) < 0.013)
    a[ice_vein] = hx("#6cb2d4")
    rock_crack = floor & (np.abs(n3 - 0.48) < 0.009)
    a[rock_crack] = hx("#1a2538")

    # Chỉ rải phiến đá cổ quanh 2 bệ đá cổ (bỏ lát gạch đều khắp hang)
    S = np.array([hx(c) for c in r["s"]])
    a1x, a1y = px_xy(680, 222)
    a2x, a2y = px_xy(1165, 338)
    altar_f = np.minimum(
        np.hypot((xx - a1x) / 145, (yy - a1y) / 108),
        np.hypot((xx - a2x) / 120, (yy - a2y) / 92),
    )
    paint_cobbles(a, rs, altar_f + (n3 - 0.5) * 0.35, n3, bay, S, r["moss"], limit=0.88, step_w=38, step_h=19)

    # các khe vực suối băng ngầm sát mép bắc và mép nam — GIỮ NGUYÊN MẶT NẠ NƯỚC wm
    _, ny = px_xy(0, 92)
    _, sy = px_xy(0, 728)
    edge_cavern = np.minimum(yy - ny, sy - yy)
    wm = (edge_cavern + (n1 - 0.5) * 110 + (n2 - 0.5) * 35) < 0
    # đảm bảo không tràn vào khu vực trung tâm y ∈ [135, 685]
    _, safe_top = px_xy(0, 130)
    _, safe_bot = px_xy(0, 690)
    wm &= (yy < safe_top) | (yy > safe_bot)
    wm = bin_open(bin_close(wm, 3), 3)
    paint_water(a, wm, n3, bay, r, rs, shore_w=5, ice_cracks=True)

    # Quầng sáng vẽ sẵn hắt xuống sàn quanh MỌI tinh thạch, cột băng, nấm, linh chi, rêu (tím, lam, lục)
    glow_rgb = np.zeros((h, w, 3), float)
    glow_props = _load_bt_dong_glow_props()
    # Bệ đá cổ cũng có quầng băng lam dịu
    glow_extras = [("cot_bang", 680, 222), ("cot_bang", 1166, 330)]
    for kind, lx, ly in glow_props + glow_extras:
        cx_, cy_ = px_xy(lx, ly)
        if kind == "quartz":
            is_cyan = ((lx * 3 + ly) % 5) < 2
            col = hx("#4ac8f8") if is_cyan else hx("#a46af2")
            sig = 58.0 if is_cyan else 54.0
            amp = 0.42 if is_cyan else 0.44
        elif kind == "cot_bang":
            col = hx("#4ec6f5")
            sig = 76.0
            amp = 0.36
        elif kind == "mushroom":
            col = hx("#40dcc8")
            sig = 38.0
            amp = 0.38
        elif kind == "lingzhi":
            col = hx("#c872f2")
            sig = 38.0
            amp = 0.38
        else:  # moss
            col = hx("#46d680")
            sig = 34.0
            amp = 0.32
        rad = int(sig * 2.8)
        x0, x1 = max(0, int(cx_ - rad)), min(w, int(cx_ + rad + 1))
        y0, y1 = max(0, int(cy_ - rad)), min(h, int(cy_ + rad + 1))
        if x1 <= x0 or y1 <= y0:
            continue
        dx = xx[y0:y1, x0:x1] - cx_
        dy = (yy[y0:y1, x0:x1] - cy_) * 1.15
        g_loc = amp * np.exp(-(dx * dx + dy * dy) / (2.0 * sig * sig))
        glow_rgb[y0:y1, x0:x1] += g_loc[..., None] * col

    # Nén mềm quầng cộng dồn để nhiều cụm sát nhau hắt màu rực rỡ mà không cháy trắng
    glow_soft = 112.0 * (1.0 - np.exp(-glow_rgb / 112.0))
    a = np.minimum(218.0, a + glow_soft)

    # nền đá cổ khắc vòng băng và vết xe mỏ bỏ lại (không đụng wm)
    paint_cavern_pad(a, wm, 680, 222, 68)
    paint_cavern_pad(a, wm, 1165, 338, 56)
    paint_cart_tracks(a, wm, [(150, 425), (235, 495), (275, 522), (312, 545)], "#1c2a42", half_gauge=5.5)
    paint_cart_tracks(a, wm, [(725, 320), (792, 245), (826, 226), (868, 212)], "#1c2a42", half_gauge=5.5)

    # tinh thể sáng nhỏ và đốm rêu phát sáng rải trên sàn đá
    paint_tufts(a, rs, n2, n3, r, count=2400, dot_count=2600, mask=~wm)

    # tường hang tối sâu dần ra rìa (nhẹ tay để không tối đen ở mép khung)
    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 40) / 180, 0, 1)[..., None] * 0.42
    a = a * (1 - dk) + hx("#0f1728") * dk
    return save_zone("bt_dong", a, wm, colors=160)


def make_bt_nhai(seed=404):
    """Bạch Hổ Nhai (1100 x 900 logic): mỏm núi vách dựng cao giữa vực sương sâu có đỉnh núi xa, hang hổ lớn vòm đá răng băng phía bắc."""
    lw, lh = 1100, 900
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY  # 2144 x 1792 (chia hết cho 8)
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]

    n1 = noise(rs, 210, 4, w, h)
    n2 = noise(rs, 72, 4, w, h)
    n3 = noise(rs, 28, 3, w, h)
    # Nhiễu ngang dẹt cho dải sương mềm trong vực
    n_mist_raw = noise(rs, 96, 3, max(64, w // 3), max(64, h // 2))
    n_mist = np.array(Image.fromarray((n_mist_raw * 255).astype("uint8")).resize((w, h), Image.BICUBIC)) / 255.0

    # --- 1. Mặt nạ mặt sân đi được (land = ~wm; wm = True là vách đá, hang sâu và vực không đi vào được)
    # Sân đấu tròn rộng ~520 đơn vị logic, tâm (550, 415)
    acx, acy = px_xy(550, 415)
    arena_d = np.hypot((xx - acx) / (266 * UNIT), (yy - acy) / (244 * UNIT)) - 1.0
    # Thềm trước cửa hang hổ phía bắc (550, 196) — mặt trước cửa hang đi được, từ y < 154 là vách bắc & lòng hang (wm=True)
    lcx, lcy = px_xy(550, 196)
    lair_d = np.hypot((xx - lcx) / (142 * UNIT), (yy - lcy) / (68 * UNIT)) - 1.0
    # Đường hẹp đi lên từ cổng nam (550, 825) lên sân đấu (550, 640)
    p0x, p0y = px_xy(550, 625)
    p1x, p1y = px_xy(550, 842)
    path_d = (seg_dist(xx, yy, p0x, p0y, p1x, p1y) - 76 * UNIT) / (180 * UNIT)
    # Bãi đáp nhỏ quanh cổng nam (550, 825) và biển chỉ đường (495, 790)
    gcx, gcy = px_xy(550, 816)
    gate_pad = np.hypot((xx - gcx) / (104 * UNIT), (yy - gcy) / (54 * UNIT)) - 1.0

    edge_noise = (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.06
    land_field = np.minimum.reduce([arena_d, lair_d, path_d, gate_pad]) + edge_noise
    _, north_wall_base_y = px_xy(0, 152)
    # Cắt ranh giới bắc tại chân vách núi phía bắc (lượn tự nhiên theo đá)
    north_cut = north_wall_base_y + (n2 - 0.5) * 18.0 - 12.0 * np.exp(-((xx - acx) / 140.0) ** 2)
    margin_out = (xx < OX + 40 * UNIT) | (xx > OX + (lw - 40) * UNIT) | (yy < north_cut) | (yy > OY + (lh - 34) * UNIT)
    land = (land_field < 0.0) & (~margin_out)
    # Bảo đảm sân đấu bán kính 245, thềm cửa hang và hành lang cổng nam luôn khô chắc chắn
    land |= (np.hypot((xx - acx) / (248 * UNIT), (yy - acy) / (230 * UNIT)) < 1.0) & (yy >= north_cut)
    land |= (np.abs(xx - acx) < 62 * UNIT) & (yy >= p0y - 20) & (yy <= p1y + 14)
    land |= np.hypot((xx - gcx) / (86 * UNIT), (yy - gcy) / (44 * UNIT)) < 1.0
    land |= (np.hypot((xx - lcx) / (112 * UNIT), (yy - lcy) / (48 * UNIT)) < 1.0) & (yy >= north_cut)
    land = bin_open(bin_close(land, 3), 2)
    # Lòng cửa hang và vách bắc phía trên north_cut luôn là wm = True (không bước xuyên vách)
    land &= yy >= north_cut
    wm = ~land

    # --- 2. Nền vực sâu thẳm, đỉnh núi xa mờ và các dải sương ngang mềm (dither ở mép)
    a = np.zeros((h, w, 3), float)
    # Đáy vực tối sâu, hơi chuyển sắc xanh thẫm theo chiều dọc
    abyss_v = np.clip((1.0 - yy / h) * 0.45 + n1 * 0.28 + 0.08, 0.0, 1.0)
    abyss_pal = np.array([hx("#080e19"), hx("#0d1626"), hx("#122034"), hx("#182940")])
    a[:] = abyss_pal[np.clip((abyss_v * 3.0 + bay * 0.45).astype(int), 0, 3)]

    # Vài dãy núi xa mờ nhấp nhô hữu cơ dưới vực (dùng sống núi bất đối xứng + nhiễu đá mạnh, tương phản dịu)
    x_norm = xx / w
    n1_row = n1[int(h * 0.5), :]
    n2_row = n2[int(h * 0.5), :]
    n3_row = n3[int(h * 0.5), :]
    ridge_specs = [
        (
            h * 0.42,
            [(0.06, 170, 0.13, 0.19), (0.20, 120, 0.10, 0.15), (0.81, 135, 0.14, 0.10), (0.95, 190, 0.16, 0.12)],
            hx("#1a293f"),
            hx("#101b2c"),
            0.0,
        ),
        (
            h * 0.78,
            [(0.04, 195, 0.14, 0.20), (0.18, 135, 0.12, 0.16), (0.31, 95, 0.10, 0.12), (0.72, 105, 0.12, 0.10), (0.86, 165, 0.16, 0.13), (0.97, 150, 0.13, 0.10)],
            hx("#172538"),
            hx("#0e1726"),
            2.1,
        ),
    ]
    xs_arr = np.arange(w) / float(w)
    for y_base, peaks, col_lit, col_sh, ph_off in ridge_specs:
        ridge_y = np.full(w, y_base + 40.0, float)
        slope_dir = np.zeros(w, float)
        for px_f, ph_px, wl, wr in peaks:
            dx_f = xs_arr - px_f
            # Sườn trái/phải bất đối xứng mềm mại với vai núi tự nhiên
            w_side = np.where(dx_f < 0, wl, wr)
            shape = np.exp(-((dx_f / w_side) ** 2) * 1.65)
            cand = y_base - ph_px * shape
            higher = cand < ridge_y
            ridge_y = np.where(higher, cand, ridge_y)
            slope_dir = np.where(higher, np.where(dx_f < 0, 1.0, -1.0), slope_dir)
        # Sống núi gồ ghề tự nhiên bằng nhiều tần số nhiễu
        jagged = (
            (n1_row - 0.5) * 48.0
            + (n2_row - 0.5) * 34.0
            + (n3_row - 0.5) * 16.0
            + np.sin(xs_arr * 27.0 + ph_off) * 12.0
            + np.sin(xs_arr * 63.0 + ph_off * 1.7) * 6.0
        )
        ridge_y += jagged
        in_mtn = wm & (yy >= ridge_y[None, :])
        depth_fade = np.clip((yy - ridge_y[None, :]) / 220.0, 0.0, 1.0)
        lit_side = (slope_dir[None, :] > 0) & ((n2 > 0.34) | (depth_fade < 0.22))
        mtn_col = np.where(lit_side[..., None], col_lit, col_sh)
        vis_mtn = in_mtn & ((1.0 - depth_fade * 0.90) + bay * 0.45 > 0.25)
        a[vis_mtn] = mtn_col[vis_mtn] * (1.0 - depth_fade[vis_mtn, None] * 0.65) + a[vis_mtn] * (
            depth_fade[vis_mtn, None] * 0.65
        )

    # Vài dải sương ngang mềm, thưa, tối vừa và chấm phủ dither ở mép (tuyệt đối không rằn ri)
    mist_strength = np.zeros((h, w), float)
    mist_bands = [
        # (y_frac, half_thick_px, x_center_frac, x_span_frac, amp)
        (0.16, 42.0, 0.18, 0.34, 0.52),
        (0.24, 36.0, 0.82, 0.32, 0.48),
        (0.45, 52.0, 0.16, 0.36, 0.56),
        (0.52, 46.0, 0.84, 0.34, 0.52),
        (0.73, 56.0, 0.24, 0.44, 0.58),
        (0.79, 48.0, 0.78, 0.42, 0.54),
        (0.93, 44.0, 0.50, 0.78, 0.46),
    ]
    for yf, thick, xcf, xsf, amp in mist_bands:
        cy_b = yf * h + np.sin(xx * 0.0045 + yf * 12.0) * 24.0 + (n_mist - 0.5) * 32.0
        v_prof = np.exp(-((yy - cy_b) / thick) ** 2)
        h_prof = np.exp(-((x_norm - xcf) / xsf) ** 2)
        wisp = np.clip((n_mist - 0.28) * 1.55, 0.0, 1.0)
        mist_strength = np.maximum(mist_strength, amp * v_prof * h_prof * (0.45 + 0.55 * wisp))

    # Áp dải sương qua 3 nấc màu dịu dùng chấm phủ Bayer dither để mép tan mềm mại
    m_dith = mist_strength + bay * 0.24
    m1 = wm & (m_dith > 0.18)
    m2 = wm & (m_dith > 0.34)
    m3 = wm & (m_dith > 0.50)
    a[m1] = a[m1] * 0.72 + hx("#243952") * 0.28
    a[m2] = a[m2] * 0.56 + hx("#375370") * 0.44
    a[m3] = a[m3] * 0.44 + hx("#52718f") * 0.56

    # --- 3. Vách núi phía nam và hai bên dày 65..112 px: thớ đá dọc, gờ, bậc nứt, băng bám mép trên, tối dần xuống vực
    # Chiều dày vách thay đổi hữu cơ từ 68 tới 112 px theo phương ngang
    local_cliff_h = np.clip(
        88.0 + (n1[int(h // 2), :] - 0.5) * 34.0 + np.sin(np.arange(w) * 0.011) * 12.0,
        68.0,
        112.0,
    )
    # Quét dọc tìm độ sâu dưới mép đất gần nhất (tối đa 112 px)
    cliff_dy = np.full((h, w), 999, dtype=np.int16)
    for dy in range(1, 113):
        shifted = np.roll(land, dy, axis=0)
        shifted[:dy, :] = False
        hit = wm & shifted & (cliff_dy == 999)
        cliff_dy[hit] = dy

    cliff_mask = wm & (cliff_dy <= local_cliff_h[None, :])
    c_t = np.clip(cliff_dy.astype(float) / local_cliff_h[None, :], 0.0, 1.0)

    # Thớ đá dọc phân mảng (mặt sáng bên trái, mặt tối bên phải) + gờ bậc ngang + khe nứt chéo
    col_wave = np.sin(xx * 0.095 + n2 * 4.2) + 0.5 * np.sin(xx * 0.23 + n3 * 3.0)
    facet_lit = col_wave > 0.15
    crevice = (np.abs(col_wave + 0.75) < 0.20) | ((np.abs(n3 - 0.50) < 0.014) & (c_t > 0.14))
    ledge = (np.abs((cliff_dy.astype(float) + (n2 - 0.5) * 16.0) % 28.0 - 14.0) < 2.2) & (c_t > 0.18) & (c_t < 0.86)
    ledge_sh = np.roll(ledge, 3, axis=0) & (~ledge) & cliff_mask

    # Màu vách đá tối dần xuống đáy vực
    top_lit = hx("#637991")
    top_mid = hx("#4a5f77")
    top_dark = hx("#34455b")
    bot_col = hx("#111c2d")
    base_wall = np.where(facet_lit[..., None], top_lit, top_mid)
    base_wall = np.where(crevice[..., None], top_dark * 0.78, base_wall)
    # Tối dần theo chiều sâu c_t và dither ở chân vách cho ăn vào vực sâu
    wall_col = base_wall * (1.0 - c_t[..., None] * 0.78) + bot_col * (c_t[..., None] * 0.78)
    wall_col = np.where(ledge[..., None], np.minimum(185.0, wall_col * 1.24 + 14.0), wall_col)
    wall_col = np.where(ledge_sh[..., None], wall_col * 0.68, wall_col)
    # Chân vách (c_t > 0.82) chấm phủ dither hòa vào bóng vực
    cliff_draw = cliff_mask & ((c_t < 0.84) | ((1.0 - c_t) * 6.0 + bay * 0.65 > 0.35))
    a[cliff_draw] = np.clip(wall_col[cliff_draw], 10, 210)

    # Băng và tuyết bám dày mép trên vách + răng băng nhỏ rủ xuống
    lip_h = 8.0 + n3 * 9.0 + np.maximum(0.0, np.sin(xx * 0.19 + n2 * 5.0)) * 7.0
    ice_lip = cliff_mask & (cliff_dy.astype(float) <= lip_h)
    ice_lip_edge = cliff_mask & (cliff_dy.astype(float) > lip_h) & (cliff_dy.astype(float) <= lip_h + 2.5)
    a[ice_lip] = np.where(
        (n3[ice_lip] > 0.45)[:, None],
        hx("#b2ccd9"),
        hx("#8eaec2"),
    )
    a[ice_lip_edge] = hx("#2a3a4f")

    # --- 4. Vách núi dựng đứng phía BẮC cao hơn sân + Cửa hang hổ lớn (hai vai dốc lởm chởm nối liền vào vách sân, không cạnh cắt dọc)
    nw_x0, _ = px_xy(550, 154)
    has_land_col = land.any(axis=0)
    land_top_1d = np.where(has_land_col, np.argmax(land, axis=0).astype(float), float(h))
    # Đường chân vách bắc bám khít theo mép bắc thực tế của mỏm đá land, uốn cong xuống hai vai sân
    land_top_2d = land_top_1d[None, :]
    nw_span = 238.0 * UNIT
    dx_nw = (xx - nw_x0) / nw_span
    # Đường bao giảm mượt về đúng 0 ở mép vai (|dx_nw| -> 0.98), tuyệt đối không cắt thẳng đứng
    nw_env = np.clip(1.0 - (np.abs(dx_nw) / 0.98) ** 2, 0.0, 1.0) ** 1.45
    nw_jagged_env = np.clip(nw_env * 1.5, 0.0, 1.0)
    n2_ridge = n2[int(round(north_wall_base_y)), :]
    n3_ridge = n3[int(round(north_wall_base_y)), :]
    jagged_1d = (
        (n2_ridge - 0.5) * 34.0
        + (n3_ridge - 0.5) * 18.0
        + np.sin(np.arange(w) * 0.055) * 9.0
        + np.sin(np.arange(w) * 0.13 + 1.1) * 5.0
    )
    ridge_profile = nw_env * (
        168.0 * np.exp(-((dx_nw / 0.58) ** 2))
        + 68.0 * np.exp(-(((dx_nw + 0.42) / 0.22) ** 2))
        + 62.0 * np.exp(-(((dx_nw - 0.44) / 0.22) ** 2))
        + 36.0 * np.exp(-(((dx_nw + 0.72) / 0.18) ** 2))
        + 34.0 * np.exp(-(((dx_nw - 0.72) / 0.18) ** 2))
    ) + nw_jagged_env * jagged_1d[None, :]
    ridge_profile = np.maximum(0.0, ridge_profile)

    # Đỉnh núi hạ dần theo sườn lởm chởm tới khi chạm đúng mép vai của sân (ridge_profile -> 0)
    nw_bot_y = land_top_2d + 4.0
    nw_top_y = land_top_2d - ridge_profile
    nw_mask = wm & has_land_col[None, :] & (yy >= nw_top_y) & (yy <= nw_bot_y) & (ridge_profile > 1.5)
    nw_rel_y = np.clip((yy - nw_top_y) / np.maximum(14.0, nw_bot_y - nw_top_y), 0.0, 1.0)

    # Bề mặt vách bắc dựng đứng: thớ đá dọc, ánh sáng trên-trái, gờ ngang và mũ tuyết tan dần ra hai vai
    nw_col_wave = np.sin(xx * 0.085 + n2 * 3.8) + 0.45 * np.sin(xx * 0.21 + n3 * 2.5)
    nw_lit = (nw_col_wave > 0.05) | (dx_nw < -0.15)
    nw_crev = (np.abs(nw_col_wave + 0.7) < 0.22) | (np.abs(n3 - 0.49) < 0.015)
    nw_ledge = np.abs((yy - nw_top_y + n2 * 14.0) % 34.0 - 17.0) < 2.4
    nw_wall = np.where(nw_lit[..., None], hx("#5e748c"), hx("#43576e"))
    nw_wall = np.where(nw_crev[..., None], hx("#263447"), nw_wall)
    nw_wall = nw_wall * (1.06 - 0.30 * nw_rel_y[..., None])
    nw_wall = np.where(nw_ledge[..., None], np.minimum(195.0, nw_wall * 1.18 + 10.0), nw_wall)
    # Tuyết phủ dọc sống đỉnh vách bắc, mỏng dần và tan tự nhiên khi sườn hạ thấp xuống hai vai sân
    snow_cap_frac = np.clip((ridge_profile - 18.0) / 95.0, 0.0, 1.0) * (0.19 + (n3 - 0.5) * 0.10)
    nw_snow = nw_mask & (nw_rel_y < snow_cap_frac) & (ridge_profile > 22.0)
    nw_outline = nw_mask & (~bin_erode(nw_mask, 2)) & (yy < nw_bot_y - 4.0)
    a[nw_mask] = np.clip(nw_wall[nw_mask], 14, 205)
    a[nw_snow] = np.where((n3[nw_snow] > 0.45)[:, None], hx("#bccfd9"), hx("#99b3c4"))
    a[nw_outline] = hx("#233144")

    # Cửa hang hổ lớn ngay chính giữa chân vách bắc: rộng lòng 176 px (vòm ngoài 224 px), cao ~112 px!
    cave_cx, cave_by = px_xy(550, 158)
    cave_rx = 88.0   # rộng miệng hang 176 px (> 150 px)
    cave_ry = 104.0  # cao vòm hang 104 px
    # Hình vòm đá hơi gồ ghề tự nhiên (nửa elip đứng phía trên cave_by)
    cdx = (xx - cave_cx) / cave_rx
    cdy = (cave_by - yy) / cave_ry
    cave_u = np.hypot(cdx, np.maximum(0.0, cdy)) + (n3 - 0.5) * 0.08
    in_arch_band = (yy <= cave_by + 6.0) & (yy >= cave_by - cave_ry - 34.0)
    arch_outer = in_arch_band & (cave_u >= 0.96) & (cave_u <= 1.28)
    arch_bevel = in_arch_band & (cave_u >= 0.88) & (cave_u < 0.96)
    cave_mouth = (yy <= cave_by + 4.0) & (cave_u < 0.96)

    # Đảm bảo miệng hang ăn lên trên đất là bất khả xâm phạm (wm = True), chỉ chừa thềm phía trước y >= cave_by
    # Vẽ vòm đá lớn ghép phiến xung quanh cửa hang
    arch_ang = np.arctan2(np.maximum(0.0, cdy), cdx)
    stone_joint = np.abs(np.sin(arch_ang * 7.0)) < 0.09
    arch_lit = (cdx < 0.15) & (cdy > 0.25)
    arch_col = np.where(arch_lit[..., None], hx("#72879e"), hx("#4a5d73"))
    arch_col = np.where(stone_joint[..., None], hx("#243143"), arch_col)
    a[arch_outer] = arch_col[arch_outer]
    a[arch_outer & (cave_u > 1.21)] = hx("#233042")
    a[arch_bevel] = hx("#2c3c52")
    # Tuyết đọng trên đỉnh vòm đá
    arch_snow = arch_outer & (cdy > 0.72) & (cave_u > 1.08)
    a[arch_snow] = hx("#b6cbd7")

    # Lòng hang tối dần vào sâu (chuyển 4 nấc tối bằng dither để thấy chiều sâu hang động)
    cave_depth = np.clip(1.0 - cave_u * 0.92 + np.clip((cave_by - yy) / cave_ry, 0.0, 1.0) * 0.35, 0.0, 1.0)
    cave_pal = np.array([hx("#1c293c"), hx("#121c2c"), hx("#0a101b"), hx("#05080f")])
    c_idx = np.clip((cave_depth * 3.4 + bay * 0.45).astype(int), 0, 3)
    a[cave_mouth] = cave_pal[c_idx][cave_mouth]

    # Nhũ băng rủ từ trần vòm hang như hàm răng Bạch Hổ (11 chiếc to nhỏ xen kẽ)
    fang_specs = [
        (-70, 26, 7), (-54, 42, 9), (-38, 28, 7), (-22, 48, 10), (-8, 30, 7),
        (6, 46, 10), (22, 32, 8), (38, 44, 9), (54, 28, 7), (70, 24, 6),
    ]
    for fx_off, flen, fw_half in fang_specs:
        fx_c = cave_cx + fx_off
        # Chân răng băng dính sát đường vòm trong
        arch_top_at_x = cave_by - cave_ry * math.sqrt(max(0.05, 1.0 - (fx_off / (cave_rx * 0.96)) ** 2))
        y_top_i = int(round(arch_top_at_x)) - 4
        y_bot_i = int(round(arch_top_at_x + flen))
        for fy_i in range(max(2, y_top_i), min(h - 2, y_bot_i)):
            t_f = max(0.0, (fy_i - arch_top_at_x) / max(1.0, flen))
            half_w_at_y = max(1, int(round(fw_half * (1.0 - t_f) ** 0.85)))
            x_l = max(2, int(round(fx_c - half_w_at_y)))
            x_r = min(w - 2, int(round(fx_c + half_w_at_y)))
            a[fy_i, x_l : x_r + 1] = hx("#7baec7")
            if x_r > x_l + 1:
                # Sườn trái sáng băng trắng lam, sườn phải xanh sẫm, viền tối nổi bật trên nền hang đen
                mid_x = int(round(fx_c))
                a[fy_i, x_l + 1 : max(x_l + 2, mid_x + 1)] = hx("#bddce8")
                a[fy_i, x_l] = hx("#23374d")
                a[fy_i, x_r] = hx("#23374d")

    # --- 5. Vẽ mặt đất mỏm núi tuyết và đá băng (trên phần land, trần <= 220 không cháy trắng)
    r = dict(
        g=["#6d859c", "#859eb3", "#a0b7c7", "#bccfd9"],
        tuft="#5c758c",
        hi="#cbdce4",
        d=["#546377", "#66768a", "#798a9e"],
        s=["#475469", "#5d6c82", "#76869b", "#96a6b6"],
        dot=["#cbdce5", "#7690a6"],
        moss="#b4c8d4",
    )
    G_pal = np.array([hx(c) for c in r["g"]])
    gv = np.clip((n1 * 0.52 + n2 * 0.48 - 0.5) * 1.45 + 0.5, 0, 0.999) * 3.0 + bay * 0.30 + 0.2
    a[land] = G_pal[np.clip(gv.astype(int), 0, 3)][land]

    # Viền đá sẫm sát mép vực trên mặt mỏm núi
    land_edge_d = edt(land)
    rim_rock = land & (land_edge_d < 16 + (n3 - 0.5) * 10)
    a[rim_rock] = a[rim_rock] * 0.45 + hx("#4f6177") * 0.55
    rim_out = land & (land_edge_d < 4.5)
    a[rim_out] = hx("#37485e")

    # Con đường đá hẹp từ cổng nam lên sân đấu
    S = np.array([hx(c) for c in r["s"]])
    D = np.array([hx(c) for c in r["d"]])
    road_dist = seg_dist(xx + (n2 - 0.5) * 18, yy, *px_xy(550, 835), *px_xy(550, 625)) / (44 * UNIT)
    arena_floor_f = np.hypot((xx - acx) / (230 * UNIT), (yy - acy) / (212 * UNIT))
    stone_f = np.minimum(road_dist, arena_floor_f) + (n3 - 0.5) * 0.25
    dirt_m = land & (stone_f < 1.06)
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 1.8 + 0.5, 0, 0.999) * 2 + bay * 0.4 + 0.3
    a[dirt_m] = D[np.clip(td.astype(int), 0, 2)][dirt_m]

    # Lát đá phong hóa, nứt vỡ trên sân đấu tròn & bậc đá lối lên
    paint_cobbles(a, rs, np.where(land, stone_f, 9.0), n3, bay, S, r["moss"], limit=0.90, step_w=34, step_h=17)

    # Vòng đá cổ vỡ bao quanh sân đấu tròn (bán kính ~215 logic)
    ad_px = np.hypot(xx - acx, (yy - acy) / 0.92)
    ring_r = 208 * UNIT
    ring_m = land & (np.abs(ad_px - ring_r) < 12) & (n2 > 0.30)
    a[ring_m] = S[2] * 0.92
    a[land & (np.abs(ad_px - ring_r - 11) < 2.2) & (n2 > 0.30)] = S[0] * 0.62
    a[land & (np.abs(ad_px - ring_r + 11) < 2.2) & (n2 > 0.30)] = S[0] * 0.62
    inner_r = 104 * UNIT
    a[land & (np.abs(ad_px - inner_r) < 3.0) & (n3 > 0.38)] = hx("#65b2cc") * 0.45 + S[0] * 0.55

    # Các bậc thang đá rõ rệt trên con đường đi lên (y từ 800 lên 640)
    for step_ly in range(648, 804, 18):
        _, sy_p = px_xy(550, step_ly)
        sx0, _ = px_xy(512, step_ly)
        sx1, _ = px_xy(588, step_ly)
        sy_i, sx0_i, sx1_i = int(sy_p), int(sx0), int(sx1)
        a[sy_i : sy_i + 4, sx0_i:sx1_i] = S[3] * 0.92
        a[sy_i + 4 : sy_i + 7, sx0_i:sx1_i] = S[0] * 0.62

    # Vết nứt nền sân đấu và các vết cào khổng lồ của Bạch Hổ
    cracks = land & (arena_floor_f < 1.02) & (np.abs(n3 - 0.5) < 0.011)
    a[cracks] = hx("#283548")
    cracks_hi = land & np.roll(cracks, 1, axis=0) & (~cracks)
    a[cracks_hi] = np.minimum(218, a[cracks_hi] * 0.6 + hx("#bfd4df") * 0.4)

    claws = [
        (485, 345, -0.45, 42), (618, 355, 0.52, 44), (545, 425, 0.16, 48),
        (472, 478, -0.32, 38), (628, 482, 0.38, 40), (552, 548, -0.18, 36),
        (518, 265, 0.28, 36), (588, 272, -0.36, 36),
    ]
    for clx, cly, ang, length_px in claws:
        px0, py0 = px_xy(clx, cly)
        ca, sa = math.cos(ang), math.sin(ang)
        nx_, ny_ = -sa, ca
        for k in (-1, 0, 1):
            off = k * 9.5
            half = length_px * (0.55 if k == 0 else 0.42)
            steps_n = int(half * 2)
            for s_i in range(steps_n + 1):
                u = -half + s_i
                gx = int(round(px0 + ca * u + nx_ * off))
                gy = int(round(py0 + sa * u + ny_ * off))
                if 2 <= gx < w - 2 and 2 <= gy < h - 2 and land[gy, gx]:
                    a[gy - 1 : gy + 2, gx - 1 : gx + 2] = a[gy - 1 : gy + 2, gx - 1 : gx + 2] * 0.35 + hx("#243144") * 0.65
                    if land[gy + 2, gx]:
                        a[gy + 2, gx] = a[gy + 2, gx] * 0.6 + hx("#bed4e0") * 0.4

    # Bóng cửa hang hắt ra thềm + xương vụn và từng cụm lông trắng của Bạch Hổ trước cửa hang
    thresh_d = np.hypot((xx - cave_cx) / 115.0, (yy - (cave_by + 10.0)) / 42.0)
    thresh_sh = land & (thresh_d < 1.0)
    a[thresh_sh] = a[thresh_sh] * (0.55 + 0.45 * thresh_d[thresh_sh, None])

    # Xương vụn (màu ngà lạnh) và cụm lông trắng rải trước cửa hang (y: 162..208 logic)
    bone_c = hx("#c9ced4")
    bone_sh = hx("#525e6d")
    fur_c = hx("#d4e2ea")
    fur_hi = hx("#dde8ee")
    for _ in range(38):
        bx = int(round(cave_cx + rs.uniform(-125, 125)))
        by = int(round(cave_by + rs.uniform(8, 72)))
        if not (4 <= bx < w - 12 and 4 <= by < h - 8 and land[by, bx]):
            continue
        blen = rs.randint(5, 11)
        bang = rs.uniform(-0.7, 0.7)
        for s_i in range(blen):
            px_b = int(round(bx + math.cos(bang) * s_i))
            py_b = int(round(by + math.sin(bang) * s_i))
            if 2 <= px_b < w - 2 and 2 <= py_b < h - 2 and land[py_b, px_b]:
                a[py_b, px_b] = bone_c
                a[py_b + 1, px_b] = bone_sh
    for _ in range(44):
        fx_t = int(round(cave_cx + rs.uniform(-135, 135)))
        fy_t = int(round(cave_by + rs.uniform(6, 78)))
        if not (4 <= fx_t < w - 8 and 4 <= fy_t < h - 8 and land[fy_t, fx_t]):
            continue
        # Cụm 3-4 sợi lông trắng mảnh vương trên đá/tuyết
        for k in range(rs.randint(3, 6)):
            ox_f = fx_t + rs.randint(-4, 5)
            oy_f = fy_t + rs.randint(-3, 4)
            if 2 <= ox_f < w - 3 and 2 <= oy_f < h - 3 and land[oy_f, ox_f]:
                a[oy_f, ox_f : ox_f + 2] = fur_hi if rs.rand() < 0.55 else fur_c
                a[oy_f + 1, ox_f + 1] = fur_c

    # Cỏ tuyết lác đác và gờ tuyết gió thổi trên mỏm núi
    paint_tufts(a, rs, n2, n3, r, count=1800, dot_count=1200, mask=land & (~dirt_m))
    paint_snow_drifts(a, wm, dirt_m, n2, n3)

    # Tối nhẹ bốn góc ngoài vực
    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 20) / 180, 0, 1)[..., None] * 0.28
    a = a * (1 - dk) + hx("#070c16") * dk
    return save_zone("bt_nhai", a, wm, colors=155)


def make_bc_bang_tinh(seed=505):
    """Bí cảnh Băng Tinh Quật (T28): sân băng bầu dục giữa vực băng, vòng phù văn giữa sân, lối cửa ra phía nam."""
    import re

    lw, lh = 960, 720
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    r = dict(
        g=["#1a2740", "#223354", "#2b4068", "#35507c"],
        tuft="#182438",
        hi="#6aa4cc",
        d=["#3a5b84", "#46699a", "#5479ad"],
        s=["#2c4266", "#3a5680", "#4c6c9a", "#6a8ec0"],
        w=["#0c2440", "#123658", "#1d5682", "#6fc6ea"],
        shore="#5d8cb8",
        dot=["#9ee4fa", "#6a96c4"],
        moss="#3c6a8a",
    )
    n1, n2, n3 = noise(rs, 180, 4, w, h), noise(rs, 60, 4, w, h), noise(rs, 26, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    a = g[np.clip((np.clip((v - 0.5) * 1.4 + 0.5, 0, 0.999) * 3 + bay * 0.3 + 0.2).astype(int), 0, 3)]

    # sân băng: bầu dục tâm (480, 380) bán trục 380 x 270, mép gợn; thêm lối nam tới cửa ra
    cx, cy = px_xy(480, 380)
    e = np.hypot((xx - cx) / (380 * UNIT), (yy - cy) / (270 * UNIT)) + (n2 - 0.5) * 0.10 + (n3 - 0.5) * 0.05
    gx0, _ = px_xy(420, 0)
    gx1, gy0 = px_xy(540, 560)
    _, gy1 = px_xy(0, 690)
    lane = (xx > gx0) & (xx < gx1) & (yy > gy0) & (yy < gy1)
    floor = (e < 1.0) | lane
    wm = ~floor
    wm = bin_open(bin_close(wm, 3), 3)
    floor = ~wm
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 1.8 + 0.5, 0, 0.999) * 2 + bay * 0.38 + 0.3
    a[floor] = D[np.clip(td.astype(int), 0, 2)][floor]
    # vân băng nứt và mặt băng bóng loáng
    a[floor & (np.abs(n2 - 0.5) < 0.012)] = hx("#a6e2f6")
    a[floor & (np.abs(n3 - 0.47) < 0.008)] = hx("#2a4466")
    sheen = floor & (np.abs(((xx - yy * 0.6) % 220) - 110) < 6) & (n1 > 0.5)
    a[sheen] = a[sheen] * 0.6 + hx("#cfefff") * 0.4
    paint_water(a, wm, n3, bay, r, rs, shore_w=6, ice_cracks=True)

    # vòng phù văn giữa sân (chỗ trùm hiện) và vòng rương phía bắc
    paint_cavern_pad(a, wm, 480, 330, 150, ring_hex="#8fdcf8")
    paint_cavern_pad(a, wm, 480, 250, 52, ring_hex="#f4d873")

    # quầng sáng quanh tinh thạch và cột băng đọc từ file khu
    src_path = os.path.join(G, "..", "..", "src", "data", "the-gioi", "bang-thien", "bc-bang-tinh.ts")
    with open(src_path, "r", encoding="utf-8") as fh:
        txt = fh.read()
    glow_rgb = np.zeros((h, w, 3), float)
    for kind, xs, ys in re.findall(r"f:\s*'p/(quartz|icicle|cot_bang)'\s*,\s*x:\s*(\d+)\s*,\s*y:\s*(\d+)", txt):
        px_, py_ = px_xy(int(xs), int(ys))
        col = hx("#a46af2") if kind == "quartz" and int(xs) % 3 == 0 else hx("#4ac8f8")
        sig, amp = (70.0, 0.4) if kind == "cot_bang" else (52.0, 0.42)
        rad = int(sig * 2.8)
        x0, x1 = max(0, int(px_ - rad)), min(w, int(px_ + rad + 1))
        y0, y1 = max(0, int(py_ - rad)), min(h, int(py_ + rad + 1))
        dx = xx[y0:y1, x0:x1] - px_
        dy = (yy[y0:y1, x0:x1] - py_) * 1.15
        glow_rgb[y0:y1, x0:x1] += (amp * np.exp(-(dx * dx + dy * dy) / (2.0 * sig * sig)))[..., None] * col
    a = np.minimum(222.0, a + 112.0 * (1.0 - np.exp(-glow_rgb / 112.0)))

    paint_tufts(a, rs, n2, n3, r, count=900, dot_count=1800, mask=floor)
    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 40) / 180, 0, 1)[..., None] * 0.5
    a = a * (1 - dk) + hx("#0a1222") * dk
    return save_zone("bc_bang_tinh", a, wm, colors=128)


# ---- T24 đợt 0: khu phụ Hàn Vụ Lâm và bí cảnh Tuyết Vực Kiếm Trủng
LAM_TRAILS = [
    [(600, 960), (598, 840), (548, 720), (458, 610), (432, 492), (492, 378), (596, 300), (616, 205), (600, 110)],
    [(432, 492), (318, 452), (222, 388), (176, 276)],
    [(548, 720), (690, 700)],
    [(596, 300), (760, 318), (900, 300), (1040, 262)],
]
LAM_TREES = ("fir", "fir_to", "fir_nho", "pine", "pine_nho", "snag")


def _zone_props(fname):
    """Đọc danh sách vật (f, x, y) trong file dữ liệu khu để vẽ bóng tán hay quầng sáng lên nền."""
    import re

    src_path = os.path.join(G, "..", "..", "src", "data", "the-gioi", "bang-thien", fname)
    with open(src_path, "r", encoding="utf-8") as fh:
        txt = fh.read()
    return [(f, int(x), int(y)) for f, x, y in re.findall(r"f:\s*'p/(\w+)'\s*,\s*x:\s*(\d+)\s*,\s*y:\s*(\d+)", txt)]


def make_bt_lam(seed=606):
    """Khu phụ Hàn Vụ Lâm: tuyết dưới tán thông, lối mòn tuyết nén, hồ băng nứt có lỗ nước đen, bóng tán cây đọc từ file khu."""
    lw, lh = 1200, 960
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    # tuyết dưới tán rừng tối và lạnh hơn Tuyết Nguyên một nấc; nước trong lỗ băng gần như đen
    r = dict(
        g=["#687f96", "#7c93a8", "#92a8ba", "#a7bbca"],
        tuft="#566f86",
        hi="#c2d3dd",
        d=["#55677b", "#65788c", "#76899c"],
        s=["#46536a", "#5d6b82", "#76869a", "#97a6b5"],
        w=["#0f2236", "#163049", "#20405c", "#9ec6da"],
        shore="#b8d4e2",
        dot=["#c6d8e2", "#748ca2"],
        moss="#a6bccb",
    )
    n1, n2, n3 = noise(rs, 200, 4, w, h), noise(rs, 70, 4, w, h), noise(rs, 28, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.5 + 0.5, 0, 0.999) * 3 + bay * 0.30 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    # lối mòn tuyết nén, uốn theo nhiễu cho mềm (khớp với công cụ rải cây)
    ux = xx + (n1 - 0.5) * 90 + (n2 - 0.5) * 26
    uy = yy + (n1 - 0.5) * 80 + (n2 - 0.5) * 24
    f = np.full((h, w), 9.0)
    for k, pts in enumerate(LAM_TRAILS):
        wd = 50 if k == 0 else 40
        for i in range(len(pts) - 1):
            f = np.minimum(f, seg_dist(ux, uy, *px_xy(*pts[i]), *px_xy(*pts[i + 1])) / wd)
    f = f + (n3 - 0.5) * 0.44 + (n2 - 0.5) * 0.22
    dirt = f < 1.0
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 2 + 0.5, 0, 0.999) * 2 + bay * 0.45 + 0.3
    a[dirt] = D[np.clip(td.astype(int), 0, 2)][dirt]
    a[dirt & ~bin_erode(dirt, 2)] = D[0] * 0.8
    a[dirt & ~np.roll(dirt, 2, 0)] = D[0] * 0.64
    a[bin_dilate(dirt) & ~dirt] = hx(r["g"][3])

    # hồ băng nứt: mặt băng đi được, chỉ các lỗ nước đen là nước
    cx, cy = px_xy(870, 600)
    e = np.hypot((xx - cx) / (215 * UNIT), (yy - cy) / (150 * UNIT)) + (n1 - 0.5) * 0.42 + (n2 - 0.5) * 0.2 + (n3 - 0.5) * 0.06
    lake = e < 1.0
    I = np.array([hx("#7b9fb6"), hx("#92b6ca"), hx("#a8c8da")])
    ti = np.clip(((n3 * 0.5 + n2 * 0.5) - 0.5) * 2 + 0.5, 0, 0.999) * 2 + bay * 0.4 + 0.3
    a[lake] = I[np.clip(ti.astype(int), 0, 2)][lake]
    sheen = lake & (np.abs(((xx - yy * 0.55) % 180) - 90) < 5) & (n1 > 0.45)
    a[sheen] = a[sheen] * 0.6 + hx("#d6ecf6") * 0.4
    a[lake & (np.abs(n2 - 0.5) < 0.010)] = hx("#e0eef4")
    a[lake & (np.abs(n3 - 0.45) < 0.008)] = hx("#5d8098")
    rim = lake & ~bin_erode(lake, 3)
    a[rim] = a[rim] * 0.55 + hx("#d2e2ea") * 0.45
    a[bin_dilate(lake, 2) & ~lake] = hx("#5e7489")
    wm = np.zeros((h, w), bool)
    for hx_, hy_, rx_, ry_ in [(760, 555, 52, 30), (985, 690, 62, 34), (830, 708, 40, 24), (1000, 540, 44, 28), (720, 612, 30, 20)]:
        qx, qy = px_xy(hx_, hy_)
        wm |= np.hypot((xx - qx) / (rx_ * UNIT), (yy - qy) / (ry_ * UNIT)) + (n3 - 0.5) * 0.35 < 1.0
    wm &= lake
    wm = bin_open(bin_close(wm, 2), 2)
    paint_water(a, wm, n3, bay, r, rs, shore_w=5, ice_cracks=False)

    # nền đá cổ trước Bí Cảnh Môn Kiếm Trủng
    paint_cavern_pad(a, wm, 600, 128, 92, ring_hex="#a6c8de")

    # bóng tán thông và lá kim rụng dưới gốc (đọc vị trí cây trong bt-lam.ts)
    shade = np.zeros((h, w), float)
    needle = hx("#4c6176")
    for kind, x, y in _zone_props("bt-lam.ts"):
        if kind not in LAM_TREES:
            continue
        px_, py_ = px_xy(x, y)
        big = 40.0 if kind == "fir_to" else 24.0 if kind.endswith("_nho") else 32.0
        rad = int(big * 2.2)
        x0, x1 = max(0, int(px_ - rad)), min(w, int(px_ + rad + 1))
        y0, y1 = max(0, int(py_ - rad)), min(h, int(py_ + rad + 1))
        dx = xx[y0:y1, x0:x1] - (px_ + 6)
        dy = (yy[y0:y1, x0:x1] - (py_ + 4)) * 1.5
        shade[y0:y1, x0:x1] += np.exp(-(dx * dx + dy * dy) / (2.0 * big * big))
        for _ in range(14):
            qx = int(px_ + rs.randint(-int(big), int(big) + 1))
            qy = int(py_ + rs.randint(-int(big * 0.6), int(big * 0.6) + 1))
            if 2 <= qx < w - 3 and 2 <= qy < h - 2 and not wm[qy, qx] and not lake[qy, qx]:
                a[qy, qx : qx + 2] = needle
    a = a * (1 - 0.30 * np.clip(shade, 0, 1.2)[..., None] / 1.2)

    paint_tufts(a, rs, n2, n3, r, count=4200, dot_count=1600, mask=~dirt & ~wm & ~lake)
    # gờ tuyết gió thổi dịu hơn Tuyết Nguyên: dưới tán rừng ít gió
    drift = ~wm & ~lake & ~dirt & (np.abs(n2 - 0.68) < 0.022) & (n3 > 0.45)
    a[drift] = a[drift] * 0.74 + hx("#c4d6e0") * 0.26
    paint_footprints(
        a,
        wm,
        [
            [(590, 880), (560, 740), (470, 620)],
            [(430, 480), (300, 440), (200, 300)],
            [(560, 300), (612, 210), (600, 150)],
        ],
        col_hex="#4f647a",
    )

    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 20) / 190, 0, 1)[..., None] * 0.34
    a = a * (1 - dk) + hx("#2c4258") * dk
    return save_zone("bt_lam", a, wm, colors=160)


def make_bc_kiem_trung(seed=707):
    """Bí cảnh Tuyết Vực Kiếm Trủng: sân tuyết đêm quanh một gò mộ, kiếm cũ cắm đầy đất, vực tối bao quanh, lối nam ra cửa."""
    lw, lh = 960, 720
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    r = dict(
        g=["#161e2e", "#1c2638", "#232f45", "#2b3952"],
        tuft="#141b29",
        hi="#8aa6c4",
        d=["#5d6f88", "#6b7e97", "#7b8ea6"],
        s=["#3a465c", "#4a5870", "#5d6c84", "#7a8aa2"],
        w=["#080e1a", "#0c1626", "#132036", "#56708e"],
        shore="#46586f",
        dot=["#a8bcd4", "#56688a"],
        moss="#4e6078",
    )
    n1, n2, n3 = noise(rs, 180, 4, w, h), noise(rs, 60, 4, w, h), noise(rs, 26, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    a = g[np.clip((np.clip((v - 0.5) * 1.4 + 0.5, 0, 0.999) * 3 + bay * 0.3 + 0.2).astype(int), 0, 3)]

    # sân tuyết bầu dục tâm (480, 360), bán trục 390 x 270, thêm lối nam ra cửa
    cx, cy = px_xy(480, 360)
    e = np.hypot((xx - cx) / (390 * UNIT), (yy - cy) / (270 * UNIT)) + (n2 - 0.5) * 0.10 + (n3 - 0.5) * 0.05
    gx0, _ = px_xy(420, 0)
    gx1, gy0 = px_xy(540, 560)
    _, gy1 = px_xy(0, 690)
    lane = (xx > gx0) & (xx < gx1) & (yy > gy0) & (yy < gy1)
    floor = (e < 1.0) | lane
    wm = bin_open(bin_close(~floor, 3), 3)
    floor = ~wm
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 1.8 + 0.5, 0, 0.999) * 2 + bay * 0.38 + 0.3
    a[floor] = D[np.clip(td.astype(int), 0, 2)][floor]
    # đá lộ qua tuyết, vết gió
    rock = floor & (n2 < 0.30) & (n3 > 0.45)
    a[rock] = a[rock] * 0.55 + hx("#3e4a5e") * 0.45
    vein = floor & (np.abs(n2 - 0.62) < 0.006)
    a[vein] = a[vein] * 0.5 + hx("#a8bcd2") * 0.5
    paint_water(a, wm, n3, bay, r, rs, shore_w=6, ice_cracks=False)

    # gò mộ giữa sân: vòng đá, đất tối, phù văn xanh bạc; chỗ Kiếm Hồn cổ hiện ra
    paint_cavern_pad(a, wm, 480, 330, 130, ring_hex="#b8cce4")
    mx, my = px_xy(480, 322)
    mound = np.hypot((xx - mx) / (62 * UNIT), (yy - my) / (40 * UNIT)) + (n3 - 0.5) * 0.12
    a[mound < 1.0] = hx("#3a4456") * 0.7 + a[mound < 1.0] * 0.3
    a[(mound < 1.0) & (mound > 0.86)] = hx("#596780")
    a[(mound < 0.5) & (np.abs(n2 - 0.5) < 0.02)] = hx("#7d93b4")
    # bệ đá dưới bốn kiếm bia
    for sx, sy in [(330, 240), (630, 240), (330, 440), (630, 440)]:
        paint_cavern_pad(a, wm, sx, sy, 34, ring_hex="#8fb0d0")

    # kiếm cũ cắm khắp nơi: lưỡi xám, chuôi tối, bóng đổ, tuyết đọng trên chuôi
    blade = hx("#9aa8b8")
    blade_hi = hx("#d0dae4")
    hilt = hx("#3a3030")
    guard = hx("#6e6252")
    for _ in range(170):
        lx = rs.uniform(60, 900)
        ly = rs.uniform(70, 650)
        if np.hypot((lx - 480) / 150, (ly - 330) / 110) < 1.0 or (abs(lx - 480) < 70 and ly > 540):
            continue
        if any(np.hypot(lx - sx, ly - sy) < 52 for sx, sy in [(330, 240), (630, 240), (330, 440), (630, 440)]):
            continue
        px_, py_ = map(int, px_xy(lx, ly))
        if not (8 <= px_ < w - 8 and 40 <= py_ < h - 4) or wm[py_, px_]:
            continue
        L = rs.randint(16, 27)
        lean = rs.choice([-1, 0, 0, 1])
        a[py_ : py_ + 3, px_ - 5 : px_ + 8] = a[py_ : py_ + 3, px_ - 5 : px_ + 8] * 0.55 + hx("#141c2a") * 0.45
        for j in range(L):
            X = px_ + (lean * j) // 6
            Y = py_ - j
            a[Y, X] = blade * 0.8
            a[Y, X + 1] = blade_hi if j < L - 5 else blade
            a[Y, X + 2] = blade * 0.7
        top = py_ - L
        X = px_ + (lean * L) // 6
        a[top : top + 2, X - 4 : X + 7] = guard
        a[top - 6 : top, X : X + 3] = hilt
        a[top - 7 : top - 5, X : X + 3] = hx("#e4eef6")

    paint_tufts(a, rs, n2, n3, r, count=700, dot_count=1500, mask=floor)
    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 40) / 180, 0, 1)[..., None] * 0.5
    a = a * (1 - dk) + hx("#070b14") * dk
    return save_zone("bc_kiem_trung", a, wm, colors=128)


ZONES = {
    "bt_thon": make_bt_thon,
    "bt_nguyen": make_bt_nguyen,
    "bt_dong": make_bt_dong,
    "bt_nhai": make_bt_nhai,
    "bc_bang_tinh": make_bc_bang_tinh,
    "bt_lam": make_bt_lam,
    "bc_kiem_trung": make_bc_kiem_trung,
}


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        for i, k in enumerate(R):
            im = make(k, 11 + i * 7)
            print(k, im.size, os.path.getsize(O + f"{k}.png"))
            im.convert("RGB").crop((300, 250, 1240, 900)).save(KIEM + f"nen-{k}.png")
        for k, fn in ZONES.items():
            fn()
    elif args == ["khu"]:
        for k, fn in ZONES.items():
            fn()
    else:
        for k in args:
            if k in ZONES:
                ZONES[k]()
            elif k in R:
                i = list(R).index(k)
                im = make(k, 11 + i * 7)
                print(k, im.size, os.path.getsize(O + f"{k}.png"))
            else:
                raise SystemExit(f"Không có mã nền: {k}")
