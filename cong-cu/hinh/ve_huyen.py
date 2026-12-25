"""Hình ô đồ của bộ Huyền cấp (T46, docs/51): hai áo, hai mũ, hai đai, hai ngọc bội tự vẽ; giày, hộ oản, quyền sáo, pháp bảo đổi màu từ Jade Pass.

dong-goi-atlas.py gọi sprites(L, icon). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/huyen.png.
"""

import math

import numpy as np
from PIL import Image

import ve_binh
from ve_binh import BANG, DA, DEM, DO, HUYET, LUA, LUC, MUC, NGOC, SEN, THEP, TIM, VANG, hx
from ve_do import Cv, disc, hue, tint

C = lambda p: [hx(h) for h in p]
V, N, T, X, B, H, U = C(VANG), C(NGOC), C(TIM), C(DEM), C(BANG), C(HUYET), C(MUC)


def dao_bao():
    """Vân Cẩm Đạo Bào: gấm chàm thêu mây vàng, tay rộng, lót trắng"""
    cv = Cv(38, 36)
    A, M, D, E = (108, 128, 214), (62, 76, 160), (40, 48, 112), (24, 26, 70)
    # tay áo rộng xòe
    cv.poly([(12, 4), (10, 14), (9, 28), (0, 27), (1, 16), (6, 6)], lambda x, y: A if x < 4 else M)
    cv.poly([(25, 4), (31, 6), (36, 16), (37, 27), (28, 28), (27, 14)], lambda x, y: D if x > 32 else M)
    cv.poly([(13, 3), (24, 3), (27, 8), (25, 16), (30, 34), (7, 34), (12, 16), (10, 8)], lambda x, y: A if x < 14 else M if x < 23 else D)
    for x, y0 in [(12, 22), (16, 24), (22, 22), (26, 25)]:
        for y in range(y0, 34):
            cv.p(x + (y - y0) // 7 * (1 if x > 18 else -1), y, D if x < 22 else E)
    # lót áo trắng, cổ chéo viền vàng
    for i in range(13):
        cv.r(13 + i, 3 + i, 3, 1, (236, 232, 246))
        cv.p(12 + i, 3 + i, V[3]); cv.p(16 + i, 3 + i, V[2])
    for i in range(8):
        cv.r(22 - i, 3 + i, 3, 1, (206, 202, 226))
        cv.p(25 - i, 3 + i, V[2])
    # viền tay áo
    for a, b in [((0, 26), (9, 27)), ((28, 27), (37, 26))]:
        for t in range(12):
            x, y = a[0] + (b[0] - a[0]) * t / 11, a[1] + (b[1] - a[1]) * t / 11
            cv.r(x, y - 1, 1, 2, V[3]); cv.p(x, y + 1, V[1])
    # mây thêu
    MAY = [".ab..", "abbab", "bb.ba", ".bbb."]
    for x, y in ((3, 18), (31, 17), (11, 27), (22, 28), (15, 21)):
        cv.rows(x, y, MAY, {"a": V[4], "b": V[2]})
    cv.r(12, 16, 14, 3, E); cv.r(12, 16, 14, 1, V[3])
    disc(cv, 19, 17, 2.4, lambda x, y, d: V[3] if d > 1.5 else N[4] if x + y < 36 else N[3])
    for y in range(20, 30):
        cv.p(18, y, V[3 if y % 3 else 2]); cv.p(20, y, V[2 if y % 3 else 1])
    cv.r(7, 32, 24, 1, V[3]); cv.r(7, 33, 24, 1, V[1])
    cv.outline()
    return cv.im()


def lan_giap():
    """Mặc Lân Chiến Giáp: vảy đen ánh lam, vai hổ đầu, hộ tâm kính"""
    cv = Cv(38, 36)
    cv.poly([(12, 6), (9, 14), (7, 24), (2, 22), (4, 10)], lambda x, y: (70, 78, 104) if x < 5 else (46, 52, 76))
    cv.poly([(26, 6), (33, 10), (36, 22), (31, 24), (28, 14)], lambda x, y: (30, 34, 52) if x > 33 else (46, 52, 76))
    cv.poly([(13, 3), (24, 3), (27, 8), (25, 17), (29, 34), (8, 34), (12, 17), (10, 8)], (40, 46, 68))
    # vảy
    for j in range(9):
        for i in range(9):
            x, y = 9 + i * 2.5 + (j % 2) * 1.25, 6 + j * 3
            if 10 + (2 if y > 12 else 0) - (y > 22) * 3 <= x <= 25 + (y > 22) * 2:
                k = 3 if x < 15 else 2 if x < 21 else 1
                cv.r(x, y, 2, 2, X[k]); cv.p(x, y, X[min(4, k + 1)]); cv.p(x + 1, y + 1, X[k - 1])
    # vai đầu thú
    for sx, x0 in ((1, 1), (-1, 36)):
        q = lambda x, y, c: cv.p(x0 + sx * x, y, c)
        for y in range(9):
            for x in range(11):
                if math.hypot((x - 5) / 5.6, (y - 4.5) / 4.8) <= 1:
                    q(x, y + 3, V[4 if x + y < 5 else 3 if x + y < 10 else 2 if x + y < 13 else 1])
        for x, y, c in ((3, 7, DO[3]), (4, 7, DO[3]), (7, 7, DO[3]), (5, 9, VANG[0]), (6, 9, VANG[0]), (3, 10, VANG[4]), (7, 10, VANG[4]), (2, 5, VANG[1]), (8, 5, VANG[1])):
            q(x, y, hx(c))
    # hộ tâm kính
    disc(cv, 19, 13, 4.4, lambda x, y, d: V[3] if d > 3.4 else B[3] if x + y < 31 else B[2] if x + y < 34 else B[1])
    cv.p(17, 12, B[4]); cv.p(18, 11, B[4])
    # đai, tà giáp
    cv.r(11, 19, 16, 3, V[1]); cv.r(11, 19, 16, 1, V[3])
    cv.r(17, 18, 5, 5, V[3]); cv.r(18, 19, 3, 3, hx(DO[3]))
    for x in (9, 14, 20, 25):
        cv.r(x, 23, 4, 10, X[1 if x < 20 else 0]); cv.r(x, 23, 4, 1, V[2]); cv.r(x, 32, 4, 1, V[2 if x < 20 else 1])
        for y in range(25, 32, 3):
            cv.r(x + 1, y, 2, 1, X[2])
    cv.outline()
    return cv.im()


def kim_quan():
    """Tử Vũ Kim Quan: mão vàng cắm hai lông trĩ tím"""
    cv = Cv(38, 34)
    # lông trĩ vươn cong hai bên
    for s in (-1, 1):
        for k in range(26):
            t = k / 25
            x = 19 + s * (4 + 14 * t ** 0.8)
            y = 15 - 15 * math.sin(t * 2.2) + 4 * t
            r = 1.9 * math.sin(min(1, 0.25 + t * 0.85) * math.pi)
            for q in range(-2, 3):
                if abs(q) <= r:
                    cv.p(round(x), round(y) + q, T[4 if q < 0 and k % 4 else 3 if q == 0 else 1] if k % 5 else V[3])
    G = V
    cv.poly([(19, 5), (25, 13), (25, 24), (13, 24), (13, 13)], lambda x, y: G[4 if x < 16 else 3 if x < 21 else 2])
    cv.poly([(8, 12), (13, 15), (14, 24), (9, 24)], lambda x, y: G[4 if x < 11 else 3])
    cv.poly([(30, 12), (29, 24), (24, 24), (25, 15)], lambda x, y: G[2 if x < 28 else 1])
    cv.poly([(19, 10), (22, 14), (22, 19), (16, 19), (16, 14)], lambda x, y: T[3 if x < 19 else 2])
    cv.p(17, 14, T[4]); cv.p(18, 13, T[4])
    cv.r(8, 23, 22, 5, G[2]); cv.r(8, 23, 22, 1, G[4]); cv.r(8, 27, 22, 1, G[0])
    for x in range(10, 29, 4):
        cv.r(x, 25, 2, 1, T[3])
    for x in (9, 28):
        cv.r(x, 28, 1, 4, T[2]); cv.p(x, 32, V[3])
    cv.outline()
    return cv.im()


def sa_lap():
    """Vân Sa Đấu Lạp: nón rộng vành, màn sa trắng buông quanh"""
    cv = Cv(38, 36)
    K = [(48, 40, 66), (78, 68, 104), (118, 106, 150), (166, 156, 196), (214, 208, 234)]
    # màn sa
    for x in range(4, 34):
        d = 31 - (x % 5 == 2) * 2 - (x % 7 == 3)
        for y in range(18, d):
            c = (226, 236, 246) if x % 5 < 2 else (190, 206, 226) if x % 5 < 4 else (156, 176, 206)
            if (x + y) % 9 == 0:
                c = (246, 250, 255)
            cv.p(x, y, c)
    for x in range(14, 24):
        for y in range(21, 32):
            if x in (14, 23):
                cv.p(x, y, (132, 150, 186))
            else:
                cv.a[y, x] = 0
    cv.poly([(18, 2), (20, 2), (37, 17), (34, 21), (4, 21), (1, 17)], lambda x, y: K[3 if x < 13 else 2 if x < 25 else 1])
    for i in range(-7, 8):
        for y in range(4, 20):
            x = 19 + i * (y - 2) / 7.4
            if (y + i) % 3 == 0:
                cv.p(x, y, K[4] if i < 0 else K[0])
    cv.r(4, 19, 30, 2, K[0]); cv.r(2, 17, 34, 1, V[3]); cv.r(3, 18, 32, 1, V[1])
    cv.r(17, 0, 4, 3, V[3]); cv.p(17, 0, V[4]); cv.r(18, 3, 2, 1, V[1])
    for x in (8, 30):
        cv.r(x, 20, 1, 9, hx(DO[3])); cv.p(x, 29, V[3]); cv.p(x, 30, hx(DO[2]))
    cv.outline()
    return cv.im()


def ngoc_dai():
    """Ngọc Hoàn Yêu Đái: đai lụa ngà nối bằng ba vòng ngọc"""
    cv = Cv(40, 30)
    for x in range(2, 38):
        y = 8 + round(3.4 * math.sin((x - 2) / 35 * math.pi))
        for j in range(8):
            cv.p(x, y + j, [(250, 240, 214), (238, 222, 184), (226, 204, 160), (226, 204, 160), (206, 178, 130), (206, 178, 130), (176, 144, 98), (134, 104, 68)][j])
        if x % 3 == 0:
            cv.p(x, y + 2, V[2]); cv.p(x + 1, y + 5, V[1])
    for cx, cy, r in ((9, 14.5, 4.6), (31, 14.5, 4.6), (20, 15.5, 6.6)):
        disc(cv, cx, cy, r, lambda x, y, d: None if d < r - 3.1 else N[4] if x + y < cx + cy - r * 0.7 else N[3] if x + y < cx + cy + r * 0.4 else N[2])
        disc(cv, cx, cy, r - 3.0, lambda x, y, d: V[2 if x + y < cx + cy else 1])
    disc(cv, 20, 15.5, 2.2, lambda x, y, d: hx(DO[3]) if x + y < 36 else hx(DO[2]))
    for x, d in ((17, 8), (22, 7)):
        cv.r(x, 21, 1, d, N[3]); cv.r(x + 1, 22, 1, d - 1, N[1]); cv.p(x, 21 + d - 3, V[4])
    cv.outline()
    return cv.im()


def giao_dai():
    """Giao Bì Yêu Đái: da giao long xanh thẫm, khóa đầu giao"""
    cv = Cv(40, 30)
    G = C(["10303a", "1c4f5a", "2f7a80", "5cb0a8", "b4ecd8"])
    for x in range(2, 38):
        y = 8 + round(3.4 * math.sin((x - 2) / 35 * math.pi))
        for j in range(9):
            q = (x + (j // 3) * 2) % 4
            cv.p(x, y + j, G[4 if j == 0 else 0 if j == 8 else (3 if q == 0 else 2 if q < 3 else 1)])
    cv.poly([(20, 6), (28, 11), (27, 19), (20, 25), (13, 19), (12, 11)], lambda x, y: V[4 if x + y < 29 else 3 if x + y < 36 else 2])
    cv.poly([(20, 9), (25, 12), (24, 18), (20, 22), (16, 18), (15, 12)], lambda x, y: G[3 if x < 20 else 2])
    for x, y, c in ((17, 14, "ffe070"), (18, 14, "14121e"), (22, 14, "14121e"), (23, 14, "ffe070"), (19, 18, "14121e"), (21, 18, "14121e"), (17, 19, "ffffff"), (23, 19, "ffffff")):
        cv.p(x, y, hx(c))
    for x, y in ((13, 7), (12, 5), (11, 4), (27, 7), (28, 5), (29, 4)):
        cv.p(x, y, V[3]); cv.p(x, y + 1, V[1])
    for x in (13, 26):
        cv.r(x, 20, 2, 7, G[2]); cv.p(x, 20, V[3]); cv.p(x + 1, 27, G[1]); cv.p(x, 27, G[3])
    cv.outline()
    return cv.im()


def ngoc_boi(k):
    """Thanh Loan Ngọc Bội: chim loan cuộn tròn; Huyết Phách Ngọc Bội: giọt hổ phách đỏ ôm trong vành vàng"""
    cv = Cv(28, 34)
    if k == "loan":
        G = C(["1c4a58", "2f8088", "56b8b0", "9ce6d4", "effff8"])
        disc(cv, 13, 13, 10.5, lambda x, y, d: None if d < 5.6 else G[4 if x + y < 17 and d > 8 else 3 if x + y < 25 else 2 if x + y < 33 else 1])
        # đầu chim quay vào lòng vòng, mào ba sợi
        cv.rows(9, 7, ["..aa..", ".abea.", "aabbcg", ".abbb.", "..bbc.", "...bb."], {"a": G[4], "b": G[3], "c": G[2], "e": (30, 20, 40), "g": V[3]})
        for x, y in ((8, 5), (7, 4), (10, 4), (10, 3), (12, 4), (13, 3)):
            cv.p(x, y, V[3])
        for a in range(0, 360, 45):
            cv.p(round(13 + math.cos(math.radians(a)) * 8), round(13 + math.sin(math.radians(a)) * 8), G[1])
        day, hat = [hx(DO[3]), hx(DO[2]), hx(DO[1])], V[3]
    else:
        G = C(["4a0a14", "8c1420", "cc2e2e", "f4705a", "ffd8c0"])
        disc(cv, 13, 13, 10.6, lambda x, y, d: V[4 if x + y < 16 else 3 if x + y < 24 else 2 if x + y < 34 else 1] if d > 8.6 else None)
        for y in range(5, 22):
            for x in range(4, 23):
                t = (y - 5) / 16
                w = 6.4 * math.sin(min(1, t * 0.86 + 0.06) * math.pi) ** 0.7 if t > 0.02 else 0.6
                if abs(x - 13) <= w:
                    q = (x - 13) / max(1, w) + t * 0.9
                    cv.p(x, y, G[4 if q < -0.45 and t < 0.6 else 3 if q < 0.05 else 2 if q < 0.8 else 1])
        for x, y in ((11, 11), (10, 13), (15, 16), (14, 9)):
            cv.p(x, y, G[4])
        for a in range(0, 360, 60):
            cv.p(round(13 + math.cos(math.radians(a)) * 9.6), round(13 + math.sin(math.radians(a)) * 9.6), hx(DO[3]))
        day, hat = [V[3], V[2], V[1]], hx(DO[3])
    cv.r(12, 0, 3, 3, hat); cv.p(12, 0, (255, 246, 214))
    cv.r(12, 24, 3, 2, hat)
    for j in range(7):
        cv.p(12, 26 + j, day[0]); cv.p(13, 26 + j, day[1]); cv.p(14, 26 + j, day[2 if j % 2 else 0])
    cv.p(11, 32, day[1]); cv.p(15, 32, day[2])
    cv.outline()
    return cv.im()


def vo_tuong():
    """Vô Tướng Diện: mặt nạ trắng trơn, một vệt nứt vàng"""
    cv = Cv(30, 34)
    W = [(110, 108, 130), (164, 162, 182), (208, 206, 220), (238, 236, 244), (255, 255, 255)]
    for y in range(2, 32):
        t = (y - 2) / 29
        w = 11.5 * (1 - max(0, t - 0.42) ** 1.7 * 2.0) * min(1, (t + 0.05) * 5.5) ** 0.5
        for x in range(30):
            q = (x - 14.5) / max(1, w)
            if abs(q) <= 1:
                k = q + t * 0.5
                cv.p(x, y, W[4 if k < -0.45 else 3 if k < 0.25 else 2 if k < 0.8 else 1])
    for y, (x0, x1) in {13: (6, 11), 14: (7, 12), 15: (8, 11)}.items():
        for x in range(x0, x1 + 1):
            cv.p(x, y, (34, 28, 48)); cv.p(29 - x, y, (34, 28, 48))
    cv.p(9, 14, (150, 226, 255)); cv.p(20, 14, (150, 226, 255))
    for x, y in ((18, 3), (18, 4), (19, 5), (18, 6), (17, 7), (18, 8), (19, 9), (19, 10), (18, 11), (22, 17), (21, 18), (22, 19), (21, 20), (20, 21), (21, 22), (20, 23)):
        cv.p(x, y, V[3]); cv.p(x + 1, y, V[1])
    cv.r(13, 19, 1, 3, W[1]); cv.r(16, 19, 1, 3, W[1])
    for x in (2, 26):
        cv.r(x, 15, 2, 2, V[3]); cv.r(x, 17, 1, 9, hx(DO[3])); cv.r(x + 1, 18, 1, 8, hx(DO[1])); cv.p(x, 26, V[3])
    cv.outline()
    return cv.im()


def cat(im):
    return im.crop(im.getbbox())


def but(im):
    """Bút của Bách Linh Học Phủ: lật cho ngòi chĩa lên như các trượng khác, bỏ tua cũ, treo tua mới"""
    im = im.convert("RGBA")
    a = np.array(im)
    a[7:, 20:] = 0
    im = Image.fromarray(a).transpose(Image.Transpose.TRANSPOSE)
    w = ve_binh.Ve()
    w.a = np.array(im)
    w.tua(6, 23, DO, 6, NGOC)
    return w.im()


def tran_phai(L):
    """Binh khí trấn phái đổi màu từ bộ Jade Pass (T47, docs/52)"""
    r = lambda n: L(n + ".png").convert("RGBA")
    return {
        "spear_quan": hue(r("arms/halberd"), 0.5, 0.85, 1.05),
        "spear_trieu": hue(r("arms/trident"), 0.42, 1.0, 1.12),
        "staff_tich": hue(r("arms/monk"), 0.0, 1.15, 1.1),
        "staff_but": but(r("relic/brush")),
        "bow_no": hue(r("arms/crossbow"), 0.9, 1.25, 0.95),
        "sao_ho": tint(hue(r("arms/claw"), 0.86, 0.9, 1.15), (255, 214, 236), 0.55),
        "sao_giao": tint(hue(r("arms/claw"), 0.42, 1.1, 1.1), (170, 236, 232), 0.7),
        "sao_son": tint(hue(r("arms/claw"), 0.98, 0.7, 0.95), (222, 190, 140), 0.75),
    }


def sprites(L):
    """L(tên) mở ảnh trong jade-pass. Ra danh sách (mã khung, hình, neo x, neo y)."""
    out = []

    def add(n, im):
        out.append(("i/" + n, im, im.width // 2, im.height // 2))

    for n in {**ve_binh.BINH, **ve_binh.TRAN_PHAI}:
        add(n, ve_binh.hinh(n))
    for n, im in tran_phai(L).items():
        add(n, im)
    add("ao_van", dao_bao())
    add("ao_lan", lan_giap())
    add("quan_vu", kim_quan())
    add("non_sa", sa_lap())
    add("dai_ngoc", ngoc_dai())
    add("dai_giao", giao_dai())
    add("ngoc_loan", ngoc_boi("loan"))
    add("ngoc_huyet", ngoc_boi("huyet"))
    add("mat_vo", vo_tuong())
    r = lambda n: cat(L(n + ".png"))
    add("giay_van", hue(r("relic/boot"), 0.62, 0.9, 1.08))
    add("giay_lan", hue(r("relic/boot"), 0.93, 1.35, 1.0))
    add("oan_long", hue(r("relic/bracer"), 0.42, 1.0, 1.1))
    add("oan_tinh", hue(r("relic/bracer"), 0.62, 1.15, 1.1))
    add("sao_kim", tint(hue(r("arms/claw"), 0.02, 1.25, 1.08), (255, 226, 140), 0.75))
    add("sao_loi", tint(hue(r("arms/claw"), 0.68, 1.2, 1.05), (206, 168, 255), 0.7))
    add("thap_ngoc", hue(r("relic/pagoda"), 0.34, 1.05, 1.12))
    add("ho_lo_tim", hue(r("gourd"), 0.78, 1.1, 1.05))
    add("nhan_vang", hue(r("trophies/4"), 0.36, 1.2, 1.25))
    add("ky_ban", r("relic/go"))
    add("cam", hue(r("relic/guqin"), 0.0, 1.15, 1.05))
    add("nhu_y", r("relic/ruyi"))
    add("kinh", hue(r("relic/bagua"), 0.52, 0.9, 1.1))
    return out


if __name__ == "__main__":
    import os
    import sys

    J = sys.argv[1]
    S = sprites(lambda n: Image.open(os.path.join(J, n)).convert("RGBA"))
    S = [q for q in S if not any(q[0] == "i/" + n for n in {**ve_binh.BINH, **ve_binh.TRAN_PHAI})]
    K, CW = 5, 208
    N_ = 7
    o = Image.new("RGB", (CW * N_, 190 * ((len(S) + N_ - 1) // N_)), (208, 184, 140))
    for i, (n, q, _, _) in enumerate(S):
        b = q.resize((q.width * K, q.height * K), 0)
        o.paste(b, (i % N_ * CW + 6, i // N_ * 190 + 6), b)
    o.save(sys.argv[2])
    print(len(S), o.size, [q[0] for q in S])
