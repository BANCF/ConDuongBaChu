"""Vẽ tám ô chất liệu mặt đất (T68, docs/74) thành public/assets/hinh/chat-dat.webp: cỏ, tuyết, đất sỏi, đá lát, cát, đất rừng, băng, ván gỗ.

Mỗi ô 512x512 điểm màn hình, liền mép bốn phía. Màu là hệ số nhân: xám 128 giữ nguyên màu nền, sáng hơn thì tôn lên, tối hơn thì dìm xuống.
Chạy: python -X utf8 cong-cu/hinh/ve_chat_dat.py [ảnh kiểm.png]
"""

import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GOC = Path(__file__).resolve().parents[2]
N = 512
SS = 2
rs = np.random.RandomState(6806)


def nhieu(mu=1.6, lo=1, hi=200, bop=(1, 1), hat=None):
    """Nhiễu liền mép: phổ 1/f^mu giữa hai tần số (số gợn trên cả ô), trả 0..1"""
    r = np.random.RandomState(hat) if hat is not None else rs
    fy = np.fft.fftfreq(N)[:, None] * N * bop[1]
    fx = np.fft.fftfreq(N)[None, :] * N * bop[0]
    f = np.hypot(fx, fy)
    a = np.where((f >= lo) & (f <= hi), 1 / np.maximum(f, 1) ** mu, 0)
    z = np.fft.ifft2(np.fft.fft2(r.randn(N, N)) * a).real
    z = (z - z.mean()) / z.std()
    return np.clip(z * 0.18 + 0.5, 0, 1)


def noi(z, do=1.0):
    """Đánh sáng một mặt gồ ghề, nắng từ góc trái trên: trả quanh 0"""
    dx = np.roll(z, -1, 1) - np.roll(z, 1, 1)
    dy = np.roll(z, -1, 0) - np.roll(z, 1, 0)
    return np.clip((dx * 0.7 + dy) * -do, -1, 1)


def mem(a, r):
    """Làm mờ liền mép"""
    k = np.exp(-0.5 * (np.fft.fftfreq(N)[:, None] ** 2 + np.fft.fftfreq(N)[None, :] ** 2) * (2 * math.pi * r) ** 2)
    if a.ndim == 3:
        return np.dstack([np.fft.ifft2(np.fft.fft2(a[..., c]) * k).real for c in range(a.shape[2])])
    return np.fft.ifft2(np.fft.fft2(a) * k).real


class Ve:
    """Khung vẽ lớn gấp đôi, nét nào chạm mép thì vẽ thêm bản dời một ô để liền mép"""

    def __init__(s, nen):
        s.im = Image.fromarray((np.clip(nen, 0, 1) * 255).astype(np.uint8)).resize((N * SS, N * SS), Image.BICUBIC)
        s.g = ImageDraw.Draw(s.im, "RGBA")

    def hinh(s, pts, mau):
        P = np.array(pts, float)
        x0, y0 = P.min(0)
        x1, y1 = P.max(0)
        for ox in (0, N) if x0 < 0 else (0, -N) if x1 > N else (0,):
            for oy in (0, N) if y0 < 0 else (0, -N) if y1 > N else (0,):
                s.g.polygon([((x + ox) * SS, (y + oy) * SS) for x, y in P], fill=mau)

    def ra(s):
        return np.asarray(s.im.resize((N, N), Image.LANCZOS)).astype(float) / 255


def xam(v, a=255, am=0.0):
    """Màu hệ số: v là độ sáng (0,5 giữ nguyên), am > 0 ngả vàng ấm, < 0 ngả lam"""
    f = lambda q: int(np.clip(q, 0, 1) * 255)
    return (f(v * (1 + am)), f(v * (1 + am * 0.35)), f(v * (1 - am)), a)


