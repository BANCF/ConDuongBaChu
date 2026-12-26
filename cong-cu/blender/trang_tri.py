# Phần ghép dùng chung cho mọi binh khí: bảng màu theo hệ, chất theo cấp, lưỡi, chắn tay, chuôi, cánh, sừng, tinh thể bay, dải khí.
from binh_khi import *

# hệ: kim loại, kẽ tối, ngọc, vải, ánh sáng, tinh thể
HE = {
    "kim": ("#e0b04a", "#5a3312", "#ffb52e", "#b8322a", "#ffd870", "#ffe6a0"),
    "moc": ("#5fa866", "#173a20", "#4fd072", "#3f8a4a", "#9dffb0", "#b4f0b8"),
    "thuy": ("#4488c0", "#10284a", "#2f9fe0", "#3f7fc0", "#9fe4ff", "#a4d8f4"),
    "hoa": ("#c8452c", "#3b0c0a", "#ff5a1f", "#d8402a", "#ff9a3c", "#ff9c6a"),
    "tho": ("#b08850", "#3a2410", "#e8a43c", "#8a5a2a", "#ffd08a", "#ecca8c"),
    "bang": ("#9fd4ea", "#28587a", "#6fd4ff", "#a8d4ec", "#d8fbff", "#d8f4fc"),
    "loi": ("#7f5fc8", "#24123f", "#a85cff", "#6a4ab0", "#d8b0ff", "#c8a8f8"),
    "phong": ("#5fb89c", "#143f36", "#4fe0ac", "#4fa88a", "#b8ffe0", "#b4f0d8"),
}


class Bo:
    """Bộ chất của một món theo cấp và hệ: luoi (lưỡi), vien (viền, khâu), ngoc, vai, sang"""

    def __init__(self, cap, el):
        kl, toi, ngoc, vai, sang, tinh = HE[el]
        self.cap, self.el = cap, el
        self.ngoc, self.vai, self.sang = ngoc, vai, S(sang)
        thep, tt = S("#a4aeb8"), S("#2b323b")
        k = (0.10, 0.42, 0.85, 1.0, 1.0)[cap]
        self.luoi = (thep * (1 - k) + S(kl) * k, tt * (1 - k) + S(toi) * k, 1.0, (0.40, 0.30, 0.27, 0.24, 0.20)[cap])
        if cap == 4:
            self.luoi = (S(tinh) * 0.62 + S(kl) * 0.38, S(toi), 0.75, 0.14)
        if cap == 1 and el == "hoa":  # thép pha đỏ ra màu hồng, đổi sang đồng nung
            self.luoi = (S("#b8623c"), S("#3a140a"), 1.0, 0.30)
        self.ria = np.minimum(self.luoi[0] * 1.25 + 0.10, 1)
        sat = (S("#6a6f76"), S("#22262c"), 1.0, 0.45)
        self.vien = (sat, DONG, BAC if el in ("kim", "tho", "hoa") else VANG, BAC if el == "kim" else VANG, BAC if el in ("kim", "tho") else VANG)[cap]
        self.phu = (S(kl), S(toi), 1.0, 0.28)
        self.da = (("#7a5a40", "#2c1c12"), ("#6a4030", "#24120c"), ("#4a3a5c", "#181022"), ("#3a2622", "#120a0a"), ("#2c3450", "#0c1020"))[cap]
        self.go = (("#7a5232", "#3a2414"), ("#6a3a24", "#2c140c"), ("#4a2c34", "#1c0e14"), ("#3a2a3c", "#140c18"), ("#28304c", "#0c1020"))[cap]

    def khe(self, manh=1.5):
        """Hàm sáng cho nét khắc: cấp thấp không sáng"""
        m = (0, 0, 0.35, 0.9, 1.0)[self.cap] * manh
        return (lambda X, Y, d, k: m * k**1.3) if m else None


def mau_ria(b, rong=7):
    """Lưỡi: mép mài sáng, thân giữ màu kim loại"""
    return lambda X, Y, d, c: tron(c, b.ria, 0.8 * muot(rong, rong * 0.35, d))


