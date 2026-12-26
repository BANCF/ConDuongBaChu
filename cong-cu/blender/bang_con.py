# Bắc Minh Băng Côn dựng bằng Blender (T88, docs/96): thân cá voi, vây và đuôi kết bằng lông vũ từng chiếc, sừng băng, yên gấm.
# blender -b -P cong-cu/blender/bang_con.py -- <thư mục ra> <danh sách khung, vd 0,3,6> <số điểm ảnh gấp mấy>; hau.py làm tiếp.
import sys, os, json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chung import *

NHIP = 12
W, H = 320, 256
S = srgb
NH = Nhieu(7)
TAU = 2 * np.pi

# ---------- thân: các mốc dọc trục x (đuôi âm, mũi dương) ----------
MX = [-3.3, -2.7, -2.0, -1.2, -0.3, 0.6, 1.4, 2.3, 3.0]
f_zc = duong(MX, [0.74, 0.60, 0.42, 0.22, 0.06, 0.0, -0.04, -0.10, -0.14])
f_up = duong(MX, [0.10, 0.16, 0.30, 0.52, 0.76, 0.90, 0.90, 0.80, 0.70])
f_dn = duong(MX, [0.10, 0.18, 0.40, 0.76, 1.06, 1.18, 1.14, 1.00, 0.9])
f_ng = duong(MX, [0.075, 0.13, 0.28, 0.55, 0.84, 1.00, 1.02, 0.94, 0.88])
X0, X1 = 1.0, 2.72


def than(x, a, ngoai=0.0):
    """Điểm trên da: x dọc thân, a góc quanh thân (0 lưng, dương là bên gần, pi là bụng), 'ngoai' nhô khỏi da"""
    x, a = np.broadcast_arrays(np.asarray(x, float), np.asarray(a, float))
    q = np.clip((x - X0) / (X1 - X0), 0, 1)
    dau = np.sqrt(np.clip(1 - q**2.9, 0, 1))
    c, s = np.cos(a), np.sin(a)
    up = f_up(x) * dau ** 1.15
    dn = f_dn(x) * dau ** 0.92
    ng = f_ng(x) * dau
    r = lambda v: np.sign(v) * np.abs(v) ** 0.93
    ngoai = np.asarray(ngoai)
    y = -(ng + ngoai) * r(s)
    z = f_zc(x) - 0.16 * q**2 + np.where(c > 0, up, dn) * r(c) + ngoai * c
    return np.stack([x, y, z], -1)


CN, SN = np.cos(np.radians(9)), np.sin(np.radians(9))


def song(P, t):
    """Thân uốn lượn: sóng chạy từ ngực về đuôi, càng về đuôi càng rộng"""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    u = np.clip((1.2 - x) / 4.5, -0.4, 1.35)
    bien = lambda u: 0.045 + 0.42 * np.sign(u) * np.abs(u) ** 1.9
    pha = lambda u: TAU * t - 2.3 * u
    dz = bien(u) * np.sin(pha(u))
    e = 0.01
    u2 = np.clip((1.2 - x - e) / 4.5, -0.4, 1.35)
    g = np.arctan((bien(u2) * np.sin(pha(u2)) - dz) / e)
    zc = f_zc(np.clip(x, -3.3, 3))
    h = z - zc
    X, Z = x - h * np.sin(g), zc + dz + h * np.cos(g)
    # ngẩng mũi lên một chút cho ra dáng bay
    return np.stack([X * CN - Z * SN, y, X * SN + Z * CN], -1)


# ---------- màu: lam xám nhạt, bụng ngà, ít rực ----------
LUNG = S("#41658a")
LUNG2 = S("#6d98b3")
HONG = S("#a9cbd6")
BUNG = S("#f7f0e2")
BUNG2 = S("#dcdbd6")
RANH = S("#93a5b3")
SUONG = S("#dfeef0")
BAC = S("#b9bfc4")
VANG = S("#c49a55")
GAM = S("#3b2c4d")
GAM2 = S("#6b4a78")


