"""Sinh nền đất bốn vùng và mặt nạ nước vào public/assets/nen/.

Chạy: python3 cong-cu/hinh/tao-nen.py
Cần: pip install pillow numpy scipy
Thêm vùng: thêm một dòng trong bảng R, rồi thêm mã vùng vào REGION_IDS ở src/assets.ts.
"""

import numpy as np, math, os
from PIL import Image, ImageDraw
from scipy import ndimage as nd

G = os.path.dirname(os.path.abspath(__file__))
O = G + "/../../public/assets/nen/"
KIEM = G + "/ra/"
os.makedirs(KIEM, exist_ok=True)
OX, OY, PW, PH = 192, 176, 1152, 896
W, H = PW + 2 * OX, PH + 2 * OY
CX, CY = W / 2, H / 2
hx = lambda h: np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)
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
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47


def noise(rs, s, oct=4):
    o = np.zeros((H, W))
    a = 1
    t = 0
    for _ in range(oct):
        g = rs.rand(int(H / s) + 4, int(W / s) + 4).astype("float32")
        o += (
            a
            * np.array(Image.fromarray(g).resize((int(g.shape[1] * s), int(g.shape[0] * s)), Image.BICUBIC))[
                :H, :W
            ]
        )
        t += a
        a *= 0.5
        s = max(2, s / 2)
    o /= t
    return (o - o.min()) / (o.max() - o.min())


yy, xx = np.mgrid[0:H, 0:W].astype(float)
bay = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W]


def make(k, seed):
    r = R[k]
    rs = np.random.RandomState(seed)
    n1, n2, n3 = noise(rs, 170), noise(rs, 60), noise(rs, 26, 3)
    g = np.array([hx(c) for c in r["g"]])
    v = n1 * 0.55 + n2 * 0.45
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 1.5 + 0.5, 0, 0.999) * 3 + bay * 0.34 + 0.2
    a = g[np.clip(t.astype(int), 0, 3)]
    put = lambda m, c: a.__setitem__(m, hx(c) if isinstance(c, str) else c)

    # cỏ, sỏi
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
    # đường và sân
    px, py = np.abs(xx - CX + (n1 - 0.5) * 60), np.abs(yy - CY + (n1 - 0.5) * 40)
    road = np.minimum(px / 74, py / 58)
    el = np.hypot((xx - CX) / 350, (yy - CY) / 252)
    f = np.minimum(road, el) + (n3 - 0.5) * 0.42 + (n2 - 0.5) * 0.2
    dirt = f < 1.16
    D = np.array([hx(c) for c in r["d"]])
    td = np.clip(((n3 * 0.6 + n2 * 0.4) - 0.5) * 2 + 0.5, 0, 0.999) * 2 + bay * 0.5 + 0.3
    a[dirt] = D[np.clip(td.astype(int), 0, 2)][dirt]
    rim = dirt & ~nd.binary_erosion(dirt, iterations=2)
    a[rim] = D[0] * 0.8
    up = dirt & ~np.roll(dirt, 2, 0)
    a[up] = D[0] * 0.62
    out = nd.binary_dilation(dirt) & ~dirt
    a[out] = hx(r["g"][3])
    for _ in range(900):
        x, y = rs.randint(4, W - 6), rs.randint(4, H - 6)
        if dirt[y, x] and dirt[y + 2, x + 3]:
            w = rs.randint(1, 4)
            a[y : y + 1, x : x + w] = D[2] * 1.12
            a[y + 1, x : x + w] = D[0] * 0.8
    # lát đá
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
                    if rs.rand() < 0.26:  # rêu / tuyết bám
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
    # trận đồ giữa sân: khắc nổi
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
    # nước, băng, dung nham quanh rìa
    ed = np.maximum(np.abs(xx - CX) - PW / 2, np.abs(yy - CY) - PH / 2)
    wt = None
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
    wm = nd.binary_opening(nd.binary_closing(wm, iterations=3), iterations=3)
    dist = nd.distance_transform_edt(wm)
    di = nd.distance_transform_edt(~wm)
    sb = {"dao": 20, "tuyet": 5, "truc": 7, "viem": 9}[k]
    b = (di > 0) & (di < sb + (n3 - 0.5) * sb * 1.3)
    sc = hx(r["shore"])
    a[b] = sc * (0.9 + 0.14 * (n3[b][:, None] > 0.5))
    bo = b & ~nd.binary_erosion(b | wm, iterations=1)
    a[bo] = sc * 0.68
    Wc = np.array([hx(c) for c in r["w"]])
    dep = np.clip(1.95 - dist / 26 + (n3 - 0.5) * 1.1 + bay * 0.5, 0, 2).astype(int)
    a[wm] = Wc[dep][wm]
    a[wm & (dist < 3)] = Wc[3]
    a[wm & (np.abs(dist - 7 - (n3 - 0.5) * 5) < 0.8)] = Wc[3] * 0.55 + Wc[2] * 0.45
    top = wm & (di == 0) & (nd.distance_transform_edt(wm | (yy < 0)) < 0)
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
        a[c & ~nd.binary_erosion(c)] = hx("#7a2418")
    # tối dần ra rìa để mắt nhìn vào giữa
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


for i, k in enumerate(R):
    im = make(k, 11 + i * 7)
    print(k, im.size, os.path.getsize(O + f"{k}.png"))
    im.convert("RGB").crop((300, 250, 1240, 900)).save(KIEM + f"nen-{k}.png")