def la(v, x, y, dai, nghieng, rong, goc, ngon, am, dam=235):
    """Một lá cỏ cong: ba đoạn, gốc tối ngọn sáng"""
    k = 4
    tam = []
    for i in range(k + 1):
        t = i / k
        tam.append((x + nghieng * dai * t * t, y - dai * (t - 0.16 * abs(nghieng) * t * t), rong * (1 - t) ** 0.7 * (0.75 + 0.6 * t)))
    for i in range(k):
        (a, b, r), (c, d, q) = tam[i], tam[i + 1]
        s = goc + (ngon - goc) * ((i + 0.6) / k)
        v.hinh([(a - r, b), (a + r, b), (c + q, d), (c - q, d)], xam(s, dam, am * (i / k)))


def co():
    """Cỏ: bốn lớp lá chồng nhau theo chiều sâu, mọc thành khóm, lẫn vài lá ba thùy và hoa li ti"""
    khom = nhieu(1.7, 2, 14)
    nen = 0.40 + 0.10 * nhieu(1.2, 6, 90) + 0.05 * khom
    v = Ve(np.dstack([nen] * 3))
    n = 6400
    P = np.c_[rs.rand(n) * N, rs.rand(n) * N]
    P = P[np.argsort(P[:, 1])]
    for x, y in P:
        k = khom[int(y) % N, int(x) % N]
        if rs.rand() > 0.35 + k * 0.9:
            continue
        cao = (6 + 11 * rs.rand() ** 1.4) * (0.65 + 0.7 * k)
        sang = 0.49 + 0.16 * k + rs.normal(0, 0.05)
        la(v, x, y, cao, rs.normal(0.05, 0.38), 1.05 + 0.5 * rs.rand(), sang - 0.17, sang + 0.09, 0.08 + 0.05 * rs.rand())
    for _ in range(70):  # lá ba thùy
        x, y = rs.rand(2) * N
        r = 2.4 + rs.rand() * 1.6
        s = 0.56 + rs.rand() * 0.1
        for q in range(3):
            a = q * math.tau / 3 + rs.rand() * 0.3
            cx, cy = x + math.cos(a) * r, y + math.sin(a) * r * 0.75
            v.hinh([(cx + math.cos(t) * r * 0.8, cy + math.sin(t) * r * 0.62) for t in np.linspace(0, math.tau, 9)], xam(s + 0.03 * q, 240, 0.03))
    return v.ra()


def tuyet():
    """Tuyết: gò mềm gió thổi, gờ mỏng, hạt lấp lánh"""
    z = nhieu(2.1, 2, 40, (1, 1.7)) * 1.0
    a = 0.5 + noi(mem(z, 2.2), 7.5) * 0.10
    go = nhieu(1.5, 5, 60, (1, 2.6))
    a += noi(mem(go, 1.4), 3.2) * 0.055
    a += (nhieu(0.2, 60, 256) - 0.5) * 0.05
    bong = np.dstack([a * 0.985, a, a * 1.02])
    q = rs.rand(N, N)
    lap = mem((q > 0.9992).astype(float), 0.7) * 2.6
    return np.clip(bong + lap[..., None] * 0.55, 0, 1)


def soi(v, n, nho, to, sang=(0.42, 0.66), bet=0.78, dam=1.0, dat=None):
    """Rải sỏi: bóng đổ, thân đa giác méo, mặt sáng phía trái trên"""
    P = np.c_[rs.rand(n) * N, rs.rand(n) * N, nho + (to - nho) * rs.rand(n) ** 3]
    for x, y, r in P[np.argsort(P[:, 1])]:
        if dat is not None and rs.rand() > dat[int(y) % N, int(x) % N]:
            continue
        s = sang[0] + (sang[1] - sang[0]) * rs.rand()
        m = rs.randint(6, 10)
        g = np.sort(rs.rand(m)) * math.tau
        R = r * (0.82 + 0.3 * rs.rand(m))
        vong = lambda k, dx, dy: [(x + dx + math.cos(t) * q * k, y + dy + math.sin(t) * q * k * bet) for t, q in zip(g, R)]
        am = rs.normal(0.02, 0.03)
        v.hinh(vong(1.12, r * 0.22, r * 0.3), xam(0.30, int(150 * dam)))
        v.hinh(vong(1.0, 0, 0), xam(s - 0.09, int(250 * dam), am))
        v.hinh(vong(0.76, -r * 0.1, -r * 0.13), xam(s, int(250 * dam), am))
        if r > 2.2:
            v.hinh(vong(0.4, -r * 0.24, -r * 0.27), xam(s + 0.09, int(200 * dam), am))