def mieng(x):
    """Góc của mép miệng theo x: từ mũi vòng xuống dưới mắt"""
    return 1.74 + 0.30 * muot(2.65, 1.9, x) - 0.42 * muot(1.75, 0.98, x)


def ve_than(K, t):
    n, m = 620, 420
    x = np.concatenate([np.linspace(-3.3, 1.0, 430, endpoint=False), X0 + (X1 - X0) * np.sin(np.linspace(0, np.pi / 2, 190))])
    a = np.linspace(-np.pi, np.pi, m, endpoint=False)
    X, A = np.meshgrid(x, a, indexing="ij")
    aa = np.abs(A)
    P0 = than(X, A)
    n1 = NH(P0, 4, 1.6)
    n2 = NH(P0 + 5, 4, 5.0)
    n3 = NH(P0 * [0.5, 1, 1] + 9, 3, 15.0)
    d = np.zeros_like(X)
    # rãnh họng chạy dọc bụng, chụm về cằm
    bung = muot(1.78, 2.05, aa + 0.05 * n1) * muot(-1.0, 0.1, X)
    duoi_mieng = aa > mieng(X) + 0.03
    ranh = np.cos((np.pi - aa) * 15.5 * (1 - 0.18 * muot(1.4, 2.6, X)) + 0.5 * n1 * 0.4)
    ranh_s = np.clip(-ranh, 0, 1) ** 2.2
    d -= 0.032 * ranh_s * bung * duoi_mieng
    # mép miệng
    dm = (aa - mieng(X)) * f_ng(X)
    co_m = muot(0.98, 1.16, X)
    khe = np.exp(-((dm / 0.022) ** 2)) * co_m
    d -= 0.05 * khe
    d += 0.035 * np.exp(-(((dm + 0.075) / 0.06) ** 2)) * co_m
    d += 0.045 * np.exp(-(((dm - 0.1) / 0.09) ** 2)) * co_m
    # hốc mắt và gờ mày
    me, ma = 1.36, 1.22
    r = np.hypot((X - me) * 1.0, (aa - ma) * 1.02)
    d -= 0.05 * np.exp(-((r / 0.21) ** 2))
    may = np.hypot((X - me) * 0.55 - 0.02, (aa - ma + 0.33) * 1.9)
    d += 0.06 * np.exp(-((may / 0.15) ** 2))
    # sống lưng và da sần
    d += 0.05 * np.exp(-((aa / 0.16) ** 2)) * muot(1.6, 0.4, X) * muot(-3.2, -2.4, X)
    d += 0.012 * n1 + 0.006 * n2
    P = than(X, A, d)
    # tô màu
    v = muot(0.15, 1.75, aa + 0.24 * n1)
    c = tron(LUNG, LUNG2, muot(0.05, 0.6, v))
    c = tron(c, HONG, muot(0.45, 1.0, v))
    # loang màu nước và vệt sẹo
    c = c * (1 + 0.20 * n1 + 0.13 * n2)[..., None]
    c = tron(c, S("#7fb4c2"), 0.35 * muot(0.1, 0.7, n1))
    c = tron(c, S("#7a82b4"), 0.35 * muot(0.1, 0.8, -n1))
    # sương bám trên lưng: đốm và mảng
    tuyet = np.maximum(muot(0.88, 1.12, 0.45 * n2 + 1.1 * n3 + 0.65 * (1 - v)), 0.55 * muot(0.62, 0.9, NH(P0 + 3, 2, 26.0)))
    c = tron(c, SUONG, 0.75 * tuyet * muot(1.55, 0.9, aa))
    # bụng ngà, mép rách như vệt cọ
    mep = 1.93 + 0.10 * np.sin(X * 2.1) + 0.16 * n1 + 0.09 * n2 - 0.22 * muot(-0.6, -2.6, X)
    b = muot(mep - 0.035, mep + 0.05, aa)
    b = np.maximum(b, muot(0.0, 0.03, dm) * co_m)
    cb = tron(BUNG, BUNG2, np.clip(0.35 + 0.5 * n1 + 0.3 * n2, 0, 1) * 0.6)
    cb = tron(cb, S("#9fb2c0"), 0.55 * muot(2.5, 1.85, aa))
    cb = tron(cb, RANH, 0.8 * ranh_s * bung * duoi_mieng)
    c = tron(c, cb, b)
    vach = np.exp(-(((aa - mep) / 0.06) ** 2)) * (1 - muot(0.9, 1.1, X))
    c = tron(c, S("#3d5871"), 0.45 * vach)
    # môi, quầng mắt
    c = tron(c, S("#26303e"), 0.9 * khe)
    q = muot(0.30, 0.20, r + 0.03 * n2)
    c = tron(c, S("#4f7896"), 0.75 * q)
    c = tron(c, SUONG, 0.55 * np.exp(-((may / 0.10) ** 2)))
    K.luoi(song(P, t), np.clip(c, 0.004, 1), nham=0.62, kin=True, ma=0.11)
    # nút sần trên hàm, mỗi cái một chấm băng nhỏ
    ds = [(2.52, 0.30), (2.52, -0.42), (2.36, 0.62), (2.38, -0.05), (2.18, 0.80), (2.2, 0.28), (2.50, 1.10), (2.30, 1.22), (2.08, 1.36), (1.98, 0.55)]
    for bx, ba in ds:
        cau(K, lambda u, w: song(than(bx + 0.034 * u[..., 0], ba + 0.040 * u[..., 1], 0.030 * w), t), S("#d3e4e4"), 0.6)


