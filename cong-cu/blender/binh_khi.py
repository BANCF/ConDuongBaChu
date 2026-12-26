# Dựng khối binh khí để Blender chụp: hình cắt vẽ bằng đường cong, chạm nổi theo khoảng cách tới mép, kẽ tối cạnh mòn, cán quấn dây, tua, ngọc.
# Hình từng món ở mon.py. Đơn vị: điểm ảnh ở cỡ gấp 8; món đặt dọc trục y rồi mới xoay chéo.
import numpy as np
from PIL import Image, ImageDraw

from khoi import *

S = srgb
TAU = 2 * np.pi
NH = Nhieu(11)

VANG = (S("#d9a441"), S("#5a3312"), 1.0, 0.30)
DONG = (S("#a9743a"), S("#3d2413"), 1.0, 0.38)
THEP = (S("#aeb8c2"), S("#2e3640"), 1.0, 0.27)
BAC = (S("#d5dbe0"), S("#46505c"), 1.0, 0.24)


def kim_mau(a, b, nham=0.3):
    return (S(a), S(b), 1.0, nham)


def cong(pts, n=40, kin=False):
    """Đường cong trơn qua các điểm; ba số (x, y, 1) là góc nhọn"""
    P = np.array([p[:2] for p in pts], float)
    nhon = [len(p) > 2 for p in pts]
    if kin:
        P = np.vstack([P, P[:1]])
        nhon.append(nhon[0])
    T = np.zeros_like(P)
    T[1:-1] = (P[2:] - P[:-2]) / 2
    T[0], T[-1] = P[1] - P[0], P[-1] - P[-2]
    if kin and not nhon[0]:
        T[0] = T[-1] = (P[1] - P[-2]) / 2
    ra = []
    for i in range(len(P) - 1):
        a = P[i + 1] - P[i]
        m0 = a if nhon[i] else T[i]
        m1 = a if nhon[i + 1] else T[i + 1]
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        ra.append((2 * t**3 - 3 * t**2 + 1) * P[i] + (t**3 - 2 * t**2 + t) * m0 + (3 * t**2 - 2 * t**3) * P[i + 1] + (t**3 - t**2) * m1)
    ra.append(P[-1:])
    return np.vstack(ra)


def lat(P):
    return np.asarray(P) * [-1, 1]


def doi(P):
    """Nửa phải cộng nửa trái soi gương thành một hình kín"""
    return np.vstack([P, lat(P)[::-1]])


