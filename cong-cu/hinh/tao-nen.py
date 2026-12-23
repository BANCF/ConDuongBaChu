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


def paint_snow_fields(a, wm, lx0, ly0, lx1, ly1, n3):
    """Vẽ ruộng phủ tuyết cạnh kho lúa: các luống cày song song có viền đất và đỉnh tuyết sáng."""
    x0, y0 = map(int, map(round, px_xy(lx0, ly0)))
    x1, y1 = map(int, map(round, px_xy(lx1, ly1)))
    h, w = a.shape[:2]
    x0, x1 = max(2, x0), min(w - 2, x1)
    y0, y1 = max(2, y0), min(h - 2, y1)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    dry = ~wm[y0:y1, x0:x1]
    # góc bo nhẹ bằng mép hữu cơ
    sub_n = n3[y0:y1, x0:x1]
    in_x = np.minimum(xx - x0, x1 - 1 - xx)
    in_y = np.minimum(yy - y0, y1 - 1 - yy)
    edge = np.minimum(in_x, in_y) + (sub_n - 0.5) * 9.0
    plot = dry & (edge > 3.5)
    rim = dry & (edge >= 1.2) & (edge <= 3.5)
    # luống cày nằm ngang nghiêng nhẹ
    phase = (yy - y0 + (xx - x0) * 0.08) % 13.0
    furrow = plot & (phase < 3.6)
    crest = plot & (phase >= 5.0) & (phase < 9.5)
    slope = plot & ~furrow & ~crest
    sub = a[y0:y1, x0:x1]
    sub[rim] = hx("#69798b")
    sub[furrow] = hx("#6d8094") * 0.94
    sub[slope] = hx("#b6ccd9")
    sub[crest] = hx("#e5f0f4")