def luoi(v, b, y0, y1, w, kieu="thang", day=15, vat=0.5, x=0.0, ranh=True, z=0.0, van=True, cong_=0.0, ma=None):
    """Lưỡi hai mép dọc trục y. kieu: thang, la, rang, song, bac (bậc thang), tinh (tinh thể vát)"""
    n = 200
    t = np.linspace(0, 1, n)
    mui = np.clip((1 - t) / {"thang": 0.16, "la": 0.42, "rang": 0.2, "song": 0.2, "bac": 0.18, "tinh": 0.26}[kieu], 0, 1) ** 0.8
    r = np.full(n, 1.0)
    if kieu == "la":
        r = 0.62 + 0.5 * np.sin(np.pi * np.clip(t * 0.9 + 0.05, 0, 1)) ** 1.4
    elif kieu == "rang":
        r = 1 - 0.18 * t + 0.16 * np.abs(((t * 9) % 1) - 0.25) * (t < 0.8)
    elif kieu == "song":
        r = 1 - 0.15 * t + 0.10 * np.sin(t * 26)
    elif kieu == "bac":
        r = np.where(t < 0.12, 1.25, np.where(t < 0.55, 0.92, 1.12))
    elif kieu == "tinh":
        r = 0.8 + 0.35 * np.clip(t / 0.7, 0, 1)
    else:
        r = 1 - 0.18 * t
    rong = w * r * mui + 0.3
    tam = np.stack([x + cong_ * t**2, y0 + (y1 - y0) * t], 1)
    kh = []
    if ranh:
        kh.append((tam[6 : int(n * 0.72)], max(3.0, w * 0.16)))
    if van and b.cap >= 2:
        for i, k in enumerate(np.linspace(0.12, 0.66, 5 if w > 34 else 3)):
            p = tam[int(k * n)]
            q = min(rong[int(k * n)] * 0.42, 17)
            for s in (1, -1):
                kh.append((xoan(p[0] + s * rong[int(k * n)] * 0.45, p[1], q, 1.4, 0.8 * i if s > 0 else np.pi - 0.8 * i, s), 2.6))
    v.cham(bang(tam, rong), day=day, vat=vat, chat=b.luoi, z=z, khac=kh, sau=3.6, mau=mau_ria(b, max(5, w * 0.2)), sang=b.khe(), loi_mau=b.sang, ma=ma)
    return tam, rong


def can_cam(v, b, y0, y1, r=15, tua=True, vong=8, x=0.0, huong=(0.75, -0.7), dai=95):
    """Cán quấn da, hai khâu, chuôi theo cấp, tua"""
    v.tru(y0, y1, r, quan_da(*b.da, vong), nham=0.62, x=x)
    v.tru(y1 - 12, y1 + 4, r * 1.25, tien(b.vien, 0.5), 1.0, 0.3, x=x)
    v.tru(y0 - 12, y0 + 6, r * 1.25, tien(b.vien, 0.5), 1.0, 0.3, x=x)
    g = lambda P: np.asarray(P, float) + [x, y0]
    if b.cap == 0:
        v.cham(g(doi(cong([(0, -34), (r * 1.1, -28), (r * 1.3, -14), (r, -4), (0, -4)], 10))), day=r * 0.9, vat=0.9, chat=b.vien, z=1)
    elif b.cap in (1, 2):
        v.cham(g(doi(cong([(0, -46, 1), (r * 1.1, -30), (r * 1.35, -14), (r * 0.8, -4), (0, -4)], 10))), day=r, vat=0.9, chat=b.vien, z=1, khac=[(g(xoan(0, -20, r * 0.6, 1.4)), 2.2)])
    else:
        v.cham(g(doi(cong([(0, -54, 1), (r * 0.7, -38), (r * 1.7, -30), (r * 1.3, -14), (r * 0.8, -4), (0, -4)], 10))), day=r, vat=0.9, chat=b.vien, z=1)
        v.ngoc(x, y0 - 22, r * 0.62, b.ngoc, z=r * 0.8, sang=0.2 + 0.15 * (b.cap == 4))
    if tua and b.cap >= 1:
        v.tua(x, y0 - 40, dai, b.vai, huong, hat=b.cap + int(y0), r=2.3, n=20 + 3 * b.cap)


def canh(v, b, y, rong, cao, n=3, z=5, chat=None, xuong=0.0):
    """Đôi cánh hay ngọn lửa mọc hai bên chắn tay"""
    chat = chat or b.vien
    for s in (1, -1):
        for i in range(n):
            k = i / max(1, n - 1)
            x1, y1 = rong * (0.70 + 0.16 * k), y + cao * (0.50 - 0.5 * k) - xuong * k
            x2, y2 = rong * (1.0 - 0.10 * k), y + cao * (1.0 - 0.75 * k) - xuong * k
            c = cong([(4, y - 4), (x1 * 0.55, (y + y1) / 2 - 5), (x1, y1), (x2, y2, 1)], 16) * [s, 1]
            v.cham(bang(c, (13 - 2 * i) * (1 - np.linspace(0, 1, len(c)) ** 1.8) + 0.8), tron_=11, day=11, chat=chat, z=z + 2 * (n - i), khac=[(c[8:40], 2.2)])