def cau(K, dat, mau, nham, sang=0.0, ma=None):
    """Nửa quả cầu dán trên da: dat(toạ độ mặt, độ nhô)"""
    p = np.linspace(0, np.pi / 2, 7)[:, None]
    g = np.linspace(0, TAU, 14, endpoint=False)[None]
    u = np.stack([np.sin(p) * np.cos(g), np.sin(p) * np.sin(g)], -1)
    K.luoi(dat(u, np.cos(p) * np.ones_like(g)), mau, nham=nham, sang=sang, kin=True, ma=ma)


def ve_mat(K, t):
    for ben in (1, -1):
        me, ma, R = 1.36, 1.22 * ben, 0.178
        tam = than(me, ma, -0.035)
        # trục nhìn: ra ngoài, hơi về trước
        nn = np.array([0.42, -0.9 * ben, 0.10])
        nn /= np.linalg.norm(nn)
        ph = np.cross([0, 0, 1], nn)
        ph /= np.linalg.norm(ph)
        up = np.cross(nn, ph)
        p = np.linspace(0, np.pi * 0.62, 60)[:, None]
        g = np.linspace(0, TAU, 64, endpoint=False)[None]
        l = lambda k: (np.sin(p) * np.cos(g) * k)[..., None] * ph + (np.sin(p) * np.sin(g) * k)[..., None] * up + (np.cos(p) * k * np.ones_like(g))[..., None] * nn
        P = tam + l(R)
        rr = np.sin(p) * np.ones_like(g)
        cao = np.sin(p) * np.sin(g)
        c = tron(S("#e8edf0"), S("#e8edf0"), rr)
        mong = tron(S("#f0c468"), S("#a8611f"), muot(-0.45, 0.5, cao))
        c = tron(mong, c, muot(0.74, 0.80, rr))
        c = tron(c, S("#3a1f16"), muot(0.60, 0.72, rr) * muot(0.82, 0.76, rr))
        c = tron(S("#0d0f18"), c, muot(0.33, 0.39, np.hypot(np.sin(p) * np.cos(g) * 1.25, cao * 0.92)))
        lx, ly = np.sin(p) * np.cos(g), cao
        c = tron(c, S("#ffffff"), muot(0.20, 0.15, np.hypot(lx + 0.24 * ben, ly - 0.34)))
        c = tron(c, S("#d8b98a"), 0.8 * muot(0.11, 0.07, np.hypot(lx - 0.25 * ben, ly + 0.32)))
        K.luoi(song(P, t), c, nham=0.35, sang=0.25, kin=True, ma=0.93)
        # mi trên và mi dưới
        for tren in (1, -1):
            g2 = np.linspace(0.02, 0.98, 30) * np.pi * tren
            cong = 0.62 if tren > 0 else 0.80
            e = [(np.cos(g2) * R * 1.12)[:, None] * ph + (np.sin(g2) * R * k)[:, None] * up + (np.sqrt(np.clip(1.2 - np.cos(g2) ** 2, 0.05, 1)) * R * z)[:, None] * nn for k, z in ((cong, 0.98), (cong * 1.12, 1.03), (cong * 1.32, 0.80), (cong * 1.5, 0.2))]
            Q = tam + np.stack(e, 1)
            K.luoi(song(Q, t), np.stack([S("#182233"), S("#31506c"), S("#7fa9bf"), S("#5f8ba6")])[None], nham=0.6, ma=0.11 if tren < 0 else 0.5)


