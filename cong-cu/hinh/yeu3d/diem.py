"""Ép ảnh dựng khối (phóng ss lần) xuống điểm ảnh của game.

gop(): gộp ô theo khối trội, thêm viền trong chỗ khối này che khối kia, tăng nét. rut(): rút về bảng màu chung của cả tấm, thêm nét ngoài tối.
hu(): hư ảnh xám có độ trong. Dùng chung cho dong_goi.py và thu.py.
"""
import numpy as np
from PIL import Image

NET = (26, 18, 34)


def ok(rgb):
    """sRGB 0..1 sang OKLab"""
    c = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    l = np.cbrt(
        np.stack(
            [
                0.4122 * c[..., 0] + 0.5363 * c[..., 1] + 0.0514 * c[..., 2],
                0.2119 * c[..., 0] + 0.6807 * c[..., 1] + 0.1074 * c[..., 2],
                0.0883 * c[..., 0] + 0.2817 * c[..., 1] + 0.6300 * c[..., 2],
            ],
            -1,
        )
    )
    return np.stack(
        [
            0.2105 * l[..., 0] + 0.7936 * l[..., 1] - 0.0041 * l[..., 2],
            1.978 * l[..., 0] - 2.4286 * l[..., 1] + 0.4506 * l[..., 2],
            0.0259 * l[..., 0] + 0.7828 * l[..., 1] - 0.8087 * l[..., 2],
        ],
        -1,
    )


def _o(a, ss):
    """(H*ss, W*ss, k) -> (H, W, ss*ss, k)"""
    H, W = a.shape[0] // ss, a.shape[1] // ss
    return a[: H * ss, : W * ss].reshape(H, ss, W, ss, -1).transpose(0, 2, 1, 3, 4).reshape(H, W, ss * ss, -1)


def _net(ra, dac, sac):
    mo = np.zeros_like(ra)
    n = np.zeros((*dac.shape, 1), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            d = np.roll(dac, (dy, dx), (0, 1))[..., None]
            mo += np.roll(ra, (dy, dx), (0, 1)) * d
            n += d
    return np.clip(ra + (ra - mo / np.maximum(n, 1)) * sac, 0, 1)


def gop(mau, ma, ss=4, sac=0.9):
    """một khung: trả (màu nhỏ, mặt nạ), chưa rút màu"""
    A = _o(np.asarray(mau.convert("RGBA")).astype(np.float32) / 255, ss)
    B = _o(np.asarray(ma.convert("RGBA")).astype(np.float32) / 255, ss)
    m = A[..., 3] > 0.5
    dac = A[..., 3].mean(-1) > 0.42
    idm = np.round(B[..., 0] * 255).astype(int)
    dep = B[..., 1] * 64 + np.round(B[..., 2] * 8) * 64
    # khối trội trong ô: chỉ lấy màu của khối đó cho sắc cạnh; khối nhỏ (mắt, vệt) được ưu tiên hơn
    tot = np.full(dac.shape, -1.0)
    im = np.zeros(dac.shape, int)
    for t in np.unique(idm[m]):
        c = ((idm == t) & m).sum(-1) * (1.9 if t >= 40 else 1.0)
        im = np.where(c > tot, t, im)
        tot = np.maximum(tot, c)
    k = m & (idm == im[..., None])
    n = np.maximum(k.sum(-1), 1)
    ra = (A[..., :3] * k[..., None]).sum(-2) / n[..., None]
    sau = (dep * k).sum(-1) / n
    # viền trong: điểm nằm sau điểm kề một khoảng thì tối đi
    toi = np.zeros(dac.shape, np.float32)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        s2 = np.roll(sau, (dy, dx), (0, 1))
        d2 = np.roll(dac, (dy, dx), (0, 1))
        toi = np.maximum(toi, np.where(dac & d2, np.clip((sau - s2 - 3.2) / 6, 0, 1), 0))
    ra = ra * (1 - 0.55 * toi)[..., None]
    return (_net(ra, dac, sac) if sac else ra).astype(np.float32), dac


def bang(ds, n):
    """bảng n màu chung cho mọi khung (k-means trong OKLab, mầm rải xa nhau)"""
    P = np.concatenate([r[d] for r, d in ds])
    if len(P) > 60000:
        P = P[np.random.default_rng(1).choice(len(P), 60000, False)]
    he = np.array([1, 1.7, 1.7])
    Q = ok(P) * he
    rng = np.random.default_rng(3)
    C = [Q[rng.integers(len(Q))]]
    d = ((Q - C[0]) ** 2).sum(-1)
    for _ in range(n - 1):
        C.append(Q[rng.choice(len(Q), p=d / d.sum())])
        d = np.minimum(d, ((Q - C[-1]) ** 2).sum(-1))
    C = np.array(C)
    for _ in range(18):
        l = np.argmin(((Q[:, None] - C[None]) ** 2).sum(-1), 1)
        for i in range(n):
            if (l == i).any():
                C[i] = Q[l == i].mean(0)
    l = np.argmin(((Q[:, None] - C[None]) ** 2).sum(-1), 1)
    return np.array([P[l == i].mean(0) if (l == i).any() else [0, 0, 0] for i in range(n)])


def rut(r, d, M):
    he = np.array([1, 1.7, 1.7])
    Q, C = ok(r) * he, ok(M) * he
    l = np.argmin(((Q[:, :, None] - C[None, None]) ** 2).sum(-1), -1)
    o = np.zeros((*d.shape, 4), np.uint8)
    o[d, :3] = np.round(M[l][d] * 255)
    o[d, 3] = 255
    p = np.pad(d, 1)
    v = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~d
    o[v] = (*NET, 255)
    return Image.fromarray(o)


def hu(mau, ss=4, bac=12, trong=6, sac=0.8):
    """hư ảnh: xám bac bậc, độ trong trong bậc; mép mềm, không có nét ngoài"""
    A = _o(np.asarray(mau.convert("RGBA")).astype(np.float32) / 255, ss)
    a = A[..., 3].mean(-1)
    x = (A[..., 0] * A[..., 3]).sum(-1) / np.maximum(A[..., 3].sum(-1), 1e-6)
    d = a > 0.06
    x = _net(x[..., None], d, sac)[..., 0]
    # giãn cho đủ dải tối tới sáng
    lo, hi = np.percentile(x[d], 3), np.percentile(x[d], 97)
    x = np.clip((x - lo) / max(hi - lo, 0.05), 0, 1) * 0.86 + 0.14
    # nhuộm ở độ trong gốc thì lẫn màu đất thành đục: ép dày lòng hình, tăng tương phản
    x = np.clip((x - 0.5) * 1.25 + 0.52, 0, 1)
    a = 1 - (1 - np.clip(a * 1.06, 0, 1)) ** 2
    xq = np.round(x * (bac - 1)) / (bac - 1)
    aq = np.round(a * trong) / trong
    o = np.zeros((*d.shape, 4), np.uint8)
    for i in range(3):
        o[..., i] = np.where(aq > 0, np.round(xq * 255), 0)
    o[..., 3] = np.round(aq * 255)
    return Image.fromarray(o)
