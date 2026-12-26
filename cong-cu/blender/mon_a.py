# Bốn mươi binh khí đợt A của T87: song kiếm, trọng kiếm, phủ, liêm, côn, trảo, nỏ, phiến. Mỗi dạng một hàm, hình đổi theo cấp.
from trang_tri import *


def song_kiem(v, cap, el):
    b = Bo(cap, el)
    kieu = ("thang", "thang", "la", "song", "tinh")[cap]
    for i, (g, dx, dz) in enumerate(((19, 78, 0), (-19, -78, 46))):
        m = v.dau()
        luoi(v, b, 244, 930, (27, 28, 34, 34, 34)[cap], kieu, day=13, vat=0.62, ma=0.2 + 0.4 * i)
        if cap == 0:
            v.cham(np.array([(-44, 218), (44, 218), (38, 238), (-38, 238)]), day=11, vat=0.9, chat=b.vien, z=5)
        else:
            chan(v, b, 228, (0, 56, 62, 66, 66)[cap])
        can_cam(v, b, 92, 200, 14, tua=i == 0, vong=6, dai=80)
        if cap == 4:
            dai_khi(v, b, 262, 860, 36, 2.6, lech=i * 2)
        v.nhom(m, g, dx, 0, dz)
    if cap == 4:
        manh_bay(v, b, [(0, 960, 20, 0), (-40, 420, 15, 40), (52, 360, 13, -30)])
    return dict(beo=1.1)


def trong_kiem(v, cap, el):
    b = Bo(cap, el)
    w = (74, 72, 84, 86, 92)[cap]
    n = 200
    t = np.linspace(0, 1, n)
    if cap == 0:  # phiến đá đen mài thô
        P = cong([(-60, 258), (-74, 420), (-66, 640), (-76, 860), (-30, 930, 1), (34, 958, 1), (72, 880), (66, 690), (76, 480), (62, 258)], 14)
        da = (S("#6e675e"), S("#1c1916"), 0.0, 0.7)
        v.cham(P, day=26, vat=0.75, chat=da, khac=[(cong([(-20, 300), (-8, 420), (-26, 520), (4, 640)], 10), 3), (cong([(30, 700), (18, 780), (34, 850)], 10), 3)], cu=2.2, mau=lambda X, Y, d, c: tron(c, S("#b0a48f"), 0.7 * muot(9, 3, d)))
        for y in (300, 330):
            v.cham(np.array([(-72, y), (72, y), (72, y + 12), (-72, y + 12)]), day=8, vat=1, chat=b.vien, z=22)
    else:
        kieu = {1: "thang", 2: "bac", 3: "la", 4: "tinh"}[cap]
        tam, rong = luoi(v, b, 258, 960, w, kieu, day=22, vat=0.42, ranh=cap != 3)
        if cap == 1:  # sống dày ba lớp, sương bám mép
            v.cham(bang(tam[8:150], rong[8:150] * 0.42), day=9, vat=0.8, chat=b.luoi, z=20, khac=[(tam[20:130], 4)])
        if cap == 3:  # bảy lỗ khoen đồng dọc sống
            for i in range(7):
                y = 320 + i * 74
                v.cham([np.stack([19 * np.cos(np.linspace(0, TAU, 40)), y + 19 * np.sin(np.linspace(0, TAU, 40))], 1)], day=9, vat=1, chat=b.vien, z=19)
                v.ngoc(0, y, 11, b.ngoc, z=26, sang=0.6)
        if cap == 4:  # khuyết một góc lưỡi, vân vàng nổi
            v.cham(bang(tam[4:140], rong[4:140] * 0.5), day=9, vat=0.9, chat=b.vien, z=20, khac=[(xoan(0, 330 + 90 * i, 26, 1.8, i, 1 if i % 2 else -1), 4) for i in range(5)], sau=4, sang=b.khe(), loi_mau=b.sang)
            dai_khi(v, b, 300, 900, 104, 2.0, day=5)
            manh_bay(v, b, [(118, 700, 30, -25), (96, 830, 20, 20), (-118, 560, 22, 30)])
    chan(v, b, 232, (92, 96, 98, 104, 104)[cap])
    can_cam(v, b, 60, 204, 18, vong=8)
    return dict(beo=1.12)


