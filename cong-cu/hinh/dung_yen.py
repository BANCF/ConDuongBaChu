"""Khung đứng của hiệp khách (T40, docs/47): dựng lại từ khung thủ thế trong actions.png cho cùng tầm vóc và độ nét với khung đánh.

Khung đứng cũ lấy từ hero.png 48x48: người gầy, mặt bốn điểm ảnh, lấm tấm hạt, đứng yên thì nhòe mà vung kiếm thì nét.
Ở đây lấy đúng khung vung kiếm, bỏ cánh tay giơ, đối xứng cánh tay buông sang, đưa khăn quàng ra sau, khép chân lại và chấm mắt.
"""

import numpy as np
from PIL import Image

MAT = (18, 15, 27, 255)
DA = (255, 190, 145, 255)
SANG = (255, 241, 215, 255)
HONG = (242, 148, 116, 255)


def khan(a, y0, y1, x0, x1, dx):
    """Tách đuôi khăn trong khung chữ nhật kèm viền của nó, dời ngang dx"""
    o = np.zeros_like(a)
    do = np.zeros(a.shape[:2], bool)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if a[y, x, 3] and a[y, x, 0] > 60 and a[y, x, 0] > a[y, x, 1] * 2:
                do[y, x] = True
    vien = np.zeros_like(do)
    for dy, dx_ in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        vien |= np.roll(np.roll(do, dy, 0), dx_, 1)
    for y in range(y0 - 1, y1 + 1):
        for x in range(x0 - 1, x1 + 1):
            X = x + dx
            if 0 <= X < 64 and (do[y, x] or vien[y, x]):
                o[y, X] = a[y, x] if do[y, x] else (32, 29, 49, 255)
    return o


def chong(*lop):
    o = np.zeros_like(lop[0])
    for l in lop:
        m = l[..., 3] > 0
        o[m] = l[m]
    return o


def khep(a, giua, y0=54, buoc=2):
    """Khép hai bàn chân vào giữa"""
    o = a.copy()
    o[y0:] = 0
    for y in range(y0, 64):
        for x in range(64):
            if a[y, x, 3]:
                X = x + (buoc if x < giua else -buoc)
                o[y, X] = a[y, x]
    return o


def cham(a, ds):
    for (x, y), c in ds.items():
        a[y, x] = c


def truoc(im):
    a = np.array(im.convert("RGBA"))
    k = khan(a, 38, 47, 17, 28, -4)
    b = a.copy()
    b[:47, :30] = 0
    # tóc và cánh tay trái lấy đối xứng bên phải
    for y in range(20, 48):
        for x in range(10, 30):
            b[y, x] = a[y, 67 - x]
    b[38:47, 29:31] = np.where(a[38:47, 29:31], a[38:47, 29:31], b[38:47, 29:31])
    b = khep(b, 33)
    cham(b, {(32, 30): DA, (33, 30): DA, (34, 30): SANG, (35, 30): SANG, (36, 30): DA})
    for y in (31, 32, 33, 34):
        for x in range(31, 37):
            b[y, x] = DA
    cham(b, {(33, 31): SANG, (34, 31): SANG, (32, 32): MAT, (35, 32): MAT, (32, 33): MAT, (35, 33): MAT, (31, 34): HONG, (36, 34): HONG, (33, 33): SANG, (34, 33): SANG})
    cham(b, {(32, 35): HONG, (33, 35): DA, (34, 35): DA, (35, 35): HONG})
    return Image.fromarray(chong(k, b))


def ngang(im):
    a = np.array(im.convert("RGBA"))
    a[20:38, :21] = 0
    for y in range(28, 39):
        for x in range(12, 24):
            r, g, b_, al = map(int, a[y, x])
            # cẳng tay giơ: da, cổ tay áo trắng và viền của nó
            if al and not (r > 60 and r > g * 2 and y > 37):
                a[y, x] = 0
    # bo tròn vai áo chỗ cánh tay giơ vừa gỡ
    for x, y in ((24, 27), (24, 28), (24, 34), (24, 35), (24, 38), (25, 38), (24, 39), (25, 39)):
        a[y, x] = 0
    b = khep(a, 32)
    for y in range(31, 35):
        for x in range(35, 39):
            b[y, x] = DA
    cham(b, {(37, 31): SANG, (38, 31): SANG, (37, 32): MAT, (37, 33): MAT, (38, 32): SANG, (38, 33): DA, (36, 34): HONG, (35, 34): DA})
    return Image.fromarray(b)


def sau(im):
    a = np.array(im.convert("RGBA"))
    k = khan(a, 36, 48, 36, 48, 4)
    b = a.copy()
    b[:47, 37:] = 0
    for y in range(24, 47):
        for x in range(36, 50):
            c = a[y, 61 - x]
            b[y, x] = c if c[3] else (0, 0, 0, 0) if x > 37 else b[y, x]
    # gốc khăn còn dính lưng thì giữ
    for y in range(36, 42):
        for x in range(32, 38):
            if a[y, x, 0] > 60 and a[y, x, 0] > a[y, x, 1] * 2:
                b[y, x] = a[y, x]
    return Image.fromarray(chong(k, khep(b, 30)))


def dung(khung, r):
    """khung: ô thủ thế không cầm kiếm của hướng r (0 trước, 1 ngang, 2 sau)"""
    return (truoc, ngang, sau)[r](khung)


# ---- chấm mắt cho mọi khung còn thấy mặt

# góc trái trên của khuôn mặt nhìn thẳng và mép phải, dòng đầu của mặt nhìn ngang, đo ở khung đứng; khung khác dời theo đỉnh đầu
MAT_DANG = {
    "hiep_khach": ((31, 30), (38, 31)),
    "anh_ve": ((29, 30), (39, 30)),
    "cam_nu": ((29, 29), (36, 29)),
    "tuyet_nu": ((29, 30), (38, 31)),
    "liep_nu": ((29, 29), (36, 29)),
    "nu_tuong": ((30, 29), (39, 29)),
}
# vài khung vung tay đầu ngả về trước nên lệch thêm chút
SUA = {("anh_ve", 0, 4): 6, ("tuyet_nu", 0, 4): 2, ("nu_tuong", 1, 4): 3, ("nu_tuong", 0, 4): 1, ("cam_nu", 1, 4): 1}
_ = None
THANG = [
    [_, DA, SANG, SANG, DA, _],
    [DA, DA, SANG, SANG, DA, DA],
    [DA, MAT, DA, DA, MAT, DA],
    [HONG, MAT, SANG, SANG, MAT, HONG],
    [_, DA, DA, DA, DA, _],
]
NGANG = [
    [_, DA, SANG, SANG],
    [DA, DA, MAT, SANG],
    [DA, HONG, MAT, DA],
    [_, DA, DA, DA],
]


def cham_mat(im, dang, r, k, dau0, dau):
    """r: 0 nhìn thẳng, 1 nhìn ngang; k: số khung. dau0, dau: đỉnh đầu của khung đứng và của khung này"""
    if dang not in MAT_DANG or r > 1 or not dau or not dau0:
        return im
    a = np.array(im.convert("RGBA"))
    x, y = MAT_DANG[dang][r]
    x, y = x + dau[0] - dau0[0] + SUA.get((dang, r, k), 0), y + dau[1] - dau0[1]
    luoi = NGANG if r else THANG
    if r:
        x -= 3
    for j, hang in enumerate(luoi):
        for i, c in enumerate(hang):
            if c and a[y + j, x + i, 3]:
                a[y + j, x + i] = c
    return Image.fromarray(a)