def bang(tam, rong):
    """Dải theo đường tâm (n, 2) với nửa bề rộng (n) hoặc cặp (trái, phải)"""
    T = np.gradient(tam, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    N = np.stack([T[:, 1], -T[:, 0]], 1)
    a, b = rong if isinstance(rong, tuple) else (rong, rong)
    a, b = (np.broadcast_to(np.asarray(k, float), len(tam))[:, None] for k in (a, b))
    return np.vstack([tam + N * b, (tam - N * a)[::-1]])


def xoan(x, y, r, vong=1.6, goc=0.0, chieu=1, n=60):
    """Vân mây: đường xoắn từ ngoài vào"""
    t = np.linspace(0, 1, n)
    g = goc + chieu * t * vong * TAU
    rr = r * (1 - 0.86 * t)
    return np.stack([x + rr * np.cos(g), y + rr * np.sin(g)], 1)


def khoang_cach(m):
    """Khoảng cách tới ngoài hình (nhảy bậc)"""
    h, w = m.shape
    m = np.pad(m, 2)
    H, W = m.shape
    Y, X = np.mgrid[0:H, 0:W]
    sx, sy = np.where(m, -99999, X), np.where(m, -99999, Y)
    b = 1 << int(np.log2(max(2, min(H, W) - 1)))
    d = (sx - X) ** 2.0 + (sy - Y) ** 2.0
    while b >= 1:
        for dy in (-b, 0, b):
            for dx in (-b, 0, b):
                if dx or dy:
                    qx = np.full_like(sx, -99999)
                    qy = np.full_like(sy, -99999)
                    a, c = slice(max(0, dy), H + min(0, dy)), slice(max(0, dx), W + min(0, dx))
                    a2, c2 = slice(max(0, -dy), H + min(0, -dy)), slice(max(0, -dx), W + min(0, -dx))
                    qx[a, c], qy[a, c] = sx[a2, c2], sy[a2, c2]
                    e = (qx - X) ** 2.0 + (qy - Y) ** 2.0
                    k = e < d
                    d = np.where(k, e, d)
                    sx, sy = np.where(k, qx, sx), np.where(k, qy, sy)
        b //= 2
    return np.sqrt(d)[2:-2, 2:-2]


def _nhoe(a, r):
    k = np.arange(-int(3 * r) - 1, int(3 * r) + 2)
    g = np.exp(-(k**2) / (2 * r * r))
    g /= g.sum()
    n = len(k) // 2
    p = np.pad(a, n, mode="edge")
    p = sum(w * p[:, i : i + a.shape[1]] for i, w in enumerate(g))
    return sum(w * p[i : i + a.shape[0]] for i, w in enumerate(g))


class Vat:
    """Một món: gom các mảnh rồi xoay chéo, đưa vào khung vuông đơn vị 1"""

    def __init__(self):
        self.K = Kho()
        self.b = 1.0

    def cham(self, hinh, day=14, vat=0.6, tron_=False, chat=THEP, z=0.0, khac=(), sau=3.0, noi=(), mau=None, lo=(), sang=None, loi_mau=None, mem=0.8, ma=None, song=None, cu=1.0):
        """Chạm nổi: hinh là các đa giác; 'day' độ dày tối đa, 'vat' độ dốc mép; khac: nét chìm [(đường, rộng)]; noi: nét nổi; mau(X, Y, d, h) đổi màu"""
        hinh = [hinh] if isinstance(hinh, np.ndarray) else list(hinh)
        tat = np.vstack(hinh)
        x0, y0 = np.floor(tat.min(0)) - 2
        x1, y1 = np.ceil(tat.max(0)) + 2
        w, h = int(x1 - x0), int(y1 - y0)
        L = 2

        def to(ds, kieu, rong=0):
            im = Image.new("L", (w * L, h * L), 0)
            g = ImageDraw.Draw(im)
            for P in ds:
                q = [tuple(v) for v in ((np.asarray(P) - [x0, y0]) * L)]
                if kieu:
                    g.polygon(q, fill=255)
                else:
                    g.line(q, fill=255, width=max(1, int(rong * L)), joint="curve")
            return im

        im = to(hinh, True)
        if len(lo):
            im.paste(0, mask=to(lo, True))
        m = np.asarray(im.resize((w, h), Image.BOX)) > 127
        d = khoang_cach(m)
        X, Y = np.meshgrid(np.arange(w) + x0 + 0.5, np.arange(h) + y0 + 0.5)
        if song is not None:
            H = song(X, Y, d)
        elif tron_:
            q = np.clip(d / tron_, 0, 1)
            H = day * np.sqrt(1 - (1 - q) ** 2)
        else:
            H = np.minimum(d * vat, day)
        kh = np.zeros((h, w))
        for P, r in khac:
            kh = np.maximum(kh, _nhoe(np.asarray(to([P], False, r).resize((w, h), Image.BOX)) / 255.0, mem))
        nn = np.zeros((h, w))
        for P, r in noi:
            nn = np.maximum(nn, _nhoe(np.asarray(to([P], False, r).resize((w, h), Image.BOX)) / 255.0, mem + 0.5))
        trong = muot(1.0, 5.0, d)
        H = H - sau * kh * trong + sau * 1.2 * nn * trong
        p3 = np.stack([X / 26, Y / 26, X * 0 + z], -1)
        n1, n2 = NH(p3, 4), NH(p3 * 5 + 3, 3)
        H = H + (0.55 * n1 + 0.12 * n2) * trong * cu
        # kẽ tối, cạnh mòn sáng
        Hm = np.where(m, H, 0)
        cg = Hm - _nhoe(Hm, 4.0) / np.maximum(_nhoe(m * 1.0, 4.0), 0.2)
        cl, toi, kim, nham = chat
        c = np.broadcast_to(cl, (h, w, 3)) * (1 + 0.16 * n1 + 0.10 * n2)[..., None]
        if mau is not None:
            c = mau(X, Y, d, c)
        c = tron(c, toi, np.clip(0.85 * muot(0.4, 2.6, -cg) + 0.75 * kh * trong + 0.22 * cu * muot(0.05, 0.6, n1 + 0.4 * n2), 0, 0.92))
        c = tron(c, np.minimum(cl * 1.35 + 0.08, 1), 0.65 * muot(0.8, 3.0, cg))
        nh = np.clip(nham + 0.08 + 0.20 * muot(0, 0.7, n1) + 0.30 * muot(0.4, 2.6, -cg), 0.12, 1)
        s = np.zeros((h, w)) if sang is None else sang(X, Y, d, kh)
        if loi_mau is not None:
            c = tron(c, loi_mau, np.clip(s, 0, 1))
        self._o(X, Y, H + z, m, np.clip(c, 0.003, 1), kim, nh, s, ma)

    def _o(self, X, Y, Z, m, c, kim, nh, s, ma):
        K = self.K
        i = np.full(m.shape, -1)
        i[m] = np.arange(m.sum())
        o = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        o = o[(o >= 0).all(1)]
        n = int(m.sum())
        if ma is None:
            K.so += 1
            ma = (K.so * 0.61803) % 1
        K.v.append(np.stack([X[m], Y[m], Z[m]], -1))
        K.f.append(o + K.n)
        K.c.append(c[m])
        e = np.ones(n)
        K.m.append(np.stack([e * ma, e * 0, e * kim, e], -1))
        K.k.append(np.stack([nh[m], np.broadcast_to(s, m.shape)[m], e * 0, e], -1))
        K.n += n

    def tru(self, y0, y1, r, mau_fn, kim=0.0, nham=0.6, x=0.0, z=0.0, m=48, gon=None, truc=None, ma=None):
        """Trụ dọc trục y, r(y chuẩn hóa 0..1) là bán kính; mau_fn(u, goc) trả (màu, độ nhô); truc(y) lệch tâm (x)"""
        n = max(8, int(abs(y1 - y0)))
        u = np.linspace(0, 1, n)
        g = np.linspace(0, TAU, m, endpoint=False)
        U, G = np.meshgrid(u, g, indexing="ij")
        c, nho = mau_fn(U, G)
        R = (r(u) if callable(r) else np.full(n, float(r)))[:, None] + nho
        ox = truc(y0 + (y1 - y0) * u)[:, None] if truc else x
        P = np.stack([ox + R * np.sin(G), y0 + (y1 - y0) * U, z + R * np.cos(G)], -1)
        self.K.luoi(P, np.clip(c, 0.003, 1), nham=nham, kin=True, kim=kim, ma=ma)

    def day_ong(self, d, r, mau, kim=0.0, nham=0.6, m=10, ma=None, sang=0.0, mong=0.0):
        d = np.asarray(d, float)
        self.K.luoi(ong(d, np.broadcast_to(r, len(d)), m), mau if np.ndim(mau) == 1 else np.asarray(mau)[:, None], kin=True, kim=kim, nham=nham, ma=ma, sang=sang, mong=mong)

    def ngoc(self, x, y, r, mau, z=0.0, day=0.8, sang=0.12, ty=1.0):
        """Viên ngọc: tâm thẫm, đáy sáng lên như ánh sáng đọng trong đá"""
        p = np.linspace(0, np.pi / 2, 40)[:, None]
        g = np.linspace(0, TAU, 64, endpoint=False)[None]
        lx, ly, lz = np.sin(p) * np.cos(g), np.sin(p) * np.sin(g), np.cos(p) * np.ones_like(g)
        mau = S(mau)
        P = np.stack([x + lx * r, y + ly * r * ty, z + lz * r * day], -1)
        n = NH(P / 14, 3)
        c = tron(mau * 0.35, np.minimum(mau * 1.7 + 0.05, 1), np.clip(0.5 + 0.55 * (lx * 0.7 - ly * 0.7) + 0.3 * n, 0, 1))
        self.K.luoi(P, c, nham=0.12, sang=sang, kin=True)

    def tua(self, x, y, dai, mau, huong=(0.0, -1.0), n=26, xoe=0.20, z=10, r=1.8, hat=0, nut=True):
        """Tua tơ: nút thắt rồi chùm sợi rủ"""
        h = np.random.default_rng(hat)
        a, b = S(mau) * 0.45, np.minimum(S(mau) * 1.25 + 0.03, 1)
        v = np.array(huong, float)
        v /= np.linalg.norm(v)
        ng = np.array([-v[1], v[0]])
        if nut:
            t = np.linspace(0, 1, 16)
            self.day_ong(np.stack([x + v[0] * t * 26, y + v[1] * t * 26, np.full(16, z)], 1), 6 + 5 * np.sin(np.pi * t), VANG[0], 1.0, 0.3)
            x, y = x + v[0] * 22, y + v[1] * 22
        for i in range(n):
            q = h.uniform(-1, 1)
            t = np.linspace(0, 1, 22)
            l = dai * h.uniform(0.82, 1.05)
            lech = q * (5 + xoe * l * t**0.7) + 0.05 * l * np.sin(t * 4 + h.random() * 2) * t
            d = np.stack([x + v[0] * l * t + ng[0] * lech, y + v[1] * l * t + ng[1] * lech, z + 5 * h.random() + 4 * np.sin(np.pi * t)], 1)
            self.day_ong(d, r * (1 - 0.55 * t), tron(a, b, np.clip(h.uniform(0.1, 1.0) * (1 - 0.3 * t), 0, 1)), 0.0, 0.7, 6, ma=0.3 + 0.05 * (i % 3))

    def dau(self):
        """Mốc để lát nữa xoay cả nhóm mảnh vừa dựng"""
        return len(self.K.v)

    def nhom(self, tu, goc=0.0, dx=0.0, dy=0.0, dz=0.0, k=1.0):
        a = np.radians(goc)
        M = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) * k
        for i in range(tu, len(self.K.v)):
            self.K.v[i] = self.K.v[i] @ M.T + [dx, dy, dz]

    def luu(self, tep, goc=-45, nghieng=16, khung=0.95, beo=1.0):
        """beo: nở ngang cho món dài khỏi gầy ở ô nhỏ"""
        g = self.K.goi()
        v = g["v"].astype(float) * [beo, 1, beo]
        v -= [(v[:, 0].min() + v[:, 0].max()) / 2, (v[:, 1].min() + v[:, 1].max()) / 2, 0]
        a = np.radians(nghieng)
        v = np.stack([v[:, 0] * np.cos(a) + v[:, 2] * np.sin(a), v[:, 1], -v[:, 0] * np.sin(a) + v[:, 2] * np.cos(a)], 1)
        b = np.radians(goc)
        v = np.stack([v[:, 0] * np.cos(b) - v[:, 1] * np.sin(b), v[:, 0] * np.sin(b) + v[:, 1] * np.cos(b), v[:, 2]], 1)
        lo, hi = v.min(0), v.max(0)
        v[:, :2] -= (lo[:2] + hi[:2]) / 2
        v *= khung / max(hi[0] - lo[0], hi[1] - lo[1])
        g["v"] = v.astype("f4")
        np.savez(tep, **g)
        return len(v)


