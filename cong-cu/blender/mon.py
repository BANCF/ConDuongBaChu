# Hình từng món binh khí (T87): python cong-cu/blender/mon.py <thư mục ra> [tên...], rồi chup_vat.py chụp, xuat_vat.py đi nét và thu nhỏ.
import os
import sys

from binh_khi import *


def loan_dao_dia(v):
    """Kim Nguyệt Trảm Đao: bản đao mạ vàng uốn sâu, lưỡi thép trắng, sống chạm vân mây, mũi móc"""
    t = np.linspace(0, 1, 160)
    # đường tâm cong về bên phải (lưỡi ở bên trái ngoài)
    g = np.radians(4 - 82 * t**1.25)
    ds = 760 / 159
    tam = np.stack([np.cumsum(-np.sin(g) * ds), 250 + np.cumsum(np.cos(g) * ds)], 1)
    vuot = np.clip((1 - t) / 0.30, 0, 1) ** 0.72
    ngoai = (38 + 74 * np.sin(np.pi * np.clip(t * 0.86 + 0.10, 0, 1)) ** 1.3) * vuot
    trong = 36 * (1 - 0.35 * t) * vuot + 26 * np.exp(-(((t - 0.70) / 0.035) ** 2)) * (t < 0.70) + 26 * np.exp(-(((t - 0.70) / 0.012) ** 2)) * (t >= 0.70)
    than = bang(tam, (ngoai, trong))
    T = np.gradient(tam, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.stack([T[:, 1], -T[:, 0]], 1)
    xa = np.stack([tam - N * (ngoai * 0.42)[:, None]], 0)[0]
    # lưỡi thép vát phẳng
    v.cham(than, day=13, vat=0.34, chat=THEP, z=0, khac=[], ma=0.2)
    # mảng mạ vàng ốp trên thân, chạm vân
    vm = []
    for i, k in enumerate((18, 42, 66, 90, 112)):
        p = tam[k] + N[k] * 4
        r = 17 * (1 - k / 220)
        vm.append((xoan(p[0], p[1], r, 1.6, i * 1.1, 1 if i % 2 else -1), 3.6))
        q = tam[min(k + 12, 159)] - N[k] * 12
        vm.append((xoan(q[0], q[1], r * 0.6, 1.3, i * 0.9 + 2, -1 if i % 2 else 1), 3.0))
    op = bang(tam[:142], (ngoai[:142] * 0.38 * (1 - (t[:142] / 0.9) ** 5), np.minimum(trong[:142], 36 * vuot[:142]) * 0.86))
    v.cham(op, day=7, vat=0.9, chat=VANG, z=11.5, khac=vm, sau=3.4, ma=0.55)
    v.cham(bang(xa[6:128], np.full(122, 2.2)), day=2, vat=1, chat=(S("#6b2f16"), S("#2a1008"), 0.2, 0.6), z=10.5, ma=0.8)
    # chắn tay hình mây như ý
    c = cong([(0, 214), (34, 210), (62, 222), (84, 246), (78, 270), (56, 268), (54, 252), (40, 250), (30, 268), (0, 276)], 16)
    v.cham(doi(c), day=16, vat=0.9, chat=VANG, z=8, khac=[(xoan(62, 252, 15, 1.3, 0.4, 1), 3), (xoan(-62, 252, 15, 1.3, np.pi - 0.4, -1), 3), (cong([(-26, 224), (0, 216), (26, 224)]), 3)])
    v.ngoc(0, 243, 17, "#b3261f", z=20)
    v.cham(bang(cong([(0, 243 - 24), (24, 243), (0, 243 + 24), (-24, 243), (0, 243 - 24)], 14), np.full(57, 4.0)), day=5, vat=1, chat=VANG, z=20)
    v.tru(44, 214, 17, quan_da("#7a3b26", "#2a120c", 8), nham=0.62)
    v.tru(200, 216, 21, tien(VANG, 0.5), 1.0, 0.28)
    v.tru(34, 52, 21, tien(VANG, 0.5), 1.0, 0.28)
    # chuôi: khoen tròn
    a = np.linspace(0, TAU, 60)
    v.day_ong(np.stack([24 * np.sin(a), 8 + 24 * np.cos(a), 0 * a], 1), 7, VANG[0], 1.0, 0.3, 14)
    v.tua(0, -14, 120, "#b8322a", (0.75, -0.7), hat=2)


def kich_linh(v):
    """Hải Long Thần Kích: hai sừng rồng biển ôm viên ngọc, mũi thương pha lê xanh"""
    XANH = kim_mau("#4f93c4", "#0f2a4a", 0.24)
    LAM = kim_mau("#a8dcec", "#235a80", 0.16)
    v.tru(190, 660, 15, go("#20395c", "#0f1c33"), nham=0.35)
    for a, b in ((196, 226), (400, 424), (560, 585)):
        v.tru(a, b, 20, tien(BAC, 0.18, 0.82), 1.0, 0.25)
    # dây bạc xoắn quanh cán
    t = np.linspace(0, 1, 300)
    v.day_ong(np.stack([16.5 * np.sin(t * 22), 228 + 170 * t, 16.5 * np.cos(t * 22)], 1), 3.2, BAC[0], 1.0, 0.25, 8)
    # chuôi nhọn
    v.cham(doi(cong([(0, 120, 1), (17, 160), (25, 188), (15, 202), (0, 204)], 14)), day=11, vat=0.8, chat=BAC, z=2, khac=[(np.array([(0, 130), (0, 196)]), 2.5)])
    # mũi thương lá, gân giữa
    mui = doi(cong([(0, 700, 1), (30, 716), (50, 758), (44, 812), (22, 896), (0, 1010, 1)], 20))
    v.cham(mui, day=24, vat=0.62, chat=LAM, z=0, khac=[(np.array([(0, 730), (0, 920)]), 3.4)], sang=lambda X, Y, d, k: 1.3 * k, loi_mau=S("#d8fbff"))
    # hai lưỡi nguyệt hình sừng rồng, mép răng sóng
    for b in (1, -1):
        s = np.linspace(0, 1, 110)
        g = np.radians(200 - 175 * s)
        tam = np.stack([(92 + 34 * np.sin(np.pi * s)) - 0 * s + 62 * np.cos(np.radians(-88 + 176 * s)) - 40, 742 + 150 * np.sin(np.radians(-88 + 176 * s))], 1)
        rong = 40 * np.sin(np.pi * np.clip(s * 0.96 + 0.02, 0, 1)) ** 0.85 + 1
        rang = 7 * np.clip(np.sin(s * 34), 0, 1) ** 2 * np.sin(np.pi * s)
        L = bang(tam, (rong * 0.55, rong + rang))
        van = [(xoan(tam[k, 0] + 2, tam[k, 1], 11, 1.5, k * 0.1, 1), 2.6) for k in (30, 48, 64, 82)]
        L = L if b > 0 else lat(L)
        van = [(P if b > 0 else lat(P), r) for P, r in van]
        v.cham(L, day=12, vat=0.42, chat=XANH, z=4, khac=van, sau=2.6, ma=0.4 + 0.1 * b)
        # sống bạc phía trong
        sg = tam - np.stack([np.cos(np.radians(-88 + 176 * s)), np.sin(np.radians(-88 + 176 * s))], 1) * (rong * 0.45)[:, None]
        sg = sg if b > 0 else lat(sg)
        v.cham(bang(sg, 5 * np.sin(np.pi * np.clip(s, 0.03, 0.97)) + 1), day=7, vat=1, chat=BAC, z=11)
        # tay nối cong như râu rồng
        for y0, y1, x1 in ((662, 690, 84), (690, 742, 104)):
            c = cong([(8, y0), (36, (y0 + y1) / 2 - 12), (x1, y1)], 20)
            c = c if b > 0 else lat(c)
            v.cham(bang(c, np.linspace(15, 9, len(c))), tron_=11, day=9, chat=BAC, z=6)
        # sừng ôm ngọc
        c = cong([(14, 640), (44, 662), (50, 700), (30, 734), (40, 770, 1)], 18)
        c = c if b > 0 else lat(c)
        v.cham(bang(c, 11 * (1 - np.linspace(0, 1, len(c)) ** 2) + 1), tron_=10, day=13, chat=BAC, z=14, khac=[(c[10:60], 2)])
    v.ngoc(0, 700, 27, "#1f8fc0", z=16, sang=0.35)
    # đầu cán: vành mây
    v.cham(doi(cong([(0, 610), (24, 606), (46, 622), (50, 646), (32, 652), (22, 640), (16, 660), (0, 668)], 14)), day=17, vat=0.9, chat=BAC, z=8, khac=may(24, 630, 9) + [(lat(p), r) for p, r in may(24, 630, 9)], sau=2.4)
    v.tua(0, 612, 170, "#3f7fc0", (-0.35, -1), n=34, hat=5, z=22, r=2.4)


def nhuyen_kiem_thien(v):
    """Xích Lân Xà Kiếm: lưỡi uốn lượn như rắn, rãnh lửa giữa, vảy đỏ dọc mép"""
    DO = kim_mau("#c2452f", "#3b0c0a", 0.27)
    n = 220
    t = np.linspace(0, 1, n)
    truc = lambda t: 34 * np.sin(t * 2.35 * np.pi) * (0.35 + 0.75 * t)
    tam = np.stack([truc(t), 236 + 740 * t], 1)
    rong = 33 * (1 - 0.35 * t) * np.clip((1 - t) / 0.16, 0, 1) ** 0.75 + 0.3
    v.cham(bang(tam, rong), day=15, vat=0.62, chat=DO, z=0, khac=[(tam[6:182], 5.5)], sau=6, sang=lambda X, Y, d, k: 2.6 * k**1.5 * (0.6 + 0.5 * NH(np.stack([X / 18, Y / 18, X * 0], -1), 2)), loi_mau=S("#ff9a3c"))
    # vảy lửa ốp dọc hai mép
    T = np.gradient(tam, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.stack([T[:, 1], -T[:, 0]], 1)
    for b in (1, -1):
        for i, k in enumerate(range(8, 176, 13)):
            p = tam[k] + N[k] * b * rong[k] * 0.86
            c = 1 - 0.45 * k / n
            u, w = T[k], N[k] * b
            Q = cong([(0, -13), (13, 4), (19, 30, 1), (3, 18), (-6, 4), (0, -13)], 8)
            v.cham(np.array([p + (q[0] * w + q[1] * u) * c for q in Q]), day=9, vat=0.7, chat=kim_mau("#e08a3c", "#5a1a0c", 0.3), z=9, ma=0.3 + 0.07 * (i % 4))
    # chắn tay: cánh lửa
    for b in (1, -1):
        for x1, y1, x2, y2, r in ((70, 244, 104, 292, 13), (62, 226, 108, 236, 11), (48, 214, 82, 188, 9)):
            c = cong([(4, 226), (x1 * 0.6, (226 + y1) / 2 - 4), (x1, y1), (x2, y2, 1)], 16)
            v.cham(bang(c * [b, 1], r * (1 - np.linspace(0, 1, len(c)) ** 1.8) + 0.8), tron_=11, day=11, chat=VANG, z=5, khac=[(c[8:40] * [b, 1], 2.2)])
    v.cham(doi(cong([(0, 196), (20, 206), (28, 228), (18, 250), (0, 268, 1)], 14)), day=17, vat=0.9, chat=VANG, z=8, khac=[(xoan(12, 212, 7, 1.2, 1), 2), (xoan(-12, 212, 7, 1.2, 2, -1), 2)])
    v.ngoc(0, 230, 15, "#ff5a1f", z=22, sang=0.8)
    v.tru(44, 202, 14.5, quan_da("#3a2622", "#120a0a", 9), nham=0.6)
    v.tru(190, 206, 18, tien(VANG, 0.5), 1.0, 0.28)
    v.tru(30, 50, 18, tien(VANG, 0.5), 1.0, 0.28)
    v.cham(doi(cong([(0, -14, 1), (15, 6), (20, 22), (10, 36), (0, 38)], 12)), day=14, vat=0.9, chat=VANG, z=3, khac=[(xoan(0, 18, 9, 1.4), 2.2)])
    v.tua(0, -4, 120, "#d8402a", (0.8, -0.65), hat=8, r=2.4)
    return dict(beo=1.25)


def cam_hoang(v):
    """Ngô Đồng Cổ Cầm: thân gỗ sơn then nứt vân, bảy dây tơ, mười ba huy khảm trai"""
    c = cong([(0, 0, 1), (62, 2, 1), (74, 20), (76, 110), (84, 250), (92, 430), (84, 500), (72, 520), (74, 560), (96, 620), (98, 800), (90, 900), (70, 912), (66, 930), (76, 960), (70, 992, 1), (0, 1000)], 14)
    M = doi(c)
    a, b, s2 = S("#4a2414"), S("#94531f"), S("#1c0c06")

    def son(X, Y, d, c0):
        n = NH(np.stack([X / 22, Y / 260, X * 0], -1), 4)
        k = 0.5 + 0.5 * np.sin(n * 10 + X / 9)
        c = tron(a, b, np.clip(0.25 + 0.55 * k, 0, 1))
        # vân nứt ngang của đàn cổ
        q = NH(np.stack([X / 60, Y / 9, X * 0 + 3], -1), 3)
        c = tron(c, s2, 0.55 * muot(0.45, 0.62, q))
        return tron(c, S("#c98a46"), 0.7 * muot(16, 5, d))

    v.cham(M, song=lambda X, Y, d: 26 * np.sqrt(np.clip(1 - (X / 118) ** 2, 0, 1)) * np.minimum(1, d / 10), chat=(a, s2, 0.0, 0.42), mau=son, ma=0.2, cu=0.6)
    # nhạc sơn (cầu đàn), long ngân
    v.cham(np.array([(-74, 872), (74, 872), (72, 890), (-72, 890)]), day=12, vat=1.4, chat=(S("#3a1c10"), S("#140806"), 0, 0.4), z=22)
    v.cham(np.array([(-52, 14), (52, 14), (50, 28), (-50, 28)]), day=9, vat=1.2, chat=(S("#3a1c10"), S("#140806"), 0, 0.4), z=20)
    # khảm vàng đầu đàn
    v.cham(doi(cong([(0, 916), (26, 922), (44, 944), (30, 966), (0, 982)], 14)), day=7, vat=0.9, chat=VANG, z=25, khac=may(18, 948, 10) + [(lat(p), r) for p, r in may(18, 948, 10)], sau=2.6)
    for i in range(7):
        x0, x1 = -45 + 15 * i, -33 + 11 * i
        y = np.linspace(0, 1, 60)
        z = 36 + 26 * np.sqrt(1 - ((x0 + (x1 - x0) * y) / 118) ** 2) - 26 + 3
        v.day_ong(np.stack([x0 + (x1 - x0) * y, 886 - 866 * y, z], 1), 1.9 - 0.12 * i, S("#f3ead2"), 0.0, 0.35, 8, ma=0.66)
        # trục dây tơ xanh rủ nhẹ ở đầu đàn
        v.day_ong(np.array([(x0, 889, 34), (x0, 900, 30), (x0 * 1.02, 912, 27)]), 2.6, S("#4f8a5a"), 0, 0.6, 8, ma=0.75)
    for y in (90, 128, 168, 228, 290, 352, 440, 528, 590, 652, 712, 752, 790):
        r = 6.5 if y != 440 else 9
        p = np.stack([-66 + r * np.cos(np.linspace(0, TAU, 24)), y + r * np.sin(np.linspace(0, TAU, 24))], 1)
        v.cham(p, day=4, vat=1.2, chat=(S("#efe6cf"), S("#7a6a4a"), 0.1, 0.25), z=20, cu=0.2)
    v.tua(60, 8, 120, "#3f9a64", (0.5, -1), hat=4, z=12)
    return dict(goc=-42, beo=1.18)


def hoan_thien(v):
    """Thanh Linh Ngọc Hoàn: đôi vòng phỉ thúy chạm lông chim loan, khâu vàng, mép ngoài mài bén"""
    NGOC = (S("#3f9b6b"), S("#123f2c"), 0.0, 0.16)

    def vong(cx, cy, R, z, lech):
        a = np.linspace(0, TAU, 200)
        ngoai = np.stack([cx + R * np.cos(a), cy + R * np.sin(a)], 1)
        trong = np.stack([cx + R * 0.60 * np.cos(a), cy + R * 0.60 * np.sin(a)], 1)

        def ngoc(X, Y, d, c0):
            n = NH(np.stack([X / 42, Y / 42, X * 0 + z], -1), 5)
            c = tron(S("#2f8a5c"), S("#8fd6a8"), muot(-0.3, 0.6, n))
            c = tron(c, S("#e6f7e6"), 0.65 * muot(0.45, 0.8, n))
            return tron(c, S("#d9f5dc"), 0.65 * muot(9, 2, d))

        van = []
        for i in range(12):
            g = TAU * i / 12 + lech
            p = np.array([cx + R * 0.80 * np.cos(g), cy + R * 0.80 * np.sin(g)])
            u = np.array([-np.sin(g), np.cos(g)])
            w = np.array([np.cos(g), np.sin(g)])
            for k in (-1, 0, 1):
                q = np.linspace(0, 1, 16)[:, None]
                van.append((p + u * (q * 52 - 22) + w * (k * 14 * np.sin(q * 2.2) + 4 * k), 2.6))
        v.cham([ngoai], lo=[trong], tron_=30, day=24, chat=NGOC, mau=ngoc, z=z, noi=van, sau=2.6, sang=lambda X, Y, d, k: 0.05 + 0 * X, ma=0.3 + 0.2 * (z > 5), cu=0.5)
        # lông vũ vàng ốp ba góc, vuốt theo chiều xoay
        for i in range(4):
            g = TAU * i / 4 + lech + 0.3
            for j, (dai, r0) in enumerate(((0.74, 1.0), (0.58, 0.88), (0.42, 0.76))):
                s = np.linspace(0, 1, 40)
                gg = g + dai * s
                rr = R * (r0 * 0.92 + (0.06 + 0.10 * (j == 0) + 0.04 * (j == 1)) * s**1.8)
                c = np.stack([cx + rr * np.cos(gg), cy + rr * np.sin(gg)], 1)
                v.cham(bang(c, 15 * np.sin(np.pi * np.clip(0.18 + 0.82 * s, 0, 1)) ** 0.8 + 0.5), day=9, vat=0.8, chat=VANG, z=z + 19 + 3 * (2 - j), khac=[(c[3:32], 1.8)])
            v.ngoc(cx + R * 0.84 * np.cos(g), cy + R * 0.84 * np.sin(g), 13, "#e8c66a", z=z + 27, sang=0.2)

    vong(-105, -95, 205, 0, 0.2)
    vong(105, 95, 205, 40, 0.9)
    v.tua(-105, -300, 90, "#3f9a64", (-0.2, -1), hat=3, z=18)
    return dict(goc=0, nghieng=14)


def phat_tran_dia(v):
    """Thanh Ti Vân Phất: cán ngọc khắc phù, đầu bạc chạm mây, chùm tơ trắng bay theo gió"""

    def ngoc(u, g):
        n = NH(np.stack([u * 7, np.cos(g) * 1.2, np.sin(g) * 1.2], -1), 4)
        c = tron(S("#4fa58c"), S("#c2ecd9"), muot(-0.35, 0.6, n))
        dot = sum(np.exp(-(((u - q) / 0.008) ** 2)) for q in (0.2, 0.4, 0.6, 0.8))
        return tron(c, S("#1d5a4a"), np.clip(0.8 * dot, 0, 1)), 2.4 * dot

    v.tru(20, 470, lambda u: 12 + 2.5 * np.cos(u * TAU * 5) * 0.4, ngoc, nham=0.18)
    v.tru(0, 26, lambda u: 18 - 6 * u, tien(BAC, 0.5), 1.0, 0.25)
    v.cham(doi(cong([(0, -26, 1), (12, -10), (16, 2), (0, 8)], 10)), day=10, vat=0.9, chat=BAC, z=2)
    v.tru(462, 486, 18, tien(BAC, 0.5), 1.0, 0.24)
    c = cong([(0, 478), (22, 474), (50, 492), (58, 522), (40, 540), (26, 524), (22, 548), (0, 562)], 16)
    k = may(26, 506, 11)
    v.cham(doi(c), day=22, vat=0.95, chat=BAC, z=4, khac=k + [(lat(p), r) for p, r in k], sau=3)
    v.ngoc(0, 520, 15, "#46b89a", z=24, sang=0.3)
    # chùm tơ: nhiều lọn, mỗi lọn nhiều sợi, cùng ngả theo gió
    h = np.random.default_rng(5)
    for i in range(34):
        q = (i + 0.5) / 34 * 2 - 1
        q = q * 0.9 + 0.1 * h.uniform(-1, 1)
        dai = 470 * (1 - 0.22 * abs(q)) * h.uniform(0.86, 1.06)
        z0 = 16 * np.sqrt(max(0, 1 - q * q)) * h.uniform(-0.2, 1)
        for j in range(9):
            t = np.linspace(0, 1, 40)
            e = h.uniform(-1, 1)
            goc = np.radians(-34 * q - 4) * (1 - 0.3 * t) + np.radians(66) * t**1.7 * (1 + 0.25 * q)
            l = dai * h.uniform(0.9, 1.03)
            x = np.cumsum(np.sin(-goc)) * l / 40 * 1.0 + q * 20 + e * 6 * np.sin(np.pi * np.clip(t * 1.05, 0, 1))
            y = 546 + np.cumsum(np.cos(goc)) * l / 40
            mau = tron(S("#8fb3b8"), S("#ffffff"), np.clip(h.uniform(0.5, 1.2) + 0.1 * np.sin(t * 9 + i), 0, 1))
            v.day_ong(np.stack([x, y, z0 + e * 3 + 26 * np.sin(np.pi * t) * (0.4 + 0.6 * z0 / 16)], 1), 2.6 * (1 - 0.75 * t**2) + 0.3, mau, 0.0, 0.5, 6, ma=(0.2 + 0.09 * i) % 1, mong=0.25)
    v.tua(0, 6, 100, "#5fc0a4", (0.8, -0.7), hat=9, r=2.4)
    return dict(beo=1.3)


MON = {f.__name__: f for f in (loan_dao_dia, kich_linh, nhuyen_kiem_thien, cam_hoang, hoan_thien, phat_tran_dia)}

if __name__ == "__main__":
    ra = sys.argv[1]
    os.makedirs(ra, exist_ok=True)
    for ten in sys.argv[2:] or MON:
        v = Vat()
        kw = MON[ten](v) or {}
        print(ten, v.luu(f"{ra}/{ten}.npz", **kw), flush=True)