def nua_riu(b, y, r, cao, mop=0.32, s=1, kieu=0):
    """Một bản lưỡi rìu xòe về một bên"""
    g = np.radians(np.linspace(-cao, cao, 60))
    ngoai = np.stack([r * np.cos(g) * (1.0 + 0.04 * kieu * np.cos(g * 9)), y + r * np.sin(g) * 1.12], 1)
    tren = cong([ngoai[-1], (r * 0.42, y + r * mop * 0.95), (14, y + r * mop * 0.8)], 14)
    duoi = cong([(14, y - r * mop * 0.8), (r * 0.42, y - r * mop * 0.95), ngoai[0]], 14)
    return np.vstack([ngoai, tren, duoi]) * [s, 1]


def phu(v, cap, el):
    b = Bo(cap, el)
    y = 760
    can_dai(v, b, 250, 870, 17, (300, 660) if cap else (640,))
    r = (190, 215, 200, 210, 215)[cap]
    ben = (1,) if cap in (0, 1) else (1, -1)
    for s in ben:
        P = nua_riu(b, y, r, (44, 56, 60, 58, 62)[cap], (0.42, 0.45, 0.32, 0.30, 0.34)[cap], s, (0, 0, 0, 1, 1)[cap])
        lo = []
        if cap == 3:  # rỗng gió
            lo = [cong([(70, y + 24), (118, y + 44), (140, y + 14), (96, y + 8), (70, y + 24)], 10) * [s, 1], cong([(70, y - 24), (118, y - 44), (140, y - 14), (96, y - 8), (70, y - 24)], 10) * [s, 1]]
        kh = [(np.stack([(r * 0.78) * np.cos(np.radians(np.linspace(-42, 42, 40))) * s, y + r * 0.86 * np.sin(np.radians(np.linspace(-42, 42, 40)))], 1), 3.4)]
        if cap in (1, 2, 4):
            kh += [(xoan(s * r * 0.46, y + 22, 20, 1.6, 0.5, s), 3.2), (xoan(s * r * 0.46, y - 24, 20, 1.6, 2.6, -s), 3.2)]
        v.cham(P, lo=lo, day=20, vat=0.42, chat=b.luoi, khac=kh, sau=3.6, mau=mau_ria(b, 20), sang=b.khe(), loi_mau=b.sang, z=2)
    if cap in (0, 1):  # búa đối trọng phía sau
        v.cham(np.array([(-12, y - 34), (-62, y - 44), (-74, y - 20), (-74, y + 20), (-62, y + 44), (-12, y + 34)]), day=20, vat=0.8, chat=b.vien, z=3, khac=[(np.array([(-52, y - 36), (-52, y + 36)]), 3)])
    v.cham(doi(cong([(0, y - 66), (24, y - 58), (32, y), (24, y + 58), (0, y + 66)], 12)), day=24, vat=0.9, chat=b.vien, z=8, khac=[(np.array([(-24, y + 40), (24, y + 40)]), 3), (np.array([(-24, y - 40), (24, y - 40)]), 3)])
    if cap:
        v.ngoc(0, y, 20, b.ngoc, z=28, sang=0.12 * cap)
    if cap >= 2:  # mũi nhọn trên đầu
        luoi(v, b, 820, 960, 22, "la", day=14, vat=0.7, ranh=False, van=False)
    else:
        v.cham(doi(cong([(0, 858), (20, 862), (22, 884), (0, 900)], 8)), day=14, vat=0.9, chat=b.vien, z=2)
    if cap == 4:
        dai_khi(v, b, 380, 700, 34, 2.4)
        manh_bay(v, b, [(150, 930, 24, -40), (-150, 930, 24, 40), (-60, 1000, 16, 0)])
    can_cam(v, b, 210, 290, 18, vong=5, dai=100)
    return dict(beo=1.0)