def paint_snow_drifts(a, wm, dirt, n2, n3):
    """Vẽ gờ tuyết gió thổi mềm trên mặt tuyết trống."""
    mask = (~wm) & (~dirt)
    ridge = mask & (np.abs(n2 - 0.68) < 0.032) & (n3 > 0.38)
    shade = mask & np.roll(ridge, 3, 0) & ~ridge
    a[ridge] = np.minimum(255, a[ridge] * 0.45 + hx("#eef7fa") * 0.55)
    a[shade] = a[shade] * 0.86 + hx("#6f8da6") * 0.14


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
    r = dict(
        g=["#86a4bb", "#a3bed0", "#c3d7e2", "#e0ecf0"],
        tuft="#7291a8",
        hi="#f5fafa",
        d=["#687788", "#7b8c9d", "#8fa0af"],
        s=["#556378", "#6f7f94", "#8a9bad", "#aebdcb"],
        w=["#4a86a8", "#6aa6c0", "#8fc4d4", "#d4eef2"],
        shore="#ebf5f6",
        dot=["#f0f7f8", "#8da8bc"],
        moss="#d8e6eb",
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
    # nền sân nhẹ quanh các cụm nhà, chợ, sân tập, sân khấu, kho lúa và quán trà
    r_homes = np.minimum.reduce(
        [
            seg_dist(ux, uy, *px_xy(395, 310), *px_xy(830, 390)) / 78,
            seg_dist(ux, uy, *px_xy(420, 665), *px_xy(840, 665)) / 74,
            seg_dist(ux, uy, *px_xy(740, 470), *px_xy(900, 470)) / 56,
            seg_dist(ux, uy, *px_xy(755, 602), *px_xy(895, 602)) / 54,
            seg_dist(ux, uy, *px_xy(815, 388), *px_xy(918, 348)) / 52,
            seg_dist(ux, uy, *px_xy(465, 388), *px_xy(392, 525)) / 52,
            seg_dist(ux, uy, *px_xy(560, 640), *px_xy(560, 775)) / 62,
            seg_dist(ux, uy, *px_xy(515, 250), *px_xy(640, 318)) / 50,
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
    gate_x, _ = px_xy(975, 530)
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

    # suối Tuyết Khê rìa tây + ao băng phía nam sát bến băng (520, 848)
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
    # chi tiết nền đất đợt 2: ruộng phủ tuyết cạnh kho lúa, gờ tuyết, vết xe, dấu chân (không đụng wm)
    paint_snow_fields(a, wm, 258, 654, 336, 736, n3)
    paint_snow_drifts(a, wm, dirt, n2, n3)
    paint_cart_tracks(a, wm, [(730, 534), (960, 534), (1120, 532), (1260, 530)], "#54657a", half_gauge=7.0)
    paint_cart_tracks(a, wm, [(570, 595), (512, 642), (486, 668)], "#54657a", half_gauge=6.0)
    paint_footprints(
        a,
        wm,
        [
            [(585, 365), (535, 290)],
            [(835, 398), (898, 355)],
            [(560, 660), (528, 825)],
            [(975, 515), (1055, 415)],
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
    r = R["tuyet"]
    n1, n2, n3 = noise(rs, 220, 4, w, h), noise(rs, 76, 4, w, h), noise(rs, 30, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.5 + 0.5, 0, 0.999) * 3 + bay * 0.30 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    # tọa độ uốn lượn tự nhiên cho đường mòn tuyết nguyên
    ux = xx + (n1 - 0.5) * 115 + (n2 - 0.5) * 32
    uy = yy + (n1 - 0.5) * 95 + (n2 - 0.5) * 28

    # đường đất mòn từ cổng tây -> cầu chính -> cổng đông, kèm nhánh ra cầu nam & các bãi quái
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

    # hồ băng lớn chắn ngang từ bắc xuống nam ở giữa khu (uốn lượn tự nhiên)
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
        ],
    )

    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 20) / 190, 0, 1)[..., None] * 0.30
    a = a * (1 - dk) + hx("#35506e") * dk
    return save_zone("bt_nguyen", a, wm, colors=160)


def make_bt_dong(seed=303):
    lw, lh = 1360, 820
    pw, ph = round(lw * UNIT), round(lh * UNIT)
    w, h = pw + 2 * OX, ph + 2 * OY
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    r = dict(
        g=["#141d2e", "#1b273d", "#24344f", "#2f4464"],
        tuft="#101828",
        hi="#496e91",
        d=["#1d293f", "#273752", "#314666"],
        s=["#1a2438", "#25344f", "#34496a", "#4e6d94"],
        w=["#102b46", "#1a4468", "#2b6891", "#7fd4ee"],
        shore="#3b5b7a",
        dot=["#6fc9e8", "#3d5e80"],
        moss="#2c4a6b",
    )
    n1, n2, n3 = noise(rs, 200, 4, w, h), noise(rs, 68, 4, w, h), noise(rs, 28, 3, w, h)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.45 + 0.5, 0, 0.999) * 3 + bay * 0.30 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]

    # lối đi hang động hữu cơ nối cửa tây -> 5 khoang động -> cửa đông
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
    a[floor & ~bin_erode(floor, 3)] = D[0] * 0.76
    # mạch băng mảnh lấp lánh trên sàn đá tự nhiên của hang động
    ice_vein = floor & (np.abs(n2 - 0.5) < 0.012)
    a[ice_vein] = hx("#5a97b8")

    # rải rất thưa vài phiến đá cổ vỡ ở giữa lòng động (không lát kín thành hình học)
    S = np.array([hx(c) for c in r["s"]])
    paint_cobbles(a, rs, f + (n1 - 0.5) * 0.7, n3, bay, S, r["moss"], limit=0.66, step_w=38, step_h=19)

    # các khe vực suối băng ngầm sát mép bắc và mép nam (tránh xa toàn bộ khoang động & cổng)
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

    # ánh sáng băng dịu quanh các cụm tinh thạch phát sáng và bệ đá cổ trong động
    crystals = [
        (250, 185),
        (535, 192),
        (680, 215),
        (825, 195),
        (1100, 210),
        (255, 625),
        (560, 635),
        (830, 630),
        (1105, 610),
        (1165, 335),
        (465, 360),
        (855, 475),
    ]
    glow_m = np.zeros((h, w), float)
    for lx, ly in crystals:
        cx_, cy_ = px_xy(lx, ly)
        glow_m = np.maximum(glow_m, np.exp(-((xx - cx_) ** 2 + (yy - cy_) ** 2) / (2 * 130**2)))
    a = a + glow_m[..., None] * hx("#4aa8d8") * 0.42

    # nền đá cổ khắc vòng băng và vết xe mỏ bỏ lại (không đụng wm)
    paint_cavern_pad(a, wm, 680, 222, 66)
    paint_cavern_pad(a, wm, 1165, 338, 56)
    paint_cart_tracks(a, wm, [(160, 430), (235, 492), (272, 520)], "#162033", half_gauge=5.5)
    paint_cart_tracks(a, wm, [(730, 315), (792, 245), (826, 226)], "#162033", half_gauge=5.5)

    # tinh thể sáng nhỏ rải trên sàn đá
    paint_tufts(a, rs, n2, n3, r, count=2400, dot_count=2200, mask=~wm)

    # tường hang tối sâu dần ra rìa
    ed = np.maximum(np.abs(xx - w / 2) - pw / 2, np.abs(yy - h / 2) - ph / 2)
    dk = np.clip((ed + 40) / 180, 0, 1)[..., None] * 0.62
    a = a * (1 - dk) + hx("#090e1a") * dk
    return save_zone("bt_dong", a, wm, colors=144)


ZONES = {
    "bt_thon": make_bt_thon,
    "bt_nguyen": make_bt_nguyen,
    "bt_dong": make_bt_dong,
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