# ---------- lông vũ ----------
RNG = np.random.default_rng(3)


def long_vu(dai, rong, goc_mau, giua_mau, chot_mau, hat, cong=0.10, khum=0.16, nhon=0.45, n=34, m=13, soc=0.0):
    """Một chiếc lông: trả lưới cục bộ (dọc l, ngang w, cao n) và màu"""
    r = np.random.default_rng(hat)
    u = np.linspace(0, 1, n)[:, None]
    v = np.linspace(-1, 1, m)[None]
    be = np.minimum(1, (u / 0.22) ** 0.7) * np.clip(1 - np.clip((u - 0.52) / 0.48, 0, 1) ** 2.3, 0, 1) ** nhon
    ria = 1 + 0.05 * np.sin(u * 23 + r.random() * 6) * np.abs(v)
    # hai mép lệch nhau như lông thật
    w = rong * be * v * np.where(v < 0, 0.78, 1.12) * ria
    l = dai * (u + 0.05 * (1 - np.abs(v)) * u)
    cao = -khum * rong * v**2 * be - cong * dai * u**2 + 0.05 * rong * np.exp(-((v / 0.13) ** 2))
    k = u * np.ones_like(v)
    c = tron(goc_mau, giua_mau, muot(0.05, 0.55, k + 0.08 * v))
    c = tron(c, chot_mau, muot(0.6, 1.0, k))
    # tơ lông xiên, sống lông sáng, một mép sẫm
    to = np.sin((u * dai * 26 - np.abs(v) * 5.5) + r.random() * 6)
    c = c * (1 + 0.10 * to * np.minimum(1, np.abs(v) * 3) + 0.14 * (r.random() - 0.5))[..., None]
    c = tron(c, S("#f4f7f4"), 0.6 * np.exp(-((v / 0.10) ** 2)) * (1 - 0.5 * u))
    c = c * (1 - 0.22 * muot(0.2, 1.0, -v * np.ones_like(u)))[..., None]
    c = tron(c, SUONG, 0.55 * muot(0.72, 0.98, np.abs(v) * np.ones_like(u)) * muot(0.3, 0.7, k))
    if soc:
        c = tron(c, S("#33506d"), soc * np.exp(-(((k - 0.72) / 0.07) ** 2)))
    return np.stack([l * np.ones_like(v), w, cao], -1), np.clip(c, 0, 1)


def vo(t):
    """Góc vỗ (radian): xuống nhanh, lên chậm"""
    p = TAU * t
    k = np.cos(p + 0.35 * np.sin(p))
    return np.radians(27 + 43 * np.tanh(1.3 * k) / np.tanh(1.3))


VAI = 0.95
SAI = 2.05