def liem(v, cap, el):
    b = Bo(cap, el)
    cg = (0, 26, 0, 14, 34)[cap]
    truc = (lambda y: cg * np.sin((y - 100) / 800 * TAU * 0.8)) if cg else None
    if cap == 4:  # rễ cổ thụ quấn
        v.tru(120, 880, 17, go("#6a4a30", "#241408", 2.0), nham=0.6, truc=truc)
        for q in (0, 2.1, 4.2):
            t = np.linspace(0, 1, 200)
            yy = 160 + 700 * t
            v.day_ong(np.stack([truc(yy) + 19 * np.sin(t * 17 + q), yy, 19 * np.cos(t * 17 + q)], 1), 6 - 2 * t, S("#7a5a38"), 0, 0.7, 9)
    else:
        v.tru(120, 880, 16, go(*b.go), nham=0.45, truc=truc)
        for a in (170, 520, 800):
            v.tru(a - 12, a + 12, 21, tien(b.vien, 0.2, 0.8), 1.0, 0.28, x=float(truc(a)) if truc else 0)
    # lưỡi hái vòng từ đầu cán sang phải rồi trút xuống
    t = np.linspace(0, 1, 160)
    R = (250, 262, 268, 285, 285)[cap]
    g = np.radians(118 - 138 * t)
    tam = np.stack([18 + R * 0.55 + R * np.cos(g) * 0.98, 700 + R * 0.86 * np.sin(g)], 1)
    tam = tam + np.array([(float(truc(860)) if truc else 0) - 14, 852]) - tam[0]
    rong = (58 + 14 * (cap > 1)) * np.clip(1 - t, 0, 1) ** 0.62 * (0.75 + 0.35 * np.sin(np.pi * np.clip(t * 1.3, 0, 1))) + 0.4
    tr = rong * 0.5
    ng = rong * 0.62
    if cap == 2:
        tr = tr + 10 * np.clip(np.sin(t * 40), 0, 1) * (1 - t)
    L = bang(tam, (ng, tr))
    N = np.gradient(tam, axis=0)
    N = np.stack([N[:, 1], -N[:, 0]], 1) / np.linalg.norm(N, axis=1, keepdims=True)
    kh = [(tam[8:128] + N[8:128] * -3, 4)]
    if cap >= 1:
        kh += [(xoan(tam[k, 0] - N[k, 0] * 14, tam[k, 1] - N[k, 1] * 14, 12, 1.5, k * 0.05, 1), 2.8) for k in (24, 46, 68, 90)]
    v.cham(L, day=15, vat=0.45, chat=b.luoi, z=4, khac=kh, mau=mau_ria(b, 11), sang=b.khe(), loi_mau=b.sang)
    if cap in (3, 4):  # sống lưỡi có ngạnh lông vũ
        for k in range(14, 100, 15):
            p, u = tam[k] - N[k] * ng[k] * 0.8, (tam[k + 1] - tam[k]) / np.linalg.norm(tam[k + 1] - tam[k])
            q = cong([(0, 0), (26, 10), (54, 34, 1), (30, 26), (4, 20), (0, 0)], 8) * (1 - 0.4 * k / 100)
            v.cham(np.array([p - u * a[0] * 0.8 - N[k] * a[1] for a in q]), day=9, vat=0.8, chat=b.vien, z=2)
    if cap == 2:  # khuyên sắt treo trên lưng lưỡi
        for k in (30, 52, 74):
            c = tam[k] - N[k] * (ng[k] + 12)
            a = np.linspace(0, TAU, 40)
            v.day_ong(np.stack([c[0] + 15 * np.cos(a), c[1] + 15 * np.sin(a), 0 * a + 6], 1), 4, b.vien[0], 1, 0.3, 10)
    x0 = float(truc(860)) if truc else 0
    m = v.dau()
    khau_may(v, b, 860, 1.05, z=10)
    if cap:
        v.ngoc(0, 858, 17, b.ngoc, z=28, sang=0.12 * cap)
    v.nhom(m, 0, x0)
    m = v.dau()
    mui_chuoi(v, b, 118, 20)
    v.nhom(m, 0, float(truc(118)) if truc else 0)
    if cap >= 1:
        v.tua(x0 - 16, 830, 120, b.vai, (0.62, -0.78), hat=cap, r=2.4, n=26)
    if cap == 4:
        manh_bay(v, b, [(260, 560, 22, 60), (330, 660, 26, 100), (120, 1000, 18, 0)])
    return dict(goc=-38)


