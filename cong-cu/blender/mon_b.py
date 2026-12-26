# Bốn mươi binh khí đợt B của T87: nhuyễn kiếm, loan đao, kích, đinh ba, hoàn, phi đao, cầm, phất trần. Mỗi dạng một hàm, hình đổi theo cấp.
from trang_tri import *


def nhuyen_kiem(v, cap, el):
    b = Bo(cap, el)
    n = 220
    t = np.linspace(0, 1, n)
    vong, bien = ((1.7, 22), (2.0, 27), (2.3, 30), (2.35, 34), (2.6, 34))[cap]
    tam = np.stack([bien * np.sin(t * vong * np.pi) * (0.35 + 0.75 * t), 236 + 740 * t], 1)
    rong = (24, 26, 30, 33, 32)[cap] * (1 - 0.35 * t) * np.clip((1 - t) / 0.16, 0, 1) ** 0.75 + 0.3
    T = np.gradient(tam, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.stack([T[:, 1], -T[:, 0]], 1)
    ranh = [(tam[6:182], 5.5 if cap >= 3 else 3.2)]
    if cap == 2:  # bảy đốt thép nối nhau
        for i in range(7):
            a, e = 6 + i * 28, 6 + i * 28 + 30
            q = np.linspace(0, 1, len(tam[a:e]))
            r = rong[a:e] * (1.18 - 0.30 * q)
            v.cham(bang(tam[a:e], r), day=15, vat=0.62, chat=b.luoi, z=2 * (7 - i), khac=[(tam[a + 3 : e - 4], 3)], mau=mau_ria(b, 6), sang=b.khe(2), loi_mau=b.sang, ma=0.2 + 0.1 * (i % 3))
            v.cham(np.stack([tam[a, 0] + 9 * np.cos(np.linspace(0, TAU, 20)), tam[a, 1] + 9 * np.sin(np.linspace(0, TAU, 20))], 1), day=9, vat=1, chat=DONG, z=18)
        v.cham(bang(tam[196:], rong[196:] * 1.15), day=12, vat=0.62, chat=b.luoi, mau=mau_ria(b, 6))
    else:
        v.cham(bang(tam, rong), day=15, vat=0.62, chat=b.luoi, khac=ranh, sau=6 if cap >= 3 else 3, mau=mau_ria(b, 6), sang=(lambda X, Y, d, k: 2.4 * k**1.5) if cap >= 3 else None, loi_mau=b.sang if cap >= 3 else None)
    if cap in (1, 3):  # lá đằng hoặc vảy lửa dọc hai mép
        for s in (1, -1):
            for i, k in enumerate(range(10 + (8 if s < 0 and cap == 1 else 0), 176, 26 if cap == 1 else 13)):
                p, c = tam[k] + N[k] * s * rong[k] * 0.86, 1.25 - 0.45 * k / n
                Q = cong([(0, -13), (13, 4), (19, 30, 1), (3, 18), (-6, 4), (0, -13)], 8) if cap == 3 else cong([(0, -10), (18, 2), (30, 30, 1), (8, 22), (0, -10)], 8)
                chat = kim_mau("#e08a3c", "#5a1a0c", 0.3) if cap == 3 else (S("#5fa04c"), S("#1c4018"), 0.0, 0.4)
                v.cham(np.array([p + (q[0] * N[k] * s + q[1] * T[k]) * c for q in Q]), day=9, vat=0.7, chat=chat, z=9, ma=0.3 + 0.07 * (i % 4))
    if cap == 4:  # dải mây trôi quanh lưỡi ngọc
        for l in (0, np.pi):
            g = t * 1.8 * TAU + l
            v.day_ong(np.stack([tam[:, 0] + 46 * np.sin(g), tam[:, 1], 40 * np.cos(g)], 1), 3.4 * np.sin(np.pi * t) ** 0.6 + 0.4, b.sang, 0, 0.4, 8, ma=0.97, sang=1.3)
        manh_bay(v, b, [(70, 900, 18, -20), (-74, 640, 16, 20)])
    if cap:
        chan(v, b, 232, (0, 60, 74, 86, 84)[cap])
    else:
        v.cham(doi(cong([(0, 208), (34, 212), (44, 226), (30, 242), (0, 246)], 12)), day=13, vat=0.9, chat=b.vien, z=5)
    can_cam(v, b, 52, 204, 15, vong=9)
    return dict(beo=1.25)


def loan_dao(v, cap, el):
    b = Bo(cap, el)
    t = np.linspace(0, 1, 160)
    g = np.radians(4 - (74, 80, 84, 92, 96)[cap] * t**1.25)
    ds = 760 / 159
    tam = np.stack([np.cumsum(-np.sin(g) * ds), 250 + np.cumsum(np.cos(g) * ds)], 1)
    vuot = np.clip((1 - t) / 0.30, 0, 1) ** 0.72
    ngoai = ((30, 34, 38, 36, 38)[cap] + (56, 66, 78, 72, 74)[cap] * np.sin(np.pi * np.clip(t * 0.86 + 0.10, 0, 1)) ** 1.3) * vuot
    trong = 34 * (1 - 0.35 * t) * vuot
    if cap == 2:  # móc ngược ở sống
        trong = trong + 34 * np.exp(-(((t - 0.72) / 0.045) ** 2)) * (t < 0.72) + 34 * np.exp(-(((t - 0.72) / 0.014) ** 2)) * (t >= 0.72)
    T = np.gradient(tam, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.stack([T[:, 1], -T[:, 0]], 1)
    if cap == 4:  # hai mảnh trăng tách rời quanh lõi chớp
        v.cham(bang(tam - N * 16, (ngoai * 0.86, trong * 0.12 + 2)), day=14, vat=0.4, chat=b.luoi, mau=mau_ria(b, 16), khac=[(tam[k] - N[k] * 40 + xoan(0, 0, 14, 1.5, k * 0.04, 1), 3) for k in (26, 52, 78, 104)], sang=b.khe(), loi_mau=b.sang)
        v.cham(bang(tam[10:150] + N[10:150] * 22, (2 + 0 * t[10:150], trong[10:150] * 0.85)), day=10, vat=0.6, chat=b.vien)
        h = np.random.default_rng(4)
        q = tam[6:150:6] + N[6:150:6] * (4 + h.uniform(-9, 9, len(tam[6:150:6])))[:, None]
        v.day_ong(np.column_stack([q, np.full(len(q), 10)]), 4.5, b.sang, 0, 0.4, 8, sang=2.2, ma=0.97)
    else:
        v.cham(bang(tam, (ngoai, trong)), day=13, vat=0.34, chat=b.luoi if cap != 2 else THEP, mau=mau_ria(b, 18) if cap != 2 else None, ma=0.2, khac=[(tam[8:120] - N[8:120] * 6, 4)] if cap < 2 else [])
        vm = []
        for i, k in enumerate((16, 38, 60, 82, 104)):
            p, q = tam[k] + N[k] * 5, tam[k + 11] - N[k] * 12
            r = 18 * (1 - k / 220)
            vm += [(xoan(p[0], p[1], r, 1.6, i * 1.1, 1 if i % 2 else -1), 3.8), (xoan(q[0], q[1], r * 0.62, 1.3, i * 0.9 + 2, -1 if i % 2 else 1), 3.2)]
        if cap:
            m = 142
            v.cham(bang(tam[:m], (ngoai[:m] * 0.40 * (1 - (t[:m] / 0.9) ** 5), np.minimum(trong[:m], 34 * vuot[:m]) * 0.88)), day=7, vat=0.9, chat=(DONG, DONG, VANG, b.luoi, b.vien)[cap], z=11.5, khac=vm, sau=3.6, ma=0.55, sang=b.khe(), loi_mau=b.sang)
        if cap == 1:  # khoen đồng trên sống
            for k in (40, 62, 84):
                c, a = tam[k] + N[k] * (trong[k] + 6), np.linspace(0, TAU, 40)
                v.day_ong(np.stack([c[0] + 14 * np.cos(a), c[1] + 14 * np.sin(a), 8 + 0 * a], 1), 4, DONG[0], 1, 0.3, 10)
        if cap == 3:  # gai băng mọc trên sống
            for i, k in enumerate(range(20, 122, 17)):
                L = 58 - 20 * abs(i - 2.5) / 2.5
                p = tam[k] + N[k] * trong[k] * 0.6
                e = p + N[k] * L + T[k] * L * 0.5
                w = T[k] * 14
                v.cham(np.array([p - w, e, p + w * 1.2]), day=12, vat=0.8, chat=b.luoi, z=6, sang=lambda X, Y, d, k: 0.12 + 0 * X)
    if cap:
        chan(v, b, 236, (0, 84, 74, 76, 76)[cap] if cap != 2 else 72)
    else:
        v.cham(doi(cong([(0, 214), (46, 218), (56, 232), (44, 246), (0, 252)], 12)), day=13, vat=0.9, chat=b.vien, z=6)
    can_cam(v, b, 62, 206, 17, vong=8)
    if cap == 4:
        manh_bay(v, b, [(80, 760, 22, -50), (190, 860, 18, -70)])
    return {}


def nguyet_nha(v, b, y, s, R, w, rang=0, van=True, cao=88, x=52, z=4):
    """Lưỡi trăng một bên thân kích, lưng trăng quay ra ngoài"""
    q = np.linspace(0, 1, 110)
    g = np.radians(-cao + 2 * cao * q)
    tam = np.stack([x + (R * 0.42) * np.cos(g), y + R * np.sin(g)], 1)
    rong = w * np.sin(np.pi * np.clip(q * 0.96 + 0.02, 0, 1)) ** 0.85 + 1
    L = bang(tam, (rong * 0.55, rong + rang * np.clip(np.sin(q * 34), 0, 1) ** 2 * np.sin(np.pi * q)))
    kh = [(xoan(tam[k, 0] + 2, tam[k, 1], 12, 1.5, k * 0.1, 1), 2.8) for k in (30, 48, 64, 82)] if van else [(tam[16:94] - [4, 0], 3)]
    f = lambda P: np.asarray(P) * [s, 1]
    v.cham(f(L), day=13, vat=0.42, chat=b.luoi, z=z, khac=[(f(P), r) for P, r in kh], sau=2.8, mau=mau_ria(b, 13), sang=b.khe(), loi_mau=b.sang, ma=0.4 + 0.1 * s)
    # hai tay nối về cán, uốn như cuống mây
    for yy, k in ((y - R * 0.42, 1), (y + R * 0.42, -1)):
        xk = x + (R * 0.42) * np.cos(np.arcsin(0.42)) - w * 0.2
        c = cong([(4, y - k * 6), (xk * 0.45, yy - k * 20), (xk, yy)], 18)
        v.cham(f(bang(c, np.linspace(16, 11, len(c)))), tron_=12, day=13, chat=b.vien, z=z + 3, khac=[(f(c[8:30]), 2.4)])


def kich(v, cap, el):
    b = Bo(cap, el)
    can_dai(v, b, 190, 690, 16, (225, 420, 600) if cap else (640,))
    mui_chuoi(v, b, 190, 20)
    if cap >= 1:
        t = np.linspace(0, 1, 300)
        v.day_ong(np.stack([18 * np.sin(t * 22), 245 + 155 * t, 18 * np.cos(t * 22)], 1), 3.4, b.vien[0], 1.0, 0.25, 8)
    y = 770
    nguyet_nha(v, b, y, 1, (120, 130, 140, 145, 150)[cap], (34, 36, 40, 42, 44)[cap], rang=(0, 0, 6, 9, 9)[cap], van=cap > 0)
    if cap >= 2:
        nguyet_nha(v, b, y, -1, (0, 0, 140, 145, 150)[cap], (0, 0, 40, 42, 44)[cap], rang=(0, 0, 6, 9, 9)[cap])
    elif cap == 1:  # ngạnh móc phía sau
        c = cong([(-6, 740), (-60, 752), (-100, 716), (-112, 668, 1)], 16)
        v.cham(bang(c, 17 * (1 - np.linspace(0, 1, len(c)) ** 2) + 1), day=12, vat=0.6, chat=b.luoi, z=4, mau=mau_ria(b, 7))
    if cap == 3:  # đôi cánh gió ở đầu kích
        canh(v, b, 700, 120, 60, 3, z=16, xuong=30)
    luoi(v, b, 742, 1000, (30, 34, 40, 42, 44)[cap], "la" if cap < 4 else "tinh", day=22, vat=0.62, van=False, z=2)
    khau_may(v, b, 700, 1.0, z=12)
    if cap == 4:  # sừng hải long ôm ngọc
        for s in (1, -1):
            c = cong([(12, 672), (46, 690), (54, 730), (34, 764), (44, 800, 1)], 18) * [s, 1]
            v.cham(bang(c, 11 * (1 - np.linspace(0, 1, len(c)) ** 2) + 1), tron_=10, day=13, chat=b.vien, z=22, khac=[(c[10:60], 2)])
        manh_bay(v, b, [(160, 960, 24, -35), (-160, 960, 24, 35)])
    if cap:
        v.ngoc(0, 730 if cap == 4 else 712, 25 if cap == 4 else 16, b.ngoc, z=30, sang=0.12 * cap)
        v.tua(0, 660, 150, b.vai, (0.72, -0.7), n=34, hat=cap, z=22, r=2.6)
    return {}


def dinh_ba(v, cap, el):
    b = Bo(cap, el)
    can_dai(v, b, 190, 700, 16, (225, 430, 620) if cap else (600,))
    mui_chuoi(v, b, 190, 20)
    roi = cap == 4
    luoi(v, b, 742 if roi else 706, 1010, (22, 27, 30, 34, 38)[cap], "la" if cap != 4 else "tinh", day=20, vat=0.7, van=False)
    for s in (1, -1):
        xa = (74, 84, 92, 100, 118)[cap]
        if not roi:
            c = cong([(6, 700), (xa * 0.7, 706), (xa, 752), (xa, 800)], 18) * [s, 1]
            v.cham(bang(c, 15), tron_=14, day=15, chat=b.vien, z=2, khac=[(c[10:46], 2.6)])
        m = v.dau()
        luoi(v, b, 780, (930, 950, 960, 970, 975)[cap], (19, 24, 26, 30, 34)[cap], "la" if cap != 4 else "tinh", day=18, vat=0.7, van=False)
        if cap in (1, 3):  # ngạnh móc ngược
            for k in (1, -1):
                v.cham(np.array([(k * 8, 850), (k * 42, 800), (k * 16, 812), (k * 8, 806)], float), day=9, vat=0.8, chat=b.luoi, z=2, mau=mau_ria(b, 4))
        v.nhom(m, -s * (6 if roi else 0), s * xa + (s * 82 if roi else 0), 0)
    if cap == 2:  # chớp chạy giữa ba mũi
        for s in (1, -1):
            v.day_ong(np.array([(0, 850, 24), (s * 26, 872, 26), (s * 38, 846, 26), (s * 62, 876, 26), (s * 92, 856, 22)], float), 4, b.sang, 0, 0.4, 8, sang=2, ma=0.97)
    khau_may(v, b, 700, 1.1, z=12)
    if cap == 3:  # đầu giao long giữa ba mũi
        canh(v, b, 712, 74, 60, 2, z=20)
    if cap:
        v.ngoc(0, 716, 18 if not roi else 27, b.ngoc, z=32, sang=0.12 * cap + 0.3 * roi)
        v.tua(0, 650, 140, b.vai, (0.72, -0.7), n=30, hat=cap, z=22, r=2.6)
    if roi:
        for s in (1, -1):
            t = np.linspace(0, 1, 60)
            v.day_ong(np.stack([s * 150 * np.sin(np.pi * t * 0.62), 700 + 210 * t, 14 + 0 * t], 1), 4.5 * np.sin(np.pi * np.clip(t, 0.05, 0.95)), b.sang, 0, 0.4, 8, sang=1.6, ma=0.97)
        manh_bay(v, b, [(62, 760, 18, -20), (-62, 760, 18, 20)])
    return {}


def hoan(v, cap, el):
    b = Bo(cap, el)
    NG = (S(HE[el][0]), S(HE[el][1]), 0.0, 0.16)
    ngoc_ = cap in (3, 4)

    def mau(z):
        def f(X, Y, d, c0):
            n = NH(np.stack([X / 42, Y / 42, 0 * X + z], -1), 5)
            c = tron(S(HE[el][0]) * 0.8, S(HE[el][5]), muot(-0.3, 0.6, n))
            return tron(c, S("#f6fbf6"), 0.65 * muot(9, 2, d) + 0.3 * muot(0.45, 0.8, n))

        return f

    def da(z):
        def f(X, Y, d, c0):
            n = NH(np.stack([X / 30, Y / 30, 0 * X + z], -1), 5)
            return tron(tron(S("#a88a58"), S("#5a4526"), np.clip(0.5 + 0.8 * n, 0, 1)), S("#dcc48e"), 0.6 * muot(10, 3, d))

        return f

    def vong(cx, cy, R, z, lech):
        a = np.linspace(0, TAU, 240)
        rg = R * (1 + (0.035 * np.cos(a * 12) if cap == 3 else 0))
        tr = R * (0.68, 0.64, 0.60, 0.62, 0.66)[cap]
        ngoai = np.stack([cx + rg * np.cos(a), cy + rg * np.sin(a)], 1)
        trong = np.stack([cx + tr * np.cos(a), cy + tr * np.sin(a)], 1)
        rm = (R + tr) / 2
        van = []
        for i in range(12):
            g = TAU * i / 12 + lech
            p = (cx + rm * np.cos(g), cy + rm * np.sin(g))
            van.append((xoan(p[0], p[1], (R - tr) * 0.24, 1.5, g, 1 if i % 2 else -1), 3.4))
        kw = dict(tron_=(R - tr) / 2, day=24) if ngoc_ else dict(day=20, vat=0.55)
        if cap == 2:
            kw = dict(day=30, vat=0.8, cu=1.8)
        chat = NG if ngoc_ else (S("#a88a58"), S("#2c1f10"), 0.0, 0.7) if cap == 2 else b.phu if cap else (S("#c08a48"), S("#4a2a12"), 1.0, 0.36)
        v.cham([ngoai], lo=[trong], chat=chat, mau=mau(z) if ngoc_ else da(z) if cap == 2 else mau_ria(b, 9), z=z, khac=van if cap in (1, 2, 4) else [], noi=van if cap == 3 else [], sau=4 if cap == 2 else 3, sang=b.khe(), loi_mau=b.sang, ma=0.3 + 0.2 * (z > 5), **kw)
        if cap == 0:  # tay cầm quấn vải
            for j in range(9):
                g = -2.0 + j * 0.09 + lech
                c = np.array([(cx + r * np.cos(g + 0.03 * k), cy + r * np.sin(g + 0.03 * k)) for r, k in ((tr * 0.97, 0), (R * 1.02, 1))])
                v.day_ong(np.column_stack([c, [z + 18, z + 18]]), 9, S("#9a3a2c") * (0.8 + 0.3 * (j % 2)), 0, 0.8, 8, ma=0.6 + 0.1 * (j % 2))
        n = (0, 4, 4, 4, 6)[cap]
        for i in range(n):
            g = TAU * i / n + lech + 0.3
            u, w = np.array([np.cos(g), np.sin(g)]), np.array([-np.sin(g), np.cos(g)])
            p = np.array([cx, cy])
            if cap in (1, 4):  # gai chớp, tia băng nhật nguyệt
                L = 58 if cap == 1 else 46
                v.cham(np.array([p + u * (R - 14) - w * 26, p + u * (R + L) + w * 20, p + u * (R - 10) + w * 26]), day=15, vat=0.7, chat=b.vien if cap == 1 else b.luoi, z=z + 6, mau=mau_ria(b, 6))
                v.ngoc(*(p + u * rm), 13, b.ngoc, z=z + 24, sang=0.2 * cap)
            elif cap == 2:
                v.cham(np.array([p + u * (tr - 6) - w * 20, p + u * (R + 6) - w * 26, p + u * (R + 6) + w * 26, p + u * (tr - 6) + w * 20]), day=12, vat=0.9, chat=b.vien, z=z + 27, khac=[(np.array([p + u * (tr + 8), p + u * (R - 8)]), 4)])
            else:  # lông chim loan ôm vành
                for j, (dai, r0) in enumerate(((0.74, 1.0), (0.58, 0.88), (0.42, 0.76))):
                    s = np.linspace(0, 1, 60)
                    gg = g + dai * s
                    rr = R * (r0 * 0.93 + (0.05 + 0.10 * (j == 0) + 0.04 * (j == 1)) * s**1.8)
                    c = np.stack([cx + rr * np.cos(gg), cy + rr * np.sin(gg)], 1)
                    v.cham(bang(c, 13 * np.sin(np.pi * np.clip(0.2 + 0.8 * s, 0, 1)) ** 0.8 + 0.5), day=8, tron_=9, chat=b.vien, z=z + 20 + 3 * (2 - j), khac=[(c[4:48], 1.8)])
                v.ngoc(*(p + u * R * 0.84), 14, "#e8c66a", z=z + 30, sang=0.2)
        if cap == 4:
            v.ngoc(cx, cy, 30, b.ngoc, z=z + 8, sang=0.7)
            manh_bay(v, b, [(cx + 64 * np.cos(q), cy + 64 * np.sin(q), 13, np.degrees(q) - 90) for q in (0.4, 2.5, 4.6)], z=z + 8)

    vong(-105, -95, 205, 0, 0.2)
    vong(105, 95, 205, 40, 0.9)
    if cap:
        v.tua(-105, -300, 90, b.vai, (-0.2, -1), hat=3 + cap, z=18, r=2.4)
    return dict(goc=0, nghieng=14)


def phi_dao(v, cap, el):
    b = Bo(cap, el)
    n = (3, 3, 4, 5, 7)[cap]
    xoe = (22, 26, 19, 16, 14)[cap]
    for i in range(n):
        k = i - (n - 1) / 2
        m = v.dau()
        w = (38, 34, 40, 33, 32)[cap]
        luoi(v, b, 190, (640, 640, 620, 660, 690)[cap] - 12 * k * k, w, ("la", "rang", "la", "thang", "tinh")[cap], day=16, vat=0.62, van=cap >= 2, ma=(0.17 * i + 0.1) % 1)
        if cap == 3:  # lòng rỗng chứa thủy ngân
            v.cham(bang(np.stack([0 * np.linspace(0, 1, 40), np.linspace(250, 470, 40)], 1), 9 * np.sin(np.pi * np.linspace(0.05, 0.95, 40)) + 1), tron_=9, day=9, chat=(S("#eef4f8"), S("#5a6a78"), 1.0, 0.05), z=14)
        v.cham(doi(cong([(0, 160), (22, 168), (w * 0.95, 184), (18, 204), (0, 210)], 10)), day=12, vat=0.9, chat=b.vien, z=5)
        v.tru(70, 164, 11, quan_da(*b.da, 5), nham=0.6)
        a = np.linspace(0, TAU, 40)
        v.day_ong(np.stack([19 * np.sin(a), 50 + 19 * np.cos(a), 0 * a], 1), 6, b.vien[0], 1, 0.3, 10)
        if cap >= 1:
            v.ngoc(0, 188, 9, b.ngoc, z=16, sang=0.15 * cap)
        v.nhom(m, -k * xoe, 0, 0, 14 * i)
    if cap == 4:
        manh_bay(v, b, [(-300, 520, 22, 40), (300, 520, 22, -40), (0, 760, 22, 0)], z=60)
    v.tua(0, 34, 120, b.vai, (0.7, -0.7) if cap else (0.4, -0.9), hat=cap, z=20, r=2.8, n=26)
    return dict(goc=45)


def cam(v, cap, el):
    b = Bo(cap, el)
    HINH = [
        [(0, 0, 1), (62, 2, 1), (74, 20), (76, 110), (84, 250), (92, 430), (84, 500), (72, 520), (74, 560), (96, 620), (98, 800), (90, 900), (70, 912), (66, 930), (76, 960), (70, 992, 1), (0, 1000)],
        [(0, 0, 1), (56, 4), (78, 40), (72, 160), (90, 300), (92, 470), (74, 540), (96, 640), (104, 780), (96, 880), (60, 940), (70, 985), (0, 1000)],
        [(0, 0, 1), (70, 0, 1), (80, 120, 1), (70, 300, 1), (92, 420, 1), (78, 540, 1), (102, 680, 1), (100, 880, 1), (62, 930, 1), (72, 1000, 1), (0, 1000)],
        [(0, 0, 1), (60, 0), (84, 60), (74, 200), (94, 380), (80, 520), (106, 640), (108, 820), (84, 910), (110, 985, 1), (52, 958), (0, 1000)],
        [(0, -20, 1), (52, 8), (88, 60), (78, 220), (96, 380), (82, 520), (108, 640), (110, 820), (86, 900), (104, 950), (60, 975), (0, 1030, 1)],
    ][cap]
    M = doi(cong(HINH, 14))
    go_ = [("#4a2414", "#94531f", "#1c0c06"), ("#1c4a40", "#4f9a7c", "#0c241e"), ("#3a6a8a", "#a8dcec", "#1c4058"), ("#2a1c44", "#6a4a9a", "#120a20"), ("#6a4420", "#d0a050", "#2c1a0a")][cap]
    a, c2, toi = (S(x) for x in go_)

    def son(X, Y, d, c0):
        n = NH(np.stack([X / 22, Y / 260, 0 * X], -1), 4)
        c = tron(a, c2, np.clip(0.25 + 0.55 * (0.5 + 0.5 * np.sin(n * 10 + X / 9)), 0, 1))
        q = NH(np.stack([X / 60, Y / 9, 0 * X + 3], -1), 3)
        if cap < 2:
            c = tron(c, toi, 0.55 * muot(0.45, 0.62, q))
        return tron(c, np.minimum(c2 * 1.4 + 0.05, 1), 0.7 * muot(16, 5, d))

    v.cham(M, song=lambda X, Y, d: 26 * np.sqrt(np.clip(1 - (X / 122) ** 2, 0, 1)) * np.minimum(1, d / 10), chat=(a, toi, 0.0 if cap < 4 else 0.3, (0.42, 0.25, 0.14, 0.24, 0.18)[cap]), mau=son, ma=0.2, cu=0.6)
    toi_ = (S("#3a1c10"), S("#140806"), 0, 0.4)
    v.cham(np.array([(-76, 872), (76, 872), (74, 890), (-74, 890)]), day=12, vat=1.4, chat=toi_ if cap < 2 else b.vien, z=22)
    v.cham(np.array([(-52, 14), (52, 14), (50, 28), (-50, 28)]), day=9, vat=1.2, chat=toi_ if cap < 2 else b.vien, z=20)
    m = may(18, 948, 10)
    v.cham(doi(cong([(0, 916), (26, 922), (44, 944), (30, 966), (0, 982)], 14)), day=7, vat=0.9, chat=b.vien if cap else VANG, z=25, khac=m + [(lat(p), r) for p, r in m], sau=2.6)
    if cap:
        v.ngoc(0, 946, 13, b.ngoc, z=32, sang=0.15 * cap)
    if cap >= 2:  # viền kim loại ôm eo đàn
        for y in (520, 200):
            for s in (1, -1):
                q = cong([(44, y - 46), (92, y - 30), (104, y), (92, y + 34), (44, y + 50), (66, y)], 12)
                q = np.vstack([q, q[:1]]) * [s, 1]
                v.cham(q, day=9, vat=0.9, chat=b.vien, z=16, khac=[(xoan(s * 80, y, 11, 1.4, 0.5, s), 2.6)])
    if cap == 3:  # sừng lôi thú ở đầu đàn
        canh(v, b, 930, 130, 90, 2, z=20)
    sd = S("#f3ead2") if cap < 2 else b.sang
    for i in range(7):
        x0, x1 = -45 + 15 * i, -33 + 11 * i
        y = np.linspace(0, 1, 60)
        x = x0 + (x1 - x0) * y
        v.day_ong(np.stack([x, 886 - 866 * y, 13 + 26 * np.sqrt(1 - (x / 122) ** 2)], 1), 2.3 - 0.12 * i, sd, 0.0, 0.35, 8, ma=0.66, sang=(0, 0, 0.5, 1.0, 1.3)[cap])
        v.day_ong(np.array([(x0, 889, 34), (x0, 900, 30), (x0 * 1.02, 912, 27)]), 2.6, S(b.vai), 0, 0.6, 8, ma=0.75)
    for y in (90, 128, 168, 228, 290, 352, 440, 528, 590, 652, 712, 752, 790):
        r = 6.5 if y != 440 else 9
        k = np.linspace(0, TAU, 24)
        v.cham(np.stack([-66 + r * np.cos(k), y + r * np.sin(k)], 1), day=4, vat=1.2, chat=(S("#efe6cf"), S("#7a6a4a"), 0.1, 0.25) if cap < 4 else b.vien, z=20, cu=0.2)
    v.tua(60, 8, 120, b.vai, (0.75, -0.75), hat=4 + cap, z=12, r=2.5)
    if cap == 4:
        for s in (1, -1):
            t = np.linspace(0, 1, 80)
            v.day_ong(np.stack([s * (130 + 24 * np.sin(t * 7)), 180 + 640 * t, 10 + 0 * t], 1), 5 * np.sin(np.pi * t) + 0.3, b.sang, 0, 0.4, 8, sang=1.4, ma=0.97)
        manh_bay(v, b, [(160, 300, 22, 0), (-160, 620, 22, 0), (156, 800, 18, 10)])
    return dict(goc=-42, beo=1.22)


def phat_tran(v, cap, el):
    b = Bo(cap, el)
    p = S(HE[el][5])
    if cap == 0:  # cán trúc

        def f(u, g):
            q = np.abs(((u * 5 + 0.5) % 1) - 0.5)
            d = np.exp(-((q / 0.04) ** 2))
            n = NH(np.stack([u * 30, np.cos(g) * 2, np.sin(g) * 2], -1), 3)
            return tron(tron(S("#a8b878"), S("#d8d8a0"), np.clip(0.5 + 0.6 * n, 0, 1)), S("#4a5a30"), 0.8 * d), 4 * d

        v.tru(20, 470, 14, f, nham=0.4)
    else:
        can_dai(v, b, 20, 470, 14.5, (110, 250, 390) if cap != 2 else (90, 400), kieu="ngoc" if cap in (2, 4) else "go")
        if cap in (1, 3):
            t = np.linspace(0, 1, 240)
            v.day_ong(np.stack([16.5 * np.sin(t * 24), 130 + 110 * t, 16.5 * np.cos(t * 24)], 1), 3, b.vien[0], 1, 0.28, 8)
    v.cham(doi(cong([(0, -26, 1), (16, -10), (22, 10), (14, 26), (0, 28)], 10)), day=13, vat=0.9, chat=b.vien, z=2)
    v.tru(462, 486, 20, tien(b.vien, 0.5), 1.0, 0.24)
    P = cong([(0, 478), (22, 474), (50, 492), (58, 522), (40, 540), (26, 524), (22, 548), (0, 562)], 16)
    k = may(26, 506, 11)
    v.cham(doi(P), day=22, vat=0.95, chat=b.vien, z=4, khac=k + [(lat(q), r) for q, r in k], sau=3)
    if cap >= 3:  # đầu kỳ lân, đài sen ngọc
        canh(v, b, 520, 92, 60, 3, z=14)
    if cap:
        v.ngoc(0, 520, 16 + 3 * (cap == 4), b.ngoc, z=26, sang=0.12 * cap)
    m0, m1 = (S(x) for x in (("#8fb3c8", "#ffffff"), ("#6a9cc0", "#e8f6ff"), ("#8fb3b0", "#ffffff"), ("#a87830", "#fff0b8"), ("#7ab890", "#f8fff4"))[cap])
    h = np.random.default_rng(5 + cap)
    lon = (30, 32, 34, 36, 38)[cap]
    cuon = (52, 78, 66, 44, 84)[cap]
    for i in range(lon):
        q = ((i + 0.5) / lon * 2 - 1) * 0.92 + 0.08 * h.uniform(-1, 1)
        dai = (420, 440, 470, 480, 500)[cap] * (1 - 0.22 * abs(q)) * h.uniform(0.86, 1.06)
        z0 = 16 * np.sqrt(max(0, 1 - q * q)) * h.uniform(-0.2, 1)
        for j in range(9):
            t = np.linspace(0, 1, 40)
            e = h.uniform(-1, 1)
            goc = np.radians(-(34 + 4 * cap) * q - 4) * (1 - 0.3 * t) + np.radians(cuon) * t**1.7 * (1 + 0.25 * q)
            l = dai * h.uniform(0.9, 1.03)
            x = np.cumsum(np.sin(-goc)) * l / 40 + q * 20 + e * 6 * np.sin(np.pi * np.clip(t * 1.05, 0, 1))
            y = 546 + np.cumsum(np.cos(goc)) * l / 40
            mau = tron(m0, m1, np.clip(h.uniform(0.45, 1.15) + 0.1 * np.sin(t * 9 + i), 0, 1))
            if cap in (1, 4):
                mau = tron(mau, S(HE[el][0]), 0.7 * muot(0.72, 1.0, t))
            v.day_ong(np.stack([x, y, z0 + e * 3 + 26 * np.sin(np.pi * t) * (0.4 + 0.6 * z0 / 16)], 1), 2.7 * (1 - 0.75 * t**2) + 0.3, mau, 0.0, 0.5, 6, ma=(0.2 + 0.09 * i) % 1, mong=0.25)
    if cap:
        v.tua(0, 6, 100, b.vai, (0.75, -0.7), hat=9 + cap, r=2.5)
    if cap == 4:
        dai_khi(v, b, 60, 450, 40, 2.6, day=4.5)
        manh_bay(v, b, [(-90, 700, 20, 20), (110, 640, 18, -20)])
    return dict(beo=1.25)


DANG_B = [nhuyen_kiem, loan_dao, kich, dinh_ba, hoan, phi_dao, cam, phat_tran]