def dat_soi():
    """Đường đất: nền nện chặt, vệt mòn, sỏi nhỏ, vụn đá"""
    z = nhieu(1.7, 3, 120)
    a = 0.495 + noi(mem(z, 1.3), 4.2) * 0.09 + (nhieu(1.3, 2, 9) - 0.5) * 0.10 + (nhieu(0.3, 50, 256) - 0.5) * 0.09
    v = Ve(np.dstack([a * 1.01, a, a * 0.985]))
    m = nhieu(1.8, 2, 10)
    soi(v, 900, 0.7, 3.4, dat=np.clip(m * 1.5 - 0.25, 0.1, 1))
    soi(v, 46, 3, 6.4, dat=np.clip(m * 1.6 - 0.3, 0.05, 1))
    return v.ra()


def da_lat():
    """Mặt đá lát: rỗ mịn, vết xước, đường nứt tóc, mảng ố; không kẻ mạch vì nền đã có mạch"""
    a = 0.5 + noi(mem(nhieu(1.2, 8, 200), 0.8), 2.6) * 0.075 + (nhieu(1.5, 3, 16) - 0.5) * 0.15
    r = nhieu(0.4, 60, 256)
    a -= np.clip(r - 0.78, 0, 1) * 0.9
    a += np.clip(0.2 - r, 0, 1) * 0.5
    v = Ve(np.dstack([a, a, a]))
    for _ in range(26):  # nứt tóc
        x, y = rs.rand(2) * N
        h = rs.rand() * math.tau
        for _ in range(rs.randint(5, 14)):
            h += rs.normal(0, 0.55)
            x2, y2 = x + math.cos(h) * 6, y + math.sin(h) * 4.6
            v.hinh([(x, y - 0.55), (x2, y2 - 0.4), (x2, y2 + 0.4), (x, y + 0.55)], xam(0.24, 170))
            v.hinh([(x, y + 0.6), (x2, y2 + 0.5), (x2, y2 + 1.1), (x, y + 1.3)], xam(0.68, 90))
            x, y = x2, y2
    soi(v, 90, 0.7, 1.7, (0.4, 0.62), dam=0.8)
    return v.ra()


def cat():
    """Cát: gợn sóng gió uốn lượn, hạt mịn, vài viên sỏi"""
    yy, xx = np.mgrid[0:N, 0:N] / N * math.tau
    lech = (nhieu(2.0, 1, 7) - 0.5) * 9 + (nhieu(1.6, 4, 24) - 0.5) * 1.6
    p = yy * 30 + xx * 4 + lech * 2.2
    s = np.sin(p) * 0.6 + np.sin(p * 2 + 0.9) * 0.16
    ro = np.clip(nhieu(1.9, 1, 8) * 1.7 - 0.45, 0.12, 1)
    a = 0.5 + np.clip(s, -0.75, 0.6) * 0.115 * ro + noi(mem(nhieu(1.8, 3, 40), 2), 5) * 0.05 + (nhieu(0.1, 80, 256) - 0.5) * 0.10
    v = Ve(np.dstack([a * 1.012, a, a * 0.97]))
    soi(v, 150, 0.6, 2.2, (0.36, 0.6), dam=0.85)
    soi(v, 9, 2.6, 4.6, (0.4, 0.58))
    return v.ra()