def con(v, cap, el):
    b = Bo(cap, el)
    y0, y1, r = 130, 890, (24, 27, 25, 26, 27)[cap]
    if cap == 1:  # đốt trúc
        a, c = S("#6da04c"), S("#2c5220")

        def truc(u, g):
            q = np.abs(((u * 6 + 0.5) % 1) - 0.5)
            dot = np.exp(-((q / 0.045) ** 2))
            n = NH(np.stack([u * 30, np.cos(g) * 2, np.sin(g) * 2], -1), 3)
            return tron(tron(a, S("#b8d080"), np.clip(0.4 + 0.6 * n, 0, 1)), c, 0.85 * dot), 5 * dot

        v.tru(y0, y1, r, truc, nham=0.3)
    else:
        v.tru(y0, y1, r, tien(b.phu if cap else (S("#7c8087"), S("#2c3036"), 1.0, 0.4)) if cap in (0, 4) else go(*b.go), 1.0 if cap in (0, 4) else 0.0, 0.34)
    if cap in (2, 3, 4):  # vân sóng, vân lửa quấn từ đầu tới cuối
        for q in (0, np.pi):
            t = np.linspace(0, 1, 260)
            v.day_ong(np.stack([(r + 1) * np.sin(t * 19 + q), 250 + 520 * t, (r + 1) * np.cos(t * 19 + q)], 1), 5.5, b.vien[0] if q else b.phu[0], 1, 0.28, 8)
    for s, yy in ((1, y1), (-1, y0)):
        m = v.dau()
        if cap <= 1:
            v.tru(-70, 0, r * 1.22, tien(b.vien, 0.1, 0.5, 0.9), 1.0, 0.3)
            v.cham(doi(cong([(0, -8), (r * 1.2, -6), (r * 1.1, 14), (0, 24)], 10)), day=r, vat=0.9, chat=b.vien)
        else:
            v.tru(-110, 0, r * 1.3, tien(b.vien, 0.08, 0.3, 0.92), 1.0, 0.26)
            canh(v, b, -20, 52, 74, 2, z=8)
            v.cham(doi(cong([(0, -40), (34, -26), (44, 8), (28, 44), (0, 78, 1)], 14)), day=30, vat=0.8, chat=b.luoi, z=4, khac=[(xoan(16, 4, 12, 1.5, 0.5), 3), (xoan(-16, 4, 12, 1.5, 2.6, -1), 3)], sang=b.khe(), loi_mau=b.sang, mau=mau_ria(b, 8))
            v.ngoc(0, 4, 17, b.ngoc, z=30, sang=0.18 * cap)
        v.nhom(m, 0 if s > 0 else 180, 0, yy)
    v.tru(440, 580, r * 1.1, quan_da(*b.da, 7), nham=0.62)
    if cap == 4:
        dai_khi(v, b, 260, 780, 52, 3.4, day=5)
        manh_bay(v, b, [(86, 900, 20, -30), (-86, 840, 16, 30), (84, 200, 16, 30), (-80, 130, 20, -30)])
    return dict(beo=1.25)


