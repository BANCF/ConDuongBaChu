"""Vệt vuốt, rãnh cào, vết nứt, vòng sóng gầm, phiến giáp, lông vũ cho chiêu yêu thân (T51, docs/57). Hình của dự án, vẽ bằng thuật toán.
Xám đủ dải tối tới sáng có độ trong, game nhuộm theo linh căn của chiêu.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vuot.png.
"""
import math
import os

import numpy as np
from PIL import Image


def _bam(x, y, s=0):
    """số giả ngẫu nhiên 0..1 theo ô, luôn giống nhau"""
    v = np.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
    return v - np.floor(v)


def _nhieu(x, y, s=0):
    i, j = np.floor(x), np.floor(y)
    f, g = x - i, y - j
    f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    a = _bam(i, j, s) * (1 - f) + _bam(i + 1, j, s) * f
    b = _bam(i, j + 1, s) * (1 - f) + _bam(i + 1, j + 1, s) * f
    return a * (1 - g) + b * g


def _anh(x, a, bac=9, trong=5):
    """x sáng 0..1, a độ trong 0..1, rút bậc cho ra nét điểm ảnh"""
    xq = np.round(np.clip(x, 0, 1) * (bac - 1)) / (bac - 1)
    aq = np.round(np.clip(a, 0, 1) * trong) / trong
    o = np.zeros((*x.shape, 4), np.uint8)
    o[..., :3] = np.where(aq > 0, np.round(xq * 255), 0)[..., None]
    o[..., 3] = np.round(aq * 255)
    return Image.fromarray(o)


def vet(W, H, vuot, dau, duoi, vo, s=0):
    """Một nhịp của vệt cào. vuot: danh sách (tâm x, tâm y, bán kính, góc đầu, góc cuối, bề dày); quét từ góc đầu tới góc cuối.
    dau, duoi: đoạn đang thấy 0..1; vo: độ rách 0..1."""
    y, x = np.mgrid[0:H, 0:W] + 0.5
    sang, trong = np.zeros((H, W)), np.zeros((H, W))
    for i, (cx, cy, R, g0, g1, w0) in enumerate(vuot):
        r, g = np.hypot(x - cx, y - cy), np.degrees(np.arctan2(y - cy, x - cx))
        u = (g - g0) / (g1 - g0)
        # nhọn hai đầu, bụng dày lệch về phía cuối nhát
        w = w0 * np.clip(np.sin(np.clip(u, 0, 1) ** 0.8 * math.pi), 0, 1) ** 0.75
        v = (r - R) / np.maximum(w, 0.01)
        thay = (u > duoi) & (u < dau) & (np.abs(v) < 1)
        # mép ngoài sắc, mép trong tơi thành sợi theo chiều quét
        soi = _nhieu(r * 0.9 + i * 13, g * 0.11 + i * 7, s)
        rach = np.where(v < 0.15, soi, soi * 0.6 + 0.4) > vo * (0.75 + 0.5 * np.clip(1 - (u - duoi) / 0.5, 0, 1))
        loi = np.clip(1.25 - np.abs(v - 0.2) / 0.5, 0, 1)
        gan = np.clip(1.15 - (dau - u) / 0.9, 0.3, 1)
        x1 = np.where(thay & rach, 0.4 + 0.72 * loi * gan + 0.12 * np.clip(v, 0, 1), 0)
        a1 = np.where(thay & rach, np.clip(0.5 + 0.8 * loi + 0.35 * (v > 0), 0, 1) * (0.7 + 0.3 * gan), 0)
        sang = np.where(a1 > trong, x1, sang)
        trong = np.maximum(trong, a1)
        # tàn lửa văng ở cuối nhát khi vệt đã rách
        if vo > 0.3:
            for k in range(7):
                q = math.radians(g0 + (g1 - g0) * (0.35 + 0.62 * float(_bam(k, i, 3))))
                rr = R + w0 * (0.6 + 2.6 * vo * float(_bam(k, i, 5)))
                X, Y = cx + math.cos(q) * rr, cy + math.sin(q) * rr
                m = np.abs(x - X) + np.abs(y - Y) < 1.7 * (1.15 - vo)
                sang = np.where(m, 1.0, sang)
                trong = np.maximum(trong, np.where(m, 1.0, 0))
    return _anh(sang, trong)