def dat_rung():
    """Đất rừng, đất khô: mảng nứt, lá mục, sỏi, vài lá cỏ thưa"""
    n = 70
    P = rs.rand(n, 2) * N
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    xx += (nhieu(1.8, 3, 30) - 0.5) * 46
    yy += (nhieu(1.8, 3, 30) - 0.5) * 46
    d1 = np.full((N, N), 1e9)
    d2 = np.full((N, N), 1e9)
    for x, y in P:
        dx = np.abs((xx - x + N / 2) % N - N / 2)
        dy = np.abs((yy - y + N / 2) % N - N / 2)
        d = np.hypot(dx, dy * 1.25)
        d2 = np.minimum(d2, np.maximum(d1, d))
        d1 = np.minimum(d1, d)
    ke = np.clip(1 - (d2 - d1) / 3.4, 0, 1)
    ro = np.clip(nhieu(1.8, 2, 9) * 2.1 - 0.75, 0, 1)
    a = 0.5 + noi(mem(nhieu(1.6, 3, 110), 1.2), 4.6) * 0.10 + (nhieu(0.3, 50, 256) - 0.5) * 0.09 + (nhieu(1.6, 2, 9) - 0.5) * 0.12
    a -= ke * ro * 0.20
    a += np.roll(ke, (2, 1), (0, 1)) * ro * (1 - ke) * 0.10
    v = Ve(np.dstack([a * 1.005, a, a * 0.985]))
    soi(v, 420, 0.7, 3.2)
    soi(v, 24, 3, 5.6)
    khom = nhieu(1.8, 2, 10)
    for x, y in sorted((rs.rand(2) * N for _ in range(1500)), key=lambda p: p[1]):
        k = khom[int(y) % N, int(x) % N]
        if k > 0.56:
            la(v, x, y, 5 + 7 * rs.rand(), rs.normal(0, 0.45), 1.0, 0.36, 0.60 + 0.08 * rs.rand(), 0.07, 215)
    for _ in range(80):  # lá mục
        x, y = rs.rand(2) * N
        h, r = rs.rand() * math.tau, 2.2 + rs.rand() * 2.2
        c, s = math.cos(h), math.sin(h)
        q = [(-1, 0), (-0.3, 0.45), (0.5, 0.38), (1, 0), (0.5, -0.38), (-0.3, -0.45)]
        v.hinh([(x + (a * c - b * s) * r + 0.6, y + (a * s + b * c) * r * 0.8 + 0.8) for a, b in q], xam(0.3, 120))
        v.hinh([(x + (a * c - b * s) * r, y + (a * s + b * c) * r * 0.8) for a, b in q], xam(0.46 + 0.16 * rs.rand(), 225, 0.10))
    return v.ra()


