# Toán dựng khối dùng chung (chỉ cần numpy): màu, đường cong, nhiễu, gom lưới. Blender và Python thường đều nạp được.
import numpy as np


def srgb(h):
    """'#rrggbb' ra màu tuyến tính"""
    c = np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def tron(a, b, t):
    t = np.asarray(t)[..., None]
    return a * (1 - t) + b * t


def muot(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def duong(xs, ys):
    """Đường cong trơn đi qua các mốc (Hermite)"""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    d = np.gradient(ys, xs, axis=0)

    def f(x):
        x = np.asarray(x, float)
        i = np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2)
        h = xs[i + 1] - xs[i]
        t = (x - xs[i]) / h
        t = np.clip(t, 0, 1)
        e = (...,) + (None,) * (ys.ndim - 1)
        t, h = t[e], h[e]
        return (2 * t**3 - 3 * t**2 + 1) * ys[i] + (t**3 - 2 * t**2 + t) * h * d[i] + (-2 * t**3 + 3 * t**2) * ys[i + 1] + (t**3 - t**2) * h * d[i + 1]

    return f


class Nhieu:
    """Nhiễu ba chiều trơn, cộng nhiều tầng"""

    def __init__(self, hat):
        self.b = np.random.default_rng(hat).random((32, 32, 32)) * 2 - 1

    def mot(self, p):
        i = np.floor(p).astype(int)
        f = p - i
        f = f * f * (3 - 2 * f)
        r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                    r = r + w * self.b[(i[..., 0] + a) & 31, (i[..., 1] + b) & 31, (i[..., 2] + c) & 31]
        return r

    def __call__(self, p, tang=4, co=1.0):
        r, w = 0, 1
        p = np.asarray(p, float) * co
        for _ in range(tang):
            r = r + w * self.mot(p)
            p = p * 2.03 + 7.1
            w *= 0.5
        return r


class Kho:
    """Gom mọi mảnh lưới của một khung hình vào một khối"""

    def __init__(self):
        self.v, self.f, self.c, self.m, self.k = [], [], [], [], []
        self.n = 0
        self.so = 0

    def luoi(self, P, mau, nham=0.75, sang=0.0, mong=0.0, kin=False, ma=None, che=0.0, kim=0.0):
        """P (n, m, 3); kin: nối cột cuối về cột đầu; ma: mã mảnh để đi nét; che: 1 là luôn nằm trước người cưỡi; kim: độ kim loại"""
        n, m = P.shape[:2]
        i = np.arange(n * m).reshape(n, m)
        if kin:
            i = np.hstack([i, i[:, :1]])
        q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4) + self.n
        if ma is None:
            self.so += 1
            ma = (self.so * 0.61803) % 1
        d = np.ones((n, m))
        self.v.append(P.reshape(-1, 3))
        self.f.append(q)
        self.c.append(np.broadcast_to(mau, (n, m, 3)).reshape(-1, 3))
        self.m.append(np.stack([d * ma, d * che, d * kim, d], -1).reshape(-1, 4))
        self.k.append(np.stack([d * nham, d * sang, d * mong, d], -1).reshape(-1, 4))
        self.n += n * m

    def goi(self):
        """Mọi mảng của khối, đủ để Blender dựng lưới"""
        return dict(v=np.concatenate(self.v).astype("f4"), f=np.concatenate(self.f).astype("i4"), c=np.concatenate(self.c).astype("f4"), m=np.concatenate(self.m).astype("f4"), k=np.concatenate(self.k).astype("f4"))


def ong(duong_tam, ban_kinh, m=14):
    """Ống theo đường tâm (n, 3) với bán kính (n)"""
    T = np.gradient(duong_tam, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    up = np.array([0.13, 0.31, 0.94])
    A = np.cross(T, up)
    A /= np.linalg.norm(A, axis=1, keepdims=True) + 1e-9
    B = np.cross(A, T)
    g = np.linspace(0, 2 * np.pi, m, endpoint=False)
    return duong_tam[:, None] + (A[:, None] * np.cos(g)[None, :, None] + B[:, None] * np.sin(g)[None, :, None]) * np.asarray(ban_kinh)[:, None, None]
