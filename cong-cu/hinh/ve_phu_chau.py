"""Vật cảnh của Thượng Không Phù Châu (T49, docs/54), dự án tự vẽ: thuyền mây, cối gió, cột diều, đèn gió, cổng và cột ngọc trắng, mảnh điện trôi, sao rơi, lúa, bù nhìn, tổ bướm sao, đảo nhỏ và mây trôi trong khoảng không.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vat-phu-chau.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_quai_troi import MAY, NGOC, SAO, SON, TRE, VANG, V, chong, uon

DA = ["#3e4658", "#5c6679", "#828d9f", "#aab4c2", "#d2dae2"]
DAT = ["#4a3a3c", "#6c5450", "#937464", "#b89880"]
CO = ["#2c5a48", "#478058", "#74aa62", "#b0d67c"]
CO_DEM = ["#2a2a4c", "#40406c", "#5c5c92", "#8a84c0"]
DA_DEM = ["#1c1c30", "#2e2e4a", "#444466", "#5e5e84"]
GO = ["#3c2620", "#64402c", "#8f603a", "#bc8a54", "#e0b67c"]
VAI = ["#8a5a44", "#c89468", "#ecd2a0", "#fff4d8"]
SAOX = ["#1c3a78", "#3c78c4", "#84c8f4", "#e0fbff", "#ffffff"]
TO = ["#8a86ac", "#bcb8d8", "#e4e2f4", "#ffffff"]


def may_cum(v, ds, sang=0.62):
    for x, y, r in ds:
        v.bau(x, y, r, r * 0.72, MAY, sang, 0.4)


def thuyen_may():
    """Thuyền gỗ hai buồm cánh dơi, mũi cong, đáy tựa trên mây."""
    v = V(1, 132, 128)
    # cột và buồm
    for x, y0, y1, r in ((50, 12, 92, 30), (88, 26, 92, 22)):
        v.to(v.net(x, y0, x, y1, 1.7), GO, 0.62 - (v.xx - x) / 5)
        n = 5
        for i in range(n):  # nan buồm và mảnh vải
            t0, t1 = i / n, (i + 1) / n
            ya, yb = y0 + 6 + (y1 - y0 - 28) * t0, y0 + 6 + (y1 - y0 - 28) * t1
            ra, rb = r * (0.52 + 0.55 * math.sin(math.pi * (0.16 + t0 * 0.62))), r * (0.52 + 0.55 * math.sin(math.pi * (0.16 + t1 * 0.62)))
            m = v.da_giac([(x - ra * 0.5, ya), (x + ra, ya - 6), (x + rb, yb - 6), (x - rb * 0.5, yb)])
            v.to(m, VAI if i % 2 else ["#9c3a34", "#cc5a44", "#ec9068", "#ffcaa0"], 0.72 - (v.xx - x) / 80 - (v.yy - ya) / 60 + (v.n - 0.5) * 0.2)
            v.to(v.net(x - ra * 0.5, ya, x + ra, ya - 6, 0.9), GO, 0.75)
        v.to(v.net(x - rb * 0.5, yb, x + rb, yb - 6, 0.9), GO, 0.75)
    v.to(v.da_giac([(50, 8), (64, 11), (50, 16)]), SON, 0.7)
    # thân thuyền
    m = v.da_giac(uon([(10, 78), (30, 90), (66, 93), (100, 90), (124, 72), (118, 92), (102, 107), (66, 111), (34, 107), (16, 94), (10, 78)], 60))
    v.to(m, GO, 0.72 - (v.yy - 92) / 34 + np.sin((v.yy + (v.xx - 66) ** 2 / 260) * 1.25) * 0.09 + (v.n - 0.5) * 0.18)
    for a, b in (((10, 78), (30, 90)), ((30, 90), (66, 93)), ((66, 93), (100, 90)), ((100, 90), (124, 72))):
        v.to(v.net(*a, *b, 1.7), VANG, 0.6)
    for x in (34, 50, 66, 82, 98):  # vòng đồng
        v.to(np.hypot(v.xx - x, v.yy - 99) < 2.8, VANG, 0.7)
        v.to(np.hypot(v.xx - x, v.yy - 99) < 1.4, GO, 0.1)
    v.ong([(124, 73), (128, 66), (124, 60), (119, 63)], 2.2, 1, VANG, 0.7, 12)  # mũi cuộn
    v.to(v.net(18, 84, 18, 66, 1.1), GO, 0.6)
    v.bau(18, 64, 4, 5, ["#a83a20", "#f08a34", "#ffd868", "#fff6cc"], 0.8)
    v.vien()
    d = V(1, 132, 128)
    may_cum(d, ((16, 110, 11), (36, 114, 14), (60, 117, 14), (84, 115, 15), (106, 111, 12), (120, 107, 8), (48, 119, 10), (72, 121, 9), (96, 119, 9)))
    d.vien((110, 134, 172, 255))
    return chong(v, d)


def coi_gio():
    """Cối gió trục đứng kiểu xưa: tám cánh buồm dựng quanh một cột cao, dưới là bệ đá và cối xay."""
    v = V(1, 124, 140)
    cx = 62
    # bệ đá tám cạnh
    m = v.da_giac([(28, 118), (44, 110), (80, 110), (96, 118), (96, 128), (80, 135), (44, 135), (28, 128)])
    v.to(m, DA, 0.66 - (v.xx - cx) / 120 - (v.yy > 121) * 0.24 + (v.n - 0.5) * 0.16)
    v.to(m & (np.abs(v.yy - 121 - np.clip(np.abs(v.xx - cx) - 18, 0, 20) * -0.42) < 0.7), DA, 0.95)
    for x in (44, 62, 80):
        v.to(m & (np.abs(v.xx - x) < 0.6) & (v.yy > 122), DA, 0.1)
    v.vien()
    lop = [v]
    R, r = 44, 13
    canh = sorted(range(8), key=lambda i: math.sin(0.32 + i * math.pi / 4))

    def vong(y, nua):
        c = V(1, 124, 140)
        d = np.abs(np.hypot((c.xx - cx) / R, (c.yy - y) / r) - 1)
        m = (d < 0.05) & ((c.yy >= y) if nua else (c.yy < y))
        c.to(m, GO, 0.72 if nua else 0.4)
        for i in range(8):
            a = 0.32 + i * math.pi / 4
            if (math.sin(a) >= 0) == nua:
                c.to(c.net(cx, y, cx + math.cos(a) * R, y + math.sin(a) * r, 0.9), GO, 0.62 if nua else 0.4)
        return c.vien()

    def buom(i):
        a = 0.32 + i * math.pi / 4
        x, y = cx + math.cos(a) * R, math.sin(a) * r
        c = V(1, 124, 140)
        dx = math.cos(a + 1.2) * 13  # cánh xoay hứng gió
        dy = math.sin(a + 1.2) * 4
        q = c.da_giac([(x, 34 + y), (x + dx, 38 + y + dy), (x + dx, 90 + y + dy), (x, 94 + y)])
        s = 0.80 + math.sin(a) * 0.14 - (0.12 if dx < 0 else 0)
        c.to(q, VAI if i % 2 else ["#9c3a34", "#cc5a44", "#ec9068", "#ffcaa0"], s - (c.yy - 40 - y) / 240 + (c.n - 0.5) * 0.16)
        for k in range(5):  # nẹp tre
            c.to(c.net(x, 40 + y + k * 12, x + dx, 43 + y + dy + k * 11, 0.75), GO, 0.62)
        c.to(c.net(x, 30 + y, x, 98 + y, 1.2), GO, 0.6 + math.sin(a) * 0.16)
        return c.vien()

    lop += [vong(92, False), vong(36, False)]
    lop += [buom(i) for i in canh if math.sin(0.32 + i * math.pi / 4) < 0]
    t = V(1, 124, 140)  # cột giữa, chóp đồng, lá cờ
    t.to(t.net(cx, 12, cx, 116, 2.6), GO, 0.7 - (t.xx - cx) / 8)
    t.to((np.abs(t.xx - cx) < 9) & (np.abs(t.yy - 113) < 5), DA, 0.76 - (t.xx - cx) / 24)
    t.to((np.abs(t.xx - cx) < 11) & (np.abs(t.yy - 107) < 1.8), VANG, 0.7 - (t.xx - cx) / 40)
    t.bau(cx, 12, 3.6, 4.4, VANG, 0.8)
    t.to(t.da_giac([(cx + 1, 3), (cx + 17, 6), (cx + 11, 9), (cx + 17, 12), (cx + 1, 13)]), SON, 0.72)
    lop += [t.vien(), vong(92, True), vong(36, True)]
    lop += [buom(i) for i in canh if math.sin(0.32 + i * math.pi / 4) >= 0]
    return chong(*lop)


def cot_dieu():
    """Cột neo ba con diều đang bay."""
    v = V(1, 84, 128)
    v.to(v.net(40, 70, 40, 122, 2.0), GO, 0.66 - (v.xx - 40) / 7)
    v.to(v.da_giac([(32, 118), (48, 118), (52, 125), (28, 125)]), DA, 0.62 - (v.xx - 40) / 36)
    v.to(v.net(31, 82, 49, 82, 1.2), GO, 0.6)
    for x, y, s, mau, q in ((20, 30, 1.0, SON, 0.12), (56, 16, 1.15, ["#16305c", "#2c5a9c", "#62a0d8", "#c0e4f8"], -0.10), (64, 54, 0.85, ["#7a4a10", "#d08c1c", "#ffcc48", "#fff2b0"], 0.2)):
        v.vet([(40, 82), ((x + 40) / 2 + 3, (y + 82) / 2 + 5), (x, y + 4)], 0.5, 0.45, "#e8dcc0", 18)
        for i in range(3):
            v.ong([(x + (i - 1) * 2, y + 8 * s), (x + (i - 1) * 4 + 3, y + 15 * s), (x + (i - 1) * 3 - 2, y + 23 * s)], 0.9, 0.55, mau if i % 2 else VAI, 0.7, 14)
        R = lambda a, b: (x + (a * math.cos(q) - b * math.sin(q)) * s, y + (a * math.sin(q) + b * math.cos(q)) * s)
        m = v.da_giac([R(0, -11), R(13, -4), R(10, 3), R(3, 4), R(0, 11), R(-3, 4), R(-10, 3), R(-13, -4)])
        v.to(m, mau, 0.72 - (v.yy - y) / 40 - (v.xx - x) / 60)
        v.to(m & (np.hypot(v.xx - x, v.yy - y) < 3.4 * s), VAI, 0.85)
        v.to(m & (np.hypot(v.xx - x, v.yy - y) < 1.6 * s), mau, 0.3)
        v.to(m & (v.net(*R(-13, -4), *R(13, -4), 0.7) | v.net(*R(0, -11), *R(0, 11), 0.6)), TRE, 0.6)
    return v.vien().anh()


def den_gio(sang=False):
    """Đèn gió: trụ đá, lồng đồng có vành chong chóng; sáng lên thì lửa trắng xanh."""
    v = V(1, 60, 104)
    v.to(v.da_giac([(18, 98), (42, 98), (39, 90), (21, 90)]), DA, 0.5 - (v.xx - 30) / 50)
    v.to(v.da_giac([(24, 90), (36, 90), (34.4, 54), (25.6, 54)]), DA, 0.72 - (v.xx - 30) / 20 + (v.n - 0.5) * 0.2)
    for y in (62, 74, 85):
        v.to((np.abs(v.yy - y) < 1.2) & (np.abs(v.xx - 30) < 6.4), VANG, 0.6 - (v.xx - 30) / 20)
    v.vet([(27, 68), (31, 71), (28, 79), (32, 82)], 0.7, 0.6, "#8fe0f0" if sang else "#4a5468", 14)
    LUA = ["#2c8cb4", "#7cdcf0", "#e4ffff", "#ffffff"]
    if sang:
        v.to(np.hypot(v.xx - 30, (v.yy - 38) * 0.85) < 12, LUA, 0.9 - np.hypot(v.xx - 30, v.yy - 40) / 17)
        v.to(v.da_giac([(24, 46), (25, 36), (28, 30), (30, 22), (33, 31), (36, 38), (35, 46), (30, 49)]), LUA, 1)
    else:
        v.to(np.hypot(v.xx - 30, (v.yy - 38) * 0.85) < 12, ["#141a28", "#222c40", "#38465e"], 0.6 - (v.yy - 36) / 40)
        v.to(v.da_giac([(26, 48), (28, 43), (32, 42), (34, 48)]), ["#2a2024", "#4a3a3a"], 0.6)
    for x in (-11.5, -4, 4, 11.5):
        v.to(np.abs(v.xx - 30 - x * np.sqrt(np.clip(1 - ((v.yy - 38) / 15) ** 2, 0, 1))) * (np.abs(v.yy - 38) < 14.6) + (np.abs(v.yy - 38) >= 14.6) * 9 < 0.85, VANG, 0.55 - x / 40)
    v.to((np.abs(v.yy - 52.4) < 2.0) & (np.abs(v.xx - 30) < 9), VANG, 0.6 - (v.xx - 30) / 30)
    v.to(v.da_giac([(18, 25), (30, 15), (42, 25), (38, 27), (22, 27)]), VANG, 0.72 - (v.xx - 30) / 40)
    v.to(v.net(30, 6, 30, 16, 1.0), VANG, 0.7)
    v.vien()
    c = V(1, 60, 104)  # chong chóng trên chóp
    for i in range(6):
        a = i * math.pi / 3 + (0.3 if sang else 0)
        c.to(c.da_giac([(30, 9), (30 + math.cos(a) * 12, 9 + math.sin(a) * 6.6), (30 + math.cos(a + 0.62) * 10, 9 + math.sin(a + 0.62) * 5.6)]), LUA if sang else VAI, 0.75 - i * 0.05)
    c.bau(30, 9, 2, 1.8, VANG, 0.8)
    return chong(v, c.vien())


TRANG = ["#6c84a0", "#9ab0c4", "#c6d6e0", "#ecf4f4", "#ffffff"]


def cot_trang(gay=False):
    v = V(1, 44, 58 if gay else 112)
    H = v.h
    v.to(v.da_giac([(8, H - 6), (36, H - 6), (33, H - 14), (11, H - 14)]), TRANG, 0.56 - (v.xx - 22) / 50)
    top = 14 if gay else 16
    m = (np.abs(v.xx - 22) < 9) & (v.yy > top) & (v.yy < H - 13)
    if gay:
        m &= v.yy > top + (v.xx - 13) * 0.9 + np.sin(v.xx * 1.7) * 2.4
    v.to(m, TRANG, 0.80 - (v.xx - 14) / 24 + np.cos((v.xx - 22) * 1.5) * 0.09)
    for y in range(H - 24, top + 10, -20):  # mây khắc quấn thân
        P = [(12.6 + t * 19, y - t * 9 + math.sin(t * 9) * 2) for t in np.linspace(0, 1, 12)]
        for a, b in zip(P, P[1:]):
            v.to(m & v.net(*a, *b, 1.4), VANG, 0.6 - (a[0] - 22) / 40)
    if not gay:
        for y, w in ((14, 13), (9, 15.6)):
            v.to((np.abs(v.yy - y) < 2.8) & (np.abs(v.xx - 22) < w), TRANG if y > 10 else VANG, 0.72 - (v.xx - 22) / 40)
    else:
        v.vet([(18, 24), (21, 30), (18, 36), (23, 43)], 0.7, 0.6, "#6cd8e8", 12)
    return v.vien().anh()


def cong_ngoc():
    """Cổng điện ngọc trắng, nửa bên phải gãy, mảnh vỡ còn lơ lửng."""
    v = V(1, 156, 124)
    for x in (34, 122):
        top = 34 if x < 80 else 58
        v.to((np.abs(v.xx - x) < 15) & (v.yy > 108) & (v.yy < 118), TRANG, 0.5 - (v.xx - x) / 60)
        m = (np.abs(v.xx - x) < 9.6) & (v.yy > top + (0 if x < 80 else np.sin(v.xx * 1.3) * 3 + (v.xx - x) * 0.7)) & (v.yy < 109)
        v.to(m, TRANG, 0.8 - (v.xx - x + 8) / 26 + np.cos((v.xx - x) * 1.4) * 0.08)
        for y in (100, 82, 64):
            v.to(m & (np.abs(v.yy - y) < 1.3), VANG, 0.62 - (v.xx - x) / 30)
    # xà ngang và mái, đứt ở bên phải
    dut = v.xx < 100 + np.sin(v.yy * 0.9) * 4
    v.to((v.yy > 38) & (v.yy < 50) & (v.xx > 16) & dut, TRANG, 0.72 - (v.yy - 38) / 26 - (v.xx - 60) / 300)
    v.to((np.abs(v.yy - 44) < 1.1) & (v.xx > 20) & dut, VANG, 0.66)
    q = v.da_giac(uon([(4, 34), (20, 26), (36, 14), (116, 14), (132, 26), (148, 34), (76, 39), (4, 34)], 50)) & (v.xx < 94 + np.sin(v.yy * 0.8) * 5)
    v.to(q, ["#2c5468", "#4c8494", "#84bcbc", "#c8ece0"], 0.8 - (v.yy - 12) / 60 + np.sin(v.xx * 1.15) * 0.15)
    v.to(v.net(36, 13, 90, 13, 1.7), VANG, 0.7)
    v.ong([(36, 14), (28, 10), (27, 4)], 1.9, 0.8, VANG, 0.7, 8)
    v.to((np.abs(v.xx - 72) < 15) & (np.abs(v.yy - 44) < 7), ["#17324c", "#2a5c7c", "#4c88a0"], 0.62)
    for x in (64, 72, 80):  # ba chữ mòn, chỉ còn nét
        v.to((np.abs(v.xx - x) < 2.2) & ((np.abs(v.yy - 41.5) < 0.6) | (np.abs(v.yy - 46) < 0.6) | ((np.abs(v.xx - x) < 0.6) & (np.abs(v.yy - 44) < 4))), VANG, 0.8)
    v.vien()
    f = V(1, 156, 124)
    for x, y, r, a in ((111, 40, 9, 0.4), (128, 30, 10, -0.3), (143, 46, 6, 0.9), (112, 20, 6, 1.4), (134, 14, 4.6, 0.2)):
        pts = [(x + math.cos(a + t) * r * k, y + math.sin(a + t) * r * k * 0.72) for t, k in ((0, 1.1), (0.9, 0.8), (1.9, 1), (3.0, 1.15), (4.0, 0.75), (5.1, 1))]
        f.to(f.da_giac(pts), TRANG, 0.8 - (f.yy - y) / (r * 2.4) - (f.xx - x) / (r * 6))
        f.to(f.da_giac(pts) & (np.abs(f.yy - y + (f.xx - x) * 0.3) < 0.8), VANG, 0.6)
    f.vien()
    return chong(v, f)


def manh_ngoc(nho=False):
    """Mảnh điện trôi cách mặt đất, có bóng dưới chân."""
    v = V(1, 40 if nho else 66, 54 if nho else 94)
    cx, k = v.w / 2, 0.6 if nho else 1.0
    b = V(1, v.w, v.h)
    b.a[np.hypot((b.xx - cx) / (15 * k), (b.yy - v.h + 8) / (4.6 * k)) < 1] = (18, 26, 48, 96)
    y0 = v.h * (0.40 if nho else 0.46)
    pts = [(cx + a * k, y0 + c * k) for a, c in ((-24, -16), (-8, -25), (15, -22), (25, -8), (17, 10), (4, 27), (-7, 15), (-20, 8))]
    m = v.da_giac(pts)
    v.to(m, TRANG, 0.80 - (v.yy - y0) / (56 * k) - (v.xx - cx) / (80 * k) + (v.n - 0.5) * 0.2)
    mat = v.da_giac([(cx + a * k, y0 + c * k) for a, c in ((-24, -16), (-8, -25), (15, -22), (25, -8), (6, -6), (-14, -8))])
    v.to(m & mat, TRANG, 1.0 - (v.xx - cx) / (90 * k))
    v.to(m & ~mat & (np.abs(v.yy - y0 - 2 * k - (v.xx - cx) * 0.1) < 1.3), VANG, 0.64)
    if not nho:
        v.vet([(cx - 12, y0 + 6), (cx - 5, y0 + 10), (cx - 6, y0 + 17)], 0.8, 0.6, "#6cd8e8", 10)
        v.vet([(cx + 9, y0 + 1), (cx + 6, y0 + 8), (cx + 9, y0 + 14)], 0.8, 0.6, "#6cd8e8", 10)
        v.to(v.net(cx - 6, y0 - 17, cx + 12, y0 - 14, 0.7) | v.net(cx - 12, y0 - 12, cx + 14, y0 - 9, 0.7), NGOC, 0.3)
    v.vien()
    if nho:
        return chong(b, v)
    c = V(1, v.w, v.h)
    for x, y, h in ((cx - 10, y0 - 13, 17), (cx + 11, y0 - 15, 11)):  # hai cột còn dính trên mặt điện
        q = (np.abs(c.xx - x) < 3.6) & (c.yy < y) & (c.yy > y - h + (c.xx - x) * 0.8)
        c.to(q, TRANG, 0.82 - (c.xx - x) / 9)
        c.to(q & (np.abs(c.yy - y + 4) < 0.9), VANG, 0.7)
        c.to((np.abs(c.xx - x) < 5) & (np.abs(c.yy - y) < 1.4), TRANG, 0.6)
    c.vien()
    return chong(b, v, c)


def sao_roi(nho=False):
    """Mảnh sao rơi cắm xuống đất: tinh thể xanh lõi vàng, đất quanh nứt."""
    v = V(1, 46 if nho else 84, 46 if nho else 96)
    cx, H = v.w / 2, v.h
    k = 0.52 if nho else 1.0
    m = np.hypot((v.xx - cx) / (36 * k), (v.yy - H + 13 * k + 2) / (10 * k)) < 1
    v.to(m, ["#161428", "#282444", "#443c68", "#6a5e94"], 0.6 - (v.yy - H + 14 * k) / (22 * k))
    for a, dai, r in ((-1.02, 44, 7), (-2.14, 40, 7), (-0.62, 30, 6), (-2.55, 28, 6), (-1.72, 56, 9), (-1.36, 74, 12)):
        ca, sa = math.cos(a), math.sin(a)
        x0, y0 = cx + ca * 6 * k, H - 13 * k
        R = lambda u, w: (x0 + (ca * u - sa * w) * k, y0 + (sa * u + ca * w) * k)
        P = [R(-4, -r * 0.7), R(dai * 0.68, -r), R(dai, 0), R(dai * 0.68, r), R(-4, r * 0.7)]
        q = v.da_giac(P)
        w = ((v.xx - x0) * -sa + (v.yy - y0) * ca) / (r * k)
        u = ((v.xx - x0) * ca + (v.yy - y0) * sa) / (dai * k)
        v.to(q, SAOX, 0.66 + np.where(w * (1 if ca < 0 else -1) > 0.1, 0.22, -0.18) - u * 0.12 + (v.n - 0.5) * 0.16)
        v.to(q & (np.abs(w) < 0.22) & (u < 0.72) & (u > 0.05), SAO, 0.9 - u * 0.5)
        o = q & ~v.da_giac([R(-3, -r * 0.7 + 1.1 / k), R(dai * 0.68, -r + 1.1 / k), R(dai - 1.6 / k, 0), R(dai * 0.68, r - 1.1 / k), R(-3, r * 0.7 - 1.1 / k)])
        v.to(o, SAOX, 0.24)
    return v.vien().anh()


def lua(hat=1):
    """Khóm lúa mây chín."""
    v = V(1, 30, 24)
    rs = np.random.RandomState(hat)
    for i in range(9):
        x = 5 + i * 2.5 + rs.uniform(-0.8, 0.8)
        dx, h = (x - 15) * 0.32 + rs.uniform(-1.4, 1.4), rs.uniform(12, 16)
        v.ong([(x, 21), (x + dx * 0.4, 21 - h * 0.6), (x + dx, 21 - h)], 0.8, 0.6, CO, 0.62 + (i % 3) * 0.12, 8)
        v.ong([(x + dx, 21 - h), (x + dx * 1.5 + 1, 20.6 - h), (x + dx * 1.8 + 2.2, 23.6 - h)], 1.2, 0.9, VANG, 0.72, 6)
    return v.vien((40, 58, 44, 255)).anh()


def bu_nhin():
    v = V(1, 48, 62)
    v.to(v.net(24, 24, 24, 58, 1.4), GO, 0.6)
    v.to(v.net(6, 27, 42, 25, 1.2), GO, 0.62)
    m = v.da_giac([(15, 24), (33, 24), (36, 45), (30, 42), (27, 46), (22, 42), (17, 46), (12, 43)])
    v.to(m, ["#2c4468", "#466c98", "#7ca0c0", "#b8d0dc"], 0.72 - (v.xx - 24) / 34 - (v.yy - 34) / 50)
    v.to(v.da_giac([(7, 24), (15, 24), (14, 31), (8, 33)]) | v.da_giac([(41, 23), (33, 24), (34, 31), (40, 32)]), ["#2c4468", "#466c98", "#7ca0c0"], 0.6)
    v.to(m & (np.abs(v.yy - 36) < 1.4), SON, 0.7)
    v.bau(24, 17, 6.4, 6.4, VAI, 0.74)
    v.to(v.da_giac([(9, 15), (24, 4), (39, 15), (24, 18)]), TRE, 0.74 - (v.xx - 24) / 40 + np.sin(v.xx * 1.4) * 0.1)
    v.vien()
    for x in (21.4, 26.8):
        v.cham(x, 18.6, 0.9, "#2a1c20")
    v.vet([(21.4, 21.4), (24, 22.4), (26.8, 21.2)], 0.5, 0.5, "#7a3030", 6)
    return v.anh()


def to_nga(co=True):
    """Sợi chỉ khâu trời căng ngang; co: bướm sao còn làm tổ trên đó, sợi võng xuống."""
    v = V(1, 176, 150)
    vong = 26 if co else 3
    P = [(x, 34 + vong * math.sin(math.pi * (x / 176)) + math.sin(x * 0.5) * 0.4) for x in range(-4, 184, 6)]
    for a, b in zip(P, P[1:]):  # sợi chỉ xoắn hai tao
        v.to(v.net(*a, *b, 2.4), ["#6a5aa8", "#a898e0", "#e8e0ff", "#ffffff"], 0.62 - (v.yy - a[1]) / 7 + np.sin(v.xx * 0.9 + v.yy * 0.7) * 0.2)
    for x, cao in ((16, 0), (160, 0)):  # hai mỏm đá buộc sợi
        m = v.da_giac([(x - 13, 146), (x - 9, 70), (x - 7, 34), (x + 1, 26), (x + 8, 36), (x + 9, 74), (x + 14, 146)])
        v.to(m, ["#1e1a38", "#342e58", "#544c80", "#8078ac"], 0.72 - (v.xx - x) / 30 + (v.n - 0.5) * 0.4 - (v.yy - 90) / 400)
        for y in (38, 42, 46):
            v.to(m & (np.abs(v.yy - y - (v.xx - x) * 0.12) < 1.2), ["#a898e0", "#e8e0ff", "#ffffff"], 0.7)
    v.vien()
    if not co:
        for x in (52, 88, 124):  # vài sợi tơ còn vương
            v.vet([(x, 37), (x + 2, 48), (x - 1, 58)], 0.6, 0.4, "#d8d0f4", 10)
        return v.anh()
    t = V(1, 176, 150)
    m = t.bau(88, 92, 34, 40, TO, 0.74, 0.34)
    for i in range(11):  # vòng tơ quấn
        y = 58 + i * 7
        r = 34 * math.sqrt(max(0, 1 - ((y - 92) / 40) ** 2))
        t.vet([(88 - r, y - 1), (88 - r * 0.3, y + 4.4), (88 + r * 0.4, y + 4), (88 + r, y - 2)], 0.6, 0.6, "#b4aed2" if i % 2 else "#ffffff", 20)
    q = np.hypot((t.xx - 88) / 11, (t.yy - 100) / 15)
    t.to(q < 1, ["#0c0a20", "#1c1640", "#382c78"], 0.7 - q * 0.6)
    for x, y in ((84, 96), (92, 103), (86, 108), (91, 92)):  # trứng sáng như sao
        t.to(np.hypot(t.xx - x, t.yy - y) < 2.4, SAO, 0.8)
        t.cham(x - 0.5, y - 0.6, 0.8, "#ffffff")
    for x, y, k in ((60, 62, 1), (116, 62, -1), (74, 54, 1), (102, 54, -1)):  # dây tơ treo tổ vào sợi chỉ
        t.vet([(x + k * 8, y + 14), (x, y - 2), (x - k * 4, y - 8)], 1.0, 0.6, "#e4e2f4", 12)
    t.vien((58, 52, 98, 255))
    rs = np.random.RandomState(4)
    for _ in range(26):
        t.cham(rs.uniform(56, 120), rs.uniform(56, 134), 0.6, ["#ffd060", "#fff2b0"][rs.randint(2)])
    return chong(v, t)


def dao_nho(hat=1, dem=False):
    """Đảo con trôi xa trong khoảng không: mặt cỏ, đáy đá nhọn. dem: đá đen, rêu tím cho Lôi Trì và Đoạn Tinh Nhai."""
    CO_, DA_ = (CO_DEM, DA_DEM) if dem else (CO, DAT if hat == 1 else DA)
    rs = np.random.RandomState(hat * 17)
    W, H = (92, 88) if hat == 1 else (64, 60)
    v = V(1, W, H)
    cx, r = W / 2, W * 0.40
    day = [(cx - r, H * 0.36)]
    for i in range(1, 8):
        u = i / 8 * 2 - 1
        day.append((cx + u * r, H * (0.44 + 0.46 * (1 - abs(u)) ** 0.8) + rs.uniform(-4, 4)))
    m = v.da_giac([*day, (cx + r, H * 0.36)])
    v.to(m, DA_, 0.72 - (v.yy - H * 0.36) / (H * 0.8) - (v.xx - cx) / (W * 1.8) + np.sin(v.xx * 0.55 + v.n * 5) * 0.16)
    m = np.hypot((v.xx - cx) / (r * 1.04), (v.yy - H * 0.35) / (H * 0.115)) < 1
    v.to(m, CO_, 0.72 - (v.yy - H * 0.35) / 24 + (v.n - 0.5) * 0.3)
    for i in range(7):  # cỏ rủ mép
        x = cx - r + (i + 0.5) * r * 2 / 7
        y = H * (0.36 + 0.10 * math.sqrt(max(0, 1 - ((x - cx) / r) ** 2)))
        v.to(v.net(x, y - 2, x + rs.uniform(-1, 1), y + rs.uniform(3, 8), 1.3), CO_, 0.42)
    v.vien((40, 44, 66, 255))
    t = V(1, W, H)
    if hat == 1 and not dem:  # cây nhỏ
        t.ong([(cx + 8, H * 0.35), (cx + 9, H * 0.24), (cx + 6, H * 0.16)], 1.8, 1.0, GO, 0.6, 8)
        for x, y, q in ((cx + 1, H * 0.16, 8), (cx + 12, H * 0.15, 8.6), (cx + 6, H * 0.08 + 2, 7.4)):
            t.bau(x, y, q, q * 0.72, CO, 0.7, 0.4)
        t.vien((32, 48, 50, 255))
    return chong(v, t)


def may_troi(hat=1):
    v = V(1, 92 if hat == 1 else 62, 38 if hat == 1 else 26)
    k = v.w / 92
    may_cum(v, [(x * k, y * k, r * k) for x, y, r in ((14, 26, 9), (28, 22, 12), (46, 17, 15), (64, 21, 12), (79, 26, 9), (38, 27, 9), (56, 28, 9))], 0.78)
    a = np.array(v.anh())
    a[..., 3] = np.where(a[..., 3] > 0, 214, 0)
    return Image.fromarray(a)


def sprites():
    out = []

    def add(n, im, duoi=5):
        b = im.getbbox()
        out.append(("p/" + n, im, im.width / 2, b[3] - duoi + 1))

    add("thuyen_may", thuyen_may(), 14)
    add("coi_gio", coi_gio(), 7)
    add("cot_dieu", cot_dieu(), 5)
    add("den_gio", den_gio(), 6)
    add("den_gio_sang", den_gio(True), 6)
    add("cot_trang", cot_trang(), 6)
    add("cot_trang_gay", cot_trang(True), 6)
    add("cong_ngoc", cong_ngoc(), 8)
    add("manh_ngoc", manh_ngoc(), 6)
    add("manh_ngoc_nho", manh_ngoc(True), 4)
    add("sao_roi", sao_roi(), 9)
    add("sao_roi_nho", sao_roi(True), 5)
    add("lua", lua(), 4)
    add("lua_hai", lua(5), 4)
    add("bu_nhin", bu_nhin(), 4)
    add("to_nga", to_nga(), 8)
    add("to_nga_bay", to_nga(False), 8)
    add("dao_nho", dao_nho(), 44)
    add("dao_nho_hai", dao_nho(2), 30)
    add("dao_den", dao_nho(1, True), 44)
    add("dao_den_hai", dao_nho(2, True), 30)
    add("may_troi", may_troi(), 14)
    add("may_troi_hai", may_troi(2), 10)
    return out


if __name__ == "__main__":
    ds = sprites()
    o = Image.new("RGB", (900, 420), (106, 132, 116))
    x = y = hh = 0
    for _, im, _, _ in ds:
        if x + im.width > 890:
            x, y, hh = 0, y + hh + 6, 0
        o.paste(im, (x, y), im)
        x += im.width + 8
        hh = max(hh, im.height)
    o.resize((1800, 840), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra", "vat-phu-chau.png"))