# sáu nhịp: vút xuống trong hai nhịp đầu, sáng nhất ở nhịp ba, rồi rách từ đuôi và tan
NHIP = [(0.5, 0.0, 0.0), (0.92, 0.0, 0.04), (1.0, 0.1, 0.12), (1.0, 0.34, 0.4), (1.0, 0.56, 0.62), (1.0, 0.74, 0.82)]


def vuot_ho(k):
    """bốn vuốt lớn, hai vuốt giữa dài hơn"""
    ds = [(-52, 58, 78, -40, 33, 5.6), (-39, 58, 82, -47, 41, 7.4), (-24, 58, 83, -46, 43, 7.6), (-7, 58, 80, -36, 37, 6)]
    return vet(92, 118, ds, *NHIP[k], s=k)


def vuot_nho(k):
    """ba vuốt mảnh của linh hồ, đại bằng"""
    ds = [(-19, 27, 32, -44, 38, 3.1), (-11, 27, 33, -52, 48, 3.9), (-2, 27, 32, -42, 40, 3.2)]
    return vet(38, 54, ds, *NHIP[k], s=k + 9)


def ranh():
    """bốn rãnh vuốt còn hằn trên đất, chạy sang phải: đất tối lõm xuống, mép đất hất lên, lõi còn rực"""
    W, H = 118, 60
    y, x = np.mgrid[0:H, 0:W] + 0.5
    dat, loi = np.zeros((H, W, 2)), np.zeros((H, W, 2))
    for i, (y0, dy, x0, dai, w0) in enumerate([(12, -0.07, 12, 84, 3.4), (24, -0.02, 3, 106, 4.4), (36, 0.03, 2, 108, 4.4), (48, 0.08, 10, 86, 3.4)]):
        u = (x - x0) / dai
        cy = y0 + dy * (x - x0) + 1.6 * (_nhieu(x * 0.13, x * 0 + i * 5) - 0.5)
        w = w0 * np.clip(np.sin(np.clip(u, 0, 1) ** 0.62 * math.pi), 0, 1) ** 0.6 * (0.8 + 0.4 * _nhieu(x * 0.4, y * 0 + i * 3, 2))
        v = (y - cy) / np.maximum(w, 0.01)
        t = (u > 0) & (u < 1)
        gan = t & (np.abs(v) < 1.7) & (np.abs(v) >= 1) & (_nhieu(x * 0.5, y * 0.9, i) > 0.34)
        long_ = t & (np.abs(v) < 1)
        dat[..., 0] = np.where(gan, np.where(v < 0, 0.62, 0.36), np.where(long_, 0.06 + 0.1 * (v > 0.3), dat[..., 0]))
        dat[..., 1] = np.where(gan, 0.75, np.where(long_, 0.95, dat[..., 1]))
        m = t & (np.abs(v) < 0.5) & (_nhieu(x * 0.34, y * 0.5 + i * 9, 4) > 0.25)
        loi[..., 0] = np.where(m, 0.62 + 0.4 * (np.abs(v) < 0.24), loi[..., 0])
        loi[..., 1] = np.where(m, 1 - 0.55 * np.abs(2 * u - 0.9), loi[..., 1])
    return _anh(dat[..., 0], dat[..., 1]), _anh(loi[..., 0], loi[..., 1])