def canh(K, ben, t):
    goc = than(VAI, 1.62 * ben, -0.08)
    rr = np.linspace(0, 1, 120)
    # vai đi trước, chót vây trễ nhịp nên cong như roi
    ps = np.array([vo(t - 0.17 * r**1.3) for r in rr]) + np.radians(10) * np.sin(np.pi * rr)
    Y = np.concatenate([[0], np.cumsum(np.cos(ps[:-1]) / 119)]) * SAI
    Z = np.concatenate([[0], np.cumsum(np.sin(ps[:-1]) / 119)]) * SAI
    van = -0.30 + 0.34 * np.cos(TAU * (t - 0.30))

    def ra(sai, lui, cao):
        """sai: dọc sải (0..SAI, có thể vượt), lui: về sau, cao: nhô khỏi mặt vây"""
        r = sai / SAI
        rk = np.clip(r, 0, 1)
        qua = np.maximum(r - 1, 0) * SAI + np.minimum(r, 0) * SAI
        g = np.interp(rk, rr, ps)
        g2 = g
        y = np.interp(rk, rr, Y) + qua * np.cos(g2) - cao * np.sin(g)
        z = np.interp(rk, rr, Z) + qua * np.sin(g2) + cao * np.cos(g)
        z = z + lui * van * (0.4 + 0.6 * rk)
        return song(goc + np.stack([-lui * 0.97, -ben * y, z], -1), t)

    # mép trước: vòng ra trước một chút rồi vuốt về sau
    mep = lambda r: -0.34 * np.sin(np.pi * np.minimum(r * 1.25, 1)) + 1.05 * r**2.0
    # tầng lông: số chiếc, dài gốc, dài chót, rộng, lùi, màu
    tang = [
        (18, 1.28, 1.72, 0.165, 0.12, (S("#eaf4f2"), S("#8fc4da"), S("#4a6cab")), 0.0),
        (18, 0.72, 0.95, 0.140, 0.07, (S("#dfeef0"), S("#a9d3e0"), S("#6d9cc4")), 0.0),
        (17, 0.40, 0.50, 0.115, 0.02, (S("#8fb8cc"), S("#d3e8ea"), S("#f7f8f1")), 0.0),
        (16, 0.22, 0.26, 0.095, -0.03, (S("#7aa6c0"), S("#c0dbe2"), S("#f1f5f0")), 0.0),
    ]
    for mat in (1, -1):
        for j, (n, d0, d1, w, lui, mau, soc) in enumerate(tang):
            if mat < 0 and j == 0:
                continue
            for i in range(n):
                r = (i + 0.5) / n
                hat = 1000 * j + i * 7 + (500 if mat < 0 else 0) + (77 if ben < 0 else 0)
                h = np.random.default_rng(hat)
                dai = (d0 + (d1 - d0) * r**0.8) * (1 - 0.32 * muot(0.86, 1.0, r)) * (0.75 + 0.25 * muot(0, 0.15, r)) * (1 + 0.05 * (h.random() - 0.5))
                b = np.radians(4 + 80 * r**1.5 + 5 * (h.random() - 0.5))
                Lc, c = long_vu(dai, w * (1.0 + 0.25 * r), *mau, hat, cong=0.03, khum=0.22, soc=soc)
                l, q, cao = Lc[..., 0], Lc[..., 1], Lc[..., 2]
                s0, x0 = r * SAI * 0.95, 0.85 * mep(r) + lui + 0.05
                sai = s0 + l * np.sin(b) + q * np.cos(b)
                sau = x0 + l * np.cos(b) - q * np.sin(b)
                day = 0.030 * (j + 0.3) + 0.0011 * i + 0.012 * q / w
                if mat < 0:
                    c = c * 0.82
                K.luoi(ra(sai, sau, mat * (day + cao * 0.5)), c, nham=0.8, mong=0.30 if j == 0 else 0.18, che=1.0 if ben > 0 else 0.0)
    # xương vây phủ da, có vân băng
    r = np.linspace(-0.06, 1.0, 90)
    g = np.linspace(0, TAU, 22, endpoint=False)
    R = 0.155 * (1 - 0.80 * np.clip(r, 0, 1) ** 0.8) + 0.02
    sai = (r * SAI * 0.97)[:, None] * np.ones(22)
    sau = (0.85 * mep(np.clip(r, 0, 1)) + 0.05)[:, None] + R[:, None] * np.cos(g) * 1.25
    cao = R[:, None] * np.sin(g) * 0.75
    Q = np.stack([sai, sau, cao], -1)
    nn = NH(Q, 4, 5)
    c = tron(LUNG2, HONG, np.clip(0.5 + 0.8 * nn, 0, 1))
    c = tron(c, SUONG, 0.8 * muot(0.25, 0.6, nn + 0.4 * np.cos(g + np.pi) * 0.5))
    K.luoi(ra(sai, sau, cao), c, nham=0.7, kin=True, che=1.0 if ben > 0 else 0.0)