def trao(v, cap, el):
    b = Bo(cap, el)
    # bao cổ tay bằng da, giáp mu bàn tay xếp lớp, năm vuốt
    P = cong([(-88, 120), (-104, 240), (-98, 390), (-112, 470), (0, 500), (112, 470), (98, 390), (104, 240), (88, 120), (0, 104), (-88, 120)], 14)
    da = lambda X, Y, d, c: tron(S(b.da[0]), S(b.da[1]), np.clip(0.35 + 0.7 * NH(np.stack([X / 22, Y / 22, 0 * X], -1), 4), 0, 1))
    v.cham(P, song=lambda X, Y, d: 46 * np.sqrt(np.clip(1 - (X / 122) ** 2, 0, 1)) * np.minimum(1, d / 12), chat=(S(b.da[0]), S(b.da[1]), 0.0, 0.65), mau=da, khac=[(np.array([(-80, 150), (80, 150)]), 4)], ma=0.12)
    for y in (170, 240):  # đai
        v.cham(cong([(-108, y - 14), (0, y - 26), (108, y - 14), (108, y + 14), (0, y + 4), (-108, y + 14), (-108, y - 14)], 12), day=9, vat=0.9, chat=b.vien, z=40, song=None)
        v.ngoc(0, y - 10, 9, b.ngoc if cap else "#8a8f96", z=50)
    for i, (y, w) in enumerate(((330, 96), (392, 104), (452, 108))):  # phiến giáp
        Q = cong([(-w, y - 26), (-w * 0.5, y - 44), (0, y - 52, 1), (w * 0.5, y - 44), (w, y - 26), (w * 0.94, y + 30), (0, y + 44), (-w * 0.94, y + 30), (-w, y - 26)], 12)
        kh = [(xoan(s * w * 0.5, y - 4, 17, 1.5, 0.5 if s > 0 else 2.6, s), 3) for s in (1, -1)] if cap else []
        v.cham(Q, day=13, vat=0.8, chat=b.luoi if cap else b.vien, z=40 + 4 * i, khac=kh, mau=mau_ria(b, 8), sang=b.khe(), loi_mau=b.sang)
    v.ngoc(0, 396, 20, b.ngoc if cap else "#7a8088", z=62, sang=0.12 * cap)
    dai = (300, 350, 330, 370, 390)[cap]
    for i in range(5):
        k = i - 2
        t = np.linspace(0, 1, 90)
        x0, g0 = k * 45, -k * 7.5
        cg = (0.0, 0.30, 0.18, 0.34, 0.26)[cap] * dai
        L = dai * (1 - 0.07 * k * k) * (0.72 if i == 0 else 1)
        a = np.radians(g0)
        tam = np.stack([x0 - np.sin(a) * L * t + cg * t**2 * 0.55 * (1 if k >= 0 else 0.75), 470 - 8 * k * k + np.cos(a) * L * t], 1)
        rong = (21 + 3 * (cap > 1)) * (1 - t**1.6) ** 0.8 + 0.4
        if cap == 2:
            rong = rong + 5 * np.clip(np.sin(t * 30), 0, 1) * (1 - t)
        v.cham(bang(tam, rong), day=17, vat=0.75, chat=b.luoi, z=34 - 3 * abs(k), khac=[(tam[10:62], 3.4)], mau=mau_ria(b, 6), sang=b.khe(), loi_mau=b.sang, ma=0.2 + 0.13 * i)
        v.cham(np.stack([x0 + 25 * np.cos(np.linspace(0, TAU, 30)), 486 - 8 * k * k + 21 * np.sin(np.linspace(0, TAU, 30))], 1), day=14, vat=0.8, chat=b.vien, z=44)
    if cap == 4:
        manh_bay(v, b, [(150, 560, 20, -20), (-150, 520, 20, 20), (-130, 700, 15, 0)], z=40)
    return dict(nghieng=20)