def nut(s, n=8, W=176, H=122):
    """vết nứt tỏa từ một điểm, có nhánh, nhìn chếch xuống đất: lớp đất tối và lớp lõi rực"""
    from PIL import ImageDraw

    rng = np.random.default_rng(s)
    k = 3
    a = Image.new("L", (W * k, H * k))
    b = Image.new("L", (W * k, H * k))
    da, db = ImageDraw.Draw(a), ImageDraw.Draw(b)

    def di(x, y, g, dai, day, sau):
        buoc = 11
        n_ = max(2, int(dai / buoc))
        for i in range(n_):
            # gãy góc qua lại như đá nứt, không uốn mềm như rễ cây
            g += rng.uniform(0.25, 0.75) * (1 if (i + sau) % 2 else -1)
            w = day * (1 - i / n_) ** 0.8
            X, Y = x + math.cos(g) * buoc, y + math.sin(g) * buoc * 0.68
            da.line([x * k, y * k, X * k, Y * k], fill=255, width=max(1, round(w * k)))
            db.line([x * k, y * k, X * k, Y * k], fill=round(255 * (1 - i / n_) ** 0.5), width=max(1, round(w * k * 0.42)))
            if sau and i > 0 and rng.random() < 0.42:
                di(X, Y, g + rng.choice([-1, 1]) * rng.uniform(0.6, 1), dai * (1 - i / n_) * 0.5, w * 0.6, sau - 1)
            x, y = X, Y

    for i in range(n):
        g = i * math.tau / n + rng.uniform(-0.18, 0.18)
        di(W / 2, H / 2, g, (W / 2 - 6) * rng.uniform(0.72, 1), rng.uniform(4.6, 6.4), 2)
    a = np.asarray(a.resize((W, H), Image.BOX)).astype(float) / 255
    b = np.asarray(b.resize((W, H), Image.BOX)).astype(float) / 255
    y, x = np.mgrid[0:H, 0:W] + 0.5
    d = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2))
    # mép trên hất sáng, lòng tối
    canh = np.clip(a - np.roll(a, 1, 0), 0, 1)
    return _anh(0.05 + 0.5 * canh, np.where(a > 0.3, 0.95 - 0.35 * d, 0)), _anh(0.5 + 0.55 * np.clip(b * 1.6 - d * 0.5, 0, 1), np.where(b > 0.2, np.clip(1.25 - d, 0, 1), 0))


def vong():
    """vòng sóng gầm: vành sáng mỏng, sau vành là các tia âm rách dần vào trong"""
    W, H = 212, 148
    y, x = np.mgrid[0:H, 0:W] + 0.5
    dx, dy = (x - W / 2) / (W / 2 - 2), (y - H / 2) / (H / 2 - 2)
    r, g = np.hypot(dx, dy), np.arctan2(dy, dx)
    tia = _nhieu(g * 13 + 60, r * 2.2, 1)
    dai = 0.12 + 0.3 * _nhieu(g * 9 + 40, r * 0 + 3, 2)
    vanh = np.clip(1 - np.abs(r - 0.955) / 0.045, 0, 1)
    duoi = np.where((r < 0.955) & (r > 0.955 - dai) & (tia > 0.42), (1 - (0.955 - r) / dai) * (0.35 + 0.65 * tia), 0)
    return _anh(np.maximum(0.45 + 0.6 * vanh, 0.32 + 0.4 * duoi), np.where(r < 1, np.maximum(vanh ** 0.6, duoi * 0.8), 0))


def giap(k):
    """phiến giáp sáu cạnh của mai Huyền Quy: 0 nhìn thẳng, 1 nghiêng, 2 gần như nhìn cạnh"""
    det = [1, 0.62, 0.26][k]
    W, H = 46, 50
    y, x = np.mgrid[0:H, 0:W] + 0.5
    X, Y = (x - W / 2) / det, y - H / 2
    q = np.maximum(np.abs(X) * 0.866 + np.abs(Y) * 0.5, np.abs(Y))
    q2 = np.maximum(np.abs(X - 1.2 / det) * 0.866 + np.abs(Y - 1) * 0.5, np.abs(Y - 1))
    R = 21
    m = q < R
    ria = m & (q > R - 3.4)
    # mặt vát: cạnh trên trái sáng, cạnh dưới phải tối
    vat = m & (q <= R - 3.4) & (q > R - 9)
    huong = np.clip(0.5 - (X * 0.5 + Y * 0.8) / R * 0.55, 0, 1)
    s = np.where(ria, 0.55 + 0.45 * huong, np.where(vat, 0.2 + 0.55 * huong, 0.42 + 0.26 * huong))
    # vân mai: sáu cạnh lồng nhau và gân tỏa ra góc
    gan = np.abs(((np.degrees(np.arctan2(Y, X)) + 30) % 60) - 30) * np.hypot(X, Y) < 38
    s = np.where(m & (q < R - 9) & (np.abs(q - 7) < 0.8), 0.95, s)
    s = np.where(m & (q < R - 9) & (q > 7) & gan, 0.82, s)
    s = np.where(q < 3.2, 1.0, s)
    canh = (q2 < R) & ~m
    s = np.where(canh, 0.24, s)
    a = np.where(ria, 1, np.where(m, 0.72, np.where(canh, 0.9, 0)))
    return _anh(s, a)