def ve_duoi(K, t):
    """Đuôi hai thùy của cá voi, kết bằng lông: chiếc ngoài dài và vuốt cong ra sau, mặt đuôi ngả về phía người xem"""
    for ben in (-1, 1):
        for j, (n, d0, d1, w, mau) in enumerate(
            [
                (12, 0.52, 1.62, 0.150, (S("#e6f1f1"), S("#8fc4da"), S("#4a6cab"))),
                (9, 0.32, 0.98, 0.125, (S("#6f9ab4"), S("#c2dbe0"), S("#f7f8f2"))),
                (7, 0.22, 0.58, 0.10, (S("#5b86a3"), S("#b0cfd9"), S("#eaf2f0"))),
            ]
        ):
            for i in range(n):
                r = (i + 0.4) / n
                b = np.radians(12 + 66 * r**0.85)
                hat = 9000 + 100 * j + i + (50 if ben < 0 else 0)
                Lc, c = long_vu(d0 + (d1 - d0) * r**1.1 * (1 - 0.12 * (r > 0.95)), w, *mau, hat, cong=-0.03, khum=0.2)
                l, q, cao = Lc[..., 0], Lc[..., 1], Lc[..., 2]
                ngang = 0.03 + 0.10 * r + l * np.sin(b) + q * np.cos(b)
                sau = -0.02 + 0.06 * (1 - r) + l * np.cos(b) - q * np.sin(b) + 0.24 * l**2 * r
                day = 0.022 * j + 0.0025 * i + 0.5 * cao + 0.10 * np.abs(ngang) ** 1.5
                g = np.radians(30)
                P = np.stack([-3.2 - sau * np.cos(g) - day * np.sin(g), -ben * ngang, 0.72 + sau * np.sin(g) + day * np.cos(g)], -1)
                K.luoi(song(P, t), c, nham=0.8, mong=0.25)


def ve_sung(K, t):
    """Sừng băng cong về sau, phân nhánh như nhung hươu"""
    for ben in (1, -1):
        g0 = than(1.42, 0.50 * ben, -0.05)
        s = np.linspace(0, 1, 40)
        truc = lambda s: g0 + np.stack([-0.95 * s**1.15, -ben * (0.30 * np.sin(s * 2.0)), 0.92 * s - 0.30 * s**2.4], -1)
        nhanh = [(truc(s), 0.095 * (1 - s) ** 0.75 + 0.006)]
        for at, dai, h in ((0.30, 0.42, (0.50, 0.12, 0.86)), (0.55, 0.40, (0.10, 0.25, 0.95)), (0.76, 0.26, (0.2, 0.1, 0.97))):
            p0 = truc(np.array([at]))[0]
            v = np.array([h[0], -ben * h[1], h[2]])
            u = np.linspace(0, 1, 18)[:, None]
            nhanh.append((p0 + u * dai * v + u**2 * dai * np.array([-0.45, 0, 0.0]), (0.052 * (1 - 0.6 * at)) * (1 - u[:, 0]) ** 0.7 + 0.005))
        for d, R in nhanh:
            Q = ong(d, R, 12)
            k = np.linspace(0, 1, len(d))[:, None] * np.ones(12)
            vn = NH(Q, 3, 9)
            c = tron(S("#8fb2c4"), S("#eef5f2"), muot(0.0, 0.7, k + 0.3 * vn))
            c = tron(c, S("#fbfaf0"), muot(0.75, 1.0, k))
            c = c * (1 - 0.25 * muot(0.2, 0.7, vn))[..., None]
            K.luoi(song(Q, t), c, nham=0.45, sang=0.06, kin=True, ma=0.37 + 0.1 * ben)