def chan(v, b, y, rong=70):
    """Chắn tay theo cấp: thanh sắt, mây như ý, cánh, sừng sen, tinh thể"""
    c = b.cap
    if c == 0:
        v.cham(doi(cong([(0, y - 13), (rong * 0.8, y - 9), (rong * 0.92, y + 2), (rong * 0.8, y + 11), (0, y + 14)], 12)), day=13, vat=0.9, chat=b.vien, z=4, khac=[(np.array([(-rong * 0.6, y), (rong * 0.6, y)]), 2.6)])
        return
    if c == 1:
        k = rong / 84
        P = cong([(0, y - 29), (34 * k, y - 33), (62 * k, y - 21), (84 * k, y + 3), (78 * k, y + 27), (56 * k, y + 25), (54 * k, y + 9), (40 * k, y + 7), (30 * k, y + 25), (0, y + 33)], 16)
        w = [(xoan(62 * k, y + 9, 15 * k, 1.3, 0.4, 1), 3), (xoan(-62 * k, y + 9, 15 * k, 1.3, np.pi - 0.4, -1), 3)]
        v.cham(doi(P), day=15, vat=0.9, chat=b.vien, z=7, khac=w)
        v.ngoc(0, y, 13, b.ngoc, z=19)
        return
    canh(v, b, y, rong * (1.0 if c == 2 else 1.15), 62 if c < 4 else 78, n=2 if c == 2 else 3, xuong=10 if c > 2 else 0)
    v.cham(doi(cong([(0, y - 34, 1), (20, y - 22), (30, y), (20, y + 22), (0, y + 40, 1)], 14)), day=17, vat=0.9, chat=b.vien, z=10, khac=[(xoan(13, y - 18, 7, 1.2, 1), 2), (xoan(-13, y - 18, 7, 1.2, 2, -1), 2)])
    v.ngoc(0, y, 15 + 2 * (c == 4), b.ngoc, z=24, sang=0.15 * c)


def manh_bay(v, b, ds, z=30):
    """Mảnh tinh thể lơ lửng quanh món Linh cấp: (x, y, cỡ, góc độ)"""
    for x, y, c, g in ds:
        a = np.radians(g)
        P = np.array([(0, -1), (0.42, -0.2), (0.30, 0.55), (0, 1.25), (-0.34, 0.4), (-0.42, -0.3)]) * c * 1.5
        P = P @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) + [x, y]
        v.cham(P, day=c * 0.4, vat=0.9, chat=(np.minimum(b.ria, 1), b.luoi[1], 0.4, 0.12), z=z, sang=lambda X, Y, d, k: 0.35 + 0 * X, loi_mau=None, cu=0.4)


def dai_khi(v, b, y0, y1, r, vong=2.5, x=0.0, day=4.0, lech=0.0, sang=1.6):
    """Dải khí sáng xoắn quanh thân"""
    t = np.linspace(0, 1, 240)
    g = t * vong * TAU + lech
    R = r * (1 - 0.35 * t)
    v.day_ong(np.stack([x + R * np.sin(g), y0 + (y1 - y0) * t, R * np.cos(g) + 4], 1), day * np.sin(np.pi * np.clip(t, 0.03, 0.97)) ** 0.6, b.sang, 0.0, 0.4, 8, ma=0.97, sang=sang)


def can_dai(v, b, y0, y1, r=15, khau=(), kieu="go"):
    """Cán dài: gỗ, có khâu kim loại ở các chỗ cho trước, quấn dây ở giữa"""
    if kieu == "ngoc":
        p = S(HE[b.el][5])
        f = lambda u, g: (tron(p * 0.55, p, muot(-0.4, 0.6, NH(np.stack([u * 9, np.cos(g) * 1.2, np.sin(g) * 1.2], -1), 4))), 0 * u)
        v.tru(y0, y1, r, f, nham=0.18)
    else:
        v.tru(y0, y1, r, go(*b.go), nham=0.42)
    for a in khau:
        v.tru(a - 13, a + 13, r * 1.32, tien(b.vien, 0.2, 0.8), 1.0, 0.28)


def mui_chuoi(v, b, y, r=20):
    """Đầu cán nhọn ở dưới"""
    v.cham(doi(cong([(0, y - 62, 1), (r * 0.8, y - 24), (r * 1.2, y), (r * 0.7, y + 12), (0, y + 14)], 12)), day=r * 0.7, vat=0.8, chat=b.vien, z=2, khac=[(np.array([(0, y - 52), (0, y + 6)]), 2.5)])


def khau_may(v, b, y, k=1.0, z=8):
    """Khâu mây nối cán với đầu binh khí"""
    P = cong([(0, y - 34), (24 * k, y - 38), (46 * k, y - 22), (50 * k, y + 2), (32 * k, y + 8), (22 * k, y - 4), (16 * k, y + 16), (0, y + 24)], 14)
    m = may(24 * k, y - 14, 9 * k)
    v.cham(doi(P), day=17, vat=0.9, chat=b.vien, z=z, khac=m + [(lat(p), r) for p, r in m], sau=2.4)


def khoi_nguyet(tam, rong, trong=0.0):
    return bang(tam, (rong * (1 - trong), rong * trong))