# ---------- chất phủ cho trụ ----------
def quan_da(a, b, vong=9):
    """Dây da quấn chéo hai chiều"""
    a, b = S(a), S(b)

    def f(u, g):
        q = (u * vong + g / TAU) % 1
        q2 = (u * vong - g / TAU) % 1
        k = np.minimum(np.minimum(q, 1 - q), np.minimum(q2, 1 - q2)) * 2
        n = NH(np.stack([u * 40, np.cos(g) * 2, np.sin(g) * 2], -1), 3)
        nho = 3.2 * muot(0.02, 0.35, k)
        return tron(b, a, np.clip(muot(0.0, 0.4, k) * (0.85 + 0.35 * n), 0, 1)), nho

    return f


def go(a, b, van=1.0):
    a, b = S(a), S(b)

    def f(u, g):
        n = NH(np.stack([u * 3, np.cos(g) * 1.6 * van, np.sin(g) * 1.6 * van], -1), 4)
        t = 0.5 + 0.5 * np.sin(n * 9 + np.cos(g) * 7)
        return tron(a, b, np.clip(t * 0.75, 0, 1)), 0.6 * t

    return f


def tien(chat, *ranh):
    """Khâu kim loại tiện tròn, có rãnh ở các vị trí cho trước"""
    a, b = chat[0], chat[1]

    def f(u, g):
        r = sum(np.exp(-(((u - q) / 0.035) ** 2)) for q in ranh) if ranh else 0 * u
        n = NH(np.stack([u * 5, np.cos(g) * 2, np.sin(g) * 2], -1), 4)
        return tron(a, b, np.clip(0.8 * r + 0.35 * np.clip(n, 0, 1), 0, 1)), -2.2 * r

    return f


def may(x, y, r, chieu=1, goc=0.0):
    """Cụm vân mây ba cuộn"""
    return [(xoan(x, y, r, 1.7, goc, chieu), r * 0.17), (xoan(x + chieu * r * 1.5, y - r * 0.5, r * 0.66, 1.5, goc + 0.6, chieu), r * 0.15), (xoan(x - chieu * r * 1.2, y - r * 0.8, r * 0.5, 1.4, goc + 1.2, -chieu), r * 0.14)]