def ve_long_lung(K, t):
    """Bờm lông sương dọc sống lưng, từ sau yên tới cuống đuôi, và chòm sau sừng"""
    for i, x in enumerate(np.concatenate([np.linspace(1.10, 0.74, 3), np.linspace(-0.60, -2.85, 11)])):
        for lech in (0.16, -0.16, 0.0):
            hat = 4000 + i * 3 + int(lech * 10)
            h = np.random.default_rng(hat + 11)
            truoc = x > 0.5
            dai = (0.46 if truoc else 0.74 * (1 - 0.45 * (i - 3) / 11)) * (1 + 0.25 * (h.random() - 0.5)) * (1.12 if lech == 0 else 0.9)
            Lc, c = long_vu(dai, 0.15, S("#f0f6f2"), S("#9ccbdc"), S("#5c80b8"), hat, cong=-0.10, khum=0.3, n=20, m=9)
            l, q, cao = Lc[..., 0], Lc[..., 1], Lc[..., 2]
            nghieng = np.radians(19 + 7 * np.sin(TAU * (t - 0.05 * i)) + 6 * (h.random() - 0.5))
            g = than(x, lech * 1.6, -0.02)
            ng = -np.sign(lech) * 0.55
            P = g + np.stack([-(l * np.cos(nghieng) - cao * np.sin(nghieng)), q * 0.9 + ng * l * 0.7, l * np.sin(nghieng) + cao * np.cos(nghieng) + abs(lech) * q * 0], -1)
            K.luoi(song(P, t), c, nham=0.8, mong=0.2)


def dai_da(K, t, x0, x1, a0, a1, cao, mau, n=40, m=40, **kw):
    """Một miếng phủ trên lưng: ô theo x và góc; mau(u, v) với u dọc, v ngang 0..1"""
    u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing="ij")
    X = x0(v) * (1 - u) + x1(v) * u if callable(x0) else x0 + (x1 - x0) * u
    A = a0 + (a1 - a0) * v
    day = np.minimum(1, np.minimum(np.minimum(u, 1 - u) * n, np.minimum(v, 1 - v) * m) / 2.0)
    h = cao(u, v) if callable(cao) else cao
    K.luoi(song(than(X, A, (h * day) - 0.01), t), mau(u, v), **kw)


def ve_yen(K, t):
    # tấm phủ gấm tím sẫm viền vàng cũ, buông hai bên sườn
    def gam(u, v):
        du = np.minimum(u, 1 - u) * 1.35
        dv = np.minimum(v, 1 - v) * 2.7
        d = np.minimum(du, dv)
        P = np.stack([u * 3, v * 6, 0 * u], -1)
        c = tron(GAM, GAM2, np.clip(0.4 + 0.7 * NH(P, 4, 1.2), 0, 1))
        # vân mây xoắn chìm
        w = np.sin(9 * np.hypot((u * 3 % 1) - 0.5, (v * 7 % 1) - 0.5) * 2.2 + 3 * np.arctan2((v * 7 % 1) - 0.5, (u * 3 % 1) - 0.5) * 0.5)
        c = tron(c, S("#8d6a94"), 0.45 * muot(0.55, 0.9, w))
        vien = muot(0.10, 0.09, d)
        c = tron(c, VANG * (0.8 + 0.25 * np.sin(u * 160 + v * 260))[..., None], vien)
        c = tron(c, S("#2a1c30"), muot(0.13, 0.12, d) * muot(0.09, 0.10, d))
        return tron(c, VANG, muot(0.17, 0.165, d) * muot(0.145, 0.15, d))

    dai_da(K, t, -0.42, 0.62, -1.28, 1.28, 0.045, gam, 90, 200, nham=0.85, ma=0.21)
    # yên da cong, đầu và đuôi yên vểnh
    da = lambda u, v: tron(S("#4a2f28"), S("#8a5a41"), np.clip(0.5 + 0.6 * np.cos((v - 0.5) * 5) * 0.6 + 0.35 * NH(np.stack([u * 4, v * 4, u * 0], -1), 3, 2), 0, 1))
    dai_da(K, t, -0.30, 0.46, -0.62, 0.62, lambda u, v: 0.07 + 0.15 * (np.abs(u - 0.5) * 2) ** 2.6, da, 40, 40, nham=0.6, ma=0.71)
    # đai bụng và đai ngực bằng da, đinh bạc
    day = lambda u, v: tron(S("#3a2823"), S("#6d4a38"), np.clip(np.sin(u * np.pi), 0, 1))
    dai_da(K, t, 0.02, 0.17, 1.2, np.pi + 0.3, 0.045, day, 10, 90, nham=0.7, ma=0.45)
    dai_da(K, t, 0.02, 0.17, -np.pi, -1.2, 0.045, day, 10, 90, nham=0.7, ma=0.45)
    # tua vàng ở mép tấm phủ, đung đưa
    for ben in (1, -1):
        for i in range(9):
            x = -0.37 + 0.94 * i / 8
            g = than(x, 1.27 * ben, 0.05)
            s = np.linspace(0, 1, 12)
            du = 0.05 * np.sin(TAU * t - 0.5 * i)
            d = g + np.stack([(-0.05 + du) * s**1.5, -ben * 0.03 * s, -0.20 * s], -1)
            Q = ong(d, 0.022 + 0.014 * np.sin(np.pi * np.clip(s * 1.2, 0, 1)), 8)
            K.luoi(song(Q, t), tron(VANG, S("#7c4f2c"), s[:, None] * np.ones(8)), nham=0.7, kin=True, ma=0.81 + 0.013 * (i % 2))
        # ngọc bội trên đai
        cau(K, lambda u, w: song(than(0.095 + 0.10 * u[..., 0], (1.62 + 0.10 * u[..., 1]) * ben, 0.05 + 0.05 * w), t), VANG, 0.5, ma=0.64)
        cau(K, lambda u, w: song(than(0.095 + 0.062 * u[..., 0], (1.62 + 0.062 * u[..., 1]) * ben, 0.085 + 0.05 * w), t), S("#6fc3b4"), 0.3, sang=0.15, ma=0.18)