def bang():
    """Băng: mặt nhẵn, vết nứt trắng tỏa nhánh, bọt khí"""
    a = 0.49 + noi(mem(nhieu(2.0, 2, 30), 3), 8) * 0.07 + (nhieu(1.8, 2, 12) - 0.5) * 0.12
    v = Ve(np.dstack([a * 0.985, a, a * 1.015]))

    def nut(x, y, h, dai, day):
        for i in range(dai):
            h += rs.normal(0, 0.32)
            x2, y2 = x + math.cos(h) * 8, y + math.sin(h) * 6.4
            q = day * (1 - i / dai) + 0.25
            v.hinh([(x, y + q * 0.6), (x2, y2 + q * 0.6), (x2, y2 + q * 1.8), (x, y + q * 1.9)], xam(0.34, 120, -0.04))
            v.hinh([(x, y - q), (x2, y2 - q * 0.8), (x2, y2 + q * 0.8), (x, y + q)], xam(0.74, 190, -0.05))
            if dai > 5 and rs.rand() < 0.28:
                nut(x2, y2, h + (0.8 if rs.rand() < 0.5 else -0.8), dai // 2, day * 0.6)
            x, y = x2, y2

    for _ in range(15):
        nut(*(rs.rand(2) * N), rs.rand() * math.tau, rs.randint(7, 17), 0.9 + rs.rand() * 0.5)
    for _ in range(150):
        x, y = rs.rand(2) * N
        r = 0.6 + rs.rand() ** 3 * 2.2
        v.hinh([(x + math.cos(t) * r, y + math.sin(t) * r * 0.8) for t in np.linspace(0, math.tau, 9)], xam(0.64, 110, -0.03))
    return v.ra()


def go():
    """Ván gỗ (T77): thớ chạy dọc theo chiều dài ván, uốn quanh mắt gỗ, vết nứt mảnh, chỗ mòn sáng"""
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    lech = (nhieu(2.0, 1, 12, (1, 3)) - 0.5) * 26
    mat = np.zeros((N, N))
    for _ in range(26):  # mắt gỗ đẩy thớ dạt sang hai bên
        x, y = rs.rand(2) * N
        r = 3.5 + rs.rand() * 4
        dx = (xx - x + N / 2) % N - N / 2
        dy = ((yy - y + N / 2) % N - N / 2) / 2.3
        d = np.hypot(dx, dy)
        lech += np.sign(dx) * r * 1.5 * np.exp(-((d / (r * 2.1)) ** 2)) * np.clip(np.abs(dx) / 1.5, 0, 1)
        mat = np.maximum(mat, np.clip(1.25 - d / (r * 0.62), 0, 1))
    p = (xx - lech) / N * math.tau
    s = np.sin(p * 46) * 0.5 + np.sin(p * 83 + 1.3) * 0.32 + np.sin(p * 131 + 0.4) * 0.2
    tho = nhieu(0.9, 10, 170, (1, 60))
    a = 0.5 + s * 0.07 + (tho - 0.5) * 0.24 + (nhieu(1.6, 2, 14, (1, 2.5)) - 0.5) * 0.16
    a -= mat * 0.17
    v = Ve(np.dstack([a * 1.02, a, a * 0.97]))
    for _ in range(70):  # nứt dọc thớ, bên phải có gờ sáng
        x, y = rs.rand(2) * N
        for _ in range(rs.randint(2, 7)):
            x2, y2 = x + rs.normal(0, 0.8), y + 7
            v.hinh([(x - 0.6, y), (x + 0.5, y), (x2 + 0.5, y2), (x2 - 0.6, y2)], xam(0.22, 190))
            v.hinh([(x + 0.6, y), (x + 1.3, y), (x2 + 1.3, y2), (x2 + 0.6, y2)], xam(0.66, 110, 0.04))
            x, y = x2, y2
    return v.ra()


def can(a):
    """Bỏ chênh sáng tối cỡ lớn (đã có trong nền), đưa trung bình về 0,5"""
    a = a.astype(float)
    x = mem(a.mean(-1), 46)
    a = a - (x - x.mean())[..., None] * 0.6
    return np.clip(a - a.mean((0, 1)) + 0.5, 0.02, 0.98)


O = [can(f()) for f in (co, tuyet, dat_soi, da_lat, cat, dat_rung, bang, go)]
im = Image.fromarray((np.concatenate(O, 1) * 255).round().astype(np.uint8))
f = GOC / "public/assets/hinh/chat-dat.webp"
im.save(f, quality=72, method=6)
print(im.size, f.stat().st_size // 1000, "KB")
if len(sys.argv) > 1:
    MAU = ["#7aa562", "#b1c7d4", "#bd9d72", "#8596a8", "#c69861", "#414c50", "#2b4068", "#91633f"]
    k = 420
    o = np.zeros((k * 2, k * 4, 3))
    q = np.asarray(Image.open(f)).astype(float) / 255
    for i, m in enumerate(MAU):
        c = np.array([int(m[j : j + 2], 16) for j in (1, 3, 5)]) / 255
        o[i // 4 * k : i // 4 * k + k, i % 4 * k : i % 4 * k + k] = np.clip(c * q[:k, i * N : i * N + k] * 2, 0, 1)
    Image.fromarray((o * 255).astype(np.uint8)).save(sys.argv[1])