def no(v, cap, el):
    b = Bo(cap, el)
    # thân nỏ
    P = doi(cong([(0, 60), (30, 66), (38, 130), (26, 220), (34, 320), (44, 430), (42, 640), (30, 760), (0, 770)], 14))
    g1, g2 = S(b.go[0]), S(b.go[1])

    def van(X, Y, d, c):
        n = NH(np.stack([X / 16, Y / 150, 0 * X], -1), 4)
        return tron(tron(g1, g2, np.clip(0.35 + 0.6 * np.sin(n * 9 + X / 7), 0, 1)), g1 * 1.5, 0.5 * muot(9, 3, d))

    thep = cap in (3, 4)
    v.cham(P, day=30, vat=0.8, chat=b.luoi if thep else (g1, g2, 0, 0.45), mau=None if thep else van, khac=[(np.array([(0, 330), (0, 740)]), 9)], ma=0.15)
    # hộp tên
    v.cham(np.array([(-30, 400), (30, 400), (30, 590), (-30, 590)]), day=22, vat=0.9, chat=b.vien, z=22, khac=[(np.array([(-20, y), (20, y)]), 3) for y in (430, 465, 500, 535, 565)])
    for y in (200, 330, 660):
        v.cham(doi(cong([(0, y - 16), (44, y - 14), (48, y), (44, y + 14), (0, y + 16)], 8)), day=14, vat=0.9, chat=b.vien, z=20)
    v.ngoc(0, 620, 15, b.ngoc if cap else "#7f858c", z=40, sang=0.14 * cap)
    # cánh nỏ
    dai, cg = (250, 260, 275, 270, 285)[cap], (60, 80, 110, 70, 120)[cap]
    dau = []
    for s in (1, -1):
        t = np.linspace(0, 1, 110)
        x = 26 + (dai - 26) * t
        y = 690 + (34 if cap in (1, 2, 4) else 12) * np.sin(np.pi * t) - cg * t**2 + (46 * np.clip((t - 0.8) / 0.2, 0, 1) ** 2 if cap >= 1 else 0)
        tam = np.stack([s * x, y], 1)
        rong = (24 + 3 * cap) * (1 - 0.62 * t) + (5 * np.clip(np.sin(t * 28), 0, 1) if cap == 2 else 0)
        kh = [(tam[8:88], 3.6)] + ([(xoan(tam[k, 0], tam[k, 1], 11, 1.4, 0.5, s), 2.6) for k in (26, 48)] if cap >= 2 else [])
        go_ = cap == 0
        v.cham(bang(tam, rong), day=18, vat=0.8, chat=(g1, g2, 0, 0.45) if go_ else b.luoi, z=8, khac=kh, mau=van if go_ else mau_ria(b, 7), sang=b.khe(), loi_mau=b.sang, ma=0.5)
        dau.append((s * (x[-1] - 6), y[-1]))
        v.cham(np.stack([dau[-1][0] + 13 * np.cos(np.linspace(0, TAU, 24)), dau[-1][1] + 13 * np.sin(np.linspace(0, TAU, 24))], 1), day=13, vat=1, chat=b.vien, z=10)
        if cap == 4:
            for k in (30, 52, 74):
                q = cong([(0, 0), (12, 40), (4, 92, 1), (-12, 40), (0, 0)], 8) * (1 - k / 160)
                v.cham(q * [s, 1] + tam[k], day=10, vat=0.8, chat=b.luoi, z=4, sang=lambda X, Y, d, k: 0.15 + 0 * X)
    (xa, ya), (xb, yb) = dau
    v.day_ong(np.array([(xa, ya, 22), (xa * 0.5, (ya + 392) / 2, 31), (0, 392, 40), (xb * 0.5, (yb + 392) / 2, 31), (xb, yb, 22)]), 3.6, S("#efe6d0") if cap < 4 else b.sang, 0, 0.5, 8, sang=0.0 if cap < 4 else 1.0)
    # tên đã lên dây
    for x in ((0,) if cap in (0, 3) else (-17, 0, 17)):
        v.day_ong(np.array([(x, 400, 46), (x, 820, 46)]), 4, S("#caa46a"), 0, 0.5, 8)
        v.cham(np.array([(x, 890), (x + 13, 838), (x + 5, 820), (x - 5, 820), (x - 13, 838)], float), day=10, vat=0.9, chat=b.luoi, z=40, mau=mau_ria(b, 5))
        for s in (1, -1):
            v.cham(np.array([(x + s * 3, 410), (x + s * 13, 400), (x + s * 13, 446), (x + s * 3, 462)], float), day=4, vat=1, chat=(S(b.vai), S(b.vai) * 0.3, 0, 0.8), z=44)
    # lẫy và báng
    v.day_ong(np.array([(30, 250, 10), (74, 236, 10), (84, 180, 10), (40, 160, 10)]), 6, b.vien[0], 1, 0.3, 10)
    if cap >= 1:
        v.tua(0, 52, 90, b.vai, (-0.7, -0.7), hat=cap, r=2.4)
    if cap == 4:
        manh_bay(v, b, [(120, 860, 24, -30), (-120, 860, 24, 30)], z=30)
    return dict(goc=45)