def dung(t):
    K = Kho()
    ve_than(K, t)
    ve_mat(K, t)
    for b in (1, -1):
        canh(K, b, t)
    ve_duoi(K, t)
    ve_sung(K, t)
    ve_long_lung(K, t)
    ve_yen(K, t)
    return K


def main():
    ds = sys.argv[sys.argv.index("--") + 1 :]
    ra, khung, gap = ds[0], [int(i) for i in ds[1].split(",")], int(ds[2])
    os.makedirs(ra, exist_ok=True)
    xoa_canh()
    cai_dat()
    may = May(W, H, gap, 8.05, (-0.74, 0, 0.34), 20, 22)
    den("chinh", (0.35, -0.62, 0.95), (1.0, 0.93, 0.82), 3.7, 9)
    den("ven", (-0.7, 0.75, 0.55), (0.62, 0.85, 1.0), 3.2, 12)
    den("duoi", (0.2, -0.7, -0.6), (0.72, 0.72, 0.9), 0.7, 40)
    troi((0.62, 0.72, 0.86), 0.8)
    ob = bpy.data.objects.new("con", bpy.data.meshes.new("x"))
    bpy.context.scene.collection.objects.link(ob)
    son, l_ma, l_vt, l_ph = chat_lieu(), lop_ma(), lop_vi_tri(), lop_phap()
    for i in khung:
        t = i / NHIP
        so = dung_luoi(dung(t).goi(), ob)
        tep = os.path.join(ra, f"t{i}.exr")
        mau = chup(ob, son, tep, 40)
        ma = chup(ob, l_ma, tep, 6, False)
        vt = chup(ob, l_vt, tep, 1, False)
        ph = chup(ob, l_ph, tep, 4, False)
        ghe = song(than(0.10, 0.0, 0.10), t)
        chot = song(np.array([-3.4, 0, 0.95]), t)
        np.savez(os.path.join(ra, f"k{i:02d}.npz"), mau=mau.astype("f2"), ma=ma[..., :2].astype("f2"), vt=vt[..., :3].astype("f4"), ph=ph[..., :3].astype("f2"), ghe=may.diem(ghe), chot=may.diem(chot), sau_ghe=may.sau(ghe), ra=may.ra, tam=may.tam)
        print("KHUNG", i, so, "đỉnh", flush=True)


main()