def long_vu(k):
    """một chiếc lông vũ, chót quay sang phải: 0 thấy trọn mặt, 1 nghiêng, 2 gần như nhìn cạnh"""
    det = [1, 0.62, 0.3][k]
    W, H = 66, 22
    y, x = np.mgrid[0:H, 0:W] + 0.5
    u = (x - 13) / 51  # 0 ở gốc phiến lông, 1 ở chót
    song = H / 2 + 3.4 * det * (u - 0.35) ** 2 - 1.2 * det  # sống lông hơi cong
    v = (y - song) / det
    t = np.clip(u, 0, 1)
    than = np.clip(np.sin(np.clip(t * 0.93 + 0.07, 0, 1) ** 0.62 * math.pi), 0, 1) ** 0.62
    rong = np.where(v < 0, 5.4, 8.2) * than
    # hai chỗ tua tách ở mép dưới, một chỗ ở mép trên, xếch theo chiều tua
    xeo = x - np.abs(v) * 0.9
    khe = ((np.abs(xeo - 34) < 1) & (v > 2.6)) | ((np.abs(xeo - 46) < 1) & (v > 1.8)) | ((np.abs(xeo - 40) < 0.9) & (v < -2.4))
    m = (u > 0) & (u < 1) & (np.abs(v) < rong) & ~khe
    q = np.abs(v) / np.maximum(rong, 0.01)
    tua = np.abs(((xeo / 3.4) % 1) - 0.5) * 2
    s = 0.5 + 0.2 * (v < 0) - 0.16 * (tua < 0.42) + 0.34 * np.clip(u - 0.55, 0, 1) + 0.3 * (q > 0.8)
    a = np.where(m, 0.75 + 0.25 * (q > 0.72), 0)
    # lông tơ ở gốc
    to = (u > -0.02) & (u < 0.2) & (np.abs(v) < 5.6 * than + 1.4) & (_nhieu(x * 0.8, y * 0.8, 3) > 0.45)
    s, a = np.where(to & ~m, 0.6, s), np.where(to & ~m, 0.55, a)
    truc = (np.abs(y - song) < 0.75) & (x > 2) & (u < 0.94)
    return _anh(np.where(truc, 1, s), np.where(truc, 1, a))


def sprites():
    """tên, ảnh, neo x, neo y"""
    for i in range(6):
        yield f"y/vuot/{i}", vuot_ho(i), 46, 59
        yield f"y/cao/{i}", vuot_nho(i), 19, 27
    a, b = ranh()
    yield "y/ranh/0", a, 0, 30
    yield "y/ranh/1", b, 0, 30
    for s in (0, 1):
        a, b = nut(11 + s * 6)
        yield f"y/nut/{s}/0", a, 88, 61
        yield f"y/nut/{s}/1", b, 88, 61
    yield "y/vong", vong(), 106, 74
    for i in range(3):
        yield f"y/giap/{i}", giap(i), 23, 25
        yield f"y/long_vu/{i}", long_vu(i), 33, 11


if __name__ == "__main__":
    import sys

    mau = sys.argv[1] if len(sys.argv) > 1 else "#ff6a2a"
    c = np.array([int(mau[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    ds = list(sprites())
    tam = Image.new("RGBA", (1180, 620), (74, 84, 104, 255))
    x = y = cao = 0
    for ten, im, _, _ in ds:
        if x + im.width + 6 > 1180:
            x, y, cao = 0, y + cao + 6, 0
        a = np.asarray(im).astype(float) / 255
        z = a[..., :3]
        a[..., :3] = np.where(z < 0.5, 2 * z * c, 1 - 2 * (1 - z) * (1 - c))
        tam.alpha_composite(Image.fromarray(np.round(a * 255).astype(np.uint8)), (x, y))
        x += im.width + 6
        cao = max(cao, im.height)
    os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra"), exist_ok=True)
    tam = tam.crop((0, 0, 1180, y + cao + 6)).convert("RGB")
    tam.resize((tam.width * 2, tam.height * 2), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra", "vuot.png"))
    print(len(ds), "hình", tam.size)