def phien(v, cap, el):
    b = Bo(cap, el)
    n = (12, 9, 13, 11, 18)[cap]
    a0, a1 = -62, 62
    R = 640
    for i in range(n):
        g = np.radians(a0 + (a1 - a0) * (i + 0.5) / n)
        dg = np.radians((a1 - a0) / n) * 0.56
        u, w = np.array([np.sin(g), np.cos(g)]), np.array([np.cos(g), -np.sin(g)])
        dat = lambda P: np.array([p[1] * u + p[0] * w for p in P])
        z = 3.0 * i
        if cap == 3:  # lông tuyết: mỗi nan một chiếc lông
            q = np.linspace(0, 1, 60)
            tam = np.stack([0 * q, 210 + (R - 190) * q], 1)
            rg = 62 * np.sin(np.pi * np.clip(0.12 + 0.80 * q, 0, 1)) ** 0.7 * (1 - q**7)
            kh = [(dat([(0, 215), (0, R - 40)]), 4)] + [(dat([(0, y), (s * 52, y + 44)]), 1.8) for y in range(270, 600, 26) for s in (1, -1)]
            v.cham(dat(bang(tam, rg)), day=9, vat=0.5, chat=(S("#e6f2f6"), S("#6c9ab4"), 0.0, 0.6), z=z, khac=kh, sau=2.2, mau=lambda X, Y, d, c: tron(c, S("#8cc8e4"), 0.8 * muot(470, 640, np.hypot(X, Y))), ma=(0.13 * i) % 1)
        elif cap == 1:  # phiến thép đỏ
            v.cham(dat([(-20, 150), (-R * np.sin(dg), R * 0.93), (0, R), (R * np.sin(dg), R * 0.93), (20, 150)]), day=9, vat=0.5, chat=b.phu, z=z, khac=[(dat([(0, 220), (0, R - 70)]), 4), (dat([(-30, R - 92), (30, R - 92)]), 3.4)], mau=mau_ria(b, 8), ma=(0.13 * i) % 1)
        else:  # lụa hoặc ngọc gấp nếp
            vai = S(HE[el][0]) * (1.15 if i % 2 else 0.72)
            ngoc = cap == 4
            tinh = S(HE[el][5])

            def lua(X, Y, d, c, vai=vai):
                rr = np.hypot(X, Y)
                gg = np.arctan2(X, Y)
                nn = NH(np.stack([X / 60, Y / 60, 0 * X], -1), 4)
                c = (tinh * (0.75 if i % 2 else 0.55) if ngoc else vai) * (1 + 0.2 * nn)[..., None]
                # sóng, mây vẽ trên mặt quạt
                song = np.sin(rr / 11 + 2.4 * np.sin(gg * 8) + 0.5 * nn)
                c = tron(c, S("#f4efdc"), 0.55 * muot(0.72, 0.95, song) * muot(330, 380, rr) * muot(590, 545, rr))
                return tron(c, b.vien[0], muot(R * 0.945, R * 0.955, rr) * 0.95 + 0.9 * muot(342, 338, rr) * muot(322, 326, rr))

            v.cham(dat([(-310 * np.sin(dg), 310), (-R * np.sin(dg), R * np.cos(dg)), (R * np.sin(dg), R * np.cos(dg)), (310 * np.sin(dg), 310)]), song=lambda X, Y, d: 6 + 7 * np.clip((X * w[0] + Y * w[1]) / 40, -1, 1) * (1 if i % 2 else -1), chat=(vai, vai * 0.3, 0.2 if ngoc else 0.0, 0.2 if ngoc else 0.7), mau=lua, z=z, ma=0.3 + 0.2 * (i % 2), sang=(lambda X, Y, d, k: 0.10 + 0 * X) if ngoc else None)
        # nan
        v.cham(dat([(-11, 20), (-9, 330), (-5, R * 0.9 if cap != 3 else 260), (5, R * 0.9 if cap != 3 else 260), (9, 330), (11, 20)]), day=8, vat=0.9, chat=b.vien if cap in (1, 3, 4) else (S("#b08a54"), S("#4a2f18"), 0, 0.5), z=z + 9, khac=[(dat([(0, 60), (0, 280)]), 2.4)], ma=(0.21 * i + 0.4) % 1)
        if cap == 2 and i % 2 == 0:
            p = dat([(0, 470)])[0]
            v.ngoc(p[0], p[1], 13, b.ngoc, z=z + 14)
    # hai nan cái
    for s in (a0 - 1, a1 + 1):
        g = np.radians(s)
        u, w = np.array([np.sin(g), np.cos(g)]), np.array([np.cos(g), -np.sin(g)])
        dat = lambda P: np.array([p[1] * u + p[0] * w for p in P])
        v.cham(dat(cong([(-15, 0), (-17, 300), (-12, 620), (0, 668, 1), (12, 620), (17, 300), (15, 0)], 12)), day=13, vat=0.9, chat=b.vien, z=30 if s < 0 else 60, khac=[(dat(xoan(0, y, 9, 1.4)), 2.2) for y in range(120, 600, 70)])
    v.ngoc(0, 12, 26, b.ngoc if cap else "#8a6a40", z=62, sang=0.12 * cap)
    v.tua(0, -14, 130, b.vai, (0.0, -1), hat=cap, r=2.8, n=28)
    if cap == 4:
        manh_bay(v, b, [(-250, 640, 26, 30), (0, 730, 24, 0), (250, 640, 26, -30)], z=70)
    return dict(goc=-45, nghieng=10)


DANG_A = [song_kiem, trong_kiem, phu, liem, con, trao, no, phien]
